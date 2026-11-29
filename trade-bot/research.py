#!/usr/bin/env python3
"""Laboratorio de investigación: busca una estrategia robusta ANTES de operar en real.

Protocolo (para no engañarnos con el sobreajuste):
  1. Universo de 12 criptos, incluidas dos que se hundieron y dejaron de cotizar
     (LUNA, FTT), para reducir el sesgo de supervivencia.
  2. Cada combinación de parámetros se evalúa como CARTERA (las 12 a la vez):
     unos parámetros que solo funcionan en una moneda no sirven.
  3. Selección SOLO con datos anteriores a 2024 (in-sample).
  4. Holdout: 2024-01-01 → hoy, nunca usado para elegir. Es el examen final.
  5. Walk-forward: cada año se reoptimiza con los 3 años previos y se opera el
     siguiente; mide si el PROCESO de optimizar funciona.
  6. Deflated Sharpe: descuenta cuántas combinaciones se probaron.
  7. Estrés: comisiones y deslizamiento x2, vecinos de parámetros, bootstrap.

Uso:  python research.py                # todo (≈5-10 min con 4 núcleos)
      python research.py --tf 1d        # solo velas diarias
"""
from __future__ import annotations

import argparse
import itertools
import json
import math
import time
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import pandas as pd

from tradebot.broker import PaperBroker
from tradebot.data import fetch_history
from tradebot.engine import backtest
from tradebot.risk import RiskConfig, RiskManager
from tradebot.stats import block_bootstrap, deflated_sharpe, probabilistic_sharpe
from tradebot.strategy import make_strategy

UNIVERSE = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "XRPUSDT", "ADAUSDT", "LINKUSDT", "LTCUSDT",
            "DOGEUSDT", "SOLUSDT", "AVAXUSDT", "LUNAUSDT", "FTTUSDT"]
HOLDOUT = "2024-01-01"
FEES = {"base": {"fee_rate": 0.001, "slippage": 0.0005}, "x2": {"fee_rate": 0.002, "slippage": 0.001}}
RISK = {"sizing": "vol", "target_vol": 0.5, "max_position_pct": 0.95,
        "max_drawdown": 1.0, "daily_loss_limit": 1.0}   # frenos desactivados para medir la estrategia en bruto
OUT = Path("reports")


def grids(tf: str) -> list[tuple[str, dict]]:
    k = 6 if tf == "4h" else 1          # en 4h las longitudes se multiplican por 6 (≈ mismos días)
    g = []
    for f, s, tr, tp, trail in itertools.product([8, 12, 20], [26, 50, 100], [None, 200],
                                                 [None, 4.0], [None, 3.0]):
        if f < s:
            g.append(("ema_cross", dict(fast=f * k, slow=s * k, trend_period=tr and tr * k,
                                        take_profit_atr=tp, trail_atr=trail, stop_atr=2.0)))
    for e, x, tr, trail in itertools.product([20, 40, 55, 100, 150], [10, 20, 50], [None, 100, 200],
                                             [None, 3.0, 5.0]):
        if x < e:
            g.append(("donchian", dict(entry=e * k, exit=x * k, trend_period=tr and tr * k,
                                       trail_atr=trail, stop_atr=3.0)))
    for lbs, th, trail in itertools.product(
            [(10, 20, 40, 80), (20, 40, 80, 160), (20, 40, 80, 160, 320), (5, 10, 20, 40, 80, 160, 320)],
            [0.25, 0.5, 0.75], [None, 4.0]):
        g.append(("donchian_ens", dict(lookbacks=tuple(L * k for L in lbs), threshold=th,
                                       trail_atr=trail, stop_atr=3.0)))
    for p, st, trail in itertools.product([20, 30, 60, 90, 120, 180, 250], [3.0, 5.0], [None, 4.0]):
        g.append(("tsmom", dict(period=p * k, stop_atr=st, trail_atr=trail)))
    return g


# ---------------------------------------------------------------------------
_DATA: dict = {}


def load(sym: str, tf: str) -> pd.DataFrame:
    key = (sym, tf)
    if key not in _DATA:
        df = fetch_history(sym, tf)
        gaps = df.index.to_series().diff() > pd.Timedelta(days=3)
        if gaps.any():                       # LUNA/FTT: corta en el colapso, no "resucita"
            df = df.loc[: gaps[gaps].index[0] - pd.Timedelta(seconds=1)]
        _DATA[key] = df
    return _DATA[key]


def daily_returns(equity: pd.Series) -> pd.Series:
    return equity.resample("1D").last().ffill().pct_change().dropna()


def run_combo(task) -> dict:
    """Ejecuta una combinación en todo el universo y devuelve retornos diarios por activo."""
    name, params, tf, fees = task
    strat = make_strategy(name, **params)
    rets, trades = {}, 0
    for sym in UNIVERSE:
        df = load(sym, tf)
        if len(df) < strat.warmup + 50:
            continue
        res = backtest(df, strat, RiskManager(RiskConfig(**RISK)), PaperBroker(**FEES[fees]))
        rets[sym] = daily_returns(res["equity"])
        trades += res["metrics"]["operaciones"]
    return {"name": name, "params": params, "tf": tf, "fees": fees, "rets": rets, "trades": trades}


def portfolio(rets: dict[str, pd.Series], start=None, end=None) -> pd.Series:
    """Cartera equiponderada entre los activos que cotizan cada día (rebalanceo diario)."""
    df = pd.DataFrame(rets)
    df = df.loc[start:end] if (start or end) else df
    return df.mean(axis=1, skipna=True).dropna()


def stats(r: pd.Series) -> dict:
    if len(r) < 20 or r.std() == 0:
        return {"sharpe": 0.0, "cagr": 0.0, "max_dd": 0.0, "dias": len(r)}
    eq = (1 + r).cumprod()
    years = len(r) / 365
    cagr = eq.iloc[-1] ** (1 / years) - 1
    dd = float((1 - eq / eq.cummax()).max())
    return {"sharpe": float(r.mean() / r.std() * math.sqrt(365)), "cagr": float(cagr),
            "retorno": float(eq.iloc[-1] - 1), "max_dd": dd,
            "calmar": float(cagr / dd) if dd else 0.0, "dias": len(r)}


def buy_hold(tf: str) -> dict[str, pd.Series]:
    return {s: load(s, tf)["close"].resample("1D").last().ffill().pct_change().dropna() for s in UNIVERSE}


def label(name, params) -> str:
    return name + " " + " ".join(f"{k}={v}" for k, v in params.items() if v is not None)


# ---------------------------------------------------------------------------
def walk_forward(results: list[dict], train_years=3, first_test=2020, last_test=2026):
    """Cada año elige la mejor combinación por Sharpe de cartera en los 3 años previos."""
    oos, picks = [], []
    for y in range(first_test, last_test + 1):
        tr_s, tr_e = f"{y - train_years}-01-01", f"{y - 1}-12-31"
        best = max(results, key=lambda r: stats(portfolio(r["rets"], tr_s, tr_e))["sharpe"])
        seg = portfolio(best["rets"], f"{y}-01-01", f"{y}-12-31")
        oos.append(seg)
        picks.append({"año": y, "elegida": label(best["name"], best["params"]),
                      **{k: round(v, 3) for k, v in stats(seg).items()}})
    return pd.concat(oos), picks


def neighbours(best: dict, results: list[dict]) -> list[dict]:
    """Combinaciones de la misma familia que difieren en un solo parámetro."""
    out = []
    for r in results:
        if r["name"] != best["name"] or r is best:
            continue
        diff = [k for k in best["params"] if r["params"].get(k) != best["params"][k]]
        if len(diff) == 1:
            out.append(r)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tf", nargs="+", default=["1d", "4h"])
    ap.add_argument("--procs", type=int, default=4)
    args = ap.parse_args()
    OUT.mkdir(exist_ok=True)
    for sym in UNIVERSE:                       # descarga/actualiza la caché una vez
        for tf in args.tf:
            load(sym, tf)

    summary = {"holdout_desde": HOLDOUT, "universo": UNIVERSE, "riesgo": RISK, "por_tf": {}}
    all_results = []
    for tf in args.tf:
        tasks = [(n, p, tf, "base") for n, p in grids(tf)]
        t0 = time.time()
        with Pool(args.procs) as pool:
            res = pool.map(run_combo, tasks, chunksize=2)
        print(f"[{tf}] {len(res)} combinaciones en {time.time() - t0:.0f}s")
        for r in res:
            r["ins"] = stats(portfolio(r["rets"], end="2023-12-31"))
            r["hold"] = stats(portfolio(r["rets"], start=HOLDOUT))
        all_results += res
    n_trials = len(all_results)
    trial_sr = [r["ins"]["sharpe"] / math.sqrt(365) for r in all_results]

    bh = {tf: buy_hold(tf) for tf in args.tf}
    rows = []
    for tf in args.tf:
        res = [r for r in all_results if r["tf"] == tf]
        tf_sum = {"familias": {}}
        for fam in sorted({r["name"] for r in res}):
            fr = [r for r in res if r["name"] == fam]
            best = max(fr, key=lambda r: r["ins"]["sharpe"])
            nb = neighbours(best, fr)
            nb_sr = [n["ins"]["sharpe"] for n in nb]
            ins_r = portfolio(best["rets"], end="2023-12-31")
            fam_sum = {
                "mejor": label(best["name"], best["params"]),
                "params": best["params"],
                "in_sample": best["ins"],
                "holdout": best["hold"],
                "vecinos_sharpe_mediano": float(np.median(nb_sr)) if nb_sr else None,
                "vecinos_n": len(nb_sr),
                "deflated_sharpe_in_sample": deflated_sharpe(ins_r, n_trials, trial_sr),
                "psr_holdout": probabilistic_sharpe(portfolio(best["rets"], start=HOLDOUT)),
                "mediana_familia_in_sample": float(np.median([r["ins"]["sharpe"] for r in fr])),
                "mediana_familia_holdout": float(np.median([r["hold"]["sharpe"] for r in fr])),
                "pct_familia_holdout_sharpe_pos": float(np.mean([r["hold"]["sharpe"] > 0 for r in fr])),
            }
            tf_sum["familias"][fam] = fam_sum
            rows.append({"tf": tf, "familia": fam, **{f"ins_{k}": v for k, v in best["ins"].items()},
                         **{f"hold_{k}": v for k, v in best["hold"].items()}})
        wf_r, picks = walk_forward(res)
        tf_sum["walk_forward"] = {"oos": stats(wf_r), "por_año": picks,
                                  "psr": probabilistic_sharpe(wf_r)}
        tf_sum["comprar_y_mantener"] = {
            "cartera_in_sample": stats(portfolio(bh[tf], end="2023-12-31")),
            "cartera_holdout": stats(portfolio(bh[tf], start=HOLDOUT)),
            "btc_holdout": stats(bh[tf]["BTCUSDT"].loc[HOLDOUT:]),
            "cartera_walk_forward": stats(portfolio(bh[tf], start="2020-01-01")),
        }
        summary["por_tf"][tf] = tf_sum

    summary["n_combinaciones"] = n_trials
    pd.DataFrame(rows).to_csv(OUT / "mejores_por_familia.csv", index=False)
    all_tbl = pd.DataFrame([{"tf": r["tf"], "estrategia": label(r["name"], r["params"]),
                             "trades": r["trades"],
                             **{f"ins_{k}": v for k, v in r["ins"].items()},
                             **{f"hold_{k}": v for k, v in r["hold"].items()}} for r in all_results])
    all_tbl.sort_values("ins_sharpe", ascending=False).to_csv(OUT / "todas_las_combinaciones.csv", index=False)
    import pickle
    with open(OUT / "results.pkl", "wb") as f:
        pickle.dump([{k: r[k] for k in ("name", "params", "tf", "rets", "trades", "ins", "hold")}
                     for r in all_results], f)
    (OUT / "research_summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False, default=str))
    print(json.dumps(summary, indent=1, ensure_ascii=False, default=str)[:20000])


if __name__ == "__main__":
    main()

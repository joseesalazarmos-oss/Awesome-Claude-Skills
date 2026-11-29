#!/usr/bin/env python3
"""Pruebas de estrés de una configuración tal y como la ejecutaría el bot.

Cartera = capital repartido a partes iguales entre los símbolos, SIN rebalanceo,
con los frenos de riesgo activos (igual que `bot.py paper`).

Uso:  python validate.py --config config.recommended.json
"""
from __future__ import annotations

import argparse
import copy
import json
from pathlib import Path

import pandas as pd

from research import HOLDOUT, load, stats
from tradebot.broker import PaperBroker
from tradebot.engine import backtest, trade_pnls
from tradebot.risk import RiskConfig, RiskManager
from tradebot.stats import block_bootstrap, probabilistic_sharpe
from tradebot.strategy import make_strategy


def run(cfg: dict, start: str | None = None, end: str | None = None, symbols=None) -> dict:
    sp = dict(cfg["strategy"]); name = sp.pop("name")
    symbols = symbols or cfg["symbols"]
    cash_each = 10_000 / len(symbols)
    curves, per_asset, trades = {}, {}, []
    for sym in symbols:
        strat = make_strategy(name, **sp)
        df = load(sym, cfg["interval"])
        prep = strat.prepare(df).loc[start:end]       # indicadores con historia previa: sin perder calentamiento
        if len(prep) < 10:
            continue
        b = PaperBroker(cash=cash_each, **cfg["broker"])
        res = backtest(None, strat, RiskManager(RiskConfig(**cfg["risk"])), b, prepared=prep)
        eq = res["equity"].resample("1D").last().ffill()
        curves[sym] = eq
        per_asset[sym] = {"retorno": res["metrics"]["retorno"], "max_dd": res["metrics"]["max_drawdown"],
                          "operaciones": res["metrics"]["operaciones"],
                          "comprar_y_mantener": res["metrics"]["comprar_y_mantener"]}
        trades += trade_pnls(res["trades"])
    # activos que empiezan más tarde: su capital espera en efectivo; los que dejan de cotizar quedan congelados
    total = pd.DataFrame(curves).ffill().fillna(cash_each).sum(axis=1)
    kill = cfg["risk"].get("portfolio_max_drawdown", 1.0)
    dd = 1 - total / total.cummax()
    killed = None
    if (dd >= kill).any():                        # freno de cartera: todo a efectivo y se para
        killed = dd[dd >= kill].index[0]
        total.loc[killed:] = total.loc[killed]
    r = total.pct_change().dropna()
    return {"equity": total, "rets": r, "stats": stats(r), "por_activo": per_asset, "pnls": trades,
            "freno_cartera": str(killed) if killed is not None else None}


def yearly(r: pd.Series) -> dict:
    return {str(y): round(float((1 + g).prod() - 1), 4) for y, g in r.groupby(r.index.year)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default="config.recommended.json")
    args = ap.parse_args()
    cfg = {k: v for k, v in json.load(open(args.config)).items() if not k.startswith("_")}
    out = {"config": cfg}

    base_ho = run(cfg, start=HOLDOUT)
    full = run(cfg)
    out["holdout"] = {**base_ho["stats"], "psr": probabilistic_sharpe(base_ho["rets"]),
                      "por_activo": base_ho["por_activo"], "por_año": yearly(base_ho["rets"])}
    out["holdout"]["freno_cartera"] = base_ho["freno_cartera"]
    out["historia_completa"] = {**full["stats"], "por_año": yearly(full["rets"]),
                                "freno_cartera": full["freno_cartera"]}
    pn = pd.Series(full["pnls"])
    out["operaciones"] = {"n": len(pn), "tasa_acierto": float((pn > 0).mean()),
                          "ganancia_media": float(pn[pn > 0].mean()), "perdida_media": float(pn[pn <= 0].mean()),
                          "profit_factor": float(pn[pn > 0].sum() / -pn[pn <= 0].sum())}

    # comprar y mantener equivalente
    bh = pd.DataFrame({s: load(s, cfg["interval"])["close"].resample("1D").last() for s in cfg["symbols"]})
    bh_ho = bh.loc[HOLDOUT:]
    bh_eq = (bh_ho / bh_ho.bfill().iloc[0]).ffill().fillna(1).mean(axis=1)
    out["comprar_y_mantener_holdout"] = stats(bh_eq.pct_change().dropna())
    out["btc_holdout"] = stats(bh["BTCUSDT"].loc[HOLDOUT:].pct_change().dropna())

    # estrés
    stress = {}
    for label, mod in [
        ("comisiones_x2", {"broker": {"fee_rate": 0.002, "slippage": 0.001}}),
        ("comisiones_x3", {"broker": {"fee_rate": 0.003, "slippage": 0.0015}}),
        ("target_vol_0.5", {"risk": {"target_vol": 0.5}}),
        ("target_vol_0.7", {"risk": {"target_vol": 0.7}}),
        ("sin_frenos", {"risk": {"portfolio_max_drawdown": 1.0, "daily_loss_limit": 1.0}}),
        ("freno_por_activo_35", {"risk": {"max_drawdown": 0.35}}),
        ("con_LUNA_y_FTT", {"symbols": cfg["symbols"] + ["LUNAUSDT", "FTTUSDT"]}),
        ("solo_BTC_ETH", {"symbols": ["BTCUSDT", "ETHUSDT"]}),
        ("threshold_0.5", {"strategy": {"threshold": 0.5}}),
        ("lookbacks_x0.75", {"strategy": {"lookbacks": [45, 90, 180, 360]}}),
        ("lookbacks_x1.5", {"strategy": {"lookbacks": [90, 180, 360, 720]}}),
        ("stop_2ATR", {"strategy": {"stop_atr": 2.0}}),
        ("stop_5ATR", {"strategy": {"stop_atr": 5.0}}),
        ("velas_1d", {"interval": "1d", "strategy": {"lookbacks": [10, 20, 40, 80]}}),
    ]:
        c = copy.deepcopy(cfg)
        for k, v in mod.items():
            c[k] = {**c[k], **v} if isinstance(v, dict) else v
        st_ho = run(c, start=HOLDOUT)["stats"]
        st_full = run(c)["stats"]
        stress[label] = {"holdout_sharpe": st_ho["sharpe"], "holdout_retorno": st_ho["retorno"],
                         "holdout_max_dd": st_ho["max_dd"], "total_sharpe": st_full["sharpe"],
                         "total_max_dd": st_full["max_dd"]}
    out["estres"] = stress

    out["bootstrap_1_año_desde_holdout"] = block_bootstrap(base_ho["rets"], 365)
    out["bootstrap_1_año_historia"] = block_bootstrap(full["rets"], 365)

    Path("reports").mkdir(exist_ok=True)
    full["equity"].to_csv("reports/equity_recomendada.csv")
    Path("reports/validacion.json").write_text(json.dumps(out, indent=2, ensure_ascii=False, default=float))
    print(json.dumps({k: v for k, v in out.items() if k != "config"}, indent=1, ensure_ascii=False, default=float))


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""CLI del trade bot.

Ejemplos:
  python bot.py backtest --symbol BTCUSDT --interval 1h --bars 3000
  python bot.py backtest --csv datos.csv
  python bot.py backtest --synthetic
  python bot.py paper --symbol ETHUSDT --interval 15m
  python bot.py --config config.recommended.json paper --resume     # cartera recomendada
  python bot.py live --exchange binance --symbol BTC/USDT --sandbox   # órdenes reales (testnet)
"""
from __future__ import annotations

import argparse
import json
import logging
import sys

from tradebot.broker import CcxtBroker, PaperBroker
from tradebot.data import fetch_binance, load_csv, synthetic
from tradebot.engine import Engine, backtest
from tradebot.live import restore_state, run_live, run_portfolio
from tradebot.risk import RiskConfig, RiskManager
from tradebot.strategy import STRATEGIES, make_strategy


def load_config(path: str | None) -> dict:
    if not path:
        return {}
    with open(path, encoding="utf-8") as f:
        cfg = json.load(f)
    return {k: v for k, v in cfg.items() if not k.startswith("_")}


def build(cfg: dict):
    """Crea la estrategia y el gestor de riesgo. `strategy.name` elige la familia."""
    params = dict(cfg.get("strategy", {}))
    name = params.pop("name", "ema_cross")
    strategy = make_strategy(name, **params)
    risk = RiskManager(RiskConfig(**cfg.get("risk", {})))
    return strategy, risk


def cmd_backtest(args, cfg):
    strategy, risk = build(cfg)
    if args.csv:
        df = load_csv(args.csv)
    elif args.synthetic:
        df = synthetic(args.bars)
    else:
        df = fetch_binance(args.symbol, args.interval, args.bars)
    broker = PaperBroker(cash=args.cash, **cfg.get("broker", {}))
    res = backtest(df, strategy, risk, broker)
    m = res["metrics"]
    print(f"\nPeriodo: {df.index[0]} → {df.index[-1]}  ({len(df)} velas)")
    print("-" * 46)
    for k, v in m.items():
        if k in ("retorno", "comprar_y_mantener", "max_drawdown", "tasa_acierto"):
            v = f"{v:.2%}"
        elif isinstance(v, float):
            v = f"{v:,.2f}"
        print(f"{k:<20} {v}")
    if args.trades:
        print("\nOperaciones:")
        for t in res["trades"]:
            print(f"  {t.time[:16]}  {t.side:<4} {t.qty:>12.6f} @ {t.price:>12.2f}  {t.reason}")
    if args.plot:
        import matplotlib.pyplot as plt
        res["equity"].plot(title="Curva de capital")
        plt.savefig(args.plot, dpi=120, bbox_inches="tight")
        print(f"\nGráfico guardado en {args.plot}")


def cmd_paper(args, cfg):
    symbols = args.symbols or cfg.get("symbols") or [args.symbol]
    engines = {}
    for sym in symbols:
        strategy, risk = build(cfg)           # frenos de riesgo independientes por activo
        broker = PaperBroker(cash=args.cash / len(symbols), **cfg.get("broker", {}))
        engines[sym] = Engine(strategy, risk, broker)
    print(f"Paper trading: {', '.join(symbols)}  velas {args.interval}  "
          f"capital {args.cash:,.0f} ({args.cash / len(symbols):,.0f} por activo)  "
          f"estrategia {engines[symbols[0]].strategy!r}")
    if args.resume:
        restore_state(args.state, engines)
    run_portfolio(engines, args.interval, args.poll, args.state)


def cmd_status(args, cfg):
    """Resumen de la sesión de paper trading guardada."""
    st = json.load(open(args.state, encoding="utf-8"))
    print(f"Capital total: {st['capital_total']:,.2f}")
    n_ops = 0
    for sym, a in st["activos"].items():
        ops = a["operaciones"]
        n_ops += sum(1 for t in ops if t["side"] == "sell")
        pos = f"posición {a['posicion']:.6f} @ {a['precio']:.4f} (stop {a['stop']:.4f})" if a["posicion"] > 0 else "en efectivo"
        print(f"  {sym:<10} {a['capital']:>10,.2f}  {pos}{'  DETENIDO: ' + a['detenido'] if a['detenido'] else ''}")
    print(f"Operaciones cerradas: {n_ops}")


def cmd_live(args, cfg):
    if not args.sandbox and not args.i_understand_the_risk:
        sys.exit("Modo real sin sandbox: añade --i-understand-the-risk si de verdad quieres operar dinero real.")
    strategy, risk = build(cfg)
    broker = CcxtBroker(args.exchange, args.symbol, sandbox=args.sandbox)
    run_live(Engine(strategy, risk, broker), args.symbol.replace("/", ""), args.interval, args.poll)


def main(argv=None):
    p = argparse.ArgumentParser(description="Trade bot EMA + RSI + ATR")
    p.add_argument("--config", help="archivo JSON de configuración (ver config.example.json)")
    p.add_argument("-v", "--verbose", action="store_true", help="registra cada operación")
    sub = p.add_subparsers(dest="cmd", required=True)

    def common(sp, symbol="BTCUSDT"):
        sp.add_argument("--symbol", default=symbol)
        sp.add_argument("--interval", help="1m, 5m, 15m, 1h, 4h, 1d… (por defecto el de la config o 1h)")
        sp.add_argument("--cash", type=float, default=10_000.0)

    b = sub.add_parser("backtest", help="prueba la estrategia con datos históricos")
    common(b)
    b.add_argument("--bars", type=int, default=2000)
    b.add_argument("--csv", help="CSV con columnas time,open,high,low,close,volume")
    b.add_argument("--synthetic", action="store_true", help="datos sintéticos (sin internet)")
    b.add_argument("--trades", action="store_true", help="lista las operaciones")
    b.add_argument("--plot", help="guarda la curva de capital en un PNG (requiere matplotlib)")

    pp = sub.add_parser("paper", help="opera en vivo con dinero simulado")
    common(pp)
    pp.add_argument("--symbols", nargs="+", help="varios símbolos: el capital se reparte a partes iguales")
    pp.add_argument("--poll", type=int, default=60, help="segundos entre consultas")
    pp.add_argument("--state", default="estado_bot.json", help="archivo donde se guarda el estado")
    pp.add_argument("--resume", action="store_true", help="reanuda desde el archivo de estado")

    stt = sub.add_parser("status", help="resumen de la sesión de paper trading")
    stt.add_argument("--state", default="estado_bot.json")

    lv = sub.add_parser("live", help="opera con órdenes reales vía ccxt")
    common(lv, "BTC/USDT")
    lv.add_argument("--exchange", default="binance")
    lv.add_argument("--sandbox", action="store_true", help="usa la testnet del exchange")
    lv.add_argument("--i-understand-the-risk", action="store_true")
    lv.add_argument("--poll", type=int, default=30)

    args = p.parse_args(argv)
    level = logging.INFO if (args.verbose or args.cmd != "backtest") else logging.WARNING
    logging.basicConfig(level=level, format="%(asctime)s %(levelname)s %(message)s", datefmt="%H:%M:%S")
    cfg = load_config(args.config)
    if hasattr(args, "interval"):
        args.interval = args.interval or cfg.get("interval", "1h")
    {"backtest": cmd_backtest, "paper": cmd_paper, "live": cmd_live, "status": cmd_status}[args.cmd](args, cfg)


if __name__ == "__main__":
    main()

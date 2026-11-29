#!/usr/bin/env python3
"""CLI del trade bot.

Ejemplos:
  python bot.py backtest --symbol BTCUSDT --interval 1h --bars 3000
  python bot.py backtest --csv datos.csv
  python bot.py backtest --synthetic
  python bot.py paper --symbol ETHUSDT --interval 15m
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
from tradebot.live import run_live
from tradebot.risk import RiskConfig, RiskManager
from tradebot.strategy import EmaCrossStrategy, StrategyConfig


def load_config(path: str | None) -> dict:
    if not path:
        return {}
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def build(cfg: dict):
    strategy = EmaCrossStrategy(StrategyConfig(**cfg.get("strategy", {})))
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
    strategy, risk = build(cfg)
    broker = PaperBroker(cash=args.cash, **cfg.get("broker", {}))
    run_live(Engine(strategy, risk, broker), args.symbol, args.interval, args.poll)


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
        sp.add_argument("--interval", default="1h", help="1m, 5m, 15m, 1h, 4h, 1d…")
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
    pp.add_argument("--poll", type=int, default=30, help="segundos entre consultas")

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
    {"backtest": cmd_backtest, "paper": cmd_paper, "live": cmd_live}[args.cmd](args, cfg)


if __name__ == "__main__":
    main()

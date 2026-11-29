"""Bucle en vivo: consulta velas cerradas y opera (paper por defecto)."""
from __future__ import annotations

import json
import logging
import time
from pathlib import Path

from .data import fetch_binance
from .engine import Engine

log = logging.getLogger(__name__)


def run_live(engine: Engine, symbol: str, interval: str, poll_seconds: int = 30,
             state_file: str | None = "estado_bot.json", max_iterations: int | None = None) -> None:
    strategy = engine.strategy
    last_seen = None
    it = 0
    log.info("Bot iniciado: %s %s (Ctrl+C para detener)", symbol, interval)
    try:
        while max_iterations is None or it < max_iterations:
            it += 1
            try:
                df = fetch_binance(symbol, interval, limit=strategy.warmup + 200)
            except Exception as e:  # red caída, límite de peticiones, etc.
                log.warning("Error al descargar datos: %s; reintentando", e)
                time.sleep(poll_seconds)
                continue
            closed = strategy.prepare(df.iloc[:-1])  # la última vela aún está abierta
            price = float(df["close"].iloc[-1])        # precio actual
            now = str(df.index[-1])
            engine.check_stops(price, now)
            t = closed.index[-1]
            if t != last_seen:
                bar = closed.iloc[-1]
                if last_seen is None:
                    log.info("Calentamiento listo. Última vela cerrada: %s  close %.2f", t, bar["close"])
                else:
                    engine.on_live_close(bar, price, now)
                    log.info("%s close %.2f  RSI %.1f  señal %+d  capital %.2f",
                             t, bar["close"], bar["rsi"], int(bar["signal"]), engine.broker.equity(price))
                    _save_state(state_file, engine, price)
                last_seen = t
                if engine.risk.halted:
                    log.error("Bot detenido: %s", engine.risk.halt_reason)
                    break
            time.sleep(poll_seconds)
    except KeyboardInterrupt:
        log.info("Detenido por el usuario")


def _save_state(path: str | None, engine: Engine, price: float) -> None:
    if not path:
        return
    b = engine.broker
    state = {
        "capital": b.equity(price),
        "efectivo": b.cash,
        "posicion": b.position,
        "stop": engine.pos.stop if engine.pos else None,
        "take_profit": engine.pos.take if engine.pos else None,
        "operaciones": [t.__dict__ for t in b.trades],
    }
    Path(path).write_text(json.dumps(state, indent=2, ensure_ascii=False))

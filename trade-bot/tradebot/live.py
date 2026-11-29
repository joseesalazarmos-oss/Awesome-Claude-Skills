"""Bucle en vivo: consulta velas cerradas y opera (paper por defecto).

Admite varios símbolos a la vez: cada uno tiene su propio Engine y su parte del capital.
"""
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
    run_portfolio({symbol: engine}, interval, poll_seconds, state_file, max_iterations)


def run_portfolio(engines: dict[str, Engine], interval: str, poll_seconds: int = 30,
                  state_file: str | None = "estado_bot.json", max_iterations: int | None = None) -> None:
    last_seen: dict[str, object] = {s: None for s in engines}
    prices: dict[str, float] = {}
    it = 0
    kill = min(e.risk.cfg.portfolio_max_drawdown for e in engines.values())
    peak = 0.0
    log.info("Bot iniciado: %s %s (Ctrl+C para detener)", ", ".join(engines), interval)
    try:
        while max_iterations is None or it < max_iterations:
            it += 1
            for symbol, engine in engines.items():
                step(symbol, engine, interval, last_seen, prices)
            if len(prices) == len(engines):
                total = sum(e.broker.equity(prices[s]) for s, e in engines.items())
                peak = max(peak, total)
                if peak and 1 - total / peak >= kill:
                    reason = f"drawdown de cartera {1 - total / peak:.1%} ≥ {kill:.0%}"
                    log.error("FRENO DE CARTERA: %s. Cerrando todo.", reason)
                    for s, e in engines.items():
                        if e.pos is not None or e.broker.position > 0:
                            try:
                                e.close(prices[s], "ahora", f"STOP DEL BOT: {reason}")
                            except Exception as ex:
                                log.critical("%s: NO SE PUDO CERRAR (%s). Revisa la cuenta.", s, ex)
                        e.risk.halted, e.risk.halt_reason = True, reason
            if prices:
                _save_state(state_file, engines, prices)
            if all(e.risk.halted for e in engines.values()):
                log.error("Todos los activos detenidos por los frenos de riesgo")
                break
            if max_iterations is None or it < max_iterations:
                time.sleep(poll_seconds)
    except KeyboardInterrupt:
        log.info("Detenido por el usuario")


def step(symbol: str, engine: Engine, interval: str, last_seen: dict, prices: dict) -> None:
    if engine.risk.halted and not engine.pending_exit:
        return
    strategy = engine.strategy
    try:
        df = fetch_binance(symbol, interval, limit=max(strategy.warmup * 3, strategy.warmup + 200))
    except Exception as e:  # red caída, límite de peticiones, etc.
        log.warning("%s: error al descargar datos (%s); reintento en la próxima vuelta", symbol, e)
        return
    closed = strategy.prepare(df.iloc[:-1])     # la última vela aún está abierta
    price = float(df["close"].iloc[-1])         # precio actual
    prices[symbol] = price
    now = str(df.index[-1])
    try:
        engine.check_stops(price, now)
    except Exception as e:                      # nunca dejar caer el bucle por un activo
        log.exception("%s: error comprobando stops: %s", symbol, e)
    if engine.risk.halted:
        return
    t = closed.index[-1]
    if t == last_seen[symbol]:
        return
    bar = closed.iloc[-1]
    if last_seen[symbol] is None:
        log.info("%s listo. Última vela cerrada %s  close %.4f", symbol, t, bar["close"])
    else:
        try:
            engine.on_live_close(bar, price, now)
        except Exception as e:
            log.exception("%s: error ejecutando la señal: %s", symbol, e)
        log.info("%s %s close %.4f  señal %+d  capital %.2f", symbol, t, bar["close"],
                 int(bar["signal"]), engine.broker.equity(price))
        if engine.risk.halted:
            log.error("%s detenido: %s", symbol, engine.risk.halt_reason)
    last_seen[symbol] = t


def _save_state(path: str | None, engines: dict[str, Engine], prices: dict[str, float]) -> None:
    if not path:
        return
    state, total = {}, 0.0
    for sym, e in engines.items():
        b, p = e.broker, prices.get(sym)
        if p is None:
            continue
        eq = b.equity(p)
        total += eq
        state[sym] = {
            "capital": eq, "efectivo": b.cash, "posicion": b.position, "precio": p,
            "stop": e.pos.stop if e.pos else None,
            "take_profit": e.pos.take if e.pos else None,
            "venta_pendiente": e.pending_exit,
            "detenido": e.risk.halt_reason or None,
            "operaciones": [t.__dict__ for t in b.trades],
        }
    Path(path).write_text(json.dumps({"capital_total": total, "activos": state},
                                     indent=2, ensure_ascii=False))


def restore_state(path: str, engines: dict[str, Engine]) -> bool:
    """Reanuda una sesión de paper trading desde el archivo de estado."""
    from .broker import Trade
    from .engine import OpenPosition

    p = Path(path)
    if not p.exists():
        return False
    data = json.loads(p.read_text()).get("activos", {})
    for sym, st in data.items():
        e = engines.get(sym)
        if e is None or not hasattr(e.broker, "trades"):
            continue
        e.broker.cash = st["efectivo"]
        e.broker.position = st["posicion"]
        e.broker.trades = [Trade(**t) for t in st["operaciones"]]
        e.pending_exit = st.get("venta_pendiente")
        if st["posicion"] > 0 and st.get("stop") is not None:
            last_buy = next((t for t in reversed(e.broker.trades) if t.side == "buy"), None)
            e.pos = OpenPosition(last_buy.price if last_buy else st["precio"], st["stop"], st.get("take_profit"))
        log.info("%s reanudado: efectivo %.2f, posición %.6f", sym, e.broker.cash, e.broker.position)
    return True

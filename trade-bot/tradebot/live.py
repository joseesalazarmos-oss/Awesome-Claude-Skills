"""Bucle en vivo: consulta velas cerradas y opera (paper por defecto).

Admite varios símbolos a la vez: cada uno tiene su propio Engine y su parte del capital.
"""
from __future__ import annotations

import json
import logging
import time
from datetime import datetime, timezone
from pathlib import Path

from .control import Inbox, execute, inbox_path, set_paused
from .data import fetch_binance, fetch_price
from .engine import Engine
from .notify import TelegramLogHandler, ensure_notifications

log = logging.getLogger(__name__)


def run_live(engine: Engine, symbol: str, interval: str, poll_seconds: int = 30,
             state_file: str | None = "estado_bot.json", max_iterations: int | None = None) -> None:
    run_portfolio({symbol: engine}, interval, poll_seconds, state_file, max_iterations)


def run_portfolio(engines: dict[str, Engine], interval: str, poll_seconds: int = 30,
                  state_file: str | None = "estado_bot.json", max_iterations: int | None = None,
                  meta: dict | None = None, resume: bool = False, notifier=None) -> None:
    """Bucle principal. `notifier` (opcional): un Notifications o cualquier objeto con .send(texto).

    Las órdenes manuales se leen del buzón <state_file>.comandos cada segundo.
    """
    last_seen: dict[str, object] = {s: None for s in engines}
    prices: dict[str, float] = {}
    it = 0
    kill = min(e.risk.cfg.portfolio_max_drawdown for e in engines.values())
    peak = 0.0
    session = {"meta": {**(meta or {}), "intervalo": interval, "consulta_segundos": poll_seconds,
                        "freno_cartera": kill, "simbolos": list(engines)},
               "historial": [], "pico_capital": 0.0, "capital_inicial": None}
    if resume and state_file and Path(state_file).exists():   # conserva historial y máximo
        old = json.loads(Path(state_file).read_text())
        session["historial"] = old.get("historial", [])
        session["capital_inicial"] = old.get("capital_inicial")
        session["meta"]["inicio"] = (old.get("meta") or {}).get("inicio")
        session["comandos"] = old.get("comandos", [])
        peak = float(old.get("pico_capital") or 0.0)
        if (old.get("meta") or {}).get("pausado"):
            set_paused(engines, session, True)
            log.warning("El bot estaba EN PAUSA y sigue en pausa (usa 'reanudar')")
    session["meta"].setdefault("inicio", None)
    session["meta"]["inicio"] = session["meta"]["inicio"] or _now()
    session["meta"].setdefault("pausado", False)
    inbox = Inbox(inbox_path(state_file)) if state_file else None
    seen_trades = {s: len(e.broker.trades) for s, e in engines.items()}
    halted_before = {s: e.risk.halted for s, e in engines.items()}
    pending_before = {s: bool(e.pending_exit) for s, e in engines.items()}
    notif = ensure_notifications(notifier)
    log_handler = None
    if notif is not None:
        log_handler = TelegramLogHandler(notif)
        logging.getLogger("tradebot").addHandler(log_handler)

    def process_inbox() -> bool:
        if inbox is None:
            return False
        cmds = inbox.take()
        for cmd in cmds:
            res = execute(cmd, engines, prices, session, price_fn=fetch_price)
            if notif:
                notif.on_command(res)
        if cmds:
            report_trades()
            if prices:
                _save_state(state_file, engines, prices, session)
        return bool(cmds)

    def report_trades(kill_reason: str | None = None) -> None:
        if notif is None:
            return
        total_now = (sum(e.broker.equity(prices[s]) for s, e in engines.items())
                     if len(prices) == len(engines) else None)
        for s, e in engines.items():
            new = e.broker.trades[seen_trades[s]:]
            seen_trades[s] = len(e.broker.trades)
            for t in new:
                notif.on_trade(s, t, e, total_now)
            if e.pending_exit and not pending_before[s]:
                notif.on_pending(s, e.pending_exit)
            pending_before[s] = bool(e.pending_exit)
            if e.risk.halted and not halted_before[s]:
                halted_before[s] = True
                if not kill_reason:              # el freno de cartera se avisa una sola vez
                    notif.on_halt(s, e.risk.halt_reason)
        if kill_reason:
            notif.on_kill(kill_reason)

    log.info("Bot iniciado: %s %s (Ctrl+C para detener)", ", ".join(engines), interval)
    if notif:
        notif.on_start(session, engines)
    try:
        while max_iterations is None or it < max_iterations:
            it += 1
            process_inbox()
            for symbol, engine in engines.items():
                step(symbol, engine, interval, last_seen, prices)
                process_inbox()                    # entre moneda y moneda: las órdenes no esperan la vuelta
            if len(prices) == len(engines):
                total = sum(e.broker.equity(prices[s]) for s, e in engines.items())
                peak = max(peak, total)
                session["pico_capital"] = peak
                if session["capital_inicial"] is None:
                    session["capital_inicial"] = total
                _append_history(session["historial"], total)
                if notif:
                    notif.on_tick(session, engines, prices, total, peak)
                if peak and 1 - total / peak >= kill:
                    reason = f"drawdown de cartera {1 - total / peak:.1%} ≥ {kill:.0%}"
                    log.error("FRENO DE CARTERA: %s. Cerrando todo.", reason, extra={"ya_notificado": True})
                    for s, e in engines.items():
                        if e.pos is not None or e.broker.position > 0:
                            try:
                                e.close(prices[s], _now(), f"STOP DEL BOT: {reason}")
                            except Exception as ex:
                                log.critical("%s: NO SE PUDO CERRAR (%s). Revisa la cuenta.", s, ex)
                        e.risk.halted, e.risk.halt_reason = True, reason
                    report_trades(kill_reason=reason)
            report_trades()
            if prices:
                _save_state(state_file, engines, prices, session)
            if all(e.risk.halted for e in engines.values()):
                log.error("Todos los activos detenidos por los frenos de riesgo", extra={"ya_notificado": True})
                if notif:
                    notif.on_stop("todos los activos están parados por los frenos de riesgo")
                break
            if max_iterations is None or it < max_iterations:
                waited = 0.0                       # espera en tramos de 1 s para atender órdenes al momento
                while True:
                    time.sleep(max(0.0, min(1.0, poll_seconds - waited)))
                    waited += 1.0
                    process_inbox()
                    if waited >= poll_seconds:
                        break
    except KeyboardInterrupt:
        log.info("Detenido por el usuario")
        if notif:
            notif.on_stop("manualmente desde el ordenador (Ctrl+C)")
    except Exception as exc:
        log.critical("El bot se ha caído: %s", exc, extra={"ya_notificado": True})
        if notif:
            notif.on_crash(exc)
        raise
    finally:
        if log_handler is not None:
            logging.getLogger("tradebot").removeHandler(log_handler)


def step(symbol: str, engine: Engine, interval: str, last_seen: dict, prices: dict) -> None:
    if engine.risk.halted and not engine.pending_exit:
        return
    strategy = engine.strategy
    try:
        df = fetch_binance(symbol, interval, limit=max(strategy.warmup * 3, strategy.warmup + 200))
    except Exception as e:  # red caída, límite de peticiones, etc.
        engine.data_failures = getattr(engine, "data_failures", 0) + 1
        log.warning("%s: error al descargar datos (%s); reintento en la próxima vuelta", symbol, e)
        if engine.data_failures == 5:
            log.error("%s: 5 consultas seguidas sin datos de mercado (%s). Los stops no se vigilan "
                      "mientras no haya precios.", symbol, type(e).__name__)
        return
    engine.data_failures = 0
    closed = strategy.prepare(df.iloc[:-1])     # la última vela aún está abierta
    price = float(df["close"].iloc[-1])         # precio actual
    last = closed.iloc[-1]
    engine.last_info = {"vela": str(closed.index[-1]), "cierre": float(last["close"]),
                        "senal": int(last["signal"]),
                        "puntuacion": float(last["score"]) if "score" in closed.columns else None}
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


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _append_history(hist: list, total: float, max_points: int = 4000) -> None:
    hist.append([_now(), round(total, 2)])
    if len(hist) > max_points:          # adelgaza la mitad antigua para no crecer sin límite
        half = len(hist) // 2
        hist[:half] = hist[:half:2]


def _save_state(path: str | None, engines: dict[str, Engine], prices: dict[str, float],
                session: dict | None = None) -> None:
    if not path:
        return
    state, total = {}, 0.0
    for sym, e in engines.items():
        b, p = e.broker, prices.get(sym)
        if p is None:
            continue
        eq = b.equity(p)
        total += eq
        cfg = e.strategy.cfg
        info = getattr(e, "last_info", {}) or {}
        state[sym] = {
            "capital": eq, "efectivo": b.cash, "posicion": b.position, "precio": p,
            "entrada": e.pos.entry if e.pos else None,
            "stop": e.pos.stop if e.pos else None,
            "take_profit": e.pos.take if e.pos else None,
            "venta_pendiente": e.pending_exit,
            "detenido": e.risk.halt_reason or None,
            "ultima_vela": info.get("vela"),
            "puntuacion": info.get("puntuacion"),
            "umbral": getattr(cfg, "threshold", None),
            "votos_total": len(getattr(cfg, "lookbacks", ()) or ()) or None,
            "operaciones": [t.__dict__ for t in b.trades],
        }
    out = {"capital_total": total, "actualizado": _now(), "activos": state}
    if session:
        out.update(session)
    tmp = Path(str(path) + ".tmp")
    tmp.write_text(json.dumps(out, indent=2, ensure_ascii=False))
    tmp.replace(path)                  # escritura atómica: el panel nunca lee un archivo a medias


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

"""Órdenes manuales al bot mientras está en marcha (desde Telegram, el panel o la terminal).

Por seguridad solo existen cuatro órdenes, y ninguna puede COMPRAR ni sacar dinero:
  pausar        no abre posiciones nuevas (los stops y las ventas siguen funcionando)
  reanudar      vuelve a abrir posiciones con las señales
  cerrar SYM    vende ya esa moneda a USDT
  cerrar_todo   vende todas las monedas y pausa el bot

Las órdenes llegan por un "buzón": un archivo junto al de estado (<estado>.comandos)
al que cualquier proceso añade una línea JSON. El bot lo vacía en cada vuelta (cada
segundo mientras espera), ejecuta las órdenes y apunta el resultado en el estado.
"""
from __future__ import annotations

import json
import logging
import os
import secrets
from datetime import datetime, timezone
from pathlib import Path

log = logging.getLogger(__name__)

ACTIONS = {
    "pausar": "Pausar (no abrir posiciones nuevas)",
    "reanudar": "Reanudar",
    "cerrar": "Vender una moneda",
    "cerrar_todo": "Vender todo y pausar",
}
MAX_LOG = 30


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def inbox_path(state_path: str) -> str:
    return f"{state_path}.comandos"


def normalize_symbol(sym: str | None, symbols: list[str] | None = None) -> str | None:
    if not sym:
        return None
    s = sym.strip().upper().replace("/", "")
    if symbols:
        for full in symbols:
            if s == full or s == full[:-4] or s == full.replace("USDT", ""):
                return full
    return s if s.endswith("USDT") else s + "USDT"


class Inbox:
    """Buzón de órdenes basado en archivo; seguro entre procesos."""

    def __init__(self, path: str):
        self.path = Path(path)

    def put(self, action: str, symbol: str | None = None, origin: str = "terminal") -> dict:
        action = (action or "").strip().lower()
        if action not in ACTIONS:
            raise ValueError(f"Orden desconocida: {action!r}. Válidas: {', '.join(ACTIONS)}")
        if action == "cerrar" and not symbol:
            raise ValueError("Falta la moneda: cerrar BTC")
        cmd = {"id": secrets.token_hex(4), "accion": action,
               "simbolo": normalize_symbol(symbol) if action == "cerrar" else None,
               "origen": str(origin)[:20], "hora": _now()}
        line = (json.dumps(cmd, ensure_ascii=False) + "\n").encode("utf-8")
        fd = os.open(self.path, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o600)
        try:
            os.write(fd, line)            # una sola escritura con O_APPEND: atómica para líneas cortas
        finally:
            os.close(fd)
        return cmd

    def take(self) -> list[dict]:
        if not self.path.exists():
            return []
        work = self.path.with_name(self.path.name + f".{os.getpid()}.procesando")
        try:
            os.replace(self.path, work)   # los escritores siguientes crean un buzón nuevo
        except FileNotFoundError:
            return []
        cmds = []
        for line in work.read_text(encoding="utf-8").splitlines():
            try:
                c = json.loads(line)
                if c.get("accion") in ACTIONS:
                    cmds.append(c)
            except json.JSONDecodeError:
                log.warning("Línea inválida en el buzón de órdenes, ignorada")
        work.unlink(missing_ok=True)
        return cmds


def set_paused(engines: dict, session: dict, paused: bool) -> None:
    for e in engines.values():
        e.paused = paused
    session.setdefault("meta", {})["pausado"] = paused


def execute(cmd: dict, engines: dict, prices: dict, session: dict, price_fn=None) -> dict:
    """Ejecuta una orden y la apunta en session['comandos']. Devuelve el resultado."""
    action, origin = cmd["accion"], cmd.get("origen", "?")
    ok, msg = True, ""
    try:
        if action == "pausar":
            set_paused(engines, session, True)
            msg = "Bot en pausa: no abrirá posiciones nuevas. Los stops siguen activos."
        elif action == "reanudar":
            set_paused(engines, session, False)
            msg = "Bot reanudado: vuelve a operar con las señales."
        elif action == "cerrar":
            sym = normalize_symbol(cmd.get("simbolo"), list(engines))
            if sym not in engines:
                ok, msg = False, f"{cmd.get('simbolo')} no está en la cartera del bot"
            else:
                ok, msg = _close_one(sym, engines[sym], prices, price_fn, origin)
        elif action == "cerrar_todo":
            set_paused(engines, session, True)
            parts, ok = [], True
            for sym, e in engines.items():
                if e.broker.position > 0 or e.pos is not None:
                    r_ok, r_msg = _close_one(sym, e, prices, price_fn, origin)
                    ok &= r_ok
                    parts.append(r_msg)
            msg = ("; ".join(parts) if parts else "No había posiciones abiertas") + ". Bot en pausa."
    except Exception as ex:                       # la orden falla, el bot sigue
        log.exception("Error ejecutando la orden %s", cmd)
        ok, msg = False, f"Error: {type(ex).__name__}: {ex}"
    result = {**cmd, "ejecutada": _now(), "ok": ok, "resultado": msg}
    log.warning("ORDEN MANUAL (%s) %s %s → %s", origin, action, cmd.get("simbolo") or "", msg)
    session.setdefault("comandos", []).append(result)
    session["comandos"] = session["comandos"][-MAX_LOG:]
    return result


def _es(v: float) -> str:
    return f"{v:,.6g}".replace(",", "X").replace(".", ",").replace("X", ".")


def _close_one(sym: str, engine, prices: dict, price_fn, origin: str) -> tuple[bool, str]:
    coin = sym[:-4]
    if engine.broker.position <= 0 and engine.pos is None:
        return True, f"{coin} ya estaba en USDT"
    price = prices.get(sym)
    if price is None and price_fn is not None:
        price = price_fn(sym)
    if price is None:
        return False, f"{coin}: sin precio, no se puede vender ahora"
    before = engine.broker.position
    done = engine.close(price, _now(), f"manual ({origin})")
    if done:
        return True, f"{coin} vendido ({_es(before)} a ~{_es(price)} USDT)"
    return False, f"{coin}: la venta no se completó; se reintentará sola"

"""Control y avisos por Telegram (desde el móvil, sin abrir puertos ni servidores).

Configuración (una vez):
  1. En Telegram, habla con @BotFather → /newbot → copia el token.
  2. export TRADEBOT_TELEGRAM_TOKEN="123456:ABC..."
  3. python bot.py telegram-setup     → envía /start a tu bot y te dice tu chat id
  4. export TRADEBOT_TELEGRAM_CHAT="123456789"
  5. Arranca el bot con --telegram (paper o live).

Seguridad:
  * Solo obedece al chat id configurado; los demás mensajes se ignoran.
  * Las órdenes que venden piden confirmación con un botón que caduca en 60 s.
  * No existe ninguna orden para comprar, retirar fondos ni cambiar la configuración.
  * El token nunca se escribe en los registros.
"""
from __future__ import annotations

import json
import logging
import math
import secrets
import threading
import time
from pathlib import Path

import requests

from .control import Inbox, normalize_symbol

log = logging.getLogger(__name__)
API = "https://api.telegram.org/bot{token}/{method}"
CONFIRM_SECONDS = 60

KEYBOARD = {
    "keyboard": [["📊 Estado", "🪙 Monedas"], ["⏸ Pausar", "▶️ Reanudar"], ["🛑 Vender todo"]],
    "resize_keyboard": True, "is_persistent": True,
}
BUTTON_TEXT = {"📊 Estado": "/estado", "🪙 Monedas": "/monedas", "⏸ Pausar": "/pausar",
               "▶️ Reanudar": "/reanudar", "🛑 Vender todo": "/cerrar_todo"}

HELP = (
    "Órdenes:\n"
    "/estado – resumen de la cartera\n"
    "/monedas – cada moneda y su señal\n"
    "/pausar – no abrir posiciones nuevas (los stops siguen activos)\n"
    "/reanudar – volver a operar\n"
    "/cerrar BTC – vender una moneda a USDT (pide confirmación)\n"
    "/cerrar_todo – vender todo y pausar (pide confirmación)\n\n"
    "Por seguridad, desde aquí no se puede comprar ni retirar fondos."
)


class TelegramError(Exception):
    pass


class TelegramBot:
    def __init__(self, token: str, chat_id: str | int, state_path: str,
                 http: requests.Session | None = None):
        if not token or ":" not in token:
            raise ValueError("Token de Telegram no válido")
        self._token = token
        self.chat_id = str(chat_id)
        self.state_path = state_path
        self.inbox = Inbox(f"{state_path}.comandos")
        self.http = http or requests.Session()
        self.offset = 0
        self.pending: dict[str, tuple[str, str | None, float]] = {}
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self._warned_chats: set[str] = set()

    # --- API --------------------------------------------------------------
    def api(self, method: str, _http_timeout: float = 15, **params):
        try:
            r = self.http.post(API.format(token=self._token, method=method), json=params,
                               timeout=_http_timeout)
            data = r.json()
        except Exception as ex:  # nunca propagar la URL (lleva el token)
            raise TelegramError(f"{method}: {type(ex).__name__}") from None
        if not data.get("ok"):
            raise TelegramError(f"{method}: {data.get('description', 'error')}")
        return data["result"]

    def send(self, text: str, buttons: list | None = None, keyboard: bool = False) -> None:
        params = {"chat_id": self.chat_id, "text": text[:4000]}
        if buttons:
            params["reply_markup"] = {"inline_keyboard": buttons}
        elif keyboard:
            params["reply_markup"] = KEYBOARD
        self.api("sendMessage", **params)

    # --- bucle de lectura ---------------------------------------------------
    def start(self) -> None:
        try:
            # descarta mensajes antiguos para no ejecutar órdenes viejas al arrancar
            old = self.api("getUpdates", offset=-1, timeout=0)
            if old:
                self.offset = old[-1]["update_id"] + 1
        except TelegramError as ex:
            log.warning("Telegram no disponible al arrancar (%s); se reintentará", ex)
        self._thread = threading.Thread(target=self._loop, name="telegram", daemon=True)
        self._thread.start()
        log.info("Telegram activo (chat %s)", self.chat_id)

    def stop(self) -> None:
        self._stop.set()

    def _loop(self) -> None:
        backoff = 2
        while not self._stop.is_set():
            try:
                updates = self.api("getUpdates", _http_timeout=35, offset=self.offset, timeout=25)
                backoff = 2
            except TelegramError as ex:
                log.warning("Telegram: %s; reintento en %ss", ex, backoff)
                self._stop.wait(backoff)
                backoff = min(backoff * 2, 60)
                continue
            for u in updates:
                self.offset = u["update_id"] + 1
                try:
                    self.handle(u)
                except Exception:
                    log.exception("Error procesando un mensaje de Telegram")

    # --- lógica -------------------------------------------------------------
    def _allowed(self, chat) -> bool:
        cid = str((chat or {}).get("id"))
        if cid == self.chat_id:
            return True
        if cid not in self._warned_chats:
            self._warned_chats.add(cid)
            log.warning("Telegram: mensaje de un chat NO autorizado (%s) ignorado", cid)
        return False

    def handle(self, update: dict) -> None:
        if "callback_query" in update:
            self._on_button(update["callback_query"])
            return
        msg = update.get("message") or {}
        if not self._allowed(msg.get("chat")):
            return
        text = (msg.get("text") or "").strip()
        text = BUTTON_TEXT.get(text, text)
        if not text.startswith("/"):
            self.send("No te entiendo. " + HELP, keyboard=True)
            return
        cmd, *args = text[1:].split()
        cmd = cmd.split("@")[0].lower()
        if cmd in ("start", "ayuda", "help"):
            self.send("🤖 Control del trade bot.\n\n" + HELP, keyboard=True)
        elif cmd == "estado":
            self.send(self.summary())
        elif cmd == "monedas":
            text, buttons = self.coins()
            self.send(text, buttons=buttons or None)
        elif cmd in ("pausar", "reanudar"):
            self.inbox.put(cmd, origin="telegram")
            self.send("⏳ Orden enviada al bot…")
        elif cmd == "cerrar":
            if not args:
                self.send("Indica la moneda: /cerrar BTC")
                return
            self._ask_confirm("cerrar", args[0])
        elif cmd in ("cerrar_todo", "vender_todo"):
            self._ask_confirm("cerrar_todo", None)
        else:
            self.send("Orden desconocida.\n\n" + HELP)

    def _ask_confirm(self, action: str, symbol: str | None) -> None:
        sym = normalize_symbol(symbol) if symbol else None
        nonce = secrets.token_hex(6)
        self.pending = {k: v for k, v in self.pending.items() if v[2] > time.time()}
        self.pending[nonce] = (action, sym, time.time() + CONFIRM_SECONDS)
        what = f"vender {sym[:-4]} a USDT" if sym else "VENDER TODAS las monedas a USDT y pausar el bot"
        self.send(f"⚠️ ¿Seguro que quieres {what}?\nTienes {CONFIRM_SECONDS} s para confirmar.",
                  buttons=[[{"text": "✅ Sí, vender", "callback_data": f"ok:{nonce}"},
                            {"text": "Cancelar", "callback_data": f"no:{nonce}"}]])

    def _on_button(self, q: dict) -> None:
        msg = q.get("message") or {}
        try:
            self.api("answerCallbackQuery", callback_query_id=q.get("id"))
        except TelegramError:
            pass
        if not self._allowed(msg.get("chat")):
            return
        data = q.get("data") or ""
        kind, _, nonce = data.partition(":")
        if kind == "sell":                     # botón "Vender X" de /monedas → pide confirmación
            self._ask_confirm("cerrar", nonce)
            return
        item = self.pending.pop(nonce, None)
        if kind == "no" or item is None or item[2] < time.time():
            self._edit(msg, "Cancelado." if kind == "no" else "La confirmación ha caducado. Vuelve a pedirlo.")
            return
        action, sym, _ = item
        self.inbox.put(action, sym, origin="telegram")
        self._edit(msg, "⏳ Orden enviada al bot…")

    def _edit(self, msg: dict, text: str) -> None:
        try:
            self.api("editMessageText", chat_id=self.chat_id, message_id=msg.get("message_id"), text=text)
        except TelegramError:
            self.send(text)

    # --- textos -------------------------------------------------------------
    def _state(self) -> dict | None:
        p = Path(self.state_path)
        if not p.exists():
            return None
        try:
            return json.loads(p.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return None

    def summary(self) -> str:
        s = self._state()
        if not s:
            return "Todavía no hay estado: el bot está arrancando."
        meta = s.get("meta") or {}
        total, start = s["capital_total"], s.get("capital_inicial") or s["capital_total"]
        peak = max(s.get("pico_capital") or 0, total)
        act = s.get("activos", {})
        inpos = [k[:-4] for k, a in act.items() if a["posicion"] > 0 and a.get("stop") is not None]
        lines = [
            f"{'⏸ EN PAUSA' if meta.get('pausado') else '▶️ Operando'} · {meta.get('modo', '')}",
            f"💰 Capital: {total:,.2f} USDT ({(total / start - 1) * 100:+.1f} % desde el inicio)",
            f"📉 Caída desde el máximo: {(1 - total / peak) * 100 if peak else 0:.1f} %"
            + (f" (freno al {meta['freno_cartera'] * 100:.0f} %)" if meta.get("freno_cartera", 1) < 1 else ""),
            f"🪙 Invertido en: {', '.join(inpos) if inpos else 'nada (todo en USDT)'}",
            f"🕒 Actualizado: {s.get('actualizado', '?')[11:16]} UTC",
        ]
        halted = [a["detenido"] for a in act.values() if a.get("detenido")]
        if halted:
            lines.append(f"🛑 Detenido: {halted[0]}")
        return "\n".join(lines)

    def coins(self) -> tuple[str, list]:
        s = self._state()
        if not s:
            return "Todavía no hay estado.", []
        lines, buttons = [], []
        for sym, a in s.get("activos", {}).items():
            coin = sym[:-4]
            if a["posicion"] > 0 and a.get("stop") is not None:
                res = (a["precio"] / a["entrada"] - 1) * 100 if a.get("entrada") else 0
                lines.append(f"🔵 {coin}: en posición {res:+.1f} % · stop {a['stop']:.6g}")
                buttons.append({"text": f"Vender {coin}", "callback_data": f"sell:{coin}"})
            else:
                v = ""
                if a.get("puntuacion") is not None and a.get("votos_total"):
                    votes = round(a["puntuacion"] * a["votos_total"])
                    need = math.ceil((a.get("umbral") or 0.5) * a["votos_total"] - 1e-9)
                    v = f" · votos {votes}/{a['votos_total']} (compra con {need})"
                lines.append(f"⚪ {coin}: en USDT{v}")
        rows = [buttons[i:i + 3] for i in range(0, len(buttons), 3)]
        return "\n".join(lines) or "Sin monedas.", rows


def discover_chat_id(token: str, wait_seconds: int = 120) -> str | None:
    """Espera a que alguien escriba al bot y devuelve su chat id (para la configuración)."""
    bot = TelegramBot(token, "0", state_path="/dev/null")
    me = bot.api("getMe")
    print(f"Bot @{me.get('username')} listo. Ábrelo en Telegram y envíale /start (esperando {wait_seconds} s)…")
    deadline = time.time() + wait_seconds
    offset = 0
    while time.time() < deadline:
        ups = bot.api("getUpdates", _http_timeout=30, offset=offset, timeout=20)
        for u in ups:
            offset = u["update_id"] + 1
            chat = (u.get("message") or {}).get("chat") or {}
            if chat.get("id") is not None:
                return str(chat["id"])
    return None


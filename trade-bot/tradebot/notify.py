"""Notificaciones del bot (Telegram u otro canal con un método .send(texto)).

Qué avisa (configurable en la sección "notificaciones" del JSON de configuración):

  operaciones     cada compra y venta, con importe, stop y resultado de la operación
  frenos          freno de cartera, activos detenidos, ventas pendientes (siempre activo)
  alertas_caida   aviso al cruzar caídas desde el máximo (p. ej. 10 % y 20 %), antes del freno
  resumen_diario  resumen a la hora indicada ("21:00", hora local del equipo o `zona_horaria`)
  senal_cerca     cuando a una moneda le falta un voto para comprar
  errores         errores del bot (descargas, órdenes rechazadas…), sin repetir el mismo en 30 min
  arranque/parada inicio, parada y caídas inesperadas del bot (siempre activo)

Desde Telegram se pueden silenciar temporalmente los avisos no críticos (/silenciar 2).
Los críticos (frenos, caídas del bot, alertas de caída) llegan siempre.
"""
from __future__ import annotations

import logging
import math
import threading
import time
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone

log = logging.getLogger(__name__)


@dataclass
class NotifyConfig:
    operaciones: bool = True
    alertas_caida: list[float] = field(default_factory=lambda: [0.10, 0.20])
    resumen_diario: str | None = "21:00"
    zona_horaria: str | None = None          # None = hora local del equipo
    senal_cerca: bool = False
    errores: bool = True
    errores_repeticion_min: int = 30

    def tz(self):
        if not self.zona_horaria:
            return datetime.now().astimezone().tzinfo
        from zoneinfo import ZoneInfo
        return ZoneInfo(self.zona_horaria)


def _es(text: str) -> str:
    """1,234.5 → 1.234,5 y signo menos tipográfico."""
    return text.replace(",", "X").replace(".", ",").replace("X", ".").replace("-", "−")


def _money(v: float) -> str:
    return _es(f"{v:,.2f}")


def _num(v: float) -> str:
    return _es(f"{v:,.6g}")


def _pct(v: float, sign: bool = True) -> str:
    return _es(f"{v * 100:+.1f}" if sign else f"{v * 100:.1f}") + " %"


def _dur(seconds: float) -> str:
    h = seconds / 3600
    if h < 1:
        return f"{max(1, round(seconds / 60))} min"
    if h < 48:
        return f"{h:.0f} h"
    return f"{h / 24:.0f} días"


def _parse_time(s: str) -> datetime | None:
    try:
        return datetime.fromisoformat(str(s).replace(" ", "T"))
    except ValueError:
        return None


class Notifications:
    def __init__(self, sender, cfg: NotifyConfig | None = None):
        self.sender = sender
        self.cfg = cfg or NotifyConfig()
        self.muted_until = 0.0
        self._recent: dict[str, float] = {}
        self._lock = threading.Lock()
        self._near: dict[str, int] = {}
        self.sent_count = 0

    # --- envío ----------------------------------------------------------------
    def send(self, text: str, critical: bool = False, key: str | None = None) -> bool:
        if not critical and time.time() < self.muted_until:
            return False
        if key:
            with self._lock:
                last = self._recent.get(key, 0)
                if time.time() - last < self.cfg.errores_repeticion_min * 60:
                    return False
                self._recent[key] = time.time()
        try:
            self.sender.send(text)
            self.sent_count += 1
            return True
        except Exception as ex:                       # un fallo de Telegram nunca para el bot
            log.warning("No se pudo enviar el aviso (%s)", type(ex).__name__)
            return False

    def mute(self, hours: float) -> None:
        self.muted_until = time.time() + hours * 3600

    def unmute(self) -> None:
        self.muted_until = 0.0

    def muted_text(self) -> str | None:
        if time.time() >= self.muted_until:
            return None
        until = datetime.fromtimestamp(self.muted_until, self.cfg.tz())
        return until.strftime("%H:%M")

    # --- eventos del bot --------------------------------------------------------
    def on_start(self, session: dict, engines: dict) -> None:
        m = session.get("meta", {})
        extra = []
        if m.get("pausado"):
            extra.append("⏸ Sigue EN PAUSA (no abrirá posiciones nuevas).")
        open_pos = [s[:-4] for s, e in engines.items() if e.pos is not None]
        if open_pos:
            extra.append(f"Posiciones abiertas: {', '.join(open_pos)}.")
        summary = f"a las {self.cfg.resumen_diario}" if self.cfg.resumen_diario else "desactivado"
        self.send(f"🤖 Bot iniciado · {m.get('modo', '')}\n{len(engines)} monedas, velas {m.get('intervalo', '')}.\n"
                  + ("\n".join(extra) + "\n" if extra else "")
                  + f"Resumen diario {summary}.", critical=True)

    def on_stop(self, reason: str) -> None:
        self.send(f"⏹️ Bot detenido: {reason}", critical=True)

    def on_crash(self, exc: BaseException) -> None:
        self.send(f"💥 El bot se ha caído por un error inesperado:\n{type(exc).__name__}: {str(exc)[:300]}\n"
                  "Las posiciones abiertas NO están vigiladas hasta que lo reinicies (con --resume).",
                  critical=True)

    def on_trade(self, sym: str, trade, engine, total: float | None) -> None:
        if not self.cfg.operaciones:
            return
        coin = sym[:-4]
        value = trade.qty * trade.price
        if trade.side == "buy":
            lines = [f"🟢 Compra {coin}", f"{_num(trade.qty)} a {_num(trade.price)} = {_money(value)} USDT"
                     + (f" ({_pct(value / total, False)} del capital)" if total else "")]
            if engine.pos is not None:
                lines.append(f"Stop {_num(engine.pos.stop)} ({_pct(engine.pos.stop / trade.price - 1)})")
        else:
            lines = [f"🔴 Venta {coin} · {trade.reason}", f"{_num(trade.qty)} a {_num(trade.price)} = {_money(value)} USDT"]
            trades = engine.broker.trades
            i = next((k for k in range(len(trades) - 1, -1, -1) if trades[k] is trade), len(trades))
            buy = next((trades[k] for k in range(i - 1, -1, -1) if trades[k].side == "buy"), None)
            if buy:
                cost = buy.qty * buy.price + buy.fee
                frac = trade.qty / buy.qty if buy.qty else 1
                pnl = value - trade.fee - cost * frac
                t0, t1 = _parse_time(buy.time), _parse_time(trade.time)
                held = f" en {_dur((t1 - t0).total_seconds())}" if t0 and t1 and t0.tzinfo and t1.tzinfo else ""
                icon = "✅" if pnl > 0 else "❌"
                lines.append(f"{icon} Resultado {'+' if pnl >= 0 else '−'}{_money(abs(pnl))} USDT "
                             f"({_pct(pnl / (cost * frac)) if cost else ''}){held}")
        self.send("\n".join(lines))

    def on_halt(self, sym: str, reason: str) -> None:
        self.send(f"🛑 {sym[:-4]} detenido: {reason}", critical=True)

    def on_kill(self, reason: str) -> None:
        self.send(f"🚨 FRENO DE CARTERA: {reason}.\nEl bot ha vendido todo y se ha detenido.", critical=True)

    def on_pending(self, sym: str, reason: str) -> None:
        self.send(f"⚠️ No se pudo vender {sym[:-4]} ({reason}). El bot lo reintenta en cada consulta.",
                  critical=True, key=f"pend:{sym}")

    def on_command(self, res: dict) -> None:
        self.send(("✅ " if res["ok"] else "⚠️ ") + res["resultado"], critical=True)

    def on_error(self, text: str) -> None:
        if self.cfg.errores:
            self.send(f"⚠️ {text[:500]}", key=f"err:{text[:80]}")

    # --- comprobaciones periódicas ------------------------------------------------
    def on_tick(self, session: dict, engines: dict, prices: dict, total: float, peak: float,
                now: datetime | None = None) -> None:
        st = session.setdefault("notificaciones", {})
        self._drawdown(st, session, total, peak)
        self._daily(st, session, engines, prices, total, peak, now)
        if self.cfg.senal_cerca:
            self._near_signal(engines)

    def _drawdown(self, st: dict, session: dict, total: float, peak: float) -> None:
        if not peak:
            return
        dd = 1 - total / peak
        sent = set(st.get("alertas_caida_enviadas", []))
        kill = session.get("meta", {}).get("freno_cartera", 1.0)
        for th in sorted(self.cfg.alertas_caida or []):
            if dd >= th and th not in sent and th < kill:
                self.send(f"📉 Caída del {_pct(dd, False)} desde el máximo ({_money(peak)} → {_money(total)} USDT)."
                          + (f"\nEl freno de cartera vende todo al {_pct(kill, False)}." if kill < 1 else ""),
                          critical=True)
                sent.add(th)
            elif dd < th / 2:
                sent.discard(th)                       # se rearma al recuperarse
        st["alertas_caida_enviadas"] = sorted(sent)

    def _daily(self, st, session, engines, prices, total, peak, now=None) -> None:
        if not self.cfg.resumen_diario:
            return
        now = (now or datetime.now(timezone.utc)).astimezone(self.cfg.tz())
        hh, mm = (int(x) for x in self.cfg.resumen_diario.split(":"))
        due = now.replace(hour=hh, minute=mm, second=0, microsecond=0)
        today = now.date().isoformat()
        if now < due or st.get("ultimo_resumen") == today:
            return
        if st.get("ultimo_resumen") is None and now - due > timedelta(hours=1):
            st["ultimo_resumen"] = today               # primer arranque tarde: empieza mañana
            st["capital_resumen"] = total
            return
        prev = st.get("capital_resumen") or session.get("capital_inicial") or total
        start = session.get("capital_inicial") or total
        meta = session.get("meta", {})
        lines = [f"📊 Resumen del día · {now.strftime('%d/%m')}",
                 f"💰 Capital {_money(total)} USDT",
                 f"Hoy {'+' if total >= prev else '−'}{_money(abs(total - prev))} ({_pct(total / prev - 1)}) · "
                 f"desde el inicio {_pct(total / start - 1)}",
                 f"📉 Caída desde el máximo {_pct(1 - total / peak if peak else 0, False)}"]
        pos = []
        for s, e in engines.items():
            if e.pos is not None and s in prices:
                pos.append(f"{s[:-4]} {_pct(prices[s] / e.pos.entry - 1)}")
        lines.append("🪙 Posiciones: " + (", ".join(pos) if pos else "ninguna (todo en USDT)"))
        since = _parse_time(st.get("ultimo_resumen_hora") or "") or (now - timedelta(days=1))
        n_trades = sum(1 for e in engines.values() for t in e.broker.trades
                       if (_parse_time(t.time) or since) > since)
        lines.append(f"🔁 Operaciones en las últimas 24 h: {n_trades}")
        if meta.get("pausado"):
            lines.append("⏸ El bot está EN PAUSA")
        self.send("\n".join(lines))
        st.update(ultimo_resumen=today, capital_resumen=total, ultimo_resumen_hora=now.isoformat())

    def _near_signal(self, engines: dict) -> None:
        for s, e in engines.items():
            info = getattr(e, "last_info", {}) or {}
            score, cfg = info.get("puntuacion"), e.strategy.cfg
            n = len(getattr(cfg, "lookbacks", ()) or ())
            if score is None or not n or e.pos is not None:
                continue
            votes, need = round(score * n), math.ceil(getattr(cfg, "threshold", 0.5) * n - 1e-9)
            prev = self._near.get(s)
            self._near[s] = votes
            if prev is not None and votes == need - 1 and prev < need - 1:
                self.send(f"👀 {s[:-4]} está a 1 voto de la señal de compra ({votes}/{n}).")


class TelegramLogHandler(logging.Handler):
    """Reenvía los errores del bot como notificación (sin repetir el mismo en 30 min)."""

    def __init__(self, notifications: Notifications):
        super().__init__(level=logging.ERROR)
        self.n = notifications

    def emit(self, record: logging.LogRecord) -> None:
        if record.name.startswith(("tradebot.telegram", "tradebot.notify", "urllib3", "requests")):
            return                                     # evita bucles si falla el propio Telegram
        if getattr(record, "ya_notificado", False):
            return
        try:
            self.n.on_error(record.getMessage())
        except Exception:
            pass


def ensure_notifications(notifier) -> Notifications | None:
    """Acepta None, un Notifications o cualquier objeto con .send(texto)."""
    if notifier is None or isinstance(notifier, Notifications):
        return notifier
    return Notifications(notifier)

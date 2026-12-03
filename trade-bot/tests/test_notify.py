"""Notificaciones: formato, alertas, resumen diario, silencio, errores, vigilante."""
import json
import logging
import os
import stat
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import tradebot.live as live  # noqa: E402
from tradebot.broker import PaperBroker  # noqa: E402
from tradebot.engine import Engine  # noqa: E402
from tradebot.notify import Notifications, NotifyConfig, TelegramLogHandler  # noqa: E402
from tradebot.risk import RiskConfig, RiskManager  # noqa: E402
from tradebot.strategy import make_strategy  # noqa: E402
from tradebot.telegram import TelegramBot, load_credentials, save_credentials, watch_state  # noqa: E402


class Inbox:
    def __init__(self):
        self.msgs = []

    def send(self, text, **kw):
        self.msgs.append(text)


def notif(**cfg):
    box = Inbox()
    return Notifications(box, NotifyConfig(**{"resumen_diario": None, **cfg})), box


def engine():
    return Engine(make_strategy("donchian_ens"), RiskManager(RiskConfig(risk_per_trade=1, max_drawdown=1)),
                  PaperBroker(cash=1000, slippage=0, fee_rate=0.001))


def test_buy_and_sell_messages_include_amount_stop_and_result():
    n, box = notif()
    e = engine()
    e.open_long(100.0, 2.0, "2026-11-01 00:00:00+00:00")
    n.on_trade("ETHUSDT", e.broker.trades[-1], e, 1000.0)
    assert box.msgs[-1].startswith("🟢 Compra ETH") and "USDT" in box.msgs[-1] and "Stop 94" in box.msgs[-1]
    e.close(110.0, "2026-11-04 00:00:00+00:00", "señal de salida")
    n.on_trade("ETHUSDT", e.broker.trades[-1], e, 1000.0)
    m = box.msgs[-1]
    assert m.startswith("🔴 Venta ETH · señal de salida")
    assert "✅ Resultado +" in m and "en 3 días" in m and "+9,8 %" in m   # 10 % menos comisiones


def test_losing_sell_is_marked():
    n, box = notif()
    e = engine()
    e.open_long(100.0, 2.0, "2026-11-01 00:00:00+00:00")
    e.close(95.0, "2026-11-01 06:00:00+00:00", "stop-loss")
    n.on_trade("BTCUSDT", e.broker.trades[-1], e, 1000.0)
    assert "❌ Resultado −" in box.msgs[-1] and "en 6 h" in box.msgs[-1]


def test_drawdown_alerts_once_and_rearm():
    n, box = notif(alertas_caida=[0.10, 0.20])
    session = {"meta": {"freno_cartera": 0.30}}
    n.on_tick(session, {}, {}, 950, 1000)
    assert box.msgs == []
    n.on_tick(session, {}, {}, 890, 1000)
    n.on_tick(session, {}, {}, 880, 1000)                 # sigue abajo: no repite
    assert len(box.msgs) == 1 and "Caída del 11,0 %" in box.msgs[0] and "30,0 %" in box.msgs[0]
    n.on_tick(session, {}, {}, 790, 1000)
    assert len(box.msgs) == 2 and "21,0 %" in box.msgs[1]
    n.on_tick(session, {}, {}, 990, 1000)                 # se recupera → se rearma
    n.on_tick(session, {}, {}, 880, 1000)
    assert len(box.msgs) == 3
    assert session["notificaciones"]["alertas_caida_enviadas"] == [0.1]


def test_daily_summary_once_per_day_and_survives_restart():
    n, box = notif(resumen_diario="21:00", zona_horaria="UTC")
    session = {"meta": {"modo": "PAPER"}, "capital_inicial": 1000}
    e = engine()
    e.open_long(100.0, 2.0, "2026-11-29 10:00:00+00:00")
    engines = {"BTCUSDT": e}
    t = datetime(2026, 11, 29, 20, 59, tzinfo=timezone.utc)
    n.on_tick(session, engines, {"BTCUSDT": 105.0}, 1040, 1050, now=t)
    assert box.msgs == []                                 # aún no es la hora
    n.on_tick(session, engines, {"BTCUSDT": 105.0}, 1040, 1050, now=t + timedelta(minutes=2))
    assert len(box.msgs) == 1
    m = box.msgs[0]
    assert m.startswith("📊 Resumen del día · 29/11") and "1.040,00 USDT" in m and "BTC +5,0 %" in m
    assert "desde el inicio +4,0 %" in m and "Operaciones en las últimas 24 h: 1" in m
    n2, box2 = notif(resumen_diario="21:00", zona_horaria="UTC")   # "reinicio" con el mismo estado
    n2.on_tick(session, engines, {"BTCUSDT": 105.0}, 1040, 1050, now=t + timedelta(minutes=30))
    assert box2.msgs == []
    n2.on_tick(session, engines, {"BTCUSDT": 105.0}, 1060, 1060, now=t + timedelta(days=1, minutes=2))
    assert len(box2.msgs) == 1 and "Hoy +20,00" in box2.msgs[0]


def test_first_start_long_after_summary_time_waits_for_tomorrow():
    n, box = notif(resumen_diario="09:00", zona_horaria="UTC")
    session = {"meta": {}}
    n.on_tick(session, {}, {}, 1000, 1000, now=datetime(2026, 11, 29, 18, 0, tzinfo=timezone.utc))
    assert box.msgs == []


def test_mute_blocks_only_non_critical():
    n, box = notif()
    n.mute(2)
    e = engine()
    e.open_long(100.0, 2.0, "2026-11-01 00:00:00+00:00")
    n.on_trade("ETHUSDT", e.broker.trades[-1], e, 1000.0)
    n.on_kill("drawdown de cartera 31 %")
    assert len(box.msgs) == 1 and box.msgs[0].startswith("🚨 FRENO")
    n.unmute()
    n.on_trade("ETHUSDT", e.broker.trades[-1], e, 1000.0)
    assert len(box.msgs) == 2


def test_errors_are_deduplicated_and_logged_errors_forwarded():
    n, box = notif()
    n.on_error("BTCUSDT: 5 consultas seguidas sin datos")
    n.on_error("BTCUSDT: 5 consultas seguidas sin datos")
    assert len(box.msgs) == 1
    h = TelegramLogHandler(n)
    lg = logging.getLogger("tradebot.exchange")
    lg.addHandler(h)
    try:
        lg.error("ETH/USDT: error al vender (saldo insuficiente)")
        lg.warning("esto es solo un aviso")
        logging.getLogger("tradebot.telegram").addHandler(h)
        logging.getLogger("tradebot.telegram").error("fallo de telegram")   # nunca en bucle
    finally:
        lg.removeHandler(h)
        logging.getLogger("tradebot.telegram").removeHandler(h)
    assert len(box.msgs) == 2 and "error al vender" in box.msgs[1]


def test_near_signal():
    n, box = notif(senal_cerca=True)
    e = engine()
    e.strategy.cfg.threshold = 0.75                      # 4 votos, compra con 3
    e.last_info = {"puntuacion": 0.25}                   # 1/4
    n.on_tick({"meta": {}}, {"SOLUSDT": e}, {}, 1000, 1000)
    e.last_info = {"puntuacion": 0.5}                    # 2/4: a un voto
    n.on_tick({"meta": {}}, {"SOLUSDT": e}, {}, 1000, 1000)
    assert box.msgs and "SOL está a 1 voto" in box.msgs[-1]
    n.on_tick({"meta": {}}, {"SOLUSDT": e}, {}, 1000, 1000)
    assert len(box.msgs) == 1                            # no repite mientras no cambie


# --- integración con el bucle -------------------------------------------------
def flat_df():
    idx = pd.date_range("2025-01-01", periods=600, freq="4h", tz="UTC")
    return pd.DataFrame({"open": 100.0, "high": 101.0, "low": 99.0, "close": 100.0, "volume": 1.0}, index=idx)


def test_loop_notifies_start_stop_and_crash(tmp_path, monkeypatch):
    monkeypatch.setattr(live, "fetch_binance", lambda *a, **k: flat_df())
    monkeypatch.setattr(live.time, "sleep", lambda s: None)
    n, box = notif()
    live.run_portfolio({"BTCUSDT": engine()}, "4h", 1, str(tmp_path / "e.json"), max_iterations=1, notifier=n)
    assert box.msgs[0].startswith("🤖 Bot iniciado")

    def boom(*a, **k):
        raise RuntimeError("disco lleno")
    monkeypatch.setattr(live, "_save_state", boom)
    with pytest.raises(RuntimeError):
        live.run_portfolio({"BTCUSDT": engine()}, "4h", 1, str(tmp_path / "e.json"), max_iterations=1, notifier=n)
    assert box.msgs[-1].startswith("💥 El bot se ha caído") and "disco lleno" in box.msgs[-1]


def test_loop_reports_data_outage(tmp_path, monkeypatch):
    def fail(*a, **k):
        raise ConnectionError("sin red")
    monkeypatch.setattr(live, "fetch_binance", fail)
    monkeypatch.setattr(live.time, "sleep", lambda s: None)
    n, box = notif()
    live.run_portfolio({"BTCUSDT": engine()}, "4h", 1, str(tmp_path / "e.json"), max_iterations=6, notifier=n)
    errs = [m for m in box.msgs if "sin datos de mercado" in m]
    assert len(errs) == 1


def test_loop_reports_trades_with_result(tmp_path, monkeypatch):
    """Una venta por stop dentro del bucle llega como notificación."""
    df = flat_df()
    monkeypatch.setattr(live, "fetch_binance", lambda *a, **k: df)
    monkeypatch.setattr(live.time, "sleep", lambda s: None)
    n, box = notif()
    e = engine()
    e.open_long(100.0, 2.0, "2025-01-01 00:00:00+00:00")
    e.pos.stop = 150.0                                     # el precio (100) está bajo el stop → vende
    live.run_portfolio({"BTCUSDT": e}, "4h", 1, str(tmp_path / "e.json"), max_iterations=1, notifier=n)
    assert any(m.startswith("🔴 Venta BTC · stop-loss") for m in box.msgs)


# --- Telegram y credenciales -----------------------------------------------------
def test_credentials_file_is_private(tmp_path, monkeypatch):
    monkeypatch.delenv("TRADEBOT_TELEGRAM_TOKEN", raising=False)
    monkeypatch.delenv("TRADEBOT_TELEGRAM_CHAT", raising=False)
    p = tmp_path / ".telegram.env"
    save_credentials("123:abc", "42", str(p))
    assert stat.S_IMODE(os.stat(p).st_mode) == 0o600
    assert load_credentials(str(p)) == ("123:abc", "42")
    monkeypatch.setenv("TRADEBOT_TELEGRAM_CHAT", "99")
    assert load_credentials(str(p)) == ("123:abc", "99")       # el entorno manda


class FakeHTTP:
    def __init__(self):
        self.sent = []

    def post(self, url, json=None, timeout=None):
        if url.endswith("sendMessage"):
            self.sent.append(json["text"])
        return type("R", (), {"json": lambda self: {"ok": True, "result": {}}})()


def test_telegram_mute_command(tmp_path):
    http = FakeHTTP()
    bot = TelegramBot("1:x", "42", str(tmp_path / "e.json"), http=http)
    n, _ = notif()
    bot.notifications = n
    bot.handle({"update_id": 1, "message": {"chat": {"id": 42}, "text": "🔕 Silenciar 2 h"}})
    assert n.muted_text() is not None and "silenciados hasta" in http.sent[-1]
    bot.handle({"update_id": 2, "message": {"chat": {"id": 42}, "text": "/avisos"}})
    assert "Compras y ventas" in http.sent[-1] and "Silenciados" in http.sent[-1]
    bot.handle({"update_id": 3, "message": {"chat": {"id": 42}, "text": "/activar"}})
    assert n.muted_text() is None


def test_watchdog_alerts_once_and_on_recovery(tmp_path, monkeypatch):
    http = FakeHTTP()
    bot = TelegramBot("1:x", "42", str(tmp_path / "e.json"), http=http)
    st = tmp_path / "e.json"
    old = (datetime.now(timezone.utc) - timedelta(minutes=40)).isoformat()
    st.write_text(json.dumps({"actualizado": old}))
    monkeypatch.setattr("tradebot.telegram.time.sleep", lambda s: None)
    watch_state(bot, str(st), minutes=15, max_checks=3)
    assert len(http.sent) == 1 and "no da señales desde hace 40 min" in http.sent[0]
    # nueva ejecución: empieza caído y se recupera en la segunda comprobación
    def sleep_and_recover(s):
        st.write_text(json.dumps({"actualizado": datetime.now(timezone.utc).isoformat()}))
    monkeypatch.setattr("tradebot.telegram.time.sleep", sleep_and_recover)
    http.sent.clear()
    watch_state(bot, str(st), minutes=15, max_checks=2)
    assert http.sent[0].startswith("⏰") and http.sent[1].startswith("✅ El bot vuelve")

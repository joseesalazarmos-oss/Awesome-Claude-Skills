"""Control remoto: buzón de órdenes, pausa, Telegram y panel con contraseña."""
import json
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import tradebot.live as live  # noqa: E402
from tradebot.broker import PaperBroker  # noqa: E402
from tradebot.control import Inbox, execute, inbox_path  # noqa: E402
from tradebot.engine import Engine  # noqa: E402
from tradebot.risk import RiskConfig, RiskManager  # noqa: E402
from tradebot.strategy import make_strategy  # noqa: E402
from tradebot.telegram import TelegramBot  # noqa: E402


def engine(cash=1000):
    return Engine(make_strategy("donchian_ens"), RiskManager(RiskConfig(risk_per_trade=1, max_drawdown=1)),
                  PaperBroker(cash=cash, slippage=0, fee_rate=0))


def bar(signal):
    return pd.Series({"signal": signal, "atr": 1.0, "vol": 0.5, "close": 100.0})


# --- buzón y órdenes --------------------------------------------------------
def test_inbox_roundtrip_and_validation(tmp_path):
    box = Inbox(str(tmp_path / "x.comandos"))
    box.put("pausar", origin="test")
    box.put("cerrar", "btc", origin="test")
    with pytest.raises(ValueError):
        box.put("comprar", "BTC")                     # no existe ninguna orden de compra
    with pytest.raises(ValueError):
        box.put("cerrar")                             # falta la moneda
    cmds = box.take()
    assert [(c["accion"], c["simbolo"]) for c in cmds] == [("pausar", None), ("cerrar", "BTCUSDT")]
    assert box.take() == []


def test_pause_blocks_entries_but_not_exits():
    e = engine()
    e.paused = True
    e.on_live_close(bar(1), 100.0, "t1")
    assert e.pos is None and not e.broker.trades     # en pausa no compra
    e.paused = False
    e.on_live_close(bar(1), 100.0, "t2")
    assert e.pos is not None
    e.paused = True
    e.on_live_close(bar(-1), 105.0, "t3")
    assert e.pos is None and e.broker.trades[-1].side == "sell"   # pero sí vende


def test_execute_close_and_close_all():
    engines = {"BTCUSDT": engine(), "ETHUSDT": engine()}
    for e in engines.values():
        e.on_live_close(bar(1), 100.0, "t0")
    session = {"meta": {}}
    r = execute({"accion": "cerrar", "simbolo": "BTC", "origen": "test"}, engines, {"BTCUSDT": 110.0}, session)
    assert r["ok"] and engines["BTCUSDT"].pos is None and engines["ETHUSDT"].pos is not None
    r = execute({"accion": "cerrar", "simbolo": "DOGE", "origen": "test"}, engines, {}, session)
    assert not r["ok"]
    r = execute({"accion": "cerrar_todo", "origen": "test"}, engines, {"ETHUSDT": 90.0}, session)
    assert r["ok"] and all(e.pos is None and e.paused for e in engines.values())
    assert session["meta"]["pausado"] is True and len(session["comandos"]) == 3


def test_run_portfolio_executes_orders_while_waiting(tmp_path, monkeypatch):
    """Una orden que llega durante la espera se ejecuta en ~1 s, no a la siguiente vela."""
    idx = pd.date_range("2025-01-01", periods=600, freq="4h", tz="UTC")
    df = pd.DataFrame({"open": 100.0, "high": 101.0, "low": 99.0, "close": 100.0, "volume": 1.0}, index=idx)
    monkeypatch.setattr(live, "fetch_binance", lambda *a, **k: df)
    state = tmp_path / "estado.json"
    box = Inbox(inbox_path(str(state)))
    calls = {"n": 0, "paused_at": None}
    engines = {"BTCUSDT": engine()}

    def fake_sleep(sec):
        calls["n"] += 1
        if calls["n"] == 2:
            box.put("pausar", origin="test")      # llega a los 2 s de espera
        if engines["BTCUSDT"].paused and calls["paused_at"] is None:
            calls["paused_at"] = calls["n"]

    monkeypatch.setattr(live.time, "sleep", fake_sleep)
    sent = []
    notifier = type("N", (), {"send": lambda self, t: sent.append(t)})()
    live.run_portfolio(engines, "4h", poll_seconds=60, state_file=str(state), max_iterations=2, notifier=notifier)
    data = json.loads(state.read_text())
    assert data["meta"]["pausado"] is True and engines["BTCUSDT"].paused
    assert data["comandos"][-1]["accion"] == "pausar" and data["comandos"][-1]["ok"]
    assert calls["paused_at"] == 3                 # ejecutada en el siguiente segundo, no 58 s después
    assert any("pausa" in t for t in sent)


def test_pause_survives_restart(tmp_path, monkeypatch):
    idx = pd.date_range("2025-01-01", periods=600, freq="4h", tz="UTC")
    df = pd.DataFrame({"open": 100.0, "high": 101.0, "low": 99.0, "close": 100.0, "volume": 1.0}, index=idx)
    monkeypatch.setattr(live, "fetch_binance", lambda *a, **k: df)
    monkeypatch.setattr(live.time, "sleep", lambda s: None)
    state = tmp_path / "estado.json"
    Inbox(inbox_path(str(state))).put("pausar")
    live.run_portfolio({"BTCUSDT": engine()}, "4h", 1, str(state), max_iterations=1)
    e2 = engine()
    live.run_portfolio({"BTCUSDT": e2}, "4h", 1, str(state), max_iterations=1, resume=True)
    assert e2.paused


# --- Telegram (API simulada) -------------------------------------------------
class FakeHTTP:
    def __init__(self):
        self.calls = []

    def post(self, url, json=None, timeout=None):
        method = url.rsplit("/", 1)[1]
        self.calls.append((method, json))
        result = [] if method == "getUpdates" else {"message_id": 1}
        return type("R", (), {"json": lambda self: {"ok": True, "result": result}})()

    def sent_texts(self):
        return [p["text"] for m, p in self.calls if m in ("sendMessage", "editMessageText")]


def tg(tmp_path):
    state = tmp_path / "estado.json"
    state.write_text(json.dumps({
        "capital_total": 1050.0, "capital_inicial": 1000.0, "pico_capital": 1100.0, "actualizado": "2026-11-29T20:00:00+00:00",
        "meta": {"modo": "PAPER", "pausado": False, "freno_cartera": 0.3},
        "activos": {"BTCUSDT": {"posicion": 0.01, "stop": 55000, "entrada": 60000, "precio": 61000, "puntuacion": 1.0,
                                "votos_total": 4, "umbral": 0.75},
                    "ETHUSDT": {"posicion": 0, "stop": None, "precio": 2000, "puntuacion": 0.5, "votos_total": 4,
                                "umbral": 0.75}}}))
    http = FakeHTTP()
    return TelegramBot("123:SECRETTOKEN", "42", str(state), http=http), http, Inbox(inbox_path(str(state)))


def msg(text, chat=42):
    return {"update_id": 1, "message": {"chat": {"id": chat}, "text": text}}


def test_telegram_ignores_strangers(tmp_path):
    bot, http, box = tg(tmp_path)
    bot.handle(msg("/cerrar_todo", chat=999))
    bot.handle(msg("/pausar", chat=999))
    assert http.calls == [] and box.take() == []


def test_telegram_pause_and_status(tmp_path):
    bot, http, box = tg(tmp_path)
    bot.handle(msg("⏸ Pausar"))                  # botón del teclado
    assert [c["accion"] for c in box.take()] == ["pausar"]
    bot.handle(msg("/estado"))
    text = http.sent_texts()[-1]
    assert "1,050.00 USDT" in text and "+5.0 %" in text and "BTC" in text
    bot.handle(msg("/monedas"))
    assert "votos 2/4 (compra con 3)" in http.sent_texts()[-1]


def test_telegram_sell_needs_confirmation(tmp_path):
    bot, http, box = tg(tmp_path)
    bot.handle(msg("/cerrar btc"))
    assert box.take() == []                       # todavía nada: pide confirmación
    markup = http.calls[-1][1]["reply_markup"]["inline_keyboard"][0]
    ok_data = markup[0]["callback_data"]
    cb = {"update_id": 2, "callback_query": {"id": "q", "data": ok_data,
                                              "message": {"chat": {"id": 42}, "message_id": 7}}}
    bot.handle(cb)
    cmds = box.take()
    assert [(c["accion"], c["simbolo"], c["origen"]) for c in cmds] == [("cerrar", "BTCUSDT", "telegram")]
    bot.handle(cb)                                # el mismo botón no vale dos veces
    assert box.take() == []


def test_telegram_confirmation_expires_and_cancel(tmp_path, monkeypatch):
    bot, http, box = tg(tmp_path)
    bot.handle(msg("/cerrar_todo"))
    nonce = http.calls[-1][1]["reply_markup"]["inline_keyboard"][0][0]["callback_data"].split(":")[1]
    real = time.time
    monkeypatch.setattr("tradebot.telegram.time.time", lambda: real() + 120)
    bot.handle({"update_id": 3, "callback_query": {"id": "q", "data": f"ok:{nonce}",
                                                   "message": {"chat": {"id": 42}, "message_id": 8}}})
    assert box.take() == [] and "caducado" in http.sent_texts()[-1]


def test_telegram_token_never_leaks_in_errors(tmp_path):
    class Boom:
        def post(self, url, json=None, timeout=None):
            raise ConnectionError(f"failed {url}")
    bot = TelegramBot("123:SECRETTOKEN", "42", str(tmp_path / "e.json"), http=Boom())
    with pytest.raises(Exception) as err:
        bot.send("hola")
    assert "SECRETTOKEN" not in str(err.value) and err.value.__cause__ is None


# --- panel con controles -----------------------------------------------------
@pytest.fixture
def panel(tmp_path):
    from http.server import ThreadingHTTPServer

    from tradebot.dashboard import Auth, make_handler
    state = tmp_path / "estado.json"
    state.write_text(json.dumps({"capital_total": 1000, "activos": {}, "meta": {}}))
    srv = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(str(state), Auth("clave-segura-123")))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{srv.server_address[1]}", Inbox(inbox_path(str(state)))
    srv.shutdown()


def post(url, body, token=None, ctype="application/json"):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": ctype, **({"Authorization": f"Bearer {token}"} if token else {})})
    try:
        r = urllib.request.urlopen(req)
        return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def test_panel_requires_password_and_queues_order(panel):
    base, box = panel
    assert post(base + "/api/command", {"accion": "pausar"})[0] == 401
    assert post(base + "/api/login", {"password": "mala"})[0] == 401
    code, d = post(base + "/api/login", {"password": "clave-segura-123"})
    assert code == 200
    assert post(base + "/api/command", {"accion": "comprar", "simbolo": "BTC"}, d["token"])[0] == 400
    assert post(base + "/api/command", {"accion": "pausar"}, d["token"], ctype="text/plain")[0] == 400  # anti-CSRF
    code, r = post(base + "/api/command", {"accion": "cerrar", "simbolo": "ETH"}, d["token"])
    assert code == 200
    assert [(c["accion"], c["simbolo"]) for c in box.take()] == [("cerrar", "ETHUSDT")]
    st = json.loads(urllib.request.urlopen(base + "/api/state").read())
    assert st["control"] is True


def test_panel_blocks_brute_force(panel):
    base, _ = panel
    for _ in range(5):
        post(base + "/api/login", {"password": "x"})
    code, d = post(base + "/api/login", {"password": "clave-segura-123"})
    assert code == 429                            # bloqueado aunque ahora acierte


def test_panel_read_only_by_default(tmp_path):
    from http.server import ThreadingHTTPServer

    from tradebot.dashboard import make_handler
    state = tmp_path / "estado.json"
    state.write_text("{}")
    srv = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(str(state)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        code, _ = post(f"http://127.0.0.1:{srv.server_address[1]}/api/login", {"password": ""})
        assert code == 403
    finally:
        srv.shutdown()

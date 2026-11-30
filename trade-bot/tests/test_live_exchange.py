"""Modo live de cartera contra un exchange simulado con las reglas de Binance."""
import sys
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import tradebot.live as live  # noqa: E402
from tradebot.broker import PaperBroker  # noqa: E402
from tradebot.data import synthetic  # noqa: E402
from tradebot.engine import Engine  # noqa: E402
from tradebot.exchange import ExchangeClient, SleeveBroker, reconcile  # noqa: E402
from tradebot.fake_exchange import FakeExchange  # noqa: E402
from tradebot.risk import RiskConfig, RiskManager  # noqa: E402
from tradebot.strategy import make_strategy  # noqa: E402

PRICES = {"BTCUSDT": 60_000.0, "DOGEUSDT": 0.1, "ETHUSDT": 2000.0}


def client(balances, **kw):
    ex = FakeExchange(lambda sym: PRICES[sym], balances, slippage=0, **kw)
    return ExchangeClient(ex), ex


def test_buy_rounds_to_step_and_books_fee_in_base():
    c, ex = client({"USDT": 1000})
    b = SleeveBroker(c, "BTCUSDT", cash=500)
    t = b.buy(0.0123456, 60_000, "t")
    assert t.qty == pytest.approx(0.00816)            # 500 / (60000 · 1,021 de margen) → 0,00816 (paso 1e-5)
    assert b.position == pytest.approx(t.qty * 0.999)  # Binance cobra la comisión en BTC
    assert b.cash == pytest.approx(500 - t.qty * 60_000)
    assert ex.balance["BTC"] == pytest.approx(b.position)


def test_never_sells_coins_you_already_had():
    c, ex = client({"USDT": 1000, "BTC": 1.0})          # 1 BTC tuyo, fuera del bot
    b = SleeveBroker(c, "BTCUSDT", cash=1000)
    b.buy(0.01, 60_000, "t")
    b.sell_all(60_000, "t2")
    assert ex.balance["BTC"] == pytest.approx(1.0, abs=1e-5)  # tu BTC sigue ahí (salvo polvo de redondeo)
    assert b.position == 0


def test_below_min_notional_is_skipped():
    c, ex = client({"USDT": 3})
    b = SleeveBroker(c, "BTCUSDT", cash=3)
    assert b.buy(1.0, 60_000, "t") is None
    assert ex.balance["USDT"] == 3 and not ex.orders


def test_does_not_spend_more_than_account_has():
    c, ex = client({"USDT": 100})
    b = SleeveBroker(c, "ETHUSDT", cash=1000)          # libro dice 1000, la cuenta solo 100
    b.buy(1.0, 2000, "t")
    assert ex.balance["USDT"] >= 0
    assert b.position * 2000 <= 100


def test_network_error_before_send_changes_nothing():
    c, ex = client({"USDT": 1000})
    b = SleeveBroker(c, "ETHUSDT", cash=1000)
    ex.fail_next = "before"
    assert b.buy(0.1, 2000, "t") is None
    assert b.position == 0 and b.cash == 1000 and ex.balance["USDT"] == 1000


def test_network_error_after_fill_is_reconciled(monkeypatch):
    monkeypatch.setattr("tradebot.exchange._time.sleep", lambda s: None)
    c, ex = client({"USDT": 1000})
    b = SleeveBroker(c, "ETHUSDT", cash=1000)
    ex.fail_next = "after"
    t = b.buy(0.1, 2000, "t")
    assert t is not None and "confirmada tras error" in t.reason   # consultada por su clientOrderId
    assert b.position == pytest.approx(ex.balance["ETH"])
    assert b.cash == pytest.approx(ex.balance["USDT"])


def test_lost_response_and_order_query_fails_falls_back_to_balance(monkeypatch):
    monkeypatch.setattr("tradebot.exchange._time.sleep", lambda s: None)
    c, ex = client({"USDT": 1000})
    b = SleeveBroker(c, "ETHUSDT", cash=1000)

    def broken_query(*a, **k):
        raise ConnectionError("sin red")
    monkeypatch.setattr(ex, "fetch_order", broken_query)
    ex.fail_next = "after"
    t = b.buy(0.1, 2000, "t")
    assert t is not None and "conciliada por saldo" in t.reason
    assert b.position == pytest.approx(ex.balance["ETH"])


def test_every_order_carries_a_client_id_and_absent_order_is_confirmed(monkeypatch):
    monkeypatch.setattr("tradebot.exchange._time.sleep", lambda s: None)
    c, ex = client({"USDT": 1000})
    b = SleeveBroker(c, "ETHUSDT", cash=1000)
    b.buy(0.1, 2000, "t")
    cid = next(iter(ex.orders.values()))["clientOrderId"]
    assert cid.startswith("tb-ETHUSDT-") and len(cid) <= 36
    ex.fail_next = "before"                               # no llegó a Binance
    assert b.sell_all(2000, "t2") is None
    assert b.position > 0 and len(ex.orders) == 1          # nada cambió


def test_error_messages_are_explained():
    from tradebot.exchange import explain_error
    assert "permiso de trading Spot" in explain_error(Exception('binance {"code":-2015,"msg":"Invalid API-key"}'))
    assert "reloj" in explain_error(Exception('binance {"code": -1021, "msg":"Timestamp"}'))
    assert "binanceus" in explain_error(Exception("Service unavailable from a restricted location"))


def test_preflight_with_simulated_exchange():
    from tradebot.exchange import preflight
    c, ex = client({"USDT": 500})
    res = preflight(c, ["BTCUSDT", "ETHUSDT"], capital=1000, real_money=False)
    levels = dict((m.split(":")[0], lvl) for lvl, m in res)
    assert any(lvl == "error" and "Saldo libre" in m for lvl, m in res)       # pide 1000 y hay 500
    assert levels["BTC/USDT"] == "ok" and levels["ETH/USDT"] == "ok"            # órdenes de prueba aceptadas
    assert not ex.orders                                                         # no se ejecutó nada


def test_preflight_rejects_keys_that_allow_withdrawals():
    from tradebot.exchange import preflight
    c, ex = client({"USDT": 2000})
    ex.sapi_get_account_apirestrictions = lambda: {"enableWithdrawals": True, "enableSpotAndMarginTrading": True,
                                                   "ipRestrict": False, "enableFutures": True}
    res = preflight(c, ["BTCUSDT"], capital=1000, real_money=True)
    errors = [m for lvl, m in res if lvl == "error"]
    warns = [m for lvl, m in res if lvl == "aviso"]
    assert any("PERMITE RETIROS" in m for m in errors)
    assert any("IP" in m for m in warns) and any("enableFutures" in m for m in warns)


def test_failed_exit_is_retried():
    c, ex = client({"USDT": 1000})
    s = make_strategy("donchian")
    e = Engine(s, RiskManager(RiskConfig(risk_per_trade=1)), SleeveBroker(c, "ETHUSDT", cash=1000))
    e.open_long(2000, 50, "t0")
    assert e.pos is not None
    ex.fail_next = "before"
    e.close(2000, "t1", "señal de salida")
    assert e.pending_exit and e.pos is not None and ex.balance["ETH"] > 0
    e.check_stops(2000, "t2")                          # siguiente consulta: reintenta
    assert e.pending_exit is None and e.pos is None and e.broker.position == 0


def test_reconcile_detects_missing_funds():
    c, ex = client({"USDT": 100, "BTC": 0.0})
    b = SleeveBroker(c, "BTCUSDT", cash=500)
    b.position = 0.01
    problems = reconcile({"BTCUSDT": b})
    assert any("Faltan" in p for p in problems)
    assert b.position == 0                              # ajustado a lo que hay de verdad


def test_portfolio_live_matches_paper(monkeypatch):
    """El mismo bucle en vivo con el exchange simulado hace las mismas operaciones que en paper."""
    data = {"BTCUSDT": synthetic(900, seed=11, start=60_000), "ETHUSDT": synthetic(900, seed=12, start=2000)}
    cursor = {"i": 600}

    def fake_fetch(symbol, interval, limit):
        return data[symbol].iloc[: cursor["i"]]

    def price(symbol):
        return float(data[symbol]["close"].iloc[cursor["i"] - 1])

    monkeypatch.setattr(live, "fetch_binance", fake_fetch)
    monkeypatch.setattr(live.time, "sleep", lambda s: cursor.__setitem__("i", cursor["i"] + 1))
    ex = FakeExchange(price, {"USDT": 20_000}, fee_rate=0.001, slippage=0, bases=["BTC", "ETH"])
    c = ExchangeClient(ex)

    def engines(broker_fn):
        return {s: Engine(make_strategy("donchian_ens", lookbacks=(10, 20, 40, 80)),
                          RiskManager(RiskConfig(sizing="vol", target_vol=0.3, max_drawdown=1,
                                                 daily_loss_limit=1)), broker_fn(s)) for s in data}

    real = engines(lambda s: SleeveBroker(c, s, cash=10_000))
    live.run_portfolio(real, "1h", poll_seconds=0, state_file=None, max_iterations=290)
    cursor["i"] = 600
    paper = engines(lambda s: PaperBroker(cash=10_000, fee_rate=0.001, slippage=0))
    live.run_portfolio(paper, "1h", poll_seconds=0, state_file=None, max_iterations=290)

    n_real = sum(len(e.broker.trades) for e in real.values())
    assert n_real >= 4
    for s in data:
        r = [(t.side, t.time) for t in real[s].broker.trades]
        p = [(t.side, t.time) for t in paper[s].broker.trades]
        assert r == p, s
        last = price(s)
        assert real[s].broker.equity(last) == pytest.approx(paper[s].broker.equity(last), rel=0.01)
    # el saldo real de la cuenta cuadra con la suma de los libros
    total_books = sum(e.broker.cash for e in real.values())
    assert ex.balance["USDT"] == pytest.approx(total_books, rel=1e-9)
    for s, e in real.items():
        assert ex.balance.get(s[:-4], 0) == pytest.approx(e.broker.position, abs=1e-4)


def test_dashboard_serves_state(tmp_path):
    """El panel sirve la página y el estado que escribe el bot."""
    import json
    import threading
    import urllib.error
    import urllib.request
    from http.server import ThreadingHTTPServer

    from tradebot.dashboard import make_handler
    from tradebot.live import _save_state

    e = Engine(make_strategy("donchian_ens"), RiskManager(), PaperBroker(cash=1000, slippage=0))
    e.open_long(100.0, 2.0, "2026-11-29 12:00:00+00:00")
    e.last_info = {"vela": "2026-11-29 12:00:00+00:00", "puntuacion": 0.75}
    state = tmp_path / "estado.json"
    _save_state(str(state), {"BTCUSDT": e}, {"BTCUSDT": 101.0},
                {"meta": {"modo": "PAPER"}, "historial": [["2026-11-29T12:00:00+00:00", 1000.0]],
                 "pico_capital": 1000.0, "capital_inicial": 1000.0})
    srv = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(str(state)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}"
    try:
        html = urllib.request.urlopen(base + "/").read().decode()
        assert "Panel del trade bot" in html
        data = json.loads(urllib.request.urlopen(base + "/api/state").read())
        a = data["activos"]["BTCUSDT"]
        assert a["puntuacion"] == 0.75 and a["votos_total"] == 4 and a["umbral"] == 0.5
        assert a["entrada"] == pytest.approx(100.0) and data["meta"]["modo"] == "PAPER"
        state.unlink()
        with pytest.raises(urllib.error.HTTPError) as err:
            urllib.request.urlopen(base + "/api/state")
        assert err.value.code == 404
    finally:
        srv.shutdown()


def test_market_data_respects_retry_after(monkeypatch):
    import tradebot.data as data

    calls = []

    class Resp:
        status_code = 429
        headers = {"Retry-After": "120"}

    monkeypatch.setattr(data.requests, "get", lambda *a, **k: calls.append(1) or Resp())
    monkeypatch.setattr(data, "_BLOCKED_UNTIL", 0.0)
    with pytest.raises(data.RateLimited):
        data.fetch_price("BTCUSDT")
    with pytest.raises(data.RateLimited):
        data.fetch_price("ETHUSDT")          # durante la espera ni siquiera vuelve a llamar a Binance
    assert len(calls) == 1
    monkeypatch.setattr(data, "_BLOCKED_UNTIL", 0.0)

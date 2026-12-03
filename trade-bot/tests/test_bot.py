import sys
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from tradebot.broker import PaperBroker  # noqa: E402
from tradebot.data import synthetic  # noqa: E402
from tradebot.engine import Engine, backtest  # noqa: E402
from tradebot.indicators import rsi  # noqa: E402
from tradebot.risk import RiskConfig, RiskManager  # noqa: E402
from tradebot.strategy import EmaCrossStrategy, StrategyConfig  # noqa: E402


def test_rsi_limits():
    up = pd.Series(range(1, 50), dtype=float)
    assert rsi(up).iloc[-1] == 100
    assert rsi(up[::-1].reset_index(drop=True)).iloc[-1] < 1
    assert rsi(pd.Series([5.0] * 30)).iloc[-1] == 50


def test_position_size_respects_risk_and_cap():
    rm = RiskManager(RiskConfig(risk_per_trade=0.01, max_position_pct=0.5))
    # riesgo: 10000*1% / (100-98) = 50 uds; tope: 10000*0.5/100 = 50 uds
    assert rm.position_size(10_000, 100, 98) == pytest.approx(50)
    assert rm.position_size(10_000, 100, 99.9) == pytest.approx(50)   # limitado por el tope
    assert rm.position_size(10_000, 100, 90) == pytest.approx(10)
    assert rm.position_size(10_000, 100, 101) == 0


def test_paper_broker_round_trip_costs_fees():
    b = PaperBroker(cash=1000, fee_rate=0.001, slippage=0)
    b.buy(5, 100, "t0")
    b.sell_all(100, "t1")
    assert b.position == 0
    assert b.cash == pytest.approx(1000 - 0.5 - 0.5)


def test_broker_never_overspends():
    b = PaperBroker(cash=100)
    b.buy(10, 100, "t0")
    assert b.cash >= -1e-9


def test_no_lookahead_signal_executes_next_open():
    df = synthetic(600, seed=1)
    strat = EmaCrossStrategy()
    data = strat.prepare(df)
    broker = PaperBroker(slippage=0)
    backtest(df, strat, RiskManager(), broker)
    first_buy = next(t for t in broker.trades if t.side == "buy")
    i = data.index.get_loc(pd.Timestamp(first_buy.time))
    assert data["signal"].iloc[i - 1] == 1
    assert first_buy.price == pytest.approx(data["open"].iloc[i])


def test_stop_loss_hit():
    strat = EmaCrossStrategy(StrategyConfig(fast=2, slow=3))
    eng = Engine(strat, RiskManager(), PaperBroker(slippage=0))
    prev = pd.Series({"signal": 1, "atr": 1.0})
    bar = pd.Series({"open": 100.0, "high": 100.5, "low": 97.0, "close": 98.0})
    eng.on_bar(bar, prev, "2025-01-01T00")
    sides = [(t.side, t.reason) for t in eng.broker.trades]
    assert sides == [("buy", "señal"), ("sell", "stop-loss")]
    assert eng.broker.trades[-1].price == pytest.approx(98.0)  # stop = 100 - 2*ATR


def test_drawdown_halts_bot():
    rm = RiskManager(RiskConfig(max_drawdown=0.1))
    rm.update(1000, "d1")
    rm.update(890, "d1")
    assert rm.halted and not rm.can_open(890)


def test_backtest_runs_and_reports():
    res = backtest(synthetic(1500), EmaCrossStrategy(), RiskManager(), PaperBroker())
    m = res["metrics"]
    assert m["operaciones"] > 0
    assert 0 <= m["max_drawdown"] < 1
    assert len(res["equity"]) == 1500


# --- estrategias nuevas, riesgo por volatilidad y paridad live/backtest ------
import numpy as np  # noqa: E402

from tradebot.live import restore_state, _save_state  # noqa: E402
from tradebot.stats import deflated_sharpe, probabilistic_sharpe  # noqa: E402
from tradebot.strategy import STRATEGIES, make_strategy  # noqa: E402


def _ramp(n=300):
    close = np.concatenate([np.full(100, 100.0), np.linspace(100, 200, 100), np.linspace(200, 120, 100)])[:n]
    idx = pd.date_range("2024-01-01", periods=n, freq="D", tz="UTC")
    return pd.DataFrame({"open": close, "high": close * 1.001, "low": close * 0.999,
                         "close": close, "volume": 1.0}, index=idx)


def test_donchian_breakout_and_exit():
    s = make_strategy("donchian", entry=20, exit=10)
    d = s.prepare(_ramp())
    first_buy = d.index[d["signal"] == 1][0]
    first_sell = d.index[d["signal"] == -1][0]
    assert pd.Timestamp("2024-04-10", tz="UTC") <= first_buy < pd.Timestamp("2024-04-20", tz="UTC")
    assert first_sell > pd.Timestamp("2024-07-18", tz="UTC")   # sale tras el techo (día 200)


def test_all_strategies_prepare_without_lookahead():
    df = synthetic(800, seed=3)
    for name in STRATEGIES:
        s = make_strategy(name)
        full = s.prepare(df)["signal"]
        cut = s.prepare(df.iloc[:600])["signal"]
        # la señal en t no cambia al añadir datos futuros
        assert (full.iloc[:600] == cut).all(), name


def test_trailing_stop_only_rises():
    s = make_strategy("donchian", entry=20, exit=10, trail_atr=2.0, stop_atr=3.0)
    eng = Engine(s, RiskManager(RiskConfig(max_drawdown=1)), PaperBroker(slippage=0))
    d = s.prepare(_ramp())
    stops, prev = [], None
    for t, bar in d.iterrows():
        eng.on_bar(bar, prev, str(t))
        if eng.pos:
            stops.append(eng.pos.stop)
        prev = bar
    assert len(stops) > 5 and all(b >= a for a, b in zip(stops, stops[1:]))
    assert any(t.reason == "stop-loss" for t in eng.broker.trades)


def test_vol_sizing():
    rm = RiskManager(RiskConfig(sizing="vol", target_vol=0.4, max_position_pct=0.95))
    assert rm.position_size(10_000, 100, 90, vol=0.8) == pytest.approx(50)    # 50 % del capital
    assert rm.position_size(10_000, 100, 90, vol=0.2) == pytest.approx(95)    # tope 95 %
    assert rm.position_size(10_000, 100, 90, vol=float("nan")) == 0


def test_deflated_sharpe_penalises_many_trials():
    r = pd.Series(np.random.default_rng(0).normal(0.001, 0.02, 1500))
    assert deflated_sharpe(r, 500, list(np.random.default_rng(1).normal(0, 0.03, 500))) < probabilistic_sharpe(r)


def test_live_path_matches_backtest():
    """El camino en vivo (señal al cierre, ejecución al precio siguiente) = backtest."""
    df = synthetic(1500, seed=5)
    mk = lambda: make_strategy("ema_cross", stop_atr=1e9, take_profit_atr=None)  # noqa: E731
    rk = lambda: RiskManager(RiskConfig(max_drawdown=1, daily_loss_limit=1))      # noqa: E731
    bt = backtest(df, mk(), rk(), PaperBroker(slippage=0))["trades"]
    s = mk()
    d = s.prepare(df)
    eng = Engine(s, rk(), PaperBroker(slippage=0))
    for i in range(len(d) - 1):
        eng.on_live_close(d.iloc[i], d["open"].iloc[i + 1], str(d.index[i + 1]))
    live = eng.broker.trades
    n = min(len(bt), len(live))
    assert n > 10
    assert [(t.side, round(t.price, 6)) for t in bt[:n]] == [(t.side, round(t.price, 6)) for t in live[:n]]


def test_paper_state_roundtrip(tmp_path):
    s = make_strategy("donchian")
    e = Engine(s, RiskManager(), PaperBroker(cash=1000, slippage=0))
    e.open_long(100.0, 2.0, "t0")
    path = tmp_path / "st.json"
    _save_state(str(path), {"BTCUSDT": e}, {"BTCUSDT": 101.0})
    e2 = Engine(make_strategy("donchian"), RiskManager(), PaperBroker(cash=0))
    restore_state(str(path), {"BTCUSDT": e2})
    assert e2.broker.position == pytest.approx(e.broker.position)
    assert e2.broker.cash == pytest.approx(e.broker.cash)
    assert e2.pos.stop == pytest.approx(e.pos.stop)


def test_portfolio_kill_switch(monkeypatch):
    """Si el capital TOTAL cae más del límite, se cierra todo y el bot se detiene."""
    import tradebot.live as live

    prices = iter([100.0, 100.0, 60.0, 60.0])

    def fake_fetch(symbol, interval, limit):
        p = next(prices)
        idx = pd.date_range("2025-01-01", periods=60, freq="4h", tz="UTC")
        return pd.DataFrame({"open": p, "high": p, "low": p, "close": p, "volume": 1.0}, index=idx)

    monkeypatch.setattr(live, "fetch_binance", fake_fetch)
    monkeypatch.setattr(live.time, "sleep", lambda s: None)
    engines = {}
    for sym in ("AAA", "BBB"):
        e = Engine(make_strategy("donchian", entry=20, exit=10),
                   RiskManager(RiskConfig(risk_per_trade=1.0, max_drawdown=1, portfolio_max_drawdown=0.3)),
                   PaperBroker(cash=500, slippage=0, fee_rate=0))
        e.open_long(100.0, 1.0, "t0")     # 95 % del capital invertido
        e.pos.stop = 1.0                  # que no salte el stop, solo el freno de cartera
        engines[sym] = e
    live.run_portfolio(engines, "4h", poll_seconds=0, state_file=None, max_iterations=3)
    assert all(e.risk.halted and e.broker.position == 0 for e in engines.values())

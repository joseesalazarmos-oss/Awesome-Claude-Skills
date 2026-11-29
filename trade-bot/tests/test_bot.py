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

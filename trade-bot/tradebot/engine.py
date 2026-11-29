"""Motor común para backtest y ejecución en vivo.

Reglas de ejecución (sin mirar al futuro):
  1. La señal se calcula al CIERRE de una vela.
  2. Se ejecuta a la APERTURA de la vela siguiente.
  3. Durante cada vela se comprueban stop-loss (primero, por prudencia) y take-profit.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass

import numpy as np
import pandas as pd

from .broker import PaperBroker
from .risk import RiskManager
from .strategy import EmaCrossStrategy

log = logging.getLogger(__name__)


@dataclass
class OpenPosition:
    entry: float
    stop: float
    take: float


class Engine:
    def __init__(self, strategy: EmaCrossStrategy, risk: RiskManager, broker):
        self.strategy = strategy
        self.risk = risk
        self.broker = broker
        self.pos: OpenPosition | None = None

    # -- acciones --------------------------------------------------------
    def open_long(self, price: float, atr_value: float, time: str) -> None:
        equity = self.broker.equity(price)
        if not self.risk.can_open(equity):
            log.info("%s señal de compra ignorada (límite de riesgo)", time)
            return
        stop, take = self.strategy.exits(price, atr_value)
        qty = self.risk.position_size(equity, price, stop)
        t = self.broker.buy(qty, price, time, "señal")
        if t:
            self.pos = OpenPosition(t.price, stop, take)
            log.info("%s COMPRA %.6f @ %.2f  stop %.2f  tp %.2f", time, t.qty, t.price, stop, take)

    def close(self, price: float, time: str, reason: str) -> None:
        t = self.broker.sell_all(price, time, reason)
        if t:
            log.info("%s VENTA  %.6f @ %.2f  (%s)", time, t.qty, t.price, reason)
        self.pos = None

    # -- una vela --------------------------------------------------------
    def on_bar(self, bar: pd.Series, prev: pd.Series | None, time: str) -> None:
        """Procesa una vela ya cerrada; `prev` es la vela anterior ya preparada."""
        # 1) ejecutar la señal de la vela anterior a la apertura de esta
        if prev is not None:
            if prev["signal"] == 1 and self.pos is None:
                self.open_long(bar["open"], prev["atr"], time)
            elif prev["signal"] == -1 and self.pos is not None:
                self.close(bar["open"], time, "cruce bajista")
        # 2) stops dentro de la vela
        if self.pos is not None:
            if bar["low"] <= self.pos.stop:
                self.close(min(bar["open"], self.pos.stop), time, "stop-loss")
            elif bar["high"] >= self.pos.take:
                self.close(max(bar["open"], self.pos.take), time, "take-profit")
        # 3) frenos de riesgo
        self.risk.update(self.broker.equity(bar["close"]), str(time)[:10])
        if self.risk.halted and self.pos is not None:
            self.close(bar["close"], time, f"STOP DEL BOT: {self.risk.halt_reason}")

    # -- modo en vivo -----------------------------------------------------
    def check_stops(self, price: float, time: str) -> None:
        if self.pos is None:
            return
        if price <= self.pos.stop:
            self.close(price, time, "stop-loss")
        elif price >= self.pos.take:
            self.close(price, time, "take-profit")

    def on_live_close(self, bar: pd.Series, price: float, time: str) -> None:
        """Vela recién cerrada: ejecuta su señal al precio actual de mercado."""
        if bar["signal"] == 1 and self.pos is None:
            self.open_long(price, bar["atr"], time)
        elif bar["signal"] == -1 and self.pos is not None:
            self.close(price, time, "cruce bajista")
        self.risk.update(self.broker.equity(price), str(time)[:10])
        if self.risk.halted and self.pos is not None:
            self.close(price, time, f"STOP DEL BOT: {self.risk.halt_reason}")


# ---------------------------------------------------------------------------
def backtest(df: pd.DataFrame, strategy: EmaCrossStrategy, risk: RiskManager, broker: PaperBroker) -> dict:
    data = strategy.prepare(df)
    eng = Engine(strategy, risk, broker)
    equity = []
    prev = None
    for time, bar in data.iterrows():
        eng.on_bar(bar, prev, str(time))
        equity.append(broker.equity(bar["close"]))
        prev = bar
    if broker.position > 0:
        last = data.iloc[-1]
        eng.close(last["close"], str(data.index[-1]), "fin del backtest")
        equity[-1] = broker.equity(last["close"])
    curve = pd.Series(equity, index=data.index, name="equity")
    return {"metrics": metrics(curve, broker, data), "equity": curve, "trades": broker.trades}


def metrics(curve: pd.Series, broker: PaperBroker, data: pd.DataFrame) -> dict:
    start, end = curve.iloc[0], curve.iloc[-1]
    rets = curve.pct_change().dropna()
    bars_per_year = _bars_per_year(data.index)
    sharpe = float(rets.mean() / rets.std() * np.sqrt(bars_per_year)) if rets.std() > 0 else 0.0
    dd = float((1 - curve / curve.cummax()).max())
    pnl = []
    buys = [t for t in broker.trades if t.side == "buy"]
    sells = [t for t in broker.trades if t.side == "sell"]
    for b, s in zip(buys, sells):
        pnl.append(s.qty * s.price - s.fee - (b.qty * b.price + b.fee))
    wins = [p for p in pnl if p > 0]
    losses = [p for p in pnl if p <= 0]
    bh = data["close"].iloc[-1] / data["close"].iloc[0] - 1
    return {
        "capital_inicial": round(start, 2),
        "capital_final": round(end, 2),
        "retorno": end / start - 1,
        "comprar_y_mantener": bh,
        "max_drawdown": dd,
        "sharpe": sharpe,
        "operaciones": len(pnl),
        "tasa_acierto": len(wins) / len(pnl) if pnl else 0.0,
        "profit_factor": (sum(wins) / -sum(losses)) if losses and sum(losses) < 0 else float("inf") if wins else 0.0,
        "comisiones": sum(t.fee for t in broker.trades),
    }


def _bars_per_year(index: pd.Index) -> float:
    if len(index) < 2:
        return 1.0
    step = pd.Series(index).diff().median().total_seconds()
    return 365 * 24 * 3600 / step if step else 1.0

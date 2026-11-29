"""Motor común para backtest y ejecución en vivo.

Reglas de ejecución (sin mirar al futuro):
  1. La señal se calcula al CIERRE de una vela.
  2. Se ejecuta a la APERTURA de la vela siguiente.
  3. Durante cada vela se comprueban stop-loss (primero, por prudencia) y take-profit.
     Si la vela abre por debajo del stop, se vende a la apertura (hueco).
  4. El stop móvil se actualiza con el cierre de cada vela y solo aplica desde la siguiente.
"""
from __future__ import annotations

import logging
import math
from dataclasses import dataclass

import numpy as np
import pandas as pd

from .broker import PaperBroker
from .indicators import bars_per_year
from .risk import RiskManager

log = logging.getLogger(__name__)


@dataclass
class OpenPosition:
    entry: float
    stop: float
    take: float | None


class Engine:
    def __init__(self, strategy, risk: RiskManager, broker):
        self.strategy = strategy
        self.risk = risk
        self.broker = broker
        self.pos: OpenPosition | None = None
        self.pending_exit: str | None = None   # venta que falló y hay que reintentar
        self.last_info: dict = {}               # última vela vista (para el panel)
        self.paused = False                     # orden manual: no abrir posiciones nuevas

    # -- acciones --------------------------------------------------------
    def open_long(self, price: float, atr_value: float, time: str, vol: float | None = None) -> None:
        equity = self.broker.equity(price)
        if not self.risk.can_open(equity):
            log.info("%s señal de compra ignorada (límite de riesgo)", time)
            return
        if not math.isfinite(atr_value) or atr_value <= 0:
            return
        stop, take = self.strategy.exits(price, atr_value)
        qty = self.risk.position_size(equity, price, stop, vol)
        t = self.broker.buy(qty, price, time, "señal")
        if t:
            self.pos = OpenPosition(t.price, stop, take)
            log.info("%s COMPRA %.6f @ %.2f  stop %.2f  tp %s", time, t.qty, t.price, stop,
                     f"{take:.2f}" if take else "-")

    def close(self, price: float, time: str, reason: str) -> bool:
        t = self.broker.sell_all(price, time, reason)
        if t:
            log.info("%s VENTA  %.6f @ %.2f  (%s)", time, t.qty, t.price, reason)
        if self.broker.position > 0:          # la venta no se completó: se reintentará
            self.pending_exit = reason
            log.warning("%s venta pendiente (%s); se reintentará", time, reason)
            return False
        self.pos, self.pending_exit = None, None
        return True

    def _trail(self, bar) -> None:
        k = getattr(self.strategy.cfg, "trail_atr", None)
        if self.pos is not None and k and math.isfinite(bar["atr"]):
            self.pos.stop = max(self.pos.stop, bar["close"] - k * bar["atr"])

    # -- una vela (backtest) ---------------------------------------------
    def on_bar(self, bar, prev, time: str) -> None:
        """Procesa una vela ya cerrada; `prev` es la vela anterior ya preparada."""
        if prev is not None:
            if prev["signal"] == 1 and self.pos is None:
                self.open_long(bar["open"], prev["atr"], time, prev.get("vol"))
            elif prev["signal"] == -1 and self.pos is not None:
                self.close(bar["open"], time, "señal de salida")
        if self.pos is not None:
            if bar["low"] <= self.pos.stop:
                self.close(min(bar["open"], self.pos.stop), time, "stop-loss")
            elif self.pos.take is not None and bar["high"] >= self.pos.take:
                self.close(max(bar["open"], self.pos.take), time, "take-profit")
        self._trail(bar)
        self.risk.update(self.broker.equity(bar["close"]), str(time)[:10])
        if self.risk.halted and self.pos is not None:
            self.close(bar["close"], time, f"STOP DEL BOT: {self.risk.halt_reason}")

    # -- modo en vivo -----------------------------------------------------
    def check_stops(self, price: float, time: str) -> None:
        if self.pending_exit:
            self.close(price, time, self.pending_exit)
            return
        if self.pos is None:
            return
        if price <= self.pos.stop:
            self.close(price, time, "stop-loss")
        elif self.pos.take is not None and price >= self.pos.take:
            self.close(price, time, "take-profit")

    def on_live_close(self, bar, price: float, time: str) -> None:
        """Vela recién cerrada: ejecuta su señal al precio actual de mercado."""
        if bar["signal"] == 1 and self.pos is None and self.paused:
            log.info("%s señal de compra ignorada: bot en pausa", time)
        elif bar["signal"] == 1 and self.pos is None:
            self.open_long(price, bar["atr"], time, bar.get("vol"))
        elif bar["signal"] == -1 and self.pos is not None:
            self.close(price, time, "señal de salida")
        self._trail(bar)
        self.risk.update(self.broker.equity(price), str(time)[:10])
        if self.risk.halted and self.pos is not None:
            self.close(price, time, f"STOP DEL BOT: {self.risk.halt_reason}")


# ---------------------------------------------------------------------------
def backtest(df: pd.DataFrame, strategy, risk: RiskManager, broker: PaperBroker,
             prepared: pd.DataFrame | None = None) -> dict:
    data = prepared if prepared is not None else strategy.prepare(df)
    eng = Engine(strategy, risk, broker)
    cols = ["open", "high", "low", "close", "signal", "atr", "vol"]
    rows = data[cols].to_dict("records")
    times = [str(t) for t in data.index]
    equity = np.empty(len(rows))
    prev = None
    for i, bar in enumerate(rows):
        eng.on_bar(bar, prev, times[i])
        equity[i] = broker.cash + broker.position * bar["close"]
        prev = bar
    if broker.position > 0:
        eng.close(rows[-1]["close"], times[-1], "fin del backtest")
        equity[-1] = broker.cash
    curve = pd.Series(equity, index=data.index, name="equity")
    return {"metrics": metrics(curve, broker, data), "equity": curve, "trades": broker.trades}


def trade_pnls(trades) -> list[float]:
    buys = [t for t in trades if t.side == "buy"]
    sells = [t for t in trades if t.side == "sell"]
    return [s.qty * s.price - s.fee - (b.qty * b.price + b.fee) for b, s in zip(buys, sells)]


def metrics(curve: pd.Series, broker: PaperBroker, data: pd.DataFrame) -> dict:
    start, end = curve.iloc[0], curve.iloc[-1]
    rets = curve.pct_change().dropna()
    bpy = bars_per_year(data.index)
    years = max(len(curve) / bpy, 1e-9)
    sharpe = float(rets.mean() / rets.std() * np.sqrt(bpy)) if rets.std() > 0 else 0.0
    dd = float((1 - curve / curve.cummax()).max())
    pnl = trade_pnls(broker.trades)
    wins = [p for p in pnl if p > 0]
    losses = [p for p in pnl if p <= 0]
    bh_curve = data["close"] / data["close"].iloc[0]
    cagr = (end / start) ** (1 / years) - 1 if end > 0 else -1.0
    exposure = float((data["close"] * 0 + 1).where(curve.diff().fillna(0) != 0, 0).mean())
    return {
        "capital_inicial": round(float(start), 2),
        "capital_final": round(float(end), 2),
        "retorno": float(end / start - 1),
        "cagr": float(cagr),
        "comprar_y_mantener": float(bh_curve.iloc[-1] - 1),
        "max_drawdown": dd,
        "dd_comprar_y_mantener": float((1 - bh_curve / bh_curve.cummax()).max()),
        "sharpe": sharpe,
        "calmar": float(cagr / dd) if dd > 0 else 0.0,
        "operaciones": len(pnl),
        "tasa_acierto": len(wins) / len(pnl) if pnl else 0.0,
        "profit_factor": float(sum(wins) / -sum(losses)) if losses and sum(losses) < 0 else (float("inf") if wins else 0.0),
        "exposicion": exposure,
        "comisiones": float(sum(t.fee for t in broker.trades)),
    }

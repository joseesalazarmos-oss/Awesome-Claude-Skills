"""Estrategia: cruce de EMAs con filtro RSI y salidas por ATR.

Señales (solo largos, spot):
  * COMPRA cuando la EMA rápida cruza por encima de la lenta y el RSI no está
    sobrecomprado.
  * VENTA cuando la EMA rápida cruza por debajo de la lenta.
  * Stop-loss y take-profit se fijan al entrar como múltiplos del ATR.
"""
from __future__ import annotations

from dataclasses import dataclass

import pandas as pd

from .indicators import atr, ema, rsi


@dataclass
class StrategyConfig:
    fast: int = 12
    slow: int = 26
    rsi_period: int = 14
    rsi_overbought: float = 70.0
    atr_period: int = 14
    stop_atr: float = 2.0
    take_profit_atr: float = 4.0


class EmaCrossStrategy:
    def __init__(self, cfg: StrategyConfig | None = None):
        self.cfg = cfg or StrategyConfig()
        if self.cfg.fast >= self.cfg.slow:
            raise ValueError("La EMA rápida debe ser menor que la lenta")

    @property
    def warmup(self) -> int:
        return max(self.cfg.slow, self.cfg.rsi_period, self.cfg.atr_period) + 2

    def prepare(self, df: pd.DataFrame) -> pd.DataFrame:
        c = self.cfg
        out = df.copy()
        out["ema_fast"] = ema(out["close"], c.fast)
        out["ema_slow"] = ema(out["close"], c.slow)
        out["rsi"] = rsi(out["close"], c.rsi_period)
        out["atr"] = atr(out, c.atr_period)
        above = out["ema_fast"] > out["ema_slow"]
        prev = above.shift(1, fill_value=False)
        out["signal"] = 0
        out.loc[above & ~prev & (out["rsi"] < c.rsi_overbought), "signal"] = 1
        out.loc[~above & prev, "signal"] = -1
        out.iloc[: self.warmup, out.columns.get_loc("signal")] = 0
        return out

    def exits(self, entry_price: float, atr_value: float) -> tuple[float, float]:
        stop = entry_price - self.cfg.stop_atr * atr_value
        take = entry_price + self.cfg.take_profit_atr * atr_value
        return stop, take

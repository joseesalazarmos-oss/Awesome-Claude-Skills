"""Gestión de riesgo: tamaño de posición y frenos de emergencia."""
from __future__ import annotations

import math
from dataclasses import dataclass


@dataclass
class RiskConfig:
    sizing: str = "risk"              # "risk": % de capital al stop | "vol": objetivo de volatilidad
    risk_per_trade: float = 0.01      # (sizing=risk) 1 % del capital arriesgado por operación
    target_vol: float = 0.40          # (sizing=vol) volatilidad anual objetivo de la posición
    max_position_pct: float = 0.95    # nunca más del 95 % del capital en una posición
    max_drawdown: float = 0.20        # detiene ESTE activo si cae un 20 % desde su máximo (1.0 = desactivado)
    portfolio_max_drawdown: float = 1.0  # modo cartera: detiene TODO si el capital total cae esto
    daily_loss_limit: float = 0.05    # no abre nuevas operaciones tras perder 5 % en el día


class RiskManager:
    def __init__(self, cfg: RiskConfig | None = None):
        self.cfg = cfg or RiskConfig()
        self.peak_equity: float | None = None
        self.day: str | None = None
        self.day_start_equity: float | None = None
        self.halted = False
        self.halt_reason = ""

    def position_size(self, equity: float, price: float, stop: float, vol: float | None = None) -> float:
        """Cantidad a comprar.

        sizing=risk: tocar el stop cuesta `risk_per_trade` del capital.
        sizing=vol:  peso = target_vol / vol (p. ej. 40 % / 80 % = 50 % del capital).
        Siempre limitado por `max_position_pct`.
        """
        if price <= 0:
            return 0.0
        cap = equity * self.cfg.max_position_pct / price
        if self.cfg.sizing == "vol":
            if not vol or not math.isfinite(vol) or vol <= 0:
                return 0.0
            return max(0.0, min(cap, equity * self.cfg.target_vol / vol / price))
        per_unit_risk = price - stop
        if per_unit_risk <= 0:
            return 0.0
        return max(0.0, min(cap, equity * self.cfg.risk_per_trade / per_unit_risk))

    def update(self, equity: float, day: str) -> None:
        if self.peak_equity is None or equity > self.peak_equity:
            self.peak_equity = equity
        if day != self.day:
            self.day, self.day_start_equity = day, equity
        dd = 1 - equity / self.peak_equity
        if dd >= self.cfg.max_drawdown and not self.halted:
            self.halted = True
            self.halt_reason = f"drawdown máximo alcanzado ({dd:.1%})"

    def can_open(self, equity: float) -> bool:
        if self.halted:
            return False
        if self.day_start_equity:
            day_loss = 1 - equity / self.day_start_equity
            if day_loss >= self.cfg.daily_loss_limit:
                return False
        return True

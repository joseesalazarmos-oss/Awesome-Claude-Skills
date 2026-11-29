"""Gestión de riesgo: tamaño de posición y frenos de emergencia."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass
class RiskConfig:
    risk_per_trade: float = 0.01      # 1 % del capital arriesgado por operación
    max_position_pct: float = 0.95    # nunca más del 95 % del capital en una posición
    max_drawdown: float = 0.20        # detiene el bot si cae un 20 % desde el máximo
    daily_loss_limit: float = 0.05    # no abre nuevas operaciones tras perder 5 % en el día


class RiskManager:
    def __init__(self, cfg: RiskConfig | None = None):
        self.cfg = cfg or RiskConfig()
        self.peak_equity: float | None = None
        self.day: str | None = None
        self.day_start_equity: float | None = None
        self.halted = False
        self.halt_reason = ""

    def position_size(self, equity: float, price: float, stop: float) -> float:
        """Cantidad a comprar para que tocar el stop cueste risk_per_trade del capital."""
        per_unit_risk = price - stop
        if per_unit_risk <= 0 or price <= 0:
            return 0.0
        qty_by_risk = equity * self.cfg.risk_per_trade / per_unit_risk
        qty_by_cap = equity * self.cfg.max_position_pct / price
        return max(0.0, min(qty_by_risk, qty_by_cap))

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

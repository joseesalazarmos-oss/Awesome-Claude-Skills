"""Brokers: simulado (paper) y real mediante ccxt (opcional)."""
from __future__ import annotations

import logging
import os
from dataclasses import dataclass, field

log = logging.getLogger(__name__)


@dataclass
class Trade:
    side: str
    qty: float
    price: float
    fee: float
    time: str
    reason: str = ""


@dataclass
class PaperBroker:
    """Ejecuta órdenes a mercado simuladas con comisión y deslizamiento."""

    cash: float = 10_000.0
    fee_rate: float = 0.001      # 0,1 % por lado
    slippage: float = 0.0005     # 0,05 %
    position: float = 0.0
    trades: list[Trade] = field(default_factory=list)

    def equity(self, price: float) -> float:
        return self.cash + self.position * price

    def buy(self, qty: float, price: float, time: str, reason: str = "") -> Trade | None:
        fill = price * (1 + self.slippage)
        cost = qty * fill
        fee = cost * self.fee_rate
        if cost + fee > self.cash:
            qty = self.cash / (fill * (1 + self.fee_rate))
            cost, fee = qty * fill, qty * fill * self.fee_rate
        if qty <= 0:
            return None
        self.cash -= cost + fee
        self.position += qty
        t = Trade("buy", qty, fill, fee, time, reason)
        self.trades.append(t)
        return t

    def sell_all(self, price: float, time: str, reason: str = "") -> Trade | None:
        if self.position <= 0:
            return None
        fill = price * (1 - self.slippage)
        proceeds = self.position * fill
        fee = proceeds * self.fee_rate
        t = Trade("sell", self.position, fill, fee, time, reason)
        self.cash += proceeds - fee
        self.position = 0.0
        self.trades.append(t)
        return t


class CcxtBroker:
    """Broker real. Solo se activa con --live y las variables de entorno de la API.

    Requiere `pip install ccxt`. Las claves se leen de TRADEBOT_API_KEY y
    TRADEBOT_API_SECRET; nunca se guardan en archivos.
    """

    def __init__(self, exchange: str, symbol: str, sandbox: bool = True):
        import ccxt  # import diferido: dependencia opcional

        key, secret = os.getenv("TRADEBOT_API_KEY"), os.getenv("TRADEBOT_API_SECRET")
        if not key or not secret:
            raise RuntimeError("Faltan TRADEBOT_API_KEY / TRADEBOT_API_SECRET")
        self.ex = getattr(ccxt, exchange)({"apiKey": key, "secret": secret, "enableRateLimit": True})
        if sandbox:
            self.ex.set_sandbox_mode(True)
        self.symbol = symbol
        self.base, self.quote = symbol.split("/")
        self.trades: list[Trade] = []

    @property
    def cash(self) -> float:
        return float(self.ex.fetch_balance()["free"].get(self.quote, 0.0))

    @property
    def position(self) -> float:
        return float(self.ex.fetch_balance()["free"].get(self.base, 0.0))

    def equity(self, price: float) -> float:
        return self.cash + self.position * price

    def buy(self, qty: float, price: float, time: str, reason: str = "") -> Trade | None:
        qty = float(self.ex.amount_to_precision(self.symbol, qty))
        if qty <= 0:
            return None
        o = self.ex.create_market_buy_order(self.symbol, qty)
        t = Trade("buy", float(o.get("filled") or qty), float(o.get("average") or price), 0.0, time, reason)
        self.trades.append(t)
        log.info("ORDEN REAL %s", o.get("id"))
        return t

    def sell_all(self, price: float, time: str, reason: str = "") -> Trade | None:
        qty = float(self.ex.amount_to_precision(self.symbol, self.position))
        if qty <= 0:
            return None
        o = self.ex.create_market_sell_order(self.symbol, qty)
        t = Trade("sell", float(o.get("filled") or qty), float(o.get("average") or price), 0.0, time, reason)
        self.trades.append(t)
        log.info("ORDEN REAL %s", o.get("id"))
        return t

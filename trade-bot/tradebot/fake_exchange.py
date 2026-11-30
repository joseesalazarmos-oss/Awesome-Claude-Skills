"""Exchange simulado con la misma interfaz que ccxt (subconjunto) y reglas de Binance spot.

Sirve para ENSAYAR el modo live sin claves ni dinero (`bot.py live --simulate`)
y para las pruebas automáticas. Reproduce:
  * redondeo de cantidad (stepSize) y mínimos (minQty, minNotional)
  * comisión del 0,1 % cobrada en la moneda que recibes (como Binance sin BNB)
  * deslizamiento en órdenes a mercado
  * fallos de red opcionales (para probar la conciliación)
"""
from __future__ import annotations

import itertools
import math
from typing import Callable

# reglas reales de Binance (exchangeInfo, nov 2026): (stepSize, minQty, minNotional)
BINANCE_RULES = {
    "BTC": (1e-5, 1e-5, 5), "ETH": (1e-4, 1e-4, 5), "BNB": (1e-3, 1e-3, 5), "XRP": (0.1, 0.1, 5),
    "ADA": (0.1, 0.1, 5), "LINK": (0.01, 0.01, 5), "LTC": (1e-3, 1e-3, 5), "DOGE": (1.0, 1.0, 1),
    "SOL": (1e-3, 1e-3, 5), "AVAX": (0.01, 0.01, 5),
}


class FakeExchange:
    def __init__(self, price_fn: Callable[[str], float], balances: dict[str, float],
                 fee_rate: float = 0.001, slippage: float = 0.0005, quote: str = "USDT",
                 bases=tuple(BINANCE_RULES)):
        self.price_fn = price_fn
        self.balance = {k: float(v) for k, v in balances.items()}
        self.fee_rate, self.slippage = fee_rate, slippage
        self.markets, self.markets_by_id = {}, {}
        for b in bases:
            step, min_qty, min_cost = BINANCE_RULES.get(b, (1e-8, 1e-8, 5))
            m = {"id": f"{b}{quote}", "symbol": f"{b}/{quote}", "base": b, "quote": quote,
                 "precision": {"amount": step},
                 "limits": {"amount": {"min": min_qty}, "cost": {"min": min_cost}}}
            self.markets[m["symbol"]] = m
            self.markets_by_id[m["id"]] = [m]
        self.orders: dict[str, dict] = {}
        self._ids = itertools.count(1)
        self.fail_next: str | None = None   # "before" (no se ejecuta) | "after" (se ejecuta pero falla la respuesta)

    # --- API estilo ccxt ------------------------------------------------
    def load_markets(self):
        return self.markets

    def fetch_balance(self):
        return {"free": dict(self.balance), "total": dict(self.balance)}

    def amount_to_precision(self, symbol, amount):
        step = self.markets[symbol]["precision"]["amount"]
        q = math.floor(amount / step + 1e-9) * step
        if q < self.markets[symbol]["limits"]["amount"]["min"]:
            raise ValueError("amount below minimum")
        decimals = max(0, -int(math.floor(math.log10(step))))
        return f"{q:.{decimals}f}"

    def create_order(self, symbol, type_, side, amount, price=None, params=None):
        assert type_ == "market"
        params = params or {}
        if params.get("test"):                       # como POST /api/v3/order/test: valida y no ejecuta
            m = self.markets[symbol]
            px = self.price_fn(m["id"])
            if float(amount) < m["limits"]["amount"]["min"] or float(amount) * px < m["limits"]["cost"]["min"]:
                raise ValueError('binance {"code":-1013,"msg":"Filter failure: NOTIONAL"}')
            return {}
        if self.fail_next == "before":
            self.fail_next = None
            raise ConnectionError("simulado: fallo de red antes de enviar")
        m = self.markets[symbol]
        base, quote = m["base"], m["quote"]
        amount = float(amount)
        ref = self.price_fn(m["id"])
        px = ref * (1 + self.slippage) if side == "buy" else ref * (1 - self.slippage)
        cost = amount * px
        if amount < m["limits"]["amount"]["min"] or cost < m["limits"]["cost"]["min"]:
            raise ValueError(f"simulado: NOTIONAL/LOT_SIZE ({amount} {base}, {cost:.2f} {quote})")
        if side == "buy":
            if self.balance.get(quote, 0) < cost - 1e-9:
                raise ValueError("simulado: saldo insuficiente")
            fee = amount * self.fee_rate
            self.balance[quote] -= cost
            self.balance[base] = self.balance.get(base, 0) + amount - fee
            fee_d = {"cost": fee, "currency": base}
        else:
            if self.balance.get(base, 0) < amount - 1e-12:
                raise ValueError("simulado: saldo insuficiente")
            fee = cost * self.fee_rate
            self.balance[base] -= amount
            self.balance[quote] = self.balance.get(quote, 0) + cost - fee
            fee_d = {"cost": fee, "currency": quote}
        oid = str(next(self._ids))
        order = {"id": oid, "clientOrderId": params.get("newClientOrderId"),
                 "symbol": symbol, "side": side, "status": "closed", "amount": amount,
                 "filled": amount, "average": px, "cost": cost, "fee": fee_d, "fees": [fee_d]}
        self.orders[oid] = order
        if self.fail_next == "after":
            self.fail_next = None
            raise ConnectionError("simulado: la orden se ejecutó pero se perdió la respuesta")
        return order

    def fetch_order(self, oid, symbol=None, params=None):
        cid = (params or {}).get("origClientOrderId")
        if oid is None and cid:
            for o in self.orders.values():
                if o.get("clientOrderId") == cid:
                    return o
            raise OrderNotFound('binance {"code":-2013,"msg":"Order does not exist."}')
        return self.orders[oid]

    def fetch_ticker(self, symbol):
        return {"last": self.price_fn(self.markets[symbol]["id"])}

    def fetch_time(self):
        import time
        return time.time() * 1000


class OrderNotFound(Exception):
    pass

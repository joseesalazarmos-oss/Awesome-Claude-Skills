"""Operativa real de una CARTERA en un exchange vía ccxt.

Una sola cuenta (un saldo USDT compartido) se reparte en "subcuentas" virtuales,
una por moneda (SleeveBroker). Cada subcuenta lleva su propio libro:
  * cash      USDT asignados a esa moneda y aún no invertidos
  * position  monedas compradas POR EL BOT para esa subcuenta
Así el bot nunca vende monedas que ya tuvieras en la cuenta, y cada activo
opera con su parte del capital, igual que en el backtest y en paper.

Seguridad:
  * Nunca reintenta una orden a ciegas (podría duplicarla). Si una orden falla
    por red, comprueba el saldo para saber si se ejecutó.
  * Respeta el tamaño mínimo y el redondeo de cada mercado.
  * No gasta más USDT de los libres en la cuenta ni más del capital asignado.
"""
from __future__ import annotations

import logging
import math
import time as _time

from .broker import Trade

log = logging.getLogger(__name__)


class ExchangeClient:
    """Envoltorio fino sobre un objeto ccxt (o compatible, p. ej. FakeExchange)."""

    def __init__(self, exchange):
        self.ex = exchange
        self.ex.load_markets()

    @classmethod
    def from_ccxt(cls, exchange_id: str, api_key: str, secret: str, sandbox: bool = True):
        import ccxt  # dependencia opcional

        ex = getattr(ccxt, exchange_id)({"apiKey": api_key, "secret": secret, "enableRateLimit": True,
                                         "options": {"defaultType": "spot"}})
        if sandbox:
            ex.set_sandbox_mode(True)
        return cls(ex)

    def market(self, symbol_or_id: str) -> dict:
        """Acepta 'BTC/USDT' o 'BTCUSDT'."""
        if symbol_or_id in self.ex.markets:
            return self.ex.markets[symbol_or_id]
        by_id = self.ex.markets_by_id.get(symbol_or_id)
        if by_id:
            return by_id[0] if isinstance(by_id, list) else by_id
        raise ValueError(f"Mercado desconocido en el exchange: {symbol_or_id}")

    def free(self) -> dict[str, float]:
        bal = self.ex.fetch_balance()
        return {k: float(v or 0) for k, v in (bal.get("free") or {}).items()}

    def amount_to_precision(self, symbol: str, amount: float) -> float:
        if amount <= 0:
            return 0.0
        try:
            return float(self.ex.amount_to_precision(symbol, amount))
        except Exception:      # ccxt lanza si queda por debajo del mínimo
            return 0.0

    def min_amount(self, symbol: str) -> float:
        return float(((self.market(symbol).get("limits") or {}).get("amount") or {}).get("min") or 0)

    def min_cost(self, symbol: str) -> float:
        return float(((self.market(symbol).get("limits") or {}).get("cost") or {}).get("min") or 0)

    def market_order(self, symbol: str, side: str, amount: float) -> dict:
        order = self.ex.create_order(symbol, "market", side, amount)
        if not order.get("filled") and order.get("id"):
            for _ in range(5):                       # algunos exchanges devuelven la orden sin rellenar
                _time.sleep(1)
                order = self.ex.fetch_order(order["id"], symbol)
                if order.get("status") in ("closed", "canceled") or order.get("filled"):
                    break
        return order


def _fees(order: dict, base: str, quote: str, avg: float) -> tuple[float, float, float]:
    """Devuelve (comisión en base, comisión en quote, valor total en quote)."""
    fees = order.get("fees") or ([order["fee"]] if order.get("fee") else [])
    fb = fq = other = 0.0
    for f in fees:
        if not f or f.get("cost") in (None, 0):
            continue
        c = float(f["cost"])
        if f.get("currency") == base:
            fb += c
        elif f.get("currency") == quote:
            fq += c
        else:
            other += c          # p. ej. BNB: no reduce ni la moneda ni los USDT de la subcuenta
            log.info("Comisión pagada en %s: %s", f.get("currency"), c)
    return fb, fq, fq + fb * avg


class SleeveBroker:
    """Subcuenta de una moneda dentro de una cuenta real compartida.

    Misma interfaz que PaperBroker: cash, position, trades, equity(), buy(), sell_all().
    """

    def __init__(self, client: ExchangeClient, symbol: str, cash: float,
                 fee_rate: float = 0.001, max_slippage: float = 0.02):
        self.client = client
        m = client.market(symbol)
        self.symbol, self.base, self.quote = m["symbol"], m["base"], m["quote"]
        self.cash = float(cash)
        self.position = 0.0
        self.trades: list[Trade] = []
        self.fee_rate = fee_rate
        self.max_slippage = max_slippage

    def equity(self, price: float) -> float:
        return self.cash + self.position * price

    # ------------------------------------------------------------------
    def buy(self, qty: float, price: float, time: str, reason: str = "") -> Trade | None:
        free = self.client.free()
        budget = min(self.cash, free.get(self.quote, 0.0))
        # margen para comisión y deslizamiento
        qty = min(qty, budget / (price * (1 + self.fee_rate + self.max_slippage)))
        qty = self.client.amount_to_precision(self.symbol, qty)
        if qty <= 0 or qty < self.client.min_amount(self.symbol) or qty * price < self.client.min_cost(self.symbol):
            log.warning("%s: compra omitida, por debajo del mínimo del exchange (%.8f @ %.4f, presupuesto %.2f %s)",
                        self.symbol, qty, price, budget, self.quote)
            return None
        before = free
        try:
            order = self.client.market_order(self.symbol, "buy", qty)
        except Exception as e:
            log.error("%s: error al comprar (%s). Comprobando si se ejecutó…", self.symbol, e)
            return self._reconcile_after_error("buy", before, price, time, reason)
        return self._book(order, "buy", qty, price, time, reason)

    def sell_all(self, price: float, time: str, reason: str = "") -> Trade | None:
        if self.position <= 0:
            return None
        free = self.client.free()
        held = free.get(self.base, 0.0)
        if held < self.position * 0.999:
            log.warning("%s: el libro dice %.8f %s pero en la cuenta hay %.8f; vendo lo que hay",
                        self.symbol, self.position, self.base, held)
        qty = self.client.amount_to_precision(self.symbol, min(self.position, held))
        if qty <= 0 or qty < self.client.min_amount(self.symbol) or qty * price < self.client.min_cost(self.symbol):
            # resto ("polvo") demasiado pequeño para venderlo: se da por cerrado
            log.warning("%s: %.8f %s es menos que el mínimo vendible; se deja como polvo",
                        self.symbol, self.position, self.base)
            self.position = 0.0
            return None
        before = free
        try:
            order = self.client.market_order(self.symbol, "sell", qty)
        except Exception as e:
            log.error("%s: error al vender (%s). Comprobando si se ejecutó…", self.symbol, e)
            return self._reconcile_after_error("sell", before, price, time, reason)
        t = self._book(order, "sell", qty, price, time, reason)
        if t and self.position * price < max(self.client.min_cost(self.symbol), 1e-12):
            self.position = 0.0     # restos por redondeo
        return t

    # ------------------------------------------------------------------
    def _book(self, order: dict, side: str, qty: float, ref: float, time: str, reason: str) -> Trade | None:
        filled = float(order.get("filled") or 0)
        if filled <= 0:
            log.error("%s: la orden %s no se ejecutó (estado %s)", self.symbol, order.get("id"), order.get("status"))
            return None
        avg = float(order.get("average") or (order.get("cost") or 0) / filled or ref)
        cost = float(order.get("cost") or filled * avg)
        fb, fq, fee_value = _fees(order, self.base, self.quote, avg)
        if side == "buy":
            self.cash -= cost + fq
            self.position += filled - fb
        else:
            self.cash += cost - fq
            self.position = max(0.0, self.position - filled - fb)
        slip = avg / ref - 1
        if abs(slip) > self.max_slippage:
            log.warning("%s: deslizamiento alto %.2f%% (ref %.4f, ejecutado %.4f)", self.symbol, slip * 100, ref, avg)
        t = Trade(side, filled, avg, fee_value, time, reason)
        self.trades.append(t)
        log.info("ORDEN REAL %s %s %s %.8f @ %.4f (id %s)", self.symbol, side, reason, filled, avg, order.get("id"))
        return t

    def _reconcile_after_error(self, side: str, before: dict, ref: float, time: str, reason: str) -> Trade | None:
        _time.sleep(2)
        try:
            after = self.client.free()
        except Exception as e:
            log.critical("%s: no puedo comprobar el saldo (%s). REVISA LA CUENTA A MANO.", self.symbol, e)
            raise
        d_base = after.get(self.base, 0.0) - before.get(self.base, 0.0)
        d_quote = after.get(self.quote, 0.0) - before.get(self.quote, 0.0)
        executed = d_base > 0 if side == "buy" else d_base < 0
        if not executed or math.isclose(d_base, 0.0, abs_tol=1e-12):
            log.info("%s: la orden no se ejecutó; no se cambia nada", self.symbol)
            return None
        qty = abs(d_base)
        avg = abs(d_quote) / qty if qty else ref
        self.cash += d_quote
        self.position = max(0.0, self.position + d_base)
        t = Trade(side, qty, avg, 0.0, time, reason + " (conciliada por saldo)")
        self.trades.append(t)
        log.warning("%s: la orden SÍ se ejecutó; libro conciliado por saldo (%.8f @ %.4f)", self.symbol, qty, avg)
        return t


def reconcile(brokers: dict[str, SleeveBroker]) -> list[str]:
    """Al arrancar: comprueba que la cuenta tiene al menos lo que dicen los libros."""
    if not brokers:
        return []
    client = next(iter(brokers.values())).client
    free = client.free()
    problems = []
    need_quote: dict[str, float] = {}
    for sym, b in brokers.items():
        need_quote[b.quote] = need_quote.get(b.quote, 0.0) + b.cash
        held = free.get(b.base, 0.0)
        if b.position > held * 1.001 + 1e-12:
            problems.append(f"{sym}: el libro tiene {b.position:.8f} {b.base} y la cuenta solo {held:.8f}; ajusto el libro")
            b.position = held
    for q, need in need_quote.items():
        if free.get(q, 0.0) < need * 0.999:
            problems.append(f"Faltan {q}: los libros reservan {need:,.2f} y hay {free.get(q, 0.0):,.2f} libres")
    return problems

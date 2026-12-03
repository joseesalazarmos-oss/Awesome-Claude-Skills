"""Fuentes de datos OHLCV: Binance público (sin claves), CSV o sintético."""
from __future__ import annotations

import numpy as np
import pandas as pd
import requests

BINANCE_URL = "https://data-api.binance.vision/api/v3/klines"   # solo datos públicos (doc. oficial)
_BLOCKED_UNTIL = 0.0


class RateLimited(Exception):
    """Binance pidió esperar (429) o bloqueó la IP (418). Respetarlo evita bloqueos más largos."""


def _get(url: str, params: dict, timeout: float = 15):
    """GET con respeto a los límites de Binance: ante 429/418 espera lo que diga Retry-After."""
    import time

    global _BLOCKED_UNTIL
    now = time.time()
    if now < _BLOCKED_UNTIL:
        raise RateLimited(f"esperando {int(_BLOCKED_UNTIL - now)} s por límite de peticiones de Binance")
    r = requests.get(url, params=params, timeout=timeout)
    if r.status_code in (418, 429):
        try:
            wait = float(r.headers.get("Retry-After", 60))
        except ValueError:
            wait = 60.0
        _BLOCKED_UNTIL = time.time() + max(wait, 1.0)
        kind = "IP bloqueada temporalmente (418)" if r.status_code == 418 else "demasiadas peticiones (429)"
        raise RateLimited(f"Binance: {kind}; se reintentará en {int(wait)} s")
    r.raise_for_status()
    return r
COLUMNS = ["open", "high", "low", "close", "volume"]


def fetch_binance(symbol: str = "BTCUSDT", interval: str = "1h", limit: int = 1000) -> pd.DataFrame:
    """Descarga velas públicas (endpoint de solo datos de mercado, sin API key).

    Pagina hacia atrás si limit > 1000.
    """
    rows: list[list] = []
    end_time = None
    remaining = limit
    while remaining > 0:
        params = {"symbol": symbol.replace("/", ""), "interval": interval, "limit": min(remaining, 1000)}
        if end_time is not None:
            params["endTime"] = end_time
        r = _get(BINANCE_URL, params)
        batch = r.json()
        if not batch:
            break
        rows = batch + rows
        remaining -= len(batch)
        end_time = batch[0][0] - 1
        if len(batch) < params["limit"]:
            break
    df = pd.DataFrame(rows, columns=["time", *COLUMNS, *range(6)]).iloc[:, :6]
    df["time"] = pd.to_datetime(df["time"], unit="ms", utc=True)
    df[COLUMNS] = df[COLUMNS].astype(float)
    return df.drop_duplicates("time").set_index("time")


def load_csv(path: str) -> pd.DataFrame:
    df = pd.read_csv(path)
    df.columns = [c.lower() for c in df.columns]
    tcol = next(c for c in ("time", "timestamp", "date", "datetime") if c in df.columns)
    df[tcol] = pd.to_datetime(df[tcol], utc=True)
    return df.set_index(tcol)[COLUMNS].astype(float)


def synthetic(n: int = 2000, seed: int = 42, start: float = 100.0) -> pd.DataFrame:
    """Paseo aleatorio con tendencias, útil para pruebas sin conexión."""
    rng = np.random.default_rng(seed)
    drift = np.repeat(rng.normal(0, 0.002, n // 100 + 1), 100)[:n]
    rets = drift + rng.normal(0, 0.01, n)
    close = start * np.exp(np.cumsum(rets))
    open_ = np.concatenate([[start], close[:-1]])
    spread = np.abs(rng.normal(0, 0.004, n)) * close
    high = np.maximum(open_, close) + spread
    low = np.minimum(open_, close) - spread
    idx = pd.date_range("2025-01-01", periods=n, freq="h", tz="UTC")
    return pd.DataFrame(
        {"open": open_, "high": high, "low": low, "close": close, "volume": rng.uniform(1, 10, n)},
        index=idx,
    )


def fetch_history(symbol: str, interval: str = "1d", start: str = "2017-01-01",
                  cache_dir: str | None = "data_cache") -> pd.DataFrame:
    """Historial completo desde `start`, paginando hacia delante. Se guarda en caché (CSV).

    Solo devuelve velas CERRADAS (descarta la vela en curso).
    """
    from pathlib import Path

    sym = symbol.replace("/", "")
    path = Path(cache_dir) / f"{sym}_{interval}.csv" if cache_dir else None
    cached = None
    if path and path.exists():
        cached = pd.read_csv(path, index_col=0, parse_dates=True)
        cached.index = pd.to_datetime(cached.index, utc=True)
        start_ms = int(cached.index[-1].timestamp() * 1000) + 1
    else:
        start_ms = int(pd.Timestamp(start, tz="UTC").timestamp() * 1000)
    rows: list[list] = []
    while True:
        r = _get(BINANCE_URL, {"symbol": sym, "interval": interval,
                                              "startTime": start_ms, "limit": 1000}, timeout=20)
        batch = r.json()
        if not batch:
            break
        rows += batch
        start_ms = batch[-1][0] + 1
        if len(batch) < 1000:
            break
    if rows:
        new = pd.DataFrame(rows).iloc[:, [0, 1, 2, 3, 4, 5, 6]]
        new.columns = ["time", *COLUMNS, "close_time"]
        now_ms = pd.Timestamp.now(tz="UTC").timestamp() * 1000
        new = new[new["close_time"].astype(float) < now_ms].drop(columns="close_time")
        new["time"] = pd.to_datetime(new["time"], unit="ms", utc=True)
        new[COLUMNS] = new[COLUMNS].astype(float)
        new = new.set_index("time")
        df = pd.concat([cached, new]) if cached is not None else new
    else:
        df = cached if cached is not None else pd.DataFrame(columns=COLUMNS)
    df = df[~df.index.duplicated(keep="last")].sort_index()
    if path is not None and len(df):
        path.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(path)
    return df


def fetch_price(symbol: str) -> float:
    """Último precio público (sin claves)."""
    r = _get(BINANCE_URL.replace("klines", "ticker/price"), {"symbol": symbol.replace("/", "")}, timeout=10)
    return float(r.json()["price"])

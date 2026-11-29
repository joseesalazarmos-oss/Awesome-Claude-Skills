"""Fuentes de datos OHLCV: Binance público (sin claves), CSV o sintético."""
from __future__ import annotations

import numpy as np
import pandas as pd
import requests

BINANCE_URL = "https://data-api.binance.vision/api/v3/klines"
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
        r = requests.get(BINANCE_URL, params=params, timeout=15)
        r.raise_for_status()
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

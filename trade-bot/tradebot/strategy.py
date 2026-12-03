"""Estrategias (solo largos, spot).

Todas producen, al cierre de cada vela:
  * `signal`: +1 = evento de entrada, -1 = evento de salida, 0 = nada
  * `atr`:    ATR para stops
  * `vol`:    volatilidad anualizada (para dimensionar por volatilidad)

Y definen los stops con `exits()` y, opcionalmente, un stop móvil (`trail_atr`).

Estrategias disponibles (ver STRATEGIES):
  ema_cross   Cruce de EMAs + RSI (la original), con filtros opcionales de tendencia y ADX.
  donchian    Ruptura del canal Donchian (estilo "Turtle") con filtro de tendencia.
  donchian_ens Ensamble de canales Donchian de varias longitudes (Zarattini et al. 2025).
  tsmom       Momentum de serie temporal: largo si el retorno de L velas es positivo.
"""
from __future__ import annotations

from dataclasses import asdict, dataclass, field, fields

import numpy as np
import pandas as pd

from .indicators import (adx, atr, bars_per_year, donchian_high, donchian_low, ema,
                         realized_vol, rsi, sma)


@dataclass
class BaseConfig:
    atr_period: int = 14
    vol_period: int = 30
    stop_atr: float = 2.0
    take_profit_atr: float | None = None   # None = sin objetivo fijo
    trail_atr: float | None = None         # None = sin stop móvil
    trend_period: int | None = None        # filtro: solo compra si close > EMA(trend_period)


class BaseStrategy:
    name = "base"
    Config = BaseConfig

    def __init__(self, cfg: BaseConfig | None = None, **kwargs):
        self.cfg = cfg or self.Config(**kwargs)
        self.validate()

    # --- a implementar --------------------------------------------------
    def validate(self) -> None:
        pass

    def raw_signal(self, df: pd.DataFrame, out: pd.DataFrame) -> pd.Series:
        raise NotImplementedError

    def lookback(self) -> int:
        return 0

    # --- común ----------------------------------------------------------
    @property
    def warmup(self) -> int:
        c = self.cfg
        return max(self.lookback(), c.atr_period, c.vol_period, c.trend_period or 0) + 2

    def prepare(self, df: pd.DataFrame) -> pd.DataFrame:
        c = self.cfg
        out = df.copy()
        out["atr"] = atr(out, c.atr_period)
        out["vol"] = realized_vol(out["close"], c.vol_period, bars_per_year(out.index))
        sig = self.raw_signal(df, out).fillna(0).astype(int)
        if c.trend_period:
            trend_ok = out["close"] > ema(out["close"], c.trend_period)
            sig = sig.where((sig != 1) | trend_ok, 0)
        sig.iloc[: self.warmup] = 0
        out["signal"] = sig
        return out

    def exits(self, entry_price: float, atr_value: float) -> tuple[float, float | None]:
        c = self.cfg
        stop = entry_price - c.stop_atr * atr_value
        take = entry_price + c.take_profit_atr * atr_value if c.take_profit_atr else None
        return stop, take

    def params(self) -> dict:
        return asdict(self.cfg)

    def __repr__(self) -> str:
        return f"{self.name}({', '.join(f'{k}={v}' for k, v in self.params().items())})"


def _transitions(state: pd.Series) -> pd.Series:
    """Convierte un estado 0/1 en eventos +1 (entra) / -1 (sale)."""
    s = state.astype(int)
    return s.diff().fillna(0).astype(int)


# ---------------------------------------------------------------------------
@dataclass
class EmaCrossConfig(BaseConfig):
    fast: int = 12
    slow: int = 26
    rsi_period: int = 14
    rsi_overbought: float = 70.0
    adx_min: float | None = None
    take_profit_atr: float | None = 4.0


class EmaCrossStrategy(BaseStrategy):
    name = "ema_cross"
    Config = EmaCrossConfig

    def validate(self):
        if self.cfg.fast >= self.cfg.slow:
            raise ValueError("La EMA rápida debe ser menor que la lenta")

    def lookback(self):
        return max(self.cfg.slow, self.cfg.rsi_period)

    def raw_signal(self, df, out):
        c = self.cfg
        out["ema_fast"] = ema(out["close"], c.fast)
        out["ema_slow"] = ema(out["close"], c.slow)
        out["rsi"] = rsi(out["close"], c.rsi_period)
        above = out["ema_fast"] > out["ema_slow"]
        prev = above.shift(1, fill_value=False)
        sig = pd.Series(0, index=out.index)
        entry = above & ~prev & (out["rsi"] < c.rsi_overbought)
        if c.adx_min:
            out["adx"] = adx(out)
            entry &= out["adx"] >= c.adx_min
        sig[entry] = 1
        sig[~above & prev] = -1
        return sig


# ---------------------------------------------------------------------------
@dataclass
class DonchianConfig(BaseConfig):
    entry: int = 55
    exit: int = 20
    stop_atr: float = 3.0
    trail_atr: float | None = 3.0


class DonchianStrategy(BaseStrategy):
    """Compra al romper el máximo de `entry` velas; vende al perder el mínimo de `exit` velas."""

    name = "donchian"
    Config = DonchianConfig

    def validate(self):
        if self.cfg.exit >= self.cfg.entry:
            raise ValueError("El canal de salida debe ser más corto que el de entrada")

    def lookback(self):
        return self.cfg.entry

    def raw_signal(self, df, out):
        c = self.cfg
        up = out["close"] > donchian_high(out, c.entry)
        down = out["close"] < donchian_low(out, c.exit)
        sig = pd.Series(0, index=out.index)
        sig[up] = 1
        sig[down] = -1
        return sig


# ---------------------------------------------------------------------------
@dataclass
class DonchianEnsembleConfig(BaseConfig):
    lookbacks: tuple[int, ...] = (20, 40, 80, 160)
    threshold: float = 0.5
    stop_atr: float = 3.0
    trail_atr: float | None = None


class DonchianEnsembleStrategy(BaseStrategy):
    """Cada longitud L vota "largo" tras romper el máximo de L velas y deja de votar
    al perder el mínimo de L/2 velas. Se compra cuando la fracción de votos
    supera `threshold` y se vende cuando cae por debajo."""

    name = "donchian_ens"
    Config = DonchianEnsembleConfig

    def lookback(self):
        return max(self.cfg.lookbacks)

    def raw_signal(self, df, out):
        c = self.cfg
        votes = []
        for L in c.lookbacks:
            up = (out["close"] > donchian_high(out, L)).to_numpy()
            dn = (out["close"] < donchian_low(out, max(2, L // 2))).to_numpy()
            st = np.zeros(len(out))
            cur = 0.0
            for i in range(len(out)):
                if up[i]:
                    cur = 1.0
                elif dn[i]:
                    cur = 0.0
                st[i] = cur
            votes.append(st)
        score = pd.Series(np.mean(votes, axis=0), index=out.index)
        out["score"] = score
        return _transitions(score >= c.threshold)


# ---------------------------------------------------------------------------
@dataclass
class TsmomConfig(BaseConfig):
    period: int = 90
    stop_atr: float = 4.0


class TsmomStrategy(BaseStrategy):
    """Largo mientras el retorno de `period` velas sea positivo y el precio esté sobre su media."""

    name = "tsmom"
    Config = TsmomConfig

    def lookback(self):
        return self.cfg.period

    def raw_signal(self, df, out):
        p = self.cfg.period
        state = (out["close"].pct_change(p) > 0) & (out["close"] > sma(out["close"], p))
        return _transitions(state)


STRATEGIES: dict[str, type[BaseStrategy]] = {
    s.name: s for s in (EmaCrossStrategy, DonchianStrategy, DonchianEnsembleStrategy, TsmomStrategy)
}

# compatibilidad con la versión anterior
StrategyConfig = EmaCrossConfig


def make_strategy(name: str, **params) -> BaseStrategy:
    cls = STRATEGIES[name]
    valid = {f.name for f in fields(cls.Config)}
    unknown = set(params) - valid
    if unknown:
        raise ValueError(f"Parámetros desconocidos para {name}: {sorted(unknown)}")
    if "lookbacks" in params:
        params["lookbacks"] = tuple(params["lookbacks"])
    return cls(cls.Config(**params))

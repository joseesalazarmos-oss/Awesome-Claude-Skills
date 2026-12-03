"""Estadística para validar estrategias y no engañarse con el sobreajuste.

* Deflated Sharpe Ratio (Bailey y López de Prado, 2014): probabilidad de que el
  Sharpe real sea > 0 descontando cuántas configuraciones se probaron.
* Bootstrap por bloques: distribución de drawdowns y de pérdidas a 1 año.
"""
from __future__ import annotations

import math
from statistics import NormalDist

import numpy as np
import pandas as pd

_N = NormalDist()
EULER = 0.5772156649


def expected_max_sharpe(n_trials: int, sharpe_std: float) -> float:
    """Sharpe máximo esperado por pura suerte tras `n_trials` pruebas (por periodo)."""
    if n_trials < 2:
        return 0.0
    return sharpe_std * ((1 - EULER) * _N.inv_cdf(1 - 1 / n_trials)
                         + EULER * _N.inv_cdf(1 - 1 / (n_trials * math.e)))


def probabilistic_sharpe(returns: pd.Series, benchmark_sr: float = 0.0) -> float:
    """P(Sharpe real > benchmark_sr). Sharpe por periodo, corrigiendo asimetría y curtosis."""
    r = pd.Series(returns).dropna()
    n = len(r)
    if n < 30 or r.std() == 0:
        return 0.0
    sr = r.mean() / r.std()
    skew = float(r.skew())
    kurt = float(r.kurt()) + 3
    denom = math.sqrt(max(1e-12, 1 - skew * sr + (kurt - 1) / 4 * sr ** 2))
    return _N.cdf((sr - benchmark_sr) * math.sqrt(n - 1) / denom)


def deflated_sharpe(returns: pd.Series, n_trials: int, trial_sharpes_per_period: list[float]) -> float:
    sr_std = float(np.std(trial_sharpes_per_period)) if len(trial_sharpes_per_period) > 1 else 0.0
    return probabilistic_sharpe(returns, expected_max_sharpe(n_trials, sr_std))


def block_bootstrap(returns: pd.Series, horizon: int, n_sims: int = 2000, block: int = 20,
                    seed: int = 7) -> dict:
    """Simula `n_sims` caminos de `horizon` periodos remuestreando bloques de retornos."""
    r = pd.Series(returns).dropna().to_numpy()
    rng = np.random.default_rng(seed)
    n = len(r)
    if n < block * 2:
        return {}
    finals, dds = np.empty(n_sims), np.empty(n_sims)
    for k in range(n_sims):
        idx = []
        while len(idx) < horizon:
            s = rng.integers(0, n - block)
            idx.extend(range(s, s + block))
        path = np.cumprod(1 + r[idx[:horizon]])
        finals[k] = path[-1] - 1
        dds[k] = np.max(1 - path / np.maximum.accumulate(path))
    return {
        "retorno_mediano": float(np.median(finals)),
        "retorno_p5": float(np.percentile(finals, 5)),
        "retorno_p95": float(np.percentile(finals, 95)),
        "prob_perder": float((finals < 0).mean()),
        "drawdown_mediano": float(np.median(dds)),
        "drawdown_p95": float(np.percentile(dds, 95)),
    }

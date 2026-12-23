import numpy as np


def auc(y, p):
    """Probability that a random correct answer is ranked above a random wrong one (ties = 1/2)."""
    y = np.asarray(y)
    _, inverse, counts = np.unique(p, return_inverse=True, return_counts=True)
    rank = (np.cumsum(counts) - (counts - 1) / 2)[inverse]
    pos = np.count_nonzero(y == 1)
    neg = len(y) - pos
    return (rank[y == 1].sum() - pos * (pos + 1) / 2) / (pos * neg)


def log_loss(y, p):
    p = np.clip(p, 1e-6, 1 - 1e-6)
    return -np.mean(np.where(np.asarray(y) == 1, np.log(p), np.log(1 - p)))


def rmse(y, p):
    return np.sqrt(np.mean((np.asarray(y) - p) ** 2))

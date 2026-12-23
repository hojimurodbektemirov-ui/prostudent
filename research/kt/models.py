"""Knowledge-tracing models.

Every model has fit(train) and predict(test). predict returns, for each response, the probability
of a correct answer given only that student's EARLIER responses. Population parameters (item
difficulty, BKT parameters) are learned from training students and stay frozen during prediction.
"""
from math import exp, log

import numpy as np


def _logit(p):
    return log(p / (1 - p))


class MeanBaseline:
    """Smoothed training success rate per `key` ("item", "skill") or overall (None)."""

    def __init__(self, key=None, strength=5.0):
        self.key, self.strength = key, strength

    def fit(self, d):
        self.mean = d["correct"].mean()
        if self.key:
            n = np.bincount(d[self.key])
            s = np.bincount(d[self.key], weights=d["correct"])
            self.rate = (s + self.strength * self.mean) / (n + self.strength)
        return self

    def predict(self, d):
        p = np.full(len(d["correct"]), self.mean)
        if self.key:
            known = d[self.key] < len(self.rate)
            p[known] = self.rate[d[self.key][known]]
        return p


class Elo:
    """Elo rating system for learning data.

    P(correct) = guess + (1 - guess) * sigmoid(theta_user + theta_user_skill - difficulty)

    After each answer every rating moves by K * (correct - P), and K = k / (1 + decay * n) shrinks
    as the number of observations n grows. `difficulty` is per item, or per skill if by="skill".
    """

    def __init__(self, k_user=0.1, k_skill=0.4, k_item=0.4, decay=0.05, guess=0.0, by="item"):
        self.k_user, self.k_skill, self.k_item = k_user, k_skill, k_item
        self.decay, self.guess, self.by = decay, guess, by

    def _run(self, d, learn):
        diff, n_diff, start = self.diff, self.n_diff, self.start
        user, n_user, skill, n_skill = {}, {}, {}, {}
        ku, ks, ki, b, g = self.k_user, self.k_skill, self.k_item, self.decay, self.guess
        out = []
        columns = (d[c].tolist() for c in ("user", "skill", self.by, "correct"))
        for u, s, i, c in zip(*columns):
            us = (u, s)
            tu, ts, di = user.get(u, 0.0), skill.get(us, 0.0), diff.get(i, start)
            p = g + (1 - g) / (1 + exp(di - tu - ts))
            out.append(p)
            e = c - p
            nu, ns = n_user.get(u, 0), n_skill.get(us, 0)
            user[u] = tu + ku / (1 + b * nu) * e
            skill[us] = ts + ks / (1 + b * ns) * e
            n_user[u], n_skill[us] = nu + 1, ns + 1
            if learn:
                ni = n_diff.get(i, 0)
                diff[i] = di - ki / (1 + b * ni) * e
                n_diff[i] = ni + 1
        return np.array(out)

    def fit(self, d):
        rate = min(max((d["correct"].mean() - self.guess) / (1 - self.guess), 0.01), 0.99)
        self.start, self.diff, self.n_diff = -_logit(rate), {}, {}
        self._run(d, learn=True)
        return self

    def predict(self, d):
        return self._run(d, learn=False)


class BKT:
    """Bayesian Knowledge Tracing: one two-state hidden Markov model per skill, fitted with EM.

    Parameters per skill: prior P(known at start), learn P(unknown -> known), guess, slip.
    No forgetting. guess and slip are capped at 0.5 so that "known" always means "more likely
    correct". Weak Beta priors keep rare skills stable.
    """

    START = np.array([0.4, 0.15, 0.2, 0.15])  # prior, learn, guess, slip
    WEIGHT = 5.0  # strength of the Beta priors, in pseudo-observations

    def __init__(self, iterations=40):
        self.iterations = iterations

    @staticmethod
    def _sequences(d):
        """{skill: (row index matrix, lengths)}; rows sorted from longest to shortest sequence."""
        order = np.lexsort((np.arange(len(d["user"])), d["user"], d["skill"]))
        s, u = d["skill"][order], d["user"][order]
        cuts = np.flatnonzero((np.diff(s) != 0) | (np.diff(u) != 0)) + 1
        groups = {}
        for seq in np.split(order, cuts):
            groups.setdefault(int(d["skill"][seq[0]]), []).append(seq)
        out = {}
        for k, seqs in groups.items():
            seqs.sort(key=len, reverse=True)
            idx = np.full((len(seqs), len(seqs[0])), -1)
            for r, seq in enumerate(seqs):
                idx[r, : len(seq)] = seq
            out[k] = idx, np.array([len(q) for q in seqs])
        return out

    @staticmethod
    def _forward(y, lengths, par):
        """P(known before answer t) and P(known after seeing answer t), before any learning."""
        prior, learn, guess, slip = par
        before, after = np.zeros(y.shape), np.zeros(y.shape)
        k = np.full(len(y), prior)
        for t in range(y.shape[1]):
            n = np.count_nonzero(lengths > t)
            k, c = k[:n], y[:n, t] == 1
            a = k * np.where(c, 1 - slip, slip)
            b = (1 - k) * np.where(c, guess, 1 - guess)
            before[:n, t], after[:n, t] = k, a / (a + b)
            k = after[:n, t] + (1 - after[:n, t]) * learn
        return before, after

    def _em(self, y, lengths):
        par, w = self.START.copy(), self.WEIGHT
        mask = np.arange(y.shape[1]) < lengths[:, None]
        for _ in range(self.iterations):
            _, after = self._forward(y, lengths, par)
            learn = par[1]
            known = np.where(mask, after, 0.0)  # smoothed P(known at t)
            moved = stayed = 0.0
            for t in range(y.shape[1] - 2, -1, -1):
                n = np.count_nonzero(lengths > t + 1)
                f = after[:n, t]
                nxt = f + (1 - f) * learn
                unknown_next = 1 - known[:n, t + 1]
                # without forgetting, "unknown at t+1" implies "unknown at t"
                gained = known[:n, t + 1] * (1 - f) * learn / nxt
                known[:n, t] = known[:n, t + 1] - gained
                moved += gained.sum()
                stayed += unknown_next.sum()
            unknown = np.where(mask, 1 - known, 0.0)
            hits = np.array([
                known[:, 0].sum(), moved, (unknown * (y == 1)).sum(), (known * (y == 0)).sum()])
            total = np.array([len(y), moved + stayed, unknown.sum(), known.sum()])
            new = (hits + w * self.START) / (total + w)
            new = np.clip(new, 1e-3, [0.999, 0.999, 0.5, 0.5])
            done = np.abs(new - par).max() < 1e-4
            par = new
            if done:
                break
        return par

    def fit(self, d):
        self.params = {k: self._em(np.where(idx >= 0, d["correct"][idx], -1), n)
                       for k, (idx, n) in self._sequences(d).items()}
        return self

    def predict(self, d):
        out = np.empty(len(d["correct"]))
        for k, (idx, n) in self._sequences(d).items():
            par = self.params.get(k, self.START)
            before, _ = self._forward(np.where(idx >= 0, d["correct"][idx], -1), n, par)
            p = before * (1 - par[3]) + (1 - before) * par[2]
            out[idx[idx >= 0]] = p[idx >= 0]
        return out

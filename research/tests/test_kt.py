import csv
import itertools
import os
import sys
import tempfile
import unittest

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from kt import data as D
from kt.metrics import auc
from kt.models import BKT, Elo, MeanBaseline


def simulate_bkt(par, students, length, rng):
    prior, learn, guess, slip = par
    rows = []
    for u in range(students):
        known = rng.random() < prior
        for _ in range(length):
            rows.append((u, 0, 0, int(rng.random() < (1 - slip if known else guess))))
            known = known or rng.random() < learn
    return D._encode(rows)


def path_probability(y, par):
    """Brute force over all hidden paths: P(y) under BKT."""
    prior, learn, guess, slip = par
    total = 0
    for z in itertools.product((0, 1), repeat=len(y)):
        p = prior if z[0] else 1 - prior
        for t in range(1, len(z)):
            p *= float(z[t] == 1) if z[t - 1] else (learn if z[t] else 1 - learn)
        for k, c in zip(z, y):
            q = 1 - slip if k else guess
            p *= q if c else 1 - q
        total += p
    return total


def write(rows):
    f = tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False, newline="")
    with f:
        w = csv.DictWriter(f, rows[0].keys())
        w.writeheader()
        w.writerows(rows)
    return f.name


class Models(unittest.TestCase):
    def test_bkt_prediction_matches_brute_force(self):
        par, y = (0.3, 0.2, 0.25, 0.1), [0, 1, 1, 0, 1]
        m = BKT()
        m.params = {0: np.array(par)}
        got = m.predict(D._encode([(0, 0, 0, c) for c in y]))
        want = [path_probability(y[:t] + [1], par) / (path_probability(y[:t], par) if t else 1) for t in range(5)]
        np.testing.assert_allclose(got, want, atol=1e-12)

    def test_bkt_recovers_parameters(self):
        par = (0.3, 0.15, 0.2, 0.1)
        m = BKT(iterations=300).fit(simulate_bkt(par, 4000, 12, np.random.default_rng(1)))
        np.testing.assert_allclose(m.params[0], par, atol=0.04)

    def test_em_never_lowers_penalised_likelihood(self):
        d = simulate_bkt((0.5, 0.1, 0.3, 0.2), 60, 6, np.random.default_rng(2))
        y = d["correct"].reshape(60, 6).tolist()

        def objective(par):
            s, w = BKT.START, BKT.WEIGHT
            prior = w * np.sum(s * np.log(par) + (1 - s) * np.log(1 - np.asarray(par)))
            return sum(np.log(path_probability(q, par)) for q in y) + prior
        values = [objective(BKT(iterations=n).fit(d).params[0]) for n in (1, 2, 4, 8, 16)]
        self.assertTrue(all(b >= a - 1e-9 for a, b in zip(values, values[1:])), values)

    def test_elo_recovers_difficulty_order(self):
        rng = np.random.default_rng(3)
        true = np.linspace(-2, 2, 15)
        rows = []
        for u in range(1500):
            ability = rng.normal()
            for i in rng.permutation(15):
                rows.append((u, 0, int(i), int(rng.random() < 1 / (1 + np.exp(true[i] - ability)))))
        d = D._encode(rows)
        m = Elo().fit(d)
        codes = {}
        for r in rows:
            codes.setdefault(r[2], len(codes))
        self.assertGreater(np.corrcoef(true, [m.diff[codes[i]] for i in range(15)])[0, 1], 0.98)

    def test_no_model_sees_the_future(self):
        rng = np.random.default_rng(4)
        d = D._encode([(int(rng.integers(20)), int(rng.integers(3)), int(rng.integers(9)), int(rng.random() < 0.6))
                       for _ in range(600)])
        changed = dict(d, correct=d["correct"].copy())
        changed["correct"][300:] = 1 - changed["correct"][300:]
        for m in (MeanBaseline("item"), Elo(), Elo(by="skill", guess=0.3), BKT()):
            m.fit(d)
            before, after = m.predict(d), m.predict(changed)
            np.testing.assert_allclose(before[:301], after[:301])


class Metrics(unittest.TestCase):
    def test_auc_with_ties(self):
        rng = np.random.default_rng(5)
        y, p = rng.integers(2, size=80), rng.integers(6, size=80) / 5
        pairs = [(a > b) + 0.5 * (a == b) for a in p[y == 1] for b in p[y == 0]]
        self.assertAlmostEqual(auc(y, p), np.mean(pairs))


class Loading(unittest.TestCase):
    def test_assist_duplicates_and_multi_skill_become_one_response(self):
        base = dict(user_id="7", problem_id="50", original="1", correct="1")
        path = write([dict(base, order_id="20", skill_id="3"), dict(base, order_id="20", skill_id="3"),
                      dict(base, order_id="20", skill_id="1"), dict(base, order_id="10", skill_id="3", correct="0"),
                      dict(base, order_id="30", skill_id="")])
        self.addCleanup(os.unlink, path)
        d = D.load_assist09(path)
        self.assertEqual(d["correct"].tolist(), [0, 1])
        self.assertEqual(d["skill"].tolist(), [0, 1])

    def test_prostudent_keeps_first_encounter_only(self):
        base = dict(student="a", kind="test", lesson="i6-2", item="x", attempt="1", correct="0", at="2027-01-01 10:00:00")
        path = write([dict(base, at="2027-01-02 10:00:00", correct="1"), base, dict(base, attempt="2", correct="1"),
                      dict(base, kind="review", correct="1"), dict(base, item="y", at="2027-01-01 10:01:00", correct="1")])
        self.addCleanup(os.unlink, path)
        self.assertEqual(D.load_prostudent(path)["correct"].tolist(), [0, 1])


if __name__ == "__main__":
    unittest.main()

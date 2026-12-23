"""Compare models with student-level cross-validation.

    python evaluate.py assist09 data/skill_builder_data.csv
    python evaluate.py prostudent data/jurnal.csv

Test students never appear in training. Elo step sizes are chosen inside each training fold.
"""
import argparse
import itertools
import json
from multiprocessing import Pool

import numpy as np

from kt import data as D
from kt.metrics import auc, log_loss, rmse
from kt.models import BKT, Elo, MeanBaseline

GRID = [dict(k_user=u, k_skill=s, k_item=i, decay=b)
        for u, s, i, b in itertools.product((0.15, 0.3, 0.5), (0.1, 0.2, 0.4), (0.2, 0.4, 0.8), (0.005, 0.02, 0.06))]


def tune_elo(train, rng, **fixed):
    """Pick the grid point with the lowest log loss on 20% held-out training students."""
    users = np.unique(train["user"])
    held = np.isin(train["user"], rng.choice(users, max(1, len(users) // 5), replace=False))
    fit, val = D.subset(train, ~held), D.subset(train, held)
    scores = [log_loss(val["correct"], Elo(**g, **fixed).fit(fit).predict(val)) for g in GRID]
    return GRID[int(np.argmin(scores))]


def run_fold(job):
    d, test, seed, guess = job
    train, held = D.subset(d, ~test), D.subset(d, test)
    rng = np.random.default_rng(seed)
    best_skill = tune_elo(train, rng, guess=guess, by="skill")
    best_item = tune_elo(train, rng, guess=guess, by="item")
    models = {
        "Overall mean": MeanBaseline(),
        "Skill mean": MeanBaseline("skill"),
        "Item mean": MeanBaseline("item"),
        "BKT": BKT(),
        "Elo (skill difficulty)": Elo(**best_skill, guess=guess, by="skill"),
        "Elo (item difficulty)": Elo(**best_item, guess=guess, by="item"),
    }
    return {n: m.fit(train).predict(held) for n, m in models.items()}, {"skill": best_skill, "item": best_item}


def bootstrap_auc_gap(d, a, b, rng, rounds=200):
    """95% interval for AUC(a) - AUC(b), resampling whole students."""
    rows = np.split(np.argsort(d["user"], kind="stable"), np.cumsum(np.bincount(d["user"]))[:-1])
    gaps = []
    for _ in range(rounds):
        i = np.concatenate([rows[k] for k in rng.integers(len(rows), size=len(rows))])
        gaps.append(auc(d["correct"][i], a[i]) - auc(d["correct"][i], b[i]))
    return [float(x) for x in np.percentile(gaps, [2.5, 97.5])]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("dataset", choices=["assist09", "assist09-main", "prostudent"])
    ap.add_argument("path")
    ap.add_argument("--folds", type=int, default=5)
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--guess", type=float, help="chance level for Elo (default: 1/3 for prostudent, else 0)")
    ap.add_argument("--out", help="write results as JSON")
    a = ap.parse_args()
    d = D.load_prostudent(a.path) if a.dataset == "prostudent" else D.load_assist09(a.path, a.dataset == "assist09-main")
    guess = a.guess if a.guess is not None else (1 / 3 if a.dataset == "prostudent" else 0.0)

    rng = np.random.default_rng(a.seed)
    n_users = d["user"].max() + 1
    if n_users < a.folds * 2:
        ap.error(f"only {n_users} students: too few for {a.folds} folds")
    fold = rng.permutation(np.arange(n_users) % a.folds)[d["user"]]
    with Pool() as pool:
        parts = pool.map(run_fold, [(d, fold == f, a.seed + 1 + f, guess) for f in range(a.folds)], chunksize=1)

    y, pred, table = d["correct"], {}, {}
    for name in parts[0][0]:
        p = pred[name] = np.empty(len(y))
        for f, (r, _) in enumerate(parts):
            p[fold == f] = r[name]
        per_fold = [auc(y[fold == f], p[fold == f]) for f in range(a.folds)]
        table[name] = dict(auc=float(np.mean(per_fold)), auc_sd=float(np.std(per_fold, ddof=1)),
                           log_loss=float(log_loss(y, p)), rmse=float(rmse(y, p)))
    gaps = {f"{m} - BKT": bootstrap_auc_gap(d, pred[m], pred["BKT"], rng)
            for m in ("Elo (skill difficulty)", "Elo (item difficulty)")}
    info = dict(dataset=a.dataset, responses=len(y), students=int(n_users), skills=int(d["skill"].max() + 1),
                items=int(d["item"].max() + 1), correct_rate=float(y.mean()), folds=a.folds, seed=a.seed, guess=guess)

    print(json.dumps(info))
    print(f"\n| Model | AUC (SD over folds) | Log loss | RMSE |\n|---|---|---|---|")
    for n, r in table.items():
        print(f"| {n} | {r['auc']:.3f} ({r['auc_sd']:.3f}) | {r['log_loss']:.3f} | {r['rmse']:.3f} |")
    for n, (lo, hi) in gaps.items():
        print(f"\nAUC gap {n}: 95% CI [{lo:+.3f}, {hi:+.3f}]")
    if a.out:
        with open(a.out, "w") as f:
            json.dump(dict(info=info, results=table, auc_gap_ci95=gaps, elo_settings=[x for _, x in parts]), f, indent=2)


if __name__ == "__main__":
    main()

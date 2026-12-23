"""Load response logs into one common format, sorted by time.

A dataset is a dict of equal-length numpy arrays: user, skill, item (integer codes) and correct (0/1).
"""
import csv

import numpy as np


def _encode(rows):
    """rows: (user, skill, item, correct) tuples, already in chronological order."""
    out = {}
    for name, column in zip(("user", "skill", "item"), list(zip(*rows))[:3]):
        codes = {}
        out[name] = np.array([codes.setdefault(v, len(codes)) for v in column], dtype=np.int64)
    out["correct"] = np.array([r[3] for r in rows], dtype=np.int64)
    return out


def load_assist09(path, main_problems_only=False):
    """ASSISTments 2009-2010 skill-builder data.

    The first public release repeats a response once per skill tag and also contains duplicated
    records. Leaving them in leaks the answer: the model sees a response, then "predicts" its copy.
    `order_id` identifies one real response, so we keep one row per order_id and join its skill
    tags into a single composite skill ("12+34").
    """
    seen = {}
    with open(path, encoding="latin-1", newline="") as f:
        for r in csv.DictReader(f):
            if r["skill_id"] in ("", "NA") or (main_problems_only and r["original"] != "1"):
                continue
            order = int(r["order_id"])
            if order in seen:
                seen[order][1].add(int(r["skill_id"]))
            else:
                seen[order] = (r["user_id"], {int(r["skill_id"])}, r["problem_id"], int(r["correct"]))
    rows = [(u, "+".join(map(str, sorted(s))), i, c) for _, (u, s, i, c) in sorted(seen.items())]
    return _encode(rows)


def load_prostudent(path):
    """CSV of `select * from km.jurnal_export()` (see docs/JURNAL.md).

    Uses the first attempt of a student's first encounter with each quiz item: after that the
    correct answer has been shown. The lesson serves as the skill.
    """
    with open(path, encoding="utf-8-sig", newline="") as f:
        log = [r for r in csv.DictReader(f) if r["kind"] == "test" and r["attempt"] == "1"]
    log.sort(key=lambda r: r["at"])
    seen, rows = set(), []
    for r in log:
        item = r["lesson"] + "/" + r["item"]
        if (r["student"], item) not in seen:
            seen.add((r["student"], item))
            rows.append((r["student"], r["lesson"], item, int(r["correct"])))
    return _encode(rows)


def subset(data, mask):
    return {k: v[mask] for k, v in data.items()}

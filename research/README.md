# Knowledge tracing for ProStudent

Predicting whether a student will answer the next question correctly, as the basis for adaptive question selection in [ProStudent](https://prostudent.uz), a school informatics platform in Uzbekistan.

**Status:** Elo and Bayesian Knowledge Tracing (BKT) implemented and evaluated on public data. The per-item Elo model runs on the live site (teacher view and adaptive practice, since December 2026). Not yet evaluated on ProStudent data. Interactive summary: [prostudent.uz/research](https://prostudent.uz/research/).

## Results on ASSISTments 2009–2010

283,105 responses, 4,163 students, 149 skills (tag combinations), 17,751 problems. Five-fold cross-validation **by student**; each prediction uses only that student's earlier answers.

| Model | AUC (SD over folds) | Log loss | RMSE |
|---|---|---|---|
| Overall mean | 0.500 (0.000) | 0.642 | 0.474 |
| Skill mean | 0.629 (0.005) | 0.617 | 0.462 |
| Item mean | 0.688 (0.007) | 0.590 | 0.450 |
| BKT | 0.722 (0.007) | 0.567 | 0.438 |
| Elo, difficulty per skill | 0.732 (0.007) | 0.558 | 0.434 |
| Elo, difficulty per item | **0.765** (0.006) | **0.536** | **0.424** |

AUC gap to BKT (95% interval, bootstrap over students): +0.008 to +0.013 for Elo per skill, +0.039 to +0.046 for Elo per item.

**Reading the comparison fairly.** Per-item Elo sees which problem is asked; standard BKT does not. With item information removed, most of the advantage disappears. The remaining gap may come from Elo's overall ability term, which shares evidence across skills, while BKT treats skills separately.

The ranking is the same when scaffolding questions are excluded (259,399 responses): BKT 0.725, Elo per skill 0.736, Elo per item 0.755.

## Data correction

The first public release has 525,534 rows, but 66,326 have no skill tag and the remaining 459,208 rows contain only 283,105 distinct responses. The same response is repeated for each skill tag and through duplicated records. A model that sees a response and then "predicts" its copy looks far better than it is. The loader keeps one row per `order_id` and joins the skill tags. See the [dataset page](https://sites.google.com/site/assistmentsdata/home/2009-2010-assistment-data/skill-builder-data-2009-2010) and this [2026 audit](https://arxiv.org/pdf/2611.32489).

## Reproduce

Python 3 and NumPy only.

```bash
python -m unittest tests.test_kt
python evaluate.py assist09 data/skill_builder_data.csv
```

Download the data from the dataset page above; it is not redistributed here. The reported run used the uncorrected release (SHA-256 `f22e3fb7872c1784ce93b0f9ebabbe0cbcac4f896fd8b4a11667b9715d77dbdc`).

For ProStudent, export `select * from km.jurnal_export();` as CSV (consented students only, see [docs/JURNAL.md](../docs/JURNAL.md)) into `data/`, which Git ignores:

```bash
python evaluate.py prostudent data/jurnal.csv
```

## Method notes

- **Elo:** `P = guess + (1 - guess) * sigmoid(user + user_skill - difficulty)`, with step sizes that shrink as observations accumulate. Step sizes are chosen by log loss on held-out students inside each training fold.
- **BKT:** prior, learn, guess and slip per skill, fitted with EM; no forgetting; guess and slip capped at 0.5.
- Item difficulties and BKT parameters are frozen at test time.
- Tests check BKT against brute-force enumeration, parameter recovery on simulated data, that EM never lowers its objective, and that no model uses future answers.

## Limitations

- One dataset, from mathematics practice in the USA. The ranking may not carry over to ProStudent, where questions are multiple choice and the subject differs.
- The search grid was widened once after a first run chose values at its edge (AUC changed by at most 0.003). The user step size is still at the upper edge.
- For ProStudent the lesson stands in for the skill, and Elo assumes a chance level of 1/3 because most questions have three options.
- Better prediction does not by itself mean better learning. That needs the planned classroom comparison.

## Reference

Feng, M., Heffernan, N., & Koedinger, K. (2009). Addressing the assessment challenge in an Intelligent Tutoring System that tutors as it assesses. *User Modeling and User-Adapted Interaction*, 19, 243–266.

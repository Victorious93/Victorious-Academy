---
{
  "title": "Lab: train, evaluate and critique a small classifier",
  "minutes": 90
}
---

## Goal

Train a simple model on a public dataset, compare it with a baseline, read the confusion matrix, and write an honest evaluation. This puts data splitting, leakage control and metrics into practice.

## Safety and scope

Use the **built-in public dataset** below, on a computer you own. Do not upload personal or confidential data to any online service. Run the code in a virtual environment: `python -m venv .venv`, activate it, then `pip install scikit-learn`.

## Steps

1. **Run the baseline and model.** Save this as `lab.py` and run it:

```python
from sklearn.datasets import load_breast_cancer
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)

base = DummyClassifier(strategy="most_frequent").fit(X_tr, y_tr)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(X_tr, y_tr)

for name, m in [("baseline", base), ("model", model)]:
    pred = m.predict(X_te)
    print(name)
    print(confusion_matrix(y_te, pred))
    print(classification_report(y_te, pred, zero_division=0))
```

2. **Predict first.** Before running, write your guess for the baseline accuracy and the model accuracy.
3. **Read the results.** From the confusion matrix write TP, FP, FN, TN for the model, and compute precision and recall by hand for the class labelled 0 (malignant in this dataset).
4. **Cost of errors.** Decide which error is worse for a screening tool and explain how you would move the threshold.
5. **Leakage drill.** Change the code so the scaler is fitted on all the data before splitting. Compare the score and explain why this is wrong even if the number barely moves.
6. **Write a half-page model card:** purpose, data, metrics, limits, and who should not rely on it.

## Check your result

- Your hand-calculated precision and recall match the library report.
- With this split the baseline scores about 0.63 accuracy (it always predicts the majority class) and the model about 0.98, with 2 false positives for class 0 in the confusion matrix. You can explain what the baseline proves.
- Your model card states a limit that is real, such as one small, public dataset.

## Clean up

Deactivate and delete the virtual environment if you do not need it. Keep `lab.py` and the model card.

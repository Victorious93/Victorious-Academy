---
{
  "id": 3,
  "title": "Supervised learning and honest evaluation",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "In the worked example, what is the recall?",
      "options": [
        "60%",
        "85%",
        "75%"
      ],
      "answer": 2,
      "explanation": "Recall = 15 / (15 + 5) = 0.75."
    },
    {
      "question": "What does precision measure?",
      "options": [
        "Of the items flagged positive, how many truly were",
        "Of all positives, how many were found",
        "Overall accuracy"
      ],
      "answer": 0,
      "explanation": "Precision = TP / (TP + FP)."
    },
    {
      "question": "Why can accuracy mislead on imbalanced data?",
      "options": [
        "Accuracy cannot be computed",
        "A model predicting the majority class can score high while catching nothing",
        "It always favours the minority"
      ],
      "answer": 1,
      "explanation": "A 99% accuracy can be useless when positives are rare."
    },
    {
      "question": "Which is a regression task?",
      "options": [
        "Classifying an email",
        "Detecting a face as present or absent",
        "Predicting a house price"
      ],
      "answer": 2,
      "explanation": "Regression predicts a continuous number."
    },
    {
      "question": "Why compare to a baseline?",
      "options": [
        "To check the model adds real value over a simple approach",
        "To lengthen the report",
        "Baselines are required by law"
      ],
      "answer": 0,
      "explanation": "A model must beat the simple alternative to justify itself."
    },
    {
      "question": "What is a false negative?",
      "options": [
        "A false alarm",
        "A real positive that the model missed",
        "A correct rejection"
      ],
      "answer": 1,
      "explanation": "FN is a positive case predicted as negative."
    },
    {
      "question": "What does high variance indicate?",
      "options": [
        "Underfitting",
        "A perfect model",
        "Overfitting to the training data"
      ],
      "answer": 2,
      "explanation": "The model is too sensitive to the specific training sample."
    },
    {
      "question": "When is a precision-recall curve more informative than ROC AUC?",
      "options": [
        "With severe class imbalance",
        "With balanced classes only",
        "Never"
      ],
      "answer": 0,
      "explanation": "ROC can look good when positives are rare."
    }
  ]
}
---

## In plain words

Accuracy alone can fool you. A guard who never raises the alarm is correct on 99% of nights and useless on the one that matters.

## Learn

**Supervised learning** has two main tasks. **Regression** predicts a number (a price, a temperature). **Classification** predicts a category (spam or not, malware family). Classic models to know: **linear regression** (fit a line), **logistic regression** (a probability for a class), **decision trees** and **random forests** (many trees voting), **k-nearest neighbours** and **gradient-boosted trees**, which are often the strongest choice for tabular data.

Accuracy alone can mislead, especially with **imbalanced classes**. If 1% of transactions are fraud, a model that always says "not fraud" is 99% accurate and useless. Use the **confusion matrix**: true positives (TP), false positives (FP), false negatives (FN) and true negatives (TN). From it:

- **Precision** = TP / (TP + FP): of the items flagged, how many were right?
- **Recall** = TP / (TP + FN): of the real positives, how many did we catch?
- **F1** = the harmonic mean of precision and recall.

The trade-off between them is a **business decision**. A malware detector may favour recall (catch everything) and accept false alarms; a spam filter that blocks real email favours precision. Threshold choices move you along that trade-off, and curves such as **ROC** and **precision-recall** show the whole range.

Always compare against a **baseline** (predict the majority class, or use a simple rule). A model that barely beats a baseline may not be worth the complexity.

## Worked example

A spam filter on 100 emails, 20 of which are spam, flags 25. Of those 25, 15 are truly spam. So TP = 15, FP = 10, FN = 5, TN = 70. Accuracy = (15 + 70) / 100 = 85%. Precision = 15 / 25 = 60%. Recall = 15 / 20 = 75%. F1 = 2 x 0.6 x 0.75 / (0.6 + 0.75) which is about 0.667. Notice that accuracy hides that 40% of the flagged mail was legitimate.

## Going deeper: bias, variance and honest curves

Model error has two sources. **Bias** is error from overly simple assumptions (underfitting); **variance** is error from sensitivity to the particular training data (overfitting). More complex models lower bias and raise variance, so the goal is the best balance on unseen data. **Regularisation** adds a penalty for large weights: L2 shrinks them smoothly, and L1 can push some to zero, effectively selecting features.

**ROC AUC** summarises how well a classifier ranks positives above negatives across all thresholds (0.5 is chance, 1.0 is perfect), but with severe imbalance a **precision-recall curve** is more informative. Choose the operating **threshold** from the cost of each error type, not from habit. Check **calibration**: if a model says 80% probability, about 80% of such cases should be positive. Report results with a random seed, library versions and the exact data split so others can reproduce them, and treat **feature importance** as a clue, not a causal explanation. If a surprising feature ranks top, suspect leakage first.

## Practice

1. Compute precision and recall for TP = 40, FP = 10, FN = 20.
2. Explain which of precision or recall matters more for a medical screening test, and why.
3. Train a decision tree in scikit-learn and print its confusion matrix.

## Common mistake

Quoting a single metric with no baseline. Always say what the metric is, on which data, and compared with what.

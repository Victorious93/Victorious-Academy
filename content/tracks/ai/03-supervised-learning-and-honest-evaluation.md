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
        "75%",
        "85%"
      ],
      "answer": 1,
      "explanation": "Recall = 15 / (15 + 5) = 0.75."
    },
    {
      "question": "What does precision measure?",
      "options": [
        "Of all positives, how many were found",
        "Overall accuracy",
        "Of the items flagged positive, how many truly were"
      ],
      "answer": 2,
      "explanation": "Precision = TP / (TP + FP)."
    },
    {
      "question": "Why can accuracy mislead on imbalanced data?",
      "options": [
        "A model predicting the majority class can score high while catching nothing",
        "Accuracy cannot be computed",
        "It always favours the minority"
      ],
      "answer": 0,
      "explanation": "A 99% accuracy can be useless when positives are rare."
    },
    {
      "question": "Which is a regression task?",
      "options": [
        "Classifying an email",
        "Predicting a house price",
        "Detecting a face as present or absent"
      ],
      "answer": 1,
      "explanation": "Regression predicts a continuous number."
    },
    {
      "question": "Why compare to a baseline?",
      "options": [
        "To lengthen the report",
        "Baselines are required by law",
        "To check the model adds real value over a simple approach"
      ],
      "answer": 2,
      "explanation": "A model must beat the simple alternative to justify itself."
    },
    {
      "question": "What is a false negative?",
      "options": [
        "A real positive that the model missed",
        "A false alarm",
        "A correct rejection"
      ],
      "answer": 0,
      "explanation": "FN is a positive case predicted as negative."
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

## Practice

1. Compute precision and recall for TP = 40, FP = 10, FN = 20.
2. Explain which of precision or recall matters more for a medical screening test, and why.
3. Train a decision tree in scikit-learn and print its confusion matrix.

## Common mistake

Quoting a single metric with no baseline. Always say what the metric is, on which data, and compared with what.

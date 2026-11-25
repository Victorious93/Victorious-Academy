---
{
  "id": 2,
  "title": "Data: features, labels, splits and overfitting",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is the purpose of a test set?",
      "options": [
        "To train the model faster",
        "To clean data",
        "An honest estimate of performance on unseen data"
      ],
      "answer": 2,
      "explanation": "It must not influence training or tuning."
    },
    {
      "question": "What is the typical sign of overfitting?",
      "options": [
        "High training score but much lower validation score",
        "Low scores everywhere",
        "Equal scores"
      ],
      "answer": 0,
      "explanation": "The model has memorised noise."
    },
    {
      "question": "What is data leakage?",
      "options": [
        "Losing a file",
        "Information about the answer sneaking into the features",
        "A network breach of the dataset"
      ],
      "answer": 1,
      "explanation": "Leakage inflates results that will not survive deployment."
    },
    {
      "question": "How should time-series data usually be split?",
      "options": [
        "Randomly",
        "Alphabetically",
        "By time, training on the past and testing on the future"
      ],
      "answer": 2,
      "explanation": "Random splits can leak future information into training."
    },
    {
      "question": "What is a label?",
      "options": [
        "The correct answer the model should predict",
        "A column name only",
        "A file extension"
      ],
      "answer": 0,
      "explanation": "Supervised learning learns the mapping from features to labels."
    }
  ]
}
---

## In plain words

A model is like a student. Study only the practice questions it has seen and it will look brilliant, so you test it on a fresh paper it has never met.

## Learn

Models are only as good as their data. The vocabulary: a **sample** is one example; **features** are the input measurements (age, packet size, word counts); the **label** (or target) is the answer you want to predict. **Feature engineering** turns raw data into useful inputs, and **data cleaning** deals with missing values, duplicates, errors and inconsistent formats, which usually takes most of a project.

You must never judge a model on the data it learned from. Split the data: a **training set** to fit the model, a **validation set** to tune settings (hyperparameters) and choose between models, and a **test set**, touched once at the end, to estimate real-world performance. A common split is roughly 70/15/15 or 80/10/10, but time-ordered data should be split **by time** so that you never train on the future.

**Overfitting** is the central danger: the model memorises noise in the training set and fails on new data. The signature is **high training performance and much lower validation performance**. **Underfitting** is the opposite: the model is too simple to capture the pattern, so both are poor. Remedies for overfitting: more data, simpler models, **regularisation**, early stopping and cross-validation. A subtle failure is **data leakage**, where information from the answer sneaks into the features (for example including "refund issued" when predicting "will the customer cancel"), producing deceptively wonderful results that vanish in production.

Also consider **bias and representativeness**: if your data under-represents some group or situation, the model will perform worse there. Ask who is missing from the data.

## Worked example

You build a model to detect phishing emails and achieve 99% accuracy. You then notice that the training data came from one company and phishing labelled by one analyst. Tested on another company's mail, accuracy drops to 80%. The lesson: report test performance on data that matches the real deployment, and say how the data was collected.

## Practice

1. Take a small CSV dataset, split it with scikit-learn's `train_test_split`, and record both set sizes.
2. List two possible leakage features in a hypothetical churn model.
3. Explain overfitting using a student who memorised past exam answers.

## Common mistake

Tuning on the test set. Once you adjust anything based on test results, it is no longer an honest estimate; keep a final untouched set.

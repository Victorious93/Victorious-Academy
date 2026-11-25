---
{
  "id": 8,
  "title": "Building and operating ML systems responsibly",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What is data drift?",
      "options": [
        "Input data distribution changes from what the model was trained on",
        "A slow network",
        "A storage bug"
      ],
      "answer": 0,
      "explanation": "Drift degrades performance when real inputs differ from training data."
    },
    {
      "question": "Why evaluate on slices?",
      "options": [
        "Slices are faster",
        "Overall scores can hide poor performance on specific groups or cases",
        "It reduces data"
      ],
      "answer": 1,
      "explanation": "Aggregate metrics can mask failures in important subgroups."
    },
    {
      "question": "What is a model card?",
      "options": [
        "A GPU part",
        "A password",
        "Documentation of a model's purpose, data, limits and evaluation"
      ],
      "answer": 2,
      "explanation": "It records intended use and known limitations."
    },
    {
      "question": "What is a canary deployment?",
      "options": [
        "Releasing to a small share of traffic first",
        "Deleting the old model",
        "Training twice"
      ],
      "answer": 0,
      "explanation": "A gradual rollout limits the impact of a bad release."
    },
    {
      "question": "Why keep a rollback option?",
      "options": [
        "To avoid monitoring",
        "To restore a previous good model quickly if the new one misbehaves",
        "To save disk space"
      ],
      "answer": 1,
      "explanation": "Fast recovery is part of safe operation."
    }
  ]
}
---

## In plain words

Shipping a model is the start of the job, not the end. The world changes, so you watch it, measure it, and keep a way back.

## Learn

A model in a notebook is not a product. Production machine learning is mostly engineering around the model, often called **MLOps**.

**Data and pipelines.** Version your data and code. Make training reproducible: fixed seeds where possible, recorded library versions, and tracked experiments (parameters, metrics, artefacts). Validate incoming data against expected schemas and ranges so bad data fails loudly.

**Evaluation beyond a single score.** Measure performance on important **slices** (groups, regions, edge cases), not only overall. Test **robustness** (noise, typos, adversarial inputs), **calibration** (do probabilities mean what they say?), **latency and cost**, and, for generative systems, factuality, safety and refusal behaviour with a maintained evaluation set.

**Deployment.** Choose batch or real-time serving. Roll out gradually (shadow mode, canary), keep the previous model ready for **rollback**, and put the model behind an API with authentication, rate limits, input validation and logging. Protect artefacts and keys, and scan dependencies.

**Monitoring.** Models decay. **Data drift** (the inputs change) and **concept drift** (the relationship between inputs and outcomes changes) quietly degrade results. Monitor input distributions, prediction distributions, quality metrics from feedback or sampled reviews, and system health, with alerts and a retraining plan.

**Responsibility.** Document what the model is for and not for (a **model card**), where the data came from, known limits and who is accountable. Consider fairness across groups, privacy (minimise personal data, consider differential privacy or anonymisation where appropriate), consent and licensing of data, environmental cost, and human oversight for high-stakes decisions. Laws and standards are evolving, so check the rules that apply where you operate.

## Worked example

A fraud model's precision slowly falls over six months. Monitoring shows the share of transactions from a new payment method rose from 0% to 30%, a method absent from training. This is data drift. The response: collect labelled examples for the new method, retrain, evaluate on that slice, deploy as a canary, and add a drift alert for new categories.

## Practice

1. Write a one-page model card for a classifier you built.
2. List five monitors you would put on a deployed model, with an alert threshold for each.
3. Design a rollback plan: how do you know to roll back, who decides, and how fast can it happen?

## Common mistake

Treating deployment as the finish line. The model's behaviour depends on the world, which keeps changing.

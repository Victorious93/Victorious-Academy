---
{
  "id": 1,
  "title": "What AI, machine learning and deep learning mean",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is machine learning?",
      "options": [
        "Learning patterns from examples instead of hand-written rules",
        "Writing rules by hand only",
        "A kind of database"
      ],
      "answer": 0,
      "explanation": "ML infers behaviour from data."
    },
    {
      "question": "Deep learning is best described as:",
      "options": [
        "A synonym for all AI",
        "A subset of ML using multi-layer neural networks",
        "A type of storage"
      ],
      "answer": 1,
      "explanation": "Deep networks stack many layers of learned transformations."
    },
    {
      "question": "Grouping similar customers without labels is:",
      "options": [
        "Supervised learning",
        "Reinforcement learning",
        "Unsupervised learning"
      ],
      "answer": 2,
      "explanation": "There are no correct answers provided; the algorithm finds structure."
    },
    {
      "question": "What is a key limitation of models?",
      "options": [
        "They can be confidently wrong and reflect training-data bias",
        "They always reason like humans",
        "They never need testing"
      ],
      "answer": 0,
      "explanation": "Outputs must be verified and models evaluated."
    },
    {
      "question": "What is self-supervised learning used for in language models?",
      "options": [
        "Labelling images by hand",
        "Predicting the next token from raw text",
        "Storing user accounts"
      ],
      "answer": 1,
      "explanation": "The text itself provides the training target."
    }
  ]
}
---

## In plain words

Rules are a recipe someone wrote; machine learning is a cook who tastes thousands of dishes and works out the pattern. The cook can be brilliant or wrong, so you still taste the result.

## Learn

**Artificial intelligence (AI)** is the broad goal of making machines do tasks that normally need human intelligence: recognising speech, translating, planning, playing games. It is a field, not a single technology. **Machine learning (ML)** is a way to build AI: instead of writing rules by hand, you give the computer **examples** and an algorithm finds patterns that generalise to new cases. **Deep learning** is a subset of ML that uses **neural networks** with many layers, which have driven recent advances in vision, speech and language. **Generative AI** produces new content (text, images, audio, code), and a **large language model (LLM)** is a deep-learning model trained on huge amounts of text.

Contrast the approaches. A rule-based spam filter says "if the message contains these words, mark spam"; it breaks when spammers change words. A learned spam filter studies thousands of labelled examples and learns which combinations of signals matter, and you can retrain it as spam evolves.

Learning types: **supervised** (examples with correct answers, such as labelled emails), **unsupervised** (find structure without labels, such as clustering similar customers), and **reinforcement learning** (an agent learns by trial and reward). **Self-supervised** learning, central to language models, creates its own labels from the data (predict the next word).

Be precise about limits. A model is a **statistical pattern** learned from data. It does not "understand" the way a person does, it reflects the biases and gaps of its training data, and it can be confidently wrong. Treat outputs as strong suggestions to be verified, not as facts.

## Worked example

Problem: detect unusual login attempts. A rule says "more than five failures in a minute". A supervised model learns from past labelled attacks which features (time, location, device, failure rate) predict compromise. The ML approach can catch patterns you did not think of, but needs good labelled data and ongoing evaluation.

## Practice

1. For five tasks you do, say whether a fixed rule or a learned model fits better and why.
2. Classify each as supervised, unsupervised or reinforcement: predicting house prices; grouping news articles by topic; teaching a robot to walk.
3. Write three limits of ML that a manager should understand.

## Common mistake

Using "AI" as one thing. Be specific: which technique, trained on what data, evaluated how.

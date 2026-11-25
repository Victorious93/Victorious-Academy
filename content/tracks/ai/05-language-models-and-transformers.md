---
{
  "id": 5,
  "title": "Language models and transformers",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is a token?",
      "options": [
        "A piece of text the model processes, such as a word or word part",
        "A password",
        "A GPU core"
      ],
      "answer": 0,
      "explanation": "Tokenizers split text into units from a vocabulary."
    },
    {
      "question": "What does attention allow a model to do?",
      "options": [
        "Connect to the internet",
        "Weigh how relevant each other token is to the current one",
        "Delete tokens"
      ],
      "answer": 1,
      "explanation": "Attention mixes information across the context."
    },
    {
      "question": "What does a lower temperature do?",
      "options": [
        "Makes the model hotter",
        "Increases the context window",
        "Makes output more deterministic"
      ],
      "answer": 2,
      "explanation": "Lower temperature concentrates probability on the likeliest tokens."
    },
    {
      "question": "What is hallucination?",
      "options": [
        "Confident output that is not true or not supported",
        "A graphical effect",
        "A training stage"
      ],
      "answer": 0,
      "explanation": "Models generate plausible text that may be wrong."
    },
    {
      "question": "What is the context window?",
      "options": [
        "The size of the screen",
        "The maximum number of tokens the model can consider at once",
        "The training time"
      ],
      "answer": 1,
      "explanation": "Text beyond the window is not available to the model."
    }
  ]
}
---

## In plain words

A language model is a very well-read autocomplete. It predicts what text is likely to come next, which usually matches the truth and sometimes sounds right while being wrong.

## Learn

A **language model** assigns probabilities to sequences of text. A **large language model** does this with billions of parameters. It works on **tokens**: pieces of text (whole words, parts of words, punctuation) produced by a **tokenizer**. Each token is converted to an **embedding**, a vector of numbers where similar meanings sit near each other.

The **transformer** architecture, introduced in 2017, processes tokens using **attention**: for each token, the model computes how much to focus on every other token in the context, then mixes their information. In the standard formulation, queries, keys and values are computed from the embeddings and the attention weights come from softmax(QKᵀ / √d) applied to the values. Attention lets the model connect words that are far apart ("it" refers to the earlier noun) and, unlike older recurrent networks, can be computed in parallel across the sequence, which made training at huge scale practical. Position information is added so the model knows word order.

Training has stages. **Pretraining** predicts the next token across a very large text corpus, so the model learns grammar, facts and patterns. **Fine-tuning** and **instruction tuning** adapt it to follow instructions, and methods such as **reinforcement learning from human feedback** shape its behaviour toward helpful and safe responses. At **inference**, the model generates one token at a time: it computes a probability distribution over the next token and samples from it. **Temperature** controls randomness (low is more deterministic), and the **context window** limits how many tokens the model can consider at once.

Key limits follow from this. The model generates plausible text, which can be **wrong** (hallucination). It has a **knowledge cutoff** from training. It can be sensitive to wording. It does not look things up unless connected to tools.

## Worked example

Prompt: "The capital of France is". The model assigns high probability to the token "Paris", and samples it. The sentence "The router forwards packets at layer" strongly predicts "3". Notice that the model is predicting what text is likely, which usually correlates with truth but is not guaranteed to.

## Practice

1. Use a tokenizer demo to see how a sentence splits into tokens, and compare English with code.
2. Explain attention to a friend using a sentence with a pronoun.
3. Describe what changes when you lower the temperature.

## Common mistake

Assuming that fluent text is verified text. Fluency is what the model is built for; correctness needs checking.

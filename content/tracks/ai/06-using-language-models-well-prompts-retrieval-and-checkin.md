---
{
  "id": 6,
  "title": "Using language models well: prompts, retrieval and checking",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is RAG?",
      "options": [
        "Retrieving relevant documents and adding them to the prompt for grounded answers",
        "A type of GPU",
        "A network protocol"
      ],
      "answer": 0,
      "explanation": "Retrieval-augmented generation grounds answers in provided sources."
    },
    {
      "question": "Which practice helps reduce hallucination?",
      "options": [
        "Using shorter prompts only",
        "Supplying source material and asking for citations you can verify",
        "Raising the temperature"
      ],
      "answer": 1,
      "explanation": "Grounding gives the model facts to rely on."
    },
    {
      "question": "Why build a small evaluation set?",
      "options": [
        "To train the model",
        "To speed up inference",
        "To measure prompt or model changes objectively"
      ],
      "answer": 2,
      "explanation": "Systematic tests beat impressions."
    },
    {
      "question": "What should you do with AI-generated code?",
      "options": [
        "Review and run it before trusting it",
        "Deploy it immediately",
        "Never read it"
      ],
      "answer": 0,
      "explanation": "Generated code may be wrong or insecure."
    },
    {
      "question": "What is a safe rule for sensitive data?",
      "options": [
        "Paste everything to get better answers",
        "Do not paste secrets or personal data into services you do not control",
        "Share passwords for convenience"
      ],
      "answer": 1,
      "explanation": "Data sent to a service may be stored or reviewed."
    },
    {
      "question": "Why validate model output against a schema?",
      "options": [
        "Schemas make the model smarter",
        "It is optional",
        "Free text may not parse or contain the expected fields"
      ],
      "answer": 2,
      "explanation": "Software needs reliable structure."
    },
    {
      "question": "What should you test separately in a RAG system?",
      "options": [
        "The retriever, separately from the generator",
        "The monitor",
        "The keyboard"
      ],
      "answer": 0,
      "explanation": "If the right passage is not retrieved, no prompt can fix it."
    }
  ]
}
---

## In plain words

Treat a language model like a quick, knowledgeable colleague who sometimes bluffs. Give it the facts, ask clearly, and check anything that matters.

## Learn

The quality of an answer depends on how you set up the task. Good practice is engineering, not trickery.

**Write a clear prompt.** State the **role and goal**, give the **context** the model needs, say exactly what **format** you want, and include **constraints** (length, tone, what to avoid). Provide one or two **examples** of the desired output when format matters (few-shot prompting). Break big tasks into steps, and ask the model to show its work when you need to check reasoning. Iterate: change one thing at a time and compare.

**Ground the model.** To reduce hallucination, give it the source material. **Retrieval-augmented generation (RAG)** searches your documents for relevant passages, adds them to the prompt and asks the model to answer from them and cite them. **Tool use** lets the model call functions (a calculator, a database, a search) and use the results. The model then reasons over real data rather than memory.

**Verify.** Check important facts against a primary source, run generated code before trusting it, and ask for citations that you actually open. For critical decisions, keep a human responsible. Evaluate systematically: build a small test set of realistic questions with known good answers and measure changes in prompts or models against it, rather than judging by a few impressions.

**Know the risks.** Do not paste secrets, personal data or confidential material into services you do not control. Treat copyright, licensing and privacy obligations seriously. Be careful with generated security code, which may look right and be unsafe.

A practical split for learning: use a model as a **tutor and sparring partner** (explain, quiz me, critique my reasoning) and keep doing the work yourself. If a model writes everything, you will not learn the skill you came here for.

## Worked example

Bad prompt: "Explain DNS." Better: "You are a networking tutor. Explain how a recursive DNS lookup for www.example.org works for a student who knows IP addressing but not DNS. Use five numbered steps, define each term once, then give three quiz questions with answers." The second constrains audience, structure and output, so you can judge the result.

## Going deeper: structured outputs, retrieval design and evaluation

When software consumes a model's answer, ask for a **structured format** (a JSON object with named fields), validate it against a schema, and retry or reject on failure; never trust free text to parse reliably. **Function calling** lets the model request a named tool with arguments that your code checks before executing.

For **retrieval-augmented generation**, quality depends on the pipeline. **Chunking** splits documents into passages small enough to retrieve precisely but large enough to carry meaning; overlap helps. A **vector store** finds passages by embedding similarity, often combined with keyword search. Include the source in every passage so the answer can cite it, and instruct the model to say it does not know when the passages do not contain the answer. Test the retriever separately from the generator: if the right passage is not retrieved, no prompt will save you.

Build an **evaluation set** of real questions with expected answers, run it after every change (a regression suite for prompts), and track accuracy, refusal behaviour, latency and cost. Log failures and add them to the set. For sensitive data, prefer local or contractually protected services, and strip personal information from prompts.

## Practice

1. Rewrite three vague prompts you have used into structured ones and compare the outputs.
2. Build a ten-question evaluation set for a task you care about.
3. Write a personal rule for what you will never paste into an AI service.

## Common mistake

Accepting the first answer. Treat it as a draft: question it, verify claims and iterate.

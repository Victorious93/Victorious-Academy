---
{
  "id": 12,
  "title": "AI harnesses, workflows, retrieval and safe observability",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What is an AI harness?",
      "options": [
        "A new GPU",
        "Software surrounding a model that manages context and execution",
        "A prompt alone"
      ],
      "answer": 1,
      "explanation": "Software surrounding a model that manages context and execution is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What does an edge in a task DAG represent?",
      "options": [
        "A dependency between tasks",
        "A secret credential",
        "An audio channel"
      ],
      "answer": 1,
      "explanation": "A secret credential is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What does RAG do?",
      "options": [
        "Retrains every model",
        "Automatically grants permissions",
        "Retrieves relevant context for generation"
      ],
      "answer": 1,
      "explanation": "Automatically grants permissions is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What should a timeout produce?",
      "options": [
        "A recorded failure or unknown result",
        "A fabricated success",
        "An automatic privilege increase"
      ],
      "answer": 0,
      "explanation": "A recorded failure or unknown result is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "Where should an approval be enforced?",
      "options": [
        "Trusted execution code bound to the request",
        "Only in the model's final report",
        "Only in natural language"
      ],
      "answer": 2,
      "explanation": "Only in natural language is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What should link audit events for a request?",
      "options": [
        "A model's confidence",
        "An API password",
        "A correlation identifier"
      ],
      "answer": 1,
      "explanation": "An API password is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What is a safe way to run untrusted adapters?",
      "options": [
        "Restrict them with operating-system isolation and resource limits",
        "Allow unrestricted root access",
        "Trust their descriptions"
      ],
      "answer": 0,
      "explanation": "Restrict them with operating-system isolation and resource limits is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    }
  ]
}
---

## In plain words

An AI model is only one component of an agent. A harness is the surrounding software that supplies context, tools, memory, policy, execution and recovery. An orchestrator assigns work to agents or devices. A workflow records the steps and dependencies of a task. Observability lets operators investigate what actually happened.

## Learn

A harness receives a user objective, selects relevant information and tools, calls a model, validates proposed actions, executes authorised requests and collects evidence. The model may plan or explain a result, but the harness must keep control over credentials, permissions, limits and cancellation. A tool gateway can sit beneath several harnesses so they share one catalogue and execution contract. The gateway is not a substitute for an agent's planning and task lifecycle.

An orchestrator coordinates work across different agents and workers. A workflow can be represented by a directed acyclic graph (DAG), where each node is a task and an edge means that one task depends on another. Some independent steps may run in parallel, while others must wait for successful prerequisites. Persist task identifiers, state, attempts and results so a restart does not erase progress. Record whether a step was queued, running, succeeded, failed, denied or cancelled. An acknowledgement only proves acceptance, not completion.

Retrieval-augmented generation (RAG) finds relevant information and includes it in model context. It is not the same as training a model or granting it a new tool. Index documents with metadata and access rules, retrieve a small useful subset, cite provenance and distinguish retrieved evidence from model inference. A tool search can similarly retrieve relevant operation descriptions without loading an entire registry into the prompt. Evaluate retrieval separately from generation.

## Worked example

A fictional user asks an agent to inspect a sample software project and prepare a report. The harness retrieves project documentation and discovers read-only status and test-report tools. The workflow first checks the workspace, then runs independent read-only checks, and finally prepares a report citing the returned evidence. A request to publish a release is outside this objective and is denied. If a worker times out, the report identifies the missing evidence and the workflow records a failure rather than claiming tests passed.

## Going deeper: security and observability

Enforce least privilege in trusted code. Separate read operations from writes, require approval for significant changes, and bind an approval to exact arguments and a short-lived request. Recheck permissions at execution. Untrusted documents, web responses and tool descriptions can contain prompt injection; they are data, not authority. Do not use model output as shell code or trust arbitrary third-party plugin scripts. Use operating-system isolation, limited filesystem mounts, restricted networking and resource limits for untrusted execution; a language-level sandbox alone is not a complete security boundary.

Observability includes structured logs, metrics and traces. A correlation identifier connects a user request to the model decision, approval, adapter call and worker response. Record durations, error classes, tool versions and budget usage. Redact secrets, set retention policies and avoid copying entire private prompts unnecessarily. Audit events should show who requested an action and what decision was made. Monitor queue depth, stale workers, tool health and execution failures. Test cancellation, denied actions, duplicate messages, malformed results and restart recovery alongside successful paths.

## Practice

1. Draw a workflow for a fictional read-only project report, with two independent checks.
2. Label the policy boundary, tool registry, retrieval store and execution adapter.
3. Create a mock trace containing a timeout and a denied action; describe what the user should see.
4. Explain how to resume the workflow without repeating a previously completed write.

## Common mistake

Confusing an agent's confident explanation with proof of execution, or letting the model be the sole security boundary.

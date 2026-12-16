---
{
  "id": 9,
  "title": "CLI tools, plugins and capability registries",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What actually executes a CLI command?",
      "options": [
        "The model's text alone",
        "A process or execution adapter",
        "A tag in a manifest"
      ],
      "answer": 1,
      "explanation": "A process or execution adapter is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What does a plugin manifest describe?",
      "options": [
        "Integration metadata and requirements",
        "A user's private password",
        "A GPU's clock"
      ],
      "answer": 2,
      "explanation": "A GPU's clock is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What does a capability registry provide?",
      "options": [
        "Unlimited authority",
        "A model training dataset",
        "Discoverable operation definitions"
      ],
      "answer": 0,
      "explanation": "Unlimited authority is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "Which execution design avoids shell interpolation?",
      "options": [
        "Concatenate untrusted text into a shell command",
        "Run every tool as administrator",
        "Pass an executable and validated argument vector"
      ],
      "answer": 2,
      "explanation": "Pass an executable and validated argument vector is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "Why check plugin health?",
      "options": [
        "A listed dependency may be missing",
        "To increase context length",
        "To bypass permission checks"
      ],
      "answer": 1,
      "explanation": "To increase context length is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What does a checksum establish against a known value?",
      "options": [
        "That the user approved the action",
        "That every author is trustworthy",
        "Integrity of the checked bytes"
      ],
      "answer": 1,
      "explanation": "That every author is trustworthy is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "Where must permission be enforced?",
      "options": [
        "Only in the UI label",
        "At execution, independently of model output",
        "Only during training"
      ],
      "answer": 1,
      "explanation": "At execution, independently of model output is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    }
  ]
}
---

## In plain words

A language model can suggest a command, but a separate program must actually execute it. A command-line interface (CLI) lets software request an action through a program and its arguments. A plugin packages knowledge about an integration so that an application can expose it consistently. A capability registry is the catalogue that tells an AI system which operations it can request, what inputs they accept and whether they are available now.

## Learn

A CLI program usually has an executable name, positional arguments, named options, an exit status, standard output and standard error. For example, Git can report the status of a local repository. A wrapper can expose that operation as a read-only tool with an explicit working directory, a timeout and a structured response. The wrapper should pass an argument vector directly to the process instead of constructing a shell string from model output. Even without a shell, arguments may have side effects, so validate allowed options and paths. Exit status zero usually indicates success, but inspect the actual result as well.

A plugin is an extension mechanism, not necessarily a running service. It might include a manifest describing a tool, its installation requirements, version, source, argument schema and integration code. A plugin may wrap a CLI, supply an adapter for a remote service or offer a workflow. Discovery does not prove that a program is installed, trusted, compatible or authorised. A catalogue of thousands of entries therefore does not mean thousands of executable tools are ready. Track the difference between listed, installed, healthy and permitted.

A capability registry assigns each operation a stable identifier such as `files.list`, along with a human-readable description, input schema, result schema, tags, version and permission requirements. Search by name or intent, inspect a candidate before use and expose only a small, relevant set of tools to the model. This limits context consumption and helps the model distinguish similar operations. The registry is not an authority by itself: the executor must enforce access when the action runs.

## Worked example

Imagine a local assistant tasked with inspecting a sample project. Its registry lists `project.status` and `project.publish`. The first accepts an approved workspace identifier and reports the local state. The second changes an external service. A read-only session should see only the first. The adapter maps the identifier to a configured directory and calls the Git executable with fixed arguments. It returns a result containing status, duration and a bounded text summary. If Git is absent, it returns an unavailable error instead of claiming the project is clean.

## Going deeper: discovery and execution

A robust registry separates metadata from the execution implementation. Multiple versions can coexist, but callers should pin compatible contracts. Validate input and output using a documented schema; reject unknown fields when they are not supported. Record the source and checksum of any downloaded package, and inspect its installation hooks before trusting it. A checksum verifies integrity against a known value, not that the publisher is safe.

Design a tool lifecycle: register, discover, inspect, authorise, execute, report and revoke. A health check can detect missing dependencies without running a destructive operation. An audit record should identify the caller and target, but redact credentials and avoid storing private output unnecessarily. Limit execution time, resource usage and output size. A denied tool should remain denied even if the model asks for it using a synonym or an indirect command.

## Practice

1. On paper, design a manifest for a fictional read-only calendar lookup.
2. Give it a name, description, required inputs, output shape, timeout and permission scope.
3. Mark what happens when its dependency is absent, the arguments are invalid or access is revoked.
4. Compare the manifest with one for changing an appointment; explain the approval boundary.

## Common mistake

Confusing discoverable plugins with installed programs or treating a registry entry as permission to execute.

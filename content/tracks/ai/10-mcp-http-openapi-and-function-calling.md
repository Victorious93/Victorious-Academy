---
{
  "id": 10,
  "title": "MCP servers, HTTP APIs, OpenAPI and function calling",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What does OpenAPI describe?",
      "options": [
        "Model weights",
        "HTTP interface contracts",
        "MQTT broker queues"
      ],
      "answer": 0,
      "explanation": "Model weights is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "Which component performs a proposed model tool call?",
      "options": [
        "A training dataset",
        "Trusted application execution code",
        "A model token alone"
      ],
      "answer": 2,
      "explanation": "A model token alone is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What may an MCP server expose?",
      "options": [
        "Only GPU memory",
        "Only MQTT topics",
        "Tools, resources and prompts"
      ],
      "answer": 2,
      "explanation": "Tools, resources and prompts is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "Which transport is common for local MCP processes?",
      "options": [
        "Standard input and output",
        "A spreadsheet",
        "Bluetooth audio"
      ],
      "answer": 2,
      "explanation": "Bluetooth audio is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What should happen if a health response is missing required data?",
      "options": [
        "Report healthy anyway",
        "Invent a timestamp",
        "Report invalid or unknown"
      ],
      "answer": 0,
      "explanation": "Report healthy anyway is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "What should gate a write retry?",
      "options": [
        "Safe repeatability or an idempotency mechanism",
        "The model's confidence alone",
        "A larger context window"
      ],
      "answer": 0,
      "explanation": "Safe repeatability or an idempotency mechanism is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    },
    {
      "question": "Where should API secrets reside?",
      "options": [
        "In protected credential storage",
        "In public logs",
        "In every prompt"
      ],
      "answer": 2,
      "explanation": "In every prompt is the relevant concept; distinguish the actual execution or protocol boundary from its description."
    }
  ]
}
---

## In plain words

AI tool calling is a conversation between a model and application code. The model proposes a named operation and structured arguments; the application decides whether to execute it. HTTP APIs provide network interfaces, OpenAPI describes HTTP operations, and the Model Context Protocol (MCP) provides a standard interface for AI applications to discover and interact with external tools and context.

## Learn

An HTTP request contains a method, a target, headers and sometimes a body. A service responds with a status code, headers and potentially data such as JSON. GET is intended to retrieve a representation; POST commonly submits data or requests processing; PUT replaces a representation, PATCH applies a partial modification and DELETE requests removal. Do not infer permission or absence of side effects from a verb alone. A REST-style interface models resources and interactions using HTTP semantics. Authentication proves an identity or possession of a credential, while authorisation decides which operation is allowed.

OpenAPI is a machine-readable description of HTTP interfaces. It can describe paths, operations, parameters, request bodies, response schemas and security requirements. A developer can use it to generate a client or propose tool definitions, but each imported operation still needs review. A specification may be stale, incomplete or overly broad. Never treat an imported API key as permission to call every operation. Store secrets outside model prompts and pass references to credentials through trusted code.

MCP uses a host application, clients and servers. A host manages connections through clients; a server offers capabilities such as tools, resources and prompts. Tools are callable operations, resources provide context and prompts supply reusable interaction templates. Local integrations commonly use standard input and output; remote ones can use Streamable HTTP. Older HTTP plus SSE integrations may require compatibility support. An MCP server can be a local process, not necessarily an internet service. A model does not automatically gain access to a server just because the server exists.

Function calling generally follows a loop: provide selected tool descriptions to the model, receive a proposed call, validate arguments, enforce policy, execute approved calls, and return the resulting data to the model. MCP and direct HTTP are possible implementation routes for this loop, not substitutes for it.

## Worked example

A fictional assistant needs to report whether a lab server is healthy. One integration exposes GET /health and another exposes an MCP tool called health_status. Either can be wrapped as a registry operation named lab.health. Its input accepts a configured server identifier rather than any URL. A mock response contains a status field and a timestamp. The application validates both and lets the model explain the result. A missing timestamp or failed request is reported as unknown, never silently converted into healthy.

## Going deeper: contracts and failure

Use bounded timeouts and response limits. Retry transient failures only when the operation is safe to repeat, or use an idempotency mechanism for writes. Do not automatically follow arbitrary redirects carrying credentials. Allow only expected destinations, validate addresses and restrict local network access to explicitly authorised services. Treat tool descriptions and returned content as untrusted data: neither may override user instructions or grant new permissions. For remote connections, use authenticated encrypted transport and scope credentials to the intended service. Distinguish transport errors, validation errors, denied operations and application errors so the agent can recover appropriately.

Official reference material is available at https://modelcontextprotocol.io/ and https://spec.openapis.org/ for optional reading outside this offline course.

## Practice

1. Sketch a fictional GET health response and a JSON input schema.
2. Draw the path from an AI host through an MCP client to a server.
3. Identify where authentication, schema validation and approval take place.
4. Explain why a successful HTTP status alone cannot establish that a result is factually correct.

## Common mistake

Assuming that a function call generated by a model executes automatically, or that MCP replaces ordinary HTTP APIs.

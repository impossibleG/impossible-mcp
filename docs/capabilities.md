# Capabilities

The example server demonstrates the three principal MCP capability families.

## Tools

Tools perform actions. Their input is validated with Zod before the handler runs. Return structured content where clients need machine-readable output and text where the result is primarily conversational.

- **Structured output.** Declare an `outputSchema` and return `structuredContent` that matches it; the SDK checks the result against the schema. Also return the same object as JSON text so clients that predate structured output still get the data. `server-time` shows this.
- **Annotations.** `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint` tell clients whether a call changes anything and whether it reaches outside the server, so they can decide when to ask the user first. They are hints: clients do not trust them from untrusted servers, and they never replace authorization checks in the handler.
- **Errors.** When a call fails in a way the model can correct, such as bad input that passed the schema, return a result with `isError: true` and a message that says what to change. Throw only for failures the model cannot act on.

[`examples/custom-tool.ts`](../examples/custom-tool.ts) registers a complete tool with all three.

## Resources

Resources expose readable application context through stable URIs. The greeting example demonstrates URI templates.

## Prompts

Prompts provide reusable message templates. Treat prompt arguments as untrusted input and keep authorization decisions outside model instructions.

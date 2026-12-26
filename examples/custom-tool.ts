import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

export const inputSchema = z.object({
  left: z.number().describe("First addend"),
  right: z.number().describe("Second addend"),
});

export const outputSchema = z.object({ sum: z.number() });

/**
 * A complete tool registration: validated input, typed structured output, behavior hints,
 * and an error result the model can act on. Call it from `buildServer` in `src/server.ts`.
 */
export function registerAddTool(server: McpServer): void {
  server.registerTool(
    "add",
    {
      title: "Add two numbers",
      description: "Add two finite numbers and return their sum.",
      inputSchema,
      outputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ left, right }) => {
      const sum = left + right;
      if (!Number.isFinite(sum)) {
        // A result with `isError` reaches the model, which can retry with other input.
        // Throw only for failures the model cannot fix.
        return {
          isError: true,
          content: [
            { type: "text", text: "The sum is too large to represent; use smaller numbers." },
          ],
        };
      }
      return {
        structuredContent: { sum },
        content: [{ type: "text", text: JSON.stringify({ sum }) }],
      };
    },
  );
}

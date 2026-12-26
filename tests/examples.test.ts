import { Client } from "@modelcontextprotocol/client";
import { InMemoryTransport, McpServer } from "@modelcontextprotocol/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { registerAddTool } from "../examples/custom-tool.js";

describe("custom tool example", () => {
  let server: McpServer;
  let client: Client;

  beforeEach(async () => {
    server = new McpServer({ name: "example", version: "1.0.0" });
    registerAddTool(server);
    client = new Client({ name: "example-test", version: "1.0.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);
    await client.connect(clientTransport);
  });

  afterEach(async () => {
    await client.close();
    await server.close();
  });

  it("returns a structured sum", async () => {
    const result = await client.callTool({ name: "add", arguments: { left: 2, right: 40 } });
    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toEqual({ sum: 42 });
  });

  it("reports an unrepresentable sum as a tool error", async () => {
    const result = await client.callTool({ name: "add", arguments: { left: 1e308, right: 1e308 } });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toBeUndefined();
    expect(JSON.stringify(result.content)).toContain("too large");
  });
});

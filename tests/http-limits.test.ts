import { afterEach, describe, expect, it } from "vitest";
import pino from "pino";
import { startHttp, type HttpRuntime } from "../src/http.js";
import { loadConfig } from "../src/config.js";

describe("HTTP request limits", () => {
  let runtime: HttpRuntime | undefined;
  afterEach(async () => runtime?.close());

  it("refuses request bodies over the SDK's 4 MiB limit and keeps serving", async () => {
    const config = loadConfig({
      MCP_TRANSPORT: "http",
      MCP_PORT: "33438",
      MCP_LOG_LEVEL: "silent",
    });
    runtime = await startHttp(config, pino({ level: "silent" }));
    const text = "x".repeat(5 * 1024 * 1024);
    const oversized = await fetch("http://127.0.0.1:33438/mcp", {
      method: "POST",
      headers: {
        accept: "application/json, text/event-stream",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: "echo", arguments: { text } },
      }),
    });
    expect(oversized.status).toBe(413);
    const health = await fetch("http://127.0.0.1:33438/healthz");
    expect(health.status).toBe(200);
  });
});

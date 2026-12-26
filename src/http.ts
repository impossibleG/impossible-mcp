import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import {
  bearerAuthChallengeResponse,
  createMcpHandler,
  validateHostHeader,
  validateOriginHeader,
  verifyBearerToken,
  type OAuthTokenVerifier,
} from "@modelcontextprotocol/server";
import { toNodeHandler, type NodeIncomingMessageLike } from "@modelcontextprotocol/node";
import type { Logger } from "pino";
import { staticTokenVerifier } from "./auth.js";
import type { AppConfig } from "./config.js";
import { buildServer } from "./server.js";

export type HttpRuntime = { server: Server; close: () => Promise<void> };

export type HttpOptions = {
  /**
   * Verifies Bearer tokens on the MCP endpoint. Defaults to a shared-secret check when
   * `MCP_AUTH_TOKEN` is set; pass your own to validate OAuth access tokens instead.
   */
  tokenVerifier?: OAuthTokenVerifier;
};

const loopbackHosts = new Set(["127.0.0.1", "::1", "localhost"]);

export async function startHttp(
  config: AppConfig,
  logger: Logger,
  options: HttpOptions = {},
): Promise<HttpRuntime> {
  const tokenVerifier =
    options.tokenVerifier ?? (config.authToken ? staticTokenVerifier(config.authToken) : undefined);
  const mcpHandler = createMcpHandler(() => buildServer({ logger }), {
    responseMode: config.httpJsonResponse ? "json" : "sse",
  });
  const nodeHandler = toNodeHandler(mcpHandler);

  const server = createServer((request, response) => {
    handleRequest(request, response).catch((error: unknown) => {
      logger.error({ error }, "HTTP request failed");
      if (response.headersSent) {
        response.end();
        return;
      }
      response.writeHead(500, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: "internal_error" }));
    });
  });

  async function handleRequest(request: IncomingMessage, response: ServerResponse): Promise<void> {
    // Only the path is used for routing, so the client-supplied Host header stays out of URL parsing.
    let url: URL;
    try {
      url = new URL(request.url ?? "/", "http://localhost");
    } catch {
      response.writeHead(400, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: "invalid_request_target" }));
      return;
    }
    if (request.method === "GET" && url.pathname === "/healthz") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ status: "ok" }));
      return;
    }
    if (request.method === "GET" && url.pathname === "/readyz") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ status: "ready" }));
      return;
    }
    if (url.pathname !== config.path) {
      response.writeHead(404, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: "not_found" }));
      return;
    }
    if (!request.method) {
      response.writeHead(400, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: "missing_method" }));
      return;
    }
    // DNS rebinding protection: a browser can reach a loopback server through an attacker's
    // domain, so only listed Host names and browser Origins may use the MCP endpoint.
    const host = validateHostHeader(request.headers.host, config.allowedHosts);
    const origin = validateOriginHeader(request.headers.origin, config.allowedOrigins);
    const rejection = !host.ok ? host.message : !origin.ok ? origin.message : undefined;
    if (rejection) {
      logger.warn({ host: request.headers.host, origin: request.headers.origin }, rejection);
      response.writeHead(403, { "content-type": "application/json" });
      response.end(
        JSON.stringify({ jsonrpc: "2.0", error: { code: -32000, message: rejection }, id: null }),
      );
      return;
    }
    const nodeRequest = request as unknown as NodeIncomingMessageLike;
    if (tokenVerifier) {
      try {
        // The SDK forwards `auth` to the server factory and to handlers as `ctx.http.authInfo`.
        nodeRequest.auth = await verifyBearerToken(request.headers.authorization, {
          verifier: tokenVerifier,
        });
      } catch (error) {
        const challenge = bearerAuthChallengeResponse(error);
        if (challenge.status >= 500) logger.error({ error }, "token verification failed");
        response.writeHead(challenge.status, Object.fromEntries(challenge.headers));
        response.end(await challenge.text());
        return;
      }
    }
    await nodeHandler(nodeRequest, response);
  }

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(config.port, config.host, () => {
      resolve();
    });
  });
  // Log the socket's own address: it shows the port actually bound, including for port 0.
  const { address, port } = server.address() as AddressInfo;
  logger.info({ address, port }, "MCP HTTP server listening");
  if (tokenVerifier) {
    logger.info("MCP endpoint requires Bearer authentication");
  } else if (!loopbackHosts.has(config.host)) {
    logger.warn(
      "MCP endpoint accepts unauthenticated requests on a non-loopback address; set MCP_AUTH_TOKEN",
    );
  }

  return {
    server,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      }),
  };
}

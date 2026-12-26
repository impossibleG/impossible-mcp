# Configuration

| Variable                 | Default                     | Description                                       |
| ------------------------ | --------------------------- | ------------------------------------------------- |
| `MCP_TRANSPORT`          | `stdio`                     | `stdio` or `http`                                 |
| `MCP_HOST`               | `127.0.0.1`                 | HTTP bind address                                 |
| `MCP_PORT`               | `3333`                      | HTTP port                                         |
| `MCP_PATH`               | `/mcp`                      | Streamable HTTP endpoint                          |
| `MCP_LOG_LEVEL`          | `info`                      | Pino log level                                    |
| `MCP_HTTP_JSON_RESPONSE` | `false`                     | Return terminal JSON instead of SSE               |
| `MCP_ALLOWED_HOSTS`      | `localhost,127.0.0.1,[::1]` | Comma-separated `Host` names the endpoint accepts |
| `MCP_ALLOWED_ORIGINS`    | `localhost,127.0.0.1,[::1]` | Comma-separated browser `Origin` hostnames        |
| `MCP_AUTH_TOKEN`         | unset                       | Bearer token the MCP endpoint requires            |

Command-line values override environment values for transport, host, and port.

The MCP endpoint answers `403` when the `Host` header or a browser's `Origin` header names a hostname outside these lists. This blocks DNS rebinding attacks against servers on a developer's machine. Entries are hostnames without scheme or port; write IPv6 addresses in brackets. Requests without an `Origin` header, which is how non-browser MCP clients connect, are not affected by the origin list. When the server is reached through a public name, add that name to `MCP_ALLOWED_HOSTS`, and to `MCP_ALLOWED_ORIGINS` if browsers call it. Health and readiness routes are not restricted.

## Authentication

When `MCP_AUTH_TOKEN` is set, every request to the MCP endpoint must carry `Authorization: Bearer <token>`. Requests without it, or with another token, get `401` and a `WWW-Authenticate: Bearer` challenge. Health and readiness routes stay open. The token must be at least 32 characters; generate one with `openssl rand -hex 32` and keep it out of committed files.

A shared token suits one trusted client or a private deployment. For per-client identities or scopes, pass your own OAuth token verifier to `startHttp(config, logger, { tokenVerifier })`. The verified token reaches the server factory and tool handlers as `ctx.http.authInfo`.

The server logs a warning at startup when it listens on a non-loopback address without authentication.

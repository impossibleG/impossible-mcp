# Deployment

The included container runs the HTTP transport as an unprivileged user. It exposes port 3333 and reports health through `/healthz`.

Public deployments need an authentication and authorization policy suited to their tools. Set `MCP_AUTH_TOKEN` or plug in an OAuth token verifier (see [Configuration](configuration.md#authentication)). Put TLS at the edge, set `MCP_ALLOWED_HOSTS` and `MCP_ALLOWED_ORIGINS` to the names clients use (see [Configuration](configuration.md)), rate-limit expensive handlers, and keep the default loopback binding during local development.

Build and run:

```bash
export MCP_AUTH_TOKEN="$(openssl rand -hex 32)"
docker compose up --build
```

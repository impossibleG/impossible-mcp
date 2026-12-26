# Client examples

Local hosts should launch `dist/cli.js` over stdio. Remote clients connect to the configured Streamable HTTP endpoint.

The files under `examples/` demonstrate both paths. Replace absolute paths, ports, and server names for your environment. Keep credentials outside committed configuration.

When the server sets `MCP_AUTH_TOKEN`, HTTP clients send it as `Authorization: Bearer <token>`. `examples/http-client.mjs` reads the token from the same variable.

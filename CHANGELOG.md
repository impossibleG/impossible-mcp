# Changelog

This project follows Semantic Versioning. Release notes describe protocol support, operational changes, and any migration work required by template users.

## Unreleased

- Initial TypeScript MCP server template.
- HTTP: a request with a malformed `Host` header or request target no longer crashes the process.
- HTTP: the MCP endpoint validates `Host` and `Origin` headers against `MCP_ALLOWED_HOSTS` and `MCP_ALLOWED_ORIGINS` (localhost by default) to block DNS rebinding.
- Build: `npm run verify` (and therefore CI) runs the privacy check, which now also catches unescaped Windows profile paths.
- Examples: `server-time` returns structured content with an output schema, the example tools declare read-only annotations, and `examples/custom-tool.ts` registers a complete tool with structured output and an `isError` result. `server-time`'s text content is now the JSON of its structured result rather than the bare ISO time.

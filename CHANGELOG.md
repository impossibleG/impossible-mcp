# Changelog

This project follows Semantic Versioning. Release notes describe protocol support, operational changes, and any migration work required by template users.

## Unreleased

- Initial TypeScript MCP server template.
- HTTP: a request with a malformed `Host` header or request target no longer crashes the process.
- HTTP: the MCP endpoint validates `Host` and `Origin` headers against `MCP_ALLOWED_HOSTS` and `MCP_ALLOWED_ORIGINS` (localhost by default) to block DNS rebinding.
- Build: `npm run verify` (and therefore CI) runs the privacy check, which now also catches unescaped Windows profile paths.
- HTTP: optional Bearer authentication. Set `MCP_AUTH_TOKEN` to require `Authorization: Bearer <token>` on the MCP endpoint, or pass a custom `tokenVerifier` to `startHttp`. The verified token reaches handlers as `ctx.http.authInfo`. The server warns at startup when it listens beyond loopback without authentication.

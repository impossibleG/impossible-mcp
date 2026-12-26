# Changelog

This project follows Semantic Versioning. Release notes describe protocol support, operational changes, and any migration work required by template users.

## Unreleased

- Initial TypeScript MCP server template.
- HTTP: a request with a malformed `Host` header or request target no longer crashes the process.
- HTTP: the MCP endpoint validates `Host` and `Origin` headers against `MCP_ALLOWED_HOSTS` and `MCP_ALLOWED_ORIGINS` (localhost by default) to block DNS rebinding.
- Build: `npm run verify` (and therefore CI) runs the privacy check, which now also catches unescaped Windows profile paths.
- Dependencies: the MCP SDK moves to `@modelcontextprotocol/server` 2.6.0, `@modelcontextprotocol/node` 2.1.3 and `@modelcontextprotocol/client` 2.6.0 together. The HTTP endpoint now answers `413` to request bodies over 4 MiB instead of buffering them whole.
- Dependencies: `zod` 4.6.7, `eslint` 10.17.0 and `typescript-eslint` 8.77.0, with lockfile updates for `hono`, `@hono/node-server`, `cross-spawn`, `vite` and `semver`. `npm audit` reports no known vulnerabilities.

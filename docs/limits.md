# Default limits

The template limits configuration values and example tool inputs, while leaving deployment-specific concurrency and payload policies to the application. Add explicit limits before introducing file uploads, model inference, database scans, or unbounded remote requests.

The Streamable HTTP endpoint refuses request bodies larger than 4 MiB with `413 Payload Too Large`, before parsing them. This is the MCP SDK's default. To accept larger messages, pass a higher `maxRequestBodySize` to both `createMcpHandler` and `toNodeHandler` in `src/http.ts`; the Node adapter's limit applies first.

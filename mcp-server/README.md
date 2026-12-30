# Create AI MCP Server

Independent [Model Context Protocol](https://modelcontextprotocol.io) server
(stdio) exposing all six Create AI generators as tools. It delegates to the
existing REST backend — no AI keys or database credentials live here.

## Tools

| Tool | Backend endpoint | Key inputs |
| --- | --- | --- |
| `generate_image` | `POST /api/v1/images/generate` | `originalPrompt` |
| `generate_post` | `POST /api/v1/posts/generate` | `topic`, `platform`, `tone`, … |
| `generate_caption` | `POST /api/v1/captions/generate` | `description`, optional `image` |
| `generate_hashtags` | `POST /api/v1/hashtags/generate` | `content`, `count` |
| `generate_post_ideas` | `POST /api/v1/ideas/generate` | `topic`, `format`, `count` |
| `rewrite_post` | `POST /api/v1/rewriter/generate` | `original`, `tone`, `style` |

## File layout

Every tool has its **own separate file** — future tools follow the same pattern:

```
server.js                        entrypoint only (create server, connect stdio)
src/
  config.js                      env vars (BACKEND_URL, SERVICE_API_TOKEN)
  backend-client.js              HTTP client + session / service-token auth
  shared-schemas.js              shared enum values for tool inputs
  tools/
    register-tool.js             shared registration helper (call + errors)
    generate-image.tool.js       tool: generate_image
    generate-post.tool.js        tool: generate_post
    generate-caption.tool.js     tool: generate_caption
    generate-hashtags.tool.js    tool: generate_hashtags
    generate-post-ideas.tool.js  tool: generate_post_ideas
    rewrite-post.tool.js         tool: rewrite_post
    index.js                     registry — wires every tool file into the server
```

**Adding a future tool:** create `src/tools/<name>.tool.js` exporting a
`register<Name>Tool(server)` function (copy any existing tool file as the
template), then import + call it in `src/tools/index.js`. Nothing else changes.

## Setup

```powershell
# 1. Start the backend (terminal 1)
cd ..\backend
npm start

# 2. Install + configure this server (terminal 2)
cd ..\mcp-server
npm install
copy .env.example .env   # adjust BACKEND_URL / SERVICE_API_TOKEN
npm start
```

Authentication: if `SERVICE_API_TOKEN` is set in both `backend/.env` and
this server's `.env`, requests use it (`X-Service-Token`). Otherwise the
server establishes a guest session via `POST /api/v1/auth/session/visit`,
the same flow the web frontend uses. Stdio MCP servers are local-trust by
nature — only run this where you trust the MCP client.

## Test with MCP Inspector

```powershell
npm run inspect
# opens http://localhost:6274 — Connect, then Tools → List Tools / Run Tool
```

CLI equivalent (lists tools without the web UI):

```powershell
npx @modelcontextprotocol/inspector --cli node server.js --method tools/list
```

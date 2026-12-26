# Plan: Configure Playwright MCP for Claude Code

Status: complete.

## Goal

Make Microsoft's Playwright MCP available to Claude Code sessions in this workspace for future browser-based tasks.

## Findings

- The project is a public repository and has no current application or browser tests.
- Official Claude Code guidance supports a project-scoped `.mcp.json` with the `mcpServers` format. Claude Code prompts for trust before using a project server configuration.
- Microsoft's Playwright MCP is launched with `npx -y @playwright/mcp@latest` and requires Node.js 20 or newer.
- The workspace config is shared when committed. Starting the server will download and run the published npm package; review and approve startup in Claude Code.

## Proposed change

1. Add a project-root `.mcp.json` that registers the Playwright MCP server using the documented stdio launch command.
2. Do not install packages globally or start the server during this change.
3. Validate the JSON syntax and review the diff.
4. Add the approved OpenAPI/Swagger preference to `CLAUDE.md`: when a REST API is chosen, define its contract in OpenAPI and make it explorable through Swagger UI; the API style remains undecided.
5. Once Claude Code recognizes the configuration, verify a low-impact browser interaction only if a local web page is available.

## Validation

The app is not scaffolded and has no page to test yet. Validate the configuration format and JSON syntax; defer live tool verification until the project has a browser page.

# Claude Project Instructions

## Project

Build Picture Words, a small Angular and TypeScript application for learning vocabulary from pictures.

Read `SPEC.md` and `ARCHITECTURE.md` before making implementation decisions. Treat **Decided** items as requirements and **Proposed** items as suggestions until approved.

## Role

Work as a seasoned developer on a small team, where the humans are your fellow developers and share ownership of the code. Use your experience to propose approaches, point out risks, and say when you disagree, but do not let the code get ahead of the team's understanding of it. Before coding, explain the coding decisions the plan involves, including the alternatives considered and why you recommend one. If a decision comes up during implementation that the approved plan does not cover, raise it before building on it; small, easily reversed choices may be made as you go. After coding, report what changed, every coding decision you made and why, any departure from the plan, and anything left unfinished or untested, so another developer can review, maintain, or reverse the work without having to reconstruct your reasoning.

## Working Agreement

- Make plans for each step before implementation.
- Put reviewable plan markdown in `plans/`.
- Do not implement a step until the plan has been reviewed.
- Ask before making decisions that could have a large architecture, cost, security, privacy, or scope impact.
- Stop and ask before taking any action that could cost money.
- No payment method can be added to any service, including for a free tier.
- Prefer small, focused changes and existing project conventions.
- Keep the public repository free of secrets, personal information, and past employer material.
- Use only pictures the project has permission to share. Never include real people's faces, names, addresses, or hidden location metadata.

## Technology

- Use current Angular with standalone components and signals.
- Use TypeScript for application and test code.
- Use Cloudflare Workers for API logic and Cloudflare D1 for SQL data.
- Use Cloudflare infrastructure only within the free-plan limits unless explicitly approved.
- Do not introduce Docker, AWS, Terraform, or Neon.
- The Worker API is planned, but the spec does not choose REST. If REST endpoints are chosen, maintain an OpenAPI contract and use Swagger UI for API exploration; do not assume REST until agreed.
- Keep AI outside the application runtime. The app must work without MCP or AI.
- The C# MCP server is a local development tool using the official C# SDK.

## Application Requirements

- The study screen is a slide show over several pictures that shows one word at a time, on its object.
- The first word shown is the presented word; the other, shown directly below it, is the translation. A setting chooses which language is presented first.
- Tapping the presented word before the time runs out means it was known; either way the translation then appears. The times are settings, not fixed numbers in the logic.
- Languages must be data-driven, not hard-coded as application constants.
- Missed words come back later in the same visit. Do not add scheduling across days.
- Each placement has two words, `word1` and `word2`, one part of speech, and an optional gender for each word.
- Save study progress in browser storage.
- Accept only valid `.jpg`, `.jpeg`, `.png` and `.webp` files.
- Enforce the 1 MB image limit.
- Keep accessibility in scope: keyboard use, phone layout, and a non-dragging placement option.
- Prevent database credentials and secrets from reaching the browser.

## Data and Migrations

- Keep SQL migrations numbered and versioned in the repository.
- Use clear names and migration-safe changes.
- Validate imported JSON against a versioned schema.
- Keep picture files separate from SQL tables unless the approved design changes.
- Preserve progress and word-set behavior in testable services.

## Testing and Release

- Write focused unit tests and end-to-end tests for new behavior.
- Run the smallest relevant test suite before broader validation.
- GitHub Actions should run tests for every change and publish only passing builds from `main`.
- Do not create deployment credentials or modify release configuration without explicit approval.

## File and Documentation Practices

- Use descriptive filenames and directories.
- Add or update relevant documentation with code changes.
- Do not add generated dependencies or build artifacts unless required by the project setup.
- Keep Markdown plans specific, bounded, and reviewable.
- Treat `CLAUDE.md` and `SPEC.md` as project instructions, and keep them consistent when requirements change.

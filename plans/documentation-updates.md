# Plan: Update project documents before coding

Status: applied. Not committed. The public wording check below is still open, and picture storage research is next.

## Goal

Make `SPEC.md`, `CLAUDE.md` and `ARCHITECTURE.md` consistent and complete enough to start coding with Claude Code. No application code is part of this plan.

## Decisions for you

Mark each one, or edit the proposed answer.

| # | Question | Proposed answer | Your call |
|---|---|---|---|
| D1 | One source word and one translation per placement, or several? | One. Merge `words` into `placements`. | Decided: one. Applied. |
| D2 | What does "same session" mean? | A missed word comes back later in the same visit, after the other due words. | Decided: a session is one visit to the website. Applied. |
| D3 | Is "1 day" 24 hours or the next calendar day? | Next calendar day, in the browser's local time. | Accepted. Applied. |
| D4 | What happens after a word passes the 14-day review? | It stays in rotation every 14 days. | Accepted. Applied. |

## Changes to `SPEC.md`

1. **Picture rules:** move the 1 MB limit, the file content check and hidden metadata removal from Proposed to Decided. Keeping pictures as files stays Proposed until storage is chosen.
2. **Cost:** add that no payment method can be added to any service, including for a free tier.
3. **Picture storage (Q4):** remove R2 as an option, because it needs a payment method (to be confirmed in the storage research). Q4 stays Open.
4. **Scheduling:** record the answers to D3 and D4 (D2 is applied). "Knew it" moves a word up one step. "Not yet" returns it to the start.
5. **Word IDs:** require a permanent ID on every word, starting with the first hand-written file, so saved progress survives the move to the API.
6. **Data design:** D1 is applied.
7. **Authentication:** move it out of "Can wait". It must be decided before any API endpoint that writes data is deployed.
8. **Hosting:** propose Workers with static assets instead of Pages, so the app and API deploy together.
9. **Build order:**
   - Merge steps 1 and 2, so tests are written with the study screen.
   - Add "find or take a picture we can share, and record its source in the README" to step 1.
   - Make the database and API step read-only.
   - Add an authentication step before the builder.
   - Replace "Check the Claude plan supports it first" with a check that the MCP server connects in Claude Code.

## Changes to `CLAUDE.md`

1. Add the no-payment-method rule.
2. Add the D1 rule: one source word and one translation per placement.

## Changes to `ARCHITECTURE.md`

1. Apply the answers to D3 and D4, and the picture storage choice once it is made.

## Repository cleanup

1. Extend `.gitignore` (it already ignores `inbound/`) to cover `node_modules/`, `dist/`, `.angular/`, `.wrangler/`, `.dev.vars`, `.env*`, `.playwright-mcp/`, `bin/` and `obj/`.
2. In `.mcp.json`, replace `@latest` with a specific Playwright MCP version, looked up when this is applied.
3. Commit the documents, only when you ask.

## Check before publishing

The repository is public. Confirm you are happy for employers to read "Job applications come first" and the notes that name you. If not, I will reword them in `SPEC.md`. Text already committed stays in git history.

## Next, as a separate task

Research free picture storage that needs no payment method. The result will be a short comparison in `plans/` for you to choose from. It needs to cover:

- Whether the builder can add a picture from the browser.
- Free limits and what happens when they are reached.
- Whether pictures can be kept private or are publicly readable.

Candidates to start with: files in the repository, pictures stored inside D1, and Cloudflare Workers KV. None of these has been checked yet.

## Validation

Documentation only. Re-read `SPEC.md`, `CLAUDE.md` and `ARCHITECTURE.md` together for contradictions, check the JSON in `.mcp.json`, and review the Git diff.

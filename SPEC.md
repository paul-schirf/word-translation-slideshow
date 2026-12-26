# Picture Words: project spec

Status: planning. Nothing is built yet.
Labels: **Decided** = Paul chose it. **Proposed** = suggested, not yet agreed. **Open** = needs an answer.

## Purpose

A small app for learning words from pictures, built to show employers current Angular and TypeScript, automated tests, automatic build and release, cloud hosting, SQL, and real use of AI, including an MCP server.

It is a personal project built with AI help. The code, words and design must be original. Job applications come first.

## What it does (Decided)

**Study screen**
- Shows a picture with about five words placed on the objects.
- Tap a word to see its meaning, then mark "Knew it" or "Not yet".
- Missed words come back sooner. Known words come back later.
- Counts how often each word was seen, shows a progress bar, and remembers progress.

**Builder screen**
- Add a picture, click an object, type the word and its translation, and drag it into place.
- Save the set. Load a word file and fix it.

**Not in version 1:** sound, speaking, a phone app.

## Decisions

| Topic | Decision |
|---|---|
| App | TypeScript and current Angular, with standalone components and signals |
| Pictures | **JPG and WebP files only** |
| Word data | Each word, its language and its translation belong to a location on a picture. Each placement has one source word and one translation |
| Database | **Cloudflare D1** |
| Builder access | Paul-only authentication in version 1, with a design that can support later user accounts |
| Initial languages | German picture labels and English translations; language choices must be data-driven |
| Review timing | Same session, then 1, 3, 7 and 14 days. A session is one visit to the website |
| App hosting | Cloudflare Pages or Workers, free plan, separate from existing sites, which must not be changed |
| Tests and release | GitHub Actions runs the tests after every change and publishes when they pass |
| AI helper | MCP server in C#, using the official C# SDK, running on Paul's computer |
| AI in the app | None. The app must work fully without it |
| Cost | Nothing extra. No payment method can be added to any service, including for a free tier. Stop and ask before any step that could cost money |
| Repository | Public. No secrets, personal information or past employer material |
| Left out | Docker, AWS, Terraform |

### Changes to the original brief

- Word sets are stored in an online database, not only in files.
- "It must not need a server" no longer holds. A browser app cannot safely hold a database password, so a Cloudflare Worker will provide the API and access D1 through a secure platform binding.

## Pictures

Decided:
- Accept `.jpg`, `.jpeg` and `.webp` only.
- Use only pictures we made or have the right to share. No real people's faces, and no names or addresses. Record each source in the README.
- Check the file's contents, not just its extension.
- Remove hidden photo data, such as GPS location, before saving.
- The maximum size is 1 MB.

Proposed:
- Keep pictures as files and store only their names in the database.

## Review scheduling (Decided)

- "Knew it" moves a word up one step. "Not yet" returns it to the start.
- A missed word comes back later in the same visit, after the other due words.
- "1 day" means the next calendar day, in the browser's local time. The longer intervals count calendar days the same way.
- A word that passes the 14-day review stays in rotation every 14 days.
- Every word has a permanent ID, starting with the first hand-written word file, so saved progress survives the move to the API.

## Data design (Proposed)

- `languages`: id, code, name
- `word_sets`: id, title, picture id, source language id, translation language id
- `pictures`: id, file name or object key, title, source, width, height
- `placements`: id, word set id, x and y as percentages of the picture, source text, translation text

Table changes are kept as numbered SQL migration files in the repository. The final picture storage key depends on Q4.

## Other proposals

- **API:** a small Cloudflare Worker reads and writes Cloudflare D1. D1 credentials are not stored in or sent to the browser.
- **Scheduling:** five boxes. "Knew it" moves a word up one and it waits longer. "Not yet" returns it to box 1. The logic lives in its own service, and the current time is passed in so it can be tested.
- **Progress:** saved in the browser, with a reset button.
- **Word file:** JSON with a version number, used by the AI helper and for backups, and checked when loaded.
- **Hosting:** Cloudflare Workers with static assets instead of Pages, so the app and API deploy together.
- **Accessibility:** works by keyboard and on a phone screen, with a way to position words without dragging.
- **Cloudflare token:** limited to this app's Worker. Publish only from the main branch.
- **MCP helper:** Claude drafts the words. The server gives it tools to open a picture from one allowed folder, and to check and save a word file. It has no database access.

## Build order (Proposed update)

1. Angular project and study screen with automated tests, using one hand-written word file. Find or take a picture we can share, and record its source in the README. Use git from the start.
2. GitHub, with Actions running the tests.
3. Automatic publishing to Cloudflare. First version ready to show employers.
4. Cloudflare D1 database and a read-only API. Switch the study screen from the file to the API.
5. Authentication for the builder.
6. Builder screen.
7. C# MCP helper. Check that the MCP server connects in Claude Code.

## Open questions

Needed before the database and builder:
- **Q4.** Where do the pictures live? Cloudflare R2 is ruled out because it needs a payment method (to be confirmed in the storage research). The repository is one option; others are to be researched.

Needed before any API endpoint that writes data is deployed:
- Authentication details such as the provider and session mechanism.

Needed before the study screen:
None.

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
| Pictures | **JPG files only** |
| Word data | Each word, its language and its translation belong to a location on a picture |
| Database | **Cloudflare D1** |
| Builder access | Paul-only authentication in version 1, with a design that can support later user accounts |
| Initial languages | German picture labels and English translations; language choices must be data-driven |
| Review timing | Same session, then 1, 3, 7 and 14 days |
| App hosting | Cloudflare Pages or Workers, free plan, separate from existing sites, which must not be changed |
| Tests and release | GitHub Actions runs the tests after every change and publishes when they pass |
| AI helper | MCP server in C#, using the official C# SDK, running on Paul's computer |
| AI in the app | None. The app must work fully without it |
| Cost | Nothing extra. Stop and ask before any step that could cost money |
| Repository | Public. No secrets, personal information or past employer material |
| Left out | Docker, AWS, Terraform |

### Changes to the original brief

- Word sets are stored in an online database, not only in files.
- "It must not need a server" no longer holds. A browser app cannot safely hold a database password, so a Cloudflare Worker will provide the API and access D1 through a secure platform binding.

## Pictures

Decided:
- Accept `.jpg` and `.jpeg` only.
- Use only pictures we made or have the right to share. No faces, names or addresses. Record each source in the README.

Proposed:
- Check the file's contents, not just its extension.
- Remove hidden photo data, such as GPS location, before saving.
- Set a maximum size of 1 MB.
- Keep pictures as files and store only their names in the database.

## Data design (Proposed)

- `languages`: id, code, name
- `word_sets`: id, title, picture id, source language id, translation language id
- `pictures`: id, file name or object key, title, source, width, height
- `placements`: id, word set id, x and y as percentages of the picture
- `words`: id, placement id, source text, translation text

Table changes are kept as numbered SQL migration files in the repository. The final picture storage key depends on Q4.

## Other proposals

- **API:** a small Cloudflare Worker reads and writes Cloudflare D1. D1 credentials are not stored in or sent to the browser.
- **Scheduling:** five boxes. "Knew it" moves a word up one and it waits longer. "Not yet" returns it to box 1. The logic lives in its own service, and the current time is passed in so it can be tested.
- **Progress:** saved in the browser, with a reset button.
- **Word file:** JSON with a version number, used by the AI helper and for backups, and checked when loaded.
- **Accessibility:** works by keyboard and on a phone screen, with a way to position words without dragging.
- **Cloudflare token:** limited to this app's Worker. Publish only from the main branch.
- **MCP helper:** Claude drafts the words. The server gives it tools to open a picture from one allowed folder, and to check and save a word file. It has no database access.

## Build order (Proposed update)

1. Angular project and study screen, using one hand-written word file. Use git from the start.
2. Automated tests.
3. GitHub, with Actions running the tests.
4. Automatic publishing to Cloudflare. First version ready to show employers.
5. Cloudflare D1 database and API. Switch the study screen from the file to the API.
6. Builder screen.
7. C# MCP helper. Check the Claude plan supports it first.

## Open questions

Needed before the database and builder:
- **Q4.** Where do JPGs live? (Options: Cloudflare R2 or the repository)

Needed before the study screen:
None.

Can wait:
- Authentication details such as the provider and session mechanism

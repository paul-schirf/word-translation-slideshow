# Picture Words: project spec

Status: steps 1 (the study screen) and 2 (tests in GitHub Actions) of the build order are built. The rest is planned.
Labels: **Decided** = Paul chose it. **Proposed** = suggested, not yet agreed. **Open** = needs an answer.

## Purpose

A small app for learning words from pictures, built to show employers current Angular and TypeScript, automated tests, automatic build and release, cloud hosting, SQL, and real use of AI, including an MCP server.

It is a personal project built with AI help. The code, words and design must be original. Job applications come first.

## What it does (Decided)

**Study screen**
- Shows a slide show over several pictures, each with about five words placed on the objects. One word is shown at a time.
- The first word shown is the **presented word**. The second, shown directly below it, is the **translation**.
- You recall the translation and tap the presented word before the time runs out (5 seconds to start). Tapping in time counts as known. Either way the translation then appears, and 3 seconds later the next word.
- A status line shows the part of speech and any gender while the translation is showing.
- Before starting a run you choose which language is presented first. The times are settings; there is no control for them yet.
- "Exit" on the start screen shows a goodbye screen, with a way back.
- A run can be restarted, after a confirmation. This returns to the start screen.
- A run can be paused. It also pauses when the tab is hidden, or after a round with no taps.
- Missed words come back later in the same visit.
- Counts how often each word was seen, shows a progress bar, and remembers progress.

**Builder screen**
- Add a picture, click an object, type the word and its translation, and drag it into place.
- Save the set. Load a word file and fix it.

**Not in version 1:** sound, speaking, a phone app.

## Decisions

| Topic | Decision |
|---|---|
| App | TypeScript and current Angular, with standalone components and signals |
| Pictures | **JPG, PNG and WebP files only** |
| Word data | Each location on a picture has two words, `word1` and `word2`, in two languages, one part of speech, and an optional gender for each word |
| Database | **Cloudflare D1** |
| Builder access | Paul-only authentication in version 1, with a design that can support later user accounts |
| Initial languages | English (`word1`) and German (`word2`); either can be presented first. Language choices must be data-driven |
| Review | Missed words return in the same visit. No scheduling across days |
| App hosting | Cloudflare Pages or Workers, free plan, separate from existing sites, which must not be changed |
| Tests and release | GitHub Actions runs the tests after every change and publishes when they pass |
| AI helper | MCP server in C#, using the official C# SDK, running on Paul's computer |
| Word files | Created by an administrative task, never written by hand. Only a developer testing the app needs to see the JSON |
| AI in the app | None. The app must work fully without it |
| Cost | Nothing extra. No payment method can be added to any service, including for a free tier. Stop and ask before any step that could cost money |
| Repository | Public. No secrets, personal information or past employer material |
| Left out | Docker, AWS, Terraform |

### Changes to the original brief

- Word sets are stored in an online database, not only in files.
- "It must not need a server" no longer holds. A browser app cannot safely hold a database password, so a Cloudflare Worker will provide the API and access D1 through a secure platform binding.

## Pictures

Decided:
- Accept `.jpg`, `.jpeg`, `.png` and `.webp` only.
- Use only pictures we made or have the right to share. No real people's faces, and no names or addresses. Record each source in the README.
- Check the file's contents, not just its extension.
- Remove hidden photo data, such as GPS location, before saving.
- The maximum size is 1 MB.

Proposed:
- Keep pictures as files and store only their names in the database.

## Study rules (Decided)

- A missed word comes back later in the same visit, after the other words. A session is one visit to the website.
- There is no scheduling across days. If it is added later, it will be based on other factors, not fixed intervals.
- Every word has a permanent ID, starting with the first word file, so saved progress survives the move to the API.

## Data design (Proposed)

- `languages`: id, code, name
- `word_sets`: id, title, word1 language id, word2 language id
- `word_set_pictures`: word set id, picture id, position in the slide show
- `pictures`: id, file name or object key, title, source, width, height
- `placements`: id, word set id, picture id, x and y as percentages of the picture, part of speech, word1, word2, word1 gender and word2 gender (both optional)

Table changes are kept as numbered SQL migration files in the repository. The final picture storage key depends on Q4.

## Other proposals

- **API:** a small Cloudflare Worker reads and writes Cloudflare D1. D1 credentials are not stored in or sent to the browser.
- **Progress:** saved in the browser, with a reset button.
- **Word file:** JSON with a version number, used by the AI helper and for backups, and checked when loaded.
- **Hosting:** Cloudflare Workers with static assets instead of Pages, so the app and API deploy together.
- **Accessibility:** works by keyboard and on a phone screen, with a way to position words without dragging.
- **Cloudflare token:** limited to this app's Worker. Publish only from the main branch.
- **MCP helper:** Claude drafts the words. The server gives it tools to open a picture from one allowed folder, and to check and save a word file. It has no database access.

## Build order (Proposed update)

1. Angular project and study screen with automated tests, using one word file generated by a script. Find or make pictures we can share, and record their sources in the README. Use git from the start.
2. GitHub Actions running the tests.
3. Basic builder that runs only on the developer's computer: add a picture, click to place a word, type the word and translation, and download the word file.
4. Automatic publishing to Cloudflare. First version ready to show employers.
5. Cloudflare D1 database and a read-only API. Switch the study screen from the file to the API.
6. Authentication for the builder.
7. Finish the builder screen and save to the database.
8. C# MCP helper. Check that the MCP server connects in Claude Code.

## Open questions

Needed before the database and builder:
- **Q4.** Where do the pictures live? Cloudflare R2 is ruled out because it needs a payment method (to be confirmed in the storage research). The repository is one option; others are to be researched.

Needed before any API endpoint that writes data is deployed:
- Authentication details such as the provider and session mechanism.

Needed before the study screen:
None.

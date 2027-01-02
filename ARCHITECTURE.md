# Architecture

This describes the intended design. Only the study screen (build step 1) and the test workflow (step 2) exist so far. `SPEC.md` is the source for decisions and open questions; treat its proposals as unapproved.

## Parts

- **Browser app:** Angular and TypeScript with standalone components and signals. The study and builder screens share application models and services.
- **API:** a Cloudflare Worker is the only route from the browser to the data. The browser never accesses D1 directly or receives database credentials. Authentication must be decided before any endpoint that writes data is deployed. The API style is not decided. If it is REST, keep an OpenAPI contract and use Swagger UI to explore it.
- **Database:** Cloudflare D1 stores languages, word sets, picture details and placements. Each placement has two words, one part of speech and an optional gender for each word. Table changes are numbered SQL migration files in the repository.
- **Picture storage:** not decided. Store picture details separately from the image data, and assume no storage service until one is chosen. Any choice must work without adding a payment method.
- **Study progress:** stored in the browser, separately from word-set content.
- **MCP helper:** a C# development tool that runs locally and is not part of the deployed app. It works with pictures in one allowed folder and versioned JSON word files. It never connects to D1.

## Rules that apply across parts

- Keep languages data-driven. A word set names the language of `word1` and of `word2` (initially English and German), and a setting chooses which is presented first.
- Study settings (times and which word is presented first) have their defaults in one place and are saved in the browser, apart from progress.
- Keep study behavior in a testable service. A missed word comes back later in the same visit, after the other words. A session is one visit to the website. There is no scheduling across days.
- Give every word a permanent ID, starting with the first word file.
- Keep imported and exported word data in versioned JSON, and validate it when loaded.
- Accept only valid `.jpg`, `.jpeg`, `.png` and `.webp` images, checking the file content as well as the extension. The maximum size is 1 MB. Remove hidden location metadata before storing. Pictures must not show real people's faces.
- The builder is for Paul only in version 1, with room for later user accounts. Do not add a broader user system or choose an authentication provider without approval.
- Keep the app usable by keyboard and on a phone, including a way to position labels without dragging.
- Stay within the free Cloudflare plan and keep deployment secrets out of the repository.
- GitHub Actions is to test changes and publish passing builds from `main`. `.github/workflows/test.yml` runs the tests; nothing publishes yet.

## Commands

Run from the repository root. Node 22.22.3 or later is needed.

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm start` | Run the app at http://localhost:4200 |
| `npm run build` | Production build into `dist/` |
| `npm test` | File checks (`tests/unit/`) and Angular unit tests (`*.spec.ts`) |
| `npm run typecheck` | Type-check the scripts and Node and browser tests |
| `npm run e2e` | Browser tests, desktop and phone size. Once first: `npx playwright install chromium` |
| `npm run generate:word-set` | Rewrite the word file after editing `scripts/word-set-data.ts` |

There is no lint command.

## Where things are

- `schemas/word-set.schema.json`: the word file format. `src/app/core/models/word-set.ts` holds the matching types.
- `src/app/core/services/`: study rules (plain functions, no timers), and the study (which owns the timers), settings, progress and word file services.
- `src/app/features/study/`: the study screen.
- `public/word-sets/`: the word file and its pictures.

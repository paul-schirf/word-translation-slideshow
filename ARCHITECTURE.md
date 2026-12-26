# Architecture

This describes the intended design. Nothing is built yet. `SPEC.md` is the source for decisions and open questions; treat its proposals as unapproved.

## Parts

- **Browser app:** Angular and TypeScript with standalone components and signals. The study and builder screens share application models and services.
- **API:** a Cloudflare Worker is the only route from the browser to the data. The browser never accesses D1 directly or receives database credentials. Authentication must be decided before any endpoint that writes data is deployed. The API style is not decided. If it is REST, keep an OpenAPI contract and use Swagger UI to explore it.
- **Database:** Cloudflare D1 stores languages, word sets, picture details and placements. Each placement has one source word and one translation. Table changes are numbered SQL migration files in the repository.
- **Picture storage:** not decided. Store picture details separately from the image data, and assume no storage service until one is chosen. Any choice must work without adding a payment method.
- **Study progress:** stored in the browser, separately from word-set content.
- **MCP helper:** a C# development tool that runs locally and is not part of the deployed app. It works with pictures in one allowed folder and versioned JSON word files. It never connects to D1.

## Rules that apply across parts

- Keep languages and review intervals data-driven. Initial content is German picture labels with English translations.
- Keep review scheduling in a testable service, and pass the current time into it. The schedule is same session, then 1, 3, 7 and 14 days. A session is one visit to the website, and a missed word comes back later in it, after the other due words. Days are calendar days in the browser's local time. A word that passes the 14-day review repeats every 14 days.
- Give every word a permanent ID, starting with the first hand-written word file.
- Keep imported and exported word data in versioned JSON, and validate it when loaded.
- Accept only valid `.jpg`, `.jpeg` and `.webp` images, checking the file content as well as the extension. The maximum size is 1 MB. Remove hidden location metadata before storing. Pictures must not show real people's faces.
- The builder is for Paul only in version 1, with room for later user accounts. Do not add a broader user system or choose an authentication provider without approval.
- Keep the app usable by keyboard and on a phone, including a way to position labels without dragging.
- Stay within the free Cloudflare plan and keep deployment secrets out of the repository.
- GitHub Actions is to test changes and publish passing builds from `main`. No workflow exists yet.

## Commands

No build, test or lint commands exist until the project is scaffolded. Add the exact commands here when they do.

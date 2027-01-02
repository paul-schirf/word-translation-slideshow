# Picture Words

A small Angular app for learning words from pictures. Words appear one at a time on the objects in a picture. Think of the translation and tap the word before the time runs out if you know it. The translation then appears either way. Choose English or German first. Missed words come back later in the same visit.

The project is built with AI help. See [SPEC.md](SPEC.md) for what it is meant to do and [ARCHITECTURE.md](ARCHITECTURE.md) for how it is put together.

## Run it

Node 22.22.3 or later is needed.

```sh
npm install
npm start          # http://localhost:4200
```

## Test it

GitHub Actions runs these checks and a production build on every pull request and on pushes to `main`.

```sh
npm test           # file checks and unit tests
npm run typecheck
npx playwright install chromium   # once
npm run e2e        # browser tests, desktop and phone size
```

## Words and pictures

The word file, `public/word-sets/word-set.json`, is generated. Edit `scripts/word-set-data.ts`, then run `npm run generate:word-set`.

Pictures are JPG, PNG or WebP, at most 1 MB, with no real people's faces and no EXIF or XMP data.

| Picture | Source |
|---|---|
| `gratidao-gemini31-01.webp` | AI-generated; the tool is not yet recorded |
| `pastel-01.webp` | AI-generated; the tool is not yet recorded |
| `08-janela.webp` | AI-generated; the tool is not yet recorded |

The people in these pictures are not real.

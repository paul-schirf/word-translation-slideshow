# Plan: Show English, test German

Status: approved by Paul with one correction (selecting a label shows the German), and built on `feature/reverse-study-direction`.

## Goal

The pictures show English labels, and you recall the German word for each object.

## How it would work

1. Each object is labelled in English, for example "window".
2. Think of the German word, then select the label to check. The panel shows "das Fenster".
3. Mark "Knew it" or "Not yet", as now.

## Decisions for review

| # | Decision | Recommended | Alternative |
|---|---|---|---|
| D1 | How you are tested | Approved: check yourself and mark the answer. | Type the German word and have the app check it. |
| D2 | What a label shows after you answer | Approved: stays in English, with the ✓ or ↻ mark. | Change known labels to German. |
| D3 | When the German is shown and counted as "seen" | Decided by Paul: when the label is selected. | A separate "Show German" button. Dropped. |
| D4 | Word file | Approved: unchanged. `word` stays German and `translation` stays English. | Swap the fields in the data. |

## Changes

- `picture-slide`: labels show `translation`, marked with the English language code.
- `word-panel`: new wording for the prompt shown before a label is selected.
- `study-screen`: passes the English language code to the labels.
- Unit and end-to-end tests: updated for the new order. Add a test that no German word is on screen before it is asked for.
- Label positions: checked by the existing clipping and overlap tests, since the English labels differ in length. Move any that fail.
- `SPEC.md`, `ARCHITECTURE.md`, `CLAUDE.md`, `README.md`: describe English labels and recalling German.

No change to the study rules, the word file or saved progress.

## Work and checks

A new branch from `main`. Run `npm test`, `npm run typecheck`, `npm run build` and `npm run e2e`, then you try it in the browser.

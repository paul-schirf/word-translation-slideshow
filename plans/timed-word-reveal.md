# Plan: Show one word at a time, with a timed reveal

Status: approved with all recommendations (D1 to D15), and built on `feature/timed-word-reveal`. Approved by Paul and merged in pull request #7.

Changes made while building:

- "Reset progress" is on the start and finished screens only. During a run, its confirmation box would hold up the timer.
- The picture is shorter on tall screens, so the status line and "Pause" stay in view on a phone.
- The ✓ and ↻ marks are kept on the presented word once it is revealed.
- Storage access moved to `browser-storage.ts`, now shared by progress and settings.

## Goal

Change the study screen to the client's workflow. Words appear one at a time. Tapping a word before the time runs out means you knew it. Either way, the translation then appears directly below it.

## Terms

- **Presented word:** the word shown first.
- **Translation:** the word shown second, directly below the presented word.

Which language is which depends on the setting. With "English first", the presented word is English and the translation is German.

In the word file and the code, each entry holds **Word1** and **Word2**. Those names say nothing about which is shown first.

## What was asked for

- One presented word is shown at a time, for a few seconds.
- Tap it in time: it counts as known, and the translation appears directly below it.
- Do not tap: the translation appears anyway when the time runs out.
- The time starts at 5 seconds. It is a named setting that the user will be able to change later.
- Which language is shown first is also a setting, so it can differ from one run to the next.
- The file and code call the two words Word1 and Word2.
- Each entry has one part of speech, shared by both words: nouns for now, with verbs, adjectives and others later.
- Each entry has an optional `word1Gender` and `word2Gender`.
- Once the translation is shown, a status line shows the part of speech and gender.

## How it would work

A **run** goes from "Start" until every word is known.

1. The start screen offers "English first" or "German first", and a "Start" button.
2. A picture appears with one presented word on its object.
3. You have 5 seconds to tap it. You recall the translation in your head.
4. The translation appears directly below the presented word, whether you tapped or not. The status line appears with it.
5. After 3 seconds the next word appears. The picture changes when its words are done.
6. Words you did not tap come back after all the others, until you have tapped each one in time.
7. The finished screen offers "Start again", which returns to the start screen.

```
start -> asking --tap--------> revealed, known  --3 s--> next word
                --5 s passed--> revealed, missed --3 s--> next word
```

"Pause" is available during a run.

## Decisions for review

Please accept or change each one. D1 to D5 fill gaps in the description, and the client may want a say.

| # | Question | Recommended | Alternative and trade-off |
|---|---|---|---|
| D1 | Where does the word appear? | On its object in the picture, as labels do now. | Under the picture. Simpler layout, but loses the link to the object. |
| D2 | How do you move on after the translation appears? | Automatically after 3 seconds, a second named setting. | Tap "Next". No time pressure, but not a hands-off slide show. |
| D3 | What if you tap in time, then see you were wrong? | It stays known, as described. | Add a "Got it wrong" button. More honest results, but an extra control the client did not ask for. |
| D4 | What happens to a word you did not tap? | It returns after the others, as the spec already requires. | Show each word once per run. Would change a Decided rule. |
| D5 | Word order | The word file's order: picture by picture. | Shuffle. Stops you learning the order, but can be added later. |
| D6 | Which direction can you choose now? | Build the choice on the start screen now, English first by default. Remember the last choice. | Add only the setting in code, with no control yet. |
| D7 | Timeout control | No control yet. The value lives in settings, so a control can be added without changing the study logic. | Add the control now. More work and tests. |
| D8 | Previous and Next buttons, arrow keys | Remove them. The timer drives the slide show. | Keep them. Skipping and going back would need rules for unanswered words. |
| D9 | When is a word counted as "seen"? | Each time it is shown. | Only when tapped. Would count knowing, not seeing. |
| D10 | Countdown indicator | None until the client asks. | A shrinking bar. Shows the time left, but adds motion to the screen. |
| D11 | Which language is Word1? | English, so the default "English first" presents Word1. | German, which matches the order of today's fields. |
| D12 | Which values are allowed? | A fixed list: `noun`, `verb`, `adjective`, `adverb`. Catches typos, and adding a value is a one-line change. | Any text. Nothing to change later, but mistakes go unnoticed. |
| D13 | Where is the status line? | One line under the picture. Its space is always kept, so nothing moves when it appears. | Under the translation, on the picture. Closer to the word, but covers more of the picture. |
| D14 | Which genders does the status line show? | Every one the entry has, labelled with its language, for example "Noun · German: neuter". The same whichever is presented first. | Only the translation's gender. Shorter, but shows nothing when the translation is English. |
| D15 | Which gender values are allowed? | A fixed list: `masculine`, `feminine`, `neuter`, `common`. `common` covers languages such as Dutch and Swedish. | Any text. Allows other systems without a change, but mistakes go unnoticed. |

## Behavior that follows from using a timer

These are recommendations too; say if any is wrong.

- **Start button.** No timer runs until you choose to start.
- **Picture loading.** The time starts after the picture has appeared, not before.
- **Pause.** The word is hidden while paused, and resuming gives the full time again. This avoids tracking partial time.
- **Hidden tab.** The run pauses, so words are not marked missed while you are away.
- **Nobody there.** If a whole round passes with no taps, the run pauses instead of repeating forever.

## Accessibility

- The word takes keyboard focus when it appears, so Enter or Space answers it.
- The word and the translation are announced to screen readers.
- 5 seconds may be too short for keyboard or screen reader users. "Pause" helps, but the timeout control (D7) is the real fix. Accessibility guidelines expect time limits to be adjustable, so it should follow soon.

## Code changes

| Part | Change |
|---|---|
| `study-rules.ts` | Rewrite around a queue of words instead of pictures: the current word, asking or revealed, known or missed. Still plain functions with no timers. |
| `study.service.ts` | Owns the timers, pause and resume. |
| New `settings.service.ts` | Defaults in one place (answer time 5 s, reveal time 3 s, English first). Saves only what the user chose, in browser storage, apart from progress, and ignores invalid values. |
| `study-screen` | Start screen, "Pause", finished screen. Remove picture navigation. |
| `picture-slide` | Show only the presented word, with the translation directly below it once revealed. |
| New status line | Part of speech and gender, shown with the translation and read by screen readers. |
| `word-panel` | Delete. "Knew it" and "Not yet" are no longer used. |

Coding choices:

- **Timers:** `setTimeout` in the service, tested with fake timers. An RxJS timer would also work but adds little. Driving it from a CSS animation would tie the study logic to the display.
- **Direction:** stored as whether Word1 or Word2 is presented first, not as "English" or "German", so languages stay data-driven. Button text comes from the word file's language names.

## Word file changes

Each entry changes from this:

```json
{ "id": "kitchen-window", "x": 53, "y": 33, "word": "das Fenster", "translation": "window" }
```

to this:

```json
{
  "id": "kitchen-window",
  "x": 53,
  "y": 33,
  "partOfSpeech": "noun",
  "word1": "window",
  "word2": "das Fenster",
  "word2Gender": "neuter"
}
```

- A gender is left out when the word has none, as with the English words here. The German words get theirs, matching "der", "die" or "das". The article stays part of the word.
- The file's two language fields are renamed to match: `sourceLanguage` and `translationLanguage` become `word1Language` and `word2Language`.
- `formatVersion` goes from 1 to 2, and version 1 is no longer accepted. Only this app reads the file, and a script generates it, so no converter is needed.
- Word IDs do not change, so saved progress is kept.
- Changes are needed in the schema, `word-set.ts`, the word data and generator scripts, test data, and tests. The word file and validator are regenerated.


**Layout risk:** some words sit near the bottom of their picture (the mug is at 96%), so a translation below would fall outside it. Those words would be placed slightly higher from the start, leaving room, so the presented word does not jump when the translation appears. Since only one word shows at a time, labels can no longer collide.

## Tests

- Word file: version 2 is accepted; version 1, a missing part of speech and unknown parts of speech or genders are rejected; a missing gender is accepted.
- Status line: hidden until the translation shows, and correct with and without a gender.
- Rules: tap in time, time out, missed words returning, finishing, a round with no taps.
- Service: 5 s and 3 s with fake timers, changed settings, pause and resume.
- Settings: defaults, saved choice, invalid saved data, blocked storage.
- Browser, desktop and phone: a run in each direction, keyboard only, hidden tab, every presented word and translation inside its picture. These use Playwright's fake clock, so they do not wait in real time.
- The overlap test is removed.

## Documents to update

`SPEC.md`, `ARCHITECTURE.md`, `CLAUDE.md` and `README.md` describe tapping a label and marking "Knew it" or "Not yet". All four would change to the new workflow and the Word1 and Word2 names, including the proposed database columns in `SPEC.md`. `plans/step-1-study-screen.md` gets a note pointing here.

## Work and checks

Build on a new branch from `main`, which now includes the English-labels change (pull request #5).

Run `npm test`, `npm run typecheck`, `npm run build` and `npm run e2e`, then you try it in the browser.

# Plan: Add an Exit button to the start screen

Status: approved as written, and built on `feature/exit-button`.

## Goal

Give you a clear way to finish. A web page usually cannot close a tab that you opened yourself, so "Exit" shows a goodbye screen instead (chosen).

## How it would work

- The start screen shows "Start" and "Exit" side by side.
- "Exit" shows the "Picture Words" heading, "Goodbye. You can now close this tab." and a "Back" button.
- "Back" returns to the start screen.
- Nothing is cleared. Saved progress and the language choice are kept.

## Decisions for review

| # | Question | Recommended | Alternative and trade-off |
|---|---|---|---|
| D1 | Where is the goodbye state kept? | A signal in the study screen component. It is only about what is displayed. | A new `exited` stage in `StudyService`. It would mix a screen with the study rules. |
| D2 | Ask before exiting? | No. Nothing is lost, and "Back" undoes it. | Confirm, as "Restart" does. An extra press with nothing to protect. |
| D3 | Is "Reset progress" on the goodbye screen? | No. The screen is for leaving. | Keep it. One less condition, but a destructive control where nobody expects it. |

## Code changes

| File | Change |
|---|---|
| `src/app/features/study/study-screen.html` | Add "Exit" after "Start", and the goodbye section. |
| `src/app/features/study/study-screen.ts` | Add the signal, `exit()` and `back()`. Focus "Back" on the goodbye screen and "Start" on return, so the keyboard is not lost. |
| `src/app/features/study/study-screen.css` | Only if "Start" and "Exit" need more space between them. |
| `SPEC.md` | Add to the study screen: "Exit" on the start screen shows a goodbye screen. |

A reload on the goodbye screen returns to the start screen.

## Tests

- **Unit** (`study-screen.spec.ts`): "Exit" shows the goodbye screen with focus on "Back" and no "Reset progress"; "Back" returns with focus on "Start" and the language choice unchanged.
- **Browser** (`tests/e2e/study-screen.spec.ts`): exit and return by keyboard. The button style test already covers the new button on the start screen.

## Steps

1. Create branch `feature/exit-button` from `main`.
2. Write the failing tests, then make the change.
3. Run `npm test`, `npm run typecheck`, `npm run build` and `npm run e2e`.
4. Report the results. Commit, push, open a pull request and merge only when you ask.

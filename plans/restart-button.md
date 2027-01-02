# Plan: Add a Restart button

Status: approved as written, and built on `feature/restart-button`.

## Goal

Let you abandon a run and begin again, without reloading the page.

## How it would work

- "Restart" sits under the picture, to the right of "Pause", or of "Resume" while paused.
- Pressing it asks: "Restart? The words you marked as known in this run will be cleared."
- **OK** returns to the start screen, where you can change which language is shown first, then press "Start".
- **Cancel** leaves the run as it was. A running word gets its full time again.
- The saved counts of how often each word was seen are kept. "Reset progress" still clears those.

## Decisions for review

| # | Question | Recommended | Alternative and trade-off |
|---|---|---|---|
| D1 | Where does Restart go? | The start screen, like "Start again" on the finished screen. You can change language. | Begin again at the first word at once, with the same language. One press fewer, but no chance to change language. |
| D2 | Ask before restarting? | Yes. The button is next to "Pause", a mistaken tap loses the run, and it cannot be undone. | No question. Faster, but easy to lose a run by accident. |
| D3 | When is it shown? | While a run is running or paused. | Only while paused. Harder to hit by mistake, but takes two presses and is harder to find. |

## Code changes

| File | Change |
|---|---|
| `src/app/features/study/study-screen.html` | Add the button inside `.controls`, after "Pause" and "Resume". |
| `src/app/features/study/study-screen.ts` | Add `restart()`: note whether the run is running, pause it, ask, then call the existing `startAgain()`, or resume if cancelled and it had been running. |
| `SPEC.md` | Add to the study screen: a run can be restarted. |

- `startAgain()` already ends the run and focuses "Start", and `study.quit()` already stops the timer. The study service and rules do not change.
- The run is paused around the question because the timer's time would otherwise pass while the box is open, and the word could be marked missed as soon as it closed.
- The question uses `window.confirm`, as "Reset progress" does. A dialog of our own could be styled, but is more code.
- No style change is expected: `.controls` already spaces its buttons.

## Tests

- **Unit** (`study-screen.spec.ts`): OK returns to the start screen; Cancel keeps the known count and the current word; Cancel while paused stays paused.
- **Browser** (`tests/e2e/study-screen.spec.ts`): restart from a running run and start again with 0 words known; keyboard use; the existing phone-size and button style tests still pass.

## Steps

1. Create branch `feature/restart-button` from `main`.
2. Write the failing tests, then make the change.
3. Run `npm test`, `npm run typecheck`, `npm run build` and `npm run e2e`.
4. Report the results. Commit, push and open a pull request only when you ask.

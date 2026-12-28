# Fix the three important review findings

For each fix, write the failing test first. Approved 2026-12-28.

## 1. Labels collide on short screens
- Add layout tests at 844×390 and 320×568, checked before and after answering every word.
- In `picture-slide.css`, give the picture a minimum width: `min(100%, max(20rem, calc(80vh * ratio)))`.
- 20rem is a starting value; I'll adjust it to what the tests show. Short screens will scroll.
- Rejected: shrinking labels with the picture, which makes them hard to read and tap.
- A minimum width won't help a narrow portrait phone. If 320px still clips, I'll bring you options (move the label positions, or wrap or shrink text).
- Result: 320px still failed, so five labels were moved in `scripts/word-set-data.ts` (approved 2026-12-28). With that, 20rem is enough.

## 2. Two tabs overwrite each other's progress
- In `progress.service.ts`, `recordSeen` re-reads storage, adds one, then saves.
- If storage is unavailable or the last save failed, keep counting from memory.
- Listen for the `storage` event so the other tab's counts and resets appear on screen.
- A reset elsewhere clears counts only; this tab keeps its picture and known words.
- Rejected: the event alone, because a write could still use stale counts.
- Two writes at the very same instant could still lose one; I'd accept that.
- Unit tests: two service instances sharing storage, a reset, and a failing save.

## 3. Keyboard focus is lost
- If focus is on a label, answer button or "Start again" when it's about to disappear, move it to the picture heading (`tabindex="-1"`).
- Otherwise leave focus alone, for example on "Next". The finished screen still focuses "Start again".
- Rejected: focusing the first label, where a stray Enter would open a word.
- Tests: arrow keys from a label and an answer button, and "Start again".

## Check and scope
- Run the unit tests, then the end-to-end tests on desktop and phone.
- The four minor findings are left for later.

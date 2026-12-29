import { buildWordSet } from '../../testing';
import * as rules from './study-rules';

const ids = ['cup', 'roof', 'plate'];

/** Answers the current word, by tapping or by letting the time run out, and moves on. */
const answer = (run: rules.Run, tapped: boolean) =>
  rules.advance(tapped ? rules.tap(run) : rules.timeOut(run));

describe('study rules', () => {
  it('starts on the first word, not yet revealed', () => {
    const run = rules.startRun(ids);

    expect(rules.currentWordId(run)).toBe('cup');
    expect(run.revealed).toBe(false);
  });

  it('counts a word as known when it is tapped in time', () => {
    const run = rules.tap(rules.startRun(ids));

    expect(run.revealed).toBe(true);
    expect([...run.knownIds]).toEqual(['cup']);
  });

  it('ignores a tap after the time has run out', () => {
    const run = rules.tap(rules.timeOut(rules.startRun(ids)));

    expect(run.revealed).toBe(true);
    expect(run.knownIds.size).toBe(0);
  });

  it('does not move on before the translation has shown', () => {
    const run = rules.startRun(ids);

    expect(rules.advance(run)).toBe(run);
  });

  it('brings untapped words back after all the others', () => {
    let run = rules.startRun(ids);
    run = answer(answer(answer(run, false), true), false);

    expect(run.round).toEqual(['cup', 'plate']);
    expect(run.position).toBe(0);
    expect(run.nobodyTapped).toBe(false);
  });

  it('reports a round that passed with no taps, on its first word only', () => {
    let run = rules.startRun(ids);
    run = answer(answer(answer(run, false), false), false);
    expect(run.nobodyTapped).toBe(true);

    run = answer(run, false);

    expect(run.nobodyTapped).toBe(false);
  });

  it('is finished once every word is known, and then stays put', () => {
    let run = rules.startRun(ids);
    run = answer(answer(answer(run, true), true), true);

    expect(rules.isFinished(run)).toBe(true);
    expect(rules.currentWordId(run)).toBeNull();
    expect(rules.advance(run)).toBe(run);
  });

  const wordSet = buildWordSet();
  const [cup] = wordSet.pictures[0].placements;

  it('presents whichever word is chosen first', () => {
    const word1First = rules.presentedAndTranslation(wordSet, cup, 'word1');
    const word2First = rules.presentedAndTranslation(wordSet, cup, 'word2');

    expect(word1First.presented.text).toBe('cup');
    expect(word1First.translation.text).toBe('der Becher');
    expect(word2First.presented).toEqual(word1First.translation);
    expect(word2First.translation).toEqual(word1First.presented);
  });

  it('lists the part of speech and each gender a word has', () => {
    expect(rules.statusLine(wordSet, cup)).toBe('Noun · German: masculine');
    expect(rules.statusLine(wordSet, { ...cup, word2Gender: undefined })).toBe('Noun');
    expect(rules.statusLine(wordSet, { ...cup, word1Gender: 'common' })).toBe(
      'Noun · English: common · German: masculine',
    );
  });
});

// The study rules as plain functions: each takes a run and returns a new one. No timers here.

import type { Language, Placement, WordSet } from '../models/word-set';
import type { FirstShown } from './settings.service';

/** One run goes from "Start" until every word is known. Nothing here is saved. */
export interface Run {
  /** The word IDs of the current round, in the order they are shown. */
  readonly round: readonly string[];
  /** Equals the length of the round once the run is finished. */
  readonly position: number;
  /** Whether the translation of the current word is showing. */
  readonly revealed: boolean;
  readonly knownIds: ReadonlySet<string>;
  readonly tappedThisRound: boolean;
  /** True on the first word of a round that follows a round with no taps. */
  readonly nobodyTapped: boolean;
}

export function startRun(wordIds: readonly string[]): Run {
  return {
    round: wordIds,
    position: 0,
    revealed: false,
    knownIds: new Set(),
    tappedThisRound: false,
    nobodyTapped: false,
  };
}

export function currentWordId(run: Run): string | null {
  return run.round[run.position] ?? null;
}

export function isFinished(run: Run): boolean {
  return run.position >= run.round.length;
}

/** A tap before the time runs out: the word is known. */
export function tap(run: Run): Run {
  const wordId = currentWordId(run);
  if (wordId === null || run.revealed) return run;
  return {
    ...run,
    revealed: true,
    knownIds: new Set([...run.knownIds, wordId]),
    tappedThisRound: true,
  };
}

/** The time ran out: the translation shows, and the word stays unknown. */
export function timeOut(run: Run): Run {
  if (isFinished(run) || run.revealed) return run;
  return { ...run, revealed: true };
}

/** Moves on from a revealed word. After the last one, the unknown words form the next round. */
export function advance(run: Run): Run {
  if (isFinished(run) || !run.revealed) return run;
  const next = { ...run, position: run.position + 1, revealed: false, nobodyTapped: false };
  if (next.position < run.round.length) return next;

  const unknown = run.round.filter((wordId) => !run.knownIds.has(wordId));
  if (unknown.length === 0) return next;
  return {
    ...next,
    round: unknown,
    position: 0,
    tappedThisRound: false,
    nobodyTapped: !run.tappedThisRound,
  };
}

export interface ShownWord {
  readonly text: string;
  readonly language: Language;
}

/** Turns a placement's two words into the one presented first and its translation. */
export function presentedAndTranslation(
  wordSet: WordSet,
  placement: Placement,
  firstShown: FirstShown,
): { readonly presented: ShownWord; readonly translation: ShownWord } {
  const word1 = { text: placement.word1, language: wordSet.word1Language };
  const word2 = { text: placement.word2, language: wordSet.word2Language };
  return firstShown === 'word1'
    ? { presented: word1, translation: word2 }
    : { presented: word2, translation: word1 };
}

/** For example "Noun · German: neuter". */
export function statusLine(wordSet: WordSet, placement: Placement): string {
  const { partOfSpeech, word1Gender, word2Gender } = placement;
  return [
    partOfSpeech[0].toUpperCase() + partOfSpeech.slice(1),
    ...(word1Gender ? [`${wordSet.word1Language.name}: ${word1Gender}`] : []),
    ...(word2Gender ? [`${wordSet.word2Language.name}: ${word2Gender}`] : []),
  ].join(' · ');
}

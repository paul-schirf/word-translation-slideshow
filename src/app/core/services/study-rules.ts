// The study rules as plain functions: each takes a visit and returns a new one.

/** The word IDs on each picture, in slide order. */
export type SlideWordIds = readonly (readonly string[])[];

export type WordStatus = 'unanswered' | 'known' | 'missed';

/** One page load's worth of studying. Nothing here is saved. */
export interface Visit {
  /** Indexes of the pictures shown in this round. Fixed when the round starts. */
  readonly roundPictureIndexes: readonly number[];
  readonly position: number;
  readonly knownIds: ReadonlySet<string>;
  /** Words marked "Not yet" in this round. Cleared when the next round starts. */
  readonly missedIds: ReadonlySet<string>;
}

export function startVisit(slides: SlideWordIds): Visit {
  return {
    roundPictureIndexes: slides.map((_, pictureIndex) => pictureIndex),
    position: 0,
    knownIds: new Set(),
    missedIds: new Set(),
  };
}

export function wordStatus(visit: Visit, wordId: string): WordStatus {
  if (visit.knownIds.has(wordId)) return 'known';
  return visit.missedIds.has(wordId) ? 'missed' : 'unanswered';
}

/** A word can be answered once per round, so a second answer changes nothing. */
export function markKnown(visit: Visit, wordId: string): Visit {
  if (wordStatus(visit, wordId) !== 'unanswered') return visit;
  return { ...visit, knownIds: new Set([...visit.knownIds, wordId]) };
}

export function markMissed(visit: Visit, wordId: string): Visit {
  if (wordStatus(visit, wordId) !== 'unanswered') return visit;
  return { ...visit, missedIds: new Set([...visit.missedIds, wordId]) };
}

export function isFinished(visit: Visit, slides: SlideWordIds): boolean {
  return slides.every((wordIds) => wordIds.every((wordId) => visit.knownIds.has(wordId)));
}

/** After the last picture, starts a round of the pictures that still have unfinished words. */
export function goToNext(visit: Visit, slides: SlideWordIds): Visit {
  if (isFinished(visit, slides)) return visit;
  if (visit.position < visit.roundPictureIndexes.length - 1) {
    return { ...visit, position: visit.position + 1 };
  }
  const unfinishedPictureIndexes = slides.flatMap((wordIds, pictureIndex) =>
    wordIds.some((wordId) => !visit.knownIds.has(wordId)) ? [pictureIndex] : [],
  );
  return {
    ...visit,
    roundPictureIndexes: unfinishedPictureIndexes,
    position: 0,
    missedIds: new Set(),
  };
}

/** Stops at the first picture of the round. */
export function goToPrevious(visit: Visit): Visit {
  return visit.position === 0 ? visit : { ...visit, position: visit.position - 1 };
}

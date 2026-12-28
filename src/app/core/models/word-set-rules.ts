import type { WordSet } from './word-set';

/** A rule JSON Schema cannot express: every placement ID is used only once. */
export function findDuplicatePlacementIds(wordSet: WordSet): string[] {
  const seenIds = new Set<string>();
  const duplicateIds = new Set<string>();
  for (const picture of wordSet.pictures) {
    for (const { id } of picture.placements) {
      (seenIds.has(id) ? duplicateIds : seenIds).add(id);
    }
  }
  return [...duplicateIds];
}

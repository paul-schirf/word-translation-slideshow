import type { WordSet } from './word-set';
import { findDuplicatePlacementIds } from './word-set-rules';
import validateSchema from './word-set-validator.generated.js';

export class InvalidWordSetError extends Error {
  override readonly name = 'InvalidWordSetError';
}

/** Returns the data as a WordSet, or throws InvalidWordSetError saying what is wrong. */
export function validateWordSet(data: unknown): WordSet {
  if (!validateSchema(data)) {
    const problems = (validateSchema.errors ?? [])
      .map((error) => `${error.instancePath || '/'} ${error.message ?? 'is invalid'}`)
      .join('; ');
    throw new InvalidWordSetError(problems);
  }

  const wordSet = data as WordSet;
  const duplicateIds = findDuplicatePlacementIds(wordSet);
  if (duplicateIds.length > 0) {
    throw new InvalidWordSetError(`Duplicate placement IDs: ${duplicateIds.join(', ')}`);
  }
  return wordSet;
}

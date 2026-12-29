import { buildWordSet } from '../../testing';
import { InvalidWordSetError, validateWordSet } from './validate-word-set';

/** A valid word set as plain data that a test can damage. */
function editableWordSet() {
  return JSON.parse(JSON.stringify(buildWordSet()));
}

describe('validateWordSet', () => {
  it('returns a valid word set', () => {
    expect(validateWordSet(editableWordSet())).toEqual(buildWordSet());
  });

  it.each([
    ['the old format version', (set: any) => (set.formatVersion = 1)],
    [
      'a word without a part of speech',
      (set: any) => delete set.pictures[0].placements[0].partOfSpeech,
    ],
    [
      'an unknown part of speech',
      (set: any) => (set.pictures[0].placements[0].partOfSpeech = 'nown'),
    ],
    ['an unknown gender', (set: any) => (set.pictures[0].placements[0].word2Gender = 'neutral')],
    ['no pictures', (set: any) => (set.pictures = [])],
    ['a picture without a description', (set: any) => delete set.pictures[0].alt],
    ['a picture file of another type', (set: any) => (set.pictures[0].file = 'first.gif')],
    ['a picture file with a path', (set: any) => (set.pictures[0].file = '../first.webp')],
    ['a position outside the picture', (set: any) => (set.pictures[0].placements[0].x = 101)],
    ['a blank word', (set: any) => (set.pictures[0].placements[0].word1 = '  ')],
    ['an unexpected field', (set: any) => (set.pictures[0].placements[0].note = 'hello')],
    ['a repeated ID', (set: any) => (set.pictures[1].placements[0].id = 'cup')],
  ])('rejects %s', (_description, damage) => {
    const wordSet = editableWordSet();
    damage(wordSet);

    expect(() => validateWordSet(wordSet)).toThrow(InvalidWordSetError);
  });

  it('accepts a word with no gender', () => {
    const wordSet = editableWordSet();
    delete wordSet.pictures[0].placements[0].word2Gender;

    expect(() => validateWordSet(wordSet)).not.toThrow();
  });

  it('rejects data that is not an object', () => {
    expect(() => validateWordSet('<!doctype html>')).toThrow(InvalidWordSetError);
  });
});

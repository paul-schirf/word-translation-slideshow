// A small word set for tests: two pictures, three words.
import type { Picture, WordSet } from './core/models/word-set';

function picture(file: string, title: string, words: [string, string, string][]): Picture {
  return {
    file,
    title,
    alt: `A drawing called ${title}`,
    credit: 'Test data',
    width: 100,
    height: 100,
    placements: words.map(([id, word1, word2], index) => ({
      id,
      x: 25 + index * 40,
      y: 50,
      partOfSpeech: 'noun',
      word1,
      word2,
      word2Gender: word2.startsWith('das') ? 'neuter' : 'masculine',
    })),
  };
}

export function buildWordSet(): WordSet {
  return {
    formatVersion: 2,
    word1Language: { code: 'en', name: 'English' },
    word2Language: { code: 'de', name: 'German' },
    pictures: [
      picture('first.webp', 'First', [
        ['cup', 'cup', 'der Becher'],
        ['roof', 'roof', 'das Dach'],
      ]),
      picture('second.webp', 'Second', [['plate', 'plate', 'der Teller']]),
    ],
  };
}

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
    placements: words.map(([id, word, translation], index) => ({
      id,
      x: 25 + index * 40,
      y: 50,
      word,
      translation,
    })),
  };
}

export function buildWordSet(): WordSet {
  return {
    formatVersion: 1,
    sourceLanguage: { code: 'de', name: 'German' },
    translationLanguage: { code: 'en', name: 'English' },
    pictures: [
      picture('first.webp', 'First', [
        ['cup', 'der Becher', 'cup'],
        ['roof', 'das Dach', 'roof'],
      ]),
      picture('second.webp', 'Second', [['plate', 'der Teller', 'plate']]),
    ],
  };
}

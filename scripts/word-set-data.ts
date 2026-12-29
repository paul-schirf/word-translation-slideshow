// The content of the word file. Edit this, then run `npm run generate:word-set`.
import type { Gender, Picture, Placement, WordSet } from '../src/app/core/models/word-set.ts';

const AI_CREDIT = 'AI-generated (tool not recorded)';

/**
 * word1 is English and word2 is German, with the German gender.
 * IDs are written out, not derived from a word, so correcting a word keeps its progress.
 */
function noun(
  id: string,
  x: number,
  y: number,
  word1: string,
  word2: string,
  word2Gender: Gender,
): Placement {
  return { id, x, y, partOfSpeech: 'noun', word1, word2, word2Gender };
}

const kitchenWindow: Picture = {
  file: 'gratidao-gemini31-01.webp',
  title: 'At the kitchen window',
  alt: 'A woman in an apron stands at an open kitchen window, above a sink of dishes, looking out at a garden.',
  credit: AI_CREDIT,
  width: 714,
  height: 1280,
  placements: [
    noun('kitchen-window', 53, 33, 'window', 'das Fenster', 'neuter'),
    noun('kitchen-apron', 70, 70, 'apron', 'die Schürze', 'feminine'),
    noun('kitchen-plate', 40, 89, 'plate', 'der Teller', 'masculine'),
    noun('kitchen-mug', 70, 96, 'mug', 'die Tasse', 'feminine'),
    noun('kitchen-sponge', 32, 82, 'sponge', 'der Schwamm', 'masculine'),
  ],
};

const snackStall: Picture = {
  file: 'pastel-01.webp',
  title: 'At the snack stall',
  alt: 'A woman and a man laugh and eat fried pastries at a wooden counter at an evening food stall.',
  credit: AI_CREDIT,
  width: 853,
  height: 1280,
  placements: [
    noun('stall-cup', 22, 87, 'cup', 'der Becher', 'masculine'),
    noun('stall-bottle', 21, 22, 'bottle', 'die Flasche', 'feminine'),
    noun('stall-light-bulb', 63, 13, 'light bulb', 'die Glühbirne', 'feminine'),
    noun('stall-shirt', 80, 57, 'shirt', 'das Hemd', 'neuter'),
    noun('stall-skirt', 25, 74, 'skirt', 'der Rock', 'masculine'),
  ],
};

const laundryYard: Picture = {
  file: '08-janela.webp',
  title: 'The yard from the window',
  alt: 'Seen past lace curtains and a man indoors, a woman in a blue dress hangs washing in a sunny yard.',
  credit: AI_CREDIT,
  width: 1024,
  height: 1536,
  placements: [
    noun('yard-curtain', 28, 10, 'curtain', 'der Vorhang', 'masculine'),
    noun('yard-laundry', 74, 37, 'laundry', 'die Wäsche', 'feminine'),
    noun('yard-dress', 62, 48, 'dress', 'das Kleid', 'neuter'),
    noun('yard-coffee-pot', 65, 83, 'coffee pot', 'die Kanne', 'feminine'),
    noun('yard-roof', 68, 12, 'roof', 'das Dach', 'neuter'),
  ],
};

export const wordSet: WordSet = {
  formatVersion: 2,
  word1Language: { code: 'en', name: 'English' },
  word2Language: { code: 'de', name: 'German' },
  pictures: [kitchenWindow, snackStall, laundryYard],
};

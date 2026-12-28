// The content of the word file. Edit this, then run `npm run generate:word-set`.
import type { Picture, Placement, WordSet } from '../src/app/core/models/word-set.ts';

const AI_CREDIT = 'AI-generated (tool not recorded)';

/** IDs are written out, not derived from the word, so correcting a word keeps its progress. */
function place(id: string, x: number, y: number, word: string, translation: string): Placement {
  return { id, x, y, word, translation };
}

const kitchenWindow: Picture = {
  file: 'gratidao-gemini31-01.webp',
  title: 'At the kitchen window',
  alt: 'A woman in an apron stands at an open kitchen window, above a sink of dishes, looking out at a garden.',
  credit: AI_CREDIT,
  width: 714,
  height: 1280,
  placements: [
    place('kitchen-window', 53, 33, 'das Fenster', 'window'),
    place('kitchen-apron', 70, 70, 'die Schürze', 'apron'),
    place('kitchen-plate', 40, 89, 'der Teller', 'plate'),
    place('kitchen-mug', 70, 96, 'die Tasse', 'mug'),
    place('kitchen-sponge', 32, 82, 'der Schwamm', 'sponge'),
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
    place('stall-cup', 22, 87, 'der Becher', 'cup'),
    place('stall-bottle', 21, 22, 'die Flasche', 'bottle'),
    place('stall-light-bulb', 63, 13, 'die Glühbirne', 'light bulb'),
    place('stall-shirt', 80, 57, 'das Hemd', 'shirt'),
    place('stall-skirt', 25, 74, 'der Rock', 'skirt'),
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
    place('yard-curtain', 28, 10, 'der Vorhang', 'curtain'),
    place('yard-laundry', 74, 37, 'die Wäsche', 'laundry'),
    place('yard-dress', 62, 48, 'das Kleid', 'dress'),
    place('yard-coffee-pot', 65, 83, 'die Kanne', 'coffee pot'),
    place('yard-roof', 68, 12, 'das Dach', 'roof'),
  ],
};

export const wordSet: WordSet = {
  formatVersion: 1,
  sourceLanguage: { code: 'de', name: 'German' },
  translationLanguage: { code: 'en', name: 'English' },
  pictures: [kitchenWindow, snackStall, laundryYard],
};

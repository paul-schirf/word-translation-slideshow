/** The shape described by schemas/word-set.schema.json. Keep the two in step. */
export interface Language {
  readonly code: string;
  readonly name: string;
}

export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'adverb';
export type Gender = 'masculine' | 'feminine' | 'neuter' | 'common';

export interface Placement {
  /** Permanent: saved progress is keyed by it, so never change or reuse one. */
  readonly id: string;
  /** Position of the label's centre, as a percentage of the picture. */
  readonly x: number;
  readonly y: number;
  /** Shared by both words. */
  readonly partOfSpeech: PartOfSpeech;
  /** The numbers only tell the languages apart. The settings say which word is presented first. */
  readonly word1: string;
  readonly word2: string;
  readonly word1Gender?: Gender;
  readonly word2Gender?: Gender;
}

export interface Picture {
  readonly file: string;
  readonly title: string;
  readonly alt: string;
  readonly credit: string;
  readonly width: number;
  readonly height: number;
  readonly placements: readonly Placement[];
}

export interface WordSet {
  readonly formatVersion: 2;
  readonly word1Language: Language;
  readonly word2Language: Language;
  readonly pictures: readonly Picture[];
}

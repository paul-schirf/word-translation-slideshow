/** The shape described by schemas/word-set.schema.json. Keep the two in step. */
export interface Language {
  readonly code: string;
  readonly name: string;
}

export interface Placement {
  /** Permanent: saved progress is keyed by it, so never change or reuse one. */
  readonly id: string;
  /** Position of the label's centre, as a percentage of the picture. */
  readonly x: number;
  readonly y: number;
  readonly word: string;
  readonly translation: string;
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
  readonly formatVersion: 1;
  readonly sourceLanguage: Language;
  readonly translationLanguage: Language;
  readonly pictures: readonly Picture[];
}

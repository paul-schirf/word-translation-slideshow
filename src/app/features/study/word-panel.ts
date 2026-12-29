import { Component, input, output } from '@angular/core';
import type { Language, Placement } from '../../core/models/word-set';
import type { WordStatus } from '../../core/services/study-rules';

/** The selected word and its translation, with the two answers. */
@Component({
  selector: 'app-word-panel',
  templateUrl: './word-panel.html',
  styleUrl: './word-panel.css',
})
export class WordPanel {
  readonly placement = input<Placement | null>(null);
  readonly status = input<WordStatus>('unanswered');
  readonly timesSeen = input(0);
  readonly wordLanguage = input.required<Language>();
  readonly translationLanguage = input.required<Language>();

  readonly knewIt = output<string>();
  readonly notYet = output<string>();
}

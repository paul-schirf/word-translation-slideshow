import { Component, ElementRef, effect, input, output, viewChild } from '@angular/core';
import type { Picture, Placement } from '../../core/models/word-set';
import type { ShownWord } from '../../core/services/study-rules';

/** The word on the picture: the presented word and, once revealed, its translation. */
export interface Card {
  readonly placement: Placement;
  readonly presented: ShownWord;
  readonly translation: ShownWord;
  readonly revealed: boolean;
  readonly known: boolean;
}

/** One picture with at most one word placed over it. */
@Component({
  selector: 'app-picture-slide',
  templateUrl: './picture-slide.html',
  styleUrl: './picture-slide.css',
})
export class PictureSlide {
  readonly picture = input.required<Picture>();
  readonly card = input<Card | null>(null);
  readonly tapped = output<void>();
  readonly pictureLoaded = output<string>();

  private readonly wordButton = viewChild<ElementRef<HTMLButtonElement>>('wordButton');

  constructor() {
    // Each word is a new button. It takes focus, unless the user is on another control.
    effect(() => {
      const button = this.wordButton()?.nativeElement;
      if (button && document.activeElement?.tagName !== 'BUTTON') button.focus();
    });
  }
}

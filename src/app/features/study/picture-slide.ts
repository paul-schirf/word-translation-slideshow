import { Component, ElementRef, inject, input, output } from '@angular/core';
import type { Picture, Placement } from '../../core/models/word-set';
import { StudyService } from '../../core/services/study.service';

/** One picture with its word labels placed over it. */
@Component({
  selector: 'app-picture-slide',
  templateUrl: './picture-slide.html',
  styleUrl: './picture-slide.css',
})
export class PictureSlide {
  readonly picture = input.required<Picture>();
  readonly labelLanguageCode = input.required<string>();
  readonly selectedWordId = input<string | null>(null);
  readonly wordSelected = output<Placement>();

  protected readonly study = inject(StudyService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  focusWord(wordId: string): void {
    this.host.nativeElement.querySelector<HTMLButtonElement>(`[data-word-id="${wordId}"]`)?.focus();
  }
}

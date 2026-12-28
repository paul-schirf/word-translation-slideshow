import {
  Component,
  ElementRef,
  Injector,
  PendingTasks,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import type { Placement, WordSet } from '../../core/models/word-set';
import { ProgressService } from '../../core/services/progress.service';
import { StudyService } from '../../core/services/study.service';
import { WordSetService } from '../../core/services/word-set.service';
import { PictureSlide } from './picture-slide';
import { WordPanel } from './word-panel';

type LoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'error' }
  | { readonly status: 'ready'; readonly wordSet: WordSet };

@Component({
  selector: 'app-study-screen',
  imports: [PictureSlide, WordPanel],
  templateUrl: './study-screen.html',
  styleUrl: './study-screen.css',
  host: {
    '(document:keydown.arrowright)': 'showNext()',
    '(document:keydown.arrowleft)': 'showPrevious()',
  },
})
export class StudyScreen {
  protected readonly study = inject(StudyService);
  protected readonly progress = inject(ProgressService);
  private readonly wordSetService = inject(WordSetService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  private readonly pictureSlide = viewChild(PictureSlide);
  private readonly pictureHeading = viewChild<ElementRef<HTMLHeadingElement>>('pictureHeading');
  private readonly restartButton = viewChild<ElementRef<HTMLButtonElement>>('restartButton');

  protected readonly loadState = signal<LoadState>({ status: 'loading' });
  private readonly selectedWordId = signal<string | null>(null);
  protected readonly selectedPlacement = computed(
    () =>
      this.study.currentPicture()?.placements.find(({ id }) => id === this.selectedWordId()) ??
      null,
  );

  constructor() {
    // The button exists only on the finished screen; focus it so the keyboard is not lost.
    effect(() => this.restartButton()?.nativeElement.focus());
    // Tells Angular the screen is not stable until the words are in.
    inject(PendingTasks).run(() => this.loadWordSet());
  }

  protected select(placement: Placement): void {
    if (placement.id === this.selectedWordId()) return;
    this.selectedWordId.set(placement.id);
    this.progress.recordSeen(placement.id);
  }

  protected answer(wordId: string, knewIt: boolean): void {
    if (knewIt) {
      this.study.markKnown(wordId);
    } else {
      this.study.markMissed(wordId);
    }
    // The answer buttons disappear, so hand focus back to the word's label.
    this.pictureSlide()?.focusWord(wordId);
  }

  protected showNext(): void {
    this.keepFocus();
    this.selectedWordId.set(null);
    this.study.next();
  }

  protected showPrevious(): void {
    this.keepFocus();
    this.selectedWordId.set(null);
    this.study.previous();
  }

  protected startAgain(): void {
    this.keepFocus();
    this.selectedWordId.set(null);
    this.study.restart();
  }

  protected resetProgress(): void {
    if (!window.confirm('Clear the saved counts and start this visit again?')) return;
    this.progress.reset();
    this.startAgain();
  }

  /** If the change about to be made removes the focused element, focus the picture heading. */
  private keepFocus(): void {
    const focused = document.activeElement;
    if (!focused || !this.host.nativeElement.contains(focused)) return;
    afterNextRender(
      () => {
        if (!focused.isConnected) this.pictureHeading()?.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }

  private async loadWordSet(): Promise<void> {
    try {
      const wordSet = await this.wordSetService.load();
      this.study.start(wordSet);
      this.loadState.set({ status: 'ready', wordSet });
    } catch (error) {
      console.error('The word file could not be loaded.', error);
      this.loadState.set({ status: 'error' });
    }
  }
}

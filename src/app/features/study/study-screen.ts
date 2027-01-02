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
import type { WordSet } from '../../core/models/word-set';
import { ProgressService } from '../../core/services/progress.service';
import { SettingsService, type FirstShown } from '../../core/services/settings.service';
import { StudyService } from '../../core/services/study.service';
import { WordSetService } from '../../core/services/word-set.service';
import { PictureSlide } from './picture-slide';

type LoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'error' }
  | { readonly status: 'ready'; readonly wordSet: WordSet };

@Component({
  selector: 'app-study-screen',
  imports: [PictureSlide],
  templateUrl: './study-screen.html',
  styleUrl: './study-screen.css',
  host: { '(document:visibilitychange)': 'pauseIfHidden()' },
})
export class StudyScreen {
  protected readonly study = inject(StudyService);
  protected readonly settings = inject(SettingsService);
  private readonly progress = inject(ProgressService);
  private readonly wordSetService = inject(WordSetService);
  private readonly injector = inject(Injector);

  private readonly startButton = viewChild<ElementRef<HTMLButtonElement>>('startButton');
  private readonly resumeButton = viewChild<ElementRef<HTMLButtonElement>>('resumeButton');
  private readonly restartButton = viewChild<ElementRef<HTMLButtonElement>>('restartButton');

  private readonly backButton = viewChild<ElementRef<HTMLButtonElement>>('backButton');

  protected readonly loadState = signal<LoadState>({ status: 'loading' });
  /** Whether the goodbye screen is showing. A page cannot close a tab the user opened. */
  protected readonly exited = signal(false);
  protected readonly card = computed(() =>
    this.study.wordVisible() ? this.study.current() : null,
  );

  constructor() {
    // These buttons replace whatever had focus; focus them so the keyboard is not lost.
    effect(() => this.resumeButton()?.nativeElement.focus());
    effect(() => this.restartButton()?.nativeElement.focus());
    effect(() => this.backButton()?.nativeElement.focus());
    // Tells Angular the screen is not stable until the words are in.
    inject(PendingTasks).run(() => this.loadWordSet());
  }

  protected chooseFirst(firstShown: FirstShown): void {
    this.settings.choose({ firstShown });
  }

  protected pauseIfHidden(): void {
    if (document.hidden) this.study.pause();
  }

  protected startAgain(): void {
    this.study.quit();
    afterNextRender(() => this.startButton()?.nativeElement.focus(), { injector: this.injector });
  }

  protected exit(): void {
    this.exited.set(true);
  }

  protected back(): void {
    this.exited.set(false);
    this.startAgain();
  }

  /** Asks first, because the run cannot be recovered. */
  protected restart(): void {
    const wasRunning = this.study.stage() === 'running';
    // Otherwise the word's time would pass while the question is open.
    this.study.pause();
    if (window.confirm('Restart? The words you marked as known in this run will be cleared.')) {
      this.startAgain();
    } else if (wasRunning) {
      this.study.resume();
    }
  }

  protected resetProgress(): void {
    if (!window.confirm('Clear the saved counts of how often each word was seen?')) return;
    this.progress.reset();
    this.study.quit();
  }

  private async loadWordSet(): Promise<void> {
    try {
      const wordSet = await this.wordSetService.load();
      this.study.load(wordSet);
      this.loadState.set({ status: 'ready', wordSet });
    } catch (error) {
      console.error('The word file could not be loaded.', error);
      this.loadState.set({ status: 'error' });
    }
  }
}

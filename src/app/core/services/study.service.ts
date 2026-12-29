import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import type { WordSet } from '../models/word-set';
import { ProgressService } from './progress.service';
import { SettingsService, type FirstShown } from './settings.service';
import * as rules from './study-rules';

export type Stage = 'start' | 'running' | 'paused' | 'finished';

interface ActiveRun {
  readonly run: rules.Run;
  /** Fixed for the whole run. */
  readonly firstShown: FirstShown;
}

/** Holds the current run, times it, and exposes what the screen needs from it. */
@Injectable({ providedIn: 'root' })
export class StudyService {
  private readonly progress = inject(ProgressService);
  private readonly settings = inject(SettingsService);

  private readonly wordSet = signal<WordSet | null>(null);
  private readonly active = signal<ActiveRun | null>(null);
  private readonly paused = signal(false);
  /** The picture the screen last reported as loaded. */
  private readonly loadedFile = signal<string | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Stops a word being counted as seen again when it returns after a pause. */
  private counted = false;

  private readonly words = computed(
    () =>
      this.wordSet()?.pictures.flatMap((picture) =>
        picture.placements.map((placement) => ({ picture, placement })),
      ) ?? [],
  );

  readonly stage = computed<Stage>(() => {
    const active = this.active();
    if (!active) return 'start';
    if (rules.isFinished(active.run)) return 'finished';
    return this.paused() ? 'paused' : 'running';
  });

  readonly current = computed(() => {
    const wordSet = this.wordSet();
    const active = this.active();
    if (!wordSet || !active) return null;
    const wordId = rules.currentWordId(active.run);
    const word = this.words().find(({ placement }) => placement.id === wordId);
    if (!word) return null;
    const { revealed, knownIds } = active.run;
    return {
      ...word,
      ...rules.presentedAndTranslation(wordSet, word.placement, active.firstShown),
      statusLine: rules.statusLine(wordSet, word.placement),
      revealed,
      known: knownIds.has(word.placement.id),
    };
  });

  /** Hidden while paused, and until its picture has appeared. */
  readonly wordVisible = computed(
    () => this.stage() === 'running' && this.current()?.picture.file === this.loadedFile(),
  );
  readonly knownCount = computed(() => this.active()?.run.knownIds.size ?? 0);
  readonly wordCount = computed(() => this.words().length);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  load(wordSet: WordSet): void {
    this.wordSet.set(wordSet);
    this.quit();
  }

  /** Starts a run with the settings as they are now. */
  begin(): void {
    const wordIds = this.words().map(({ placement }) => placement.id);
    const { firstShown } = this.settings.settings();
    this.loadedFile.set(null);
    this.paused.set(false);
    this.counted = false;
    this.active.set({ run: rules.startRun(wordIds), firstShown });
    this.schedule();
  }

  /** Back to the start screen. */
  quit(): void {
    this.active.set(null);
    this.paused.set(false);
    this.schedule();
  }

  pictureLoaded(file: string): void {
    this.loadedFile.set(file);
    this.schedule();
  }

  tap(): void {
    if (!this.wordVisible() || this.current()?.revealed) return;
    this.apply(rules.tap);
  }

  pause(): void {
    if (this.stage() !== 'running') return;
    this.paused.set(true);
    this.schedule();
  }

  /** The word gets its full time again. */
  resume(): void {
    if (this.stage() !== 'paused') return;
    this.paused.set(false);
    this.schedule();
  }

  private apply(change: (run: rules.Run) => rules.Run): void {
    this.active.update((active) => active && { ...active, run: change(active.run) });
    this.schedule();
  }

  private moveOn(): void {
    this.counted = false;
    this.active.update((active) => active && { ...active, run: rules.advance(active.run) });
    if (this.active()?.run.nobodyTapped) this.paused.set(true);
    this.schedule();
  }

  /** Replaces any running timer with the one the current state needs. */
  private schedule(): void {
    clearTimeout(this.timer);
    const current = this.current();
    if (!current || !this.wordVisible()) return;
    const { answerSeconds, revealSeconds } = this.settings.settings();
    if (current.revealed) {
      this.timer = setTimeout(() => this.moveOn(), revealSeconds * 1000);
      return;
    }
    if (!this.counted) {
      this.counted = true;
      this.progress.recordSeen(current.placement.id);
    }
    this.timer = setTimeout(() => this.apply(rules.timeOut), answerSeconds * 1000);
  }
}

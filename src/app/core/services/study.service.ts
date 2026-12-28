import { Injectable, computed, signal } from '@angular/core';
import type { WordSet } from '../models/word-set';
import * as rules from './study-rules';

/** Holds the current visit and exposes what the screen needs from it. */
@Injectable({ providedIn: 'root' })
export class StudyService {
  private readonly wordSet = signal<WordSet | null>(null);
  private readonly visit = signal<rules.Visit>(rules.startVisit([]));
  private readonly slides = computed<rules.SlideWordIds>(
    () => this.wordSet()?.pictures.map((picture) => picture.placements.map(({ id }) => id)) ?? [],
  );

  readonly currentPicture = computed(() => {
    const { roundPictureIndexes, position } = this.visit();
    return this.wordSet()?.pictures[roundPictureIndexes[position]] ?? null;
  });
  /** Counted from 1, within the current round. */
  readonly slideNumber = computed(() => this.visit().position + 1);
  readonly slideCount = computed(() => this.visit().roundPictureIndexes.length);
  readonly knownCount = computed(() => this.visit().knownIds.size);
  readonly wordCount = computed(() => this.slides().flat().length);
  readonly isFinished = computed(
    () => this.wordSet() !== null && rules.isFinished(this.visit(), this.slides()),
  );

  start(wordSet: WordSet): void {
    this.wordSet.set(wordSet);
    this.restart();
  }

  restart(): void {
    this.visit.set(rules.startVisit(this.slides()));
  }

  statusOf(wordId: string): rules.WordStatus {
    return rules.wordStatus(this.visit(), wordId);
  }

  markKnown(wordId: string): void {
    this.visit.update((visit) => rules.markKnown(visit, wordId));
  }

  markMissed(wordId: string): void {
    this.visit.update((visit) => rules.markMissed(visit, wordId));
  }

  next(): void {
    this.visit.update((visit) => rules.goToNext(visit, this.slides()));
  }

  previous(): void {
    this.visit.update(rules.goToPrevious);
  }
}

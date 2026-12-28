import { DestroyRef, Injectable, InjectionToken, inject, signal } from '@angular/core';

export const PROGRESS_STORAGE_KEY = 'picture-words.progress';
const PROGRESS_FORMAT_VERSION = 1;

type TimesSeen = Readonly<Record<string, number>>;

/** Null when the browser refuses access to storage, for example when site data is blocked. */
export const PROGRESS_STORAGE = new InjectionToken<Storage | null>('PROGRESS_STORAGE', {
  providedIn: 'root',
  factory: () => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  },
});

/** How many times each word has been seen, saved in the browser. */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly storage = inject(PROGRESS_STORAGE);
  private readonly timesSeen = signal<TimesSeen>(this.read() ?? {});
  /** While true, storage is behind the counts in memory, so it must not replace them. */
  private saveFailed = false;

  constructor() {
    // Fired when another tab changes storage.
    const showOtherTabsChanges = () => this.timesSeen.set(this.read() ?? this.timesSeen());
    window.addEventListener('storage', showOtherTabsChanges);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('storage', showOtherTabsChanges));
  }

  timesSeenFor(wordId: string): number {
    return this.timesSeen()[wordId] ?? 0;
  }

  recordSeen(wordId: string): void {
    // Another tab may have saved since this one last looked.
    const counts = (this.saveFailed ? null : this.read()) ?? this.timesSeen();
    this.timesSeen.set({ ...counts, [wordId]: (counts[wordId] ?? 0) + 1 });
    this.save();
  }

  reset(): void {
    this.timesSeen.set({});
    try {
      this.storage?.removeItem(PROGRESS_STORAGE_KEY);
      this.saveFailed = false;
    } catch {
      // Studying still works without storage.
      this.saveFailed = true;
    }
  }

  private save(): void {
    const saved = { formatVersion: PROGRESS_FORMAT_VERSION, timesSeen: this.timesSeen() };
    try {
      this.storage?.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(saved));
      this.saveFailed = false;
    } catch {
      this.saveFailed = true;
      // Storage can be full or blocked; the counts then last only for this visit.
    }
  }

  /** Null when storage cannot be read. Invalid saved data counts as no progress. */
  private read(): TimesSeen | null {
    if (!this.storage) return null;
    try {
      const saved: unknown = JSON.parse(this.storage.getItem(PROGRESS_STORAGE_KEY) ?? 'null');
      return isSavedProgress(saved) ? saved.timesSeen : {};
    } catch (error) {
      return error instanceof SyntaxError ? {} : null;
    }
  }
}

function isSavedProgress(value: unknown): value is { timesSeen: TimesSeen } {
  if (!isPlainObject(value) || value['formatVersion'] !== PROGRESS_FORMAT_VERSION) return false;
  const timesSeen = value['timesSeen'];
  return (
    isPlainObject(timesSeen) &&
    Object.values(timesSeen).every((count) => Number.isInteger(count) && (count as number) >= 0)
  );
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

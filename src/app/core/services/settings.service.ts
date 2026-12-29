import { Injectable, computed, inject, signal } from '@angular/core';
import { BROWSER_STORAGE } from './browser-storage';

export const SETTINGS_STORAGE_KEY = 'picture-words.settings';
const SETTINGS_FORMAT_VERSION = 1;

/** Which of a word's two fields is presented first. */
export type FirstShown = 'word1' | 'word2';

export interface Settings {
  /** How long a word can be tapped before its translation appears anyway. */
  readonly answerSeconds: number;
  /** How long the translation stays before the next word. */
  readonly revealSeconds: number;
  readonly firstShown: FirstShown;
}

export const DEFAULT_SETTINGS: Settings = {
  answerSeconds: 5,
  revealSeconds: 3,
  firstShown: 'word1',
};

const isDuration = (value: unknown) => typeof value === 'number' && value > 0 && value <= 3600;

const IS_VALID: Record<keyof Settings, (value: unknown) => boolean> = {
  answerSeconds: isDuration,
  revealSeconds: isDuration,
  firstShown: (value) => value === 'word1' || value === 'word2',
};

/** The defaults, overridden by what the user chose, which is saved in the browser. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly storage = inject(BROWSER_STORAGE);
  /** Only the choices are kept, so a changed default still reaches everyone who did not choose. */
  private readonly chosen = signal<Partial<Settings>>(this.read());

  readonly settings = computed<Settings>(() => ({ ...DEFAULT_SETTINGS, ...this.chosen() }));

  choose(changes: Partial<Settings>): void {
    this.chosen.update((chosen) => ({ ...chosen, ...changes }));
    const saved = { formatVersion: SETTINGS_FORMAT_VERSION, ...this.chosen() };
    try {
      this.storage?.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Storage can be full or blocked; the choice then lasts only for this visit.
    }
  }

  /** Invalid saved values are ignored, one by one. */
  private read(): Partial<Settings> {
    try {
      const saved: unknown = JSON.parse(this.storage?.getItem(SETTINGS_STORAGE_KEY) ?? 'null');
      if (typeof saved !== 'object' || saved === null) return {};
      const values = saved as Record<string, unknown>;
      if (values['formatVersion'] !== SETTINGS_FORMAT_VERSION) return {};
      return Object.fromEntries(
        Object.entries(IS_VALID)
          .filter(([name, isValid]) => isValid(values[name]))
          .map(([name]) => [name, values[name]]),
      );
    } catch {
      return {};
    }
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { validateWordSet } from '../models/validate-word-set';
import type { WordSet } from '../models/word-set';

export const WORD_SET_URL = 'word-sets/word-set.json';

@Injectable({ providedIn: 'root' })
export class WordSetService {
  private readonly http = inject(HttpClient);

  /** Rejects when the file cannot be downloaded or does not match the schema. */
  async load(): Promise<WordSet> {
    return validateWordSet(await firstValueFrom(this.http.get<unknown>(WORD_SET_URL)));
  }
}

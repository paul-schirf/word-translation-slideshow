import { InjectionToken } from '@angular/core';

/** Null when the browser refuses access to storage, for example when site data is blocked. */
export const BROWSER_STORAGE = new InjectionToken<Storage | null>('BROWSER_STORAGE', {
  providedIn: 'root',
  factory: () => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  },
});

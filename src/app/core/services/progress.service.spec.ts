import { TestBed } from '@angular/core/testing';
import { BROWSER_STORAGE } from './browser-storage';
import { PROGRESS_STORAGE_KEY, ProgressService } from './progress.service';

/** An in-memory stand-in for localStorage. */
function fakeStorage(initialValue?: string): Storage {
  const items = new Map<string, string>();
  if (initialValue !== undefined) items.set(PROGRESS_STORAGE_KEY, initialValue);
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  } as Storage;
}

function createService(storage: Storage | null): ProgressService {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [{ provide: BROWSER_STORAGE, useValue: storage }] });
  return TestBed.inject(ProgressService);
}

describe('ProgressService', () => {
  it('counts each time a word is seen and saves the counts', () => {
    const storage = fakeStorage();
    const progress = createService(storage);

    progress.recordSeen('cup');
    progress.recordSeen('cup');

    expect(progress.timesSeenFor('cup')).toBe(2);
    expect(createService(storage).timesSeenFor('cup')).toBe(2);
  });

  it('removes the saved counts on reset', () => {
    const storage = fakeStorage();
    const progress = createService(storage);
    progress.recordSeen('cup');

    progress.reset();

    expect(progress.timesSeenFor('cup')).toBe(0);
    expect(storage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
  });

  it.each([
    ['text that is not JSON', 'not json'],
    ['another format version', '{"formatVersion":2,"timesSeen":{"cup":3}}'],
    ['a count that is not a number', '{"formatVersion":1,"timesSeen":{"cup":"3"}}'],
    ['a negative count', '{"formatVersion":1,"timesSeen":{"cup":-1}}'],
    ['a list instead of counts', '{"formatVersion":1,"timesSeen":[3]}'],
  ])('starts fresh when the saved data is %s', (_description, saved) => {
    expect(createService(fakeStorage(saved)).timesSeenFor('cup')).toBe(0);
  });

  describe('with the app open in two tabs', () => {
    const tabChanged = () =>
      window.dispatchEvent(new StorageEvent('storage', { key: PROGRESS_STORAGE_KEY }));

    it('keeps the counts from both', () => {
      const storage = fakeStorage();
      const first = createService(storage);
      const second = createService(storage);

      first.recordSeen('cup');
      second.recordSeen('roof');

      const reloaded = createService(storage);
      expect(reloaded.timesSeenFor('cup')).toBe(1);
      expect(reloaded.timesSeenFor('roof')).toBe(1);
    });

    it('does not bring back counts that the other tab reset', () => {
      const storage = fakeStorage();
      const first = createService(storage);
      const second = createService(storage);
      second.recordSeen('cup');

      first.reset();
      second.recordSeen('roof');

      expect(second.timesSeenFor('cup')).toBe(0);
      expect(createService(storage).timesSeenFor('cup')).toBe(0);
    });

    it("shows the other tab's changes when storage reports them", () => {
      const storage = fakeStorage();
      const other = createService(storage);
      const progress = createService(storage);

      other.recordSeen('cup');
      tabChanged();
      expect(progress.timesSeenFor('cup')).toBe(1);

      other.reset();
      tabChanged();
      expect(progress.timesSeenFor('cup')).toBe(0);
    });
  });

  it('keeps counting from memory when a save fails', () => {
    const storage = fakeStorage('{"formatVersion":1,"timesSeen":{"cup":3}}');
    storage.setItem = () => {
      throw new Error('quota exceeded');
    };
    const progress = createService(storage);

    progress.recordSeen('cup');
    progress.recordSeen('cup');

    expect(progress.timesSeenFor('cup')).toBe(5);
  });

  it('keeps working when storage is unavailable or refuses writes', () => {
    const fullStorage = fakeStorage();
    fullStorage.setItem = () => {
      throw new Error('quota exceeded');
    };

    for (const storage of [null, fullStorage]) {
      const progress = createService(storage);
      progress.recordSeen('cup');
      expect(progress.timesSeenFor('cup')).toBe(1);
    }
  });
});

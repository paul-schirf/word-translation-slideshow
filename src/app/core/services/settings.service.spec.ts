import { TestBed } from '@angular/core/testing';
import { BROWSER_STORAGE } from './browser-storage';
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, SettingsService } from './settings.service';

function fakeStorage(initialValue?: string): Storage {
  const items = new Map<string, string>();
  if (initialValue !== undefined) items.set(SETTINGS_STORAGE_KEY, initialValue);
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  } as Storage;
}

function createService(storage: Storage | null): SettingsService {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [{ provide: BROWSER_STORAGE, useValue: storage }] });
  return TestBed.inject(SettingsService);
}

describe('SettingsService', () => {
  it('starts with 5 seconds to answer, 3 to read and word1 first', () => {
    expect(createService(fakeStorage()).settings()).toEqual({
      answerSeconds: 5,
      revealSeconds: 3,
      firstShown: 'word1',
    });
  });

  it('remembers a choice and saves nothing else', () => {
    const storage = fakeStorage();

    createService(storage).choose({ firstShown: 'word2' });

    expect(createService(storage).settings().firstShown).toBe('word2');
    expect(JSON.parse(storage.getItem(SETTINGS_STORAGE_KEY)!)).toEqual({
      formatVersion: 1,
      firstShown: 'word2',
    });
  });

  it.each([
    ['not JSON', 'not json'],
    ['another format version', '{"formatVersion":2,"answerSeconds":9}'],
    ['invalid values', '{"formatVersion":1,"answerSeconds":0,"firstShown":"word3"}'],
  ])('uses the defaults when the saved data is %s', (_description, saved) => {
    expect(createService(fakeStorage(saved)).settings()).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps the valid values beside an invalid one', () => {
    const storage = fakeStorage('{"formatVersion":1,"answerSeconds":9,"revealSeconds":"2"}');

    expect(createService(storage).settings()).toEqual({ ...DEFAULT_SETTINGS, answerSeconds: 9 });
  });

  it('works when storage is unavailable or refuses writes', () => {
    const fullStorage = fakeStorage();
    fullStorage.setItem = () => {
      throw new Error('quota exceeded');
    };

    for (const storage of [null, fullStorage]) {
      const service = createService(storage);
      service.choose({ firstShown: 'word2' });
      expect(service.settings().firstShown).toBe('word2');
    }
  });
});

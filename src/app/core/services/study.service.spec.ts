import { TestBed } from '@angular/core/testing';
import { buildWordSet } from '../../testing';
import { BROWSER_STORAGE } from './browser-storage';
import { ProgressService } from './progress.service';
import { SettingsService } from './settings.service';
import { StudyService } from './study.service';

describe('StudyService', () => {
  let study: StudyService;
  let progress: ProgressService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [{ provide: BROWSER_STORAGE, useValue: null }] });
    study = TestBed.inject(StudyService);
    progress = TestBed.inject(ProgressService);
    study.load(buildWordSet());
  });

  afterEach(() => vi.useRealTimers());

  const id = () => study.current()?.placement.id;
  const showPicture = () => study.pictureLoaded(study.current()!.picture.file);
  const pass = (seconds: number) => vi.advanceTimersByTime(seconds * 1000);

  function begin(): void {
    study.begin();
    showPicture();
  }

  it('waits for the picture before showing a word or timing it', () => {
    study.begin();
    pass(60);

    expect(study.wordVisible()).toBe(false);
    expect(study.current()?.revealed).toBe(false);
    expect(progress.timesSeenFor('cup')).toBe(0);

    showPicture();

    expect(study.wordVisible()).toBe(true);
    expect(progress.timesSeenFor('cup')).toBe(1);
  });

  it('reveals after 5 seconds, then moves on 3 seconds later', () => {
    begin();

    pass(4.9);
    expect(study.current()?.revealed).toBe(false);
    pass(0.1);
    expect(study.current()?.revealed).toBe(true);
    expect(study.current()?.known).toBe(false);
    pass(2.9);
    expect(id()).toBe('cup');
    pass(0.1);
    expect(id()).toBe('roof');
  });

  it('counts a tapped word as known and gives the translation its full time', () => {
    begin();
    pass(4);

    study.tap();

    expect(study.knownCount()).toBe(1);
    pass(2.9);
    expect(id()).toBe('cup');
    pass(0.1);
    expect(id()).toBe('roof');
  });

  it('uses the chosen times', () => {
    TestBed.inject(SettingsService).choose({ answerSeconds: 10, revealSeconds: 1 });
    begin();

    pass(9.9);
    expect(study.current()?.revealed).toBe(false);
    pass(1.1);
    expect(id()).toBe('roof');
  });

  it('gives a word its full time again after a pause, and counts it once', () => {
    begin();
    pass(4);

    study.pause();
    pass(60);
    expect(study.wordVisible()).toBe(false);
    study.tap();
    expect(study.knownCount()).toBe(0);
    study.resume();
    pass(4.9);

    expect(study.current()?.revealed).toBe(false);
    expect(progress.timesSeenFor('cup')).toBe(1);
  });

  it('pauses when a whole round passes with no taps', () => {
    begin();
    pass(8);
    pass(8);
    showPicture(); // the third word is on the second picture
    pass(8);

    expect(study.stage()).toBe('paused');
    expect(id()).toBe('cup');
  });

  it('keeps the direction chosen when the run began', () => {
    const settings = TestBed.inject(SettingsService);
    settings.choose({ firstShown: 'word2' });
    begin();

    settings.choose({ firstShown: 'word1' });

    expect(study.current()?.presented.text).toBe('der Becher');
  });

  it('finishes when every word is tapped, and returns to the start', () => {
    begin();
    for (let word = 0; word < 3; word++) {
      showPicture();
      study.tap();
      pass(3);
    }

    expect(study.stage()).toBe('finished');
    expect(study.knownCount()).toBe(3);

    study.quit();

    expect(study.stage()).toBe('start');
    expect(study.knownCount()).toBe(0);
  });
});

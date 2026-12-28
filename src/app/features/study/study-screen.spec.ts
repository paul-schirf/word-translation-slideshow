import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PROGRESS_STORAGE } from '../../core/services/progress.service';
import { WORD_SET_URL } from '../../core/services/word-set.service';
import { buildWordSet } from '../../testing';
import { StudyScreen } from './study-screen';

describe('StudyScreen', () => {
  let fixture: ComponentFixture<StudyScreen>;
  let http: HttpTestingController;

  const page = (): HTMLElement => fixture.nativeElement;
  const text = () => page().textContent?.replace(/\s+/g, ' ') ?? '';

  function button(name: string): HTMLButtonElement {
    const found = [...page().querySelectorAll('button')].find((candidate) =>
      candidate.textContent?.trim().startsWith(name),
    );
    if (!found) throw new Error(`No button named ${name}`);
    return found;
  }

  async function click(name: string): Promise<void> {
    button(name).click();
    await fixture.whenStable();
  }

  async function serveWordSet(body: object = buildWordSet()): Promise<void> {
    http.expectOne(WORD_SET_URL).flush(body);
    await fixture.whenStable();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PROGRESS_STORAGE, useValue: null },
      ],
    });
    fixture = TestBed.createComponent(StudyScreen);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a loading message, then the first picture', async () => {
    expect(text()).toContain('Loading');

    await serveWordSet();

    expect(page().querySelector('img')?.alt).toBe('A drawing called First');
    expect(text()).toContain('1 of 2');
    expect(text()).toContain('0 of 3 words known');
  });

  // A reused <img> keeps painting the old picture until the new one has downloaded.
  it('gives each picture its own image element', async () => {
    await serveWordSet();
    const firstImage = page().querySelector('img');

    await click('Next');

    expect(page().querySelector('img')).not.toBe(firstImage);
  });

  it.each([
    ['the download fails', () => http.expectOne(WORD_SET_URL).error(new ProgressEvent('error'))],
    ['the file is invalid', () => http.expectOne(WORD_SET_URL).flush({ formatVersion: 1 })],
  ])('shows an error when %s', async (_description, respond) => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    respond();
    await fixture.whenStable();

    expect(page().querySelector('[role="alert"]')?.textContent).toContain('could not be loaded');
  });

  it('labels in English and shows no German until a label is selected', async () => {
    await serveWordSet();

    expect(button('cup').textContent?.trim()).toBe('cup');
    expect(text()).not.toMatch(/der Becher|das Dach/);

    await click('cup');

    expect(text()).toContain('der Becher');
    expect(text()).not.toContain('das Dach');
  });

  it('shows the German word and counts the word as seen once per opening', async () => {
    await serveWordSet();

    await click('cup');
    await click('cup');

    expect(text()).toContain('der Becher');
    expect(text()).toContain('Seen 1 time');
  });

  it('locks a missed word and returns focus to its label', async () => {
    await serveWordSet();
    await click('cup');

    await click('Not yet');

    expect(text()).toContain('This word comes back later.');
    expect(() => button('Knew it')).toThrow();
    expect(document.activeElement).toBe(button('cup'));
  });

  it('shows the finished message and can start again', async () => {
    await serveWordSet();
    for (const word of ['cup', 'roof']) {
      await click(word);
      await click('Knew it');
    }
    await click('Next');
    await click('plate');
    await click('Knew it');

    expect(text()).toContain('You knew every word.');
    expect(document.activeElement).toBe(button('Start again'));

    await click('Start again');

    expect(text()).toContain('0 of 3 words known');
  });

  async function press(key: string): Promise<void> {
    document.dispatchEvent(new KeyboardEvent('keydown', { key }));
    await fixture.whenStable();
  }

  const heading = () => page().querySelector('h2');

  it.each(['cup', 'Knew it'])(
    'moves focus to the heading when an arrow key removes "%s"',
    async (focused) => {
      await serveWordSet();
      await click('cup');
      button(focused).focus();

      await press('ArrowRight');

      expect(document.activeElement).toBe(heading());
    },
  );

  it('leaves focus on a button that stays', async () => {
    await serveWordSet();
    button('Next').focus();

    await press('ArrowRight');

    expect(document.activeElement).toBe(button('Next'));
  });

  it('moves focus to the heading after starting again', async () => {
    await serveWordSet();
    for (const word of ['cup', 'roof']) {
      await click(word);
      await click('Knew it');
    }
    await click('Next');
    await click('plate');
    await click('Knew it');

    await click('Start again');

    expect(document.activeElement).toBe(heading());
  });

  it('resets only after confirmation', async () => {
    await serveWordSet();
    await click('cup');
    await click('Knew it');
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);

    await click('Reset progress');
    expect(text()).toContain('1 of 3 words known');

    confirm.mockReturnValue(true);
    await click('Reset progress');
    expect(text()).toContain('0 of 3 words known');
    await click('cup');
    expect(text()).toContain('Seen 1 time');
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BROWSER_STORAGE } from '../../core/services/browser-storage';
import { WORD_SET_URL } from '../../core/services/word-set.service';
import { buildWordSet } from '../../testing';
import { StudyScreen } from './study-screen';

describe('StudyScreen', () => {
  let fixture: ComponentFixture<StudyScreen>;
  let http: HttpTestingController;

  const page = (): HTMLElement => fixture.nativeElement;
  const text = () => page().textContent?.replace(/\s+/g, ' ') ?? '';
  const word = () => page().querySelector<HTMLButtonElement>('button.presented');
  const translation = () => page().querySelector('.translation')!.textContent?.trim();
  const statusLine = () => page().querySelector('.status-line')!.textContent?.trim();

  /** Lets time pass, then renders. */
  async function pass(seconds = 0): Promise<void> {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
    fixture.detectChanges();
  }

  function button(name: string): HTMLButtonElement {
    const found = [...page().querySelectorAll('button')].find(
      (candidate) => candidate.textContent?.trim() === name,
    );
    if (!found) throw new Error(`No button named ${name}`);
    return found;
  }

  async function click(name: string): Promise<void> {
    button(name).click();
    await pass();
  }

  /** jsdom loads no pictures, so report it by hand. */
  async function showPicture(): Promise<void> {
    page().querySelector('img')!.dispatchEvent(new Event('load'));
    await pass();
  }

  async function serveWordSet(body: object = buildWordSet()): Promise<void> {
    http.expectOne(WORD_SET_URL).flush(body);
    await pass();
  }

  async function start(): Promise<void> {
    await serveWordSet();
    await click('Start');
    await showPicture();
  }

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: BROWSER_STORAGE, useValue: null },
      ],
    });
    fixture = TestBed.createComponent(StudyScreen);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows a loading message, then the start screen', async () => {
    expect(text()).toContain('Loading');

    await serveWordSet();

    expect(text()).toContain('English first');
    expect(text()).toContain('German first');
    expect(page().querySelector('img')).toBeNull();
  });

  it.each([
    ['the download fails', () => http.expectOne(WORD_SET_URL).error(new ProgressEvent('error'))],
    ['the file is invalid', () => http.expectOne(WORD_SET_URL).flush({ formatVersion: 2 })],
  ])('shows an error when %s', async (_description, respond) => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    respond();
    await pass();

    expect(page().querySelector('[role="alert"]')?.textContent).toContain('could not be loaded');
  });

  it('shows a goodbye screen on exit, and returns with the language choice kept', async () => {
    await serveWordSet();
    page().querySelectorAll('input')[1].click();

    await click('Exit');

    expect(text()).toContain('Goodbye. You can now close this tab.');
    expect(page().querySelector('input')).toBeNull();
    expect(text()).not.toContain('Reset progress');
    expect(document.activeElement).toBe(button('Back'));

    await click('Back');

    expect(document.activeElement).toBe(button('Start'));
    expect(page().querySelectorAll('input')[1].checked).toBe(true);
  });

  it('shows one word, then its translation and status line when the time runs out', async () => {
    await start();

    expect(word()?.textContent?.trim()).toBe('cup');
    expect(document.activeElement).toBe(word());
    expect(translation()).toBe('');
    expect(statusLine()).toBe('');

    await pass(5);

    expect(translation()).toBe('der Becher');
    expect(statusLine()).toBe('Noun · German: masculine');
    expect(word()?.textContent).toContain('comes back later');
  });

  it('counts a tapped word as known', async () => {
    await start();

    word()!.click();
    await pass();

    expect(translation()).toBe('der Becher');
    expect(text()).toContain('1 of 3 words known');
  });

  it('can show German first', async () => {
    await serveWordSet();
    page().querySelectorAll('input')[1].click();
    await click('Start');
    await showPicture();

    expect(word()?.textContent?.trim()).toBe('der Becher');
    await pass(5);
    expect(translation()).toBe('cup');
  });

  it('gives each picture its own image element', async () => {
    await start();
    const firstImage = page().querySelector('img');

    await pass(8);
    await pass(8);

    expect(page().querySelector('img')).not.toBe(firstImage);
    expect(word()).toBeNull();
  });

  it('hides the word while paused', async () => {
    await start();

    await click('Pause');

    expect(word()).toBeNull();
    expect(page().querySelector('[role="status"]')?.classList).toContain('visually-hidden');
    expect(document.activeElement).toBe(button('Resume'));

    await click('Resume');

    expect(document.activeElement).toBe(word());
  });

  it('pauses when the tab is hidden', async () => {
    await start();
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);

    document.dispatchEvent(new Event('visibilitychange'));
    await pass();

    expect(text()).toContain('Paused');
  });

  it('leaves focus on "Pause" when the next word appears', async () => {
    await start();
    button('Pause').focus();

    await pass(8);

    expect(word()?.textContent?.trim()).toBe('roof');
    expect(document.activeElement).toBe(button('Pause'));
  });

  it('restarts from the start screen after a confirmation', async () => {
    await start();
    word()!.click();
    await pass();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);

    await click('Restart');

    expect(confirm).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(button('Start'));

    await click('Start');

    expect(text()).toContain('0 of 3 words known');
  });

  it('keeps the run, and gives the word its full time again, when a restart is cancelled', async () => {
    await start();
    await pass(4);
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    await click('Restart');
    await pass(4);

    expect(word()?.textContent?.trim()).toBe('cup');
    expect(translation()).toBe('');

    await pass(1);

    expect(translation()).toBe('der Becher');
  });

  it('stays paused when a restart is cancelled while paused', async () => {
    await start();
    await click('Pause');
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    await click('Restart');

    expect(text()).toContain('Paused');
    expect(word()).toBeNull();
  });

  it('shows the finished message and returns to the start screen', async () => {
    await start();
    for (let answered = 0; answered < 3; answered++) {
      if (!word()) await showPicture();
      word()!.click();
      await pass(3);
    }

    expect(text()).toContain('You knew every word.');
    expect(document.activeElement).toBe(button('Start again'));

    await click('Start again');

    expect(document.activeElement).toBe(button('Start'));
  });
});

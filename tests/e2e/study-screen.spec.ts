import { expect, test, type Page } from '@playwright/test';
import { wordSet } from '../../scripts/word-set-data.ts';

const words = wordSet.pictures.flatMap((picture) =>
  picture.placements.map((placement) => ({ picture, placement })),
);
const total = words.length;

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const presented = (page: Page) => page.locator('button.presented');
const translation = (page: Page) => page.locator('.translation');

/** The page's clock is stopped, so time passes only here. */
const pass = (page: Page, seconds: number) => page.clock.runFor(seconds * 1000);

/** Waits for a word's picture to load, giving the screen small slices of time to draw. */
async function expectWord(page: Page, text: string): Promise<void> {
  await expect(async () => {
    await page.clock.runFor(20);
    await expect(presented(page)).toContainText(text, { timeout: 100 });
  }).toPass();
}

async function start(page: Page, first: 'English' | 'German' = 'English'): Promise<void> {
  await page.getByRole('radio', { name: `${first} first` }).check();
  await button(page, 'Start').click();
  await pass(page, 0.1);
}

/** Taps the current word and waits out its translation. */
async function tapWord(page: Page, text: string): Promise<void> {
  await expectWord(page, text);
  await presented(page).click();
  await pass(page, 3.1);
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00') });
  await page.goto('/');
  await expect(button(page, 'Start')).toBeVisible();
  await page.clock.pauseAt(new Date('2026-01-01T01:00:00'));
});

test('reveals an untapped word, moves on, and brings it back', async ({ page }) => {
  const [missed, ...others] = words;
  await start(page);
  await expectWord(page, missed.placement.word1);
  await expect(translation(page)).toBeEmpty();

  await pass(page, 5.1);
  await expect(translation(page)).toHaveText(missed.placement.word2);
  await expect(page.locator('.status-line')).toHaveText('Noun · German: neuter');
  await pass(page, 3.1);

  for (const { placement } of others) await tapWord(page, placement.word1);
  await tapWord(page, missed.placement.word1);
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  await expect(page.getByText(`${total} of ${total} words known`)).toBeVisible();

  await button(page, 'Start again').click();
  await pass(page, 0.1);
  await expect(button(page, 'Start')).toBeFocused();
});

test('can show German first, and remembers that', async ({ page }) => {
  const [{ placement }] = words;
  await start(page, 'German');
  await expectWord(page, placement.word2);
  await presented(page).click();
  await pass(page, 0.1);
  await expect(translation(page)).toHaveText(placement.word1);

  await page.clock.resume();
  await page.reload();

  await expect(page.getByRole('radio', { name: 'German first' })).toBeChecked();
});

test('keeps the seen count after a reload, until reset', async ({ page }) => {
  await start(page);
  await expectWord(page, words[0].placement.word1);
  await page.clock.resume();
  await page.reload();
  const seen = () =>
    page.evaluate(() => localStorage.getItem('picture-words.progress') ?? 'nothing');
  expect(await seen()).toContain(`"${words[0].placement.id}":1`);

  page.once('dialog', (dialog) => dialog.accept());
  await button(page, 'Reset progress').click();

  expect(await seen()).toBe('nothing');
});

test('restarts a run by keyboard, after asking', async ({ page }) => {
  await start(page);
  await expectWord(page, words[0].placement.word1);
  await presented(page).click();
  await pass(page, 0.1);

  page.once('dialog', (dialog) => dialog.dismiss());
  await button(page, 'Restart').press('Enter');
  await expect(page.getByText(`1 of ${total} words known`)).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await button(page, 'Restart').press('Enter');
  await pass(page, 0.1);
  await expect(button(page, 'Start')).toBeFocused();

  await button(page, 'Start').press('Enter');
  await expectWord(page, words[0].placement.word1);
  await expect(page.getByText(`0 of ${total} words known`)).toBeVisible();
});

test('exits and returns by keyboard', async ({ page }) => {
  await button(page, 'Exit').press('Enter');
  await pass(page, 0.1);
  await expect(page.getByText('You can now close this tab.')).toBeVisible();
  await expect(button(page, 'Back')).toBeFocused();

  await page.keyboard.press('Enter');
  await pass(page, 0.1);
  await expect(button(page, 'Start')).toBeFocused();
});

test('pauses when the tab is hidden', async ({ page }) => {
  await start(page);
  await expectWord(page, words[0].placement.word1);

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await pass(page, 60);

  await expect(page.getByText('Paused')).toBeVisible();
  await expect(presented(page)).toHaveCount(0);
});

test('works by keyboard alone', async ({ page }) => {
  await button(page, 'Start').press('Enter');
  await expectWord(page, words[0].placement.word1);
  await expect(presented(page)).toBeFocused();

  await page.keyboard.press('Enter');
  await pass(page, 0.1);
  await expect(page.getByText(`1 of ${total} words known`)).toBeVisible();
  await pass(page, 3.1);

  await expectWord(page, words[1].placement.word1);
  await expect(presented(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await pass(page, 0.1);
  await expect(button(page, 'Resume')).toBeFocused();
  await page.keyboard.press('Enter');
  await expectWord(page, words[1].placement.word1);
  await expect(presented(page)).toBeFocused();
});

test('styles every button as text only', async ({ page }) => {
  const check = async () => {
    for (const element of await page.getByRole('button').all()) {
      await expect(element).toHaveCSS('border-top-width', '0px');
      await expect(element).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    }
  };
  await check();

  await start(page);
  await expectWord(page, words[0].placement.word1);
  await check();
});

const screens = [
  { name: 'the default screen', viewport: null },
  { name: 'a landscape phone', viewport: { width: 844, height: 390 } },
  { name: 'a narrow phone', viewport: { width: 320, height: 568 } },
  // Fonts differ between systems, so widen the letters to try longer labels.
  {
    name: 'a narrow phone with a wide font',
    viewport: { width: 320, height: 568 },
    spacing: '0.15em',
  },
];

for (const { name, viewport, spacing } of screens) {
  for (const first of ['English', 'German'] as const) {
    test(`keeps every word inside its picture, ${first} first, on ${name}`, async ({ page }) => {
      if (viewport) await page.setViewportSize(viewport);
      await start(page, first);
      if (spacing) await page.addStyleTag({ content: `figure * { letter-spacing: ${spacing}; }` });

      for (const { picture, placement } of words) {
        await expectWord(page, first === 'English' ? placement.word1 : placement.word2);
        const before = (await presented(page).boundingBox())!;
        await presented(page).click();
        await pass(page, 0.1);
        await expect(translation(page)).not.toBeEmpty();

        const frame = (await page.getByRole('img', { name: picture.alt }).boundingBox())!;
        const after = (await presented(page).boundingBox())!;
        const below = (await translation(page).locator('span').boundingBox())!;
        expect(after.y, `${placement.id} jumped`).toBeCloseTo(before.y, 0);
        expect(below.y, placement.id).toBeGreaterThanOrEqual(after.y + after.height - 1);
        for (const box of [after, below]) {
          expect(box.x, placement.id).toBeGreaterThanOrEqual(frame.x);
          expect(box.x + box.width, placement.id).toBeLessThanOrEqual(frame.x + frame.width);
          expect(box.y, placement.id).toBeGreaterThanOrEqual(frame.y);
          expect(box.y + box.height, placement.id).toBeLessThanOrEqual(frame.y + frame.height);
        }
        await pass(page, 3);
      }
    });
  }
}

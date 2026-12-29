import { expect, test, type Page } from '@playwright/test';
import { wordSet } from '../../scripts/word-set-data.ts';

const [firstPicture, secondPicture] = wordSet.pictures;
const totalWords = wordSet.pictures.flatMap((picture) => picture.placements).length;

const label = (page: Page, word: string) => page.getByRole('button', { name: word });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const position = (page: Page, text: string) => page.getByRole('navigation').getByText(text);

async function answer(page: Page, word: string, choice: 'Knew it' | 'Not yet'): Promise<void> {
  await label(page, word).click();
  await button(page, choice).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: firstPicture.title })).toBeVisible();
});

test('moves between pictures', async ({ page }) => {
  await expect(position(page, '1 of 3')).toBeVisible();
  await expect(button(page, 'Previous')).toHaveCount(0);

  await button(page, 'Next').click();
  await expect(page.getByRole('heading', { name: secondPicture.title })).toBeVisible();
  await expect(position(page, '2 of 3')).toBeVisible();

  await page.keyboard.press('ArrowLeft');
  await expect(position(page, '1 of 3')).toBeVisible();
});

test('brings a missed word back after the other pictures', async ({ page }) => {
  const [missed, ...others] = firstPicture.placements;
  await answer(page, missed.translation, 'Not yet');
  await expect(page.getByText('This word comes back later.')).toBeVisible();
  for (const other of others) await answer(page, other.translation, 'Knew it');
  for (const picture of wordSet.pictures.slice(1)) {
    await button(page, 'Next').click();
    for (const placement of picture.placements)
      await answer(page, placement.translation, 'Knew it');
  }

  await button(page, 'Next').click();

  await expect(position(page, '1 of 1')).toBeVisible();
  await answer(page, missed.translation, 'Knew it');
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  await expect(page.getByText(`${totalWords} of ${totalWords} words known`)).toBeVisible();

  await button(page, 'Start again').click();
  await expect(position(page, '1 of 3')).toBeVisible();
});

test('keeps the seen count after a reload, until reset', async ({ page }) => {
  const { translation } = firstPicture.placements[0];
  await answer(page, translation, 'Knew it');

  await page.reload();
  await expect(page.getByText(`0 of ${totalWords} words known`)).toBeVisible();
  await label(page, translation).click();
  await expect(page.getByText('Seen 2 times')).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await button(page, 'Reset progress').click();
  await label(page, translation).click();
  await expect(page.getByText('Seen 1 time')).toBeVisible();
});

test('works by keyboard alone', async ({ page }) => {
  const { word, translation } = firstPicture.placements[0];

  await page.keyboard.press('Tab');
  await expect(label(page, translation)).toBeFocused();
  await expect(page.getByText(word)).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(page.getByText(word)).toBeVisible();

  // Tab past the other labels, "Next" and nothing else to reach the answer.
  const knewIt = button(page, 'Knew it');
  for (let presses = 0; presses < 12; presses++) {
    if (await knewIt.evaluate((element) => element === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await page.keyboard.press('Enter');
  await expect(label(page, translation)).toBeFocused();
  await expect(page.getByText(`1 of ${totalWords} words known`)).toBeVisible();

  await page.keyboard.press('ArrowRight');
  await expect(position(page, '2 of 3')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(position(page, '1 of 3')).toBeVisible();
});

test('styles every button as text only', async ({ page }) => {
  await label(page, firstPicture.placements[0].translation).click();

  for (const element of await page.getByRole('button').all()) {
    await expect(element).toHaveCSS('border-top-width', '0px');
    await expect(element).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  }
});

async function expectLabelsClear(page: Page, picture: (typeof wordSet.pictures)[number]) {
  const image = page.getByRole('img', { name: picture.alt });
  await expect(image).toBeVisible();
  const frame = (await image.boundingBox())!;
  const boxes = [];
  for (const { translation: word } of picture.placements) {
    boxes.push({ word, ...(await label(page, word).boundingBox())! });
  }

  for (const [index, box] of boxes.entries()) {
    expect(box.x, box.word).toBeGreaterThanOrEqual(frame.x);
    expect(box.x + box.width, box.word).toBeLessThanOrEqual(frame.x + frame.width);
    expect(box.y, box.word).toBeGreaterThanOrEqual(frame.y);
    expect(box.y + box.height, box.word).toBeLessThanOrEqual(frame.y + frame.height);
    for (const other of boxes.slice(index + 1)) {
      const overlaps =
        box.x < other.x + other.width &&
        other.x < box.x + box.width &&
        box.y < other.y + other.height &&
        other.y < box.y + box.height;
      expect(overlaps, `${box.word} overlaps ${other.word}`).toBe(false);
    }
  }
}

const screens = [
  { name: 'the default screen', viewport: null },
  { name: 'a landscape phone', viewport: { width: 844, height: 390 } },
  { name: 'a narrow phone', viewport: { width: 320, height: 568 } },
];

for (const { name, viewport } of screens) {
  test(`keeps every label inside its picture and clear of the others on ${name}`, async ({
    page,
  }) => {
    if (viewport) await page.setViewportSize(viewport);

    for (const picture of wordSet.pictures) {
      await expect(page.getByRole('heading', { name: picture.title })).toBeVisible();
      await expectLabelsClear(page, picture);
      // "Not yet" adds a mark to each label, and never ends the round early.
      for (const { translation } of picture.placements) await answer(page, translation, 'Not yet');
      await expectLabelsClear(page, picture);
      await button(page, 'Next').click();
    }
  });
}

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { wordSet } from '../../scripts/word-set-data.ts';

test('the word file is up to date with its script', () => {
  const url = new URL('../../public/word-sets/word-set.json', import.meta.url);

  assert.deepEqual(
    JSON.parse(readFileSync(url, 'utf8')),
    wordSet,
    'Run `npm run generate:word-set`.',
  );
});

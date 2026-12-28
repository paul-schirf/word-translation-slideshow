// Writes public/word-sets/word-set.json, after checking it against the schema.
import { readFileSync, writeFileSync } from 'node:fs';
import { Ajv } from 'ajv';
import { findDuplicatePlacementIds } from '../src/app/core/models/word-set-rules.ts';
import { wordSet } from './word-set-data.ts';

const schemaUrl = new URL('../schemas/word-set.schema.json', import.meta.url);
const outputUrl = new URL('../public/word-sets/word-set.json', import.meta.url);

const ajv = new Ajv({ allErrors: true });
if (!ajv.validate(JSON.parse(readFileSync(schemaUrl, 'utf8')), wordSet)) {
  throw new Error(`Word set does not match the schema: ${ajv.errorsText()}`);
}
const duplicateIds = findDuplicatePlacementIds(wordSet);
if (duplicateIds.length > 0) {
  throw new Error(`Duplicate placement IDs: ${duplicateIds.join(', ')}`);
}
writeFileSync(outputUrl, `${JSON.stringify(wordSet, null, 2)}\n`);

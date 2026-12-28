// Turns the JSON Schema into plain JavaScript, so the browser does not ship the Ajv compiler.
import { readFileSync, writeFileSync } from 'node:fs';
import { Ajv } from 'ajv';
import standaloneCodeModule from 'ajv/dist/standalone/index.js';

const schemaUrl = new URL('../schemas/word-set.schema.json', import.meta.url);
const outputUrl = new URL(
  '../src/app/core/models/word-set-validator.generated.js',
  import.meta.url,
);

const ajv = new Ajv({ allErrors: true, code: { source: true, esm: true } });
const validate = ajv.compile(JSON.parse(readFileSync(schemaUrl, 'utf8')));
// Ajv's CommonJS typings do not describe the default export as Node loads it.
const standaloneCode = standaloneCodeModule as unknown as (
  instance: Ajv,
  validator: typeof validate,
) => string;
const code = standaloneCode(ajv, validate);

// Some schema keywords make Ajv emit require() calls, which the browser cannot run.
if (code.includes('require(')) {
  throw new Error('The generated validator needs require(). Change the schema to avoid that.');
}
writeFileSync(outputUrl, code);

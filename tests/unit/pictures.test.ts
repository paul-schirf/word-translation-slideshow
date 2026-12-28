// Checks every picture that ships with the app against the picture rules.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import { test } from 'node:test';
import { wordSet } from '../../scripts/word-set-data.ts';

const MAX_PICTURE_BYTES = 1024 * 1024;
const picturesUrl = new URL('../../public/word-sets/images/', import.meta.url);
const pictureFiles = readdirSync(picturesUrl);

function detectType(bytes: Buffer): 'jpeg' | 'png' | 'webp' | null {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpeg';
  if (bytes.subarray(0, 8).equals(Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'))) return 'png';
  const isRiff = bytes.toString('latin1', 0, 4) === 'RIFF';
  return isRiff && bytes.toString('latin1', 8, 12) === 'WEBP' ? 'webp' : null;
}

/** The names of the chunks that make up a WebP file. */
function webpChunkNames(bytes: Buffer): string[] {
  const names: string[] = [];
  for (let offset = 12; offset + 8 <= bytes.length;) {
    names.push(bytes.toString('latin1', offset, offset + 4));
    const size = bytes.readUInt32LE(offset + 4);
    offset += 8 + size + (size % 2); // chunks are padded to an even length
  }
  return names;
}

function hasMetadata(bytes: Buffer): boolean {
  if (detectType(bytes) === 'webp') {
    return webpChunkNames(bytes).some((name) => name === 'EXIF' || name === 'XMP ');
  }
  const markers = ['Exif\0\0', 'http://ns.adobe.com/xap/', 'eXIf', 'XML:com.adobe.xmp'];
  return markers.some((marker) => bytes.includes(marker, 0, 'latin1'));
}

test('the folder holds exactly the pictures the word set names', () => {
  assert.deepEqual(pictureFiles.toSorted(), wordSet.pictures.map(({ file }) => file).toSorted());
});

for (const file of pictureFiles) {
  const bytes = readFileSync(new URL(file, picturesUrl));

  test(`${file} is an allowed type that matches its extension`, () => {
    const expectedType = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp' }[
      extname(file)
    ];
    assert.ok(expectedType, 'extension is not allowed');
    assert.equal(detectType(bytes), expectedType);
  });

  test(`${file} is no larger than 1 MB`, () => {
    assert.ok(bytes.length <= MAX_PICTURE_BYTES, `${bytes.length} bytes`);
  });

  test(`${file} has no EXIF or XMP data`, () => {
    assert.equal(hasMetadata(bytes), false);
  });

  test(`${file} has the size the word set says`, () => {
    // Only the plain lossy WebP layout is read; add others when a picture needs them.
    assert.equal(webpChunkNames(bytes)[0], 'VP8 ');
    const picture = wordSet.pictures.find((candidate) => candidate.file === file);
    assert.deepEqual(
      { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff },
      { width: picture?.width, height: picture?.height },
    );
  });
}

test('the metadata check notices metadata', () => {
  assert.equal(hasMetadata(Buffer.from('\xff\xd8\xffExif\0\0', 'latin1')), true);
  assert.equal(hasMetadata(Buffer.from('RIFF\0\0\0\0WEBPEXIF\x02\0\0\0ab', 'latin1')), true);
});

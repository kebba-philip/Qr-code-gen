import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { generateQrCode } from './index.js';

test('generates a PNG QR code at the requested path', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'qr-code-gen-'));
  t.after(() => rm(directory, { recursive: true, force: true }));

  const outputPath = path.join(directory, 'code.png');
  const savedPath = await generateQrCode('https://example.com', outputPath);
  const image = await readFile(savedPath);

  assert.equal(savedPath, outputPath);
  assert.deepEqual(image.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
});

test('rejects empty text and non-PNG output paths', async () => {
  await assert.rejects(generateQrCode('  ', 'code.png'), {
    message: 'Text to encode must not be empty.',
  });
  await assert.rejects(generateQrCode('text', 'code.svg'), {
    message: 'The output file must use the .png extension.',
  });
});

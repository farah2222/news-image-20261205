// news-image-20261205 entry (Node 22, standard library only).
// The entry is the finished front page in entry.png beside this file; this
// program copies it byte-for-byte to the output directory, so both runs write
// identical bytes and no network is needed.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const here = fileURLToPath(new URL('.', import.meta.url));
const src = join(here, 'entry.png');

// Validate the finished front page before anything is written: the image
// must be a PNG of exactly 1024x1024 pixels and at most 1 MiB. A corrupt,
// truncated, or wrong-sized input fails loudly instead of producing a bad
// entry, so a broken entry.png can never slip through silently.
function validateEntryPng(data: Buffer): void {
  if (data.length > 1048576) {
    throw new Error(`entry.png is ${data.length} bytes (max 1048576)`);
  }
  const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (data.length < 24 || !pngSig.every((v, i) => data[i] === v)) {
    throw new Error('entry.png is not a PNG');
  }
  if (data.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('entry.png is missing its IHDR chunk');
  }
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    throw new Error(`entry.png is ${width}x${height} pixels (expected 1024x1024)`);
  }
  // A truncated file still has a valid header, so also require the file to
  // end with a complete IEND chunk (zero length, type 'IEND'). Any cut-off
  // copy fails this check instead of shipping a half-written image.
  const iend = data.subarray(data.length - 12);
  if (iend.readUInt32BE(0) !== 0 || iend.toString('ascii', 4, 8) !== 'IEND') {
    throw new Error('entry.png is truncated (missing IEND chunk)');
  }
}

// Create the output directory if it is missing, then clear only its contents:
// the directory itself is never removed.
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

// Read and validate the entry first: an invalid image aborts the run with
// a clear error before anything is written to the output directory.
const entry = readFileSync(src);
validateEntryPng(entry);

copyFileSync(src, join(outDir, 'entry.png'));


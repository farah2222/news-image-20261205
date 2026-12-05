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

// Create the output directory if it is missing, then clear only its contents:
// the directory itself is never removed.
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

copyFileSync(src, join(outDir, 'entry.png'));

// Local gate check, reported on stderr only: the picture must be a PNG of at
// most 1 MiB and at most 1024 by 1024 pixels.
const head = readFileSync(src).subarray(0, 24);
const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = pngSig.every((v, i) => head[i] === v);
if (!isPng) {
  console.error('main.ts: entry.png is not a PNG');
} else {
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  const bytes = readFileSync(src).length;
  if (bytes > 1048576) console.error(`main.ts: entry.png is ${bytes} bytes (max 1048576)`);
  if (width > 1024 || height > 1024) console.error(`main.ts: entry.png is ${width}x${height} pixels (max 1024x1024)`);
}

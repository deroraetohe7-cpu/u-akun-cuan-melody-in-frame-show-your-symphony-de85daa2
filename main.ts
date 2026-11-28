// Melody in Frame: Show Your SYMPHONY Prelude Notes (program/v1, Node 22, no dependencies).
//
// The entry is one image of the "Your Melody" section: eight notes (C E G A G E D C)
// on a staff with their names, and Melody No. 042, the Prelude Pass number, framed
// as a SYMPHONY Prelude card. The image is rendered deterministically from the
// melody.html source in this repository (HTML/SVG -> PNG, 1024x1024) and shipped
// here as entry.png; this program copies it to the graded output and refuses to
// write anything that fails the gate, so a bad asset can never be submitted.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts   (outside the grader, stands in for /output)

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(here, 'entry.png');
const target = join(out, 'entry.png');

// The gate: a whole PNG, at most 1 MiB (1,048,576 bytes) and 1024 by 1024 pixels.
const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;

if (!existsSync(source)) {
  process.stderr.write('melody in frame: entry.png is missing from the repository\n');
  process.exit(1);
}

const bytes = readFileSync(source);
if (bytes.length > MAX_BYTES) {
  process.stderr.write(`melody in frame: entry.png is ${bytes.length} bytes, over the 1 MiB gate\n`);
  process.exit(1);
}

// PNG magic, then width and height out of the IHDR chunk.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (bytes.length < 33 || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  process.stderr.write('melody in frame: entry.png is not a whole PNG\n');
  process.exit(1);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  process.stderr.write(`melody in frame: entry.png is ${width}x${height}, over the 1024x1024 gate\n`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
copyFileSync(source, target);
const written = statSync(target).size;

process.stdout.write(
  `melody in frame: wrote ${target} (${width}x${height}, ${written} bytes) — ` +
    `Your Melody, eight notes C E G A G E D C, Melody No. 042\n`,
);

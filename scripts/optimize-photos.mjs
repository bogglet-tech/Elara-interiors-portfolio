// Shrinks raw project photos so the repo, the build and the deploy stay light.
//
//   project-originals/<project-slug>/*.jpg   (raw camera files, 5 to 10 MB each, NOT committed)
//        ↓  npm run photos
//   src/assets/projects/<project-slug>/*.jpg (max 2200px, ~300 to 600 KB each, committed)
//
// Astro then turns those into AVIF/WebP at several widths during `npm run build`.
// Re-running is cheap: photos that are already converted are skipped (use --force to redo them).

import { mkdir, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'project-originals');
const OUT = path.join(root, 'src', 'assets', 'projects');

const MAX_EDGE = 2200; // long edge in px: plenty for a full-screen lightbox on a 4K monitor
const QUALITY = 80;
const EXT = /\.(jpe?g|png|webp|tiff?)$/i;
const force = process.argv.includes('--force');

const kb = (n) => `${Math.round(n / 1024).toLocaleString('en-IN')} KB`;
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

if (!existsSync(SRC)) {
  console.log(`Nothing to do: create "${path.relative(root, SRC)}/<project-slug>/" and paste the photos in there.`);
  process.exit(0);
}

let before = 0;
let after = 0;
let done = 0;
let skipped = 0;

const projects = (await readdir(SRC, { withFileTypes: true })).filter((d) => d.isDirectory());

for (const dir of projects) {
  const inDir = path.join(SRC, dir.name);
  const outDir = path.join(OUT, dir.name);
  const files = (await readdir(inDir)).filter((f) => EXT.test(f));
  if (!files.length) continue;
  await mkdir(outDir, { recursive: true });
  console.log(`\n${dir.name} (${files.length} photos)`);

  const used = new Set();
  for (const file of files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))) {
    let name = slugify(file) || 'photo';
    while (used.has(name)) name += '-x';
    used.add(name);

    const input = path.join(inDir, file);
    const output = path.join(outDir, `${name}.jpg`);
    const inStat = await stat(input);

    if (!force && existsSync(output) && (await stat(output)).mtimeMs >= inStat.mtimeMs) {
      skipped++;
      continue;
    }

    await sharp(input, { failOn: 'none' })
      .rotate() // honour the camera's EXIF orientation, then drop the metadata
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toFile(output);

    const outSize = (await stat(output)).size;
    before += inStat.size;
    after += outSize;
    done++;
    console.log(`  ${file.padEnd(36)} ${kb(inStat.size).padStart(10)}  →  ${kb(outSize).padStart(8)}`);
  }
}

console.log(`\nConverted ${done}, skipped ${skipped} already done.`);
if (done) console.log(`Total ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB`);

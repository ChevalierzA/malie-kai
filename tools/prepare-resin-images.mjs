// Run node tools/prepare-resin-images.mjs after replacing a resin original or
// changing its declared dimensions in data/resin.json. Sharp is a development
// dependency only (tested with 0.35.5). Ordinary page builds need no packages.
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
import {resinWidths, thumbWidth, variantFile} from './resin.mjs';

const sharp = createRequire(import.meta.url)('sharp');
const root = path.resolve(import.meta.dirname, '..');
const dir = path.join(root, 'dist/assets/images');
const {views, concepts} = JSON.parse(await readFile(path.join(root, 'data/resin.json'), 'utf8'));
const originals = [...views, ...concepts];
const names = new Set(originals.map(v => v.file.toLowerCase()));
const jobs = [];
for (const view of originals) {
  if (!/^resin-[a-z0-9-]+\.(webp|jpe?g)$/i.test(view.file)) throw Error('Invalid original: ' + view.file);
  const input = path.join(dir, view.file);
  const {width, height} = await sharp(input).metadata();
  if (width !== (view.width || 1536) || height !== (view.height || 1024)) {
    throw Error('Update the dimensions in data/resin.json for ' + view.file);
  }
  const sizes = views.includes(view) ? [thumbWidth, ...resinWidths] : resinWidths;
  for (const w of sizes) {
    const file = variantFile(view, w);
    if (w >= width || names.has(file.toLowerCase())) throw Error('Invalid derivative: ' + file);
    names.add(file.toLowerCase());
    jobs.push({input, file, w});
  }
}

// Each derivative starts from the original. Width-only resizing retains the
// whole photograph, including the edges of the frame and all inscriptions.
for (const {input, file, w} of jobs) {
  const info = await sharp(input).resize({width: w, withoutEnlargement: true})
    .webp({quality: 85, effort: 6}).toFile(path.join(dir, file));
  console.log(`${file}  ${info.width}×${info.height}  ${info.size} bytes`);
}

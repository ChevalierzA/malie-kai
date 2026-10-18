import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const sharp = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const root = path.resolve(import.meta.dirname, '..');
// Same originals and dimensions as prepare-assets.mjs. Keep existing WebP fallbacks.
// No crop, generated content, or palette changes; full chroma preserves fine detail.
const images = [
  ['hero', 'asset-work/hero-scene.png', [800, 1280, 1630]],
  ['christmas', 'source-assets/Christmas.webp', [480, 800, 1024]],
  ['ocean', 'source-assets/Hawaii.webp', [800, 1024]]
];
for (const [name, source, widths] of images) {
  for (const width of widths) {
    const file = path.join(root, 'dist/assets/images', `${name}-${width}.avif`);
    await sharp(path.join(root, source)).resize({width, withoutEnlargement:true})
      .avif({quality:60, effort:6, chromaSubsampling:'4:4:4'}).toFile(file);
    console.log(`${path.basename(file)}: ${(await fs.stat(file)).size} bytes`);
  }
}

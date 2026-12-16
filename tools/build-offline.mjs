// Build a portable copy without touching the production tree. Use a fresh folder
// so old release files cannot accidentally be included.
import fs from 'node:fs/promises';
import path from 'node:path';
const source = path.resolve(import.meta.dirname, '../dist');
const dest = path.resolve(process.argv[2] || 'offline');
await fs.mkdir(dest);
await fs.cp(source, dest, {recursive: true});
const pages = (await fs.readdir(dest,{recursive:true})).filter(f => f.endsWith('.html'));
for (const file of pages) {
 const folder = path.posix.dirname(file.replaceAll('\\','/'));
 const full = path.join(dest, file);
 let html = await fs.readFile(full,'utf8');
 html = html.replace(/<link rel="preload" as="font"[^>]+>/g,'');
 // Restore .html links and relative 404 assets, leaving absolute metadata alone.
 html = html.replace(/(href|src)="\/([^?#"]*)([?#][^"]*)?"/g, (_, attr, pathname, suffix = '') => {
  const name = pathname || 'index';
  const target = path.posix.extname(name) ? name : name + '.html';
  return `${attr}="${path.posix.relative(folder, target)}${suffix}"`;
 });
 await fs.writeFile(full, html);
}
const cssFile = path.join(dest,'styles.css');
let css = await fs.readFile(cssFile,'utf8');
for (const name of ['alike','manrope']) {
 const file = 'assets/fonts/' + name + '.woff2';
 css = css.replace(file,'data:font/woff2;base64,' + await fs.readFile(path.join(dest,file),'base64'));
}
await fs.writeFile(cssFile,css);
console.log('Created portable copy at', dest);

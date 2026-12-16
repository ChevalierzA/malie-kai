import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const sharp = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'dist/assets');
const provenance = path.join(root, 'asset-work/image-metadata');
await fs.mkdir(provenance, {recursive:true});
async function saveOrigin(file, prompt) {
 const record = {prompt: prompt.trim(), createdAt: new Date().toISOString()};
 await fs.writeFile(path.join(provenance, path.basename(file) + '.json'), JSON.stringify(record, null, 2));
}
await fs.mkdir(path.join(out, 'images'), {recursive:true});
await fs.mkdir(path.join(out, 'fonts'), {recursive:true});
const entries = [
 ['christmas','source-assets/Christmas.webp',[480,800,1024]],
 ['birthday','source-assets/birthday.webp',[480,800,1122]],
 ['halloween','source-assets/halloween.webp',[480,800,1024]],
 ['thanksgiving','source-assets/Thanksgiving.webp',[480,800,1122]],
 ['ocean','source-assets/Hawaii.webp',[800,1024]],
 ['hero','asset-work/hero-scene.png',[800,1280,1630],'asset-work/hero-scene.prompt.txt'],
 ['story','asset-work/story-scene.png',[640,1000,1286],'asset-work/story-scene.prompt.txt'],
 ['story-editorial','asset-work/story-editorial.png',[640,1000,1536],'asset-work/story-editorial.prompt.txt'],
 ['dinosaur','asset-work/dinosaur-lifestyle.png',[480,800,1024],'asset-work/dinosaur-lifestyle-prompt.txt'],
 ['school','asset-work/school-lifestyle.png',[480,800,1024],'asset-work/school-lifestyle-prompt.txt']
];
const results=[];
for(const [name,relative,widths,promptFile] of entries){
 const src=path.join(root,relative);
 try {await fs.access(src);} catch {console.log('Pending: '+relative);continue;}
 const origin=promptFile?await fs.readFile(path.join(root,promptFile),'utf8'):'Original user-supplied Malie Kai.zip asset: '+relative+'. Only responsive resizing and WebP compression; product content unchanged.';
 for(const width of widths){
  const dest=path.join(out,'images',name+'-'+width+'.webp');
  await sharp(src).resize({width,withoutEnlargement:true}).webp({quality:83,effort:6}).toFile(dest);
  await saveOrigin(dest,origin);
  results.push({file:path.basename(dest),bytes:(await fs.stat(dest)).size});
 }
}
const logo=path.join(out,'images/logo.webp');
await fs.copyFile(path.join(root,'source-assets/logo.webp'),logo);
await saveOrigin(logo,'Original unmodified Malie Kai logo.webp from the user-supplied archive.');
await sharp(path.join(root,'source-assets/logo.webp')).resize(64,64).png().toFile(path.join(out,'images/favicon.png'));
await saveOrigin(path.join(out,'images/favicon.png'),'Original user-supplied Malie Kai logo resized to 64px as a favicon.');
const requests=[
 ['alike','https://fonts.googleapis.com/css2?family=Alike&display=swap'],
 ['manrope','https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600&display=swap']
];
for(const [name,url] of requests){
 const fontFile=path.join(out,'fonts',name+'.woff2');
 try{await fs.access(fontFile);continue;}catch{}
 const css=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'}}).then(r=>{if(!r.ok)throw Error('Font CSS '+r.status);return r.text()});
 const urls=[...css.matchAll(/url\((https:[^)]+)\)/g)].map(x=>x[1]);
 const bytes=await fetch(urls.at(-1)).then(r=>{if(!r.ok)throw Error('Font download '+r.status);return r.arrayBuffer()});
 await fs.writeFile(fontFile,Buffer.from(bytes));
 await fs.writeFile(path.join(root,'asset-work',name+'-font-source.txt'),url+'\n'+urls.at(-1)+'\n');
}
await fs.writeFile(path.join(root,'asset-work/optimized-assets.json'),JSON.stringify(results,null,2));
console.log(JSON.stringify({images:results.length,totalImageBytes:results.reduce((a,b)=>a+b.bytes,0),fonts:'self-hosted'}));


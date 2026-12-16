import fs from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../dist');
const files = [];
async function walk(dir) { for (const e of await fs.readdir(dir,{withFileTypes:true})) { const p=path.join(dir,e.name); if(e.isDirectory()) await walk(p); else files.push(p); } }
await walk(root);
const errors=[];
const origin = 'https://maliekai.net';
const canonical = [];
let references=0;
for(const file of files.filter(f=>f.endsWith('.html'))) {
 const html=await fs.readFile(file,'utf8');
 if((html.match(/<h1\b/g)||[]).length!==1) errors.push(file+': expected one h1');
 if(!html.includes('<html lang="en">')) errors.push(file+': missing language');
 if(!/<meta name="description" content="[^"]+"/.test(html)) errors.push(file+': missing description');
 const name=path.relative(root,file).split(path.sep).join('/');
 if(name==='404.html'){
  if(!html.includes('<meta name="robots" content="noindex">')||html.includes('rel="canonical"'))errors.push('404 must be noindex without a canonical');
 }else{
  const url=origin+'/'+(name==='index.html'?'':name.slice(0,-5));
  canonical.push(url);
  if(!html.includes(`rel="canonical" href="${url}"`)||!html.includes(`property="og:url" content="${url}"`))errors.push(name+': canonical mismatch');
  const image=html.match(/property="og:image" content="([^"]+)"/)?.[1];
  if(!image?.startsWith(origin+'/assets/images/')||!files.includes(path.join(root,image.slice(origin.length)))||
      !/property="og:image:alt" content="[^"]+"/i.test(html))errors.push(name+': missing share image or description');
 }
 const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
 refs.push(...[...html.matchAll(/srcset="([^"]+)"/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().split(/\s+/)[0])));
 for(const ref of refs){
  if(/^(https?:|mailto:|data:)/.test(ref))continue;
  const [pathAndQuery,hash]=ref.split('#');
  const rel=pathAndQuery.split('?')[0];
  if(rel.endsWith('.html'))errors.push(path.relative(root,file)+': use a clean URL for '+ref);
  let target=rel?(rel.startsWith('/')?path.join(root,rel):path.resolve(path.dirname(file),rel)):file;
  if(rel && !path.extname(target))target=rel==='/' ? path.join(root,'index.html') : target+'.html';
  try {const contents=await fs.readFile(target);references++;if(hash&&target.endsWith('.html')&&!contents.toString().includes(`id="${hash}"`))errors.push(ref+': missing anchor');}catch{errors.push(path.relative(root,file)+': missing '+ref);}
 }
}
const sitemap=await fs.readFile(path.join(root,'sitemap.xml'),'utf8');
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
if(canonical.length!==9||urls.sort().join()!==canonical.sort().join())errors.push('Sitemap does not match content pages');
if(!(await fs.readFile(path.join(root,'robots.txt'),'utf8')).includes('Sitemap: '+origin+'/sitemap.xml'))errors.push('Missing sitemap in robots.txt');
if(files.some(f=>/\.(webp|png|jpe?g)\.json$/i.test(f)))errors.push('Keep image provenance outside dist');
for(const file of files.filter(f=>f.endsWith('.woff2'))){const b=await fs.readFile(file);if(b.toString('ascii',0,4)!=='wOF2')errors.push(file+': invalid WOFF2 header');}
const report={htmlPages:files.filter(f=>f.endsWith('.html')).length,references,errors,totalBytes:(await Promise.all(files.map(f=>fs.stat(f)))).reduce((s,x)=>s+x.size,0)};
console.log(JSON.stringify(report,null,2));
if(errors.length)process.exitCode=1;

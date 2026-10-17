import fs from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../dist');
const files = [];
async function walk(dir) { for (const e of await fs.readdir(dir,{withFileTypes:true})) { const p=path.join(dir,e.name); if(e.isDirectory()) await walk(p); else files.push(p); } }
await walk(root);
const errors=[];
let references=0;
for(const file of files.filter(f=>f.endsWith('.html'))) {
 const html=await fs.readFile(file,'utf8');
 if((html.match(/<h1\b/g)||[]).length!==1) errors.push(file+': expected one h1');
 if(!html.includes('<html lang="en">')) errors.push(file+': missing language');
 if(!/<meta name="description" content="[^"]+"/.test(html)) errors.push(file+': missing description');
 const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
 refs.push(...[...html.matchAll(/srcset="([^"]+)"/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().split(/\s+/)[0])));
 for(const ref of refs){
  if(/^(https?:|mailto:|data:)/.test(ref))continue;
  const [pathAndQuery,hash]=ref.split('#');
  const rel=pathAndQuery.split('?')[0];
  const target=rel?(rel.startsWith('/')?path.join(root,rel):path.resolve(path.dirname(file),rel)):file;
  try {const contents=await fs.readFile(target);references++;if(hash&&target.endsWith('.html')&&!contents.toString().includes(`id="${hash}"`))errors.push(ref+': missing anchor');}catch{errors.push(path.relative(root,file)+': missing '+ref);}
 }
}
for(const file of files.filter(f=>f.endsWith('.woff2'))){const b=await fs.readFile(file);if(b.toString('ascii',0,4)!=='wOF2')errors.push(file+': invalid WOFF2 header');}
const report={htmlPages:files.filter(f=>f.endsWith('.html')).length,references,errors,totalBytes:(await Promise.all(files.map(f=>fs.stat(f)))).reduce((s,x)=>s+x.size,0)};
console.log(JSON.stringify(report,null,2));
if(errors.length)process.exitCode=1;

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseline = path.resolve(project, '../.taste-skill/accordion-baseline');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2', '.json':'application/json' };
const page = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Malie Kai · Accordion Gallery 前后对比</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f7f4ef;color:#243f34;font:15px/1.5 system-ui,sans-serif}header{padding:16px 24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap}h1{font-size:19px;margin:0}p{margin:0}nav{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}button,a{font:inherit;color:inherit;min-height:42px;padding:9px 14px;background:#e4e8df;border:0;border-radius:8px;text-decoration:none;cursor:pointer}button[aria-pressed=true]{background:#243f34;color:#fffdf7}button:focus-visible,a:focus-visible{outline:3px solid #956033;outline-offset:3px}main{background:#fffdf7}iframe{display:block;width:100%;height:calc(100vh - 126px);border:0;min-height:540px}.note{padding:0 24px 14px;font-size:13px}#status{font-weight:600}@media(max-width:700px){header{padding:12px 16px;gap:12px}nav{margin:0}iframe{height:75vh}.note{padding:0 16px 12px}}</style>
<header><h1>Malie Kai · Accordion Gallery 对比</h1><nav aria-label="预览控制"><button data-mode="before" aria-pressed="false">修改前</button><button data-mode="after" aria-pressed="true">修改后</button><button id="replay">重新查看</button><button id="collection">查看产品展示</button><a href="/after/#collection" target="_blank" rel="noopener">独立预览</a></nav></header>
<p class="note"><span id="status">修改后</span> · Collection：修改前为记忆相册，修改后为折叠画廊。使用相同的六款产品素材、品牌配色及字体。</p>
<main><iframe id="preview" title="Malie Kai 网站预览" src="/after/#collection"></iframe></main>
<script>let mode='after';const frame=document.querySelector('#preview');document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.mode;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelector('#status').textContent=button.textContent;frame.src='/'+mode+'/#collection'}));document.querySelector('#replay').addEventListener('click',()=>{frame.src='/'+mode+'/?replay='+Date.now()+'#collection'});document.querySelector('#collection').addEventListener('click',()=>{const section=frame.contentDocument?.querySelector('#collection');if(section)section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});</script></html>`;

http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/') {res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(page);}
    const match = url.pathname.match(/^\/(before|after)\/(.*)$/);
    if (!match) {res.writeHead(404);return res.end('Not found');}
    const root = match[1] === 'before' ? baseline : path.join(project,'dist');
    let file = path.resolve(root, decodeURIComponent(match[2] || 'index.html'));
    if (!file.startsWith(root + path.sep)) {res.writeHead(403);return res.end('Forbidden');}
    if ((await fs.stat(file)).isDirectory()) file=path.join(file,'index.html');
    const content=await fs.readFile(file);
    res.writeHead(200, {'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(content);
  } catch {res.writeHead(404);res.end('Not found');}
}).listen(52191,'127.0.0.1',()=>console.log('Accordion Gallery comparison: http://127.0.0.1:52191/'));

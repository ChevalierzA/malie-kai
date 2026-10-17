import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const project = path.resolve(import.meta.dirname, '..');
const baseline = path.resolve(project, '../.taste-skill/fade-content-baseline');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2' };
const page = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Malie Kai · Focus 动效对比</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f7f4ef;color:#243f34;font:15px/1.5 system-ui,sans-serif}header{padding:14px 22px;display:flex;align-items:center;gap:16px;flex-wrap:wrap}h1{font-size:18px;margin:0}nav{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}button,a{font:inherit;color:inherit;min-height:44px;padding:9px 14px;background:#e4e8df;border:0;border-radius:8px;text-decoration:none;cursor:pointer}button[aria-pressed=true]{background:#243f34;color:#fffdf7}button:focus-visible,a:focus-visible{outline:3px solid #956033;outline-offset:3px}p{margin:0;padding:0 22px 14px;font-size:13px}iframe{display:block;width:100%;height:calc(100dvh - 120px);border:0;min-height:480px}@media(max-width:700px){nav{margin:0}header{padding:12px 16px}p{padding:0 16px 12px}}</style>
<header><h1>Malie Kai · Focus 动效对比</h1><nav aria-label="预览控制"><button data-mode="before" aria-pressed="false">修改前</button><button data-mode="after" aria-pressed="true">修改后</button><button id="replay">重播首屏</button><a href="/after/" target="_blank" rel="noopener">独立预览</a></nav></header>
<p>修改前：原有首屏入场。修改后：轻量聚焦淡入，桌面 0.8 秒、手机 0.45 秒；向下滚动查看各区块。布局、字体与素材保持一致。</p>
<iframe id="preview" title="Malie Kai 网站动效预览" src="/after/"></iframe>
<script>let mode='after';const frame=document.querySelector('#preview');document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.mode;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));frame.src='/'+mode+'/'}));document.querySelector('#replay').addEventListener('click',()=>{frame.src='/'+mode+'/?replay='+Date.now()});</script></html>`;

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
    res.writeHead(200, {'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(await fs.readFile(file));
  } catch {res.writeHead(404);res.end('Not found');}
}).listen(52192,'127.0.0.1',()=>console.log('Focus motion comparison: http://127.0.0.1:52192/'));

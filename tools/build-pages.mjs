import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..');
const products = JSON.parse(await fs.readFile(path.join(root, 'data/products.json'), 'utf8'));
const dist = path.join(root, 'dist');
const assetVersions = Object.fromEntries(await Promise.all(['styles.css','home-hero.css','app.js','collection.css','collection.js','fade-content.js','story-delight.js','ocean-expand.css','ocean-expand.js'].map(async file =>
 [file, createHash('sha256').update(await fs.readFile(path.join(dist,file))).digest('hex').slice(0,12)]
)));
const versionAssets = html => html.replace(/((?:src|href)=")([^"]+)(")/g, (match, start, url, end) => {
 const version = assetVersions[url.split('/').at(-1)];
 return version ? `${start}${url}?v=${version}${end}` : match;
});
const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const logo = prefix => `<span class="brand-crop"><img src="${prefix}assets/images/logo.webp" width="512" height="512" alt="Malie Kai" decoding="async"></span>`;
function circularLogo(home) {
 const text = 'Malie Kai';
 const glyphs = Array.from(text);
 // A visible static ring also works before JavaScript or when it is unavailable.
 const letters = Array.from({length:2}, (_, copy) => glyphs.map((letter, i) => `<span class="circular-text__letter" style="transform:rotate(${-110 + copy * 180 + i * 19}deg)"><span>${letter === ' ' ? '&nbsp;' : letter}</span></span>`).join('')).join('');
 return `<div class="footer-brand"><a class="circular-text" href="${home || '#top'}" aria-label="Malie Kai home" draggable="false" data-spin-duration="8" data-hover-tilt="30" data-letter-spacing="0.15" data-start-angle="-110" data-repeat="2"><span class="circular-text__tilt" aria-hidden="true"><span class="circular-text__line"></span><span class="circular-text__ring">${letters}</span></span></a><button class="circular-text__pause" type="button" aria-label="Pause logo animation" title="Pause logo animation" hidden><svg class="pause-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 7v10M15 7v10"/></svg><svg class="play-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 9 6-9 6Z"/></svg></button></div>`;
}
function head(title, description, prefix='', motion=false) {
 const storyMotion = motion ? '<link rel="stylesheet" href="home-hero.css"><script src="story-delight.js" defer></script><link rel="stylesheet" href="ocean-expand.css"><script src="ocean-expand.js" defer></script>' : '';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f7f4ef"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><link rel="icon" type="image/png" href="${prefix}assets/images/favicon.png"><link rel="preload" as="font" type="font/woff2" href="${prefix}assets/fonts/alike.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="${prefix}assets/fonts/manrope.woff2" crossorigin><link rel="stylesheet" href="${prefix}styles.css"><script src="${prefix}app.js" defer></script><link rel="stylesheet" href="${prefix}circular-text.css"><script src="${prefix}circular-text.js" defer></script><script src="${prefix}assets/vendor/gsap/gsap.min.js" defer></script><script src="${prefix}assets/vendor/gsap/ScrollTrigger.min.js" defer></script><script src="${prefix}fade-content.js" defer></script>${motion ? '<link rel="stylesheet" href="collection.css"><script src="assets/vendor/gsap/SplitText.min.js" defer></script><script src="motion.js" defer></script><script src="collection.js" defer></script><link rel="stylesheet" href="staggered-menu.css"><script src="staggered-menu.js" defer></script>' : ''}${storyMotion}</head>`;
}
const menuIcon = '<span class="sm-icon" aria-hidden="true"><span></span><span></span></span>';
function staggeredMenu() {
 const items = [['The collection','#collection'],['Made for memories','#story'],['Our ocean promise','#ocean']];
 return `<dialog id="site-menu" class="sm-dialog" aria-label="Site navigation"><div class="sm-scrim" aria-hidden="true"></div><div class="sm-prelayers" aria-hidden="true"><div class="sm-prelayer"></div><div class="sm-prelayer"></div></div><div class="sm-panel"><nav aria-label="Main navigation"><ul class="sm-panel-list">${items.map(([label,href])=>`<li><a class="sm-panel-item" href="${href}"><span class="sm-label-mask"><span class="sm-panel-itemLabel">${label}</span></span>${arrow}</a></li>`).join('')}</ul></nav></div><button class="sm-close" type="button" aria-label="Close menu" autofocus><span class="sm-toggle-textWrap" aria-hidden="true"><span class="sm-toggle-textInner"><span>Menu</span><span>Close</span></span></span>${menuIcon}</button></dialog>`;
}
function header(prefix='', home='', staggered=false, frame='') {
 if (staggered) return `<a class="skip-link" href="#main">Skip to content</a><header class="site-header sm-header"><a class="brand" href="#top" aria-label="Malie Kai home">${logo(prefix)}</a><button class="sm-trigger" type="button" aria-label="Open menu" aria-haspopup="dialog" aria-expanded="false" aria-controls="site-menu" hidden><span>Menu</span>${menuIcon}</button><nav class="primary-nav sm-fallback" aria-label="Main navigation"><a href="#collection">The collection</a><a href="#story">Made for memories</a><a href="#ocean">Our ocean promise</a></nav></header>${staggeredMenu()}`;
 return `<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><a class="brand" href="${home || '#top'}" aria-label="Malie Kai home">${logo(prefix)}</a><button class="menu-toggle" type="button" aria-controls="primary-nav" aria-expanded="false"><span>Menu</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></button><nav id="primary-nav" class="primary-nav" aria-label="Main navigation"><a href="${home}${frame ? '?frame='+frame : ''}#collection">The collection</a><a href="${home}#story">Made for memories</a><a href="${home}#ocean">Our ocean promise</a></nav></header>`;
}
function footer(prefix='', home='', frame='') {
 return `<footer id="footer" class="site-footer">${circularLogo(home)}<nav aria-label="Footer navigation"><a href="${home}${frame ? '?frame='+frame : ''}#collection">The collection</a><a href="${home}#story">Made for memories</a><a href="${home}#ocean">Our ocean promise</a></nav><small>© 2026 Malie Kai</small></footer>`;
}
function productImage(p, prefix='', sizes='(max-width: 600px) 43vw, 24vw', eager=false) {
 return `<img src="${prefix}assets/images/${p.image}-800.webp" srcset="${prefix}assets/images/${p.image}-480.webp 480w, ${prefix}assets/images/${p.image}-800.webp 800w, ${prefix}assets/images/${p.image}-${p.maxWidth}.webp ${p.maxWidth}w" sizes="${sizes}" width="${p.width}" height="${p.height}" alt="${esc(p.alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
}
function galleryPanel(p, i) {
 return `<li class="ag-panel" data-frame="${p.slug}"><div class="ag-media">${productImage(p,'','(max-width: 700px) 88vw, 38vw')}</div><button class="ag-toggle" type="button" aria-label="Show ${esc(p.name)} frame" aria-controls="gallery-caption-${i}"><span class="ag-closed-label" aria-hidden="true">${p.name}</span></button><div class="ag-caption" id="gallery-caption-${i}"><h3>${p.name}</h3><a href="frames/${p.slug}.html" aria-label="Explore ${esc(p.name)}">Explore ${arrow}</a></div></li>`;
}
const story = `<section id="story" class="story" aria-labelledby="story-heading">
  <div class="story-intro">
    <h2 id="story-heading"><span>The same occasion.</span><span>A new memory.</span></h2>
    <p>A birthday smile. A Halloween costume.<br class="story-break"> Another Christmas together.</p>
  </div>
  <figure class="story-composition">
    <div class="story-photo">
      <img src="assets/images/story-editorial-1536.webp" srcset="assets/images/story-editorial-640.webp 640w, assets/images/story-editorial-1000.webp 1000w, assets/images/story-editorial-1536.webp 1536w" sizes="(max-width: 960px) 88vw, (min-width: 1535px) 1012px, 66vw" width="1536" height="1024" alt="A green dinosaur keepsake frame with five photo spaces on a sunlit wooden table" loading="lazy" decoding="async">
      <svg class="story-years" viewBox="0 0 1536 1024" aria-hidden="true" focusable="false">
        <rect x="391" y="387" width="177" height="130" rx="7"/>
        <rect x="835" y="388" width="169" height="128" rx="7"/>
        <rect x="615" y="485" width="172" height="118" rx="7"/>
        <rect x="388" y="587" width="153" height="104" rx="7"/>
        <rect x="870" y="586" width="143" height="116" rx="7"/>
      </svg>
    </div>
    <div class="story-note">
      <h3>Five photos.<br>One growing story.</h3>
      <p>Bring a favorite moment from each year into view, and see how much changes along the way.</p>
      <a class="story-link" href="frames/dinosaur.html">Explore the dinosaur design <span>${arrow}</span></a>
    </div>
    <figcaption>Concept scene · “Leo” is an example name</figcaption>
  </figure>
</section>`;
const home = `${head('Malie Kai — Keep the moments that matter', 'Keepsake photo frames for the celebrations and little milestones that become your family’s story. Discover the Malie Kai collection.','',true)}<body id="top" class="home-page">${header('','',true)}<main id="main"><section class="hero" aria-labelledby="hero-heading"><picture class="hero-picture"><source media="(max-width: 700px)" srcset="assets/images/christmas-480.webp 480w, assets/images/christmas-800.webp 800w" sizes="100vw"><img src="assets/images/hero-1630.webp" srcset="assets/images/hero-800.webp 800w, assets/images/hero-1280.webp 1280w, assets/images/hero-1630.webp 1630w" sizes="100vw" width="1630" height="965" alt="Christmas tree keepsake photo frame in a warmly lit holiday room" fetchpriority="high" decoding="async"></picture><div class="hero-copy"><h1 id="hero-heading"><span>The</span><span>Christmases</span><span>we keep.</span></h1><p>One frame. Years of Christmas memories.</p><a class="button" href="frames/christmas.html">Explore Christmas ${arrow}</a></div></section><section id="collection" class="collection" aria-labelledby="collection-heading"><div class="collection-heading"><h2 id="collection-heading">The collection</h2><p class="collection-hint"><span class="desktop-hint">A little room for every memory.</span><span class="touch-hint">Tap a frame to take a closer look.</span></p></div><ul class="accordion-gallery" aria-label="Keepsake frame collection">${products.map(galleryPanel).join('')}</ul></section>${story}<section id="ocean" class="ocean" aria-labelledby="ocean-heading"><div class="ocean-stage"><div class="ocean-frame"><img src="assets/images/ocean-1024.webp" srcset="assets/images/ocean-800.webp 800w, assets/images/ocean-1024.webp 1024w" sizes="100vw" width="1024" height="1536" alt="Pacific waves meeting the volcanic coastline of Hawaii" loading="lazy" decoding="async"><div class="ocean-scrim" aria-hidden="true"></div></div><div class="ocean-copy"><h2 id="ocean-heading">A little love<br>for our ocean.</h2><p>We give 1% to ocean<br class="desktop-break"> conservation organizations.</p></div></div></section></main>${footer()}</body></html>`;
await fs.mkdir(path.join(dist, 'frames'), {recursive:true});
await fs.writeFile(path.join(dist, 'index.html'), versionAssets(home));
for (const [i,p] of products.entries()) {
 const next = products[(i+1)%products.length];
 const exampleName = {dinosaur: 'Leo', 'first-day-of-school': 'Alex'}[p.slug];
 const imageCaption = exampleName ? `<figcaption>Product image · “${exampleName}” is an example name</figcaption>` : '';
 const page = `${head(`${p.name} Keepsake Photo Frame — Malie Kai`,p.description,'../')}<body id="top" class="frame-page">${header('../','../index.html',false,p.slug)}<main id="main" class="frame-main"><a class="back-link" href="../index.html?frame=${p.slug}#collection">${arrow} Back to the collection</a><article class="frame-detail"><figure class="frame-visual"><div class="frame-image">${productImage(p,'../','(max-width: 700px) 88vw, 48vw',true)}</div>${imageCaption}</figure><div class="frame-copy"><h1>${p.name}</h1><p>${esc(p.description)}</p><a class="text-link" href="../assets/images/${p.image}-${p.maxWidth}.webp" target="_blank" rel="noopener">View full image <span class="sr-only">(opens in a new tab)</span>${arrow}</a></div></article><nav class="frame-next" aria-label="Continue exploring"><span>Another chapter to keep</span><a href="${next.slug}.html">${next.name} ${arrow}</a></nav></main>${footer('../','../index.html',p.slug)}</body></html>`;
 await fs.writeFile(path.join(dist,'frames',p.slug+'.html'),versionAssets(page));
}
await fs.writeFile(path.join(dist,'404.html'),`${head('Page not found — Malie Kai','Find your way back to the Malie Kai keepsake collection.')}<body>${header('','index.html')}<main id="main" class="not-found"><h1>A little off the path.</h1><p>We couldn’t find this page. Your next memory is waiting in the collection.</p><a class="button" href="/index.html#collection">Explore the collection ${arrow}</a></main>${footer('','index.html')}</body></html>` .replaceAll('href="assets/','href="/assets/').replaceAll('src="assets/','src="/assets/').replace('href="styles.css"','href="/styles.css"').replace('src="app.js"','src="/app.js"').replace('src="fade-content.js"','src="/fade-content.js"').replace('href="circular-text.css"','href="/circular-text.css"').replace('src="circular-text.js"','src="/circular-text.js"').replaceAll('href="index.html','href="/index.html'));
console.log('Built homepage, 6 frame pages, and 404 page.');



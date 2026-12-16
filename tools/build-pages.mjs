import {resinSections} from './resin.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..');
const products = JSON.parse(await fs.readFile(path.join(root, 'data/products.json'), 'utf8'));
const resinData = JSON.parse(await fs.readFile(path.join(root, 'data/resin.json'), 'utf8'));
const dist = path.join(root, 'dist');
const assetVersions = Object.fromEntries(await Promise.all(['resin.css','resin.js','wholesale.js','staggered-menu.js','styles.css','layout.css','typography.css','home-hero.css','app.js','collection.css','collection.js','circular-text.css','circular-text.js','fade-content.js','memories-book.css','memories-book.js','ocean-expand.css','ocean-expand.js'].map(async file =>
 // A Windows checkout should emit the same asset URLs as the LF sources in Git.
 [file, createHash('sha256').update((await fs.readFile(path.join(dist,file),'utf8')).replace(/\r\n/g,'\n')).digest('hex').slice(0,12)]
)));
const versionAssets = html => html.replace(/((?:src|href)=")([^"]+)(")/g, (match, start, url, end) => {
 const version = assetVersions[url.split('/').at(-1)];
 return version ? `${start}${url}?v=${version}${end}` : match;
});
const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const expandPage = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
const allPages = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>';
const logo = prefix => `<span class="brand-crop"><img src="${prefix}assets/images/logo.webp" width="512" height="512" alt="Malie Kai" decoding="async"></span>`;
function circularLogo(home) {
 const text = 'Malie Kai';
 const glyphs = Array.from(text);
 // A visible static ring also works before JavaScript or when it is unavailable.
 const letters = Array.from({length:2}, (_, copy) => glyphs.map((letter, i) => `<span class="circular-text__letter" style="transform:rotate(${-110 + copy * 180 + i * 19}deg)"><span>${letter === ' ' ? '&nbsp;' : letter}</span></span>`).join('')).join('');
 return `<div class="footer-brand"><a class="circular-text" href="${home || '#top'}" aria-label="Malie Kai home" draggable="false" data-spin-duration="8" data-hover-tilt="30" data-letter-spacing="0.15" data-start-angle="-110" data-repeat="2"><span class="circular-text__tilt" aria-hidden="true"><span class="circular-text__line"></span><span class="circular-text__ring">${letters}</span><span class="circular-text__center">${arrow}</span></span></a></div>`;
}
function head(title, description, prefix='', motion=false, collectionPage=false) {
 const storyMotion = motion ? '<link rel="stylesheet" href="home-hero.css"><link rel="stylesheet" href="memories-book.css"><script src="memories-book.js" defer></script><link rel="stylesheet" href="ocean-expand.css"><script src="ocean-expand.js" defer></script>' : '';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f7f4ef"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><link rel="icon" type="image/png" href="${prefix}assets/images/favicon.png"><link rel="preload" as="font" type="font/woff2" href="${prefix}assets/fonts/alike.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="${prefix}assets/fonts/manrope.woff2" crossorigin><link rel="stylesheet" href="${prefix}styles.css"><script src="${prefix}app.js" defer></script><link rel="stylesheet" href="${prefix}circular-text.css"><script src="${prefix}circular-text.js" defer></script><script src="${prefix}assets/vendor/gsap/gsap.min.js" defer></script><script src="${prefix}assets/vendor/gsap/ScrollTrigger.min.js" defer></script><script src="${prefix}fade-content.js" defer></script>${motion ? '<link rel="stylesheet" href="collection.css"><script src="assets/vendor/gsap/SplitText.min.js" defer></script><script src="motion.js" defer></script><script src="collection.js" defer></script><link rel="stylesheet" href="staggered-menu.css"><script src="staggered-menu.js" defer></script>' : ''}${storyMotion}<link rel="stylesheet" href="${prefix}typography.css">${motion ? '<link rel="stylesheet" href="layout.css">' : ''}${motion || collectionPage ? '<link rel="stylesheet" href="resin.css">' : ''}${collectionPage ? '<script src="resin.js" defer></script>' : ''}</head>`;
}
// Templates use portable file links. Resolve internal document links for
// production, retaining the query and fragment used by the galleries.
const origin = 'https://maliekai.net';
const canonicalPages = [];
const route = file => file === 'index.html' ? '/' : '/' + file.replace(/\.html$/, '');
async function writePage(file, html, share) {
 if (share) {
  const url = origin + route(file);
  const {file: image, alt, width, height} = share;
  const tags = `<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Malie Kai">
<meta property="og:image" content="${origin}/assets/images/${esc(image)}">
<meta property="og:image:type" content="${image.endsWith('.jpg') ? 'image/jpeg' : 'image/webp'}">
<meta property="og:image:width" content="${width}">
<meta property="og:image:height" content="${height}">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">`;
  html = html.replace('</head>', tags + '</head>');
  canonicalPages.push(url);
 } else {
  html = html.replace('</head>', '<meta name="robots" content="noindex"></head>');
 }
 if (file === 'wholesale.html') {
  html = html.replace('</head>', '<script src="wholesale.js" defer></script></head>');
 }
 html = html.replace(/href="([./\w-]+\.html)([?#][^"]*)?"/g, (_, target, suffix = '') => {
  const resolved = path.posix.resolve('/', path.posix.dirname(file), target).slice(1);
  return `href="${route(resolved)}${suffix}"`;
 });
 await fs.writeFile(path.join(dist, file), versionAssets(html));
}
const menuIcon = '<span class="sm-icon" aria-hidden="true"><span></span><span></span></span>';
const homeLinks = [
 ['The collection','#collection'], ['Resin frames','resin-frames.html'],
 ['Wholesale','wholesale.html'], ['Made for memories','#story'], ['Our ocean promise','#ocean']
];
function staggeredMenu() {
 const items = homeLinks;
 return `<dialog id="site-menu" class="sm-dialog" aria-label="Site navigation"><div class="sm-scrim" aria-hidden="true"></div><div class="sm-prelayers" aria-hidden="true"><div class="sm-prelayer"></div><div class="sm-prelayer"></div></div><div class="sm-panel"><nav aria-label="Main navigation"><ul class="sm-panel-list">${items.map(([label,href])=>`<li><a class="sm-panel-item" href="${href}"><span class="sm-label-mask"><span class="sm-panel-itemLabel">${label}</span></span>${arrow}</a></li>`).join('')}</ul></nav></div><button class="sm-close" type="button" aria-label="Close menu" autofocus><span class="sm-toggle-textWrap" aria-hidden="true"><span class="sm-toggle-textInner"><span>Menu</span><span>Close</span></span></span>${menuIcon}</button></dialog>`;
}
function header(prefix='', home='', staggered=false, frame='', current='') {
 const links = homeLinks.map(([label, url]) => {
  const query = frame && url === '#collection' ? '?frame=' + frame : '';
  const href = url.startsWith('#') ? home + query + url : prefix + url;
  return `<a href="${esc(href)}"${url === current ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
 }).join('');
 if (staggered) return `<a class="skip-link" href="#main">Skip to content</a><header class="site-header sm-header"><a class="brand" href="#top" aria-label="Malie Kai home">${logo(prefix)}</a><button class="sm-trigger" type="button" aria-label="Open menu" aria-haspopup="dialog" aria-expanded="false" aria-controls="site-menu" hidden><span>Menu</span>${menuIcon}</button><nav class="primary-nav sm-fallback" aria-label="Main navigation">${links}</nav></header>${staggeredMenu()}`;
 return `<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><a class="brand" href="${home || '#top'}" aria-label="Malie Kai home">${logo(prefix)}</a><button class="menu-toggle" type="button" aria-controls="primary-nav" aria-expanded="false"><span>Menu</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></button><nav id="primary-nav" class="primary-nav" aria-label="Main navigation">${links}</nav></header>`;
}
function footer(prefix='', home='', current='') {
 const wholesale = current === 'wholesale.html' ? '' :
  `<a class="footer-wholesale" href="${prefix}wholesale.html" tabindex="0">${esc(resinData.heading)}${arrow}</a>`;
 return `<footer id="footer" class="site-footer">
  ${circularLogo(home)}
  <div class="footer-contact" aria-labelledby="footer-contact-heading">
    <h2 id="footer-contact-heading">Contact us</h2>
    <address><a href="mailto:evelynzhang@maliekai.net" tabindex="0">evelynzhang@maliekai.net</a><a href="mailto:zhuzhuo@maliekai.net" tabindex="0">zhuzhuo@maliekai.net</a></address>
  </div>${wholesale}
  <small>© 2026 Malie Kai</small>
</footer>`;
}
function productImage(p, prefix='', sizes='(max-width: 600px) 43vw, 24vw', eager=false) {
 return `<img src="${prefix}assets/images/${p.image}-800.webp" srcset="${prefix}assets/images/${p.image}-480.webp 480w, ${prefix}assets/images/${p.image}-800.webp 800w, ${prefix}assets/images/${p.image}-${p.maxWidth}.webp ${p.maxWidth}w" sizes="${sizes}" width="${p.width}" height="${p.height}" alt="${esc(p.alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
}
function galleryPanel(p, i) {
 const label = p.slug === 'dinosaur' ? 'Customize' : p.name;
 // Native lazy-image sizing follows the actual media box, including the JS-free grid.
 // Fallback mirrors the measured gallery width, gaps, and expansion ratios.
 const sizes = 'auto, (max-width: 700px) 88vw, (max-width: 909px) calc(40.48vw - 27.6px), (max-width: 1534px) calc(33.44vw - 22.8px), 490.2px';
 const image = productImage(p,'',sizes);
 // Reuse the portrait hero's format on phones instead of downloading it twice.
 const photo = p.slug === 'christmas' ? `<picture><source type="image/avif" srcset="assets/images/christmas-480.avif 480w, assets/images/christmas-800.avif 800w, assets/images/christmas-1024.avif 1024w" sizes="${sizes}">${image}</picture>` : image;
 return `<li class="ag-panel" data-frame="${p.slug}"><div class="ag-media">${photo}</div><button class="ag-toggle" type="button" aria-label="Show ${esc(label)} frame" aria-controls="gallery-caption-${i}"><span class="ag-closed-label" aria-hidden="true">${label}</span></button><div class="ag-caption" id="gallery-caption-${i}"><h3>${label}</h3><a href="frames/${p.slug}.html" aria-label="Explore ${esc(label)}">Explore ${arrow}</a></div></li>`;
}
const story = `<section id="story" class="memories" aria-label="Made for memories">
  <div class="memory-book" data-mode="book" data-variant="matte" data-open-on="hover">
    <div class="book-stage">
      <div class="book-assembly">
        <div class="book-back" aria-hidden="true"><span class="book-tab">Malie Kai</span></div>
        <div id="book-pages" class="book-pages">
          <article class="book-page" id="book-page-moments" aria-labelledby="story-heading">
            <button class="book-page-open" type="button" data-page="0" aria-label="Read Why Frames?">
              <span class="book-preview-title">Why<br> Frames?</span>
              <img src="assets/images/hero-800.webp" width="800" height="474" alt="" loading="lazy" decoding="async">
              <span class="book-preview-action" aria-hidden="true">${expandPage}</span>
            </button>
            <div class="book-page-content">
              <h2 id="story-heading" tabindex="-1">Why We<br> <em>Make Frames</em></h2>
              <p>One Christmas, you lift your child to hang the star on the tree. A few years later, she can reach it herself.</p>
              <p>As Momi’s parents, we love what happens when you put those two photos side by side. You see the years in between. That’s what we make our frames to hold.</p>
              <div class="book-page-actions"><a class="memories-link" href="#book-page-story" data-read-page="1">The Story Behind Our Name ${arrow}</a></div>
              <img class="book-page-picture" src="assets/images/hero-800.webp" width="800" height="474" alt="Christmas keepsake frame in a warmly lit family room" loading="lazy" decoding="async">
            </div>
          </article>
          <article class="book-page" id="book-page-story" aria-labelledby="name-story-heading">
            <button class="book-page-open" type="button" data-page="1" aria-label="Read A Name With a Story">
              <span class="book-preview-title">A Name<br> With a Story</span>
              <span class="book-preview-logo"><img src="assets/images/logo.webp" width="512" height="512" alt="" loading="lazy" decoding="async"></span>
              <span class="book-preview-action" aria-hidden="true">${expandPage}</span>
            </button>
            <div class="book-page-content">
              <h2 id="name-story-heading" tabindex="-1">A Name<br> With a Story</h2>
              <p class="book-origin-lead">Malie Kai was inspired by our daughter, Momi, whose name means <em>“pearl”</em> in Hawaiian.</p>
              <p>What began as a personal connection to Hawai‘i grew into a brand inspired by the ocean, family, and the little moments that make a life together.</p>
              <span class="book-signature" aria-hidden="true">Malie Kai</span>
            </div>
          </article>
          <article class="book-page" id="book-page-philosophy" aria-labelledby="philosophy-heading">
            <button class="book-page-open" type="button" data-page="2" aria-label="Read Our Design Philosophy">
              <span class="book-preview-title">Our Design<br> Philosophy</span>
              <img src="assets/images/birthday-480.webp" width="1122" height="1402" alt="" loading="lazy" decoding="async">
              <span class="book-preview-action" aria-hidden="true">${expandPage}</span>
            </button>
            <div class="book-page-content">
              <h2 id="philosophy-heading" tabindex="-1" aria-label="Our Design Philosophy">Our Design<br> Philos&shy;ophy</h2>
              <dl class="memories-values">
                <div><dt>Inspired by Nature</dt><dd>Calm colors, organic forms, and details influenced by the beauty of the sea.</dd></div>
                <div><dt>Made for Meaningful Moments</dt><dd>Thoughtful pieces that give photographs, celebrations, and family traditions a place in everyday life.</dd></div>
                <div><dt>A Little Playfulness</dt><dd>Charming details and distinctive designs, created to feel at home in spaces shared by adults and children.</dd></div>
              </dl>
            </div>
          </article>
        </div>
        <button class="book-front" type="button" aria-label="Open memories book" aria-expanded="false" aria-controls="book-pages">
          <span class="book-face book-face-outer" aria-hidden="true"><span class="book-wordmark">Malie Kai</span><span class="book-cover-title">Made for<br> memories.</span><span class="book-cover-line"></span></span>
          <span class="book-face book-face-inner" aria-hidden="true"></span>
        </button>
      </div>
    </div>
    <nav class="book-navigation" aria-label="Book pages" hidden>
      <button class="book-prev" type="button" aria-label="Previous page">${arrow}</button>
      <span class="book-page-count">1 / 3</span>
      <button class="book-overview" type="button" aria-label="All pages" title="All pages">${allPages}</button>
      <button class="book-next" type="button" aria-label="Next page">${arrow}</button>
    </nav>
    <p class="book-announcement sr-only" role="status" aria-live="polite"></p>
  </div>
</section>`;
const {entries, resin, trade} = resinSections(resinData, esc, arrow);
const home = `${head('Malie Kai — Keep the moments that matter', 'Keepsake photo frames for the celebrations and little milestones that become your family’s story. Discover the Malie Kai collection.','',true)}<body id="top" class="home-page">${header('','',true)}<main id="main"><section class="hero" aria-labelledby="hero-heading"><picture class="hero-picture"><source type="image/avif" media="(max-width: 700px)" srcset="assets/images/christmas-480.avif 480w, assets/images/christmas-800.avif 800w" sizes="100vw"><source media="(max-width: 700px)" srcset="assets/images/christmas-480.webp 480w, assets/images/christmas-800.webp 800w" sizes="100vw"><source type="image/avif" srcset="assets/images/hero-800.avif 800w, assets/images/hero-1280.avif 1280w, assets/images/hero-1630.avif 1630w" sizes="100vw"><img src="assets/images/hero-1630.webp" srcset="assets/images/hero-800.webp 800w, assets/images/hero-1280.webp 1280w, assets/images/hero-1630.webp 1630w" sizes="100vw" width="1630" height="965" alt="Christmas tree keepsake photo frame in a warmly lit holiday room" fetchpriority="high" decoding="async"></picture><div class="hero-copy"><h1 id="hero-heading"><span>The</span><span>Christmases</span><span>we keep.</span></h1><p>One frame. Years of Christmas memories.</p><a class="button" href="frames/christmas.html">Explore Christmas ${arrow}</a></div></section><section id="collection" class="collection" aria-labelledby="collection-heading"><div class="collection-heading"><h2 id="collection-heading">The collection</h2><p class="collection-hint"><span class="desktop-hint">A little room for every memory.</span><span class="touch-hint">Tap a frame to take a closer look.</span></p></div><ul class="accordion-gallery" aria-label="Keepsake frame collection">${products.map(galleryPanel).join('')}</ul></section>${entries}${story}<section id="ocean" class="ocean" aria-labelledby="ocean-heading"><div class="ocean-stage"><div class="ocean-frame"><picture><source type="image/avif" srcset="assets/images/ocean-800.avif 800w, assets/images/ocean-1024.avif 1024w" sizes="100vw"><img src="assets/images/ocean-1024.webp" srcset="assets/images/ocean-800.webp 800w, assets/images/ocean-1024.webp 1024w" sizes="100vw" width="1024" height="1536" alt="Pacific waves meeting the volcanic coastline of Hawaii" loading="lazy" decoding="async"></picture><div class="ocean-scrim" aria-hidden="true"></div></div><div class="ocean-copy"><h2 id="ocean-heading">A little love<br>for our ocean.</h2><p>We give 1% to ocean<br class="desktop-break"> conservation organizations.</p></div></div></section></main>${footer()}</body></html>`;
await fs.mkdir(path.join(dist, 'frames'), {recursive:true});
await writePage('index.html', home, {
 file: 'hero-1630.webp', width: 1630, height: 965,
 alt: 'Christmas tree keepsake photo frame in a styled holiday room.'
});
for (const [file, title, meta, main] of [
 ['resin-frames.html', resinData.collectionTitle + ' | Malie Kai', resinData.collectionMeta, resin],
 ['wholesale.html', resinData.title, resinData.meta, trade]
]) {
 const page = `${head(title,meta,'',false,true)}<body id="top" class="resin-page">${header('','index.html',false,'',file)}${main}${footer('','index.html',file)}</body></html>`;
 const view = resinData.views[file === 'resin-frames.html' ? 1 : 2];
 await writePage(file, page, {...view, alt: file === 'resin-frames.html' ? 'Product photograph. ' + view.alt : view.alt});
}
for (const [i,p] of products.entries()) {
 const next = products[(i+1)%products.length];
 const isCustomExample = p.slug === 'dinosaur';
 const exampleName = {dinosaur: 'Leo', 'first-day-of-school': 'Alex'}[p.slug];
 const exampleContext = 'A dinosaur frame, shown as a customization example. “Leo” is an example name.';
 const pageTitle = isCustomExample ? 'Customize — Dinosaur Frame Example — Malie Kai' : `${p.name} Keepsake Photo Frame — Malie Kai`;
 const pageDescription = isCustomExample ? `${exampleContext} ${p.description}` : p.description;
 const intro = isCustomExample ? `<header class="frame-intro"><h1>Customize</h1><p id="frame-example-context">${exampleContext}</p></header>` : '';
 const imageCaption = exampleName && !isCustomExample ? `<figcaption>Product image · “${exampleName}” is an example name</figcaption>` : '';
 const page = `${head(pageTitle,pageDescription,'../')}<body id="top" class="frame-page${isCustomExample ? ' frame-example-page' : ''}">${header('../','../index.html',false,p.slug)}<main id="main" class="frame-main"><a class="back-link" href="../index.html?frame=${p.slug}#collection">${arrow} Back to the collection</a><article class="frame-detail">${intro}<figure class="frame-visual"${isCustomExample ? ' aria-describedby="frame-example-context"' : ''}><div class="frame-image">${productImage(p,'../','(max-width: 700px) 88vw, 48vw',true)}</div>${imageCaption}</figure><div class="frame-copy">${isCustomExample ? '' : `<h1>${p.name}</h1>`}<p>${esc(p.description)}</p><a class="text-link" href="../assets/images/${p.image}-${p.maxWidth}.webp" target="_blank" rel="noopener">View full image <span class="sr-only">(opens in a new tab)</span>${arrow}</a></div></article><nav class="frame-next" aria-label="Continue exploring"><span>Another chapter to keep</span><a href="${next.slug}.html">${next.name} ${arrow}</a></nav></main>${footer('../','../index.html')}</body></html>`;
 await writePage('frames/' + p.slug + '.html', page, {
  file: p.image + '-' + p.maxWidth + '.webp', width: p.maxWidth,
  height: Math.round(p.height * p.maxWidth / p.width),
  alt: isCustomExample ? 'Dinosaur frame customization example featuring the name Leo.' : p.name + ' keepsake photo frame by Malie Kai.'
 });
}
// Root-relative URLs work for error pages served from nested paths.
const notFound = `${head('Page not found — Malie Kai','Find your way back to the Malie Kai keepsake collection.','/')}<body>${header('/','/index.html')}<main id="main" class="not-found"><h1>A little off the path.</h1><p>We couldn’t find this page. Your next memory is waiting in the collection.</p><a class="button" href="/index.html#collection">Explore the collection ${arrow}</a></main>${footer('/','/index.html')}</body></html>`;
await writePage('404.html', notFound);
const urls = canonicalPages.map(url => `  <url><loc>${url}</loc></url>`).join('\n');
await fs.writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
await fs.writeFile(path.join(dist, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`);
console.log('Built homepage, 6 frame pages, resin collection, wholesale and 404 pages.');



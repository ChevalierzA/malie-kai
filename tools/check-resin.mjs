import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import path from 'node:path';

// Complements tools/validate.mjs with checks specific to the generated templates.
const dist = path.resolve(import.meta.dirname, '../dist');
const read = file => readFileSync(path.join(dist, file), 'utf8');
const pages = readdirSync(dist, {recursive: true}).filter(file => file.endsWith('.html'));
assert.equal(pages.length, 10, 'Expected ten generated HTML pages');
const routes = ['/resin-frames', '/wholesale'];
const hrefs = html => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map(m => m[1].replaceAll('&amp;', '&'));
function links(html, where, targets) {
  const found = hrefs(html).map(url => url.split('#')[0]);
  for (const target of targets) assert(found.includes(target), where + ' needs a link to ' + target);
}

const home = read('index.html');
links(home.match(/<dialog\b[^>]*id="site-menu"[^>]*>.*?<\/dialog>/s)?.[0] ?? '', 'Menu', routes);
links(home.match(/<nav\b[^>]*sm-fallback[^>]*>.*?<\/nav>/s)?.[0] ?? '', 'Fallback', routes);
const entry = home.match(/<section\b[^>]*id="resin"[^>]*>.*?<\/section>/s)?.[0] ?? '';
assert.doesNotMatch(home, /<section\b[^>]*id="wholesale"/);
assert(home.indexOf('id="collection"') < home.indexOf('id="resin"') && home.indexOf('id="resin"') < home.indexOf('id="story"'));
links(entry, '#resin', [routes[0]]);
const designs = entry.match(/<li\b.*?<\/li>/gs) ?? [];
assert.equal(designs.length, 4);
for (const [i, name] of ['christmas','halloween','thanksgiving','graduation'].entries()) {
  assert(designs[i].includes('resin-' + name + '.webp'), name + ' is missing');
  assert.match(designs[i], i ? /Concept preview · Illustrative year/ : /First release · Design view/);
  assert(hrefs(designs[i]).includes(routes[0] + (i ? '#concept-' + name : '')));
}
const products = JSON.parse(read('../data/products.json'));
assert.equal(products.length, 6);
const files = ['index.html', '404.html', ...routes.map(r => r.slice(1) + '.html'), ...products.map(p => 'frames/' + p.slug + '.html')];
for (const file of files) {
  const html = read(file);
  const nav = html.match(/<header\b.*?<\/header>/s)?.[0] ?? '';
  const footer = html.match(/<footer\b.*?<\/footer>/s)?.[0] ?? '';
  links(nav, file + ' navigation', routes);
  const emailLinks = ['mailto:evelynzhang@maliekai.net', 'mailto:zhuzhuo@maliekai.net'];
  const contact = footer.match(/<div class="footer-contact".*?<\/div>/s)?.[0] ?? '';
  assert.deepEqual(hrefs(contact), emailLinks, file + ' contact block should contain only emails');
  for (const url of emailLinks) assert(contact.includes('>' + url.slice(7) + '</a>'), file + ' email label must match the address');
  const pageLinks = hrefs(footer).filter(url => routes.some(route => url.endsWith(route)));
  assert.deepEqual(pageLinks, file === 'wholesale.html' ? [] : [routes[1]], file + ' footer navigation');
  if (file.startsWith('frames/')) {
    const back = '/?frame=' + path.basename(file, '.html') + '#collection';
    assert(hrefs(nav).includes(back) && hrefs(html).filter(url => url === back).length >= 2, file + ' missing collection return');
    assert(!html.includes('MK-PF-C26-S-01'), file + ' must remain separate from the resin collection');
  }
}

for (const [i, file] of routes.entries()) {
  const html = read(file.slice(1) + '.html');
  assert.equal(html.match(/<h1\b/gi)?.length, 1, file + ' needs one H1');
  assert(html.includes('MK-PF-C26-S-01'), file + ' missing Christmas reference');
  links(html, file, [routes[1 - i]]);
  assert.doesNotMatch(html, /\.pdf\b|(?:[$£€¥]|\b(?:USD|CAD|RMB|CNY))\s*\d|\b(?:free samples?|in stock|order now|pre-order now)\b/i, file);
  const concepts = html.match(/<section\b[^>]*id="concepts"[^>]*>.*?<\/section>/s)?.[0] ?? '';
  assert.match(concepts, /not in production/i);
  assert.match(concepts, /years on the frames are part of the artwork/i);
  assert.doesNotMatch(concepts, /mailto:/i, file + ' concepts must not offer samples');
  const cards = concepts.match(/<article\b.*?<\/article>/gs) ?? [];
  assert.equal(cards.length, 3, file + ' needs three concept previews');
  for (const name of ['halloween', 'thanksgiving', 'graduation']) {
    const card = cards.find(c => c.includes('resin-' + name + '.webp'));
    assert.match(card ?? '', /Concept preview/i, file + ' missing labeled ' + name + ' image');
  }
}

const resin = read('resin-frames.html');
const wholesale = read('wholesale.html');
const rows = html => [...html.matchAll(/<dt>(.*?)<\/dt><dd>(.*?)<\/dd>/g)].map(([,name,value]) => [name,value]);
const allSpecs = rows(wholesale);
assert.deepEqual(allSpecs.map(([name]) => name), ['Photo', 'Material', 'Display', 'Frame size', 'Product reference']);
assert.doesNotMatch(wholesale, /<details\b/);
assert.doesNotMatch(resin, /id="wholesale"|class="rf-retail"/);
const disclosure = resin.match(/<details><summary>Frame details<\/summary>(.*?)<\/details>/s);
assert(disclosure, 'Frame details should start closed');
const essentials = resin.match(/<div class="rf-essentials">(.*?)<details>/s)?.[1] ?? '';
const visible = new Set(['Photo', 'Display']);
for (const [name, value] of allSpecs) {
  assert.equal(essentials.includes(value), visible.has(name), name + ' has the wrong visibility');
}
assert.deepEqual(rows(disclosure[1]), allSpecs.filter(([name]) => !visible.has(name)));
assert.deepEqual(rows(resin), rows(disclosure[1]), 'Only show the remaining specs in Frame details');
assert.match(wholesale, /Ask about a Christmas sample/);
assert.equal(wholesale.match(/class="rf-email"/g)?.length, 2);
assert.match(wholesale, /src="wholesale\.js\?v=/);
const drafts = hrefs(wholesale).filter(h => /^mailto:.*\?/i.test(h)).map(h => new URL(h));
assert.equal(drafts.length, 3, 'Expected three wholesale email drafts');
const subjects = new Set();
for (const {pathname, searchParams: params} of drafts) {
  assert.equal(pathname, 'evelynzhang@maliekai.net');
  assert.deepEqual([...params.keys()].sort(), ['body', 'subject']);
  const subject = params.get('subject').trim();
  const body = params.get('body');
  assert(subject && !/[\r\n]/.test(subject), 'Invalid email subject');
  assert(body.trim() && body.includes('\r\n') && !/[\r\n]/.test(body.replaceAll('\r\n', '')), 'Expected CRLF lines');
  subjects.add(subject);
}
assert.equal(subjects.size, 3, 'Use distinct email subjects');
assert.match(drafts[1].searchParams.get('body'), /MK-PF-C26-S-01/, 'Only the Christmas frame has a sample inquiry');
assert(!drafts.some(d => /Halloween|Thanksgiving|Graduation/i.test(d.searchParams.get('body'))));
console.log('Verified resin and wholesale pages, navigation, concept labels and three email drafts.');

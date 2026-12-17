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
  if (file !== 'wholesale.html') {
    assert.doesNotMatch(html, /<dialog\b[^>]*(?:\sid="inquiry"|\sclass="rf-inquiry")|\sdata-inquiry=/,
      file + ' should not include the wholesale inquiry dialog or its triggers');
  }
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
const data = JSON.parse(read('../data/resin.json'));
const {photo, display, material, size, reference} = data.specs;
const [design, product, scene] = data.views;
assert.deepEqual([photo, material, display, size, reference].map(([name]) => name),
  ['Photo', 'Material', 'Display', 'Frame size', 'Product reference']);
assert.deepEqual(data.views.map(v => v.file), ['resin-christmas.webp', 'resin-front.jpg', 'resin-scene.jpg']);
assert.doesNotMatch(resin, /id="wholesale"|class="rf-retail"/);

// Compare text and attributes independently of template indentation.
const text = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  .replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const rows = html => [...html.matchAll(/<dt>(.*?)<\/dt>\s*<dd>(.*?)<\/dd>/gs)]
  .map(([,name,value]) => [text(name),text(value)]);
function section(html, name) {
  const matches = (html.match(/<section\b.*?<\/section>/gs) ?? [])
    .filter(s => s.match(/^<section\b[^>]*class="([^"]+)"/)?.[1].split(/\s+/).includes(name));
  assert.equal(matches.length, 1, 'Expected one .' + name + ' section');
  return matches[0];
}
function checkFeature(html, views, open) {
  const feature = section(html, 'rf-feature');
  const gallery = feature.match(/<div class="rf-gallery">(.*?)<div class="rf-info">/s)?.[1];
  assert(gallery, 'Expected a product gallery followed by product information');
  const figures = gallery.match(/<figure\b.*?<\/figure>/gs) ?? [];
  const buttons = gallery.match(/<button\b.*?<\/button>/gs) ?? [];
  assert.equal(figures.length, 3);
  assert.equal(buttons.length, 3);
  for (const [i, view] of views.entries()) {
    const source = 'assets/images/' + view.file;
    assert.deepEqual(hrefs(figures[i]), [source], 'Wrong original image at position ' + i);
    assert.equal(figures[i].match(/<img\b[^>]*src="([^"]+)"/)?.[1], source.replace(/\.\w+$/, '-800.webp'));
    assert.equal(text(figures[i]), view.caption);
    assert.equal(text(buttons[i]), view.label);
    assert.equal(buttons[i].match(/aria-pressed="(\w+)"/)?.[1], String(i === 0));
    assert.equal(buttons[i].match(/<img\b[^>]*src="([^"]+)"/)?.[1], source.replace(/\.\w+$/, '-256.webp'));
  }
  const info = feature.split('<div class="rf-info">')[1];
  assert(text(info).includes(data.frameIntro), 'Use the same Christmas frame introduction on both pages');
  const essentials = info.match(/<div class="rf-essentials">(.*?)<details\b/s)?.[1] ?? '';
  assert.equal(text(essentials), photo[1] + ' ' + display[1], 'Show the photo and display essentials');
  assert.equal(html.match(/<details\b/g)?.length, 1, 'Expected a single Frame details disclosure');
  const details = info.match(/<details\b([^>]*)>\s*<summary>(.*?)<\/summary>(.*?)<\/details>/s);
  assert(details, 'Missing Frame details');
  assert.equal(text(details[2]), data.detailsLabel);
  assert.equal(/\bopen\b/.test(details[1]), open, 'Only wholesale should start with Frame details open');
  assert.deepEqual(rows(details[3]), [material, size, reference]);
  assert.deepEqual(rows(html), rows(details[3]), 'Only show the remaining specs in Frame details');
  return info.slice(details.index + details[0].length);
}
const retailLinks = checkFeature(resin, [design, product, scene], false);
const buyerLinks = checkFeature(wholesale, [product, design, scene], true);
assert.deepEqual(hrefs(retailLinks), ['/wholesale']);
assert.equal(text(retailLinks), data.retailLink);

const hero = section(wholesale, 'rf-trade');
const contact = section(wholesale, 'rf-contact');
assert.match(wholesale, /Ask about a Christmas sample/);
assert.equal(wholesale.match(/class="rf-email"/g)?.length, 2);
assert.match(wholesale, /src="wholesale\.js\?v=/);
for (const block of [hero, contact]) {
  const copy = block.match(/<div class="rf-email">(.*?)<\/div>/s)?.[1] ?? '';
  assert.deepEqual(hrefs(copy), ['mailto:evelynzhang@maliekai.net']);
  assert.match(copy, /<button\b[^>]*>.*?Copy email\s*<\/button>/s);
  assert.match(copy, /role="status"/);
}

// The editor enhances the five original links. It must not add a sixth draft.
const dialogs = wholesale.match(/<dialog\b[^>]*\sid="inquiry"[^>]*>.*?<\/dialog>/gs) ?? [];
assert.equal(dialogs.length, 1, 'Expected one wholesale inquiry dialog');
const [dialog] = dialogs;
assert.match(dialog, /^<dialog\b[^>]*\sclass="rf-inquiry"/);
assert.match(dialog, /^<dialog\b[^>]*\saria-labelledby="inquiry-title"/);
assert.match(dialog, /\sid="inquiry-title"/);
const messages = dialog.match(/<textarea\b[^>]*>/g) ?? [];
assert.equal(messages.length, 1, 'Expected one editable message');
assert.match(messages[0], /\sid="inquiry-message"/);
assert.doesNotMatch(messages[0], /\s(?:readonly|disabled)\b/);
assert.match(dialog, /<form method="dialog">/);
for (const field of ['name','email','company','phone','message']) {
  const control = dialog.match(new RegExp('<(?:input|textarea) name="' + field + '"[^>]*>'))?.[0];
  assert(control);
  assert.equal(control.includes(' required'), ['name','email','message'].includes(field));
}
assert.match(dialog, /type="email"/);
assert.match(dialog, /type="submit"/);
assert.match(dialog, /data-success hidden/);
assert.match(dialog, /role="status"/);
assert.match(dialog, /name="_honey" hidden/);
assert.match(dialog, /FormSubmit.*30 days/);
assert.deepEqual(hrefs(dialog), ['mailto:' + data.email]);
assert.doesNotMatch(dialog, /data-open-email|Local preview|Preview complete|No email was sent/i);
assert.equal(data.messages.length, data.actions.length);
assert(data.messages.every(message => message.trim() && !message.includes('[')));
assert.match(data.messages[1], /MK-PF-C26-S-01/);

// Five links reuse three drafts. Check the intent, label and placement of each.
const draftLinks = html => (html.match(/<a\b[^>]*href="mailto:[^"]*\?[^"]*"[^>]*>.*?<\/a>/gs) ?? []);
const heroLinks = draftLinks(hero);
const productLinks = draftLinks(buyerLinks);
const contactLinks = draftLinks(contact);
assert.deepEqual(heroLinks.map(text), [data.actions[0][0], data.actions[1][0]]);
assert.deepEqual(productLinks.map(text), [data.sampleLink, data.catalogueLink]);
assert.deepEqual(contactLinks.map(text), [data.actions[2][0]]);
assert.deepEqual(hrefs(buyerLinks), hrefs(heroLinks.join('')).reverse(), 'Reuse sample and catalogue drafts without a return link');
for (const link of productLinks) assert.match(link, /class="rf-link"/);
const drafts = hrefs(wholesale).filter(h => /^mailto:.*\?/i.test(h)).map(h => new URL(h));
assert.equal(drafts.length, 5, 'Expected five wholesale inquiry links');
const subjects = new Set();
const actionOrder = [0, 1, 1, 0, 2];
const triggers = draftLinks(wholesale);
assert.equal(wholesale.match(/<a\b[^>]*\sdata-inquiry=/g)?.length, 5, 'Only the five draft links open the editor');
for (const [i, {pathname, searchParams: params}] of drafts.entries()) {
  assert.equal(pathname, 'evelynzhang@maliekai.net');
  assert.deepEqual([...params.keys()].sort(), ['body', 'subject']);
  const subject = params.get('subject').trim();
  const body = params.get('body');
  assert(subject && !/[\r\n]/.test(subject), 'Invalid email subject');
  assert(body.trim() && body.includes('\r\n') && !/[\r\n]/.test(body.replaceAll('\r\n', '')), 'Expected CRLF lines');
  const [fullLabel, expectedSubject, expectedBody] = data.actions[actionOrder[i]];
  const label = triggers[i].match(/^<a\b[^>]*\sdata-inquiry="([^"]+)"/)?.[1] ?? '';
  assert.equal(text(label), fullLabel, 'Each inquiry dialog needs the full action label');
  assert(triggers[i].includes('data-message="' + data.messages[actionOrder[i]] + '"'));
  assert.equal(subject, expectedSubject);
  assert.equal(body, expectedBody.replace(/\r?\n/g, '\r\n'));
  subjects.add(subject);
}
assert.equal(subjects.size, 3, 'Use distinct email subjects');
assert.match(drafts[1].searchParams.get('body'), /MK-PF-C26-S-01/, 'Only the Christmas frame has a sample inquiry');
assert(!drafts.some(d => /Halloween|Thanksgiving|Graduation/i.test(d.searchParams.get('body'))));
console.log('Verified both product galleries, specifications, navigation, concept labels, inquiry dialog and five links to three email drafts.');

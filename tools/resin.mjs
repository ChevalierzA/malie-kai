// Resin and wholesale are separate from the multi-photo gallery.
// Shared with prepare-resin-images.mjs. The viewer links always use the originals.
export const resinWidths = [480, 800, 1152];
export const thumbWidth = 256;
export const variantFile = (view, width) => view.file.replace(/\.(webp|jpe?g)$/i, `-${width}.webp`);

export function resinSections(data, esc, arrow) {
  const d = data;
  const [design, product, scene] = d.views;
  const src = v => 'assets/images/' + esc(v.file);
  const variant = (v, width) => 'assets/images/' + esc(variantFile(v, width));
  // Mirror the CSS breakpoints. Size every accordion image for its open state
  // so switching panels never leaves a small crop stretched across the panel.
  const slots = {
    panel: '(max-width: 700px) 88vw, (max-width: 1534px) calc(50.29vw - 20.57px), 751px',
    gallery: '(max-width: 700px) 88vw, (max-width: 920px) 41.5vw, (max-width: 1534px) 45vw, 690px',
    concept: 'auto, (max-width: 700px) 88vw, (max-width: 1534px) 28vw, 428px',
    trade: '(max-width: 700px) 100vw, (max-width: 1100px) 44vw, 50vw'
  };
  function image(v, slot, eager = false) {
    const width = v.width || 1536;
    const candidates = resinWidths.map(w => `${variant(v, w)} ${w}w`);
    candidates.push(`${src(v)} ${width}w`);
    return `<img src="${variant(v, 800)}" srcset="${candidates.join(', ')}" sizes="${slots[slot]}" width="${width}" height="${v.height || 1024}" alt="${esc(v.alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
  }
  const label = text => `<p class="rf-kicker">${esc(text)}</p>`;
  const conceptId = view => 'concept-' + view.name.toLowerCase();
  const link = (url, text, style = 'rf-link') => `<a class="${style}" href="${esc(url)}">${esc(text)}${arrow}</a>`;
  function inquiry(index, style = 'rf-button', shortLabel) {
    const [text, subject, body] = d.actions[index];
    const encoded = encodeURIComponent(body.replace(/\r?\n/g, '\r\n'));
    const href = `mailto:${d.email}?subject=${encodeURIComponent(subject)}&body=${encoded}`;
    return `<a class="${style}" href="${esc(href)}" data-inquiry="${esc(text)}" data-message="${esc(d.messages[index])}">${esc(shortLabel ?? text)}${arrow}</a>`;
  }
  const zoomIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M14 4h6v6m-7 1 7-7M10 20H4v-6m7-1-7 7"/></svg>';
  function photo(v, slot, eager = false) {
    const caption = v.caption || `${v.name} · ${d.caption}`;
    return `<figure class="rf-photo">
      <a class="rf-expand" href="${src(v)}" aria-label="${esc(d.viewLabel + ' — ' + caption)}" data-caption="${esc(caption)}">${image(v, slot, eager)}<span>${zoomIcon}</span></a>
      <figcaption>${esc(v.caption || d.caption)}</figcaption></figure>`;
  }
  const specs = rows => `<dl class="rf-specs">${rows.map(([term,value]) =>
    `<div><dt>${esc(term)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  const {photo: photoSpec, display, ...moreSpecs} = d.specs;
  const essentials = `<div class="rf-essentials">
    <div><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="1.5"/><path d="m3 17 6-6 5.5 5.5 3.5-3.6 4 4"/><circle cx="15.8" cy="9.5" r="1.5"/></svg>${esc(photoSpec[1])}</div>
    <div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20h20M5 20 10 4h2.5l-5 16zM11.5 8l7 12h-3l-5-8.5"/></svg>${esc(display[1])}</div>
  </div>`;
  const concepts = `<section id="concepts" class="rf-future" aria-labelledby="concept-heading">
    <div class="rf-wrap">
      <div class="rf-lead"><div>${label(d.futureLabel)}<h2 id="concept-heading">${esc(d.futureTitle)}</h2></div>
        <p>${esc(d.futureText)}</p></div>
      <div class="rf-ideas">${d.concepts.map(v => `<article id="${esc(conceptId(v))}">
        ${photo(v, 'concept')}
        <h3>${esc(v.name)}</h3><p>${esc(v.copy)}</p>
      </article>`).join('')}</div>
    </div>
  </section>`;
  function panel(view) {
    const first = view === design;
    const name = first ? d.homeDesignName : view.name;
    const status = first ? d.firstLabel : d.caption;
    const note = first ? design.label : d.homePreviewNote;
    const id = first ? 'christmas' : conceptId(view);
    const href = 'resin-frames.html' + (first ? '' : '#' + id);
    const action = first ? 'Explore' : 'Preview';
    return `<li class="rf-panel" data-design="${esc(id)}">
      ${image(view, 'panel')}
      <button type="button" class="rf-switch" aria-label="Show ${esc(name)} · ${esc(status)}" aria-controls="rf-caption-${esc(id)}">
        <span>${esc(name)}<small>${esc(status)}</small></span>
      </button>
      <div class="rf-caption" id="rf-caption-${esc(id)}">
        <div><h3>${esc(name)}</h3><small>${esc(status)} · ${esc(note)}</small></div>
        <a href="${esc(href)}" aria-label="${action} ${esc(name)}">${action}${arrow}</a>
      </div>
    </li>`;
  }
  const entries = `<section class="rf rf-wrap rf-home" id="resin" aria-labelledby="resin-entry-title">
    <div class="rf-home-heading">
      <div>${label(d.homeKicker)}<h2 id="resin-entry-title">${esc(d.collectionTitle)}</h2></div>
      ${link('resin-frames.html', d.homeSeriesLink)}
    </div>
    <ul class="rf-strip" aria-labelledby="resin-entry-title">${[design,...d.concepts].map(panel).join('')}</ul>
  </section>`;
  function frameFeature({wholesale = false} = {}) {
    // The same order drives the initial image, thumbnails, lightbox and no-script links.
    const views = wholesale ? [product, ...d.views.filter(v => v !== product)] : d.views;
    const heading = wholesale ? '' : `<div class="rf-heading">${label(d.homeKicker)}<h1 id="resin-title">${esc(d.collectionTitle)}</h1></div>`;
    const actions = wholesale
      ? `<div class="rf-buyer-links">${inquiry(1, 'rf-link', d.sampleLink)}${inquiry(0, 'rf-link', d.catalogueLink)}</div>`
      : link('wholesale.html', d.retailLink);
    return `<section class="rf-wrap rf-feature${wholesale ? ' rf-model' : ''}" aria-labelledby="${wholesale ? 'model-heading' : 'resin-title'}">${heading}
      <div class="rf-gallery">
        <div class="rf-images" aria-live="polite">${views.map(v => photo(v, 'gallery', !wholesale && v === design)).join('')}</div>
        <div class="rf-controls" role="group" aria-label="${esc(d.filterLabel)}" hidden>
          ${views.map((v,i) => `<button type="button" aria-pressed="${i===0}"><img src="${variant(v, thumbWidth)}" alt="" width="60" height="40" loading="lazy" decoding="async">${esc(v.label)}</button>`).join('')}
        </div>
      </div>
      <div class="rf-info"><div>${label(d.firstLabel)}<h2 id="model-heading">${esc(d.firstTitle)}</h2><p>${esc(d.frameIntro)}</p></div>
        <div class="rf-details">
          ${essentials}
          <details${wholesale ? ' open' : ''}><summary>${esc(d.detailsLabel)}</summary>${specs(Object.values(moreSpecs))}</details>
          ${actions}
        </div>
      </div>
    </section>`;
  }
  const resin = `<main id="main" class="rf">
    ${frameFeature()}
    ${concepts}
  </main>`;
  const copyIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';
  const emailOption = `<div class="rf-email">
    <a href="mailto:${esc(d.email)}">${esc(d.email)}</a>
    <button type="button" hidden>${copyIcon}Copy email</button>
    <span role="status"></span>
  </div>`;
  const inquiryDialog = `<dialog class="rf-inquiry" id="inquiry" aria-labelledby="inquiry-title">
    <div class="rf-inquiry-head">
      <p class="rf-kicker"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>Wholesale inquiry</p>
      <button type="button" data-close aria-label="Close inquiry"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
    </div>
    <h2 id="inquiry-title"></h2>
    <form method="dialog">
      <fieldset class="rf-fields">
        <legend class="sr-only">Your contact details and inquiry</legend>
        <label>Your name<input name="name" autocomplete="name" required maxlength="100"></label>
        <label>Email address<input name="email" type="email" autocomplete="email" required maxlength="254" autocapitalize="none" spellcheck="false"></label>
        <label>Store or company <span>(optional)</span><input name="company" autocomplete="organization" maxlength="140"></label>
        <label>Phone or WhatsApp <span>(optional)</span><input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
        <label class="rf-message">Message<textarea name="message" rows="4" id="inquiry-message" required maxlength="3000"></textarea></label>
        <input type="text" name="_honey" hidden tabindex="-1" autocomplete="off" aria-hidden="true">
      </fieldset>
      <p class="rf-fineprint">We’ll use your details to reply. FormSubmit forwards your inquiry to Malie Kai and keeps it for 30 days.</p>
      <button type="submit" class="rf-button">Send inquiry</button>
      <p role="status" tabindex="-1"></p>
      <p class="rf-alternative">Or email <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>
    </form>
    <div data-success hidden tabindex="-1">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>
      <p>Thank you for getting in touch. We’ll reply to the email address you provided.</p>
      <button class="rf-button" type="button" data-done>Done</button>
    </div>
  </dialog>`;
  const trade = `<main id="main" class="rf">
    <section class="rf-trade" aria-labelledby="buyer-heading">
      <div>${label(d.heroLabel)}<h1 id="buyer-heading">${esc(d.heading)}</h1>
        <p>${esc(d.heroIntro)}</p><div class="rf-actions">${inquiry(0)}${inquiry(1,'rf-link')}</div>${emailOption}</div>
      <figure>${image(scene,'trade',true)}<figcaption>${esc(scene.caption)}</figcaption></figure>
    </section>
    ${frameFeature({wholesale: true})}
    ${concepts}
    <section class="rf-wrap rf-contact" aria-labelledby="contact-heading">
      <div>${label(d.contactLabel)}<h2 id="contact-heading">${esc(d.contactTitle)}</h2>
        <p>${esc(d.contactText)}</p><p class="rf-terms">${esc(d.terms)}</p></div>
      <div class="rf-contact-actions">${inquiry(2)}
        ${emailOption}</div>
    </section>
    ${inquiryDialog}
  </main>`;
  return {entries, resin, trade};
}

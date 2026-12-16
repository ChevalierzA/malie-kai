// Resin and wholesale are separate from the multi-photo gallery.
export function resinSections(data, esc, arrow) {
  const d = data;
  const [design, product, scene] = d.views;
  const src = v => 'assets/images/' + esc(v.file);
  const image = (v, eager = false) => `<img src="${src(v)}" width="${v.width || 1536}" height="${v.height || 1024}" alt="${esc(v.alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
  const label = text => `<p class="rf-kicker">${esc(text)}</p>`;
  const conceptId = view => 'concept-' + view.name.toLowerCase();
  const link = (url, text, style = 'rf-link') => `<a class="${style}" href="${esc(url)}">${esc(text)}${arrow}</a>`;
  function inquiry(index, style = 'rf-button') {
    const [text, subject, body] = d.actions[index];
    const encoded = encodeURIComponent(body.replace(/\r?\n/g, '\r\n'));
    return link(`mailto:${d.email}?subject=${encodeURIComponent(subject)}&body=${encoded}`, text, style);
  }
  const zoomIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M14 4h6v6m-7 1 7-7M10 20H4v-6m7-1-7 7"/></svg>';
  function photo(v, eager = false) {
    const caption = v.caption || `${v.name} · ${d.caption}`;
    return `<figure class="rf-photo">
      <a class="rf-expand" href="${src(v)}" aria-label="${esc(d.viewLabel + ' — ' + caption)}" data-caption="${esc(caption)}">${image(v, eager)}<span>${zoomIcon}</span></a>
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
        ${photo(v)}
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
      ${image(view)}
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
  const resin = `<main id="main" class="rf">
    <section class="rf-wrap rf-feature" aria-labelledby="resin-title">
      <div class="rf-heading">${label(d.homeKicker)}<h1 id="resin-title">${esc(d.collectionTitle)}</h1></div>
      <div class="rf-gallery">
        <div class="rf-images" aria-live="polite">${d.views.map((v,i) => photo(v,i===0)).join('')}</div>
        <div class="rf-controls" role="group" aria-label="${esc(d.filterLabel)}" hidden>
          ${d.views.map((v,i) => `<button type="button" aria-pressed="${i===0}"><img src="${src(v)}" alt="" width="60" height="40" loading="lazy">${esc(v.label)}</button>`).join('')}
        </div>
      </div>
      <div class="rf-info"><div>${label(d.firstLabel)}<h2>${esc(d.firstTitle)}</h2><p>${esc(d.frameIntro)}</p></div>
        <div class="rf-details">
          ${essentials}
          <details><summary>${esc(d.detailsLabel)}</summary>${specs(Object.values(moreSpecs))}</details>
          ${link('wholesale.html', d.retailLink)}
        </div>
      </div>
    </section>
    ${concepts}
  </main>`;
  const trade = `<main id="main" class="rf">
    <section class="rf-trade" aria-labelledby="buyer-heading">
      <div>${label(d.heroLabel)}<h1 id="buyer-heading">${esc(d.heading)}</h1>
        <p>${esc(d.heroIntro)}</p><div class="rf-actions">${inquiry(0)}${inquiry(1,'rf-link')}</div></div>
      <figure>${image(scene,true)}<figcaption>${esc(scene.caption)}</figcaption></figure>
    </section>
    <section class="rf-wrap rf-model" aria-labelledby="model-heading">
      <div>${label(d.firstLabel)}<h2 id="model-heading">${esc(d.firstTitle)}</h2><p>${esc(d.firstText)}</p></div>
      ${photo(product)}<div>${specs(Object.values(d.specs))}${link('resin-frames.html',d.resinBack)}</div>
    </section>
    ${concepts}
    <section class="rf-wrap rf-contact" aria-labelledby="contact-heading">
      <div>${label(d.contactLabel)}<h2 id="contact-heading">${esc(d.contactTitle)}</h2>
        <p>${esc(d.contactText)}</p><p class="rf-terms">${esc(d.terms)}</p></div>
      <div class="rf-contact-actions">${inquiry(2)}
        <a class="rf-link" href="mailto:${esc(d.email)}">${esc(d.email)}</a></div>
    </section>
  </main>`;
  return {entries, resin, trade};
}

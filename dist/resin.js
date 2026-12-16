// The static page shows every view and keeps a direct image link without JS.
(() => {
  for (const gallery of document.querySelectorAll('.rf-gallery')) {
    const controls = gallery.querySelector('.rf-controls');
    const photos = [...gallery.querySelectorAll('.rf-photo')];
    const buttons = [...controls.querySelectorAll('button')];
    const select = index => {
      photos.forEach((photo, i) => { photo.hidden = i !== index; });
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    };
    buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
    select(0);
    controls.hidden = false;
  }

  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return;
  dialog.className = 'rf-dialog';
  dialog.setAttribute('aria-label', 'Frame image viewer');
  dialog.setAttribute('aria-describedby', 'rf-caption');
  dialog.innerHTML = `<div class="rf-tools">
    <span id="rf-caption" aria-live="polite"></span>
    <button type="button" autofocus>Close ×</button></div>
    <div class="rf-viewport" role="region" aria-label="Frame detail"><img alt=""></div>
    <div class="rf-tools"><button type="button">← Previous</button>
    <span></span><button type="button" class="rf-zoom">Zoom in</button><button type="button">Next →</button></div>`;
  document.body.append(dialog);
  const [close, prev, zoom, next] = dialog.querySelectorAll('button');
  const [caption, count] = dialog.querySelectorAll('span');
  const image = dialog.querySelector('img');
  const viewport = image.parentElement;
  function setZoom(active) {
    zoom.textContent = active ? 'Zoom out' : 'Zoom in';
    viewport.classList.toggle('is-zoomed', active);
    viewport.tabIndex = active ? 0 : -1;
    viewport.scrollLeft = active ? (viewport.scrollWidth - viewport.clientWidth) / 2 : 0;
    viewport.scrollTop = active ? (viewport.scrollHeight - viewport.clientHeight) / 2 : 0;
  }
  const toggleZoom = () => setZoom(!viewport.classList.contains('is-zoomed'));
  zoom.onclick = toggleZoom;
  image.onclick = toggleZoom;
  let group = [];
  let index = 0;
  function show(i) {
    index = (group.length + i) % group.length;
    const anchor = group[index];
    setZoom(false);
    image.src = anchor.href;
    image.alt = anchor.querySelector('img').alt;
    const illustrative = anchor.closest('.rf-ideas') ? ' · Illustrative year only' : '';
    caption.textContent = anchor.dataset.caption + illustrative;
    count.textContent = (index + 1) + ' / ' + group.length;
    prev.hidden = next.hidden = count.hidden = group.length < 2;
  }
  for (const anchor of document.querySelectorAll('.rf-expand')) {
    anchor.setAttribute('aria-haspopup', 'dialog');
    anchor.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const container = anchor.closest('.rf-gallery, .rf-ideas');
      group = container ? [...container.querySelectorAll('.rf-expand')] : [anchor];
      show(group.indexOf(anchor));
      dialog.showModal();
    });
  }
  close.onclick = () => dialog.close();
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target === viewport && viewport.classList.contains('is-zoomed')) return;
    if (group.length < 2) return;
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
})();

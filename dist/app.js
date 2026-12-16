const header = document.querySelector('.site-header');
const toggle = header?.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
if (header && toggle && nav) {
  header.classList.add('has-menu');
  const setOpen = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('span').textContent = open ? 'Close' : 'Menu';
    toggle.querySelector('svg path')?.setAttribute('d', open ? 'M6 6l12 12M18 6 6 18' : 'M4 8h16M4 16h16');
    header.classList.toggle('menu-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (event.target.closest('a')) setOpen(false);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setOpen(false);
  });
  matchMedia('(min-width: 921px)').addEventListener('change', () => setOpen(false));
}

// Native anchors may land before the gallery and webfonts finish changing layout.
// Correct arrival only; a visitor's first interaction cancels later corrections.
(() => {
  if (!document.querySelector('.accordion-gallery')) return;
  const arrivalHash = location.hash;
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  let arriving = !returning && Boolean(arrivalHash);
  const targetFor = hash => {
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return null; }
    const section = document.getElementById(id);
    if (id === 'collection' && new URL(location.href).searchParams.has('frame') && matchMedia('(max-width: 700px)').matches) {
      return document.querySelector('.ag-selected') || section;
    }
    return section;
  };
  const align = (hash, focus = false) => {
    const target = targetFor(hash);
    if (!target) return;
    const top = window.scrollY + target.getBoundingClientRect().top - 32;
    window.scrollTo({top: Math.max(0, top), behavior: 'instant'});
    if (!focus) return;
    const focusTarget = hash === '#collection' ? document.querySelector('.ag-selected .ag-toggle') || target : target;
    if (!focusTarget.matches('a,button,[tabindex]')) {
      focusTarget.setAttribute('tabindex', '-1');
      focusTarget.addEventListener('blur', () => focusTarget.removeAttribute('tabindex'), {once: true});
    }
    focusTarget.focus({preventScroll: true});
  };
  const alignArrival = () => {
    if (arriving && location.hash === arrivalHash) align(arrivalHash, true);
  };
  const afterLayout = () => requestAnimationFrame(alignArrival);
  const cancelArrival = () => { arriving = false; };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(name => {
    window.addEventListener(name, cancelArrival, {once: true, passive: true});
  });
  document.addEventListener('DOMContentLoaded', alignArrival, {once: true});
  document.addEventListener('DOMContentLoaded', () => {
    window.ScrollTrigger?.addEventListener('refresh', afterLayout);
  }, {once: true});
  window.addEventListener('load', afterLayout, {once: true});
  window.addEventListener('pageshow', event => { if (!event.persisted) afterLayout(); });
  document.fonts?.ready.then(afterLayout);
  window.addEventListener('pagehide', cancelArrival);
  window.addEventListener('hashchange', () => {
    cancelArrival();
    requestAnimationFrame(() => align(location.hash));
  });
})();

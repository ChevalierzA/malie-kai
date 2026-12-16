/* Native adaptation of React Bits Accordion Gallery (David Haz).
 * Source and license: assets/vendor/react-bits/source.json and LICENSE.md.
 * GSAP exclusively owns panel flex growth and media transforms.
 */
(() => {
  'use strict';
  const root = document.querySelector('.accordion-gallery');
  const { gsap } = window;
  if (!root || !gsap) return;

  const settings = {
    defaultIndex: 0,
    expandRatio: 0.38,
    tabletExpandRatio: 0.46,
    gap: 12,
    mobileGap: 10,
    radius: 16,
    duration: 0.55,
    mobileDuration: 0.38,
    ease: 'power3.out',
    parallax: 0.12
  };
  // Grayscale and tilt are deliberately omitted to preserve product color and shape.
  const panels = [...root.querySelectorAll('.ag-panel')];
  const buttons = panels.map(panel => panel.querySelector('.ag-toggle'));
  const captions = panels.map(panel => panel.querySelector('.ag-caption'));
  const media = panels.map(panel => panel.querySelector('.ag-media'));
  const frameIds = panels.map(panel => panel.dataset.frame);
  const stateKey = 'malie-kai:collection-frame';
  const initialFrame = () => {
    const requested = new URL(location.href).searchParams.get('frame');
    if (frameIds.includes(requested)) return requested;
    if (frameIds.includes(history.state?.collectionFrame)) return history.state.collectionFrame;
    try { if (location.hash === '#collection') return sessionStorage.getItem(stateKey); } catch {}
    return null;
  };
  let active = frameIds.indexOf(initialFrame());
  if (active < 0) active = Math.min(settings.defaultIndex, panels.length - 1);
  let match;
  const remember = () => {
    const frame = frameIds[active];
    // History belongs to this entry; session storage is only a same-tab fallback.
    try {
      const url = new URL(location.href);
      if (url.searchParams.has('frame')) url.searchParams.set('frame', frame);
      history.replaceState({...history.state, collectionFrame: frame}, '', url);
    } catch {}
    try { sessionStorage.setItem(stateKey, frame); } catch {}
  };
  remember();

  function mount() {
    match = gsap.matchMedia();
    match.add({
      desktop: '(min-width: 701px)',
      mobile: '(max-width: 700px)',
      reduced: '(prefers-reduced-motion: reduce)'
    }, context => {
      const { mobile, reduced } = context.conditions;
      const cleanups = [];
      let timeline;
      let lastWidth = 0, lastTextSize = 0;
      let mediaWidth;
      let grow;
      root.classList.add('ag-enhanced');
      root.style.setProperty('--ag-gap', `${mobile ? settings.mobileGap : settings.gap}px`);
      root.style.setProperty('--ag-radius', `${mobile ? 12 : settings.radius}px`);

      context.add('render', (animate = true) => {
        timeline?.kill();
        const duration = animate && !reduced ? (mobile ? settings.mobileDuration : settings.duration) : 0;
        panels.forEach((panel, index) => {
          const selected = index === active;
          panel.classList.toggle('ag-selected', selected);
          buttons[index].setAttribute('aria-expanded', String(selected));
          captions[index].inert = !selected;
          captions[index].setAttribute('aria-hidden', String(!selected));
        });
        timeline = gsap.timeline({defaults: {duration, ease: settings.ease, overwrite: 'auto'}});
        panels.forEach((panel, index) => {
          const selected = index === active;
          const drift = Math.max(-1.5, Math.min(1.5, active - index));
          timeline.to(panel, {flexGrow: selected ? grow : 1}, 0)
            .to(media[index], {
              xPercent: -50, yPercent: -50,
              x: mobile || selected ? 0 : drift * settings.parallax * mediaWidth * 0.06,
              y: 0
            }, 0);
        });
      });

      const measure = () => {
        // Read layout width, not the temporary scale used by the focus reveal.
        const width = parseFloat(getComputedStyle(root).width);
        const textSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
        if (!width || (Math.abs(width - lastWidth) < 0.5 && textSize === lastTextSize)) return;
        lastWidth = width;
        lastTextSize = textSize;
        const gap = mobile ? settings.mobileGap : settings.gap;
        const ratio = width < 800 ? settings.tabletExpandRatio : settings.expandRatio;
        const extraCaption = Math.max(0, textSize * 7 - 112);
        const photoHeight = mobile ? Math.min(width * 1.25 + 76, 520) + extraCaption : Math.min(600, Math.max(480, width * 0.44)) + extraCaption;
        const collapsedHeight = Math.max(64, textSize * 4);
        const totalHeight = mobile ? photoHeight + (panels.length - 1) * (collapsedHeight + gap) : photoHeight;
        mediaWidth = mobile ? width : (width - gap * (panels.length - 1)) * ratio;
        grow = mobile ? photoHeight / collapsedHeight : ratio * (panels.length - 1) / (1 - ratio);
        root.style.height = `${totalHeight}px`;
        root.style.setProperty('--ag-media-width', `${mediaWidth}px`);
        root.style.setProperty('--ag-media-height', `${photoHeight}px`);
        context.render(false);
      };
      const activate = index => {
        if (index === active) return;
        active = index;
        remember();
        context.render();
      };
      const listen = (element, name, fn) => {
        element.addEventListener(name, fn);
        cleanups.push(() => element.removeEventListener(name, fn));
      };
      buttons.forEach((button, index) => {
        listen(button, 'click', () => activate(index));
        listen(button, 'focus', () => activate(index));
        listen(panels[index], 'pointerenter', event => {
          const keyboardInside = root.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
          if (!mobile && event.pointerType === 'mouse' && !keyboardInside) activate(index);
        });
        listen(button, 'keydown', event => {
          let next;
          if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % panels.length;
          else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + panels.length) % panels.length;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = panels.length - 1;
          if (next === undefined) return;
          event.preventDefault();
          buttons[next].focus({preventScroll: true});
          // The phone gallery can exceed a viewport. Keep keyboard selection visible
          // only when it would otherwise be offscreen; native page scrolling is retained.
          if (mobile) buttons[next].scrollIntoView({block: 'nearest', behavior: 'instant'});
        });
      });
      listen(document, 'visibilitychange', () => { if (document.hidden) timeline?.progress(1); });
      listen(window, 'pagehide', () => timeline?.progress(1));
      // Apply gallery height changes outside the observer's delivery cycle.
      let resizeFrame;
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(measure);
      });
      observer.observe(root);
      measure();
      return () => {
        timeline?.kill();
        observer.disconnect();
        cancelAnimationFrame(resizeFrame);
        cleanups.forEach(cleanup => cleanup());
        root.classList.remove('ag-enhanced');
        // Only clear properties owned by the gallery; the reveal owns its layer.
        ['height', '--ag-gap', '--ag-radius', '--ag-media-width', '--ag-media-height']
          .forEach(property => root.style.removeProperty(property));
        panels.forEach((panel, index) => {
          panel.classList.remove('ag-selected');
          buttons[index].removeAttribute('aria-expanded');
          captions[index].inert = false;
          captions[index].removeAttribute('aria-hidden');
        });
      };
    });
  }
  mount();
  window.addEventListener('pagehide', event => {
    // Keep the measured layout in BFCache so native Back restores its scroll position.
    if (!event.persisted) { match?.revert(); match = null; }
  });
  window.addEventListener('pageshow', event => { if (event.persisted && !match) mount(); });
})();

// Keep the landscape selection local to this visit, separate from ?frame.
(() => {
  const strip = document.querySelector('#resin .rf-strip');
  if (!strip || !CSS.supports('width', '1cqi')) return;
  const panels = [...strip.querySelectorAll('.rf-panel')];
  const buttons = panels.map(panel => panel.querySelector('.rf-switch'));
  const captions = panels.map(panel => panel.querySelector('.rf-caption'));
  const stacked = () => getComputedStyle(strip).flexDirection === 'column';
  let active = -1;
  function select(index) {
    if (index === active) return;
    active = index;
    panels.forEach((panel, i) => {
      const open = i === active;
      panel.classList.toggle('is-active', open);
      buttons[i].setAttribute('aria-expanded', String(open));
      captions[i].inert = !open;
    });
  }
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => select(i));
    button.addEventListener('focus', () => select(i));
    panels[i].addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || stacked()) return;
      if (strip.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) return;
      select(i);
    });
    button.addEventListener('keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const last = buttons.length - 1;
      let next;
      switch (event.key) {
        case 'ArrowRight': case 'ArrowDown': next = i === last ? 0 : i + 1; break;
        case 'ArrowLeft': case 'ArrowUp': next = i === 0 ? last : i - 1; break;
        case 'Home': next = 0; break;
        case 'End': next = last; break;
        default: return;
      }
      event.preventDefault();
      buttons[next].focus({preventScroll: true});
      if (stacked()) buttons[next].scrollIntoView({block:'nearest', behavior:'instant'});
    });
  });
  // Save a return position only for same-tab navigation from this section.
  // Native Back may restore the document from memory or rebuild it from scratch.
  strip.closest('#resin').addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || link.target || link.hasAttribute('download')) return;
    const panel = panels[active];
    const resinReturn = {design:panel.dataset.design, top:panel.getBoundingClientRect().top};
    try { history.replaceState({...history.state, resinReturn}, ''); } catch {}
  });
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const saved = returning && history.state?.resinReturn;
  select(Math.max(0, panels.findIndex(panel => panel.dataset.design === saved?.design)));
  strip.classList.add('is-ready');

  // All captions have the expanded card's width, even while folded. Measure
  // their natural height so larger text never overlaps the photo or shifts the
  // following sections when a different design opens.
  const measure = () => {
    const height = Math.max(...captions.map(caption => caption.getBoundingClientRect().height));
    strip.style.setProperty('--rf-caption-height', height + 'px');
  };
  measure();
  const observer = new ResizeObserver(measure);
  captions.forEach(caption => observer.observe(caption));

  window.addEventListener('pageshow', event => {
    const {resinReturn, ...state} = history.state || {};
    if (!resinReturn) return;
    try { history.replaceState(state, ''); } catch {}
    // Native scroll restoration can also be incomplete on a cached return.
    if ((!returning && !event.persisted) || !Number.isFinite(resinReturn.top)) return;
    requestAnimationFrame(() => {
      const panel = panels[active];
      if (panel.dataset.design !== resinReturn.design) return;
      const offset = panel.getBoundingClientRect().top - resinReturn.top;
      if (Math.abs(offset) > 1) window.scrollBy({top:offset, behavior:'instant'});
    });
  });
})();

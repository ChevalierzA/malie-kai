/* Focus reveal adapted from the supplied React Bits FadeContent example.
 * Vanilla GSAP: duration 2s, power2.out, stagger .1s, threshold .1, once.
 * React Bits attribution: assets/vendor/react-bits/LICENSE.md.
 */
(() => {
  'use strict';
  const { gsap, ScrollTrigger } = window;
  // Progressive enhancement: HTML and keyboard navigation work without either file.
  if (!gsap || !ScrollTrigger) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  gsap.registerPlugin(ScrollTrigger);

  const scenes = [];
  const blur = matchMedia('(max-width: 700px), (pointer: coarse)').matches ? 6 : 12;
  const clearProps = 'opacity,filter,transform,willChange';
  let disposed = false;

  function finish(scene) {
    if (scene.done) return;
    scene.timeline.progress(1).pause();
    scene.trigger?.kill();
  }

  function add(selector, children = false) {
    document.querySelectorAll(selector).forEach(root => {
      const targets = children ? [...root.children] : [root];
      if (!targets.length) return;
      const scene = { root, targets, done: false, timeline: null, trigger: null };
      scenes.push(scene);
      root.dataset.focusState = 'pending';
      scene.timeline = gsap.timeline({
        id: `malie-focus-${scenes.length}`,
        paused: true,
        defaults: { ease: 'power2.out', stagger: 0.1 },
        onStart: () => {
          root.dataset.focusState = 'playing';
          gsap.set(targets, { willChange: 'transform,opacity,filter' });
        },
        onComplete: () => {
          scene.done = true;
          root.dataset.focusState = 'complete';
          gsap.set(targets, { clearProps });
          scene.trigger?.kill();
        }
      })
        // Opacity rather than visibility keeps pending links keyboard reachable.
        .fromTo(targets, { opacity: 0 }, { opacity: 1, duration: 1.2 }, 0)
        .fromTo(targets, { filter: `blur(${blur}px)`, scale: 0.97 }, {
          filter: 'blur(0px)', scale: 1, duration: 2
        }, 0);

      if (root.getBoundingClientRect().bottom <= 0 || root.contains(document.activeElement)) {
        finish(scene);
        return;
      }
      scene.trigger = ScrollTrigger.create({
        trigger: root,
        start: 'top 90%',
        once: true,
        onEnter: () => { if (!scene.done) scene.timeline.play(); },
        // A quick scroll must never leave already-passed content blurred.
        onLeave: () => finish(scene)
      });
      if (scene.done) scene.trigger.kill();
    });
  }

  function revealWithin(target) {
    if (!(target instanceof Element)) return;
    scenes.forEach(scene => {
      if (scene.root.contains(target) || target.contains(scene.root)) finish(scene);
    });
  }
  const onInteraction = event => revealWithin(event.target);
  const onHash = () => {
    const id = location.hash.slice(1);
    if (!id || ['top', 'main'].includes(id)) return;
    let target;
    try { target = document.getElementById(decodeURIComponent(id)); } catch { return; }
    revealWithin(target);
  };
  const onHidden = () => {
    if (document.hidden) scenes.filter(scene => scene.timeline.isActive()).forEach(finish);
  };
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    scenes.forEach(scene => {
      scene.trigger?.kill();
      scene.timeline?.kill();
      gsap.set(scene.targets, { clearProps });
      scene.root.dataset.focusState = 'complete';
      scene.done = true;
    });
    document.removeEventListener('focusin', onInteraction, true);
    document.removeEventListener('pointerdown', onInteraction, true);
    document.removeEventListener('visibilitychange', onHidden);
    window.removeEventListener('hashchange', onHash);
    reduced.removeEventListener('change', onPreference);
  };
  const onPreference = () => { if (reduced.matches) dispose(); };

  try {
    // Each target has one owner. Gallery internals, hover transforms, the menu,
    // and the spinning logo are deliberately outside these target lists.
    add('.collection-heading', true);
    add('.accordion-gallery');
    add('.story-intro', true);
    add('.story-photo img');
    add('.story-note', true);
    add('.story-composition figcaption');
    add('.ocean-copy', true);
    add('.site-footer', true);
    add('.frame-image img');
    add('.frame-copy', true);
    add('.frame-next', true);
    add('.not-found', true);
    onHash();
    document.addEventListener('focusin', onInteraction, true);
    document.addEventListener('pointerdown', onInteraction, true);
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('hashchange', onHash);
    reduced.addEventListener('change', onPreference);
    // BFCache returns a fully readable page without replaying old entrances.
    window.addEventListener('pagehide', dispose, { once: true });
    window.addEventListener('beforeprint', dispose, { once: true });
    const refresh = () => { if (!disposed) ScrollTrigger.refresh(); };
    window.addEventListener('load', refresh, { once: true });
    document.fonts?.ready.then(refresh);
  } catch (error) {
    dispose();
    console.warn('Focus enhancement unavailable; content remains visible.', error);
  }
})();

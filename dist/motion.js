(() => {
  'use strict';

  const hero = document.querySelector('.hero');
  const { gsap, SplitText } = window;
  // The complete HTML stays visible if the optional GSAP dependency fails.
  if (!hero || !gsap) return;
  if (SplitText) gsap.registerPlugin(SplitText);

  const headline = hero.querySelector('h1');
  const intro = hero.querySelector('p');
  const action = hero.querySelector('.button');
  const image = hero.querySelector('.hero-picture img');
  const targets = [headline, intro, action, image];
  let heroPlayed = false;
  let media;

  const finishLayer = element => element.classList.remove('motion-active');
  const clearLayers = () => targets.forEach(finishLayer);

  function mount() {
    media = gsap.matchMedia();
    media.add({
      desktop: '(min-width: 701px)',
      mobile: '(max-width: 700px)',
      coarse: '(pointer: coarse)',
      reduced: '(prefers-reduced-motion: reduce)'
    }, context => {
      const { mobile, coarse, reduced } = context.conditions;
      const compact = mobile || coarse;
      const duration = compact ? 0.45 : 0.8;
      const stagger = compact ? 0.025 : 0.05;
      const copyPosition = compact ? 'words+=0.06' : 'words+=0.12';
      if (reduced) {
        heroPlayed = true;
        clearLayers();
        return;
      }

      // Read geometry together, before writing any animation styles.
      const heroRect = hero.getBoundingClientRect();
      const cleanups = [];
      const activeTimelines = [];
      const deepLink = location.hash && !['#top', '#main'].includes(location.hash);

      if (!heroPlayed && !deepLink && heroRect.top > -32) {
        heroPlayed = true;
        // Split words inside the existing rows, never the responsive line structure.
        // Words stay in normal flow: font loading and resizing need no fixed measurements.
        const originalLabel = headline.getAttribute('aria-label');
        let split;
        if (SplitText) {
          const rows = [...headline.children];
          headline.setAttribute('aria-label', rows.map(row => row.textContent.trim()).join(' '));
          split = SplitText.create(rows, { type: 'words', tag: 'span', wordsClass: 'hero-word', aria: 'hidden' });
        }
        const headingTargets = split ? split.words : [headline];
        const heroTargets = [...headingTargets, intro, action, image];
        const restoreHeading = () => {
          if (!split) return;
          split.revert();
          split = null;
          if (originalLabel === null) headline.removeAttribute('aria-label');
          else headline.setAttribute('aria-label', originalLabel);
        };
        cleanups.push(restoreHeading);
        const entrance = gsap.timeline({
          id: 'malie-hero-entrance',
          defaults: { duration, ease: 'power2.out' },
          onStart: () => heroTargets.forEach(el => el.classList.add('motion-active')),
          onComplete: () => {
            gsap.set(heroTargets, { clearProps: 'transform,opacity,filter' });
            heroTargets.forEach(finishLayer);
            restoreHeading();
          }
        });
        entrance.addLabel('scene', 0).addLabel('words', compact ? 0.02 : 0.04)
          .fromTo(image, { scale: mobile ? 1.012 : 1.025 }, {
            scale: 1, duration,
            ease: 'power2.out', clearProps: 'transform'
          }, 'scene')
          .fromTo(headingTargets, { opacity: compact ? 0.7 : 0.4 }, {
            opacity: 1, duration: compact ? 0.25 : 0.4, stagger
          }, 'words')
          .fromTo(headingTargets, { filter: `blur(${compact ? 1 : 4}px)` }, {
            filter: 'blur(0px)', duration: compact ? 0.18 : 0.35, stagger
          }, 'words')
          .fromTo(headingTargets, { scale: compact ? 0.995 : 0.985 }, {
            scale: 1, stagger
          }, 'words')
          .fromTo([intro, action], { opacity: compact ? 0.7 : 0.4 }, {
            opacity: 1, duration: compact ? 0.25 : 0.4, stagger
          }, copyPosition)
          .fromTo([intro, action], { filter: `blur(${compact ? 1 : 4}px)` }, {
            filter: 'blur(0px)', duration: compact ? 0.18 : 0.35, stagger
          }, copyPosition)
          .fromTo([intro, action], { scale: compact ? 0.995 : 0.985 }, {
            scale: 1, stagger
          }, copyPosition);
        activeTimelines.push(entrance);
        const finishEntrance = () => entrance.progress(1);
        action.addEventListener('focus', finishEntrance);
        action.addEventListener('pointerdown', finishEntrance);
        cleanups.push(() => {
          action.removeEventListener('focus', finishEntrance);
          action.removeEventListener('pointerdown', finishEntrance);
        });
      }
      heroPlayed = true;

      const finishWhenHidden = () => {
        if (document.hidden) activeTimelines.filter(tl => tl.isActive()).forEach(tl => tl.progress(1));
      };
      document.addEventListener('visibilitychange', finishWhenHidden);
      return () => {
        cleanups.forEach(cleanup => cleanup());
        document.removeEventListener('visibilitychange', finishWhenHidden);
        clearLayers();
      };
    });
  }

  mount();
  window.addEventListener('pagehide', () => { media?.revert(); media = null; clearLayers(); });
  window.addEventListener('pageshow', event => { if (event.persisted && !media) mount(); });
})();

/* Five photographs, five years: a brief light across the real photo openings.
 * GSAP owns only the decorative rect opacity. Image, type and links stay visible.
 */
(() => {
  'use strict';
  const story = document.querySelector('#story');
  const { gsap } = window;
  if (!story || !gsap || !('IntersectionObserver' in window)) return;
  const photo = story.querySelector('.story-photo');
  const image = photo.querySelector('img');
  const years = [...story.querySelectorAll('.story-years rect')];
  const link = story.querySelector('.story-link');
  let media;
  let seen = false;
  let lastPlayed = -Infinity;

  function mount() {
    media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      let inView = false;
      const clear = () => {
        years.forEach(year => {
          year.style.removeProperty('opacity');
          year.style.removeProperty('will-change');
        });
        story.dataset.memoryState = 'idle';
      };
      const sequence = gsap.timeline({
        id: 'malie-story-years', paused: true,
        defaults: { ease: 'power2.out' },
        onStart: () => {
          story.dataset.memoryState = 'playing';
          years.forEach(year => { year.style.willChange = 'opacity'; });
        },
        onComplete: clear
      });
      sequence.addLabel('years', 0)
        .fromTo(years, { opacity: 0 }, { opacity: 1, duration: .18, stagger: .14 }, 'years')
        .to(years, { opacity: 0, duration: .42, stagger: .14 }, 'years+=0.22');

      const play = () => {
        if (!inView || document.hidden || !image.complete || !image.naturalWidth ||
            sequence.isActive() || performance.now() - lastPlayed < 2500) return;
        seen = true;
        lastPlayed = performance.now();
        sequence.restart();
      };
      const stop = () => { sequence.pause(0); clear(); };
      const playFirstView = () => { if (!seen) play(); };
      const onPointer = event => { if (event.pointerType !== 'touch') play(); };
      const onVisibility = () => {
        if (document.hidden) stop();
        else playFirstView();
      };
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= .55;
        if (inView) playFirstView();
        else stop();
      }, { threshold: [0, .55] });
      observer.observe(photo);
      image.addEventListener('load', playFirstView);
      photo.addEventListener('pointerenter', onPointer);
      link.addEventListener('pointerenter', onPointer);
      link.addEventListener('focus', play);
      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('beforeprint', stop);
      return () => {
        observer.disconnect();
        image.removeEventListener('load', playFirstView);
        photo.removeEventListener('pointerenter', onPointer);
        link.removeEventListener('pointerenter', onPointer);
        link.removeEventListener('focus', play);
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('beforeprint', stop);
        stop();
      };
    }, story);
  }
  mount();
  window.addEventListener('pagehide', () => { media?.revert(); media = null; });
  window.addEventListener('pageshow', event => { if (event.persisted && !media) mount(); });
})();

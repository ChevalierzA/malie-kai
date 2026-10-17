/* React Bits ScrollExpand, adapted from the supplied JavaScript + CSS source.
 * Attribution: assets/vendor/react-bits/LICENSE.md.
 * Native window scrolling + CSS sticky; GSAP owns only this section's clip,
 * media scale and copy transition. No wheel/touch interception or nested scroller.
 */
(() => {
  'use strict';
  const ocean = document.querySelector('#ocean');
  const { gsap, ScrollTrigger } = window;
  if (!ocean || !gsap || !ScrollTrigger || !CSS.supports('clip-path','inset(0% round 16px)')) return;
  gsap.registerPlugin(ScrollTrigger);
  const stage = ocean.querySelector('.ocean-stage');
  const frame = ocean.querySelector('.ocean-frame');
  const image = frame.querySelector('img');
  const heading = ocean.querySelector('h2');
  const promise = ocean.querySelector('p');
  const copy = ocean.querySelector('.ocean-copy');
  let media;
  let sequence;
  const smoothstep = t => t * t * (3 - 2 * t);

  function mount() {
    media = gsap.matchMedia();
    media.add({
      desktop:'(min-width: 701px)', mobile:'(max-width: 700px)',
      coarse:'(pointer: coarse)', short:'(max-height: 500px)',
      reduced:'(prefers-reduced-motion: reduce)'
    }, context => {
      const { mobile, coarse, short, reduced } = context.conditions;
      if (reduced || short) return;
      const compact = mobile || coarse;
      const options = compact
        ? {width:88,height:78,radius:12,zoom:1.07,distance:.55,smoothing:.08}
        : {width:70,height:72,radius:16,zoom:1.14,distance:.85,smoothing:.12};
      ocean.classList.add('is-scroll-expand');
      ocean.classList.toggle('is-scroll-compact',compact);
      const insetX=(100-options.width)/2;
      const insetY=(100-options.height)/2;
      const layers = active => {
        frame.style.willChange = active ? 'clip-path' : '';
        image.style.willChange = active ? 'transform' : '';
        heading.style.willChange = active ? 'transform,opacity' : '';
        promise.style.willChange = active ? 'transform' : '';
      };
      sequence = gsap.timeline({
        id:'malie-ocean-expand',defaults:{ease:smoothstep},
        scrollTrigger:{
          id:'malie-ocean-expand',trigger:ocean,start:'top top',
          end:()=>`+=${stage.offsetHeight*options.distance}`,
          scrub:options.smoothing,invalidateOnRefresh:true,
          onToggle:self=>layers(self.isActive),
          onRefresh:self=>layers(self.isActive)
        }
      });
      sequence.fromTo(frame,
        {clipPath:`inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${options.radius}px)`},
        {clipPath:'inset(0% 0% 0% 0% round 0px)',duration:1},0)
        .fromTo(image,{scale:options.zoom},{scale:1,duration:1},0)
        .fromTo(heading,{opacity:1,y:0},{opacity:0,y:compact?-16:-24,duration:.42},.36)
        // The pledge is readable from the first frame, then settles at center.
        .fromTo(promise,{y:0},{y:()=>-(heading.offsetHeight+parseFloat(getComputedStyle(copy).gap))/2,duration:.5},.5);
      return () => {
        layers(false);
        ocean.classList.remove('is-scroll-expand','is-scroll-compact');
        sequence = null;
      };
    },ocean);
  }
  mount();
  const refresh = () => { if (media) ScrollTrigger.refresh(); };
  document.fonts?.ready.then(refresh);
  window.addEventListener('load',refresh,{once:true});
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) sequence?.scrollTrigger?.getTween()?.progress(1);
  });
  window.addEventListener('pagehide',event=>{
    // Preserve track height in BFCache so native Back retains the same position.
    if (event.persisted) sequence?.scrollTrigger?.getTween()?.pause();
    else { media?.revert();media=null; }
  });
  window.addEventListener('pageshow',event=>{
    if (!event.persisted) return;
    if (!media) mount();
    refresh();
  });
})();

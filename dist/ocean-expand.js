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
      let animation, resizeFrame=0, lastGeometry='';
      const layers = active => {
        frame.style.willChange = active ? 'clip-path' : '';
        image.style.willChange = active ? 'transform' : '';
        heading.style.willChange = active ? 'transform,opacity' : '';
        promise.style.willChange = active ? 'transform' : '';
      };
      function fitCopy() {
        const width=stage.clientWidth;
        const height=parseFloat(getComputedStyle(stage).minHeight);
        const gap=parseFloat(getComputedStyle(copy).gap);
        const textHeight=heading.offsetHeight+promise.offsetHeight+gap;
        const textWidth=Math.max(heading.offsetWidth,promise.offsetWidth);
        const geometry=[width,height,textWidth,textHeight].join(',');
        if (geometry===lastGeometry || !width || !height) return;
        lastGeometry=geometry;
        // Rebuild only after a layout change, never in the scroll update loop.
        // Revert the old owner before assigning the same animated properties.
        animation?.revert();
        animation=null; sequence=null; layers(false);
        const constrained=textHeight+48>height;
        ocean.classList.toggle('is-scroll-static',constrained);
        if (constrained) { ScrollTrigger.refresh(); return; }
        const insetX=Math.min((100-options.width)/2,Math.max(0,(width-textWidth-24)/width*50));
        const insetY=Math.min((100-options.height)/2,Math.max(0,(height-textHeight-48)/height*50));
        animation=gsap.context(() => {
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
        },ocean);
        ScrollTrigger.refresh();
      }
      fitCopy();
      const scheduleFit = () => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame=requestAnimationFrame(fitCopy);
      };
      const resize=new ResizeObserver(scheduleFit);
      [stage,heading,promise].forEach(element=>resize.observe(element));
      // In static mode the content can remain taller than both viewport sizes.
      window.addEventListener('resize',scheduleFit,{passive:true});
      return () => {
        cancelAnimationFrame(resizeFrame);
        window.removeEventListener('resize',scheduleFit);
        resize.disconnect();
        animation?.revert();
        layers(false);
        ocean.classList.remove('is-scroll-expand','is-scroll-compact','is-scroll-static');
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

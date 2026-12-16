/* Native adaptation of React Bits StaggeredMenu (user-supplied JavaScript + CSS).
 * Reuses the site's GSAP; only this timeline owns the drawer/icon/label transforms.
 * Native dialog provides modal focus containment and background inertness.
 */
(() => {
  const header = document.querySelector('.sm-header');
  const dialog = document.querySelector('#site-menu');
  if (!header || !dialog || typeof dialog.showModal !== 'function') return;
  const trigger = header.querySelector('.sm-trigger');
  const close = dialog.querySelector('.sm-close');
  const panel = dialog.querySelector('.sm-panel');
  const layers = [...dialog.querySelectorAll('.sm-prelayer')];
  const labels = [...dialog.querySelectorAll('.sm-panel-itemLabel')];
  const scrim = dialog.querySelector('.sm-scrim');
  const icon = close.querySelector('.sm-icon');
  const text = close.querySelector('.sm-toggle-textInner');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 700px)');
  const gsap = window.gsap;
  let timeline;
  let opened = false;
  let destination = null;

  const placeClose = () => {
    const rect = trigger.getBoundingClientRect();
    // Keep the modal independent of the underlying document's scrollbar width.
    dialog.style.setProperty('--sm-viewport-width', `${innerWidth}px`);
    dialog.style.setProperty('--sm-toggle-top', `${Math.max(16, rect.top)}px`);
    dialog.style.setProperty('--sm-toggle-right', `${Math.max(20, innerWidth - rect.right)}px`);
  };
  const stop = () => { timeline?.kill(); timeline = null; dialog.classList.remove('sm-animating'); };
  const setOpenVisual = () => {
    if (gsap) {
      gsap.set([...layers, panel], {xPercent: 0});
      gsap.set(labels, {yPercent: 0, rotation: 0});
      gsap.set(icon, {rotation: 225});
      gsap.set(text, {yPercent: -50});
      gsap.set(scrim, {opacity: 1});
      gsap.set(close, {clearProps: 'color'});
    } else {
      [...layers, panel, ...labels].forEach(el => { el.style.transform = 'none'; });
      icon.style.transform = 'rotate(225deg)';
      text.style.transform = 'translateY(-50%)';
      scrim.style.opacity = '1';
    }
  };
  const finishClose = () => {
    dialog.classList.remove('sm-animating');
    document.documentElement.classList.remove('sm-modal-open');
    document.documentElement.style.removeProperty('--sm-scrollbar-width');
    if (dialog.open) dialog.close();
    trigger.setAttribute('aria-expanded', 'false');
    const hash = destination;
    destination = null;
    if (hash) {
      const target = document.querySelector(hash);
      if (!target) return;
      // Restore native anchor navigation after the modal releases scroll/focus.
      location.hash = hash;
      target.setAttribute('tabindex', '-1');
      target.focus({preventScroll: true});
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true});
    } else trigger.focus({preventScroll:true});
  };
  const openMenu = () => {
    if (opened) return;
    const entering = !dialog.open;
    stop();
    destination = null;
    opened = true;
    placeClose();
    if (entering) document.documentElement.style.setProperty('--sm-scrollbar-width', `${Math.max(0, innerWidth - document.documentElement.clientWidth)}px`);
    document.documentElement.classList.add('sm-modal-open');
    trigger.setAttribute('aria-expanded', 'true');
    if (entering && gsap && !reduced.matches) {
      gsap.set([...layers, panel], {xPercent:100});
      gsap.set(labels, {yPercent:110, rotation:6});
      gsap.set(icon, {rotation:0});
      gsap.set(text, {yPercent:0});
      gsap.set(scrim, {opacity:0});
      gsap.set(close, {color:getComputedStyle(trigger).color});
    }
    if (entering) { dialog.showModal(); panel.querySelector('nav').scrollTop = 0; }
    close.focus({preventScroll:true});
    if (!gsap || reduced.matches) { setOpenVisual(); return; }
    dialog.classList.add('sm-animating');
    const speed = compact.matches ? 0.82 : 1;
    timeline = gsap.timeline({
      defaults:{ease:'power4.out',overwrite:'auto'},
      onComplete:() => { dialog.classList.remove('sm-animating'); }
    });
    timeline.addLabel('layers',0).addLabel('panel',0.12*speed).addLabel('items',0.24*speed)
      .to(scrim,{opacity:1,duration:0.3*speed},'layers')
      .to(layers,{xPercent:0,duration:0.45*speed,stagger:0.07*speed},'layers')
      .to(panel,{xPercent:0,duration:0.56*speed},'panel')
      .to(labels,{yPercent:0,rotation:0,duration:0.7*speed,stagger:0.09*speed},'items')
      .to(icon,{rotation:225,duration:0.55*speed},'layers')
      .to(text,{yPercent:-50,duration:0.4*speed},'panel')
      .to(close,{color:getComputedStyle(panel).color,duration:0.2*speed},'panel');
  };
  const closeMenu = (hash = null, immediate = false) => {
    if (!dialog.open) return;
    if (!opened && !immediate) return;
    stop();
    opened = false;
    destination = hash;
    trigger.setAttribute('aria-expanded','false');
    if (!gsap || reduced.matches || immediate) { finishClose(); return; }
    dialog.classList.add('sm-animating');
    timeline = gsap.timeline({defaults:{duration:0.28,ease:'power3.in',overwrite:'auto'},onComplete:finishClose});
    timeline.to([...layers,panel],{xPercent:100},0)
      .to(scrim,{opacity:0},0)
      .to(icon,{rotation:0},0)
      .to(text,{yPercent:0},0)
      .to(close,{color:getComputedStyle(trigger).color},0);
  };
  trigger.addEventListener('click',openMenu);
  close.addEventListener('click',() => closeMenu());
  scrim.addEventListener('click',() => closeMenu());
  dialog.addEventListener('cancel',event => { event.preventDefault(); closeMenu(); });
  dialog.addEventListener('keydown',event => {
    if (event.key !== 'Tab') return;
    const controls = [close, ...dialog.querySelectorAll('.sm-panel-item')];
    const index = controls.indexOf(document.activeElement);
    const next = (index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
    event.preventDefault();
    controls[next].focus({preventScroll:true});
    if (next) controls[next].scrollIntoView({block:'nearest', behavior:'instant'});
  });
  dialog.addEventListener('click',event => {
    const link = event.target.closest('.sm-panel-item');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Only local hash targets use the drawer's focus and scroll logic.
    const href = link.getAttribute('href') || '';
    if (!href.startsWith('#') || href.length < 2) return;
    event.preventDefault();
    closeMenu(href);
  });
  // Keyboard users can interact immediately, even before the entrance finishes.
  panel.addEventListener('focusin',() => { if (opened) { stop(); setOpenVisual(); } });
  reduced.addEventListener('change',() => {
    if (!dialog.open || !reduced.matches) return;
    stop();
    if (opened) setOpenVisual(); else finishClose();
  });
  window.addEventListener('resize',() => { if (dialog.open) placeClose(); });
  window.addEventListener('pagehide',() => { if (dialog.open) closeMenu(null,true); else stop(); });
  header.classList.add('sm-ready');
  trigger.hidden = false;
})();

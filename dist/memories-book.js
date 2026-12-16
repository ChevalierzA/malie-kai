/* React Bits Folder — native Book / matte adaptation.
 * Copyright (c) 2026 David Haz. See assets/vendor/react-bits/LICENSE.md.
 * The supplied Folder's spring, tilt, magnetic hover and neighbour spacing are
 * adapted here. One sleeping spring loop owns every book/page transform;
 * existing site GSAP animations never target these elements.
 */
(() => {
  'use strict';
  const root = document.querySelector('.memory-book');
  if (!root) return;
  const section = root.closest('section');
  const gallery = document.querySelector('#resin .rf-strip');
  const stage = root.querySelector('.book-stage');
  const assembly = root.querySelector('.book-assembly');
  const back = root.querySelector('.book-back');
  const front = root.querySelector('.book-front');
  const pages = [...root.querySelectorAll('.book-page')];
  const contents = pages.map(page => page.querySelector('.book-page-content'));
  const selectors = pages.map(page => page.querySelector('.book-page-open'));
  const navigation = root.querySelector('.book-navigation');
  const previous = root.querySelector('.book-prev');
  const next = root.querySelector('.book-next');
  const overview = root.querySelector('.book-overview');
  const count = root.querySelector('.book-page-count');
  const announcement = root.querySelector('.book-announcement');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const TAU = Math.PI * 2, STEP = 1 / 240;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const spring = value => ({ value, velocity:0, target:value });
  const cover = spring(0), rx = spring(0), ry = spring(0);
  const sheets = pages.map(() => Object.fromEntries(Object.entries({x:0,y:0,z:0,scale:1,turn:0,alpha:1,mx:0,my:0}).map(([key,value])=>[key,spring(value)])));
  const allSprings = [cover,rx,ry,...sheets.flatMap(Object.values)];
  const turns = [4,-5,3], drops = [.03,-.04,.05];
  let view='closed', selected=-1, hovered=-1, input='pointer', suppressHover=false;
  let geometry, frameId=0, lastTime=0, inFrame=false, visible=true, pendingPointer=null, pointer=null;
  let exitTimer=0, refreshFrame=0, alignReader=false, lastWidth=0, lastHeight=0;

  function refreshScroll() {
    cancelAnimationFrame(refreshFrame);
    refreshFrame=requestAnimationFrame(()=>{
      window.ScrollTrigger?.refresh();
      if(alignReader){alignReader=false;section.scrollIntoView({block:'start',behavior:'instant'});}
    });
  }
  function measure() {
    const width=root.clientWidth, compact=width<640;
    const bookW=Math.min(440,width*.43), bookH=bookW*232/180, tab=bookW/9;
    const pageW=Math.min(560,width-(width<480?16:48));
    root.style.setProperty('--page-width',`${pageW}px`);
    const navH=(navigation.hidden?48:navigation.offsetHeight)+parseFloat(getComputedStyle(navigation).marginTop);
    const heights=contents.map(content=>content.offsetHeight-(content.contains(navigation)?navH:0));
    const readerHeights=heights.map(height=>height+navH);
    const previewH=pageW*1.34, previewScale=.8*bookW/pageW*.82;
    const closedScale=compact?1.46:1;
    const baseStage=Math.max(compact?390:610,(bookH+tab)*closedScale+72);
    // A stable desktop stage prevents a hover/click from moving the hit area.
    const stageH=compact?(view==='reading'?readerHeights[selected]+72:baseStage):Math.max(baseStage,...readerHeights.map(h=>h+72));
    // Only the resting cover moves. The stage still reserves the full reading area.
    // Its slightly rotated tab sits about 10px above the unrotated cover assembly.
    const restGap=parseFloat(getComputedStyle(root).getPropertyValue('--book-rest-gap'));
    const lift=gallery&&restGap?Math.max(0,stage.getBoundingClientRect().top-gallery.getBoundingClientRect().bottom
      +(stageH-bookH-tab)/2-restGap-10):0;
    geometry={width,bookW,bookH,tab,pageW,heights:readerHeights,previewH,previewScale,closedScale,stageH,lift};
    const vars={'book-w':bookW,'book-h':bookH,'book-tab':tab,'book-total':bookH+tab,'stage-height':stageH,
      'cover-brand-size':Math.max(21,bookW*.108),'cover-title-size':Math.max(23,bookW*.14),
      'preview-title-size':(compact?14:25)/previewScale,'preview-label-size':(compact?12:14)/previewScale};
    Object.entries(vars).forEach(([key,value])=>root.style.setProperty(`--${key}`,`${value}px`));
    pages.forEach((page,i)=>{page.style.height=`${view==='reading'&&i===selected?readerHeights[i]:previewH}px`;});
    lastWidth=width;
    if(lastHeight!==stageH || alignReader){lastHeight=stageH;refreshScroll();}
  }
  function setTargets() {
    const {bookW:w,bookH:h,tab,pageW,heights,previewH,previewScale:s}=geometry;
    const scale=w/180, active=hovered>=0&&view==='overview'&&!reduced.matches;
    cover.target=view==='closed'?0:1;
    sheets.forEach((sheet,i)=>{
      let target;
      if(view==='reading'&&i===selected) target={x:(w-pageW)/2,y:tab+h/2-heights[i]/2,z:0,scale:1,turn:0,alpha:1};
      else {
        const open=view!=='closed';
        let x=open?w*(.5+(i-1)*.72):w*(.59+i*.025);
        let y=tab+h/2+(open?drops[i]*h:0), turn=open?turns[i]:[.6,-1.1,1.4][i];
        let fit=open?s:s*1.18, z=0;
        if(active){
          if(i===hovered){y-=6*scale;turn*=.2;fit*=1.05;z=26*scale;}
          else {const distance=(i-hovered)*w*.72;x+=Math.sign(distance)*12*scale*Math.max(0,1-Math.abs(distance)/(w*1.1));}
        }
        target={x:x-pageW/2,y:y-previewH/2,z,scale:fit,turn,alpha:view==='reading'?0:1};
      }
      Object.entries(target).forEach(([key,value])=>{sheet[key].target=value;});
      if(!active||i!==hovered){sheet.mx.target=0;sheet.my.target=0;}
    });
  }
  function render() {
    const {bookW:w,closedScale,lift}=geometry, p=cover.value;
    assembly.style.transform=`translate(-50%,-50%) translateY(${-lift*(1-p)}px) rotateX(${rx.value}deg) rotateY(${ry.value}deg) rotate(${-4*(1-p)}deg) scale(${1+(closedScale-1)*(1-p)})`;
    back.style.transform=`translate3d(${w*.5*p}px,0,0)`;
    front.style.transform=`translate3d(${w*.5*p}px,0,1px) rotateY(${-180*p}deg)`;
    front.style.zIndex=p>.5?'1':'40';
    sheets.forEach((s,i)=>{
      pages[i].style.transform=`translate3d(${s.x.value+s.mx.value}px,${s.y.value+s.my.value}px,${2+s.z.value}px) rotate(${s.turn.value}deg) scale(${s.scale.value})`;
      pages[i].style.opacity=String(clamp(s.alpha.value,0,1));
      pages[i].style.zIndex=String(view==='reading'&&selected===i?35:view==='overview'&&hovered===i?30:13-i);
    });
  }
  function integrate(s,omega,damping,dt) {
    if(Math.abs(s.target-s.value)<.001&&Math.abs(s.velocity)<.001){s.value=s.target;s.velocity=0;return false;}
    for(let t=0;t<dt;){const d=Math.min(STEP,dt-t);s.velocity+=(omega*omega*(s.target-s.value)-2*damping*omega*s.velocity)*d;s.value+=s.velocity*d;t+=d;}
    return true;
  }
  function wake() {
    if(!frameId&&!inFrame&&visible&&!document.hidden){root.dataset.animating='';frameId=requestAnimationFrame(frame);}
  }
  function frame(now) {
    frameId=0;inFrame=true;
    const dt=lastTime?Math.min(.05,(now-lastTime)/1000):1/60;lastTime=now;
    if(pendingPointer){const event=pendingPointer;pendingPointer=null;trackPointer(event);}
    let busy=false;
    if(reduced.matches){allSprings.forEach(s=>{s.value=s.target;s.velocity=0;});}
    else {
      busy=integrate(cover,TAU*1.55,.712,dt)||busy;
      if(cover.value>1){cover.value=2-cover.value;cover.velocity=-cover.velocity*.34;}
      else if(cover.value<0){cover.value=-cover.value;cover.velocity=-cover.velocity*.34;}
      for(const s of [rx,ry])busy=integrate(s,TAU*1.6,1,dt)||busy;
      sheets.forEach(sheet=>Object.entries(sheet).forEach(([key,s])=>{
        const magnetic=key==='mx'||key==='my';
        busy=integrate(s,TAU*(magnetic?1.6:key==='alpha'?3:2.1),magnetic?.85:key==='alpha'?1:.712,dt)||busy;
      }));
    }
    render();inFrame=false;
    if(busy||pendingPointer)wake();else{lastTime=0;delete root.dataset.animating;}
  }
  function settle() {
    cancelAnimationFrame(frameId);frameId=0;lastTime=0;
    allSprings.forEach(s=>{s.value=s.target;s.velocity=0;});render();delete root.dataset.animating;
  }
  function cancelExit(){clearTimeout(exitTimer);exitTimer=0;}
  function scheduleExit() {
    // Hover only owns the overview. A selected story stays open until explicitly dismissed.
    if(view!=='overview'||exitTimer)return;
    exitTimer=setTimeout(()=>{exitTimer=0;if(input==='pointer'&&view==='overview')close();},160);
  }
  function updateAccess() {
    root.dataset.view=view;
    front.setAttribute('aria-expanded',String(view!=='closed'));
    front.setAttribute('aria-label',view==='closed'?'Open memories book':'Close memories book');
    front.tabIndex=view==='closed'?0:-1;
    navigation.hidden=view!=='reading';
    if(view==='reading'){
      contents[selected].append(navigation);count.textContent=`${selected+1} / ${pages.length}`;
      previous.disabled=selected===0;next.disabled=selected===pages.length-1;
    }else root.append(navigation);
    pages.forEach((page,i)=>{
      const readable=view==='reading'&&i===selected, preview=view==='overview';
      page.inert=!(readable||preview);page.setAttribute('aria-hidden',String(!(readable||preview)));
      page.toggleAttribute('data-selected',readable);
      selectors[i].tabIndex=preview?0:-1;selectors[i].inert=!preview;selectors[i].setAttribute('aria-hidden',String(!preview));
      contents[i].inert=!readable;contents[i].setAttribute('aria-hidden',String(!readable));
    });
  }
  function change(nextView,index=-1) {
    cancelExit();view=nextView;selected=view==='reading'?index:-1;hovered=-1;
    rx.target=ry.target=0;
    updateAccess();measure();setTargets();wake();
    if(reduced.matches)settle();
  }
  function close(focus=false) {
    if(view==='closed')return;
    change('closed');
    if(focus)front.focus({preventScroll:true});
    else if(root.contains(document.activeElement))document.activeElement.blur();
  }
  function read(index,event) {
    if(index<0||index>=pages.length)return;
    if(event?.detail===0)input='keyboard';
    alignReader=input!=='pointer';change('reading',index);
    const title=contents[index].querySelector('h2');
    title.focus({preventScroll:true});
    announcement.textContent=`Page ${index+1} of ${pages.length}. ${title.getAttribute('aria-label') || title.textContent.trim()}`;
  }
  function showPages(focus=input==='keyboard') {
    // Ignore a pending move from the reader, whose edges can extend beyond the overview.
    pendingPointer=null;
    const index=selected;alignReader=input!=='pointer';change('overview');
    if(focus)selectors[Math.max(0,index)].focus({preventScroll:true});
    else if(root.contains(document.activeElement))document.activeElement.blur();
  }
  function trackPointer(event) {
    if(!hover.matches||event.pointerType==='touch')return;
    const {bookW:w,bookH:h,tab,pageW,heights,closedScale,lift}=geometry;
    const rect=stage.getBoundingClientRect(), cx=rect.left+rect.width/2, cy=rect.top+rect.height/2+tab/2;
    const within=(width,height,pad=14)=>Math.abs(event.x-cx)<=width/2+pad&&Math.abs(event.y-cy)<=height/2+pad;
    const overCover=Math.abs(event.x-cx)<=w*closedScale/2+14 && Math.abs(event.y-cy+lift)<=(h+tab)*closedScale/2+14;
    const inside=view==='reading'?within(Math.max(w*2,pageW),Math.max(h+tab,heights[selected])):
      overCover||(view==='overview'&&within(w*2,h+tab));
    if(!inside){suppressHover=false;hovered=-1;rx.target=ry.target=0;setTargets();scheduleExit();return;}
    if(suppressHover)return;
    if(view==='closed')change('overview');
    cancelExit();
    const nx=clamp((event.x-cx)/(w*.8),-1.5,1.5), ny=clamp((event.y-cy)/(h*.65),-1.5,1.5);
    const strength=view==='reading'?.35:1;
    rx.target=reduced.matches?0:-ny*4*strength;ry.target=reduced.matches?0:nx*5*strength;
    const target=event.target?.closest?.('.book-page');
    const index=view==='overview'&&target?pages.indexOf(target):-1;
    if(hovered!==index){hovered=index;setTargets();}
    if(index>=0&&!reduced.matches){
      const r=pages[index].getBoundingClientRect(), scale=w/180;
      sheets[index].mx.target=clamp((event.x-r.left)/r.width*2-1,-1,1)*7*scale;
      sheets[index].my.target=clamp((event.y-r.top)/r.height*2-1,-1,1)*7*scale;
    }
  }

  root.dataset.ready='';updateAccess();measure();setTargets();settle();
  document.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||!hover.matches)return;
    if(pointer&&Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)<.5)return;
    input='pointer';pointer={x:event.clientX,y:event.clientY,target:event.target,pointerType:event.pointerType};
    if(view==='closed'&&!root.contains(event.target)){suppressHover=false;return;}
    pendingPointer=pointer;wake();
  },{passive:true});
  window.addEventListener('scroll',()=>{
    if(input==='pointer'&&pointer&&hover.matches&&visible){
      pendingPointer={...pointer,target:document.elementFromPoint(pointer.x,pointer.y)};wake();
    }
  },{passive:true});
  document.addEventListener('pointerout',event=>{if(!event.relatedTarget&&input==='pointer'){rx.target=ry.target=0;scheduleExit();wake();}});
  document.addEventListener('pointerdown',event=>{
    input=event.pointerType==='touch'?'touch':'pointer';
    if(!root.contains(event.target))close();
  },{passive:true});
  stage.addEventListener('click',event=>{
    if(view==='closed')return;
    if(event.target===stage||event.target===assembly||back.contains(event.target)){
      suppressHover=true;
      close();
    }
  });
  front.addEventListener('click',event=>{
    if(event.detail===0)input='keyboard';
    if(view==='closed'){change('overview');if(input==='keyboard')selectors[0].focus({preventScroll:true});}
    else if(view==='reading'||input!=='pointer'){suppressHover=true;close(input==='keyboard');}
  });
  selectors.forEach((button,i)=>button.addEventListener('click',event=>{event.stopPropagation();read(i,event);}));
  contents.forEach(content=>content.addEventListener('click',event=>{
    if(event.target!==content||window.getSelection()?.toString())return;
    showPages(false);
  }));
  root.querySelector('[data-read-page]').addEventListener('click',event=>{event.preventDefault();read(1,event);});
  overview.addEventListener('click',()=>showPages());
  previous.addEventListener('click',event=>read(selected-1,event));
  next.addEventListener('click',event=>read(selected+1,event));
  document.addEventListener('keydown',event=>{
    // A click on plain text moves focus to the document; Escape must still work there.
    if(event.defaultPrevented||(!root.contains(event.target)&&
      !(event.key==='Escape'&&view!=='closed'&&event.target===document.body)))return;
    input='keyboard';cancelExit();hovered=-1;rx.target=ry.target=0;setTargets();wake();
    if(event.key==='Escape'&&view!=='closed'){
      event.preventDefault();event.stopPropagation();suppressHover=true;
      if(view==='reading')showPages(true);else close(true);
    }
  });
  root.addEventListener('focusout',()=>queueMicrotask(()=>{if(input==='keyboard'&&!root.contains(document.activeElement))close();}));
  // Batch book and page measurements before writing sizes on the next frame.
  let contentSizes='', resizeFrame=0;
  const resize=new ResizeObserver(()=>{
    cancelAnimationFrame(resizeFrame);
    resizeFrame=requestAnimationFrame(()=>{
      const resized=Math.abs(root.clientWidth-lastWidth)>1;
      const sizes=contents.map(content=>content.offsetHeight).join(',');
      if(!resized && sizes===contentSizes)return;
      contentSizes=sizes;
      measure();setTargets();
      if(resized)settle();else wake();
    });
  });
  resize.observe(root);
  contents.forEach(content=>resize.observe(content));
  document.fonts?.ready.then(()=>{measure();setTargets();settle();});
  reduced.addEventListener('change',()=>{hovered=-1;rx.target=ry.target=0;setTargets();settle();});
  hover.addEventListener('change',()=>{cancelExit();hovered=-1;rx.target=ry.target=0;setTargets();settle();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelExit();pendingPointer=null;settle();}});
  window.addEventListener('pagehide',()=>{cancelExit();cancelAnimationFrame(refreshFrame);cancelAnimationFrame(resizeFrame);settle();});
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){cancelExit();pendingPointer=null;settle();}else wake();});
  visibility.observe(root);
})();

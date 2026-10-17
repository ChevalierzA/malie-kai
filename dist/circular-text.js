/* CircularText — vanilla adaptation of the user-supplied React Bits JS + CSS source.
 * Natural glyph spacing, hover speed/tilt, dragging and inertia; no React/Motion runtime.
 * Only this file owns the ring and tilt transforms. Letter transforms are layout only.
 */
(() => {
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const damp = (value, target, rate, dt) => target + (value - target) * Math.exp(-rate * dt);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.circular-text').forEach(root => {
    const ring = root.querySelector('.circular-text__ring');
    const tilt = root.querySelector('.circular-text__tilt');
    const pause = root.parentElement.querySelector('.circular-text__pause');
    const letters = [...ring.querySelectorAll('.circular-text__letter')];
    const copies = Number(root.dataset.repeat);
    const count = letters.length / copies;
    const cruise = 360 / Number(root.dataset.spinDuration);
    const maxTilt = Number(root.dataset.hoverTilt);
    let angle = 0, speed = 1, scale = 1, tiltX = 0, tiltY = 0;
    let targetX = 0, targetY = 0, fling = 0, hover = false, focused = false;
    let paused = false, visible = false, pageActive = true, raf = 0, lastTime = 0;
    let drag = null, suppressClickUntil = 0;

    const layout = () => {
      const fontSize = parseFloat(getComputedStyle(root).fontSize);
      const degrees = 180 / (Math.PI * Math.max(root.offsetWidth / 2 - fontSize * 0.6, 1));
      // Read every width before any transform write.
      const arcs = letters.slice(0, count).map(el =>
        (el.firstElementChild.offsetWidth + Number(root.dataset.letterSpacing) * fontSize) * degrees);
      const fit = Math.min(1, 360 / (arcs.reduce((sum, arc) => sum + arc, 0) * copies));
      for (let copy = 0; copy < copies; copy++) {
        let cursor = Number(root.dataset.startAngle) + 360 / copies * copy - arcs[0] * fit / 2;
        for (let i = 0; i < count; i++) {
          const arc = arcs[i] * fit;
          letters[copy * count + i].style.transform = `rotate(${cursor + arc / 2}deg)`;
          cursor += arc;
        }
      }
    };
    const render = () => {
      ring.style.transform = `rotate(${angle}deg)`;
      tilt.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${scale})`;
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      lastTime = 0;
    };
    const animate = time => {
      raf = 0;
      // Some browsers deliver the media-query change after a pending frame.
      if (reduceMotion.matches) { syncMotion(); return; }
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = time;
      const moving = !paused && !focused;
      const excited = moving && hover;
      speed = damp(speed, excited ? 20 : 1, 5, dt);
      scale = damp(scale, (excited ? 0.8 : 1) * (drag?.moved ? 0.96 : 1), 16, dt);
      tiltX = damp(tiltX, moving ? targetX : 0, 12, dt);
      tiltY = damp(tiltY, moving ? targetY : 0, 12, dt);
      if (moving && !drag) {
        fling *= Math.exp(-dt / 0.7);
        if (Math.abs(fling) < 1) fling = 0;
        angle = (angle + (cruise * speed + fling) * dt) % 360;
      }
      render();
      const settling = Math.abs(scale - 1) + Math.abs(tiltX) + Math.abs(tiltY) > 0.001;
      if (moving || settling) start();
      else lastTime = 0;
    };
    const start = () => {
      if (!raf && visible && pageActive && !document.hidden && !reduceMotion.matches) raf = requestAnimationFrame(animate);
    };
    const resetInteraction = () => {
      if (drag && root.hasPointerCapture(drag.id)) root.releasePointerCapture(drag.id);
      drag = null;
      delete root.dataset.dragging;
      hover = false;
      targetX = targetY = fling = 0;
    };
    const syncMotion = () => {
      stop();
      resetInteraction();
      speed = scale = 1;
      tiltX = tiltY = 0;
      pause.hidden = reduceMotion.matches;
      render();
      start();
    };
    const pointerAngle = (e, rect) => {
      const x = e.clientX - (rect.left + rect.width / 2);
      const y = e.clientY - (rect.top + rect.height / 2);
      return Math.hypot(x, y) < rect.width * 0.06 ? null : Math.atan2(y, x) * 180 / Math.PI;
    };

    root.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      hover = true;
      start();
    });
    root.addEventListener('pointerleave', () => {
      hover = false;
      targetX = targetY = 0;
      start();
    });
    root.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      const rect = root.getBoundingClientRect();
      drag = {id:e.pointerId, x:e.clientX, y:e.clientY, rect, angle:pointerAngle(e, rect), travel:0, samples:[[e.timeStamp, 0]], moved:false};
      fling = 0;
      if (e.pointerType !== 'touch') root.setPointerCapture(e.pointerId);
    });
    root.addEventListener('pointermove', e => {
      if (drag && e.pointerId === drag.id) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 7) {
          // A vertical touch gesture belongs to native page scrolling.
          if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) {
            resetInteraction();
            return;
          }
          drag.moved = true;
          root.dataset.dragging = '';
          root.setPointerCapture(e.pointerId);
        }
        if (drag.moved) {
          const next = pointerAngle(e, drag.rect);
          if (next !== null && drag.angle !== null) {
            let delta = next - drag.angle;
            if (delta > 180) delta -= 360;
            if (delta < -180) delta += 360;
            drag.travel += delta;
            angle = (angle + delta) % 360;
            drag.samples.push([e.timeStamp, drag.travel]);
            while (drag.samples.length > 2 && e.timeStamp - drag.samples[0][0] > 100) drag.samples.shift();
            render();
          }
          drag.angle = next;
        }
      }
      if (e.pointerType === 'touch' || reduceMotion.matches) return;
      const rect = drag?.rect || root.getBoundingClientRect();
      targetX = -clamp((e.clientY - rect.top) / rect.height * 2 - 1, -1, 1) * maxTilt;
      targetY = clamp((e.clientX - rect.left) / rect.width * 2 - 1, -1, 1) * maxTilt;
      start();
    });
    const release = (e, cancelled = false) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) {
        suppressClickUntil = performance.now() + 500;
        const [time, travel] = drag.samples[0];
        const elapsed = e.timeStamp - time;
        const recent = e.timeStamp - drag.samples.at(-1)[0] < 80;
        const velocity = elapsed > 0 && recent ? (drag.travel - travel) / elapsed * 1000 : 0;
        fling = cancelled || reduceMotion.matches || paused ? 0 : clamp(velocity, -1440, 1440) - cruise * speed;
      }
      const id = drag.id;
      drag = null;
      delete root.dataset.dragging;
      if (root.hasPointerCapture(id)) root.releasePointerCapture(id);
      start();
    };
    root.addEventListener('pointerup', e => release(e));
    root.addEventListener('pointercancel', e => release(e, true));
    root.addEventListener('lostpointercapture', e => release(e, true));
    root.addEventListener('click', e => {
      if (e.detail > 0 && performance.now() < suppressClickUntil) e.preventDefault();
    });
    root.addEventListener('dragstart', e => e.preventDefault());
    root.addEventListener('focus', () => { focused = root.matches(':focus-visible'); start(); });
    root.addEventListener('blur', () => { focused = false; start(); });
    pause.addEventListener('click', () => {
      paused = !paused;
      fling = 0;
      pause.toggleAttribute('data-paused', paused);
      pause.setAttribute('aria-label', `${paused ? 'Resume' : 'Pause'} logo animation`);
      pause.title = pause.getAttribute('aria-label');
      start();
    });

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else { stop(); resetInteraction(); }
    }).observe(root);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { stop(); resetInteraction(); }
      else start();
    });
    window.addEventListener('pagehide', () => { pageActive = false; stop(); resetInteraction(); });
    window.addEventListener('pageshow', () => { pageActive = true; start(); });
    reduceMotion.addEventListener('change', syncMotion);
    // offsetWidth measures glyph advances independently of rotation and tilt.
    layout();
    document.fonts?.ready.then(layout).catch(() => {});
    root.dataset.ready = '';
    syncMotion();
  });
})();

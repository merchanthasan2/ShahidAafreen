/* Page-by-page scrolling (owner, 23–24 Dec).
   (25 Dec) Like a social-media feed: one swipe moves one page and it locks to the top of the screen.
   Modern phones and computers use the browser's own snapping (smooth and never fights the finger):
     - each page (opening page, the cards + countdown card, every function, the RSVP) starts at the top;
     - a page taller than the screen gets a few in-between stops, so a swipe shows the rest of its details,
       and the next swipe moves on to the next page;
     - the stops are laid on a separate invisible rail, so the pages' fade-in movement can't shift them.
   Computers, and older phones that can't do this, use the earlier hand-made settling below (unchanged). */
(function(){
  const hero = document.querySelector('.hero');
  if (!hero || !window.CSS || !CSS.supports('overflow', 'clip') || !CSS.supports('scroll-snap-stop', 'always')) return;
  // phones and tablets (touch screens) only; computers keep the wheel/trackpad stops below, which handle slow trackpad scrolling better
  if (!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches)) return;
  window.__nativeSnap = true;
  const root = document.documentElement;
  root.classList.add('page-snap');
  const st = document.createElement('style');
  st.textContent =
    'html.page-snap.snap-on{scroll-snap-type:y mandatory}' +
    'html.page-snap #app{overflow:clip}' +
    '#snapRail{position:absolute;top:0;left:0;width:1px;height:0;pointer-events:none;visibility:hidden}' +
    '#snapRail i{position:absolute;left:0;width:1px;height:1px;scroll-snap-align:start}' +
    '#snapRail i.page{scroll-snap-stop:always}';
  document.head.appendChild(st);
  const rail = document.createElement('div'); rail.id = 'snapRail'; rail.setAttribute('aria-hidden', 'true');
  document.body.appendChild(rail);
  // a steady screen height (the phone's address bar showing or hiding must not move the stops)
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;left:-9px;width:1px;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  const absTop = el => { let t = 0; for (let n = el; n; n = n.offsetParent) t += n.offsetTop; return t; };
  const GAP = 12;                                   // a little of the cream page shows above each card

  // Compute clean editorial snap stops for each section:
  // - Events (Haldi, Sangeet, Reception): (1) top of card/artwork, (2) details block ending cleanly at hashtag/card bottom.
  // - Nikah (has Bismillah + parents block): (1) top of card/artwork, (2) sacred text block, (3) NIKAH title + details ending at hashtag.
  function eventStops(el, vh){
    const out = [];
    const top = Math.max(0, Math.round(absTop(el) - GAP));
    out.push({y: top, page: true});
    const evBot = Math.round(absTop(el) + el.offsetHeight + GAP);
    const nk = el.querySelector('.nikah-extra');
    if (nk){
      const nkH = nk.offsetHeight;
      const nkY = Math.max(top + 60, Math.round(nkH < vh - 24 ? absTop(nk) - Math.max(16, (vh - nkH) * 0.42) : absTop(nk) - 18));
      if (nkY > top + 80) out.push({y: nkY, page: true});
    }
    const lbl = el.querySelector('.t-label');
    if (lbl){
      const lblY = Math.round(absTop(lbl) - 14);
      const endY = Math.round(evBot - vh);
      // Prefer ending right at the hashtag / card bottom when the label+title+card+hashtag all fit inside vh;
      // on very short screens, anchor just above the label so the heading is never clipped, then allow reaching the bottom.
      const detailsY = Math.max(top + 60, Math.min(lblY, endY));
      const prev = out[out.length - 1].y;
      if (detailsY > prev + 60) out.push({y: detailsY, page: true});
      if (endY > detailsY + 36) out.push({y: endY, page: false});
    } else if (el.offsetHeight + GAP * 2 > vh * 1.05){
      const end = evBot - vh, step = vh * .8;
      for (let y = top + step; y < end - vh * .25; y += step) out.push({y: Math.round(y), page: false});
      out.push({y: Math.round(end), page: false});
    }
    return out;
  }

  function build(){
    const vh = probe.offsetHeight || innerHeight, stops = [];
    const add = (y, page) => stops.push({y: Math.max(0, Math.round(y)), page});
    add(0, true);
    const pages = [document.getElementById('intro'), ...document.querySelectorAll('.event'), document.getElementById('rsvp')].filter(Boolean);
    pages.forEach(el => {
      if (el.classList.contains('event')){
        eventStops(el, vh).forEach(s => add(s.y, s.page));
        return;
      }
      const top = absTop(el) - GAP, h = el.offsetHeight + GAP * 2;
      add(top, true);
      if (h > vh * 1.05){                           // taller than the screen: in-between stops down to its end
        const end = top + h - vh, step = vh * .8;
        for (let y = top + step; y < end - vh * .25; y += step) add(y, false);
        add(end, false);
      }
    });
    add(document.documentElement.scrollHeight - vh, false);   // the very bottom of the page stays reachable
    stops.sort((a, b) => a.y - b.y);
    const html = stops.filter((s, i) => !i || s.y - stops[i - 1].y > 40 || s.page)
      .map(s => '<i class="' + (s.page ? 'page' : '') + '" style="top:' + s.y + 'px"></i>').join('');
    if (html !== rail.innerHTML) rail.innerHTML = html;
  }
  let t = 0; const soon = () => { clearTimeout(t); t = setTimeout(build, 120); };
  build(); addEventListener('load', soon); addEventListener('resize', soon); document.addEventListener('sa:rendered', soon);
  if (window.ResizeObserver){ const ro = new ResizeObserver(soon); const app = document.getElementById('app'); ro.observe(app || document.body); }

  // snapping waits until the envelope has opened, and pauses while the guest is typing (the keyboard
  // changes the screen size, and the page must not jump away from the box they are typing in)
  const env = document.getElementById('envelope');
  const typing = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
  // once the guest starts filling in the RSVP, snapping stays off until they scroll back up out of it,
  // so the page never jumps away from the form, its messages or the buttons
  let inForm = false;
  const rsvp = () => document.getElementById('rsvp');
  const sync = () => root.classList.toggle('snap-on', !(env && !env.hidden) && !typing() && !inForm);
  sync();
  if (env) new MutationObserver(sync).observe(env, {attributes: true, attributeFilter: ['hidden', 'class', 'style']});
  document.addEventListener('focusin', e => { if (rsvp() && rsvp().contains(e.target)) inForm = true; sync(); });
  document.addEventListener('focusout', () => setTimeout(sync, 300));
  document.addEventListener('click', e => { if (rsvp() && rsvp().contains(e.target)){ inForm = true; sync(); } }, true);
  addEventListener('scroll', () => {
    if (inForm && rsvp() && window.scrollY + (probe.offsetHeight || innerHeight) < absTop(rsvp())){ inForm = false; sync(); }
  }, {passive: true});

  // the hint and the arrow on the opening page glide to the next page
  const go = () => { const i = document.getElementById('intro'); if (i) window.scrollTo({top: absTop(i) - GAP, behavior: 'smooth'}); };
  hero.querySelectorAll('.scroll-hint, .chev').forEach(el => {
    el.style.pointerEvents = 'auto'; el.style.cursor = 'pointer';
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
    el.removeAttribute('aria-hidden'); el.setAttribute('aria-label', 'Scroll down to see the functions');
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
  });
})();

/* ---- Computers, and older phones (before iOS 16): hand-made settling ---- */
(function(){
  if (window.__nativeSnap) return;
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const firstSection = () => document.getElementById('intro') || document.getElementById('cards');
  const absTop = el => { let t = 0; for (let n = el; n; n = n.offsetParent) t += n.offsetTop; return t; };
  // the intro card sits with its 16px margin showing above it; events get (1) top of card, (2) Nikah sacred block if present, (3) details block ending at hashtag
  const GAP = 12;
  const topOf = el => el.id === 'intro' ? Math.max(0, absTop(el) - GAP) : Math.max(0, absTop(el) - GAP);
  const points = () => {
    const vh = window.innerHeight, ps = [0];
    document.querySelectorAll('#intro, .event, #rsvp').forEach(el => {
      const top = topOf(el);
      ps.push(top);
      if (el.classList.contains('event')){
        const evBot = Math.round(absTop(el) + el.offsetHeight + GAP);
        const nk = el.querySelector('.nikah-extra');
        if (nk){
          const nkH = nk.offsetHeight;
          const nkY = Math.max(top + 60, Math.round(nkH < vh - 24 ? absTop(nk) - Math.max(16, (vh - nkH) * 0.42) : absTop(nk) - 18));
          if (nkY > top + 80) ps.push(nkY);
        }
        const lbl = el.querySelector('.t-label');
        if (lbl){
          const lblY = Math.round(absTop(lbl) - 14);
          const endY = Math.round(evBot - vh);
          const detailsY = Math.max(top + 60, Math.min(lblY, endY));
          if (detailsY > ps[ps.length - 1] + 60) ps.push(detailsY);
          if (endY > detailsY + 36) ps.push(endY);
        }
      }
    });
    return [...new Set(ps.map(y => Math.max(0, Math.round(y))))].sort((a, b) => a - b);
  };

  let auto = false, autoT = 0;                    // true while we are scrolling the page ourselves
  function glide(y){
    catchAt = null;
    auto = true; clearTimeout(autoT);
    window.scrollTo({top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth'});
    autoT = setTimeout(() => { auto = false; }, 900);
  }

  // the hint and the arrow are buttons to the functions
  const go = () => { const s = firstSection(); if (s) glide(topOf(s)); };
  hero.querySelectorAll('.scroll-hint, .chev').forEach(el => {
    el.style.pointerEvents = 'auto'; el.style.cursor = 'pointer';
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
    el.removeAttribute('aria-hidden'); el.setAttribute('aria-label', 'Scroll down to see the functions');
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
  });

  let lastY = window.scrollY, dir = 0, touching = false, idleT = 0;
  // After a flick, the page keeps gliding by itself. If that glide reaches the start of the next
  // section, stop right there, so each section (the cards, the countdown, every function) starts at the top.
  let catchAt = null, catchDir = 0, byWheel = false;
  // On a computer the same happens with the mouse wheel or trackpad: a scroll that reaches the next
  // section stops there, and the rest of that swipe is held back so it doesn't run on past it.
  let lastWheel = 0, wheelLock = false, wheelIdle = 0;
  const envOpen = () => { const env = document.getElementById('envelope'); return env && !env.hidden; };
  function unlockLater(){ clearTimeout(wheelIdle); wheelIdle = setTimeout(function u(){ if (easeRaf){ wheelIdle = setTimeout(u, 60); return; } wheelLock = false; }, 260); }
  addEventListener('wheel', e => {
    if (envOpen() || e.ctrlKey) return;
    if (e.target && e.target.closest && e.target.closest('textarea, dialog')) return;
    const now = performance.now();
    if (wheelLock){ e.preventDefault(); unlockLater(); lastWheel = now; return; }
    if (now - lastWheel > 260 && !auto && e.deltaY){            // the start of a new wheel or trackpad swipe
      const y = window.scrollY, ps = points(), d = Math.sign(e.deltaY);
      const p = d > 0 ? ps.find(q => q > y + 2) : [...ps].reverse().find(q => q < y - 2);
      catchAt = p === undefined ? null : p; catchDir = d; byWheel = true;
    }
    lastWheel = now;
  }, {passive:false});
  addEventListener('touchstart', () => { touching = true; catchAt = null; byWheel = false; cancelEase(); }, {passive:true});
  addEventListener('touchend', e => {
    touching = false;
    if (e.target && e.target.closest && e.target.closest('#cardGrid canvas')){ catchAt = null; schedule(); return; }   // scratching, not flicking
    const y = window.scrollY, ps = points();
    catchAt = dir > 0 ? ps.find(p => p > y + 2) : dir < 0 ? [...ps].reverse().find(p => p < y - 2) : null;
    if (catchAt === undefined) catchAt = null;
    catchDir = dir; byWheel = false;
    schedule();
  }, {passive:true});
  addEventListener('scroll', () => {
    const y = window.scrollY; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
    if (catchAt !== null && dir !== catchDir) catchAt = null;      // the page turned round: forget the stop
    const early = Math.min(140, innerHeight * .18);   // catch the glide a little before the section, then ease in
    if (catchAt !== null && !touching && !auto && (dir > 0 ? y >= catchAt - early : y <= catchAt + early)) stopAt(catchAt);
    schedule();
  }, {passive:true});
  // ease-out matching cubic-bezier(.22,.61,.36,1)
  function bez(t){
    const x1 = .22, y1 = .61, x2 = .36, y2 = 1;
    const cx = 3*x1, bx = 3*(x2-x1) - cx, ax = 1 - cx - bx, cy = 3*y1, by = 3*(y2-y1) - cy, ay = 1 - cy - by;
    let u = t;
    for (let k = 0; k < 6; k++){ const x = ((ax*u + bx)*u + cx)*u - t, d = (3*ax*u + 2*bx)*u + cx; if (Math.abs(d) < 1e-6) break; u -= x / d; }
    u = Math.min(1, Math.max(0, u)); return ((ay*u + by)*u + cy)*u;
  }
  let easeRaf = 0;
  function cancelEase(){ if (easeRaf){ cancelAnimationFrame(easeRaf); easeRaf = 0; auto = false; } }
  function stopAt(p){
    catchAt = null;
    const root = document.documentElement, prev = root.style.overflow, from = window.scrollY;
    if (byWheel){ wheelLock = true; unlockLater(); }  // computer: hold back the rest of this swipe
    else root.style.overflow = 'hidden';            // phone: ends the phone's own glide (needed on iPhone)
    window.scrollTo({top: from, behavior: 'instant'});
    auto = true; clearTimeout(autoT);
    if (reduced){                                   // less motion: just stop at the section
      window.scrollTo({top: p, behavior: 'instant'});
      requestAnimationFrame(() => { root.style.overflow = prev; window.scrollTo({top: p, behavior: 'instant'}); });
      autoT = setTimeout(() => { auto = false; }, 300); return;
    }
    const t0 = performance.now(), D = 320;
    easeRaf = requestAnimationFrame(function step(now){
      root.style.overflow = prev;
      const k = Math.min(1, (now - t0) / D);
      window.scrollTo({top: from + (p - from) * bez(k), behavior: 'instant'});
      if (k < 1) easeRaf = requestAnimationFrame(step);
      else { easeRaf = 0; autoT = setTimeout(() => { auto = false; }, 120); }
    });
  }
  function schedule(){ clearTimeout(idleT); idleT = setTimeout(settle, 160); }

  function settle(){
    catchAt = null;                               // the glide has ended without reaching the next section
    if (reduced) return;                          // no automatic page moves when the phone asks for less motion
    if (auto || touching) return;
    if (document.getElementById('envelope') && !document.getElementById('envelope').hidden) return;
    const y = window.scrollY, vh = window.innerHeight, heroH = hero.offsetHeight;
    // on the opening page: one swipe moves a whole page
    if (y > 2 && y < heroH - 2){
      glide(dir >= 0 ? topOf(firstSection()) : 0); return;
    }
    // elsewhere: settle onto a section start that is close to the top of the screen
    const near = points().filter(p => Math.abs(p - y) < vh * .22 && Math.abs(p - y) > 2);
    if (!near.length) return;
    // only ever move on in the direction the guest was going, never pull them back (so they can read freely)
    const p = dir >= 0 ? near.find(q => q >= y) : [...near].reverse().find(q => q <= y);
    if (p !== undefined) glide(p);
  }
})();

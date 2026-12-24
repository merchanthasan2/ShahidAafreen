/* Page-by-page alignment (owner, 23 Dec).
   - Tapping "Scroll down to see the functions" (or the arrow) glides to the next section.
   - From the opening page, any scroll down lands exactly on the start of the next section.
   - Further down, when the guest stops scrolling close to the start of a section, the page settles
     so that section starts neatly at the top. Long sections can still be read freely in between.
   - (24 Dec) On phones a flick no longer flies past a section: the glide is caught just before the next
     section and eases in (320 ms) to its top. Scratching the cards never sets this up. */
(function(){
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const firstSection = () => document.getElementById('intro') || document.getElementById('cards');
  const absTop = el => { let t = 0; for (let n = el; n; n = n.offsetParent) t += n.offsetTop; return t; };
  // the intro card sits with its 16px margin showing above it; the functions start at their card edge
  const topOf = el => el.id === 'intro' ? Math.max(0, absTop(el) - 16) : absTop(el);
  const points = () => [hero, ...document.querySelectorAll('#intro, .event, #rsvp')]
    .map(topOf).sort((a, b) => a - b);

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

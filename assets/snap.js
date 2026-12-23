/* Page-by-page alignment (owner, 23 Dec).
   - Tapping "Scroll down to see the functions" (or the arrow) glides to the next section.
   - From the opening page, any scroll down lands exactly on the start of the next section.
   - Further down, when the guest stops scrolling close to the start of a section, the page settles
     so that section starts neatly at the top. Long sections can still be read freely in between. */
(function(){
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const firstSection = () => document.getElementById('cards');
  const absTop = el => { let t = 0; for (let n = el; n; n = n.offsetParent) t += n.offsetTop; return t; };
  const points = () => [hero, ...document.querySelectorAll('#cards, #countdown, .event, #venues, #rsvp')]
    .map(absTop).sort((a, b) => a - b);

  let auto = false, autoT = 0;                    // true while we are scrolling the page ourselves
  function glide(y){
    auto = true; clearTimeout(autoT);
    window.scrollTo({top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth'});
    autoT = setTimeout(() => { auto = false; }, 900);
  }

  // the hint and the arrow are buttons to the functions
  const go = () => { const s = firstSection(); if (s) glide(absTop(s)); };
  hero.querySelectorAll('.scroll-hint, .chev').forEach(el => {
    el.style.pointerEvents = 'auto'; el.style.cursor = 'pointer';
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
    el.removeAttribute('aria-hidden'); el.setAttribute('aria-label', 'Scroll down to see the functions');
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
  });

  let lastY = window.scrollY, dir = 0, touching = false, idleT = 0;
  addEventListener('touchstart', () => { touching = true; }, {passive:true});
  addEventListener('touchend', () => { touching = false; schedule(); }, {passive:true});
  addEventListener('scroll', () => {
    const y = window.scrollY; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
    schedule();
  }, {passive:true});
  function schedule(){ clearTimeout(idleT); idleT = setTimeout(settle, 160); }

  function settle(){
    if (reduced) return;                          // no automatic page moves when the phone asks for less motion
    if (auto || touching) return;
    if (document.getElementById('envelope') && !document.getElementById('envelope').hidden) return;
    const y = window.scrollY, vh = window.innerHeight, heroH = hero.offsetHeight;
    // on the opening page: one swipe moves a whole page
    if (y > 2 && y < heroH - 2){
      glide(dir >= 0 ? absTop(firstSection()) : 0); return;
    }
    // elsewhere: settle onto a section start that is close to the top of the screen
    const near = points().filter(p => Math.abs(p - y) < vh * .22 && Math.abs(p - y) > 2);
    if (!near.length) return;
    const p = dir >= 0 ? near.find(q => q >= y) ?? near[near.length - 1] : [...near].reverse().find(q => q <= y) ?? near[0];
    glide(p);
  }
})();

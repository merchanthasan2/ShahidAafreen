/* Motion layer for the invitation.
   A-03: soft petals drift down over every section after the envelope opens.
   A-04: a turmeric powder splash bursts over the Haldi picture the first time it comes into view.
   A-10: both are drawn on one small canvas each, pause when the page is hidden, cap the pixel density,
         and do not run at all when the phone asks for less motion. */
(function(){
'use strict';
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const DPR = Math.min(window.devicePixelRatio || 1, 2);
const SKY_DPR = Math.min(window.devicePixelRatio || 1, 1.5);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- Petals over every section ---------- */
const PETAL_COLOURS = [['#fbd3dc','#ef8fab'],['#f9c4d0','#e66f93'],['#fde6ea','#f2a7bb'],['#f7e3c4','#e0b56a']];
const sky = document.createElement('canvas');
sky.id = 'petalSky'; sky.setAttribute('aria-hidden','true');
document.body.appendChild(sky);
const sctx = sky.getContext('2d');
let W = 0, H = 0, petals = [], skyOn = false, skyRaf = 0, last = 0;

function sizeSky(){
  W = sky.clientWidth; H = sky.clientHeight;
  sky.width = Math.round(W * SKY_DPR); sky.height = Math.round(H * SKY_DPR);
  sctx.setTransform(SKY_DPR,0,0,SKY_DPR,0,0);
}
function newPetal(top){
  const [a, b] = PETAL_COLOURS[(Math.random() * PETAL_COLOURS.length) | 0];
  return {x:rnd(0, W), y:top ? rnd(-H, 0) : -20, s:rnd(7, 13), vy:rnd(28, 52), sway:rnd(14, 34), ph:rnd(0, 6.3),
          sp:rnd(.6, 1.3), rot:rnd(0, 6.3), vr:rnd(-.9, .9), flip:rnd(0, 6.3), vf:rnd(1.2, 2.6), a, b, o:rnd(.55, .9)};
}
function drawPetal(p){
  sctx.save();
  sctx.translate(p.x + Math.sin(p.ph) * p.sway, p.y);
  sctx.rotate(p.rot);
  sctx.scale(Math.max(.18, Math.abs(Math.cos(p.flip))), 1);   // the petal turns over as it falls
  const g = sctx.createLinearGradient(-p.s, -p.s, p.s, p.s);
  g.addColorStop(0, p.a); g.addColorStop(1, p.b);
  sctx.globalAlpha = p.o; sctx.fillStyle = g;
  sctx.beginPath();
  sctx.moveTo(0, -p.s);
  sctx.bezierCurveTo(p.s * .9, -p.s * .6, p.s * .7, p.s * .7, 0, p.s);
  sctx.bezierCurveTo(-p.s * .7, p.s * .7, -p.s * .9, -p.s * .6, 0, -p.s);
  sctx.fill();
  sctx.restore();
}
function skyFrame(t){
  const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
  sctx.clearRect(0, 0, W, H);
  for (const p of petals){
    p.y += p.vy * dt; p.ph += p.sp * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
    if (p.y > H + 24) Object.assign(p, newPetal(false));
    drawPetal(p);
  }
  skyRaf = requestAnimationFrame(skyFrame);
}
function startSky(){
  if (skyOn) return; skyOn = true;
  sizeSky();
  if (!petals.length) petals = Array.from({length: W < 400 ? 10 : 16}, () => newPetal(true));
  sky.classList.add('on'); last = 0;
  skyRaf = requestAnimationFrame(skyFrame);
}
function stopSky(){
  if (!skyOn) return; skyOn = false;
  sky.classList.remove('on');
  cancelAnimationFrame(skyRaf);
}

/* The opening picture already has its own petals, so the sky starts once the guest scrolls past it,
   and stops while the envelope is showing or the page is in the background. */
const hero = document.getElementById('hero');
let heroOut = false, nikahIn = false;
function updateSky(){
  const open = hero && hero.classList.contains('ready');
  if (open && heroOut && !nikahIn && !document.hidden) startSky(); else stopSky();   // Nikah has its own petals
}
if (hero && 'IntersectionObserver' in window){
  new IntersectionObserver(es => { heroOut = es[0].intersectionRatio < .35; updateSky(); }, {threshold:[0,.35,1]}).observe(hero);
  new MutationObserver(updateSky).observe(hero, {attributes:true, attributeFilter:['class']});
  const nk = document.getElementById('nikah');
  if (nk) new IntersectionObserver(es => { nikahIn = es[0].intersectionRatio > .4; updateSky(); }, {threshold:[0,.4,1]}).observe(nk);
}
document.addEventListener('visibilitychange', updateSky);
window.addEventListener('resize', () => { if (skyOn) sizeSky(); });

/* ---------- Haldi: a full handful of turmeric thrown at the viewer ---------- */
/* When the Haldi card comes into view, a burst of powder flies out of the centre of the screen
   towards the guest: grains grow as they come closer, soft yellow clouds bloom until they cover
   the whole screen, then everything thins out and clears in about three seconds. */
const TURMERIC = ['#F6B90F','#F2A900','#FFC93C','#E89A06','#FFD95E','#F4B000'];

function splash(card){
  const pic = card.querySelector('.pic');
  const full = !card.dataset.thrown; card.dataset.thrown = '1';
  const c = document.createElement('canvas'); c.setAttribute('aria-hidden','true');
  let w, h;
  if (full || !pic){ c.className = 'haldi-throw'; document.body.appendChild(c); w = window.innerWidth; h = window.innerHeight; }
  else { c.className = 'splash'; card.appendChild(c); w = pic.clientWidth; h = pic.clientHeight;
         Object.assign(c.style, {top:pic.offsetTop + 'px', left:pic.offsetLeft + 'px', width:w + 'px', height:h + 'px'}); }
  c.width = w; c.height = h;                                   // pixel density 1: soft powder needs no more
  const x = c.getContext('2d');
  const speed = full ? 1 : .55;                                // later visits: a shorter puff inside the picture
  // the clouds are drawn on a quarter-size canvas and scaled up (they are soft anyway)
  const q = document.createElement('canvas'); q.width = Math.ceil(w / 4); q.height = Math.ceil(h / 4);
  const qx = q.getContext('2d');
  const cx = w / 2, cy = h * (full ? .52 : .45), far = Math.hypot(w, h) * .62;
  const grains = Array.from({length: full ? 260 : 140}, () => {
    const ang = rnd(0, 6.2832), reach = Math.pow(Math.random(), .55) * far * rnd(.6, 1.35);
    return {ang, reach, r0:rnd(.7, 1.6), grow:rnd(4, 11), c:TURMERIC[(Math.random() * TURMERIC.length) | 0],
            delay:rnd(0, .22) * speed, dur:rnd(.9, 1.6) * speed, spin:rnd(-.6, .6)};
  });
  const clouds = Array.from({length: 9}, (_, i) => ({ang:rnd(0, 6.2832), off:rnd(0, far * .45), r1:far * rnd(.55, 1.15),
    c:TURMERIC[i % 3], delay:(.12 + i * .03 + rnd(0, .08)) * speed, life:rnd(2.2, 2.9) * speed, peak:rnd(.28, .42)}));
  const motes = Array.from({length: full ? 90 : 40}, () => ({x:rnd(0, w), y:rnd(0, h), r:rnd(.6, 2), vy:rnd(8, 26), vx:rnd(-6, 6),
    c:TURMERIC[(Math.random() * TURMERIC.length) | 0], start:rnd(.5, 1.1) * speed, life:rnd(1.6, 2.6) * speed}));

  let t = 0, prev = 0;
  const easeOut = k => 1 - Math.pow(1 - k, 3);
  function frame(now){
    const dt = Math.min(.05, (now - (prev || now)) / 1000); prev = now; t += dt;
    x.clearRect(0, 0, w, h); qx.clearRect(0, 0, q.width, q.height);
    let alive = false;
    const wash = t < .35 * speed ? t / (.35 * speed) : Math.max(0, 1 - (t - .35 * speed) / (1.3 * speed));
    if (wash > 0){ alive = true; x.globalAlpha = .22 * wash; x.fillStyle = '#F7C230'; x.fillRect(0, 0, w, h); }
    for (const cl of clouds){
      const k = (t - cl.delay) / cl.life; if (k < 0){ alive = true; continue; } if (k >= 1) continue; alive = true;
      const g = easeOut(Math.min(1, k * 1.6));
      const px = (cx + Math.cos(cl.ang) * cl.off * g) / 4, py = (cy + Math.sin(cl.ang) * cl.off * g - k * 40) / 4, r = (30 + cl.r1 * g) / 4;
      const a = cl.peak * (k < .18 ? k / .18 : Math.pow(1 - (k - .18) / .82, 1.4));
      const rg = qx.createRadialGradient(px, py, 0, px, py, r);
      rg.addColorStop(0, cl.c); rg.addColorStop(.55, 'rgba(246,185,15,.35)'); rg.addColorStop(1, 'rgba(246,185,15,0)');
      qx.globalAlpha = a; qx.fillStyle = rg; qx.beginPath(); qx.arc(px, py, r, 0, 6.2832); qx.fill();
    }
    x.globalAlpha = 1; x.drawImage(q, 0, 0, w, h);
    for (const p of grains){
      const k = (t - p.delay) / p.dur; if (k < 0){ alive = true; continue; } if (k >= 1) continue; alive = true;
      const g = easeOut(k), d = p.reach * g, ang = p.ang + p.spin * k;
      const px = cx + Math.cos(ang) * d, py = cy + Math.sin(ang) * d + k * k * 60;
      x.globalAlpha = k < .1 ? k / .1 : Math.pow(1 - k, .7);
      x.fillStyle = p.c; x.beginPath(); x.arc(px, py, p.r0 * (1 + p.grow * k * k), 0, 6.2832); x.fill();   // closer means bigger
    }
    for (const mo of motes){
      const k = (t - mo.start) / mo.life; if (k < 0){ alive = true; continue; } if (k >= 1) continue; alive = true;
      mo.y += mo.vy * dt; mo.x += mo.vx * dt;
      x.globalAlpha = Math.sin(Math.PI * k) * .8; x.fillStyle = mo.c; x.beginPath(); x.arc(mo.x, mo.y, mo.r, 0, 6.2832); x.fill();
    }
    x.globalAlpha = 1;
    if (alive) requestAnimationFrame(frame); else c.remove();
  }
  requestAnimationFrame(frame);
}

/* ---------- Shared: a canvas laid exactly over an event picture ---------- */
function overlay(card){
  const pic = card.querySelector('.pic');
  if (!pic) return null;
  const c = document.createElement('canvas');
  c.className = 'splash'; c.setAttribute('aria-hidden','true');
  card.appendChild(c);
  const o = {c, x:c.getContext('2d'), w:0, h:0};
  o.fit = () => {
    o.w = pic.clientWidth; o.h = pic.clientHeight;
    c.style.top = pic.offsetTop + 'px'; c.style.left = pic.offsetLeft + 'px';
    c.style.width = o.w + 'px'; c.style.height = o.h + 'px';
    c.width = Math.round(o.w * DPR); c.height = Math.round(o.h * DPR);
    o.x.setTransform(DPR,0,0,DPR,0,0);
  };
  o.fit();
  return o;
}
/* Play each time the card comes into view: it re-arms once the card has left the screen completely. */
function once(id, fn, threshold, sel){
  const card = document.getElementById(id);
  if (!card || !('IntersectionObserver' in window)) return;
  const target = (sel && card.querySelector(sel)) || card;
  const th = threshold || .45;
  let armed = true, inView = false;
  new IntersectionObserver(es => {
    const e = es[0];
    inView = e.isIntersecting && e.intersectionRatio >= th;
    if (!e.isIntersecting){ armed = true; return; }            // fully off screen: ready to play again
    if (armed && inView){ armed = false;
      // only play if the guest has stopped here (not just scrolling past on the way somewhere else)
      setTimeout(() => { if (inView) fn(card); else armed = true; }, 350); }
  }, {threshold:[0, th]}).observe(target);
}
/* Run a gentle loop only while the card is on screen and the page is visible. */
function whileVisible(id, make){
  const card = document.getElementById(id);
  if (!card || !('IntersectionObserver' in window)) return;
  let o = null, step = null, raf = 0, on = false, seen = false, prev = 0;
  const loop = t => { const dt = Math.min(.05, (t - (prev || t)) / 1000); prev = t; step(dt); raf = requestAnimationFrame(loop); };
  const go = () => {
    const want = seen && !document.hidden;
    if (want && !on){ if (!o){ o = overlay(card); step = make(o); } on = true; prev = 0; raf = requestAnimationFrame(loop); }
    else if (!want && on){ on = false; cancelAnimationFrame(raf); }
  };
  new IntersectionObserver(es => { seen = es[0].isIntersecting; go(); }, {threshold:.15}).observe(card);
  document.addEventListener('visibilitychange', go);
  window.addEventListener('resize', () => { if (o) o.fit(); });
}

/* ---------- Sangeet "Bling Soirée": the picture's fairy lights come alive (A-05) ---------- */
/* Warm star glints sit on the string lights already painted in sangeet.jpg (positions in % of the
   picture) and twinkle one at a time; the title gets one gold shimmer per visit (design.css). */
const FAIRY = [[91.7,8.4],[2.8,9.4],[81.4,1.7],[43.3,5.3],[82.1,14.2],[9.0,21.3],[35.0,3.2],[54.1,4.6],[66.6,8.2],
               [21.7,14.2],[23.4,1.1],[17.0,6.7],[36.9,45.4],[6.8,41.5],[88.7,42.8],[62.6,45.7],[20.9,45.7]];
function fairyLights(o){
  const gs = FAIRY.map(([px, py]) => ({px, py, size:rnd(10, 18), next:rnd(0, 3), age:-1}));
  return dt => {
    const x = o.x; x.clearRect(0, 0, o.w, o.h);
    x.globalCompositeOperation = 'lighter';
    for (const g of gs){
      if (g.age < 0){ g.next -= dt; if (g.next <= 0) g.age = 0; continue; }
      g.age += dt; const k = g.age / .6;
      if (k >= 1){ g.age = -1; g.next = rnd(2, 5); continue; }
      const s = Math.sin(Math.PI * k), r = g.size * s, cx = g.px / 100 * o.w, cy = g.py / 100 * o.h;
      const halo = x.createRadialGradient(cx, cy, 0, cx, cy, r * .7);
      halo.addColorStop(0, 'rgba(255,240,190,' + (.9 * s) + ')'); halo.addColorStop(1, 'rgba(255,232,163,0)');
      x.fillStyle = halo; x.beginPath(); x.arc(cx, cy, r * .7, 0, 6.2832); x.fill();
      x.globalAlpha = s; x.fillStyle = '#FFE8A3'; x.beginPath();               // a four-point star
      x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r);
      x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); x.globalAlpha = 1;
    }
    x.globalCompositeOperation = 'source-over';
  };
}
function titleShine(card){
  const t = card.querySelector('.title'); if (!t) return;
  t.classList.remove('shine'); void t.offsetWidth; t.classList.add('shine');
}

/* ---------- Nikah: a few slow rose petals over the picture (A-06; the glow is in motion.css) ---------- */
function nikahPetals(o){
  const ROSE = [['#f7b9c8','#e0718f'],['#f4a7ba','#cf5f80'],['#fbd0da','#e88aa3']];
  const mk = top => { const [a, b] = ROSE[(Math.random() * ROSE.length) | 0];
    return {x:rnd(0, o.w), y:top ? rnd(-o.h, o.h * .6) : -16, s:rnd(8, 13), vy:rnd(16, 26), sway:rnd(10, 22), ph:rnd(0, 6.3),
            sp:rnd(.4, .8), rot:rnd(0, 6.3), vr:rnd(-.5, .5), flip:rnd(0, 6.3), vf:rnd(.8, 1.6), a, b, op:rnd(.7, .95)}; };
  const ps = Array.from({length:10}, () => mk(true));
  return dt => {
    const x = o.x; x.clearRect(0, 0, o.w, o.h);
    for (const p of ps){
      p.y += p.vy * dt; p.ph += p.sp * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
      if (p.y > o.h + 16) Object.assign(p, mk(false));
      x.save(); x.translate(p.x + Math.sin(p.ph) * p.sway, p.y); x.rotate(p.rot);
      x.scale(Math.max(.2, Math.abs(Math.cos(p.flip))), 1);
      const g = x.createLinearGradient(-p.s, -p.s, p.s, p.s); g.addColorStop(0, p.a); g.addColorStop(1, p.b);
      x.globalAlpha = p.op; x.fillStyle = g; x.beginPath();
      x.moveTo(0, -p.s); x.bezierCurveTo(p.s, -p.s * .5, p.s * .8, p.s * .8, 0, p.s); x.bezierCurveTo(-p.s * .8, p.s * .8, -p.s, -p.s * .5, 0, -p.s);
      x.fill(); x.restore();
    }
  };
}

/* ---------- Reception: warm floating lights rising into the evening sky (A-07) ---------- */
/* Soft out-of-focus golden orbs (like lanterns far away) float slowly up and fade, with a few
   tiny bright sparks drifting among them, and a slow golden light sweep across the picture. */
function lanterns(o){
  let t = 0;
  const mk = start => ({x:rnd(0, o.w), y:start ? rnd(o.h * .1, o.h * 1.05) : o.h + rnd(10, 40), r:rnd(6, 20), vy:rnd(10, 22),
    sway:rnd(5, 14), ph:rnd(0, 6.3), sp:rnd(.3, .7), pulse:rnd(0, 6.3), c:Math.random() < .3 ? [255,200,150] : [255,214,130]});
  const orbs = Array.from({length: 14}, () => mk(true));
  const sprite = c => { const s = document.createElement('canvas'); s.width = s.height = 64; const sx = s.getContext('2d');
    const rg = sx.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, `rgba(${c},1)`); rg.addColorStop(.6, `rgba(${c},.55)`); rg.addColorStop(1, `rgba(${c},0)`);
    sx.fillStyle = rg; sx.fillRect(0, 0, 64, 64); return s; };
  const ORB = {'255,200,150':sprite('255,200,150'), '255,214,130':sprite('255,214,130')};
  const sparkMk = start => ({x:rnd(0, o.w), y:start ? rnd(0, o.h) : o.h + 6, vy:rnd(18, 40), vx:rnd(-6, 6), life:rnd(2.5, 4.5), age:start ? rnd(0, 3) : 0});
  const sparks = Array.from({length: 30}, () => sparkMk(true));
  return dt => {
    t += dt; const x = o.x; x.clearRect(0, 0, o.w, o.h);
    x.globalCompositeOperation = 'lighter';
    // a slow diagonal sheen every 7 seconds
    const k = (t % 10) / 10;
    if (k < .35){ const p = k / .35, cx = -o.w * .4 + p * o.w * 1.8;
      const g = x.createLinearGradient(cx - o.w * .25, 0, cx + o.w * .25, o.h * .3);
      const a = Math.sin(Math.PI * p) * .15;
      g.addColorStop(0, 'rgba(255,225,160,0)'); g.addColorStop(.5, 'rgba(255,230,170,' + a + ')'); g.addColorStop(1, 'rgba(255,225,160,0)');
      x.fillStyle = g; x.fillRect(0, 0, o.w, o.h); }
    for (const b of orbs){
      b.y -= b.vy * dt; b.ph += b.sp * dt; b.pulse += dt * 1.3;
      if (b.y < -b.r * 2) Object.assign(b, mk(false));
      const fade = Math.min(1, (o.h + 20 - b.y) / 60) * Math.min(1, (b.y + b.r) / (o.h * .25));
      const a = (.55 + .2 * Math.sin(b.pulse)) * Math.max(0, fade), px = b.x + Math.sin(b.ph) * b.sway;
      x.globalAlpha = Math.min(1, a); x.drawImage(ORB[b.c.join(',')], px - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    for (const s of sparks){
      s.age += dt; s.y -= s.vy * dt; s.x += s.vx * dt;
      if (s.age > s.life || s.y < -6) Object.assign(s, sparkMk(false));
      const a = Math.sin(Math.PI * s.age / s.life) * (.6 + .4 * Math.sin(s.age * 9));
      x.globalAlpha = Math.max(0, a); x.fillStyle = '#FFF3CC'; x.beginPath(); x.arc(s.x, s.y, 1.3, 0, 6.2832); x.fill();
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  };
}

/* ---------- After the reveal: bounce the page so guests see there is more below ---------- */
function scrollNudge(){
  const app = document.getElementById('app');
  if (!hero || !app || !app.animate) return;
  let timers = [], done = false;
  const stop = () => { done = true; timers.forEach(clearTimeout); };
  ['scroll','touchstart','wheel','keydown'].forEach(ev => window.addEventListener(ev, () => { if (window.scrollY > 20 || ev !== 'scroll') stop(); }, {passive:true}));
  const peek = (px) => {
    if (done || window.scrollY > 20) return;
    app.animate([
      {transform:'translateY(0)'},
      {transform:'translateY(-' + px + 'px)', offset:.45, easing:'cubic-bezier(.22,.61,.36,1)'},
      {transform:'translateY(-' + px + 'px)', offset:.6, easing:'cubic-bezier(.34,1.56,.64,1)'},
      {transform:'translateY(0)'}
    ], {duration:1500});
  };
  let armed = false;
  new MutationObserver(() => {
    if (hero.classList.contains('ready') && !armed){
      armed = true; done = false;
      timers = [setTimeout(() => peek(90), 900), setTimeout(() => peek(60), 7500)];
    } else if (!hero.classList.contains('ready')) { armed = false; stop(); }
  }).observe(hero, {attributes:true, attributeFilter:['class']});
}

/* ---------- Nikah: the Bismillah writes in from left to right, then the rest of the card
   follows one part at a time, each sliding in from the right. Plays again on every return. ---------- */
function nikahSequence(){
  const card = document.getElementById('nikah'); if (!card || !('IntersectionObserver' in window)) return;
  const bism = card.querySelector('.arabic');
  const parts = [...card.querySelectorAll('.nikah-extra > :not(.arabic), :scope > .title, :scope > .sub, :scope > .divider, :scope > .rows .row, :scope > .attire-h, :scope > .dots, :scope > .attire')];
  parts.forEach(p => p.classList.add('seq'));
  const seen = new Set();                                  // parts currently on screen
  const vis = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)),
    {rootMargin:'0px 0px -6% 0px'});
  parts.forEach(p => vis.observe(p));
  let run = 0, step = 0, timer = 0;
  function next(id){
    if (id !== run || step >= parts.length) return;
    const p = parts[step];
    if (!seen.has(p)){ timer = setTimeout(() => next(id), 120); return; }   // wait until the guest scrolls to it
    p.classList.add('on'); step++;
    timer = setTimeout(() => next(id), 380);
  }
  function play(){
    const id = ++run; step = 0;
    bism.classList.add('on');                              // Bismillah writes in (1.6 s)
    timer = setTimeout(() => next(id), 1700);
  }
  function reset(){
    run++; clearTimeout(timer);
    bism.classList.remove('on'); parts.forEach(p => p.classList.remove('on'));
  }
  let armed = true;
  // start when the Bismillah line reaches the lower third of the screen (it is clipped while hidden,
  // so the observer watches its block instead)
  new IntersectionObserver(es => { const e = es[0];
    if (e.isIntersecting && armed){ armed = false; play(); }
  }, {threshold:0, rootMargin:'0px 0px -35% 0px'}).observe(bism.parentElement);
  new IntersectionObserver(es => { if (!es[0].isIntersecting){ armed = true; reset(); } }, {threshold:0}).observe(card);
}

function start(){
  document.documentElement.classList.add('motion');
  once('haldi', splash, .55, '.pic');
  whileVisible('sangeet', fairyLights);
  once('sangeet', titleShine, .5, '.title');
  nikahSequence();
  whileVisible('nikah', nikahPetals);
  whileVisible('reception', lanterns);
  scrollNudge();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

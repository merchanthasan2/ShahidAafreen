/* Motion layer for the invitation.
   A-03: soft petals drift down over every section after the envelope opens.
   A-04: a turmeric powder splash bursts over the Haldi picture the first time it comes into view.
   A-10: both are drawn on one small canvas each, pause when the page is hidden, cap the pixel density,
         and do not run at all when the phone asks for less motion. */
(function(){
'use strict';
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const DPR = Math.min(window.devicePixelRatio || 1, 2);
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
  sky.width = Math.round(W * DPR); sky.height = Math.round(H * DPR);
  sctx.setTransform(DPR,0,0,DPR,0,0);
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
  if (!petals.length) petals = Array.from({length: W < 400 ? 20 : 26}, () => newPetal(true));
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
let heroOut = false;
function updateSky(){
  const open = hero && hero.classList.contains('ready');
  if (open && heroOut && !document.hidden) startSky(); else stopSky();
}
if (hero && 'IntersectionObserver' in window){
  new IntersectionObserver(es => { heroOut = es[0].intersectionRatio < .35; updateSky(); }, {threshold:[0,.35,1]}).observe(hero);
  new MutationObserver(updateSky).observe(hero, {attributes:true, attributeFilter:['class']});
}
document.addEventListener('visibilitychange', updateSky);
window.addEventListener('resize', () => { if (skyOn) sizeSky(); });

/* ---------- Haldi: a full handful of turmeric thrown at the viewer ---------- */
/* When the Haldi card comes into view, a burst of powder flies out of the centre of the screen
   towards the guest: grains grow as they come closer, soft yellow clouds bloom until they cover
   the whole screen, then everything thins out and clears in about three seconds. */
const TURMERIC = ['#F6B90F','#F2A900','#FFC93C','#E89A06','#FFD95E','#F4B000'];

function splash(){
  const c = document.createElement('canvas');
  c.className = 'haldi-throw'; c.setAttribute('aria-hidden','true');
  document.body.appendChild(c);
  const D = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = window.innerWidth, h = window.innerHeight;
  c.width = Math.round(w * D); c.height = Math.round(h * D);
  const x = c.getContext('2d'); x.setTransform(D,0,0,D,0,0);
  const cx = w / 2, cy = h * .52, far = Math.hypot(w, h) * .62;

  // grains: start as specks at the centre and rush outwards and towards the viewer
  const grains = Array.from({length: w < 500 ? 650 : 900}, () => {
    const ang = rnd(0, 6.2832), reach = Math.pow(Math.random(), .55) * far * rnd(.6, 1.35);
    return {ang, reach, r0:rnd(.6, 1.4), grow:rnd(4, 12), c:TURMERIC[(Math.random() * TURMERIC.length) | 0],
            delay:rnd(0, .22), dur:rnd(.9, 1.6), spin:rnd(-.6, .6)};
  });
  // clouds: soft puffs that bloom from the centre and fill the screen
  const clouds = Array.from({length: 11}, (_, i) => ({ang:rnd(0, 6.2832), off:rnd(0, far * .45), r1:far * rnd(.55, 1.15),
    c:TURMERIC[i % 3], delay:.12 + i * .03 + rnd(0, .08), life:rnd(2.2, 2.9), peak:rnd(.28, .42)}));
  // fine dust that hangs in the air afterwards and drifts down
  const motes = Array.from({length: 160}, () => ({x:rnd(0, w), y:rnd(0, h), r:rnd(.6, 2), vy:rnd(8, 26), vx:rnd(-6, 6),
    c:TURMERIC[(Math.random() * TURMERIC.length) | 0], start:rnd(.5, 1.1), life:rnd(1.6, 2.6)}));

  let t = 0, prev = 0;
  const easeOut = k => 1 - Math.pow(1 - k, 3);
  function frame(now){
    const dt = Math.min(.05, (now - (prev || now)) / 1000); prev = now; t += dt;
    x.clearRect(0, 0, w, h);
    let alive = false;

    // a warm wash over the whole screen at the moment of impact
    const wash = t < .35 ? t / .35 : Math.max(0, 1 - (t - .35) / 1.3);
    if (wash > 0){ alive = true; x.globalAlpha = .22 * wash; x.fillStyle = '#F7C230'; x.fillRect(0, 0, w, h); }

    for (const cl of clouds){
      const k = (t - cl.delay) / cl.life; if (k < 0){ alive = true; continue; } if (k >= 1) continue; alive = true;
      const g = easeOut(Math.min(1, k * 1.6));
      const px = cx + Math.cos(cl.ang) * cl.off * g, py = cy + Math.sin(cl.ang) * cl.off * g - k * 40, r = 30 + cl.r1 * g;
      const a = cl.peak * (k < .18 ? k / .18 : Math.pow(1 - (k - .18) / .82, 1.4));
      const rg = x.createRadialGradient(px, py, 0, px, py, r);
      rg.addColorStop(0, cl.c); rg.addColorStop(.55, 'rgba(246,185,15,.35)'); rg.addColorStop(1, 'rgba(246,185,15,0)');
      x.globalAlpha = a; x.fillStyle = rg; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill();
    }
    for (const p of grains){
      const k = (t - p.delay) / p.dur; if (k < 0){ alive = true; continue; } if (k >= 1) continue; alive = true;
      const g = easeOut(k), d = p.reach * g, ang = p.ang + p.spin * k;
      const px = cx + Math.cos(ang) * d, py = cy + Math.sin(ang) * d + k * k * 60;
      const r = p.r0 * (1 + p.grow * k * k);                 // closer means bigger
      x.globalAlpha = k < .1 ? k / .1 : Math.pow(1 - k, .7);
      x.fillStyle = p.c; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill();
    }
    for (const m of motes){
      const k = (t - m.start) / m.life; if (k < 0){ alive = true; continue; } if (k >= 1) continue; alive = true;
      m.y += m.vy * dt; m.x += m.vx * dt;
      x.globalAlpha = Math.sin(Math.PI * k) * .8; x.fillStyle = m.c; x.beginPath(); x.arc(m.x, m.y, m.r, 0, 6.2832); x.fill();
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
function once(id, fn, threshold){
  const card = document.getElementById(id);
  if (!card || !('IntersectionObserver' in window)) return;
  const th = threshold || .45;
  let armed = true;
  new IntersectionObserver(es => {
    const e = es[0];
    if (!e.isIntersecting){ armed = true; return; }            // fully off screen: ready to play again
    if (armed && e.intersectionRatio >= th){ armed = false; setTimeout(() => fn(card), 350); }
  }, {threshold:[0, th]}).observe(card);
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

/* ---------- Sangeet "Bling Soirée": party spotlights and a sequin shower (A-05) ---------- */
/* Two warm stage spotlights sweep slowly across the picture from the top corners, while
   metallic sequins drift down, flashing as they turn to catch the light. Runs while on screen. */
const SEQUIN = [['#FFF1C9','#C9932E'],['#FFE3D6','#C97A6A'],['#FFFFFF','#B9A27A'],['#FBE7A9','#B8862B']];
function bling(o){
  let t = 0;
  const mk = top => { const [hi, lo] = SEQUIN[(Math.random() * SEQUIN.length) | 0];
    return {x:rnd(0, o.w), y:top ? rnd(-o.h * .2, o.h) : rnd(-30, -8), r:rnd(2.2, 4.6), vy:rnd(22, 46), vx:rnd(-8, 8),
            sway:rnd(6, 16), ph:rnd(0, 6.3), sp:rnd(.6, 1.2), turn:rnd(0, 6.3), vt:rnd(2.5, 5.5), hi, lo}; };
  const qs = Array.from({length: 46}, () => mk(true));
  const glints = Array.from({length: 7}, () => ({px:rnd(.08, .92), py:rnd(.05, .6), t0:rnd(0, 4), per:rnd(3.5, 6)}));
  function beam(ox, ang, col){
    const x = o.x, len = Math.hypot(o.w, o.h) * 1.1, half = .16;
    const g = x.createRadialGradient(ox, -10, 0, ox, -10, len);
    g.addColorStop(0, col + '.3)'); g.addColorStop(.45, col + '.09)'); g.addColorStop(1, col + '0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(ox, -10);
    x.lineTo(ox + Math.sin(ang - half) * len, -10 + Math.cos(ang - half) * len);
    x.lineTo(ox + Math.sin(ang + half) * len, -10 + Math.cos(ang + half) * len); x.closePath(); x.fill();
  }
  return dt => {
    t += dt; const x = o.x; x.clearRect(0, 0, o.w, o.h);
    x.globalCompositeOperation = 'lighter';
    // spotlights sway from each top corner, out of step with each other
    beam(o.w * .08, -.55 + Math.sin(t * .55) * .45, 'rgba(255,226,160,');
    beam(o.w * .92,  .55 + Math.sin(t * .55 + 2.2) * .45, 'rgba(255,205,190,');
    // star glints that flash now and then on the picture
    for (const gl of glints){
      const k = ((t - gl.t0) % gl.per) / gl.per; if (t < gl.t0 || k > .16) continue;
      const a = Math.sin(Math.PI * k / .16), cx = gl.px * o.w, cy = gl.py * o.h, r = 10 + a * 14;
      x.globalAlpha = a; x.strokeStyle = '#FFF6DA'; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy); x.moveTo(cx, cy - r); x.lineTo(cx, cy + r); x.stroke();
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r * .5); rg.addColorStop(0, 'rgba(255,250,230,.95)'); rg.addColorStop(1, 'rgba(255,240,200,0)');
      x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r * .5, 0, 6.2832); x.fill();
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    // falling sequins: a disc that turns, so it narrows and flashes bright as it faces the light
    for (const q of qs){
      q.y += q.vy * dt; q.ph += q.sp * dt; q.turn += q.vt * dt;
      if (q.y > o.h + 10) Object.assign(q, mk(false));
      const face = Math.cos(q.turn), flash = Math.pow(Math.max(0, face), 6);
      x.save(); x.translate(q.x + Math.sin(q.ph) * q.sway, q.y); x.rotate(q.ph * .7);
      x.scale(1, Math.max(.18, Math.abs(face)));
      x.globalAlpha = .92; x.fillStyle = face > 0 ? q.hi : q.lo;
      x.beginPath(); x.arc(0, 0, q.r, 0, 6.2832); x.fill();
      x.restore();
      if (flash > .3){ x.globalCompositeOperation = 'lighter'; x.globalAlpha = flash * .9;
        const px = q.x + Math.sin(q.ph) * q.sway, rg = x.createRadialGradient(px, q.y, 0, px, q.y, q.r * 3.2);
        rg.addColorStop(0, 'rgba(255,250,230,.9)'); rg.addColorStop(1, 'rgba(255,240,200,0)');
        x.fillStyle = rg; x.beginPath(); x.arc(px, q.y, q.r * 3.2, 0, 6.2832); x.fill();
        x.globalCompositeOperation = 'source-over'; }
    }
    x.globalAlpha = 1;
  };
}

/* ---------- Nikah: a few slow rose petals over the picture (A-06; the glow is in motion.css) ---------- */
function nikahPetals(o){
  const ROSE = [['#f7b9c8','#e0718f'],['#f4a7ba','#cf5f80'],['#fbd0da','#e88aa3']];
  const mk = top => { const [a, b] = ROSE[(Math.random() * ROSE.length) | 0];
    return {x:rnd(0, o.w), y:top ? rnd(-o.h, o.h * .6) : -16, s:rnd(8, 13), vy:rnd(16, 26), sway:rnd(10, 22), ph:rnd(0, 6.3),
            sp:rnd(.4, .8), rot:rnd(0, 6.3), vr:rnd(-.5, .5), flip:rnd(0, 6.3), vf:rnd(.8, 1.6), a, b, op:rnd(.7, .95)}; };
  const ps = Array.from({length:18}, () => mk(true));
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
  const orbs = Array.from({length: 24}, () => mk(true));
  const sparkMk = start => ({x:rnd(0, o.w), y:start ? rnd(0, o.h) : o.h + 6, vy:rnd(18, 40), vx:rnd(-6, 6), life:rnd(2.5, 4.5), age:start ? rnd(0, 3) : 0});
  const sparks = Array.from({length: 30}, () => sparkMk(true));
  return dt => {
    t += dt; const x = o.x; x.clearRect(0, 0, o.w, o.h);
    x.globalCompositeOperation = 'lighter';
    // a slow diagonal sheen every 7 seconds
    const k = (t % 7) / 7;
    if (k < .35){ const p = k / .35, cx = -o.w * .4 + p * o.w * 1.8;
      const g = x.createLinearGradient(cx - o.w * .25, 0, cx + o.w * .25, o.h * .3);
      const a = Math.sin(Math.PI * p) * .22;
      g.addColorStop(0, 'rgba(255,225,160,0)'); g.addColorStop(.5, 'rgba(255,230,170,' + a + ')'); g.addColorStop(1, 'rgba(255,225,160,0)');
      x.fillStyle = g; x.fillRect(0, 0, o.w, o.h); }
    for (const b of orbs){
      b.y -= b.vy * dt; b.ph += b.sp * dt; b.pulse += dt * 1.3;
      if (b.y < -b.r * 2) Object.assign(b, mk(false));
      const fade = Math.min(1, (o.h + 20 - b.y) / 60) * Math.min(1, (b.y + b.r) / (o.h * .25));
      const a = (.55 + .2 * Math.sin(b.pulse)) * Math.max(0, fade), px = b.x + Math.sin(b.ph) * b.sway, [r, g2, bl] = b.c;
      const rg = x.createRadialGradient(px, b.y, 0, px, b.y, b.r);
      rg.addColorStop(0, `rgba(${r},${g2},${bl},${a})`); rg.addColorStop(.6, `rgba(${r},${g2},${bl},${a * .55})`); rg.addColorStop(1, `rgba(${r},${g2},${bl},0)`);
      x.fillStyle = rg; x.beginPath(); x.arc(px, b.y, b.r, 0, 6.2832); x.fill();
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
      timers = [setTimeout(() => peek(130), 900), setTimeout(() => peek(80), 7500)];
    } else if (!hero.classList.contains('ready')) { armed = false; stop(); }
  }).observe(hero, {attributes:true, attributeFilter:['class']});
}

function start(){
  once('haldi', splash, .3);
  whileVisible('sangeet', bling);
  whileVisible('nikah', nikahPetals);
  whileVisible('reception', lanterns);
  scrollNudge();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

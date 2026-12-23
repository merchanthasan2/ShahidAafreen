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

/* ---------- Sangeet: a burst of gold glitter (A-05) ---------- */
const GOLD = ['#FFF4C2','#F7D774','#E8B84A','#FFFFFF','#D9A433'];
function glitter(card){
  const o = overlay(card); if (!o) return;
  const {x, w, h} = o;
  const stars = Array.from({length:110}, () => ({x:rnd(0, w), y:rnd(0, h * .85), r:rnd(1.5, 4.2),
    c:GOLD[(Math.random() * GOLD.length) | 0], t0:rnd(0, 1.4), life:rnd(.9, 1.6), vy:rnd(6, 26)}));
  const flecks = Array.from({length:70}, () => ({x:rnd(0, w), y:rnd(-h * .2, h * .3), r:rnd(.7, 1.8),
    c:GOLD[(Math.random() * GOLD.length) | 0], vy:rnd(40, 110), vx:rnd(-12, 12), t0:rnd(0, .8), life:rnd(1.6, 2.6)}));
  let t = 0, prev = 0;
  function star(s, k){
    const a = Math.sin(Math.PI * k), r = s.r * (0.6 + a);
    x.globalAlpha = a; x.fillStyle = s.c;
    x.beginPath();                               // a four-point sparkle
    x.moveTo(s.x, s.y - r * 2.4); x.quadraticCurveTo(s.x, s.y, s.x + r * 2.4, s.y);
    x.quadraticCurveTo(s.x, s.y, s.x, s.y + r * 2.4); x.quadraticCurveTo(s.x, s.y, s.x - r * 2.4, s.y);
    x.quadraticCurveTo(s.x, s.y, s.x, s.y - r * 2.4); x.fill();
    x.globalAlpha = a * .5; x.beginPath(); x.arc(s.x, s.y, r * .9, 0, 6.2832); x.fill();
  }
  function frame(now){
    const dt = Math.min(.05, (now - (prev || now)) / 1000); prev = now; t += dt;
    x.clearRect(0, 0, w, h);
    let alive = false;
    for (const s of stars){ const k = (t - s.t0) / s.life; if (k < 0){ alive = true; continue; } if (k >= 1) continue; alive = true; s.y += s.vy * dt; star(s, k); }
    for (const f of flecks){ const k = (t - f.t0) / f.life; if (k < 0){ alive = true; continue; } if (k >= 1) continue; alive = true;
      f.x += f.vx * dt; f.y += f.vy * dt; x.globalAlpha = Math.sin(Math.PI * k); x.fillStyle = f.c; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.2832); x.fill(); }
    x.globalAlpha = 1;
    if (alive) requestAnimationFrame(frame); else o.c.remove();
  }
  requestAnimationFrame(frame);
}

/* ---------- Nikah: a few slow rose petals over the picture (A-06; the glow is in motion.css) ---------- */
function nikahPetals(o){
  const ROSE = [['#f7b9c8','#e0718f'],['#f4a7ba','#cf5f80'],['#fbd0da','#e88aa3']];
  const mk = top => { const [a, b] = ROSE[(Math.random() * ROSE.length) | 0];
    return {x:rnd(0, o.w), y:top ? rnd(-o.h, o.h * .6) : -16, s:rnd(8, 13), vy:rnd(16, 26), sway:rnd(10, 22), ph:rnd(0, 6.3),
            sp:rnd(.4, .8), rot:rnd(0, 6.3), vr:rnd(-.5, .5), flip:rnd(0, 6.3), vf:rnd(.8, 1.6), a, b, op:rnd(.7, .95)}; };
  const ps = Array.from({length:12}, () => mk(true));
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

/* ---------- Reception: the picture's fairy lights twinkle (A-07) ---------- */
// Positions of the light points in reception.jpg, in % of its width and height.
const LIGHTS = [[21.7,9.7],[47.5,3.7],[13.8,13.5],[43.1,1.5],[22.5,3.9],[30.8,40.3],[48.7,1.9],[34.4,4.4],[96.3,18.2],[98.7,3.1],[24.9,52.2],[63.4,8.9],[26.5,6.4],[24.1,8.6],[3.4,45.0],[48.7,23.1],[95.5,3.7],[85.2,5.1],[18.1,4.6],[12.2,29.8],[20.9,31.6],[66.9,5.5],[29.2,37.2],[47.1,17.3],[54.6,25.1],[2.6,33.9],[6.2,17.1],[13.4,31.8],[66.5,45.0],[1.5,4.8],[96.3,45.7],[14.2,43.2],[69.3,3.9],[34.4,37.9],[47.1,56.6],[65.7,41.2],[80.8,44.8],[90.7,31.8],[20.9,46.1],[17.3,56.4],[46.7,41.2],[10.2,11.1],[41.1,31.6],[43.9,51.7],[39.9,54.6],[79.2,61.5],[62.2,1.9],[36.0,42.3],[93.9,54.2],[39.6,36.5],[78.8,38.8],[71.3,41.9],[88.0,31.2],[2.2,13.3],[7.0,31.6],[63.8,44.3],[55.0,56.0],[43.1,36.8],[78.8,51.9],[24.9,60.9],[74.1,34.1],[81.2,49.3],[28.4,31.4],[51.1,18.2],[70.9,55.1],[43.1,34.1],[34.0,44.1],[16.5,47.5],[9.4,41.4],[50.7,29.4]];
function twinkle(o){
  const ls = LIGHTS.map(([px, py]) => ({px, py, ph:rnd(0, 6.3), sp:rnd(1.2, 2.8), r:rnd(4, 8)}));
  return dt => {
    const x = o.x; x.clearRect(0, 0, o.w, o.h);
    x.globalCompositeOperation = 'lighter';
    for (const l of ls){
      l.ph += l.sp * dt;
      const k = Math.pow(Math.max(0, Math.sin(l.ph)), 3);   // mostly dim, with soft bright moments
      if (k < .02) continue;
      const cx = l.px / 100 * o.w, cy = l.py / 100 * o.h, r = l.r * (.6 + k);
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 2.2);
      g.addColorStop(0, 'rgba(255,250,225,' + (.95 * k) + ')'); g.addColorStop(.35, 'rgba(255,220,140,' + (.45 * k) + ')'); g.addColorStop(1, 'rgba(255,210,120,0)');
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.2, 0, 6.2832); x.fill();
    }
    x.globalCompositeOperation = 'source-over';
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
  once('sangeet', glitter);
  whileVisible('nikah', nikahPetals);
  whileVisible('reception', twinkle);
  scrollNudge();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

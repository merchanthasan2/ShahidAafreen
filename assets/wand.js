/* "Tap to open" written by a fairy wand (tracker A-11).
   A glowing wand tip writes TAP TO OPEN around the seal, top arc then bottom arc, trailing gold dust.
   The words shimmer, then dissolve into sparkles, and the spell repeats until the guest taps.
   When the phone asks for less motion, the words simply stay on, with no wand. */
(function(){
'use strict';
const env = document.getElementById('envelope');
const seal = env && env.querySelector('.env-seal');
const svg = seal && seal.querySelector('.seal-ring');
if (!svg) return;
const NS = 'http://www.w3.org/2000/svg';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Gold shimmer fill shared by both lines of text */
const defs = svg.querySelector('defs');
const grad = document.createElementNS(NS, 'linearGradient');
grad.id = 'tapGrad'; grad.setAttribute('gradientUnits', 'userSpaceOnUse');
grad.setAttribute('x1', '-80'); grad.setAttribute('y1', '0'); grad.setAttribute('x2', '0'); grad.setAttribute('y2', '0');
[['0', '#5E3A0E'], ['.42', '#5E3A0E'], ['.5', '#E9C46A'], ['.58', '#5E3A0E'], ['1', '#5E3A0E']].forEach(([o, c]) => {
  const s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', o); s.setAttribute('stop-color', c); grad.appendChild(s);
});
grad.setAttribute('spreadMethod', 'pad');
defs.appendChild(grad);
svg.classList.add('wand-ready');
if (reduced) return;                         // static, readable words

const arcs = [svg.querySelector('#arcTop'), svg.querySelector('#arcBot')];
const texts = [...svg.querySelectorAll('text')];
const dots = [...svg.querySelectorAll('circle')];
const C = 118;                               // centre of the ring in svg units

/* A mask per line: a thick stroke along the arc that grows as the wand writes */
const lines = arcs.map((arc, i) => {
  const L = arc.getTotalLength();
  const m = document.createElementNS(NS, 'mask');
  m.id = 'tapMask' + i; m.setAttribute('maskUnits', 'userSpaceOnUse');
  m.setAttribute('x', '-40'); m.setAttribute('y', '-40'); m.setAttribute('width', '316'); m.setAttribute('height', '316');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', arc.getAttribute('d')); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#fff');
  p.setAttribute('stroke-width', '34'); p.setAttribute('stroke-linecap', 'butt');
  m.appendChild(p); defs.appendChild(m);
  texts[i].setAttribute('mask', 'url(#tapMask' + i + ')');
  return {arc, L, p, text:texts[i], start:0, len:0};
});
function measure(){
  lines.forEach(l => {
    let w = 0; try { w = l.text.getComputedTextLength(); } catch(e){}
    if (!w) w = l.L * .55;
    l.len = Math.min(l.L, w + 10); l.start = (l.L - l.len) / 2;
  });
}
function reveal(l, f){                       // show the line from its start to f (0..1)
  const shown = Math.max(0, Math.min(1, f)) * l.len;
  l.p.style.visibility = shown > .5 ? 'visible' : 'hidden';
  l.p.setAttribute('stroke-dasharray', shown + ' ' + (l.L * 2));
  l.p.setAttribute('stroke-dashoffset', String(-l.start));
}
function pointOn(l, f){ return l.arc.getPointAtLength(l.start + Math.max(0, Math.min(1, f)) * l.len); }

/* Canvas for the wand and its dust, laid over the ring */
const PAD = 52, SIZE = 236 + PAD * 2;
const cv = document.createElement('canvas');
cv.className = 'wand-fx'; cv.setAttribute('aria-hidden', 'true');
seal.appendChild(cv);
const DPR = Math.min(window.devicePixelRatio || 1, 2);
cv.width = SIZE * DPR; cv.height = SIZE * DPR;
const x = cv.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0);

const DUST = ['#FFF6D8', '#F7D774', '#E8B84A', '#FFFFFF', '#F4C9D4'];
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let dust = [];
function emit(px, py, n, spread){
  for (let i = 0; i < n; i++){
    dust.push({x:px + rnd(-2, 2), y:py + rnd(-2, 2), vx:rnd(-spread, spread), vy:rnd(-spread * 1.2, spread * .4),
               r:rnd(.6, 2.2), c:DUST[(Math.random() * DUST.length) | 0], life:rnd(.6, 1.4), age:0, star:Math.random() < .35, ph:rnd(0, 6.3)});
  }
}
function star(px, py, r, rot, a, c){
  x.save(); x.translate(px, py); x.rotate(rot); x.globalAlpha = a; x.fillStyle = c;
  x.beginPath(); x.moveTo(0, -r * 2.6); x.quadraticCurveTo(0, 0, r * 2.6, 0); x.quadraticCurveTo(0, 0, 0, r * 2.6);
  x.quadraticCurveTo(0, 0, -r * 2.6, 0); x.quadraticCurveTo(0, 0, 0, -r * 2.6); x.fill(); x.restore();
}
function drawWand(px, py, a, t){
  // the slender wand points outward from the seal, tilted a little, with a glowing star at its tip
  const dx = px - C, dy = py - C, d = Math.hypot(dx, dy) || 1;
  let ang = Math.atan2(dy, dx) + .55;
  const ux = Math.cos(ang), uy = Math.sin(ang);
  const X = px + PAD, Y = py + PAD;
  x.save(); x.globalAlpha = a; x.lineCap = 'round';
  const g = x.createLinearGradient(X, Y, X + ux * 44, Y + uy * 44);
  g.addColorStop(0, '#F6E2A6'); g.addColorStop(.25, '#8A5A1A'); g.addColorStop(1, '#3E2508');
  x.strokeStyle = g; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X + ux * 5, Y + uy * 5); x.lineTo(X + ux * 46, Y + uy * 46); x.stroke();
  x.strokeStyle = 'rgba(255,240,200,.55)'; x.lineWidth = .8; x.beginPath(); x.moveTo(X + ux * 7, Y + uy * 7); x.lineTo(X + ux * 40, Y + uy * 40); x.stroke();
  const glow = x.createRadialGradient(X, Y, 0, X, Y, 18);
  glow.addColorStop(0, 'rgba(255,252,235,.95)'); glow.addColorStop(.35, 'rgba(255,224,140,.55)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
  x.fillStyle = glow; x.beginPath(); x.arc(X, Y, 18, 0, 6.2832); x.fill();
  x.restore();
  star(X, Y, 2.6 + Math.sin(t * 9) * .5, t * 2.2, a, '#FFFDF2');
}

/* The spell, in seconds */
const T = {appear:.35, topEnd:2.0, hop:2.35, botEnd:4.0, shimmerEnd:6.0, fadeEnd:6.9, loop:8.0};
let raf = 0, t0 = 0, prev = 0, running = false, phase = -1;
function frame(now){
  const dt = Math.min(.05, (now - (prev || now)) / 1000); prev = now;
  let t = (now - t0) / 1000;
  if (t >= T.loop){ t0 = now; t = 0; phase = -1; }
  x.clearRect(0, 0, SIZE, SIZE);
  const [top, bot] = lines;

  // writing progress for each line
  const fTop = t < T.appear ? 0 : ease(Math.min(1, (t - T.appear) / (T.topEnd - T.appear)));
  const fBot = t < T.hop ? 0 : ease(Math.min(1, (t - T.hop) / (T.botEnd - T.hop)));
  reveal(top, fTop); reveal(bot, fBot);

  // the whole spell fades out at the end of each loop
  const out = t < T.shimmerEnd ? 1 : Math.max(0, 1 - (t - T.shimmerEnd) / (T.fadeEnd - T.shimmerEnd));
  svg.style.opacity = String(out);
  dots.forEach(d => d.style.opacity = String(t > T.botEnd ? Math.min(1, (t - T.botEnd) / .4) : 0));

  // wand position and visibility
  let wp = null, wa = 0;
  if (t < T.topEnd + .2){
    wp = pointOn(top, fTop); wa = Math.min(1, t / T.appear) * (t > T.topEnd ? 1 - (t - T.topEnd) / .2 : 1);
  } else if (t >= T.hop - .15 && t < T.botEnd + .35){
    wp = pointOn(bot, fBot); wa = Math.min(1, (t - (T.hop - .15)) / .15) * (t > T.botEnd ? 1 - (t - T.botEnd) / .35 : 1);
  }
  if (wp && wa > 0){
    emit(wp.x + PAD, wp.y + PAD, 3, 26);
    drawWand(wp.x, wp.y, Math.max(0, wa), t);
  }
  // a little burst where each line is finished
  if (phase < 0 && t >= T.topEnd){ phase = 0; const p = pointOn(top, 1); emit(p.x + PAD, p.y + PAD, 22, 60); }
  if (phase === 0 && t >= T.botEnd){ phase = 1; const p = pointOn(bot, 1); emit(p.x + PAD, p.y + PAD, 22, 60); }

  // shimmer: a band of light glides across the finished words
  if (t >= T.botEnd && t < T.shimmerEnd){
    const k = (t - T.botEnd) / (T.shimmerEnd - T.botEnd);
    const gx = -90 + k * 400;
    grad.setAttribute('x1', String(gx)); grad.setAttribute('x2', String(gx + 90));
    if (Math.random() < .35){ const l = Math.random() < .5 ? top : bot; const p = pointOn(l, Math.random()); emit(p.x + PAD, p.y + PAD, 1, 8); }
  } else { grad.setAttribute('x1', '-200'); grad.setAttribute('x2', '-110'); }
  // dissolve: the letters break into dust as they fade
  if (t >= T.shimmerEnd && t < T.fadeEnd){
    for (const l of lines){ const p = pointOn(l, Math.random()); emit(p.x + PAD, p.y + PAD, 2, 18); }
  }

  // dust
  const next = [];
  for (const p of dust){
    p.age += dt; if (p.age >= p.life) continue;
    p.vy += 30 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.ph += dt * 10;
    const k = 1 - p.age / p.life, a = k * (.6 + .4 * Math.sin(p.ph));
    if (p.star) star(p.x, p.y, p.r * .7, p.ph * .3, a, p.c);
    else { x.globalAlpha = a; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832); x.fill(); }
    next.push(p);
  }
  x.globalAlpha = 1; dust = next;
  raf = requestAnimationFrame(frame);
}
function start(){
  if (running) return; running = true; dust = []; phase = -1;
  measure(); reveal(lines[0], 0); reveal(lines[1], 0);
  svg.style.opacity = '1'; cv.style.opacity = '1';
  t0 = performance.now(); prev = 0; raf = requestAnimationFrame(frame);
}
function stop(burst){
  if (!running) return; running = false; cancelAnimationFrame(raf);
  svg.style.opacity = ''; dots.forEach(d => d.style.opacity = '');
  if (burst){                                 // a final puff of sparkles as the guest taps
    lines.forEach(l => { for (let i = 0; i < 10; i++){ const p = pointOn(l, Math.random()); emit(p.x + PAD, p.y + PAD, 3, 70); } });
    let last = 0;
    const puff = now => {
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      x.clearRect(0, 0, SIZE, SIZE);
      dust = dust.filter(p => (p.age += dt) < p.life);
      for (const p of dust){ p.vy += 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        x.globalAlpha = 1 - p.age / p.life; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832); x.fill(); }
      x.globalAlpha = 1;
      if (dust.length && !running) requestAnimationFrame(puff); else if (!running) x.clearRect(0, 0, SIZE, SIZE);
    };
    requestAnimationFrame(puff);
  }
}
/* Run while the envelope is waiting; stop on the tap; start again if the guest goes back to the envelope */
function sync(){
  const waiting = !env.hidden && !env.classList.contains('opening') && !document.hidden && !env.dataset.writing;
  if (waiting) start(); else stop(env.classList.contains('opening'));
}
new MutationObserver(sync).observe(env, {attributes:true, attributeFilter:['class', 'hidden', 'data-writing']});
document.addEventListener('visibilitychange', sync);
// on first load the Bismillah writes itself in first (about 3.1 s, see writeBism in index.html); then the wand writes "Tap to open"
const firstWait = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 0 : 3100, t1 = performance.now();
const later = () => setTimeout(sync, Math.max(0, firstWait - (performance.now() - t1)));
const go = () => { if (document.fonts && document.fonts.ready) document.fonts.ready.then(later); else later(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

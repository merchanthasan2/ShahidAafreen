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

/* ---------- Turmeric splash over the Haldi picture ---------- */
const TURMERIC = ['#F6B90F','#F2A900','#FFC93C','#E89A06','#FFD95E','#F4B000'];

function splash(card){
  const pic = card.querySelector('.pic');
  if (!pic) return;
  const c = document.createElement('canvas');
  c.className = 'splash'; c.setAttribute('aria-hidden','true');
  const w = pic.clientWidth, h = pic.clientHeight;
  c.style.top = pic.offsetTop + 'px'; c.style.left = pic.offsetLeft + 'px';
  c.style.width = w + 'px'; c.style.height = h + 'px';
  c.width = Math.round(w * DPR); c.height = Math.round(h * DPR);
  card.appendChild(c);
  const x = c.getContext('2d'); x.setTransform(DPR,0,0,DPR,0,0);

  // Two handfuls thrown up from the lower left and lower right, meeting over the picture.
  const throws = [{x:w * .18, y:h * .78, dir:-1.05}, {x:w * .82, y:h * .78, dir:-2.09}];
  const grains = [], clouds = [];
  throws.forEach((s, k) => {
    for (let i = 0; i < 150; i++){
      const ang = s.dir + rnd(-.55, .55), sp = rnd(140, 520);
      grains.push({x:s.x, y:s.y, vx:Math.cos(ang) * sp, vy:Math.sin(ang) * sp, r:rnd(.8, 3.6),
                   c:TURMERIC[(Math.random() * TURMERIC.length) | 0], life:rnd(1.4, 2.6), age:-k * .18 - rnd(0, .12)});
    }
    for (let i = 0; i < 5; i++){
      const ang = s.dir + rnd(-.4, .4), d = rnd(40, 150);
      clouds.push({x:s.x + Math.cos(ang) * d, y:s.y + Math.sin(ang) * d, r0:rnd(18, 34), r1:rnd(90, 150),
                   c:TURMERIC[(Math.random() * 3) | 0], age:-k * .18 - i * .06, life:rnd(2.2, 3)});
    }
  });

  let prev = 0;
  function frame(t){
    const dt = Math.min(.05, (t - (prev || t)) / 1000); prev = t;
    x.clearRect(0, 0, w, h);
    let alive = false;
    for (const cl of clouds){
      cl.age += dt; if (cl.age < 0) { alive = true; continue; }
      const k = cl.age / cl.life; if (k >= 1) continue; alive = true;
      const r = cl.r0 + (cl.r1 - cl.r0) * (1 - Math.pow(1 - k, 3));
      const g = x.createRadialGradient(cl.x, cl.y, 0, cl.x, cl.y, r);
      g.addColorStop(0, cl.c); g.addColorStop(1, 'rgba(246,185,15,0)');
      x.globalAlpha = .42 * (1 - k); x.fillStyle = g;
      x.beginPath(); x.arc(cl.x, cl.y - k * 30, r, 0, 6.2832); x.fill();
    }
    const drag = Math.pow(.12, dt);              // powder slows quickly in the air
    for (const p of grains){
      p.age += dt; if (p.age < 0) { alive = true; continue; }
      if (p.age >= p.life) continue; alive = true;
      p.vx *= drag; p.vy = p.vy * drag + 90 * dt; // and then settles gently
      p.x += p.vx * dt; p.y += p.vy * dt;
      x.globalAlpha = Math.min(1, (1 - p.age / p.life) * 1.4);
      x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832); x.fill();
    }
    x.globalAlpha = 1;
    if (alive) requestAnimationFrame(frame); else c.remove();
  }
  requestAnimationFrame(frame);
}

function watchHaldi(){
  const card = document.getElementById('haldi');
  if (!card || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    setTimeout(() => splash(card), 350);         // once the card has faded in
  }, {threshold:.45});
  io.observe(card);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchHaldi); else watchHaldi();
})();

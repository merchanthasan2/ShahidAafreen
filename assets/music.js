/* Background music (D-39, M-01).
   Self-hosted clip of "Jahaan" (0:29 to 1:02, 33 s, with baked-in 1.5 s fade-in and 1.5 s fade-out)
   looping seamlessly via HTML5 <audio> — instant play on phones, zero YouTube embed errors or ads.
   Starts when the guest taps the envelope (phones only allow sound after a user tap).
   A round button at the bottom right pauses and resumes from the same point. */
(function(){
'use strict';

const SRC = 'assets/jahaan-loop.mp3';
const VOL = 0.85;
let audio = null, wantPlay = false, userPaused = false, failed = false, fadeRaf = 0;

/* Round mute/play button, matching the gold seal palette */
const btn = document.createElement('button');
btn.id = 'musicBtn'; btn.type = 'button'; btn.hidden = true;
btn.setAttribute('aria-label', 'Play music'); btn.setAttribute('aria-pressed', 'false');
btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="note" d="M9 18.5a2.5 2.5 0 1 1-2-2.45V5.5l11-2v11a2.5 2.5 0 1 1-2-2.45V7.1l-7 1.3z"/><path class="slash" d="M4 4l16 16"/></svg><span class="tip">Tap for music</span>';
document.body.appendChild(btn);

function initAudio(){
  if (audio || failed) return audio;
  audio = document.createElement('audio');
  audio.src = SRC;
  audio.loop = true;
  audio.preload = 'auto';
  audio.playsInline = true;
  audio.volume = VOL;
  audio.addEventListener('play', paint);
  audio.addEventListener('pause', paint);
  audio.addEventListener('error', () => { failed = true; btn.hidden = true; });
  return audio;
}
initAudio();

function fadeTo(target, ms){
  if (!audio) return;
  cancelAnimationFrame(fadeRaf);
  const from = audio.volume, t0 = performance.now();
  (function step(now){
    const k = Math.min(1, (now - t0) / ms);
    const e = k * k * (3 - 2 * k);
    audio.volume = Math.max(0, Math.min(1, from + (target - from) * e));
    if (k < 1) fadeRaf = requestAnimationFrame(step);
  })(t0);
}

function show(){ if (!failed) btn.hidden = false; }
function paint(){
  const playing = audio && !audio.paused && !audio.ended;
  btn.classList.toggle('on', !!playing);
  btn.setAttribute('aria-pressed', String(!!playing));
  btn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  btn.classList.toggle('hint', wantPlay && !playing && !userPaused && !failed);
}

function play(){
  const a = initAudio(); if (!a || failed) return;
  wantPlay = true; userPaused = false;
  a.volume = Math.min(a.volume, 0.05);
  const p = a.play();
  if (p && p.then){
    p.then(() => { fadeTo(VOL, 900); paint(); }).catch(() => { paint(); });
  } else {
    fadeTo(VOL, 900); paint();
  }
}
function pause(){
  wantPlay = false; userPaused = true;
  if (!audio) return;
  cancelAnimationFrame(fadeRaf);
  try { audio.pause(); } catch(_){}
  paint();
}

const openBtn = document.getElementById('openBtn');
if (openBtn) openBtn.addEventListener('click', () => {
  if (!userPaused) play();
  setTimeout(show, 1000);
  setTimeout(paint, 2200);
});

btn.addEventListener('click', () => {
  if (audio && !audio.paused) pause(); else play();
});

paint();
})();

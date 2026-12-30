/* Background music (D-39, M-01).
   Locked to client's choice: "Jahaan" by Lost Stories (video I_FOdK8C8dE), 0:29 to 1:02 on a loop.
   Starts right at 0:29 with a smooth fade-in (2.0 s first start, 1.2 s after pause);
   each turn of the loop smoothly fades out (1.5 s) before 1:02 and fades back in (1.5 s) from 0:29.
   It starts when the guest taps the envelope (phones only allow sound after a tap).
   A round button at the bottom right pauses it and plays it again from the same point.
   If YouTube cannot load (blocked network, video removed), the button never shows and the invite works as before. */
(function(){
'use strict';
const SONGS = [
  {id:'I_FOdK8C8dE', lead:29, from:29, to:62}    // Jahaan: 0:29–1:02 on a smooth fade-in / fade-out loop
];
let song = SONGS[0], retried = false;
const VOL = 70, FADE = 1.5;                    // seconds of smooth fade-out / fade-in at each loop turn
const FADE_FIRST = 2000, FADE_RESUME = 1200;   // ms: gentle fade in on first start and after pause
let startedAt = 0, fadeMs = FADE_FIRST, everPlayed = false, loopedAt = 0;

let player = null, ready = false, wantPlay = false, playing = false, userPaused = false, failed = false;

/* The button */
const btn = document.createElement('button');
btn.type = 'button'; btn.id = 'musicBtn'; btn.hidden = true;
btn.setAttribute('aria-label', 'Play music');
btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="note" d="M9 18.5a2.5 2.5 0 1 1-2-2.45V5.5l11-2v11a2.5 2.5 0 1 1-2-2.45V7.1l-7 1.3z"/><path class="slash" d="M4 4l16 16"/></svg><span class="tip">Tap for music</span>';
document.body.appendChild(btn);

/* Hidden holder for YouTube's player */
const holder = document.createElement('div');
holder.id = 'ytMusic'; holder.setAttribute('aria-hidden', 'true');
holder.innerHTML = '<div id="ytMusicPlayer"></div>';
document.body.appendChild(holder);

function show(){ if (!failed) btn.hidden = false; }
function paint(){
  btn.classList.toggle('on', playing);
  btn.classList.toggle('hint', !playing && !userPaused);
  btn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
}
function play(){
  wantPlay = true; userPaused = false;
  if (!ready) return;                 // starts as soon as the player is ready
  try { player.unMute(); player.setVolume(0); player.playVideo(); } catch(e){}   // start silent, then fade in
}
function pause(){
  userPaused = true; wantPlay = false;
  if (ready) try { player.pauseVideo(); } catch(e){}  // pausing keeps the place in the song
}

/* Load YouTube's player */
window.onYouTubeIframeAPIReady = function(){
  try {
    player = new YT.Player('ytMusicPlayer', {
      width:200, height:200, videoId:song.id,
      playerVars:Object.assign(
        {autoplay:0, controls:0, disablekb:1, fs:0, playsinline:1, rel:0, modestbranding:1, iv_load_policy:3, start:song.lead},
        /^https?:/.test(location.protocol) ? {origin:location.origin} : {}
      ),
      events:{
        onReady:() => { ready = true; if (wantPlay) play(); },
        onStateChange:ev => {
          if (ev.data === YT.PlayerState.PLAYING){ if (!playing){ startedAt = performance.now(); fadeMs = everPlayed ? FADE_RESUME : FADE_FIRST; everPlayed = true; } playing = true; paint(); }
          else if (ev.data === YT.PlayerState.PAUSED){ playing = false; paint(); }
          else if (ev.data === YT.PlayerState.ENDED){ try { player.seekTo(song.from, true); player.playVideo(); } catch(e){} } // play on repeat
        },
        onError:() => {
          if (!retried){
            retried = true;
            try { player.loadVideoById({videoId:song.id, startSeconds:song.lead}); if (!wantPlay) player.pauseVideo(); return; } catch(e){}
          }
          failed = true; btn.hidden = true;
        }
      }
    });
  } catch(e){ failed = true; btn.hidden = true; }
};
const s = document.createElement('script');
s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
s.onerror = () => { failed = true; btn.hidden = true; };
document.head.appendChild(s);

/* Start on the envelope tap, which is the guest's first tap on the page */
const openBtn = document.getElementById('openBtn');
if (openBtn) openBtn.addEventListener('click', () => {
  if (!userPaused) play();
  setTimeout(show, 1200);
  // Some phones refuse to start sound this way; the button then pulses with "Tap for music".
  setTimeout(paint, 2500);
});

btn.addEventListener('click', () => { if (playing) pause(); else play(); });

/* Keep 0:29–1:02 on a loop with smooth eased fade-out before 1:02 and fade-in after jumping back to 0:29. */
const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
setInterval(() => {
  if (!ready || !playing || !song.to) return;
  let t; try { t = player.getCurrentTime(); } catch(e){ return; }
  if (t >= song.to || t < song.from - 2){
    if (performance.now() - loopedAt < 600) return;          // avoid double-seeking while YouTube buffers
    try { player.seekTo(song.from, true); player.setVolume(0); loopedAt = performance.now(); } catch(e){}
    return;
  }
  const out = t > song.to - FADE ? ease((song.to - t) / FADE) : 1;                           // fade out before 1:02
  const back = loopedAt ? ease((performance.now() - loopedAt) / (FADE * 1000)) : 1;          // fade in from 0:29
  const v = Math.min(out, back) * startGain();
  try { player.setVolume(Math.round(VOL * Math.max(0, Math.min(1, v)))); } catch(e){}
}, 100);
function startGain(){ return ease((performance.now() - startedAt) / fadeMs); }
paint();
})();

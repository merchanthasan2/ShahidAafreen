/* Guest RSVP on the invite. Always shown (owner, 24 Dec):
   - personal link (?i=CODE): the number must match that invitation;
   - plain link: the number is looked up in the family's guest list to find the guest's invitation.
   Step 1: the guest types their mobile number. It is hashed on the phone and must match the number the
           family entered (the hash is looked up, the number itself is never stored on or sent to this page).
   Step 2: Yes / No and how many people for each invited function, up to the guest's maximum.
   Step 3: thank you, with a summary and "Edit my RSVP" until 1 January 2027.
   Firestore is reached through its plain web address; the security rules check the number match,
   the guest limit and the deadline again on the server. */
(function(){
'use strict';
const FB = window.SA_FB; if (!FB) return;
const BASE = 'https://firestore.googleapis.com/v1/projects/' + FB.projectId + '/databases/(default)/documents/';
const KEY = '?key=' + FB.apiKey;
const PHONE = '+91 77210 44555', TEL = 'tel:+917721044555';
const CLOSES = window.SA_RSVP_CLOSES || Date.parse('2027-01-02T00:00:00+05:30');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const first = n => String(n || '').trim().split(/\s+/)[0] || '';

async function sha256(text){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const CC_LIST = [
  ['+91','India'],['+971','UAE'],['+44','UK'],['+1','USA / Canada'],['+61','Australia'],['+65','Singapore'],
  ['+966','Saudi Arabia'],['+974','Qatar'],['+965','Kuwait'],['+968','Oman'],['+973','Bahrain'],
  ['+49','Germany'],['+33','France'],['+31','Netherlands'],['+353','Ireland'],['+41','Switzerland'],
  ['+39','Italy'],['+34','Spain'],['+46','Sweden'],['+47','Norway'],['+45','Denmark'],['+32','Belgium'],
  ['+43','Austria'],['+351','Portugal'],['+48','Poland'],['+64','New Zealand'],['+60','Malaysia'],
  ['+62','Indonesia'],['+63','Philippines'],['+66','Thailand'],['+852','Hong Kong'],['+81','Japan'],
  ['+82','South Korea'],['+86','China'],['+27','South Africa'],['+254','Kenya'],['+234','Nigeria'],
  ['+20','Egypt'],['+90','Turkey'],['+92','Pakistan'],['+880','Bangladesh'],['+94','Sri Lanka'],
  ['+977','Nepal'],['+960','Maldives'],['+55','Brazil'],['+52','Mexico'],['+54','Argentina'],['+7','Russia']
];
const ccOpts = sel => CC_LIST.map(([code, name]) => `<option value="${code}"${code === sel ? ' selected' : ''}>${code} ${esc(name)}</option>`).join('');
const digitsOnly = v => String(v || '').replace(/\D/g, '');
// Backward-compatible normalization:
// - Indian (+91): exact 10 digits ("9876543210") so existing guest hashes stay untouched
// - International (non-+91): E.164 with leading "+" ("+447700900123")
function normalizePhone(cc, raw){
  let d = digitsOnly(raw);
  const c = cc || '+91';
  const ccNum = digitsOnly(c);
  if (c === '+91'){
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    return {key: d, display: '+91 ' + d, valid: d.length === 10, cc: '+91'};
  }
  if (d.length > 10 && d.startsWith(ccNum)) d = d.slice(ccNum.length);
  if (d.startsWith('0')) d = d.replace(/^0+/, '');
  const full = '+' + ccNum + d;
  const totalLen = ccNum.length + d.length;
  return {key: full, display: c + ' ' + d, valid: d.length >= 6 && totalLen >= 7 && totalLen <= 15, cc: c};
}
const fmtPhone = p => { const s = String(p || ''); return s.startsWith('+') ? s : '+91 ' + s; };

/* Firestore REST helpers */
async function getDoc(path){
  const r = await fetch(BASE + path + KEY);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('read ' + r.status);
  return r.json();
}
function toFields(o){
  const f = {};
  for (const [k, v] of Object.entries(o)){
    if (typeof v === 'boolean') f[k] = {booleanValue: v};
    else if (Number.isInteger(v)) f[k] = {integerValue: String(v)};
    else if (v instanceof Date) f[k] = {timestampValue: v.toISOString()};
    else if (v && typeof v === 'object') f[k] = {mapValue: {fields: toFields(v)}};
    else f[k] = {stringValue: String(v)};
  }
  return f;
}
function fromFields(f){
  const o = {};
  for (const [k, v] of Object.entries(f || {})){
    if ('booleanValue' in v) o[k] = v.booleanValue;
    else if ('integerValue' in v) o[k] = parseInt(v.integerValue, 10);
    else if ('mapValue' in v) o[k] = fromFields(v.mapValue.fields);
    else if ('timestampValue' in v) o[k] = v.timestampValue;
    else o[k] = v.stringValue;
  }
  return o;
}
async function saveRsvp(id, data){
  const r = await fetch(BASE + 'rsvps/' + id + KEY, {method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({fields: toFields(data)})});
  if (!r.ok) throw new Error('save ' + r.status);
}

/* Too many wrong numbers: a 10-minute pause, kept on this phone */
const LOCK = 'sa-rsvp-tries';
function tries(){ try { return JSON.parse(localStorage.getItem(LOCK) || '{"n":0,"t":0}'); } catch(e){ return {n:0, t:0}; } }
function setTries(o){ try { localStorage.setItem(LOCK, JSON.stringify(o)); } catch(e){} }
const MAX_GUESTS = 50;   // guests choose their own number; 50 only stops a mistaken tap-storm
function lockedFor(){ const o = tries(); return o.n >= 5 ? Math.max(0, o.t + 600000 - Date.now()) : 0; }

let guest = null, events = [], state = {step: 1, id: '', cc: '+91', answers: {}, message: '', saved: null, walkin: null, walkinName: ''};
let box = null;

function shortWhen(e){
  const d = new Date(e.at);
  const day = d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata'}).toUpperCase();
  const time = d.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata'}).toUpperCase();
  return day + ' · ' + time;
}
function progress(){ return ''; }
const closed = () => Date.now() >= CLOSES;

function render(){
  if (!box) return;
  const greet = guest ? '<p class="rs-greet">Dear ' + esc(guest.name || 'friend') + '</p>' : '';
  if (closed() && state.step === 2){
    box.innerHTML = greet + '<p class="rs-help">RSVPs are now closed. Changes? Call <a href="' + TEL + '">' + PHONE + '</a>.</p>';
    return;
  }
  if (state.step === 1){
    const wait = lockedFor();
    const isIN = (state.cc || '+91') === '+91';
    box.innerHTML = greet + progress(1) + `
      <form class="rs-form" novalidate>
        <label class="rs-label" for="rsPhone">Your mobile number</label>
        <div class="rs-phone ${state.err ? 'err' : ''}">
          <div class="rs-cc">
            <span class="rs-cc-lbl" id="rsCCLbl">${esc(state.cc || '+91')}</span>
            <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg>
            <select id="rsCC" aria-label="Country code" ${wait ? 'disabled' : ''}>${ccOpts(state.cc || '+91')}</select>
          </div>
          <input id="rsPhone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="18" placeholder="${isIN ? '10-digit number' : 'Mobile number'}" value="${esc(state.typed || '')}" ${wait ? 'disabled' : ''}>
        </div>
        <p class="rs-help">${guest ? 'Use the number this invitation was sent to.' : 'Type the mobile number your invitation was sent to.'}</p>
        ${state.err ? '<p class="rs-err" role="alert">' + state.err + '</p>' : ''}
        <button class="rs-btn" type="submit" ${wait ? 'disabled' : ''}>${state.busy ? 'Checking…' : 'Continue'}</button>
      </form>`;
    const f = box.querySelector('form'), inp = box.querySelector('#rsPhone'), sel = box.querySelector('#rsCC'), lbl = box.querySelector('#rsCCLbl');
    if (sel) sel.addEventListener('change', () => {
      state.cc = sel.value || '+91';
      if (lbl) lbl.textContent = state.cc;
      if (inp) inp.placeholder = state.cc === '+91' ? '10-digit number' : 'Mobile number';
    });
    f.addEventListener('submit', ev => { ev.preventDefault(); checkNumber(inp.value); });
    return;
  }
  if (state.step === 'name'){
    box.innerHTML = progress(1) + `
      <form class="rs-form" novalidate>
        <p class="rs-help" style="margin-top:0;margin-bottom:10px">We don't have ${esc(state.walkin.display || fmtPhone(state.walkin.phone))} on our list yet — please share your name so we can record your RSVP.</p>
        <label class="rs-label" for="rsName">Your full name</label>
        <div class="rs-name ${state.err ? 'err' : ''}"><input id="rsName" type="text" maxlength="100" autocomplete="name" placeholder="Enter your full name" value="${esc(state.walkinName || '')}"></div>
        ${state.err ? '<p class="rs-err" role="alert">' + state.err + '</p>' : ''}
        <button class="rs-btn" type="submit">Continue</button>
        <button class="rs-btn ghost" type="button" id="rsBackPh" style="margin-top:8px">Change mobile number</button>
      </form>`;
    const f = box.querySelector('form'), inp = box.querySelector('#rsName');
    setTimeout(() => { try { inp.focus({preventScroll:true}); } catch(_){} }, 50);
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const nm = inp.value.trim().slice(0, 100);
      state.walkinName = nm;
      if (nm.length < 2){ state.err = 'Please enter your name.'; render(); return; }
      const side = (window.SA_SIDE && window.SA_SIDE.id) || 'groom';
      const fns = events.map(e => e.id);
      const matched = (window.SA_CONFIG && window.SA_CONFIG.matchComboByFunctions) ? window.SA_CONFIG.matchComboByFunctions(side, fns) : null;
      const combo = matched ? matched.key : 'all';
      guest = {code: 'WALKIN', walkin: true, name: nm, phone: state.walkin.phone, side, combo, functions: fns};
      state.id = 'WALKIN_' + state.walkin.hash;
      state.err = '';
      state.step = 2;
      render();
    });
    box.querySelector('#rsBackPh').addEventListener('click', () => { state.step = 1; state.err = ''; render(); });
    return;
  }
  if (state.step === 2){
    const rows = events.map(e => {
      const a = state.answers[e.id] || {};
      const yes = a.coming === true, no = a.coming === false, n = a.count || 1;
      return `<div class="rs-fn" data-fn="${e.id}">
        <p class="rs-fn-name">${esc(e.name)}</p><p class="rs-fn-when">${shortWhen(e)}</p>
        <div class="rs-yn" role="radiogroup" aria-label="${esc(e.name)}: attending?">
          <button type="button" role="radio" aria-checked="${yes}" class="${yes ? 'on' : ''}" data-v="1">Yes</button>
          <button type="button" role="radio" aria-checked="${no}" class="${no ? 'on' : ''}" data-v="0">No</button>
        </div>
        ${yes ? `<div class="rs-count"><span>How many guests?</span>
          <button type="button" class="m" aria-label="Fewer guests" ${n <= 1 ? 'disabled' : ''}>−</button><b aria-live="polite">${n}</b>
          <button type="button" class="p" aria-label="More guests" ${n >= MAX_GUESTS ? 'disabled' : ''}>+</button></div>` : ''}
      </div>`;
    }).join('');
    const ready = events.every(e => typeof (state.answers[e.id] || {}).coming === 'boolean');
    box.innerHTML = greet + progress(2) + `<p class="rs-q">Will you be joining us?</p>${rows}
      <label class="rs-label" for="rsMsg">A message for the couple (optional)</label>
      <textarea id="rsMsg" maxlength="300" placeholder="Write your wishes…">${esc(state.message)}</textarea>
      ${state.err ? '<p class="rs-err" role="alert">' + state.err + '</p>' : ''}
      <button class="rs-btn" type="button" id="rsSend" ${ready && !state.busy ? '' : 'disabled'}>${state.busy ? 'Sending…' : 'Send my RSVP'}</button>
      <p class="rs-foot">You can change your answer until 1st January 2027.</p>`;
    box.querySelectorAll('.rs-fn').forEach(card => {
      const id = card.dataset.fn;
      card.querySelectorAll('.rs-yn button').forEach(b => b.addEventListener('click', () => {
        const a = state.answers[id] || {count: 1};
        a.coming = b.dataset.v === '1'; if (!a.count) a.count = 1;
        state.answers[id] = a; keepMsg(); render();
      }));
      const m = card.querySelector('.m'), p = card.querySelector('.p');
      if (m) m.addEventListener('click', () => { const a = state.answers[id]; a.count = Math.max(1, a.count - 1); keepMsg(); render(); });
      if (p) p.addEventListener('click', () => { const a = state.answers[id]; a.count = Math.min(MAX_GUESTS, a.count + 1); keepMsg(); render(); });
    });
    box.querySelector('#rsSend').addEventListener('click', send);
    return;
  }
  // step 3: thank you
  const lines = events.map(e => {
    const a = state.answers[e.id] || {};
    return `<li><span>${esc(e.name)}</span><b class="${a.coming ? 'yes' : 'no'}">${a.coming ? 'Attending · ' + a.count + (a.count === 1 ? ' guest' : ' guests') : 'Not attending'}</b></li>`;
  }).join('');
  box.innerHTML = `<div class="rs-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg></div>
    <p class="rs-thanks">Thank you, ${esc(first(guest.name))}</p>
    <p class="rs-sub">We can't wait to celebrate with you</p>
    <p class="rs-bless">Please join us <br>to bless the couple</p>
    <ul class="rs-sum">${lines}</ul>
    ${closed() ? '<p class="rs-help">Changes? Call <a href="' + TEL + '">' + PHONE + '</a>.</p>' : '<button class="rs-btn ghost" type="button" id="rsEdit">Edit my RSVP</button>'}`;
  const ed = box.querySelector('#rsEdit');
  if (ed) ed.addEventListener('click', () => { state.step = state.id ? 2 : 1; render(); });
}
function keepMsg(){ const t = box.querySelector('#rsMsg'); if (t) state.message = t.value; }

async function checkNumber(raw){
  if (lockedFor()){ state.err = 'Please wait 10 minutes and try again.'; render(); return; }
  const np = normalizePhone(state.cc || '+91', raw);
  state.typed = raw;
  if (!np.valid){
    state.err = np.cc === '+91' ? 'Please enter your 10-digit mobile number.' : 'Please enter a valid mobile number for ' + esc(np.cc) + '.';
    render(); return;
  }
  const d = np.key;
  state.busy = true; state.err = ''; render();
  try {
    const hash = await sha256((window.SA_SALT || 'SA27:') + d);
    let found = guest;
    if (!found){                                   // plain/standalone link: find the invitation from the number
      const ph = await getDoc('phones/' + hash);
      const code = ph && ph.fields && ph.fields.code && ph.fields.code.stringValue;
      const inv = code ? await getDoc('invites/' + code) : null;
      if (inv && inv.fields){
        const f = inv.fields;
        found = {code, name: (f.name && f.name.stringValue) || '',
          side: (f.side && f.side.stringValue) || 'groom',
          functions: ((f.functions && f.functions.arrayValue && f.functions.arrayValue.values) || []).map(v => v.stringValue)};
      }
    }
    const id = found ? found.code + '_' + hash : '';
    const key = found ? await getDoc('keys/' + id) : null;
    state.busy = false;
    if (!key){
      // Unknown number: never decline — check if they previously submitted a walk-in RSVP, otherwise ask for their name
      setTries({n: 0, t: 0});
      const wid = 'WALKIN_' + hash;
      const prevW = await getDoc('rsvps/' + wid).catch(() => null);
      state.walkin = {hash, phone: d, display: np.display};
      if (prevW && prevW.fields){
        const p = fromFields(prevW.fields);
        const side = p.side || (window.SA_SIDE && window.SA_SIDE.id) || 'groom';
        const fns = Object.keys(p.answers || {});
        const useEvents = events.length ? events : eventCatalog().filter(e => fns.includes(e.id));
        guest = {code: 'WALKIN', walkin: true, name: p.name || 'Guest', phone: d, side, combo: p.combo || 'all', functions: useEvents.map(e => e.id)};
        events = useEvents;
        state.id = wid;
        state.answers = p.answers || {}; state.message = p.message || '';
        state.step = 3;
        plainKeep();
        render(); return;
      }
      state.err = '';
      state.step = 'name';
      render(); return;
    }
    state.walkin = null;
    setTries({n: 0, t: 0});
    if (!guest){ guest = found; events = eventCatalog().filter(e => found.functions.includes(e.id)); plainKeep(); }
    state.id = id;
    const prev = await getDoc('rsvps/' + id).catch(() => null);
    if (prev && prev.fields){
      const p = fromFields(prev.fields);
      state.answers = p.answers || {}; state.message = p.message || '';
      state.step = 3;
    } else state.step = 2;
    try { localStorage.setItem('sa-rsvp-' + guest.code, id); } catch(e){}
    render();
  } catch(e){
    state.busy = false; state.err = 'Something went wrong. Please try again, or call <a href="' + TEL + '">' + PHONE + '</a>.'; render();
  }
}

async function send(){
  keepMsg();
  const answers = {};
  events.forEach(e => { const a = state.answers[e.id]; answers[e.id] = {coming: !!a.coming, count: a.coming ? Math.min(MAX_GUESTS, Math.max(1, a.count || 1)) : 0}; });
  state.busy = true; state.err = ''; render();
  try {
    const isWalkin = !!(guest && guest.walkin);
    const payload = isWalkin
      ? {code: 'WALKIN', walkin: true, name: guest.name, phone: (state.walkin && state.walkin.phone) || guest.phone || '', side: guest.side || 'groom', combo: guest.combo || 'all', answers, message: (state.message || '').slice(0, 300), updatedAt: new Date()}
      : {code: guest.code, answers, message: (state.message || '').slice(0, 300), updatedAt: new Date()};
    await saveRsvp(state.id, payload);
    state.answers = answers; state.busy = false; state.step = 3;
    if (isWalkin || !(window.SA_GUEST)) plainKeep();
    render();
  } catch(e){
    state.busy = false;
    state.err = closed() ? 'RSVPs are now closed. Please call <a href="' + TEL + '">' + PHONE + '</a>.' : 'We couldn\'t save your RSVP. Please try again, or call <a href="' + TEL + '">' + PHONE + '</a>.';
    render();
  }
}

let allEvents = [];
const eventCatalog = () => (window.SA_ALL_EVENTS && window.SA_ALL_EVENTS.length ? window.SA_ALL_EVENTS : allEvents);
const PLAIN = 'sa-rsvp-plain';
function plainKeep(){ try { localStorage.setItem(PLAIN, JSON.stringify({code: guest.code, walkin: !!guest.walkin, name: guest.name, phone: guest.phone || '', side: guest.side || 'groom', combo: guest.combo || '', functions: guest.functions, id: state.id})); } catch(e){} }
function setup(ev){
  const inner = document.querySelector('#rsvp .inner');
  if (!inner) return;
  guest = (ev && ev.detail) || null;
  allEvents = (window.SA_EVENTS || []).slice();
  events = allEvents.slice();
  // the form replaces the "RSVP on this number" line; the couple's wording above it stays
  inner.querySelectorAll(':scope > #rsvpLine, :scope > #rsCall').forEach(el => el.remove());
  box = document.createElement('div'); box.className = 'rs-box'; box.id = 'rsBox';
  const love = inner.querySelector('.love');
  inner.insertBefore(box, love || null);
  if (!guest){
    // plain/standalone link: this phone may have answered before (including as a walk-in)
    try {
      const k = JSON.parse(localStorage.getItem(PLAIN) || 'null');
      if (k && k.id && k.code){
        guest = {code: k.code, walkin: !!k.walkin, name: k.name, phone: k.phone || '', side: k.side || 'groom', combo: k.combo || '', functions: k.functions || []};
        events = eventCatalog().filter(e => guest.functions.includes(e.id));
        state.id = k.id;
        if (k.walkin && k.id.startsWith('WALKIN_')) state.walkin = {hash: k.id.slice(7), phone: k.phone || ''};
      }
    } catch(e){}
  } else {
    try { const id = localStorage.getItem('sa-rsvp-' + guest.code); if (id){ state.id = id; } } catch(e){}
  }
  render();
  // returning on the same visit: show their saved answer
  if (state.id) getDoc('rsvps/' + state.id).then(p => { if (p && p.fields){ const d = fromFields(p.fields); state.answers = d.answers || {}; state.message = d.message || ''; state.step = 3; render(); } }).catch(() => {});
}
if (window.SA_EVENTS) setup({detail: window.SA_GUEST}); else document.addEventListener('sa:rendered', setup, {once: true});
})();

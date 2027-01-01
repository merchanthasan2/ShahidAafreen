/* Firebase project for the RSVPs. This configuration is public by design:
   what protects the guest list is the Firestore security rules (docs/firestore.rules). */
window.SA_FB = {
  apiKey: "AIzaSyDnxiGV0rQVw5lY12hfiJouQss0vUWKV2Q",
  authDomain: "shahidaafreen-a1cc4.firebaseapp.com",
  projectId: "shahidaafreen-a1cc4",
  storageBucket: "shahidaafreen-a1cc4.firebasestorage.app",
  messagingSenderId: "469855951996",
  appId: "1:469855951996:web:b0d1568882162e7aa77df9"
};
window.SA_OWNER = 'happy143@gmail.com';   // the one account that can add or remove family accounts (same as in the rules)
window.SA_SALT = 'SA27:';            // mixed into the phone number before hashing; the same on the admin page
window.SA_RSVP_CLOSES = Date.parse('2027-01-02T00:00:00+05:30');

/* Invite resolution:
   1. Personal link (?i=CODE, with or without a combo slug): fetch invites/{code} from Firestore.
      - Never fall back to all 4 events if a personal code is invalid or fails to load.
   2. Standalone combo slug (e.g. /RedMango, /WinterWedding): apply that slug's side + functions directly.
   3. Plain root (/): resolve null (shows only the envelope and wedding cover). */
(function(){
  const cfg = window.SA_CONFIG;
  const slugPreset = cfg ? cfg.resolveSlug(location.pathname) : null;
  window.SA_SLUG_PRESET = slugPreset;

  const qMatch = location.search.match(/[?&]i=([^&]*)/);
  if (!qMatch){
    window.SA_INVITE = Promise.resolve(
      slugPreset
        ? {code:'', name:'', side:slugPreset.side, combo:slugPreset.combo, slug:slugPreset.slug, functions:slugPreset.functions.slice(), mode:'combo'}
        : null
    );
    return;
  }

  const rawCode = decodeURIComponent(qMatch[1] || '').trim();
  if (!/^[A-Za-z0-9]{6,16}$/.test(rawCode)){
    window.SA_INVITE = Promise.resolve({error:'invalid', code:rawCode});
    return;
  }

  const P = window.SA_FB.projectId, K = window.SA_FB.apiKey;
  const url = 'https://firestore.googleapis.com/v1/projects/' + P + '/databases/(default)/documents/invites/' + rawCode + '?key=' + K;
  const timeout = new Promise(r => setTimeout(() => r({error:'network', code:rawCode}), 8000));
  window.SA_INVITE = Promise.race([
    fetch(url).then(r => {
      if (r.status === 404) return {error:'invalid', code:rawCode};
      if (!r.ok) return {error:'network', code:rawCode};
      return r.json().then(d => {
        if (!d || !d.fields) return {error:'invalid', code:rawCode};
        const f = d.fields;
        const functions = ((f.functions && f.functions.arrayValue && f.functions.arrayValue.values) || []).map(v => v.stringValue).filter(Boolean);
        if (!functions.length) return {error:'invalid', code:rawCode};
        const side = (f.side && f.side.stringValue) || (slugPreset && slugPreset.side) || 'groom';
        const combo = (f.combo && f.combo.stringValue) || (cfg && cfg.matchComboByFunctions(side, functions) ? cfg.matchComboByFunctions(side, functions).key : '');
        return {
          code: rawCode,
          name: (f.name && f.name.stringValue) || '',
          side: (side === 'bride' || side === 'groom') ? side : 'groom',
          combo,
          functions,
          mode: 'personal'
        };
      });
    }).catch(() => ({error:'network', code:rawCode})),
    timeout
  ]);
})();

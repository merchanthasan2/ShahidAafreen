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
window.SA_OWNER = 'OWNER-EMAIL@example.com';   // the one account that can add or remove family accounts (same as in the rules)
window.SA_SALT = 'SA27:';            // mixed into the phone number before hashing; the same on the admin page
window.SA_RSVP_CLOSES = Date.parse('2027-01-02T00:00:00+05:30');

/* A guest's personal link (?i=CODE) loads their invitation straight away, so the page can show
   only their functions. Uses Firestore's plain web address, so no Firebase library is needed here. */
(function(){
  const m = location.search.match(/[?&]i=([A-Za-z0-9]{6,16})/);
  if (!m){ window.SA_INVITE = Promise.resolve(null); return; }
  const code = m[1], P = window.SA_FB.projectId, K = window.SA_FB.apiKey;
  const url = 'https://firestore.googleapis.com/v1/projects/' + P + '/databases/(default)/documents/invites/' + code + '?key=' + K;
  const timeout = new Promise(r => setTimeout(() => r(null), 6000));
  window.SA_INVITE = Promise.race([
    fetch(url).then(r => r.ok ? r.json() : null).then(d => {
      if (!d || !d.fields) return null;
      const f = d.fields;
      return {
        code,
        name: (f.name && f.name.stringValue) || '',
        functions: ((f.functions && f.functions.arrayValue && f.functions.arrayValue.values) || []).map(v => v.stringValue),
        maxPax: parseInt((f.maxPax && (f.maxPax.integerValue || f.maxPax.doubleValue)) || '1', 10)
      };
    }).catch(() => null),
    timeout
  ]);
})();

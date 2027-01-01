/* Shared side, event-combination, and URL-slug configuration for both the guest invite (index.html)
   and the family/event-manager admin panel (admin/index.html). Single source of truth. */
(function(){
'use strict';

const FN_SHORT = {haldi:'H', sangeet:'S', nikah:'N', reception:'R'};
const FN_NAME  = {haldi:'Haldi', sangeet:'Sangeet', nikah:'Nikah', reception:'Reception'};

const GROOM_HOSTS = 'Shamsha & Mehboob Jeena';
const BRIDE_HOSTS = 'Salima & Amin Merchant';

const GROOM_NIKAH = {
  bismillahEn: 'In the name of Allah, the most Beneficent, the most Merciful.',
  quote: '“And among His signs is that He created for you spouses from among yourselves that you may find tranquility in them; and He placed between you affection and mercy.”',
  ref: 'Qur’an 30:21',
  together: 'Together with their families',
  firstName: 'Shahid',
  firstParents: 'Son of Shamsha & Mehboob Jeena',
  secondName: 'Aafreen',
  secondParents: 'Daughter of Salima & Amin Merchant',
  request: 'Request the honour of your presence as they embark on their sacred journey of marriage.',
  subLabel: 'Shahid & Aafreen’s Nikah'
};

const BRIDE_NIKAH = {
  bismillahEn: 'In the name of Allah, the most Beneficent, the most Merciful.',
  quote: '“And among His signs is that He created for you spouses from among yourselves that you may find tranquility in them; and He placed between you affection and mercy.”',
  ref: 'Qur’an 30:21',
  together: 'Together with their families',
  firstName: 'Aafreen',
  firstParents: 'Daughter of Salima & Amin Merchant',
  secondName: 'Shahid',
  secondParents: 'Son of Shamsha & Mehboob Jeena',
  request: 'Request the honour of your presence as they embark on their sacred journey of marriage.',
  subLabel: 'Aafreen & Shahid’s Nikah'
};

const SIDES = {
  groom: {
    id: 'groom',
    label: 'Groom (Dulha)',
    shortLabel: 'Groom',
    person: 'Shahid',
    hosts: GROOM_HOSTS,
    loveLine: 'With love, ' + GROOM_HOSTS,
    rsvpPhone: '+91 77210 44555',
    nikah: GROOM_NIKAH,
    combos: [
      {key:'all', label:'All 4 events',              slug:'GoldenLantern',  functions:['haldi','sangeet','nikah','reception']},
      {key:'nr',  label:'Nikah + Reception',         slug:'StarlitArch',    functions:['nikah','reception']},
      {key:'hnr', label:'Haldi + Nikah + Reception', slug:'WarmSaffron',    functions:['haldi','nikah','reception']},
      {key:'r',   label:'Only Reception',            slug:'MidnightVelvet', functions:['reception']},
      {key:'hr',  label:'Haldi + Reception',         slug:'RedMango',       functions:['haldi','reception']}
    ]
  },
  bride: {
    id: 'bride',
    label: 'Bride (Dulhan)',
    shortLabel: 'Bride',
    person: 'Aafreen',
    hosts: BRIDE_HOSTS,
    loveLine: 'With love, ' + BRIDE_HOSTS,
    rsvpPhone: '+91 77210 44555',
    nikah: BRIDE_NIKAH,
    combos: [
      {key:'r',   label:'Only Reception',    slug:'WinterWedding',  functions:['reception']},
      {key:'nr',  label:'Nikah + Reception', slug:'SilverJasmine',  functions:['nikah','reception']},
      {key:'all', label:'All 4 events',      slug:'AmberCourtyard', functions:['haldi','sangeet','nikah','reception']}
    ]
  }
};

// Case-insensitive slug index for URL resolution.
const SLUG_MAP = {};
Object.values(SIDES).forEach(s => {
  s.combos.forEach(c => {
    SLUG_MAP[c.slug.toLowerCase()] = {side: s.id, combo: c.key, slug: c.slug, label: c.label, functions: c.functions.slice()};
  });
});

function sideInfo(id){
  return SIDES[id] || SIDES.groom;
}
function findCombo(side, key){
  const s = sideInfo(side);
  return s.combos.find(c => c.key === key) || null;
}
function normFns(list){
  return ['haldi','sangeet','nikah','reception'].filter(id => Array.isArray(list) && list.includes(id));
}
function matchComboByFunctions(side, functions){
  const want = normFns(functions).join(',');
  return sideInfo(side).combos.find(c => normFns(c.functions).join(',') === want) || null;
}
function resolveSlug(pathname){
  const clean = String(pathname || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean || clean.includes('/')) return null;
  return SLUG_MAP[clean] ? Object.assign({}, SLUG_MAP[clean], {functions: SLUG_MAP[clean].functions.slice()}) : null;
}
function comboSummary(functions){
  return normFns(functions).map(id => FN_SHORT[id]).join(' + ');
}
function inviteUrl(baseUrl, side, comboKey, functions, code){
  const base = String(baseUrl || '').replace(/\/+$/, '') + '/';
  const c = findCombo(side, comboKey) || matchComboByFunctions(side, functions);
  const path = c ? c.slug : '';
  return base + path + (code ? '?i=' + encodeURIComponent(code) : '');
}
function countdownCaption(functions, side){
  const fns = normFns(functions);
  const couple = side === 'bride' ? 'Aafreen & Shahid' : 'Shahid & Aafreen';
  if (fns.includes('nikah')) return 'Until ' + couple + ' Say Qubool Hai';
  if (fns.length === 1 && fns[0] === 'reception') return 'Until ' + couple + '’s Royal Reception';
  return 'Until ' + couple + '’s Celebrations Begin';
}
function countdownEndLine(functions){
  const fns = normFns(functions);
  if (fns.includes('nikah')) return {small:'Say', q:'Q', rest:'ubool Hai'};
  if (fns.length === 1 && fns[0] === 'reception') return {small:'Celebrate Their', q:'', rest:'Royal Reception'};
  return {small:'Begin', q:'', rest:'The Celebrations'};
}
function revealButtonLabel(count){
  if (count === 1) return 'Reveal';
  if (count === 2) return 'Reveal both';
  if (count === 3) return 'Reveal all three';
  return 'Reveal all four';
}

window.SA_SIDES = SIDES;
window.SA_CONFIG = {
  SIDES,
  FN_SHORT,
  FN_NAME,
  sideInfo,
  findCombo,
  normFns,
  matchComboByFunctions,
  resolveSlug,
  comboSummary,
  inviteUrl,
  countdownCaption,
  countdownEndLine,
  revealButtonLabel
};
})();

'use strict';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const clone = o => JSON.parse(JSON.stringify(o));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };
const fr = (n, d = 1) => Number(n).toLocaleString('fr-FR', {maximumFractionDigits: d});
const nser = n => n + (n > 1 ? ' séries' : ' série');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const JOURS = ['', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const iso = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
const dateDe = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const jourDe = d => d.getDay() || 7;
const lundi = (d = new Date()) => plus(d, 1 - jourDe(d));
const dcourt = s => dateDe(s).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'});
const ecart = s => Math.round((dateDe(iso()) - dateDe(s)) / 864e5);

// ---------- État ----------
const S = {tab: 'jour', form: {}, modal: null, draft: null, view: null, edit: null, q: '', fmu: '', fart: '', flieu: '', suivi: '', timer: null, dj: null, nbj: 7};
let P = null, prog = null, perso = [], seances = [], mesures = [], duo = [], moi = null, store = null, dl = null, local = false, pret = false;

// ---------- Stockage : base privée de chaque compte, ou appareil si elle est absente ----------
const LK = 'muscu:';
const storeLocal = {
  async set(p, d) { d === null ? localStorage.removeItem(LK + p) : localStorage.setItem(LK + p, JSON.stringify(d)); },
  async doc(p) { try { return JSON.parse(localStorage.getItem(LK + p)); } catch { return null; } },
  async list(p) { const r = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(LK + p + '/')) r.push(JSON.parse(localStorage.getItem(k))); } } catch {} return r; }
};
function storeDb(db) {
  const une = (ref, f) => new Promise((ok, ko) => { let u, fini = false; u = ref.onSnapshot(s => { if (fini || s.metadata.fromCache) return; fini = true; ok(f(s)); setTimeout(() => u && u()); }, ko); });
  return {
    set: (p, d) => d === null ? db.doc(p).delete() : db.doc(p).set(d),
    doc: p => une(db.doc(p), s => s.exists ? clone(s.data()) : null),
    list: p => une(db.collection(p), s => s.docs.map(x => ({...clone(x.data()), _id: x.id})))
  };
}
const WEB = !!window.APP_WEB; // version installable : les données restent sur le téléphone
let base = 'moi';
const file = {}, encours = {};
function save(p, d) { // une écriture à la fois par document, la dernière l'emporte
  file[p] = {d: d === null ? null : clone(d)};
  return encours[p] ||= (async () => {
    let ok = true;
    while (file[p]) {
      const {d} = file[p]; delete file[p];
      for (let essai = 0; ; essai++) {
        try { await store.set(p, d); ok = true; break; }
        catch (e) {
          if (e?.code === 'unavailable' && essai < 2) { await new Promise(r => setTimeout(r, 800 + Math.random() * 800)); continue; }
          ok = false;
          toast(e?.code === 'invalid_argument' ? 'Enregistrement refusé : ton accès doit être en mode Éditeur.' : 'Enregistrement impossible. Vérifie ta connexion et réessaie.');
          break;
        }
      }
    }
    delete encours[p];
    return ok;
  })();
}
const sv = {
  profil: () => save(base + '/profile', P), prog: () => save(base + '/program', prog), perso: () => save(base + '/perso', {liste: perso}),
  mesure: m => save(base + '/profile/mesures/' + m.date, m), seance: s => save(base + '/profile/seances/' + s.id, s)
};
let tDraft;
function svDraft(vite) {
  if (S.draft) S.draft.maj = Date.now();
  try { S.draft ? localStorage.setItem(LK + 'brouillon:' + base, JSON.stringify(S.draft)) : localStorage.removeItem(LK + 'brouillon:' + base); } catch {}
  clearTimeout(tDraft); tDraft = setTimeout(() => save(base + '/draft', S.draft || {vide: true, maj: Date.now()}), vite ? 0 : 1500);
}

// ---------- Exercices ----------
const tous = () => EXOS.concat(perso);
const ex = id => EXOS.find(e => e.id === id) || perso.find(e => e.id === id) || {id, nom: 'Exercice supprimé', mu: 'abdos', mat: 'c', type: 'i', niv: 1, sec: [], cue: ''};
const auCorps = e => 'ctdaew'.includes(e.mat);
const unite = e => e.mu === 'cardio' ? 'min' : e.type === 's' || e.type === 'r' ? 's' : 'reps';
const permis = (e, corps) => e.niv <= +P.niveau && (corps ? auCorps(e) : true) && !(corps && e.mat === 't' && !P.barre) && !(P.zones || []).some(z => ZONES[z][1].test(e.id));
function choisir(role, corps, pris) {
  const r = ROLES[role];
  const l = [...(corps ? r.corps : r.salle).map(n => ex(slug(n))), ...EXOS.filter(e => !e.art && e.mu === r.mu && (corps ? auCorps(e) && e.mat !== 'e' : 'bhmp'.includes(e.mat)))];
  return l.find(e => permis(e, corps) && !pris.has(e.id));
}
// Anciens profils : un seul objectif et un seul lieu
function normaliser(p) { if (p) { p.objectifs ||= [p.objectif || 'masse']; p.lieux ||= p.lieu === 'mixte' ? ['salle', 'corps'] : [p.lieu || 'salle']; p.prio ||= []; p.arts ||= []; } return p; }
const a_ = k => P.objectifs.includes(k);
const nomsObj = () => P.objectifs.map(k => OBJECTIFS[k].nom).join(', ').replace(/, (.)/g, (m, c) => ', ' + c.toLowerCase());
// Plusieurs objectifs : le premier de cette liste fixe la base, la force s'ajoute sur les deux premiers gros exercices
function objectif() {
  const b = ['masse', 'seche', 'forme', 'endurance', 'force', 'cardio'].find(a_), l = P.objectifs.map(k => OBJECTIFS[k]);
  const kcal = a_('seche') ? (a_('masse') ? -150 : a_('force') ? -300 : -400) : Math.max(...l.map(o => o.kcal));
  return {...OBJECTIFS[b], kcal, prot: Math.max(...l.map(o => o.prot))};
}
function melange() {
  const t = []; if (P.objectifs.length < 2) return '';
  if (a_('masse') && a_('seche')) t.push('Muscle et perte de gras ensemble : léger déficit, beaucoup de protéines, et des charges qui montent.');
  if (a_('force')) t.push('Force : les deux premiers gros exercices se font lourd, avec de longs repos.');
  if (a_('endurance') && ['masse', 'seche', 'forme'].some(a_)) t.push('Endurance : les petits exercices se font en séries longues.');
  if (a_('cardio')) t.push('Cardio : chaque séance finit par 5 à 20 minutes selon ta durée.');
  return t.join(' ');
}
const estPrio = mu => P.prio.some(k => PRIO[k][1].includes(mu));
function dose(e, rang = 9) { // rang : place parmi les gros exercices de la séance
  const lourd = e.type === 'p' && rang < 2 && a_('force'), long = e.type !== 'p' && a_('endurance');
  const o = lourd ? OBJECTIFS.force : long ? OBJECTIFS.endurance : objectif(), d = doseBase(e, o, lourd);
  if (estPrio(e.mu) && unite(e) !== 'min' && e.type !== 'r') d.s = Math.min(5, d.s + 1);
  return d;
}
function doseBase(e, o, lourd) {
  const n = +P.niveau, u = unite(e);
  let [lo, hi] = e.type === 'p' ? o.reps : o.iso;
  if (u === 'min') return {s: 1, lo: 10, hi: 20, r: 60};
  if (e.type === 'r') { const [a, b] = [[45, 60], [90, 120], [120, 180]][n - 1]; return {s: 3, lo: a, hi: b, r: 60}; }
  if (u === 's') [lo, hi] = [[20, 30], [30, 45], [45, 60]][n - 1];
  else if (auCorps(e)) [lo, hi] = lourd || o === OBJECTIFS.force ? [5, 8] : [lo, hi + 3];
  return {s: e.type === 'p' && n > 1 ? 4 : 3, lo, hi, r: e.type === 'p' ? o.repos : Math.min(o.repos, 75)};
}
function construire(type, corps, num_ = 0) {
  const [nom, liste] = TYPES[type], cardio = a_('cardio'), n = ({30: 4, 45: 5, 60: 6, 75: 7, 90: 8}[P.duree] || 6) - (cardio ? 1 : 0), pris = new Set(), items = [], arts = techniques(num_, corps, P.duree < 45 ? 1 : 2, pris);
  const l = liste.split(' '), roles = [...l.slice(0, 2), ...l.slice(2).filter(x => estPrio(ROLES[x].mu)), ...l.slice(2).filter(x => !estPrio(ROLES[x].mu))].join(' ');
  let gros = 0;
  for (const role of (roles + ' gainage hanche abdos oblique mollet').split(' ')) {
    if (items.length >= n || (items.length >= 4 && items.some(i => i.role === role))) continue;
    const e = choisir(role, corps, pris); if (!e) continue;
    pris.add(e.id); items.push({ex: e.id, role, ...dose(e, e.type === 'p' ? gros++ : 9)});
  }
  if (cardio) { const e = choisir('cardio', corps, pris); if (e) items.push({ex: e.id, role: 'cardio', ...dose(e)}); }
  items.unshift(...arts); ajusterDuree(items);
  return {id: uid(), nom, type, corps, items};
}
// Tient dans la durée choisie : moins de séries, puis moins d'exercices. Technique et cardio restent.
function ajusterDuree(items) {
  while (dureeEst(items) > P.duree + 5) {
    const fixe = i => i.role === 'art' || i.role === 'cardio', libres = items.filter(i => !fixe(i));
    const max = items.filter(x => x.s > (items.length > 3 ? 3 : 2)).sort((a, b) => b.s - a.s)[0];
    if (max && items.length <= 5) max.s--;
    else if (libres.length > 2) items.splice(items.lastIndexOf(libres.at(-1)), 1);
    else if (items.some(x => x.s > 2)) items.filter(x => x.s > 2).sort((a, b) => b.s - a.s)[0].s--;
    else if (items.some(i => i.role === 'cardio' && i.hi > 10)) Object.assign(items.find(i => i.role === 'cardio'), {lo: 5, hi: 10});
    else if (!libres.length && items.length > 3) items.pop();
    else break;
  }
}
function generer() {
  const j = P.jours, n = Math.min(j.length, 6), k = n === 3 && +P.niveau > 1 ? 3.5 : n;
  const s = SPLITS[k].map((t, i) => construire(t, !P.lieux.includes('salle') || (P.lieux.includes('corps') && i % 2 === 1), i));
  const plan = {}; j.slice(0, 6).forEach((d, i) => plan[d] = s[i].id);
  prog = {seances: s, plan, cree: iso()};
}
function basculer(items, corps) { // même travail musculaire, autre matériel
  const pris = new Set(); let gros = 0;
  return items.map(it => {
    const e = ex(it.ex); let c = e;
    if (e.art) c = corps && e.mat === 's' && EXOS.find(y => y.art?.includes(e.art[0]) && y.mat === 'c' && y.type === 'r' && permis(y, true) && !pris.has(y.id)) || e;
    else if (corps !== auCorps(e)) {
      c = it.role && ROLES[it.role] ? choisir(it.role, corps, pris) : EXOS.find(x => !x.art && x.mu === e.mu && permis(x, corps) && auCorps(x) === corps && !pris.has(x.id));
      c ||= e;
    }
    pris.add(c.id); const rang = c.type === 'p' ? gros++ : 9;
    return c === e ? it : {ex: c.id, role: it.role, ...dose(c, rang)};
  });
}

// ---------- Calculs ----------
const e1 = x => x.kg * (1 + Math.min(x.reps, 12) / 30);
const passages = id => seances.flatMap(s => s.items.filter(i => i.ex === id).map(i => ({s, sets: i.sets})));
function mesureEx(id, liste = passages(id)) {
  const charge = liste.some(p => p.sets.some(x => x.kg > 0));
  const f = charge ? e1 : x => x.reps;
  return {charge, unite: charge ? 'kg' : unite(ex(id)), pts: liste.map(p => ({d: p.s.date, y: Math.max(...p.sets.map(f))}))};
}
function conseil(it) {
  const e = ex(it.ex), p = passages(it.ex)[0];
  if (!p) return {kg: '', reps: '', txt: unite(e) !== 'reps' ? 'Première fois : arrête dès que la technique se dégrade.' : auCorps(e) ? 'Première fois : garde 2 répétitions en réserve.' : 'Première fois : choisis une charge où il te reste 2 répétitions en réserve.'};
  const m = Math.max(...p.sets.map(x => x.kg)), r = p.sets.map(x => x.reps), haut = r.every(x => x >= it.hi), u = unite(e);
  const der = `Le ${dcourt(p.s.date)} : ${p.sets.map(x => (x.kg ? fr(x.kg, 2) + ' × ' : '') + fr(x.reps)).join(', ')}${u === 'reps' ? '' : ' ' + u}`;
  if (haut && m > 0) { const kg = m + (e.mat === 'b' && ['quadriceps', 'ischios', 'fessiers'].includes(e.mu) ? 5 : e.mat === 'h' ? 2 : 2.5); return {kg, reps: it.lo, txt: `${der}. Haut de fourchette atteint : passe à ${fr(kg, 2)} kg.`}; }
  if (haut && u !== 'reps') return {kg: '', reps: '', txt: `${der}. Haut de fourchette atteint : augmente l'intensité ou ajoute une série.`};
  if (haut) return {kg: '', reps: '', txt: `${der}. Haut de fourchette atteint : ajoute du lest, ralentis, ou prends une variante plus dure.`};
  return {kg: m || '', reps: '', txt: `${der}. Vise ${{reps: 'une répétition', s: 'quelques secondes', min: 'une minute'}[u]} de plus.`};
}
const poids = () => mesures.find(m => m.poids)?.poids || +P.poids;
function reperes() {
  const w = poids(), h = +P.taille / 100, age = new Date().getFullYear() - P.annee, imc = w / h ** 2, n = P.jours.length;
  const bmr = 10 * w + 6.25 * P.taille - 5 * age + ({h: 5, f: -161}[P.sexe] ?? -78);
  const main = bmr * (n <= 2 ? 1.4 : n <= 4 ? 1.5 : 1.6), o = objectif(), aj = P.ajust || 0;
  const retenu = o.kcal < 0 && (imc < 18.5 || age < 18);
  return {imc, main, bmr, cible: Math.max(bmr, main + (retenu ? Math.max(0, aj) : o.kcal + aj)), prot: o.prot * Math.min(w, 27 * h * h), retenu};
}
const deSemaine = (l = lundi()) => { const a = iso(l), b = iso(plus(l, 6)); return seances.filter(s => s.date >= a && s.date <= b); };
const prevues = () => Object.keys(prog?.plan || {}).length;
function regularite() { let n = 0, l = lundi(); const v = prevues() || 1; if (deSemaine(l).length >= v) n++; while (deSemaine(l = plus(l, -7)).length >= v) n++; return n; }
const muscles = items => { const r = {}; items.forEach(i => { const e = ex(i.ex); r[e.mu] = 2; e.sec.forEach(x => r[x] ||= 1); }); return r; };
const dureeEst = it => Math.round(it.reduce((t, i) => t + (unite(ex(i.ex)) === 'min' ? i.hi : i.s * (Math.max(45, unite(ex(i.ex)) === 's' ? i.hi : 45) + +i.r) / 60), 5) / 5) * 5;

// ---------- Silhouette ----------
const AVANT = {
  trapezes: 'M5 33C9 38 16 40 24 42L8 44Z', epaules: 'M25 43C34 42 39 50 38 62C32 60 28 55 24 48Z', pecs: 'M1 46C10 42 20 44 26 52C27 62 20 70 10 70C5 70 2 67 1 64Z',
  biceps: 'M29 60C34 63 38 68 40 81C39 86 35 88 33 84C30 76 28 68 29 60Z', avantbras: 'M34 90C39 88 44 90 45 98C48 108 48 114 47 121L41 121C39 110 35 100 34 90Z',
  abdos: 'M1 73H10V84H1ZM1 86H10V97H1ZM1 99H10V110H1ZM1 112H9C8 120 5 127 1 131Z', obliques: 'M13 74C18 72 22 70 25 67C23 82 19 94 20 106L22 118C17 116 13 112 12 108Z',
  adducteurs: 'M2 134L8 131C5 142 6 154 8 168C4 156 2 146 2 134Z', quadriceps: 'M11 130C17 125 22 125 24 132C26 150 24 166 20 176C16 181 11 179 10 172C7 158 6 144 11 130Z', mollets: 'M19 186C23 196 21 208 17 222L13 206Z'
};
const DOS = {
  trapezes: 'M0 32L6 33C8 39 16 42 24 44C16 50 7 60 0 80Z', epaules: AVANT.epaules, dos: 'M24 54C27 66 24 80 18 94C12 90 6 85 3 81C9 66 14 57 24 54Z', triceps: 'M28 60C34 62 39 68 40 82C39 88 34 88 32 84C29 76 27 68 28 60Z',
  avantbras: AVANT.avantbras, lombaires: 'M1 86C7 88 13 94 17 98C18 106 18 110 16 113L1 118Z', fessiers: 'M1 121C10 114 20 116 24 124C26 136 20 144 11 144C5 144 2 140 1 136Z',
  ischios: 'M4 147C10 150 18 149 24 142C25 156 23 168 20 178L15 174L10 178C6 168 4 158 4 147Z', mollets: 'M8 184C12 180 19 180 22 186C24 198 21 210 16 219C10 212 6 198 8 184Z'
};
const FOND = 'M0 29H6L7 35C14 40 24 41 31 43C38 46 40 52 40 62C42 72 44 80 46 91C49 104 50 114 50 124C51 132 47 139 43 135C41 132 41 128 40 122C38 110 33 100 31 90C29 82 28 76 27 70C25 84 21 96 22 106C23 114 26 122 26 134C27 152 26 166 22 179C25 194 23 210 18 232L20 243C16 247 9 246 7 243L8 230C4 212 4 196 6 180C3 164 2 148 0 134Z';
function corps(m, titre) {
  const moitie = (o, x) => ['', ' scale(-1 1)'].map(f => `<g transform="translate(${x} 0)${f}"><path d="${FOND}" fill="var(--corps)"/>${Object.entries(o).map(([k, d]) => m[k] ? `<path d="${d}" fill="var(--on${m[k] > 1 ? 1 : 2})"/>` : '').join('')}</g>`).join('') + `<ellipse cx="${x}" cy="16" rx="10" ry="13" fill="var(--corps)"/>`;
  return `<div class="bod"><svg viewBox="0 0 220 250" role="img" aria-label="${esc(titre || 'Muscles travaillés : ' + Object.keys(m).filter(k => m[k] > 1).map(k => MUSCLES[k]).join(', '))}">${moitie(AVANT, 54)}${moitie(DOS, 166)}</svg></div>`;
}
const DISQ = [[25, '#c4122f', 38, 9], [20, '#1c55c9', 38, 8], [15, '#f0c419', 34, 7], [10, '#27924a', 30, 7], [5, '#f7f7f7', 22, 6], [2.5, '#2b2b2e', 17, 5], [1.25, '#a9abb0', 13, 4]];
function disques(kg) {
  let r = (num(kg) - 20) / 2; if (r < 1.25) return '';
  const l = []; for (const d of DISQ) while (r >= d[0] - .001 && l.length < 14) { l.push(d); r -= d[0]; }
  return `<div class="row"><div class="barre" aria-hidden="true"><b style="width:26px"></b>${l.map(d => `<i style="background:${d[1]};height:${d[2]}px;width:${d[3]}px"></i>`).join('')}<b style="width:16px"></b></div><small>Par côté : ${l.map(d => fr(d[0], 2)).join(' + ')} kg (barre de 20 kg)${r > .01 ? ', arrondi en dessous' : ''}</small></div>`;
}

// ---------- Rendu ----------
const I = {jour: ['Accueil', 'M6 5v14M18 5v14M3 8v8M21 8v8M6 12h12'], programme: ['Séances', 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4'], repas: ['Repas', 'M6 3v7a2 2 0 0 0 4 0V3M8 12v9M17 3c-2 2-3 5-3 9h3v9M17 3v9'], exercices: ['Exos', 'M4 6h16M4 12h16M4 18h10'], progres: ['Progrès', 'M4 20V4M4 20h16M8 15l4-5 3 3 5-7'], profil: ['Profil', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-5 4-7 8-7s8 2 8 7']};
let graphes = [];
const B = (a, t, c = '', v = '', x = '') => `<button type="button" data-a="${a}" data-v="${esc(v)}" class="${c}" ${x}>${t}</button>`;
const X = '✕';
function render() {
  if (!pret) return;
  graphes = [];
  $('#nav').hidden = !P;
  $('#nav').innerHTML = Object.entries(I).map(([k, [t, d]]) => `<button type="button" data-a="tab" data-v="${k}" ${S.tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${t}</button>`).join('');
  const note = local && !WEB ? '<p class="info">Tu n\'es pas relié à ton compte Claude : tout est gardé sur cet appareil seulement.</p>' : '';
  $('#main').innerHTML = note + (!P ? vAccueil() : S.tab === 'jour' && S.view && S.draft ? vSeance() : ({jour: vJour, programme: vProg, repas: vRepas, exercices: vExos, progres: vProgres, profil: vProfil}[S.tab] || vJour)());
  graphes.forEach(g => g());
}
function modal() {
  const d = $('#dlg'), m = S.modal;
  if (!m) { if (d.open) d.close(); return; }
  d.innerHTML = `<div class="dlg">${MOD[m.t](m)}</div>`;
  if (!d.open) d.showModal();
  if (m.t === 'fiche') animer();
}
const ouvrir = m => { S.modal = m; modal(); }, fermer = () => { vider(); modal(); };
function vider() { if (S.modal?.t === 'choix') S.q = S.fmu = S.flieu = S.fart = ''; S.modal = null; }
const titreM = t => `<div class="tete"><h2>${t}</h2>${B('fermer', X, 'ic', '', 'aria-label="Fermer"')}</div>`;

const champ = (k, l, x = 'type="number" inputmode="decimal"') => `<label>${l}<input id="f-${k}" data-f="${k}" value="${esc(S.form[k])}" ${x}></label>`;
const choix = (k, l, o, c = 'opts') => `<fieldset class="full"><legend>${l}</legend><div class="${c}">${o.map(([v, t]) => B('choix', t, '', k + '|' + v, `aria-pressed="${String(S.form[k]) === String(v)}"`)).join('')}</div></fieldset>`;
const multi = (k, l, o, c) => `<fieldset class="full"><legend>${l}</legend><div class="${c}">${o.map(([v, t, n]) => B('multi', t, '', k + '|' + v, `aria-pressed="${(S.form[k] || []).map(String).includes(String(v))}" ${n ? `aria-label="${n}"` : ''}`)).join('')}</div></fieldset>`;
const DEF = {prenom: '', sexe: '', annee: '', taille: '', poids: '', cible: '', objectifs: ['masse'], prio: [], arts: [], niveau: 1, lieux: ['salle'], regime: 'tout', exclus: [], repas: 4, lever: '07:00', jours: [1, 3, 5], duree: 60, barre: false, zones: []};
function formProfil() {
  return `<div class="form">${champ('prenom', 'Prénom', 'type="text" autocomplete="given-name" maxlength="30"')}${champ('annee', 'Année de naissance', 'type="number" inputmode="numeric" placeholder="1990"')}
  ${champ('taille', 'Taille (cm)')}${champ('poids', 'Poids (kg)', 'type="text" inputmode="decimal"')}${champ('cible', 'Poids visé (kg), facultatif', 'type="text" inputmode="decimal"')}
  ${choix('sexe', 'Sexe, pour estimer les calories', [['h', 'Homme'], ['f', 'Femme'], ['x', 'Ne pas préciser']])}
  ${multi('objectifs', 'Ce que tu cherches, plusieurs choix possibles', Object.entries(OBJECTIFS).map(([k, o]) => [k, o.nom]), 'opts')}
  ${multi('prio', 'Muscles à développer en priorité, facultatif', Object.entries(PRIO).map(([k, x]) => [k, x[0]]), 'opts')}
  ${multi('arts', 'Arts martiaux à améliorer, facultatif', Object.entries(ARTS), 'opts')}
  ${choix('niveau', 'Ton niveau', [[1, 'Débutant'], [2, 'Intermédiaire'], [3, 'Avancé']])}
  ${multi('lieux', 'Comment tu t\'entraînes, plusieurs choix possibles', [['salle', 'En salle'], ['corps', 'Au poids du corps']], 'opts')}
  ${multi('jours', 'Tes jours (6 maximum)', JOURS.slice(1).map((j, i) => [i + 1, j[0], j]), 'jours')}
  ${choix('duree', 'Durée d\'une séance', [30, 45, 60, 75, 90].map(m => [m, m + ' min']))}
  ${multi('zones', 'Zones à ménager, facultatif', Object.entries(ZONES).map(([k, z]) => [k, z[0]]), 'opts')}
  <label class="ck full"><input type="checkbox" id="f-barre" data-f="barre" ${S.form.barre ? 'checked' : ''}>J'ai une barre de traction chez moi ou dehors</label>
  <h2 class="full">Alimentation et sommeil</h2>
  ${choix('regime', 'Ce que tu manges', Object.entries(REGIMES).map(([k, x]) => [k, x[0]]))}
  ${multi('exclus', 'À éviter, plusieurs choix possibles', Object.entries(EXCLUS), 'opts')}
  ${choix('repas', 'Repas par jour, collations comprises', [[3, '3'], [4, '4'], [5, '5']], 'seg')}${champ('lever', 'Heure du réveil', 'type="time"')}</div>`;
}
function vAccueil() {
  if (!S.form.jours) S.form = {...clone(DEF), ...S.form};
  return `<div class="hero"><div><div class="t"><h1>Ton programme en deux minutes</h1><p>Remplis ton profil : l'appli construit tes séances et tes repas. Cet espace est à toi, l'autre personne a le sien.</p></div>${corps({pecs: 2, epaules: 1, dos: 2, quadriceps: 2, fessiers: 2, abdos: 1, triceps: 1})}</div></div>
  <section class="sec">${formProfil()}<p id="err" role="alert"></p>${B('creer', 'Créer mon programme', 'go')}<label class="bouton">J'ai déjà une sauvegarde<input type="file" id="restaurer" data-import accept=".json,application/json"></label></section>`;
}
const S_ = id => prog.seances.find(s => s.id === id);
function vJour() {
  const auj = new Date(), t = iso(auj), pl = prog.plan, s = S_(pl[jourDe(auj)]), faite = seances.find(x => x.date === t), l = lundi();
  let proch; for (let i = 1; i < 8 && !proch; i++) { const d = plus(auj, i), x = S_(pl[jourDe(d)]); if (x) proch = {x, d}; }
  const h = S.draft ? {t: S.draft.nom, p: `Séance en cours, séries validées : ${S.draft.items.flatMap(i => i.sets).filter(x => x.ok).length}.`, m: muscles(S.draft.items), b: B('reprendre', 'Reprendre la séance')}
    : faite ? {t: 'Séance faite', p: `${esc(faite.nom)}, ${nser(faite.items.reduce((n, i) => n + i.sets.length, 0))} en ${faite.duree} min.${proch ? ` Prochaine : ${esc(proch.x.nom)}, ${JOURS[jourDe(proch.d)].toLowerCase()}.` : ''}`, m: muscles(faite.items), b: B('autre', 'Faire une autre séance', 'alt')}
    : s ? {t: s.nom, p: `${s.items.length} exercices, environ ${dureeEst(s.items)} min, ${s.corps ? 'au poids du corps' : 'en salle'}.`, m: muscles(s.items), b: B('demarrer', 'Commencer', '', s.id) + B('demarrerAutre', s.corps ? 'Version salle' : 'Version poids du corps', 'alt', s.id) + B('autre', 'Autre séance', 'alt')}
    : {t: 'Jour de repos', p: proch ? `Prochaine séance : ${esc(proch.x.nom)}, ${JOURS[jourDe(proch.d)].toLowerCase()}.` : 'Aucune séance planifiée. Choisis tes jours dans Programme.', m: {}, b: B('autre', 'M\'entraîner quand même', 'alt')};
  const r = rappels(), sm = deSemaine(), w = poids();
  return `<div class="hero"><div><div class="t"><p>${auj.toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'})}</p><h1>${S.draft || (s && !faite) ? esc(h.t) : h.t}</h1><p>${h.p}</p><div class="row">${h.b}</div></div>${corps(h.m, Object.keys(h.m).length ? '' : 'Silhouette au repos')}</div></div>
  <section class="sec"><div class="tete"><h2>Ta semaine</h2><span>${sm.length} sur ${prevues()} séances</span></div>
  <div class="sem">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = plus(l, i), k = iso(d), f = seances.some(x => x.date === k), p = pl[i + 1]; return `<div class="${f ? 'f' : p ? 'p' : ''} ${k === t ? 'j' : ''}"><span>${JOURS[i + 1].slice(0, 3)}</span><i style="font-style:normal" aria-label="${f ? 'séance faite' : p ? 'séance prévue' : 'repos'}">${f ? '✓' : d.getDate()}</i></div>`; }).join('')}</div>
  ${r.length ? `<h2>Rappels</h2><ul class="list">${r.map(x => `<li><div>${x[0]}</div>${x[1]}</li>`).join('')}</ul>` : ''}
  ${essentiels()}
  <div class="kpi"><p><span class="num">${fr(w)} kg</span>Poids actuel</p><p><span class="num">${regularite()}</span>Semaines complètes d'affilée</p><p><span class="num">${seances.length}</span>Séances au total</p></div>
  ${duo.length ? `<h2>Ton binôme</h2>${duo.map(d => { const ok = d.semaine === iso(l); return `<p><b>${esc(d.prenom)}</b> : ${ok ? num(d.faites) : 0} sur ${num(d.prevues)} séances cette semaine${d.derniere ? `, dernière : ${esc(d.derniere)}` : ''}</p>`; }).join('')}` : ''}
  </section>`;
}
function rappels() {
  const r = [], hier = plus(new Date(), -1), sh = S_(prog.plan[jourDe(hier)]);
  if (sh && prog.cree < iso(hier) && jourDe(hier) !== 7 && !seances.some(s => s.date >= iso(hier)) && !S.draft) r.push([`<b>${esc(sh.nom)}</b> était prévue hier.`, B('demarrer', 'Rattraper', '', sh.id)]);
  const p = mesures.find(m => m.poids); if (!p || ecart(p.date) >= 7) r.push(['Pesée de la semaine, le matin à jeun.', B('mesurer', 'Noter')]);
  const c = mesures.find(m => m.taille_cm || m.bras || m.cuisse); if (ecart(P.cree || iso()) >= 14 && (!c || ecart(c.date) >= 30)) r.push(['Tes mensurations du mois.', B('mesurer', 'Noter')]);
  if (ecart(prog.cree) >= 56) r.push(['Même programme depuis 8 semaines : allège une semaine, puis change quelques exercices.', B('regen', 'Renouveler')]);
  if (!P.rappel?.vu) r.push(['Reçois une alerte sur ton téléphone avant chaque séance.', B('versRappels', 'Régler')]);
  return r;
}

// ---------- Séance ----------
function demarrer(s, autre) {
  const c = autre ? !s.corps : s.corps, items = autre ? basculer(s.items, c) : s.items;
  S.draft = {id: uid(), nom: s.nom, sid: s.id, debut: Date.now(), note: '', items: clone(items).map(prep)};
  S.view = 'seance'; S.tab = 'jour'; svDraft(true); fermer(); render(); scrollTo(0, 0);
}
const prep = it => { const c = conseil(it); return {...it, txt: c.txt, sets: Array.from({length: Math.max(1, +it.s || 3)}, () => ({kg: c.kg, reps: c.reps, ok: false}))}; };
function vSeance() {
  const d = S.draft, tot = d.items.reduce((n, i) => n + i.sets.length, 0), ok = d.items.reduce((n, i) => n + i.sets.filter(x => x.ok).length, 0);
  return `<section class="sec"><div class="tete"><h1>${esc(d.nom)}</h1>${B('quitter', 'Mettre en pause')}</div>
  <div class="prog" role="img" aria-label="${ok} séries sur ${tot}"><i style="width:${tot ? ok / tot * 100 : 0}%"></i></div>
  <details><summary>Échauffement</summary><p>5 minutes de cardio léger, puis cercles d'épaules, de hanches et de chevilles. Sur le premier gros exercice : 10 répétitions à vide, 6 à la moitié de ta charge, 3 aux trois quarts.</p></details>
  <div class="cards">${d.items.map((it, i) => blocEx(it, i)).join('')}</div>
  <div class="row">${B('ajoutSeance', 'Ajouter un exercice')}</div>
  <div class="row">${B('finir', 'Terminer la séance', 'go')}${B('abandon', 'Supprimer cette séance', 'txt')}</div></section>`;
}
function blocEx(it, i) {
  const e = ex(it.ex), u = unite(e), kg = u !== 'min' && !(e.art && u === 's');
  return `<article class="card"><div class="tete"><h3><button type="button" class="nom" data-a="fiche" data-v="${esc(e.id)}">${esc(e.nom)}</button></h3><div class="row">${B('remplacer', 'Remplacer', 'txt', i)}${B('oter', X, 'ic', i, `aria-label="Retirer ${esc(e.nom)}"`)}</div></div>
  <p>${it.sets.length} × ${it.lo} à ${it.hi} ${u}, repos ${it.r} s</p><small class="mut">${esc(it.txt)}</small>
  <div class="serie h"><span></span><span>${kg ? (auCorps(e) ? 'Lest (kg)' : e.mat === 'h' ? 'kg par haltère' : 'kg') : ''}</span><span>${{reps: 'Répétitions', s: 'Secondes', min: 'Minutes'}[u]}</span><span></span><span></span></div>
  ${it.sets.map((x, j) => `<div class="serie ${x.ok ? 'fait' : ''}"><b>${j + 1}</b>${kg ? `<input id="k-${i}-${j}" data-s="${i}|${j}|kg" inputmode="decimal" aria-label="Charge série ${j + 1}" value="${esc(String(x.kg).replace('.', ','))}" placeholder="${auCorps(e) || u === 's' ? '0' : 'kg'}">` : '<span></span>'}<input id="r-${i}-${j}" data-s="${i}|${j}|reps" inputmode="decimal" aria-label="${u} série ${j + 1}" value="${esc(x.reps)}" placeholder="${it.hi}">${B('valider', '✓', 'ic ok', i + '|' + j, `aria-pressed="${x.ok}" aria-label="Valider la série ${j + 1}"`)}${u === 's' && !x.ok ? B('chrono', '▶', 'ic', i + '|' + j, 'aria-label="Lancer le chrono"') : B('moinsSerie', X, 'ic', i + '|' + j, `aria-label="Supprimer la série ${j + 1}"`)}</div>`).join('')}
  <div class="row">${B('plusSerie', '+ Série', '', i)}</div>${e.mat === 'b' ? `<div id="dq-${i}">${disques(it.sets.find(x => !x.ok)?.kg ?? it.sets.at(-1)?.kg)}</div>` : ''}</article>`;
}
function records(s) { // comparé aux séances précédentes
  const av = seances.filter(x => x.id !== s.id);
  return s.items.flatMap(i => {
    const p = av.flatMap(x => x.items.filter(k => k.ex === i.ex)); if (!p.length) return [];
    const ch = i.sets.some(x => x.kg > 0) , f = ch ? e1 : x => x.reps, n = Math.max(...i.sets.map(f)), a = Math.max(...p.flatMap(k => k.sets.map(f)));
    return n > a + .01 ? [`${ex(i.ex).nom} : ${fr(n)} ${ch ? 'kg de maximum estimé' : unite(ex(i.ex))} (avant : ${fr(a)})`] : [];
  });
}

// ---------- Programme ----------
function vProg() {
  return `<section class="sec"><div class="tete"><h1>Mon programme</h1>${B('regen', 'Refaire le programme')}</div>
  <p>${nomsObj()}. ${prevues()} séances par semaine${P.prio.length ? ', priorité : ' + P.prio.map(k => PRIO[k][0].toLowerCase()).join(', ') : ''}. Tout se modifie : jours, exercices, séries.</p>${melange() ? `<p class="mut">${melange()}</p>` : ''}${P.arts.length ? `<p class="mut">Chaque séance commence par la technique : ${P.arts.map(k => ARTS[k].toLowerCase()).join(', ')}.</p>` : ''}
  <div class="cards">${prog.seances.map(s => S.edit === s.id ? edSeance(s) : `<article class="card"><div class="tete"><h2>${esc(s.nom)}</h2>${B('editer', 'Modifier', '', s.id)}</div>
  <p>${joursDe(s.id) || 'Pas de jour fixé'}, ${s.corps ? 'poids du corps' : 'salle'}, environ ${dureeEst(s.items)} min</p>
  <ul class="list">${s.items.map(i => { const e = ex(i.ex); return `<li><div><button type="button" class="nom" data-a="fiche" data-v="${esc(e.id)}">${esc(e.nom)}</button><br><small class="mut">${MUSCLES[e.mu]}</small></div><span>${i.s} × ${i.lo}-${i.hi}${unite(e) === 'reps' ? '' : ' ' + unite(e)}</span></li>`; }).join('')}</ul>
  <div class="row">${B('demarrer', 'Commencer', 'go', s.id, S.draft ? 'disabled' : '')}${B('basculer', s.corps ? 'Passer en salle' : 'Passer au poids du corps', '', s.id)}</div></article>`).join('')}</div>
  <div class="row">${B('arts', 'Séances d\'arts martiaux')}${B('nouvelleSeance', 'Ajouter une séance vide')}</div></section>`;
}
const joursDe = id => Object.keys(prog.plan).filter(j => prog.plan[j] === id).map(j => JOURS[j]).join(', ');
function edSeance(s) {
  return `<article class="card"><label>Nom de la séance<input id="nom-${s.id}" data-p="${s.id}|nom" value="${esc(s.nom)}" maxlength="40"></label>
  <fieldset><legend>Jours</legend><div class="jours">${[1, 2, 3, 4, 5, 6, 7].map(j => B('jour', JOURS[j][0], '', s.id + '|' + j, `aria-label="${JOURS[j]}" aria-pressed="${prog.plan[j] === s.id}"`)).join('')}</div></fieldset>
  ${s.items.map((i, n) => { const e = ex(i.ex), v = s.id + '|' + n; return `<div class="dlg" style="gap:6px;border-top:1px solid var(--line);padding-top:10px"><b>${esc(e.nom)}</b>
  <div class="ed">${[['s', 'Séries'], ['lo', 'Min ' + unite(e)], ['hi', 'Max ' + unite(e)], ['r', 'Repos (s)']].map(([k, l]) => `<label>${l}<input id="p-${v.replace('|', '-')}-${k}" data-p="${v}|${k}" inputmode="numeric" value="${esc(i[k])}"></label>`).join('')}</div>
  <div class="row">${B('monter', '↑', 'ic', v, `aria-label="Monter" ${n ? '' : 'disabled'}`)}${B('descendre', '↓', 'ic', v, `aria-label="Descendre" ${n < s.items.length - 1 ? '' : 'disabled'}`)}${B('remplacerP', 'Remplacer', '', v)}${B('oterP', 'Retirer', 'txt', v)}</div></div>`; }).join('')}
  <div class="row">${B('ajoutP', 'Ajouter un exercice', '', s.id)}</div><div class="row">${B('editer', 'Terminé', 'go')}${B('supprSeance', 'Supprimer la séance', 'txt', s.id)}</div></article>`;
}

// ---------- Bibliothèque ----------
const filtres = () => `<label>Rechercher<input id="q" type="search" data-q value="${esc(S.q)}" placeholder="Tractions, squat, élastique…"></label>
  <div class="seg">${[['', 'Tout'], ['salle', 'Salle'], ['corps', 'Poids du corps']].map(([v, t]) => B('flieu', t, '', v, `aria-pressed="${S.flieu === v}"`)).join('')}</div>
  <div class="chips">${[['', 'Toutes disciplines'], ['tous', 'Arts martiaux'], ...Object.entries(ARTS)].map(([k, t]) => B('fart', t, '', k, `aria-pressed="${S.fart === k}"`)).join('')}</div>
  <div class="chips">${B('fmu', 'Tous les muscles', '', '', `aria-pressed="${!S.fmu}"`)}${Object.entries(MUSCLES).map(([k, t]) => B('fmu', t, '', k, `aria-pressed="${S.fmu === k}"`)).join('')}</div>`;
function liste(pick) {
  const q = slug(S.q).split('-').filter(Boolean);
  const l = tous().filter(e => (!S.fmu || e.mu === S.fmu) && (!S.fart || (S.fart === 'tous' ? e.art : e.art?.includes(S.fart))) && (!S.flieu || (S.flieu === 'corps') === auCorps(e)) && q.every(w => slug([e.nom, MUSCLES[e.mu], MATERIEL[e.mat], ...(e.art || []).map(k => ARTS[k])].join(' ')).includes(w)));
  return `<p class="mut">${l.length} exercice${l.length > 1 ? 's' : ''}</p><ul class="list">${l.map(e => `<li><div><button type="button" class="nom" data-a="${pick ? 'prendre' : 'fiche'}" data-v="${esc(e.id)}">${esc(e.nom)}</button><br><small class="mut">${MUSCLES[e.mu]}, ${MATERIEL[e.mat].toLowerCase()}, ${['', 'facile', 'intermédiaire', 'difficile'][e.niv]}${e.art ? `<br>${e.art.map(k => ARTS[k]).join(', ')}` : ''}</small></div>${pick ? B('prendre', 'Choisir', '', e.id) : ''}</li>`).join('')}</ul>`;
}
const vExos = () => `<section class="sec"><div class="tete"><h1>Exercices</h1>${B('creerEx', 'Créer un exercice')}</div>${filtres()}<div id="liste">${liste()}</div></section>`;

// ---------- Progrès ----------
function vProgres() {
  const l = lundi(), sets = {}; deSemaine().forEach(s => s.items.forEach(i => { const m = ex(i.ex).mu; sets[m] = (sets[m] || 0) + i.sets.length; }));
  const mx = Math.max(1, ...Object.values(sets)), sem = [7, 6, 5, 4, 3, 2, 1, 0].map(k => { const d = plus(l, -7 * k); return {d, n: deSemaine(d).reduce((t, s) => t + s.items.reduce((a, i) => a + i.sets.length, 0), 0)}; }), ms = Math.max(1, ...sem.map(x => x.n));
  const faits = [...new Set(seances.flatMap(s => s.items.map(i => i.ex)))]; if (!faits.includes(S.suivi)) S.suivi = faits[0] || '';
  const pp = mesures.filter(m => m.poids).map(m => ({d: m.date, y: m.poids})).reverse();
  if (pp.length > 1) graphes.push(() => courbe('g-poids', pp, 'kg', num(P.cible)));
  const mm = S.suivi && mesureEx(S.suivi), pts = mm ? mm.pts.slice().reverse() : [];
  if (pts.length > 1) graphes.push(() => courbe('g-ex', pts, mm.unite));
  const rec = faits.map(id => { const m = mesureEx(id), b = m.pts.reduce((a, p) => p.y > a.y ? p : a, {y: -1}); return {e: ex(id), m, b}; }).sort((a, b) => b.b.d < a.b.d ? -1 : 1);
  const MEN = [['taille_cm', 'Tour de taille'], ['poitrine', 'Poitrine'], ['bras', 'Bras'], ['cuisse', 'Cuisse']];
  return `<section class="sec"><div class="tete"><h1>Progrès</h1>${B('mesurer', 'Noter mon poids', 'go')}</div>
  <h2>Poids${pp.length ? ` : ${fr(poids())} kg` : ''}</h2>${pp.length > 1 ? '<div class="chart" id="g-poids"></div>' : '<p>La courbe apparaît dès ta deuxième pesée.</p>'}
  <div class="kpi">${MEN.map(([k, t]) => { const v = mesures.filter(m => m[k]); return v.length ? `<p><span class="num">${fr(v[0][k])} cm</span>${t}${v.length > 1 ? ` (${v[0][k] >= v.at(-1)[k] ? '+' : ''}${fr(v[0][k] - v.at(-1)[k])} depuis le début)` : ''}</p>` : ''; }).join('')}</div></section>
  <section class="sec"><h2>Muscles travaillés cette semaine</h2>${Object.keys(sets).length ? `<div class="cards" style="align-items:center">${corps(Object.fromEntries(Object.entries(sets).map(([k, n]) => [k, n >= 10 ? 2 : 1])))}<div>${Object.entries(sets).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="hb"><span>${MUSCLES[k]}</span><i style="width:${n / mx * 100}%"></i><b>${n}</b></div>`).join('')}<small class="mut">Nombre de séries. Couleur pleine sur la silhouette à partir de 10 séries par semaine.</small></div></div>` : '<p>Termine une séance pour voir quels muscles ont travaillé.</p>'}</section>
  ${seances.length ? `<section class="sec"><h2>Séries par semaine</h2><div class="cols">${sem.map(x => `<div title="${x.n} séries"><span>${x.n || ''}</span><i style="height:${x.n / ms * 115}px"></i><span>${x.d.getDate()}/${x.d.getMonth() + 1}</span></div>`).join('')}</div></section>
  <section class="sec"><h2>Progression par exercice</h2><label>Exercice<select id="suivi" data-suivi>${faits.map(id => `<option value="${esc(id)}" ${id === S.suivi ? 'selected' : ''}>${esc(ex(id).nom)}</option>`).join('')}</select></label>
  <p>${mm.charge ? 'Maximum estimé sur une répétition, en kg.' : 'Meilleure série, en ' + ({reps: 'répétitions', s: 'secondes', min: 'minutes'}[mm.unite]) + '.'}</p>${pts.length > 1 ? '<div class="chart" id="g-ex"></div>' : `<p><span class="num" style="font-size:36px">${fr(pts[0].y)} ${mm.unite}</span> le ${dcourt(pts[0].d)}. La courbe apparaît à la prochaine séance.</p>`}</section>
  <section class="sec"><h2>Records</h2><ul class="list">${rec.map(r => `<li><div>${esc(r.e.nom)}<br><small class="mut">${dcourt(r.b.d)}</small></div><b>${fr(r.b.y)} ${r.m.unite}${r.m.charge ? ' est.' : ''}</b></li>`).join('')}</ul></section>
  <section class="sec"><h2>Historique</h2><ul class="list">${seances.slice(0, S.tout ? 9999 : 10).map(s => `<li><div><button type="button" class="nom" data-a="voir" data-v="${s.id}">${esc(s.nom)}</button><br><small class="mut">${dcourt(s.date)}, ${s.duree} min, ${nser(s.items.reduce((n, i) => n + i.sets.length, 0))}</small></div>${B('voir', 'Voir', '', s.id)}</li>`).join('')}</ul>${seances.length > 10 && !S.tout ? B('tout', 'Tout afficher') : ''}</section>` : ''}
  ${mesures.length ? `<section class="sec"><details><summary>Toutes les mesures</summary><ul class="list">${mesures.map(m => `<li><div>${dcourt(m.date)} : ${[m.poids && fr(m.poids) + ' kg', ...MEN.map(([k, t]) => m[k] && t.toLowerCase() + ' ' + fr(m[k]) + ' cm')].filter(Boolean).join(', ')}</div>${B('supprMesure', X, 'ic', m.date, 'aria-label="Supprimer cette mesure"')}</li>`).join('')}</ul></details></section>` : ''}`;
}
function courbe(id, pts, u, cible) {
  const el = document.getElementById(id); if (!el) return;
  const W = el.clientWidth, H = 200, L = 44, R = 14, T = 26, Bt = 26, ys = pts.map(p => p.y).concat(cible || []);
  let a = Math.min(...ys), b = Math.max(...ys); const m = (b - a) * .1 || 1; a = Math.max(0, a - m); b += m;
  const t0 = +dateDe(pts[0].d), t1 = +dateDe(pts.at(-1).d), x = p => L + (t1 > t0 ? (dateDe(p.d) - t0) / (t1 - t0) : .5) * (W - L - R), y = v => T + (b - v) / (b - a) * (H - T - Bt);
  const g = [a + (b - a) * .1, (a + b) / 2, b - (b - a) * .1], z = pts.at(-1);
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe, dernière valeur ${fr(z.y)} ${u}">${g.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="0" y="${y(v) + 4}">${fr(v)}</text>`).join('')}
  ${cible ? `<line x1="${L}" x2="${W - R}" y1="${y(cible)}" y2="${y(cible)}" stroke="var(--ink)" stroke-dasharray="5 5"/><text x="${L + 4}" y="${y(cible) - 5}">Objectif ${fr(cible)}</text>` : ''}
  <polyline points="${pts.map(p => x(p) + ',' + y(p.y)).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round"/><circle class="pt" r="5" cx="${x(z)}" cy="${y(z.y)}" fill="var(--acc)" stroke="var(--bg)" stroke-width="2"/>
  <text x="${L}" y="${H - 4}">${dcourt(pts[0].d)}</text>${t1 > t0 ? `<text x="${W - R}" y="${H - 4}" text-anchor="end">${dcourt(z.d)}</text>` : ''}</svg><div class="tip" hidden></div>`;
  const svg = el.firstChild, tip = el.lastChild, c = svg.querySelector('.pt');
  const vers = p => { c.setAttribute('cx', x(p)); c.setAttribute('cy', y(p.y)); };
  svg.onpointermove = svg.onpointerdown = e => { const px = e.clientX - svg.getBoundingClientRect().left, p = pts.reduce((k, q) => Math.abs(x(q) - px) < Math.abs(x(k) - px) ? q : k); vers(p); tip.hidden = false; tip.textContent = `${dcourt(p.d)} : ${fr(p.y)} ${u}`; tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, x(p) - tip.offsetWidth / 2)) + 'px'; };
  svg.onpointerleave = () => { tip.hidden = true; vers(z); };
}

// ---------- Profil et rappels ----------
const RAP = {coucher: false, heure: '18:00', avance: 60, pesee: true, jpesee: 1};
const rap = () => ({...RAP, ...P.rappel});
function vProfil() {
  const r = reperes(), a = rap();
  return `<section class="sec"><div class="tete"><h1>${esc(P.prenom)}</h1>${B('modifProfil', 'Modifier mon profil')}</div>
  <p>${fr(P.taille)} cm, ${fr(poids())} kg${num(P.cible) ? `, objectif ${fr(num(P.cible))} kg` : ''}. ${nomsObj()}. Niveau ${['', 'débutant', 'intermédiaire', 'avancé'][P.niveau]}.</p>
  <p>${fr(Math.round(r.cible / 10) * 10, 0)} kcal et ${fr(r.prot, 0)} g de protéines par jour. ${fr(Math.round(r.main / 10) * 10, 0)} kcal suffisent à garder ton poids. IMC : ${fr(r.imc)}.</p><div class="row">${B('tab', 'Voir mes repas', '', 'repas')}</div></section>
  <section class="sec" id="rappels"><h2>Rappels sur ton téléphone</h2><p>Les alertes passent par ton calendrier, elles sonnent même quand l'appli est fermée.</p>
  <div class="form"><label>Heure des séances<input type="time" id="r-heure" data-r="heure" value="${esc(a.heure)}"></label><label>Alerte<select id="r-avance" data-r="avance">${[[0, 'à l\'heure'], [15, '15 min avant'], [30, '30 min avant'], [60, '1 h avant'], [120, '2 h avant']].map(([v, t]) => `<option value="${v}" ${+a.avance === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <label>Pesée à 8 h<select id="r-jpesee" data-r="jpesee">${[[0, 'Pas de rappel'], ...JOURS.slice(1).map((j, i) => [i + 1, j])].map(([v, t]) => `<option value="${v}" ${+a.jpesee === +v ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label class="ck"><input type="checkbox" id="r-coucher" data-r="coucher" ${a.coucher ? 'checked' : ''}>Me prévenir 30 min avant l'heure du coucher</label></div>
  ${dl ? `<div class="row">${B('ics', 'Ajouter tout à mon calendrier', 'go')}</div>` : ''}
  <details ${dl ? '' : 'open'}><summary>Ajouter un par un dans Google Agenda</summary><ul class="list">${evenements().map(e => `<li><div>${esc(e.t)}, ${e.f ? 'tous les jours' : JOURS[jourDe(e.d)].toLowerCase()} à ${e.h}</div><a href="${esc(lienG(e))}" target="_blank" rel="noopener" style="color:var(--acc)">Ajouter</a></li>`).join('')}</ul></details>
  <small class="mut">Si tu changes tes jours, supprime les anciens rappels du calendrier puis ajoute les nouveaux.</small></section>
  ${local ? '' : `<section class="sec"><h2>Partage avec ton binôme</h2><label class="ck"><input type="checkbox" id="duo" data-duo ${P.duo ? 'checked' : ''}>Montrer mon prénom et mes séances de la semaine</label><small class="mut">Ton poids, tes mesures et tes charges restent privés.</small></section>`}
  <section class="sec"><h2>Mes données</h2>${WEB ? '<p>Tout est gardé sur ce téléphone, rien n\'est envoyé ailleurs. Fais une sauvegarde de temps en temps : si tu supprimes l\'appli, ses données partent avec.</p>' : ''}<div class="row">${dl ? B('export', 'Sauvegarder mes données') : ''}<label class="bouton">Restaurer une sauvegarde<input type="file" id="restaurer" data-import accept=".json,application/json"></label></div></section>`;
}
function evenements() {
  const a = rap(), l = [], proch = j => { const n = new Date(); return plus(n, (j - jourDe(n) + 7) % 7); };
  for (const j in prog.plan) { const s = S_(prog.plan[j]); if (s) l.push({t: 'Muscu : ' + s.nom, d: proch(+j), h: a.heure, m: +P.duree, a: +a.avance, u: 'seance-' + j}); }
  if (a.coucher) { const m = (cibles().coucher + 1410) % 1440; l.push({t: 'Se préparer à dormir', d: new Date(), h: String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), m: 15, a: 0, u: 'coucher', f: 'DAILY'}); }
  if (+a.jpesee) l.push({t: 'Pesée de la semaine', d: proch(+a.jpesee), h: '08:00', m: 5, a: 0, u: 'pesee'});
  return l;
}
function bornes(e) { const [h, m] = e.h.split(':').map(Number), f = d => iso(d).replace(/-/g, '') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00', a = new Date(e.d); a.setHours(h, m); return [f(a), f(new Date(+a + e.m * 6e4))]; }
const lienG = e => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({action: 'TEMPLATE', text: e.t, dates: bornes(e).join('/'), recur: 'RRULE:FREQ=' + (e.f || 'WEEKLY')});
function ics() {
  const st = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), q = s => s.replace(/[\\;,]/g, '\\$&');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Suivi muscu//FR', ...evenements().flatMap(e => { const [a, b] = bornes(e); return ['BEGIN:VEVENT', `UID:${e.u}-${moi || 'local'}@suivi-muscu`, 'DTSTAMP:' + st, 'DTSTART:' + a, 'DTEND:' + b, 'RRULE:FREQ=' + (e.f || 'WEEKLY'), 'SUMMARY:' + q(e.t), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + q(e.t), `TRIGGER:-PT${e.a}M`, 'END:VALARM', 'END:VEVENT']; }), 'END:VCALENDAR', ''].join('\r\n');
}
function svDuo() {
  if (local || !moi) return;
  if (!P.duo) return save('duo/' + moi, null);
  const s = seances[0]; return save('duo/' + moi, {prenom: P.prenom, semaine: iso(lundi()), faites: deSemaine().length, prevues: prevues(), derniere: s ? `${s.nom}, le ${dcourt(s.date)}` : ''});
}

// ---------- Fenêtres ----------
const MOD = {
  ...MOD_N,
  fiche(m) { const e = ex(m.id), p = passages(e.id).slice(0, 5); return titreM(esc(e.nom)) + vAnim(e) + (e.cue ? `<p>${esc(e.cue)}</p>` : '') + corps(muscles([{ex: e.id}])) + `<p><b>${MUSCLES[e.mu]}</b>${e.sec.length ? `, et aussi ${e.sec.map(x => MUSCLES[x].toLowerCase()).join(', ')}` : ''}. ${MATERIEL[e.mat]}.${e.art ? ` ${e.art.map(k => ARTS[k]).join(', ')}.` : ''}</p>${p.length ? `<h3>Tes derniers passages</h3><ul class="list">${p.map(x => `<li><div>${dcourt(x.s.date)}</div><span>${x.sets.map(k => (k.kg ? fr(k.kg, 2) + ' × ' : '') + fr(k.reps)).join(', ')}</span></li>`).join('')}</ul>` : ''}<p><a style="color:var(--acc)" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.nom + (e.art ? ' ' + ARTS[e.art[0]] + ' technique' : ' exécution musculation'))}">Voir des vidéos du mouvement</a></p>${e.perso ? B('supprEx', 'Supprimer cet exercice', 'txt', e.id) : ''}`; },
  choix: () => titreM('Choisir un exercice') + filtres() + `<div id="liste">${liste(true)}</div>`,
  autre: () => titreM('Quelle séance ?') + `<ul class="list">${prog.seances.map(s => `<li><div><b>${esc(s.nom)}</b><br><small class="mut">${s.items.length} exercices, ${s.corps ? 'poids du corps' : 'salle'}</small></div>${B('demarrer', 'Commencer', 'go', s.id)}</li>`).join('')}<li><div><b>Séance libre</b><br><small class="mut">Tu ajoutes les exercices au fur et à mesure</small></div>${B('libre', 'Commencer')}</li><li><div><b>Arts martiaux</b><br><small class="mut">Séances toutes prêtes</small></div>${B('arts', 'Choisir')}</li></ul>`,
  arts: () => titreM('Séances d\'arts martiaux') + `<p>Technique, appuis et physique propres à chaque discipline.</p><ul class="list">${Object.entries(ARTS).map(([k, t]) => { const s = seanceArt(k); return `<li><div><b>${t}</b><br><small class="mut">${s.items.length} exercices, environ ${dureeEst(s.items)} min</small><div class="row" style="margin-top:6px">${B('artGo', 'Commencer', 'go', k, S.draft ? 'disabled' : '')}${B('artPlus', 'Ajouter à mon programme', '', k)}</div></div></li>`; }).join('')}</ul><small class="mut">Ces séances complètent un club, elles ne le remplacent pas. Chutes, projections et combats s'apprennent avec un professeur, sur tapis.</small>`,
  mesurer: () => titreM('Mes mesures') + `<div class="form">${champ('date', 'Date', `type="date" max="${iso()}"`)}${[['poids', 'Poids (kg)'], ['taille_cm', 'Tour de taille (cm)'], ['poitrine', 'Poitrine (cm)'], ['bras', 'Bras (cm)'], ['cuisse', 'Cuisse (cm)']].map(([k, t]) => champ(k, t, 'type="text" inputmode="decimal"')).join('')}</div><p id="err" role="alert"></p>${B('svMesure', 'Enregistrer', 'go')}`,
  finir: () => titreM('Terminer la séance') + choix('ressenti', 'Comment c\'était ?', [[1, 'Facile'], [2, 'Bien'], [3, 'Dur'], [4, 'Épuisant']]) + `<label>Note, facultatif<textarea id="f-note" data-f="note" rows="3">${esc(S.form.note)}</textarea></label><p>Seules les séries validées sont gardées.</p>${B('svSeance', 'Enregistrer la séance', 'go')}`,
  bilan(m) { const s = seances.find(x => x.id === m.id), v = s.items.reduce((t, i) => t + i.sets.reduce((a, x) => a + (unite(ex(i.ex)) === 'reps' ? x.kg * x.reps : 0), 0), 0); return titreM(m.neuf ? 'Bien joué' : esc(s.nom)) + `<p class="mut">${dcourt(s.date)}${s.ressenti ? ', ' + ['', 'facile', 'bien', 'dur', 'épuisant'][s.ressenti] : ''}</p><div class="kpi"><p><span class="num">${s.duree} min</span>Durée</p><p><span class="num">${s.items.reduce((n, i) => n + i.sets.length, 0)}</span>Séries</p>${v ? `<p><span class="num">${fr(v, 0)} kg</span>Soulevés en tout</p>` : ''}</div>${m.rec?.length ? `<h3>Nouveaux records</h3><ul class="list">${m.rec.map(r => `<li><div>${esc(r)}</div></li>`).join('')}</ul>` : ''}<ul class="list">${s.items.map(i => `<li><div>${esc(ex(i.ex).nom)}</div><span>${i.sets.map(x => (x.kg ? fr(x.kg, 2) + ' × ' : '') + fr(x.reps)).join(', ')}</span></li>`).join('')}</ul>${s.note ? `<p>${esc(s.note)}</p>` : ''}${m.neuf ? B('fermer', 'Fermer', 'go') : B('supprHist', 'Supprimer cette séance', 'txt', s.id)}`; },
  profil: () => titreM('Mon profil') + formProfil() + `<p id="err" role="alert"></p>${B('svProfil', 'Enregistrer', 'go')}`,
  regen: m => titreM(m.auto ? 'Adapter ton programme ?' : 'Refaire le programme ?') + `<p>De nouvelles séances seront créées d'après ton profil. Elles remplacent les séances actuelles et tes modifications. Ton historique reste intact.</p><div class="row">${B('regenOui', 'Refaire le programme', 'go')}${B('fermer', 'Garder l\'actuel')}</div>`,
  importer: m => titreM('Restaurer cette sauvegarde ?') + `<p>Sauvegarde de <b>${esc(m.d.profil.prenom)}</b> : ${m.d.seances.length} séances, ${m.d.mesures.length} mesures.${P ? ' Elle remplace ton profil et ton programme actuels. Les séances des deux sont gardées.' : ''}</p><div class="row">${B('importOui', 'Restaurer', 'go')}${B('fermer', 'Annuler')}</div>`,
  creerEx: () => titreM('Créer un exercice') + `<div class="form">${champ('nom', 'Nom', 'type="text" maxlength="50"')}<label>Muscle principal<select id="f-mu" data-f="mu">${Object.entries(MUSCLES).map(([k, t]) => `<option value="${k}" ${S.form.mu === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Matériel<select id="f-mat" data-f="mat">${Object.entries(MATERIEL).map(([k, t]) => `<option value="${k}" ${S.form.mat === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${choix('type', 'Se compte en', [['p', 'Répétitions'], ['s', 'Secondes']])}<label class="full">Consigne, facultatif<textarea id="f-cue" data-f="cue" rows="2">${esc(S.form.cue)}</textarea></label></div><p id="err" role="alert"></p>${B('svEx', 'Créer', 'go')}`
};
const err = t => { const e = $('#dlg[open] #err') || $('#err'); if (e) { e.textContent = t; e.style.color = 'var(--acc)'; e.scrollIntoView({block: 'nearest'}); } };
function lireProfil() {
  const f = S.form, an = new Date().getFullYear(), t = num(f.taille), w = num(f.poids);
  if (!f.prenom?.trim()) return err('Indique ton prénom.');
  if (!(num(f.annee) >= an - 100 && num(f.annee) <= an - 12)) return err('Vérifie ton année de naissance.');
  if (t < 120 || t > 230) return err('Indique ta taille en centimètres, par exemple 178.');
  if (w < 30 || w > 300) return err('Indique ton poids en kilos, par exemple 74,5.');
  if (!f.jours.length || f.jours.length > 6) return err('Choisis de 1 à 6 jours : garde au moins un jour de repos.');
  if (!f.objectifs.length) return err('Choisis au moins un objectif.');
  if (!f.lieux.length) return err('Choisis la salle, le poids du corps ou les deux.');
  const vise = num(f.cible); if (vise && vise < w && vise / (t / 100) ** 2 < 18.5) return err(`Ce poids visé est trop bas pour ta taille. Vise au moins ${fr(Math.ceil(18.5 * (t / 100) ** 2), 0)} kg.`);
  if (vise > 300) return err('Vérifie ton poids visé.');
  return {...f, repas: +f.repas, lever: f.lever || '07:00', prenom: f.prenom.trim(), annee: num(f.annee), taille: t, poids: w, cible: num(f.cible) || '', niveau: +f.niveau, duree: +f.duree, jours: f.jours.map(Number).sort(), sexe: f.sexe || 'x'};
}
async function ajMesure(m) { const i = mesures.findIndex(x => x.date === m.date); const n = {...(i >= 0 ? mesures[i] : {}), ...m}; delete n._id; if (i >= 0) mesures[i] = n; else mesures.push(n); mesures.sort((a, b) => a.date < b.date ? 1 : -1); return sv.mesure(n); }

// ---------- Minuteur ----------
let son;
function bip() { try { navigator.vibrate?.([200, 100, 200]); if (!son) return; [0, .25, .5].forEach(t => { const o = son.createOscillator(), g = son.createGain(); o.frequency.value = 880; g.gain.value = .25; o.connect(g).connect(son.destination); o.start(son.currentTime + t); o.stop(son.currentTime + t + .15); }); } catch {} }
function lancer(s, t) { try { son ||= new (window.AudioContext || window.webkitAudioContext)(); son.resume(); } catch {} S.timer = {fin: Date.now() + s * 1000, t}; $('#timer').innerHTML = `<div class="num"><span id="tps"></span> <small>${t}</small></div>${B('tmoins', '−15', '', '', 'aria-label="Retirer 15 secondes"')}${B('tplus', '+15', '', '', 'aria-label="Ajouter 15 secondes"')}${B('tstop', 'Passer')}`; tic(); }
function tic() {
  const el = $('#timer'); if (!S.timer) { el.hidden = true; return; }
  const r = Math.ceil((S.timer.fin - Date.now()) / 1000); if (r <= 0) { const t = S.timer.t; S.timer = null; el.hidden = true; bip(); toast(t === 'repos' ? 'Repos terminé, série suivante.' : 'Temps écoulé, valide ta série.'); return; }
  el.hidden = false; const n = $('#tps'); if (n) n.textContent = Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0');
}
setInterval(tic, 250);
let tToast, defaire;
function toast(t, undo) { const e = $('#toast'); e.textContent = t; defaire = undo; if (undo) e.insertAdjacentHTML('beforeend', B('defaire', 'Annuler')); const d = $('#dlg'); (d.open ? d : document.body).append(e); e.hidden = false; clearTimeout(tToast); tToast = setTimeout(() => e.hidden = true, undo ? 7000 : 4000); }

// ---------- Actions ----------
const filtrer = (k, v) => { const z = () => [...($('#dlg[open]') || document).querySelectorAll('.chips')], p = z().map(c => c.scrollLeft); S[k] = v; maj(); z().forEach((c, i) => c.scrollLeft = p[i]); };
const maj = () => { if (S.modal) modal(); else render(); };
const chSeance = f => { f(); svDraft(true); render(); };
const chProg = (f, msg) => { const av = clone(prog); f(); sv.prog(); render(); if (msg) toast(msg, () => { prog = av; sv.prog(); render(); }); };
const pi = v => { const [s, n] = v.split('|'); return [S_(s), +n]; };
const A = {
  ...ACT_N, animPause() { animPause = !animPause; const b = $('[data-a=animPause]'); b.textContent = animPause ? '▶' : '❚❚'; b.setAttribute('aria-label', animPause ? 'Lancer l\'animation' : 'Mettre l\'animation en pause'); },
  tab(v) { S.tab = v; if (v === 'jour') S.view = S.draft && S.view; try { location.hash = v; } catch {} render(); scrollTo(0, 0); },
  fermer, defaire() { $('#toast').hidden = true; defaire?.(); },
  choix(v) { const [k, x] = v.split('|'); S.form[k] = x; maj(); },
  multi(v) { const [k, x] = v.split('|'), l = (S.form[k] || []).map(String); S.form[k] = l.includes(x) ? l.filter(y => y !== x) : [...l, x]; maj(); },
  async creer() { const p = lireProfil(); if (!p) return; P = {...p, cree: iso(), duo: false}; generer(); S.form = {}; S.tab = 'jour'; render(); scrollTo(0, 0); const r = await Promise.all([sv.profil(), sv.prog(), ajMesure({date: iso(), poids: P.poids})]); if (r.every(Boolean)) toast('Ton programme est prêt.'); },
  demarrer(v) { if (S.draft) return toast('Une séance est déjà en cours : termine-la d\'abord.'); demarrer(S_(v)); },
  demarrerAutre(v) { if (!S.draft) demarrer(S_(v), true); },
  autre() { ouvrir({t: 'autre'}); }, libre() { if (S.draft) return; demarrer({id: '', nom: 'Séance libre', corps: false, items: []}); },
  reprendre() { S.view = 'seance'; render(); scrollTo(0, 0); }, quitter() { S.view = null; svDraft(true); render(); scrollTo(0, 0); },
  valider(v) { const [i, j] = v.split('|').map(Number), it = S.draft.items[i], x = it.sets[j];
    if (!x.ok && !num(x.reps)) { if (String(x.reps).trim()) return toast('Vérifie le nombre saisi.'); x.reps = it.hi; }
    x.ok = !x.ok; if (x.ok) { const n = it.sets[j + 1]; if (n && !n.ok) { if (n.kg === '') n.kg = x.kg; } if (unite(ex(it.ex)) !== 'min') lancer(+it.r || 60, 'repos'); }
    svDraft(true); render(); },
  chrono(v) { const [i, j] = v.split('|').map(Number), it = S.draft.items[i]; lancer(num(it.sets[j].reps) || it.hi, 'à tenir'); },
  plusSerie(v) { chSeance(() => { const s = S.draft.items[v].sets, d = s.at(-1); s.push({kg: d?.kg ?? '', reps: d?.reps ?? '', ok: false}); }); },
  moinsSerie(v) { const [i, j] = v.split('|').map(Number); chSeance(() => S.draft.items[i].sets.splice(j, 1)); },
  oter(v) { const av = clone(S.draft.items); chSeance(() => S.draft.items.splice(v, 1)); toast('Exercice retiré.', () => S.draft && chSeance(() => S.draft.items = av)); },
  remplacer(v) { S.fmu = ex(S.draft.items[v].ex).mu; S.q = ''; ouvrir({t: 'choix', ou: 'seance', i: +v}); }, ajoutSeance() { S.fmu = S.q = ''; ouvrir({t: 'choix', ou: 'seance'}); },
  remplacerP(v) { const [s, n] = pi(v); S.fmu = ex(s.items[n].ex).mu; S.q = ''; ouvrir({t: 'choix', ou: s.id, i: n}); }, ajoutP(v) { S.fmu = S.q = ''; ouvrir({t: 'choix', ou: v}); },
  prendre(v) { const m = S.modal, it = {ex: v, ...dose(ex(v))}; fermer(); S.fmu = '';
    if (m.ou === 'seance') chSeance(() => { const n = prep(it); m.i === undefined ? S.draft.items.push(n) : S.draft.items[m.i] = n; });
    else chProg(() => { const l = S_(m.ou).items; m.i === undefined ? l.push(it) : l[m.i] = it; }); },
  finir() { if (!S.draft.items.some(i => i.sets.some(x => x.ok))) return toast('Valide au moins une série avec ✓.'); S.form = {ressenti: 2, note: S.draft.note || ''}; ouvrir({t: 'finir'}); },
  async svSeance() {
    const d = S.draft, b = $('[data-a=svSeance]'); b.disabled = true;
    const s = {id: d.id, date: iso(new Date(d.debut)), debut: d.debut, duree: Math.min(300, Math.max(1, Math.round((Date.now() - d.debut) / 6e4))), nom: d.nom, ressenti: +S.form.ressenti, note: (S.form.note || '').trim(), items: d.items.map(i => ({ex: i.ex, sets: i.sets.filter(x => x.ok).map(x => ({kg: num(x.kg), reps: num(x.reps)}))})).filter(i => i.sets.length)};
    if (!await sv.seance(s)) { b.disabled = false; return; }
    seances = [s, ...seances.filter(x => x.id !== s.id)].sort((x, y) => y.debut - x.debut); const rec = records(s);
    S.draft = null; S.view = null; S.timer = null; S.form = {}; svDraft(true); svDuo(); render(); ouvrir({t: 'bilan', id: s.id, neuf: 1, rec}); scrollTo(0, 0); },
  abandon() { const av = S.draft; S.draft = null; S.view = null; S.timer = null; svDraft(true); render(); toast('Séance supprimée.', () => { S.draft = av; S.view = 'seance'; svDraft(true); render(); }); },
  editer(v) { S.edit = v || null; render(); },
  jour(v) { const [s, j] = pi(v); chProg(() => { if (prog.plan[j] === s.id) delete prog.plan[j]; else prog.plan[j] = s.id; }); },
  monter(v) { const [s, n] = pi(v); chProg(() => s.items.splice(n - 1, 0, ...s.items.splice(n, 1))); }, descendre(v) { const [s, n] = pi(v); chProg(() => s.items.splice(n + 1, 0, ...s.items.splice(n, 1))); },
  oterP(v) { const [s, n] = pi(v); chProg(() => s.items.splice(n, 1), 'Exercice retiré.'); },
  basculer(v) { const s = S_(v); chProg(() => { s.items = basculer(s.items, !s.corps); s.corps = !s.corps; }, 'Séance adaptée.'); },
  nouvelleSeance() { const s = {id: uid(), nom: 'Nouvelle séance', corps: !P.lieux.includes('salle'), items: []}; S.edit = s.id; chProg(() => prog.seances.push(s)); document.getElementById('nom-' + s.id)?.focus(); },
  supprSeance(v) { S.edit = null; chProg(() => { prog.seances = prog.seances.filter(s => s.id !== v); for (const j in prog.plan) if (prog.plan[j] === v) delete prog.plan[j]; }, 'Séance supprimée du programme.'); },
  regen() { ouvrir({t: 'regen'}); }, regenOui() { fermer(); S.edit = null; chProg(generer, 'Nouveau programme créé.'); },
  flieu(v) { S.flieu = v; maj(); }, fmu(v) { filtrer('fmu', v); }, fart(v) { filtrer('fart', v); },
  arts() { ouvrir({t: 'arts'}); }, artGo(v) { if (S.draft) return toast('Une séance est déjà en cours : termine-la d\'abord.'); demarrer(seanceArt(v)); },
  artPlus(v) { fermer(); chProg(() => prog.seances.push(seanceArt(v)), `Séance ${ARTS[v]} ajoutée en bas de ton programme. Choisis son jour avec Modifier.`); },
  fiche(v) { ouvrir({t: 'fiche', id: v}); }, voir(v) { ouvrir({t: 'bilan', id: v}); }, tout() { S.tout = true; render(); },
  creerEx() { S.form = {nom: '', mu: 'pecs', mat: 'h', type: 'p', cue: ''}; ouvrir({t: 'creerEx'}); },
  svEx() { const f = S.form, nom = (f.nom || '').trim(); if (!nom) return err('Donne un nom à l\'exercice.'); if (tous().some(e => slug(e.nom) === slug(nom))) return err('Cet exercice existe déjà.'); perso.push({id: 'perso-' + uid(), nom, mu: f.mu, mat: f.mat, type: f.type, niv: 1, sec: [], cue: f.cue || '', perso: true}); sv.perso(); S.form = {}; S.q = nom; S.fmu = S.flieu = ''; fermer(); render(); },
  supprEx(v) { const av = perso; if (prog.seances.some(s => s.items.some(i => i.ex === v)) || passages(v).length) return toast('Il est utilisé dans ton programme ou ton historique : retire-le d\'abord.'); perso = perso.filter(e => e.id !== v); sv.perso(); fermer(); render(); toast('Exercice supprimé.', () => { perso = av; sv.perso(); render(); }); },
  mesurer() { S.form = {date: iso()}; ouvrir({t: 'mesurer'}); },
  async svMesure() { const f = S.form, m = {date: f.date}; for (const k of ['poids', 'taille_cm', 'poitrine', 'bras', 'cuisse']) if (num(f[k])) m[k] = num(f[k]); if (!f.date || f.date > iso()) return err('Vérifie la date.'); if (Object.keys(m).length < 2) return err('Remplis au moins une mesure.'); if (m.poids && (m.poids < 30 || m.poids > 300)) return err('Vérifie ton poids.'); S.form = {}; fermer(); const p = ajMesure(m); render(); if (await p) toast('Mesure enregistrée.'); },
  supprMesure(v) { const m = mesures.find(x => x.date === v); mesures = mesures.filter(x => x !== m); save(base + '/profile/mesures/' + v, null); render(); toast('Mesure supprimée.', () => { ajMesure(m); render(); }); },
  supprHist(v) { const s = seances.find(x => x.id === v); seances = seances.filter(x => x !== s); save(base + '/profile/seances/' + v, null); svDuo(); fermer(); render(); toast('Séance supprimée.', () => { seances.push(s); seances.sort((a, b) => b.debut - a.debut); const c = {...s}; delete c._id; sv.seance(c); svDuo(); render(); }); },
  modifProfil() { S.form = {...clone(DEF), ...clone(P), poids: poids()}; ouvrir({t: 'profil'}); },
  async svProfil() { const p = lireProfil(); if (!p) return; const cle = x => JSON.stringify([[...x.objectifs].sort(), [...x.prio].sort(), [...x.arts].sort(), +x.niveau, [...x.lieux].sort(), x.jours, +x.duree, !!x.barre, x.zones]), ch = cle(p) !== cle(P), w = p.poids !== poids(); if ([...p.objectifs].sort().join() !== [...P.objectifs].sort().join()) p.ajust = 0, p.ajustLe = iso(); P = {...P, ...p}; S.form = {}; fermer(); render(); const r = sv.profil(); if (w) ajMesure({date: iso(), poids: p.poids}), render(); svDuo(); if (ch) ouvrir({t: 'regen', auto: 1}); else if (await r) toast('Profil enregistré.'); },
  versRappels() { A.tab('profil'); $('#rappels').scrollIntoView(); P.rappel = {...rap(), vu: true}; sv.profil(); },
  async ics() { try { await dl.save({filename: 'rappels-muscu.ics', data: ics()}); } catch { toast('Fichier non enregistré. Utilise les liens Google Agenda juste en dessous.'); } },
  async export() { try { await dl.save({filename: 'suivi-muscu.json', data: JSON.stringify({profil: P, programme: prog, exercices: perso, seances, mesures, jours}, null, 1)}); } catch { toast('Fichier non enregistré.'); } },
  async importOui() { const d = S.modal.d, sans = o => { const c = {...o}; delete c._id; return c; }, unir = (n, a, k) => [...n.map(sans), ...a.filter(x => !n.some(y => y[k] === x[k]))];
    P = normaliser(sans(d.profil)); prog = d.programme; perso = d.exercices; seances = unir(d.seances, seances, 'id').sort((a, b) => b.debut - a.debut); mesures = unir(d.mesures, mesures, 'date').sort((a, b) => a.date < b.date ? 1 : -1); jours = unir(d.jours, jours, 'date');
    S.form = {}; S.edit = null; fermer(); A.tab('jour');
    const r = await Promise.all([sv.profil(), sv.prog(), sv.perso(), ...d.seances.map(x => sv.seance(sans(x))), ...d.mesures.map(x => sv.mesure(sans(x))), ...d.jours.map(x => save(base + '/profile/jours/' + x.date, sans(x)))]); if (r.every(Boolean)) toast('Sauvegarde restaurée.'); },
  tplus() { S.timer.fin += 15e3; tic(); }, tmoins() { S.timer.fin -= 15e3; tic(); }, tstop() { S.timer = null; tic(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { const id = b.dataset.a + '|' + b.dataset.v; A[b.dataset.a](b.dataset.v); if (!b.isConnected) [...document.querySelectorAll('[data-a]')].find(x => x.dataset.a + '|' + x.dataset.v === id)?.focus({preventScroll: true}); } });
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if ('f' in d) S.form[d.f] = t.type === 'checkbox' ? t.checked : t.value;
  else if ('s' in d) { const [i, j, k] = d.s.split('|'), it = S.draft.items[i]; it.sets[j][k] = t.value; svDraft(); const q = document.getElementById('dq-' + i); if (q && k === 'kg') q.innerHTML = disques(t.value); }
  else if ('q' in d) { S.q = t.value; const l = $('#dlg[open] #liste') || $('#liste'); l.innerHTML = liste(!!S.modal); }
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if ('p' in d) { const [s, n, k] = d.p.split('|'), x = S_(s); if (n === 'nom') x.nom = t.value.trim() || 'Séance'; else { const it = x.items[n]; it[k] = Math.max(k === 'r' ? 0 : 1, Math.min(k === 's' ? 12 : 600, Math.round(num(t.value)))); if (it.hi < it.lo) k === 'lo' ? it.hi = it.lo : it.lo = it.hi; for (const c of ['s', 'lo', 'hi', 'r']) { const f = document.getElementById(`p-${s}-${n}-${c}`); if (f) f.value = it[c]; } } sv.prog(); }
  else if ('import' in d) { const f = t.files[0]; if (f) f.text().then(x => { const j = JSON.parse(x), l = k => (Array.isArray(j[k]) ? j[k] : []), date = v => /^\d{4}-\d\d-\d\d$/.test(v), id = v => /^[\w-]{1,80}$/.test(v); if (!j.profil?.prenom || !Array.isArray(j.programme?.seances) || !j.programme.plan) throw 0;
    ouvrir({t: 'importer', d: {profil: j.profil, programme: j.programme, exercices: l('exercices').filter(e => id(e.id) && MUSCLES[e.mu] && MATERIEL[e.mat]), seances: l('seances').filter(s => id(s.id) && date(s.date) && Array.isArray(s.items)), mesures: l('mesures').filter(m => date(m.date)), jours: l('jours').filter(m => date(m.date)).map(m => ({...m, repas: m.repas || []}))}}); }).catch(() => toast('Ce fichier n\'est pas une sauvegarde de l\'appli.')); t.value = ''; }
  else if ('suivi' in d) { S.suivi = t.value; render(); }
  else if ('r' in d) { if (t.value) { P.rappel = {...rap(), vu: true, [d.r]: t.type === 'checkbox' ? t.checked : t.value}; sv.profil(); } const y = scrollY; render(); scrollTo(0, y); }
  else if ('som' in d) { svJour(d.som, x => { if (t.value) x.sommeil = +t.value; else delete x.sommeil; }); const y = scrollY; render(); scrollTo(0, y); }
  else if ('co' in d) { menu.coches = (menu.coches || []).filter(k => k !== d.co).concat(t.checked ? d.co : []); svMenu(); }
  else if ('duo' in d) { P.duo = t.checked; sv.profil(); svDuo(); }
});
$('#dlg').addEventListener('close', () => { vider(); document.body.append($('#toast')); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (I[h] && h !== S.tab) A.tab(h); });
let lw = 0; const ro = new ResizeObserver(() => { const w = $('#main').clientWidth; if (w !== lw) { lw = w; graphes.forEach(g => g()); } }); ro.observe($('#main'));

// ---------- Démarrage ----------
async function charger() {
  const [p, g, c, d, s, m, j, me] = await Promise.all([store.doc(base + '/profile'), store.doc(base + '/program'), store.doc(base + '/perso'), store.doc(base + '/draft'), store.list(base + '/profile/seances'), store.list(base + '/profile/mesures'), store.list(base + '/profile/jours'), store.doc(base + '/menu')]);
  P = normaliser(p); jours = j.map(x => ({...x, repas: x.repas || []})); menu = me || {}; prog = g; perso = c?.liste || []; seances = s.sort((a, b) => b.debut - a.debut); mesures = m.sort((a, b) => a.date < b.date ? 1 : -1);
  if (P && !prog) { generer(); }
  let l = null; try { l = JSON.parse(localStorage.getItem(LK + 'brouillon:' + base)); } catch {}
  const plusRecent = [S.draft, l, d].filter(x => x?.maj).sort((a, b) => b.maj - a.maj)[0];
  S.draft = plusRecent && !plusRecent.vide && !seances.some(x => x.id === plusRecent.id) ? plusRecent : null;
}
async function start(etat = {}) {
  Object.assign(S, etat); const h = location.hash.slice(1); if (I[h]) S.tab = h;
  const lent = setTimeout(() => { const a = $('#attente'); if (a) a.textContent = 'La connexion est lente. Tes données arrivent dès que le réseau répond.'; }, 10000);
  try {
    const c = window.claude, [db, user, d] = c?.use ? await Promise.all([c.use('db'), c.use('user'), c.use('downloads')]) : [];
    dl = d || (WEB ? window.APP_WEB.fichiers : null); moi = db && user ? await user.id() : null; local = !moi;
    if (moi) base = 'data/users/' + moi;
    store = moi ? storeDb(db) : storeLocal;
    await charger();
  } catch (e) { clearTimeout(lent); $('#attente').textContent = 'Impossible d\'ouvrir tes données pour le moment. Ferme la page puis rouvre-la.'; return; }
  clearTimeout(lent); pret = true; render(); if (P && S.modal) try { modal(); } catch { fermer(); }
  if (moi) store.list('duo').then(l => { duo = l.filter(x => x._id !== moi); if (S.tab === 'jour' && !S.view && !S.modal) render(); }).catch(() => {});
}
const hot = window.claude?.hot;
hot?.snapshot(() => clone({tab: S.tab, form: S.form, modal: S.modal, draft: S.draft, view: S.view, edit: S.edit, q: S.q, fmu: S.fmu, fart: S.fart, flieu: S.flieu, suivi: S.suivi, dj: S.dj, nbj: S.nbj}));
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
// Au retour après une longue pause, relit ce qui a pu être saisi sur un autre appareil et la bonne date
let parti = 0;
document.addEventListener('visibilitychange', async () => { if (document.hidden) { parti = Date.now(); return; } if (!pret || !parti || Date.now() - parti < 3e5 || !P || S.modal || S.view || S.edit) return; try { await charger(); if (!S.modal && !S.view && !S.edit) render(); } catch {} });

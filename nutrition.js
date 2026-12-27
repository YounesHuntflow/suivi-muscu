'use strict';
// Repas, eau, sommeil. Chargé avant app.js, dont il utilise l'état (P, S, prog…) au moment de l'affichage.
let jours = [], menu = {};
const alim = () => ({regime: REGIMES[P.regime] ? P.regime : 'tout', exclus: P.exclus || [], repas: PARTS[P.repas] ? +P.repas : 4, lever: P.lever || '07:00'});
const jr = d => jours.find(x => x.date === d) || {date: d, repas: []};
const dj = () => S.dj && S.dj < iso() ? S.dj : iso();
function svJour(d, f) {
  let x = jours.find(y => y.date === d); if (!x) { x = {date: d, repas: []}; jours.push(x); }
  f(x); const c = clone(x); delete c._id; return save(base + '/profile/jours/' + d, c);
}
const svMenu = () => save(base + '/menu', menu);
const hm = m => { m = (Math.round(m / 5) * 5 + 1440) % 1440; return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''); };
const enMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
function cibles(d = iso()) {
  const r = reperes(), w = poids(), ref = Math.min(w, 27 * (P.taille / 100) ** 2), age = new Date().getFullYear() - P.annee;
  const l = Math.max(.8 * ref, .28 * r.cible / 9), som = age < 14 ? [9, 11] : age < 18 ? [8, 10] : age >= 65 ? [7, 8] : [7, 9];
  const sport = !!prog.plan[jourDe(dateDe(d))] || seances.some(s => s.date === d);
  return {k: r.cible, p: r.prot, l, g: Math.max(0, (r.cible - 4 * r.prot - 9 * l) / 4), prise: .3 * ref, sport, age, som,
    eau: Math.round((Math.min(3000, Math.max(1500, 30 * w)) + (sport ? 500 : 0)) / 250) * 250, coucher: enMin(alim().lever) - (som[0] + som[1]) * 30 - 15, r};
}
function menuDe(d) {
  const al = alim(), c = cibles(d), x = dateDe(d), J = Math.round(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5), pl = PARTS[al.repas], u = {};
  return pl.map(([m, part, titre], i) => {
    const pool = repasPossibles(m, al), nb = pl.filter(y => y[0] === m).length, rang = u[m] = (u[m] ?? -1) + 1; if (!pool.length) return {titre, vide: true, i};
    const r = pool.find(y => y.id === menu.choix?.[d]?.[i]) || pool[(J * nb + rang) % pool.length];
    return {...portions(r, c.k * part, c.p * part), titre, m, slot: i, nb: pool.length};
  });
}
const qte = o => { const a = ALIM[o.a]; if (a.piece) { const n = o.q / a.piece; return a.id === 'oeuf' ? `${fr(n)} œuf${n > 1 ? 's' : ''}` : n === .5 ? `une demi-${a.npiece}` : `${fr(n)} ${a.npiece}${n >= 2 ? 's' : ''}`; } return `${fr(o.q, 0)} ${/^lait/.test(a.id) ? 'ml' : 'g'} ${a.nom.toLowerCase()}`; };
// Compare l'évolution réelle du poids à l'objectif, sur 2 à 4 semaines
function tendance() {
  const o = objectif(), min = [iso(plus(new Date(), -28)), P.ajustLe || ''].sort().at(-1), l = mesures.filter(m => m.poids && m.date >= min); if (l.length < 2 || !o.kcal) return null;
  const a = l.at(-1), b = l[0], j = Math.round((dateDe(b.date) - dateDe(a.date)) / 864e5); if (j < 13) return null;
  const pct = (b.poids - a.poids) / a.poids / (j / 7) * 100, r = reperes(), t = `${b.poids >= a.poids ? '+' : ''}${fr(b.poids - a.poids)} kg en ${j} jours. `; let v = 0, txt = '';
  if (o.kcal > 0 && pct < .1) [v, txt] = [150, 'C\'est peu pour prendre du muscle : ajoute 150 kcal par jour.'];
  else if (o.kcal > 0 && pct > .6) [v, txt] = [-150, 'C\'est rapide, une partie sera du gras : retire 150 kcal par jour.'];
  else if (o.kcal < 0 && pct < -1) [v, txt] = [150, 'C\'est trop rapide, tu risques de perdre du muscle : ajoute 150 kcal par jour.'];
  else if (o.kcal < 0 && !r.retenu && pct > -.15 && r.cible - 150 > r.bmr) [v, txt] = [-150, 'Le poids bouge peu : retire 150 kcal par jour.'];
  return v && Math.abs((P.ajust || 0) + v) <= 450 ? {v, txt: t + txt} : null;
}
const jauge = (t, v, c, u, x = '') => `<div class="jauge"><div class="tete"><b>${t}</b><span>${fr(v, u === 'L' ? 2 : 0)} / ${fr(c, u === 'L' ? 2 : 0)} ${u}</span></div><div class="prog"><i style="width:${Math.min(100, c ? v / c * 100 : 0)}%"></i></div>${x}</div>`;
const selSommeil = d => { const v = jr(d).sommeil; return `<label>Heures dormies la nuit ${d === iso() ? 'dernière' : 'd\'avant'}<select id="sommeil-${d}" data-som="${d}"><option value="">À noter</option>${Array.from({length: 19}, (_, i) => 3 + i / 2).map(h => `<option value="${h}" ${v === h ? 'selected' : ''}>${fr(h)} h</option>`).join('')}</select></label>`; };
const boutonsEau = d => `<div class="row">${B('eau', '+ 25 cl', '', d + '|250')}${B('eau', '+ 50 cl', '', d + '|500')}${jr(d).eau ? B('eau', '− 25 cl', '', d + '|-250') : ''}</div>`;
function essentiels() {
  const d = iso(), c = cibles(d), x = jr(d), t = somme(x.repas);
  return `<div class="tete"><h2>Tes essentiels du jour</h2>${B('tab', 'Voir mes repas', '', 'repas')}</div><div class="cards"><div class="card">${jauge('Protéines', t.p, c.p, 'g')}${jauge('Calories', t.k, c.k, 'kcal')}</div><div class="card">${jauge('Eau', (x.eau || 0) / 1000, c.eau / 1000, 'L', boutonsEau(d))}</div><div class="card">${selSommeil(d)}<span>Vise ${c.som[0]} à ${c.som[1]} h, au lit vers ${hm(c.coucher)}.</span></div></div>`;
}
function vRepas() {
  const d = dj(), auj = d === iso(), c = cibles(d), x = jr(d), t = somme(x.repas), al = alim(), me = menuDe(d), tm = somme(me.filter(m => !m.vide)), td = tendance(), a = rap(), h = enMin(a.heure);
  const nuits = jours.filter(y => y.sommeil && y.date > iso(plus(new Date(), -7))), fait = seances.some(s => s.date === d);
  return `<div class="hero"><div><div class="t"><div class="row" style="flex-wrap:nowrap">${B('jourRepas', '‹', 'ic alt', '-1', 'aria-label="Jour précédent"')}<span>${auj ? 'Aujourd\'hui' : dateDe(d).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'short'})}</span>${B('jourRepas', '›', 'ic alt', '1', `aria-label="Jour suivant" ${auj ? 'disabled' : ''}`)}</div><h1>${fr(Math.round(c.k / 10) * 10, 0)} kcal</h1><p>${fr(c.p, 0)} g de protéines à répartir sur ${al.repas} repas.</p><div class="row">${B('ajAlim', 'Noter un aliment')}</div></div>
  <div class="macros">${[['Calories', t.k, c.k, 'kcal'], ['Protéines', t.p, c.p, 'g'], ['Glucides', t.g, c.g, 'g'], ['Lipides', t.l, c.l, 'g']].map(y => jauge(...y)).join('')}</div></div></div>
  ${td ? `<section class="sec"><h2>Ajuster tes calories</h2><p>${td.txt}</p><div class="row">${B('ajuster', 'Appliquer', 'go', td.v)}</div></section>` : ''}
  <section class="sec"><div class="tete"><h2>Menu du jour</h2>${B('courses', 'Liste de courses')}</div>
  <p>${REGIMES[al.regime][0]}${al.exclus.length ? ', sans ' + al.exclus.map(k => EXCLUS[k].toLowerCase()).join(', sans ') : ''}. Riz, pâtes et semoule sont pesés crus. ${B('modifProfil', 'Changer mes préférences', 'txt')}</p>
  <div class="cards">${me.map((m, i) => { if (m.vide) return `<article class="card"><h3>${m.titre}</h3><p>Aucun repas ne correspond à tes exclusions.</p></article>`; const ok = x.repas.find(r => r.slot === i); return `<article class="card"><span class="mut">${m.titre}</span><h3>${esc(ok ? ok.nom : m.nom)}</h3>${ok ? '' : `<ul class="ingr">${m.i.map(o => `<li>${esc(qte(o))}</li>`).join('')}</ul>`}<b>${fr((ok || m).k, 0)} kcal, ${fr((ok || m).p, 0)} g de protéines</b><div class="row">${B('mange', ok ? 'Mangé ✓' : 'J\'ai mangé ça', ok ? 'go' : '', d + '|' + i, `aria-pressed="${!!ok}"`)}${!ok && m.nb > 1 ? B('autreRepas', 'Changer', 'txt', d + '|' + i) : ''}</div></article>`; }).join('')}</div>
  <p>Total du menu : ${fr(tm.k, 0)} kcal, ${fr(tm.p, 0)} g de protéines, ${fr(tm.g, 0)} g de glucides, ${fr(tm.l, 0)} g de lipides.</p>
  ${x.repas.length ? `<h3>Noté ce jour</h3><ul class="list">${x.repas.map(r => `<li><div>${esc(r.nom)}<br><small class="mut">${fr(r.k, 0)} kcal, ${fr(r.p, 0)} g de protéines</small></div>${B('oterAlim', X, 'ic', d + '|' + r.id, `aria-label="Retirer ${esc(r.nom)}"`)}</li>`).join('')}</ul>` : ''}</section>
  <section class="sec"><h2>Autour de ta séance</h2><p>${c.sport ? (fait ? 'Séance faite : pense surtout à la partie « Après ».' : `Horaires calculés pour une séance à ${hm(h)}.`) : `Jour de repos : garde tes protéines, le muscle se construit aussi aujourd'hui. Exemple pour une séance à ${hm(h)}.`}</p>
  <div class="cards"><div class="card"><h3>Avant</h3><p>Repas complet vers ${hm(h - 150)}. Si tu as faim, une banane ou des galettes de riz vers ${hm(h - 45)}.</p></div><div class="card"><h3>Pendant</h3><p>40 à 80 cl d'eau par heure, par petites gorgées. Pas besoin de boisson sucrée sous 1 h 30 d'effort.</p></div><div class="card"><h3>Après</h3><p>${fr(c.prise, 0)} à ${fr(c.prise * 1.35, 0)} g de protéines et une portion de féculents avant ${hm(h + +P.duree + 120)}. Ton repas habituel suffit.</p></div></div>
  ${c.age >= 18 ? `<details><summary>Compléments</summary><p>Aucun n'est obligatoire. La whey aide seulement à atteindre tes protéines. La créatine monohydrate, 3 à 5 g par jour, est la plus étudiée pour la force. Demande un avis médical avant d'en prendre en cas de maladie, de traitement ou de grossesse.</p></details>` : ''}</section>
  <section class="sec"><h2>Eau et sommeil</h2><div class="cards"><div class="card">${jauge('Eau', (x.eau || 0) / 1000, c.eau / 1000, 'L', boutonsEau(d))}${c.sport ? '<span>50 cl de plus sont comptés pour l\'entraînement.</span>' : ''}</div><div class="card">${selSommeil(d)}<p>Vise <b>${c.som[0]} à ${c.som[1]} h</b>. Debout à ${hm(enMin(al.lever))}, sois au lit vers <b>${hm(c.coucher)}</b>.</p><p>Dernier café avant ${hm(c.coucher - 480)}.${nuits.length ? ` Moyenne sur 7 jours : <b>${fr(nuits.reduce((s, y) => s + y.sommeil, 0) / nuits.length)} h</b>.` : ''}</p></div></div>
  <small class="mut">Repères moyens, valeurs des aliments approximatives. En cas d'allergie, vérifie toujours les étiquettes. Diabète, maladie des reins, grossesse ou trouble alimentaire : fais valider ton alimentation par un professionnel de santé.${c.r.retenu ? ' Aucun déficit n\'est proposé, vu ton âge ou ton IMC.' : ''}</small></section>`;
}
function courses() {
  const q = {}; for (let i = 0; i < (S.nbj || 7); i++) menuDe(iso(plus(new Date(), i))).forEach(m => m.i?.forEach && m.i.forEach(o => q[o.a] = (q[o.a] || 0) + o.q));
  const r = {}; for (const k in q) (r[ALIM[k].rayon] ||= []).push([k, ALIM[k].piece ? `${ALIM[k].nom} : ${Math.ceil(q[k] / ALIM[k].piece)}` : `${ALIM[k].nom} : ${q[k] >= 1000 ? fr(q[k] / 1000, 1) + (/^lait/.test(k) ? ' L' : ' kg') : fr(q[k], 0) + (/^lait/.test(k) ? ' ml' : ' g')}`]);
  return r;
}
const MOD_N = {
  courses() { const c = menu.coches || []; return titreM('Liste de courses') + `<div class="seg">${[[3, '3 jours'], [7, '7 jours']].map(([v, t]) => B('nbj', t, '', v, `aria-pressed="${(S.nbj || 7) === v}"`)).join('')}</div><p>D'après ton menu, pour une personne, à partir d'aujourd'hui.</p>${Object.entries(courses()).map(([r, l]) => `<h3>${r}</h3><div>${l.map(([k, t]) => `<label class="ck"><input type="checkbox" id="co-${k}" data-co="${k}" ${c.includes(k) ? 'checked' : ''}>${esc(t)}</label>`).join('')}</div>`).join('')}<div class="row">${B('copier', 'Copier la liste', 'go')}${B('decocher', 'Tout décocher')}</div>`; },
  ajAlim() { const f = S.form; return titreM('Noter un aliment') + `<div class="seg">${[['liste', 'Dans la liste'], ['main', 'À la main']].map(([v, t]) => B('choix', t, '', 'mode|' + v, `aria-pressed="${f.mode === v}"`)).join('')}</div><div class="form">${f.mode === 'liste' ? `<label class="full">Aliment<select id="f-al" data-f="al">${Object.values(ALIM).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')).map(a => `<option value="${a.id}" ${f.al === a.id ? 'selected' : ''}>${esc(a.nom)}${a.piece ? ` (1 = ${a.piece} g)` : ''}</option>`).join('')}</select></label>${champ('qte', 'Quantité (g ou ml)', 'type="text" inputmode="decimal"')}` : `${champ('nom', 'Nom', 'type="text" maxlength="60"')}${champ('kcal', 'Calories (kcal)', 'type="text" inputmode="decimal"')}${champ('prot', 'Protéines (g)', 'type="text" inputmode="decimal"')}${champ('gluc', 'Glucides (g), facultatif', 'type="text" inputmode="decimal"')}${champ('lip', 'Lipides (g), facultatif', 'type="text" inputmode="decimal"')}`}</div><p id="err" role="alert"></p>${B('svAlim', 'Ajouter', 'go')}`; }
};
const dv = v => { const i = v.indexOf('|'); return [v.slice(0, i), v.slice(i + 1)]; };
const ACT_N = {
  jourRepas(v) { const n = iso(plus(dateDe(dj()), +v)); S.dj = n >= iso() ? null : n; render(); },
  eau(v) { const [d, q] = dv(v); svJour(d, x => x.eau = Math.max(0, (x.eau || 0) + +q)); render(); },
  mange(v) { const [d, i] = dv(v), m = menuDe(d)[i]; svJour(d, x => { const n = x.repas.findIndex(r => r.slot === +i); if (n >= 0) x.repas.splice(n, 1); else x.repas.push({id: uid(), slot: +i, nom: m.nom, ...Object.fromEntries([...'kpgl'].map(k => [k, Math.round(m[k])]))}); }); render(); },
  autreRepas(v) { const [d, i] = dv(v), me = menuDe(d), m = me[i], l = repasPossibles(m.m, alim()), pris = me.filter((y, k) => k !== +i).map(y => y.id); let n = l.findIndex(r => r.id === m.id); for (let k = 0; k < l.length; k++) { n = (n + 1) % l.length; if (!pris.includes(l[n].id)) break; }
    menu.choix = Object.fromEntries(Object.entries(menu.choix || {}).filter(([k]) => k >= iso(plus(new Date(), -7)))); (menu.choix[d] ||= {})[i] = l[n].id; svMenu(); render(); },
  oterAlim(v) { const [d, id] = dv(v), av = clone(jr(d).repas); svJour(d, x => x.repas = x.repas.filter(r => r.id !== id)); render(); toast('Aliment retiré.', () => { svJour(d, x => x.repas = av); render(); }); },
  ajAlim() { S.form = {mode: 'liste', al: 'poulet', qte: '100', nom: '', kcal: '', prot: '', gluc: '', lip: ''}; ouvrir({t: 'ajAlim'}); },
  async svAlim() { const f = S.form; let r; if (f.mode === 'liste') { const q = num(f.qte); if (!q || q > 5000) return err('Indique une quantité en grammes.'); r = {nom: `${ALIM[f.al].nom}, ${fr(q)} ${/^lait/.test(f.al) ? 'ml' : 'g'}`, ...apport(f.al, q)}; } else { if (!f.nom.trim()) return err('Donne un nom.'); if (!num(f.kcal) && !num(f.prot)) return err('Indique les calories ou les protéines.'); if (num(f.kcal) > 10000 || num(f.prot) > 1000) return err('Vérifie les valeurs.'); r = {nom: f.nom.trim(), k: num(f.kcal), p: num(f.prot), g: num(f.gluc), l: num(f.lip)}; }
    S.form = {}; fermer(); const p = svJour(dj(), x => x.repas.push({id: uid(), ...r})); render(); if (await p) toast('Ajouté.'); },
  ajuster(v) { P.ajust = (P.ajust || 0) + +v; P.ajustLe = iso(); sv.profil(); render(); toast('Calories et menus ajustés.'); },
  courses() { ouvrir({t: 'courses'}); }, nbj(v) { S.nbj = +v; modal(); }, decocher() { menu.coches = []; svMenu(); modal(); },
  async copier() { const c = menu.coches || [], t = Object.entries(courses()).map(([r, l]) => [r, ...l.filter(([k]) => !c.includes(k)).map(x => '- ' + x[1])]).filter(l => l.length > 1).map(l => l.join('\n')).join('\n\n'); try { await navigator.clipboard.writeText(t); toast('Liste copiée.'); } catch { toast('Copie impossible sur cet appareil.'); } }
};

// Aliments, valeurs moyennes pour 100 g : id | nom | kcal | protéines | glucides | lipides | étiquettes | rayon | poids d'une pièce | nom de la pièce
// étiquettes : v viande, c porc, f poisson, o œuf, l lait, n fruits à coque et arachide, g gluten, s soja. Riz, pâtes, semoule : poids cru.
const ALIM = Object.fromEntries(`poulet|Blanc de poulet|110|23|0|1.8|v|Viandes, poissons, œufs
dinde|Escalope de dinde|108|24|0|1.2|v|Viandes, poissons, œufs
boeuf|Bœuf haché 5 %|129|21|0|5|v|Viandes, poissons, œufs
steak|Rumsteck|120|22|0|3.5|v|Viandes, poissons, œufs
jambon|Jambon blanc découenné|110|20|1|3|vc|Viandes, poissons, œufs
porc|Filet mignon de porc|115|22|0|3|vc|Viandes, poissons, œufs
saumon|Saumon|200|20|0|13|f|Viandes, poissons, œufs
cabillaud|Cabillaud|78|18|0|0.7|f|Viandes, poissons, œufs
thon|Thon au naturel égoutté|112|26|0|0.8|f|Viandes, poissons, œufs
sardine|Sardines à l'huile égouttées|205|24|0|12|f|Viandes, poissons, œufs
oeuf|Œufs|140|12.6|0.7|9.8|o|Viandes, poissons, œufs|55|œuf
tofu|Tofu ferme|140|15|2|8|s|Frais végétal
tempeh|Tempeh|190|19|8|10|s|Frais végétal
skyr|Skyr nature|60|10.5|4|0.2|l|Produits laitiers
fblanc|Fromage blanc 3 %|75|7.5|4|3|l|Produits laitiers
yaourtsoja|Yaourt de soja nature|50|4|2|2.3|s|Frais végétal
lait|Lait demi-écrémé|46|3.3|4.8|1.6|l|Produits laitiers
laitsoja|Boisson au soja|40|3.5|2|2|s|Frais végétal
feta|Feta|270|15|1|23|l|Produits laitiers
mozza|Mozzarella|250|18|2|19|l|Produits laitiers
emmental|Emmental râpé|375|28|0.5|29|l|Produits laitiers
whey|Whey en poudre|385|78|7|6|l|Épicerie
protveg|Protéine de pois en poudre|385|78|4|6||Épicerie
avoine|Flocons d'avoine|370|13|60|7|g|Épicerie
crriz|Crème de riz en poudre|360|7|80|1||Épicerie
galriz|Galettes de riz|385|8|81|3||Épicerie
paincomp|Pain complet|245|9|44|2.5|g|Boulangerie
painsg|Pain sans gluten|250|4|46|5||Boulangerie
wrap|Tortillas de blé|305|8|50|7|g|Boulangerie
riz|Riz basmati|350|8|77|1||Épicerie
pates|Pâtes complètes|350|13|65|2.5|g|Épicerie
quinoa|Quinoa|365|14|60|6||Épicerie
semoule|Semoule|355|12|72|1.5|g|Épicerie
pdt|Pommes de terre|80|2|17|0.1||Fruits et légumes
patate|Patate douce|86|1.6|19|0.2||Fruits et légumes
lentilles|Lentilles cuites|115|9|17|0.5||Épicerie
pchiche|Pois chiches cuits|145|8.5|21|2.7||Épicerie
harouge|Haricots rouges cuits|120|8.5|17|0.6||Épicerie
brocoli|Brocoli|33|2.8|4|0.4||Fruits et légumes
hverts|Haricots verts|30|2|5|0.2||Fruits et légumes
epinards|Épinards|25|2.9|1.5|0.4||Fruits et légumes
courgette|Courgettes|18|1.3|2.5|0.3||Fruits et légumes
poivron|Poivrons|28|1|5|0.3||Fruits et légumes
tomate|Tomates|19|0.9|3|0.2||Fruits et légumes
salade|Salade verte|15|1.3|1.5|0.2||Fruits et légumes
carotte|Carottes|38|0.8|7.5|0.2||Fruits et légumes
champi|Champignons|24|2.7|2|0.4||Fruits et légumes
wok|Légumes pour wok|35|2|5|0.3||Fruits et légumes
banane|Banane|90|1.1|20|0.3||Fruits et légumes|120|banane
pomme|Pomme|54|0.3|12|0.2||Fruits et légumes|150|pomme
fruits|Fruits rouges|45|1|8|0.4||Fruits et légumes
orange|Orange|47|0.9|9|0.2||Fruits et légumes|160|orange
avocat|Avocat|170|2|2|17||Fruits et légumes
olive|Huile d'olive|900|0|0|100||Épicerie
colza|Huile de colza|900|0|0|100||Épicerie
amandes|Amandes|620|21|9|53|n|Épicerie
noix|Noix|690|15|7|67|n|Épicerie
bcaca|Beurre de cacahuète|610|25|15|50|n|Épicerie
chia|Graines de chia|440|20|4|31||Épicerie
coco|Lait de coco léger|75|0.8|2|7||Épicerie
miel|Miel|320|0.3|80|0||Épicerie
chocolat|Chocolat noir 70 %|570|8|35|42|l|Épicerie`.split('\n').map(l => {
  const [id, nom, k, p, g, l2, t, rayon, piece, npiece] = l.split('|');
  return [id, {id, nom, k: +k, p: +p, g: +g, l: +l2, t, rayon, piece: +piece || 0, npiece}];
}));
// Repas : id | moment (m matin, p plat, c collation) | nom | ingrédients « aliment:grammes », suivis de P (dose de protéines ajustée) ou G (dose d'énergie ajustée)
const REPAS = `m1|m|Porridge protéiné aux fruits rouges|avoine:60G lait:200 whey:25P fruits:100
m2|m|Skyr, flocons d'avoine et banane|skyr:250P avoine:50G banane:120 amandes:15
m3|m|Œufs brouillés et pain complet|oeuf:165P paincomp:80G tomate:100 orange:160
m4|m|Tartines jambon et fromage blanc|jambon:60P paincomp:80G fblanc:150 pomme:150
m5|m|Crème de riz, protéine de pois et banane|crriz:60G protveg:30P banane:120 chia:10
m6|m|Tofu brouillé et pain complet|tofu:150P paincomp:80G tomate:100 orange:160
m7|m|Porridge soja et beurre de cacahuète|avoine:60G laitsoja:200 protveg:25P bcaca:15 banane:120
m8|m|Œufs et pommes de terre sautées|oeuf:165P pdt:250G epinards:100 olive:5
m9|m|Galettes de riz, protéine de pois et pomme|galriz:50G protveg:30P avocat:50 pomme:150
p1|p|Poulet, riz et brocoli|poulet:150P riz:80G brocoli:200 olive:10
p2|p|Pâtes bolognaise|boeuf:125P pates:90G tomate:200 carotte:80 olive:5
p3|p|Saumon, pommes de terre et haricots verts|saumon:130P pdt:300G hverts:200
p4|p|Dinde, patate douce et courgettes|dinde:150P patate:300G courgette:200 colza:10
p5|p|Cabillaud, quinoa et épinards|cabillaud:180P quinoa:80G epinards:200 olive:12
p6|p|Wok de bœuf et riz|steak:150P riz:80G wok:250 colza:8
p7|p|Salade de pâtes au thon|thon:120P pates:80G tomate:150 salade:50 olive:12
p8|p|Fajitas de poulet|poulet:140P wrap:120G poivron:150 avocat:60 tomate:80
p9|p|Filet mignon, semoule et carottes|porc:150P semoule:80G carotte:200 olive:10
p10|p|Omelette aux champignons et pommes de terre|oeuf:220P pdt:300G champi:150 salade:50 olive:5
p11|p|Sardines, riz et salade de tomates|sardine:110P riz:80G tomate:200 salade:50
p12|p|Tofu sauté, riz et légumes|tofu:200P riz:70G wok:250 colza:5
p13|p|Curry de pois chiches au lait de coco|pchiche:200P riz:60G coco:100 epinards:150 protveg:15
p14|p|Dahl de lentilles et riz|lentilles:250P riz:60G carotte:100 olive:8 protveg:15
p15|p|Chili de haricots rouges|harouge:250P riz:60G poivron:150 tomate:200 olive:8 protveg:15
p16|p|Tempeh, quinoa et brocoli|tempeh:140P quinoa:70G brocoli:200 olive:5
p17|p|Salade de quinoa, lentilles et feta|lentilles:200P quinoa:60G feta:50 tomate:150 olive:5
p18|p|Pâtes, œufs et mozzarella|oeuf:110P pates:80G mozza:60 tomate:200 salade:50
p19|p|Bœuf, pommes de terre et haricots verts|boeuf:150P pdt:300G hverts:200 olive:8
p20|p|Escalope de dinde, pâtes et champignons|dinde:150P pates:80G champi:200 olive:10
c1|c|Skyr, fruits rouges et flocons d'avoine|skyr:200P fruits:100 avoine:30G
c2|c|Shake whey et banane|whey:25P lait:200 banane:120G
c3|c|Fromage blanc, pomme et noix|fblanc:200P pomme:150G noix:12
c4|c|Pain complet et œufs durs|oeuf:110P paincomp:50G tomate:100
c5|c|Shake de pois, banane et cacahuète|protveg:25P laitsoja:200 banane:120G bcaca:10
c6|c|Galettes de riz et dinde|dinde:80P galriz:30G pomme:150
c7|c|Yaourt de soja, protéine de pois et fruits|yaourtsoja:200 protveg:20P fruits:100 banane:100G
c8|c|Shake de pois, galettes de riz et orange|protveg:25P galriz:25G orange:160
c9|c|Pain complet et thon|thon:70P paincomp:60G tomate:100`.split('\n').map(l => {
  const [id, m, nom, ing] = l.split('|');
  const i = ing.split(' ').map(x => { const [a, q] = x.split(':'); return {a, q: parseFloat(q), r: /[PG]$/.exec(q)?.[0] || ''}; });
  return {id, m, nom, i, t: [...new Set(i.flatMap(x => [...ALIM[x.a].t]))]};
});
const REGIMES = {tout: ['Je mange de tout', ''], porc: ['Sans porc', 'c'], pesco: ['Poisson, pas de viande', 'vc'], vege: ['Végétarien', 'vcf'], vegan: ['Végétalien', 'vcfol']};
const EXCLUS = {l: 'Lait', g: 'Gluten', n: 'Fruits à coque, arachide', o: 'Œufs', f: 'Poisson', s: 'Soja'};
const PARTS = {3: [['m', .28, 'Petit-déjeuner'], ['p', .37, 'Déjeuner'], ['p', .35, 'Dîner']], 4: [['m', .24, 'Petit-déjeuner'], ['p', .31, 'Déjeuner'], ['c', .15, 'Collation'], ['p', .3, 'Dîner']], 5: [['m', .21, 'Petit-déjeuner'], ['c', .12, 'Collation du matin'], ['p', .28, 'Déjeuner'], ['c', .12, 'Collation'], ['p', .27, 'Dîner']]};
const somme = (l, f = x => x) => l.reduce((t, x) => { const y = f(x); for (const k of 'kpgl') t[k] += y[k] || 0; return t; }, {k: 0, p: 0, g: 0, l: 0});
const apport = (a, q) => ({k: ALIM[a].k * q / 100, p: ALIM[a].p * q / 100, g: ALIM[a].g * q / 100, l: ALIM[a].l * q / 100});
const repasPossibles = (m, al) => { const non = REGIMES[al.regime][1] + al.exclus.join(''); return REPAS.filter(r => r.m === m && !r.t.some(t => non.includes(t))); };
// Ajuste la source de protéines et le féculent pour approcher les calories et les protéines visées
function portions(r, k, p) {
  const d = doser(r, k, p, 1); return d.k > k * 1.06 ? doser(r, k, p, .5) : d; // petit budget : garnitures réduites
}
function doser(r, k, p, f0) {
  const S = f => somme(r.i.filter(x => x.r === f), x => apport(x.a, x.q * (f ? 1 : f0))), P = S('P'), G = S('G'), F = S('');
  const b = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), det = P.p * G.k - G.p * P.k;
  let x = b(((p - F.p) * G.k - G.p * (k - F.k)) / det, .4, 2.2), y = b((k - F.k - x * P.k) / G.k, .25, 3.4);
  x = b((p - F.p - y * G.p) / P.p, .4, 2.2); y = b((k - F.k - x * P.k) / G.k, .25, 3.4);
  const i = r.i.map(o => { const q = o.q * (o.r === 'P' ? x : o.r === 'G' ? y : f0), a = ALIM[o.a], u = a.piece ? a.piece * (a.id === 'oeuf' ? 1 : .5) : q < 40 ? 5 : 10; return {a: o.a, q: Math.max(u, Math.round(q / u) * u)}; });
  return {id: r.id, nom: r.nom, i, ...somme(i, o => apport(o.a, o.q))};
}

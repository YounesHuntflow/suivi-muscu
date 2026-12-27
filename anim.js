'use strict';
// Personnage animé. Une pose donne le bassin h, l'inclinaison du buste t (0 debout, 90 sur le ventre, -90 sur le dos),
// la main m et la cheville f ; coudes et genoux sont calculés. m2/f2 : bras et jambe du fond. mt : main repérée sur le buste [vers la tête, vers l'avant].
// Vue de face (v:'f') ou de dos (v:'b') : mesures depuis l'axe du corps, y : hauteur des épaules, mL/fL : côté gauche.
const D = {h: [120, 91], t: 0, f: [120, 174]}, SQ = {h: [92, 136], t: 38, f: [115, 174]}, DA = {h: [116, 91], t: 4, f: [115, 174]};
const AS = {h: [100, 134], t: -3, f: [140, 174]}, SIEGE = [['pad', 84, 146, 34, 6], ['pad', 82, 78, 6, 66], ['pad', 99, 152, 4, 26]], BANC = [['pad', 62, 131, 96, 7], ['pad', 74, 138, 4, 40], ['pad', 142, 138, 4, 40]];
const CO = {h: [140, 122], t: -90, f: [172, 174]}, PA = {h: [121, 139.6], t: 67, m: [172, 177], f: [44, 172], p: 75}, PB = {h: [127.6, 164], t: 86, m: [172, 177], f: [44, 172], p: 75}, PL = {h: [118.5, 156], t: 79, m: [196, 176], f: [36, 170], p: 75};
const QU = {h: [96, 128], t: 85, m: [148, 177], f: [58, 172], p: 60}, SO = {h: [124, 170], t: -90, f: [158, 174]}, PE = {h: [92, 104], t: 60, f: [108, 174]};
const SUS = {h: [120, 88], t: 0, m: [120, -20], f: [120, 170], p: 50}, BF = [['barre', 120, -20]], TB = {y: 35, m: [30, -20], f: [8, 165]}, FD = {y: 39, m: [22, 95], f: [11, 174]};
const x = (a, b) => ({...a, ...b});
const GA = {h: [112, 94], t: 6, f: [138, 174], f2: [90, 172], m: [134, 34], m2: [142, 36]}, GF = {y: 45, m: [10, 40], f: [20, 174]}, AP = {h: [106, 92], t: 0, f: [112, 172], f2: [104, 174], m: [130, 36], m2: [136, 38]};
// Roulade : corps groupé qui tourne de 45° en 45°
const ROULE = Array.from({length: 9}, (_, i) => { const t = 40 + i * 45, u = [Math.sin(t * Math.PI / 180), -Math.cos(t * Math.PI / 180)], v = [-u[1], u[0]], c = [56 + i * 17, 140], q = (a, b) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b]; return {h: q(-24, -12), t, f: q(-28, 24), m: q(-4, 26)}; });
const MVT = {
  jab: {a: GA, b: x(GA, {m2: [178, 36], h: [115, 94]}), vite: 1}, cross: {a: GA, b: x(GA, {m: [180, 36], h: [120, 95], t: 12}), vite: 1},
  undeux: {cyc: [GA, x(GA, {m2: [178, 36], h: [115, 94]}), GA, x(GA, {m: [180, 36], h: [120, 95], t: 12})], duree: 1700},
  corps: {a: GA, b: {h: [112, 112], t: 22, f: [144, 174], f2: [82, 172], m: [178, 86], m2: [150, 56]}, duree: 1700},
  uppercut: {a: GA, c: x(GA, {h: [110, 104], t: 14, m: [138, 80]}), b: x(GA, {h: [118, 92], t: 2, m: [148, 24]}), duree: 1700},
  crochet: {v: 'f', bas: 1, a: x(GF, {m: [10, 40], mL: [10, 40]}), c: x(GF, {m: [58, 46], mL: [10, 40]}), b: x(GF, {t: -5, m: [-20, 42], mL: [10, 40]}), duree: 1700, note: 'Vu de face'},
  rotative: {v: 'f', bas: 1, a: x(GF, {dx: -20, t: -8, m: [-18, 40], mL: [38, 40]}), c: x(GF, {y: 74, m: [10, 70], mL: [10, 70]}), b: x(GF, {dx: 20, t: 8, m: [38, 40], mL: [-18, 40]}), duree: 2200, note: 'Vu de face'},
  retrait: {cyc: [GA, x(GA, {h: [106, 95], t: -12, m: [116, 36], m2: [122, 38]}), x(GA, {m: [180, 36], h: [120, 95], t: 12})], duree: 1900},
  deplacement: {cyc: [GA, {h: [122, 94], t: 6, f: [164, 170], f2: [90, 172], m: [144, 34], m2: [152, 36]}, {h: [138, 94], t: 6, f: [164, 174], f2: [116, 172], m: [160, 34], m2: [168, 36]}, {h: [128, 94], t: 6, f: [164, 174], f2: [90, 168], m: [150, 34], m2: [158, 36]}], duree: 1700},
  garde: {a: GA, c: {h: [112, 82], t: 6, f: [114, 160], f2: [114, 160], m: [134, 24], m2: [142, 26], p: 30, p2: 30}, b: {...GA, f: [90, 172], f2: [138, 174]}, vite: 1},
  avance: {a: {h: [106, 112], t: 0, f: [76, 172], f2: [140, 174], m: [96, 106], m2: [152, 66]}, b: {h: [118, 112], t: 0, f: [154, 174], f2: [84, 172], m: [172, 60], m2: [112, 106]}, duree: 2000},
  teep: {a: AP, c: x(AP, {t: -4, f: [138, 108]}), b: x(AP, {t: -16, f: [186, 90], p: -70, m: [118, 40], m2: [124, 42]}), duree: 2000}, genou: {a: x(AP, {f: [82, 170], m: [140, 24], m2: [144, 26]}), b: x(AP, {t: -8, f: [130, 122], p: 50, m: [130, 62], m2: [134, 64]}), duree: 1500},
  low: {a: x(AP, {f: [82, 170]}), c: x(AP, {t: -6, f: [130, 146]}), b: x(AP, {t: -14, f: [178, 130], p: 0, m: [112, 74]}), duree: 1700}, middle: {a: x(AP, {f: [82, 170]}), c: x(AP, {t: -12, f: [142, 120]}), b: x(AP, {t: -28, f: [180, 62], p: -20, m: [92, 76], m2: [112, 44]}), duree: 1900}, haut: {a: x(AP, {f: [82, 170]}), c: x(AP, {t: -14, f: [142, 104]}), b: x(AP, {t: -38, f: [166, 36], p: -40, m: [84, 82], m2: [98, 50]}), duree: 2600},
  lateralK: {v: 'f', a: {y: 41, m: [10, 40], f: [12, 172], fL: [6, 174]}, c: {y: 43, t: -12, m: [12, 44], f: [44, 124], fL: [6, 174]}, b: {y: 45, t: -34, m: [16, 56], f: [92, 92], fL: [6, 174]}, duree: 2200, note: 'Vu de face'},
  coude: {a: GA, b: x(GA, {h: [120, 95], t: 12, m: [120, 30]}), duree: 1500}, jambeH: {a: x(AP, {f: [96, 172], m: [98, 88], m2: [102, 88]}), c: x(AP, {f: [178, 128], m: [98, 88], m2: [102, 88], p: -40}), b: x(AP, {t: -4, f: [148, 22], p: -80, m: [98, 88], m2: [102, 88]}), duree: 2200},
  mabu: {v: 'f', a: {y: 74, m: [24, 116], f: [44, 174]}, tenir: 1, note: 'Vu de face'}, mabuP: {v: 'f', bas: 1, a: {y: 74, m: [24, 116], mL: [4, 76], f: [44, 174]}, b: {y: 74, m: [4, 76], mL: [24, 116], f: [44, 174]}, duree: 1500, note: 'Vu de face, les poings partent vers toi'},
  arc: {a: {h: [112, 118], t: 0, f: [152, 174], f2: [54, 172], m: [168, 72], m2: [104, 112]}, tenir: 1}, grue: {a: x(AP, {f: [132, 126], p: 50}), tenir: 1}, chaine: {a: x(D, {m: [170, 48], m2: [142, 56]}), b: x(D, {m: [142, 56], m2: [170, 48]}), vite: 1},
  canard: {a: {h: [96, 142], t: 14, f: [132, 172], f2: [88, 172], m: [134, 84]}, b: {h: [100, 142], t: 14, f: [92, 172], f2: [136, 172], m: [138, 84]}, duree: 1800},
  clinch: {duo: 1, a: {h: [84, 98], t: 22, f: [100, 174], f2: [58, 172], m: [142, 50], m2: [138, 66]}, b: {h: [94, 98], t: 22, f: [112, 174], f2: [70, 172], m: [152, 50], m2: [148, 66]}, duree: 2400}, mains: {duo: 1, a: {h: [78, 92], t: 0, f: [94, 174], f2: [64, 172], m: [122, 56], m2: [118, 70]}, b: {h: [84, 92], t: 4, f: [94, 174], f2: [64, 172], m: [132, 64], m2: [126, 54]}, duree: 2400},
  shrimp: {a: {h: [128, 168], t: -88, f: [158, 174], f2: [196, 170], m: [96, 142], m2: [98, 140]}, c: {h: [118, 152], t: -100, f: [158, 174], f2: [196, 170], m: [100, 130], m2: [102, 128]}, b: {h: [100, 168], t: -50, f: [172, 174], f2: [170, 172], m: [108, 128], m2: [110, 126]}, duree: 2400},
  releve: {seq: [{h: [104, 166], t: -20, f: [146, 174], f2: [170, 168], m: [72, 172], m2: [116, 106]}, {h: [106, 146], t: -50, f: [140, 174], f2: [170, 140], m: [66, 172], m2: [100, 98]}, {h: [102, 132], t: 20, f: [140, 174], f2: [74, 172], m: [102, 134], m2: [146, 84]}, {...GA}], duree: 3600},
  triangle: {a: {h: [112, 170], t: -90, f: [122, 88], m: [110, 175], p: -90}, b: {h: [104, 148], t: -116, f: [92, 66], m: [108, 175], p: -90}, duree: 2200}, roulade: {seq: ROULE, duree: 2600},
  sprawl: {a: GA, c: {h: [94, 140], t: 76, f: [106, 174], f2: [90, 174], m: [144, 177], m2: [148, 177]}, b: {h: [118, 158], t: 62, f: [40, 172], f2: [46, 170], m: [170, 177], m2: [174, 177], p: 75, p2: 75}, duree: 1900},
  penetration: {a: {h: [92, 116], t: 24, f: [116, 174], f2: [70, 172], m: [140, 74], m2: [144, 76]}, b: {h: [124, 134], t: 12, f: [164, 174], f2: [86, 170], m: [186, 104], m2: [188, 106], p2: 60}, duree: 2000},
  couche: {a: x(CO, {m: [90, 66]}), b: x(CO, {m: [98, 110]}), deco: BANC},
  incline: {a: {h: [130, 132], t: -55, f: [168, 174], m: [100, 46]}, b: {h: [130, 132], t: -55, f: [168, 174], m: [108, 92]}, deco: [['trait', 134, 144, 78, 104], ['pad', 118, 143, 34, 6], ['pad', 124, 148, 4, 30]]},
  decline: {a: {h: [140, 112], t: -105, f: [178, 146], m: [92, 69]}, b: {h: [140, 112], t: -105, f: [178, 146], m: [102, 114]}, deco: [['trait', 148, 121, 72, 142], ['pad', 118, 136, 4, 42], ['pad', 176, 154, 12, 6]]},
  poussee: {a: x(AS, {m: [114, 94]}), b: x(AS, {m: [153, 86]}), deco: SIEGE, anc: [176, 20]},
  ecarte: {v: 'f', bas: 1, a: x(FD, {m: [70, 46]}), b: x(FD, {m: [5, 42]}), anc: [118, 10], note: 'Vu de face'},
  ecarteCouche: {v: 'f', bas: 1, a: x(FD, {m: [70, 46]}), b: x(FD, {m: [6, 40]}), dessus: 1, note: 'Vu de dessus, allongé sur le banc'},
  inverse: {v: 'b', bas: 1, a: x(FD, {m: [8, 42]}), b: x(FD, {m: [70, 44]}), dessus: 1, note: 'Vu de dos, buste penché ou appuyé'},
  pullover: {a: x(CO, {m: [90, 66]}), c: x(CO, {m: [50, 80]}), b: x(CO, {m: [34, 108]}), deco: BANC},
  pompes: {a: PA, b: PB}, pompesG: {a: {h: [113.6, 149], t: 53, m: [160, 177], f: [44, 152], p: 200}, b: {h: [121, 166], t: 80, m: [160, 177], f: [44, 152], p: 200}},
  pompesH: {a: {h: [106, 115], t: 47.6, m: [156, 130], f: [44, 172], p: 65}, b: {h: [120, 136], t: 64.6, m: [156, 130], f: [44, 172], p: 65}, deco: [['pad', 144, 134, 50, 8], ['pad', 150, 142, 5, 36], ['pad', 184, 142, 5, 36]]},
  pompesP: {a: {h: [128, 125.5], t: 87, m: [176, 177], f: [44, 128], p: 80}, b: {h: [125.5, 146], t: 103, m: [176, 177], f: [44, 128], p: 80}, deco: [['pad', 22, 142, 36, 6], ['pad', 26, 148, 4, 30], ['pad', 50, 148, 4, 30]]},
  scapula: {a: PA, b: x(PA, {h: [122, 145], t: 69, u: 3})},
  dips: {a: {h: [118, 95], t: 7, m: [126, 100], f: [92, 162], p: 60}, b: {h: [112, 128], t: 25, m: [126, 100], f: [76, 172], p: 60}, deco: [['pad', 104, 102, 56, 5], ['pad', 154, 107, 4, 71]]},
  dipsBanc: {a: {h: [100, 128], t: -4, m: [86, 132], f: [168, 174]}, b: {h: [106, 158], t: -8, m: [86, 132], f: [168, 174]}, deco: [['pad', 48, 134, 42, 7], ['pad', 52, 141, 4, 37], ['pad', 82, 141, 4, 37]]},
  traction: {v: 'b', a: TB, b: {y: 3, m: [30, -20], f: [8, 134]}, deco: [['pad', 60, -23, 120, 5]], note: 'Vu de dos'},
  tractionS: {v: 'b', a: x(TB, {m: [18, -20]}), b: {y: 3, m: [18, -20], f: [8, 134]}, deco: [['pad', 60, -23, 120, 5]], note: 'Vu de dos'},
  negative: {v: 'b', a: {y: 3, m: [30, -20], f: [8, 134]}, b: TB, deco: [['pad', 60, -23, 120, 5]], lent: 1, note: 'Vu de dos, descente lente'},
  suspendu: {v: 'b', a: TB, tenir: 1, deco: [['pad', 60, -23, 120, 5]], note: 'Vu de dos'}, menton: {v: 'b', a: {y: 3, m: [18, -20], f: [8, 134]}, tenir: 1, deco: [['pad', 60, -23, 120, 5]], note: 'Vu de dos'},
  australienne: {a: {h: [114, 152.6], t: -76.6, m: [76, 90], f: [196, 172], p: -80}, b: {h: [123.6, 129.6], t: -59.6, m: [76, 90], f: [196, 172], p: -80}, deco: [['barre', 76, 90], ['trait', 76, 90, 76, 178, 2]]},
  curlAnneaux: {a: {h: [114, 152.6], t: -76.6, m: [76, 90], f: [196, 172], p: -80}, b: {h: [130, 121], t: -54, m: [80, 82], f: [196, 172], p: -80}, deco: [['barre', 78, 86], ['trait', 78, 86, 78, -30, 2]]},
  tirageV: {a: x(AS, {t: -8, m: [104, 27]}), b: x(AS, {t: -12, m: [108, 70]}), deco: [['pad', 84, 146, 34, 6], ['pad', 99, 152, 4, 26], ['pad', 122, 118, 16, 7]], anc: [108, -34]},
  tirageH: {a: {h: [96, 150], t: 12, m: [160, 110], f: [168, 152], p: -70}, b: {h: [96, 150], t: -5, m: [110, 126], f: [168, 152], p: -70}, deco: [['pad', 78, 160, 60, 6], ['pad', 176, 130, 5, 40]], anc: [222, 118]},
  tirageBT: {a: {h: [110, 92], t: 15, f: [114, 174], m: [174, 28]}, c: {h: [110, 92], t: 13, f: [114, 174], m: [175, 66]}, b: {h: [110, 92], t: 12, f: [114, 174], m: [136, 96]}, anc: [196, -30]},
  rowing: {a: x(PE, {m: [137, 134]}), b: x(PE, {m: [118, 104]})},
  pendlay: {a: {h: [86, 108], t: 76, f: [110, 174], m: [137, 152]}, b: {h: [86, 108], t: 76, f: [110, 174], m: [116, 112]}},
  rowing1: {a: {h: [86, 112], t: 78, f: [104, 174], f2: [48, 142], m: [137, 157], m2: [146, 148]}, b: {h: [86, 112], t: 74, f: [104, 174], f2: [48, 142], m: [110, 118], m2: [146, 148]}, deco: [['pad', 40, 152, 124, 6], ['pad', 52, 158, 4, 20], ['pad', 150, 158, 4, 20]]},
  rowingInc: {a: {h: [86, 124], t: 50, f: [64, 174], m: [130, 146]}, b: {h: [86, 124], t: 50, f: [64, 174], m: [106, 116]}, deco: [['trait', 88, 142, 142, 96], ['pad', 112, 122, 4, 56]]},
  rowingM: {a: x(AS, {t: 6, m: [160, 92]}), b: x(AS, {t: 2, m: [114, 106]}), deco: [['pad', 84, 146, 34, 6], ['pad', 99, 152, 4, 26], ['pad', 122, 88, 6, 34]], anc: [196, 30]},
  shrug: {a: x(D, {m: [122, 95]}), b: x(D, {m: [122, 88], u: 8})},
  facepull: {a: x(D, {m: [174, 34]}), b: x(D, {t: -4, m: [134, 20]}), e: -1, anc: [230, 28]},
  menton2: {a: x(D, {m: [126, 95]}), b: x(D, {m: [130, 48]}), e: -1},
  yausol: {a: {h: [110, 170], t: 88, m: [217, 174], f: [28, 172], p: 170}, b: {h: [110, 170], t: 84, m: [215, 146], f: [28, 172], p: 170}},
  nageur: {a: {h: [110, 170], t: 84, m: [214, 150], f: [28, 172], p: 170}, c: {h: [110, 170], t: 84, m: [166, 112], f: [28, 172], p: 170}, b: {h: [110, 170], t: 84, m: [108, 148], f: [28, 172], p: 170}},
  militaire: {a: x(D, {m: [132, 31]}), b: x(D, {m: [122, -17]})}, pressAssis: {a: x(AS, {m: [112, 72]}), b: x(AS, {m: [102, 26]}), deco: SIEGE, anc: [176, 40]},
  pushpress: {a: {h: [110, 104], t: 6, f: [118, 174], m: [128, 44]}, b: x(D, {m: [122, -17]})},
  laterale: {v: 'f', a: FD, c: x(FD, {m: [60, 77]}), b: x(FD, {m: [73, 40]}), anc: [24, 176], note: 'Vu de face'}, frontale: {a: x(D, {m: [126, 95]}), c: x(D, {m: [164, 75]}), b: x(D, {m: [176, 40]})},
  pike: {a: {h: [112, 92], t: 146, f: [86, 172], m: [168, 177], p: 60}, b: {h: [112, 104], t: 150, f: [86, 172], m: [168, 177], p: 60}},
  pikeP: {a: {h: [112, 70], t: 165, f: [60, 126], m: [136, 177], p: 70}, b: {h: [114, 90], t: 165, f: [60, 126], m: [136, 177], p: 70}, deco: [['pad', 36, 140, 40, 6], ['pad', 40, 146, 4, 32], ['pad', 68, 146, 4, 32]]},
  hspu: {a: {h: [132, 70], t: 180, f: [138, -11], m: [132, 177], p: -80}, b: {h: [132, 92], t: 180, f: [138, 10], m: [132, 177], p: -80}, deco: [['pad', 152, -30, 5, 208]]}, equilibre: {a: {h: [132, 70], t: 180, f: [138, -11], m: [132, 177], p: -80}, tenir: 1, deco: [['pad', 152, -30, 5, 208]]},
  ours: {a: {h: [90, 128], t: 82, m: [156, 177], m2: [130, 177], f: [58, 172], f2: [84, 172], p: 45}, b: {h: [96, 128], t: 82, m: [136, 177], m2: [162, 177], f: [84, 172], f2: [58, 172], p: 45}},
  curl: {a: x(D, {m: [127, 95]}), c: x(D, {m: [147, 74]}), b: x(D, {m: [134, 42]}), anc: [170, 172]},
  curlInc: {a: {h: [120, 134], t: -35, f: [158, 174], m: [94, 147]}, c: {h: [120, 134], t: -35, f: [158, 174], m: [117, 122]}, b: {h: [120, 134], t: -35, f: [158, 174], m: [103, 93]}, deco: [['pad', 104, 146, 34, 6], ['trait', 108, 142, 76, 92], ['pad', 118, 152, 4, 26]]},
  curlAppui: {a: {h: [80, 134], t: 35, f: [122, 174], m: [148, 134]}, c: {h: [80, 134], t: 35, f: [122, 174], m: [154, 106]}, b: {h: [80, 134], t: 35, f: [122, 174], m: [128, 86]}, deco: [['pad', 62, 146, 34, 6], ['pad', 77, 152, 4, 26], ['trait', 116, 114, 142, 138]]},
  front: {a: x(CO, {m: [88, 66]}), c: x(CO, {m: [66, 76]}), b: x(CO, {m: [62, 100]}), deco: BANC},
  nuque: {a: x(AS, {m: [102, 26]}), c: x(AS, {m: [78, 36]}), b: x(AS, {m: [74, 68]}), deco: [['pad', 84, 146, 34, 6], ['pad', 99, 152, 4, 26]], anc: [20, 150]},
  kickback: {a: {h: [90, 102], t: 65, f: [106, 174], m: [112, 114]}, c: {h: [90, 102], t: 65, f: [106, 174], m: [92, 106]}, b: {h: [90, 102], t: 65, f: [106, 174], m: [82, 90]}},
  pushdown: {a: {h: [114, 91], t: 8, f: [116, 174], m: [145, 58]}, c: {h: [114, 91], t: 8, f: [116, 174], m: [142, 84]}, b: {h: [114, 91], t: 8, f: [116, 174], m: [126, 96]}, anc: [152, -34]},
  tricepsSol: {a: x(PL, {m: [192, 176]}), b: {h: [114.6, 142.3], t: 69.3, m: [192, 176], f: [36, 170], p: 75}},
  poignets: {a: {h: [90, 134], t: 20, f: [134, 174], m: [145, 126]}, b: {h: [90, 134], t: 20, f: [134, 174], m: [145, 113]}, deco: [['pad', 72, 146, 34, 6], ['pad', 87, 152, 4, 26]]},
  porter: {a: {h: [120, 92], t: 0, m: [122, 96], m2: [120, 96], f: [140, 172], f2: [98, 170]}, b: {h: [120, 92], t: 0, m: [122, 96], m2: [120, 96], f: [98, 170], f2: [140, 172]}},
  squatB: {a: x(DA, {mt: [-2, 8]}), b: x(SQ, {mt: [-2, 8]}), ch: 'd'}, squatF: {a: x(DA, {mt: [9, 5]}), b: {h: [90, 138], t: 24, f: [115, 174], mt: [9, 5]}}, goblet: {a: x(DA, {mt: [-10, 16]}), b: {h: [90, 138], t: 26, f: [115, 174], mt: [-10, 16]}},
  squat: {a: x(DA, {m: [124, 95]}), b: x(SQ, {m: [178, 88]})}, squatSaut: {a: x(SQ, {m: [98, 142]}), b: {h: [116, 66], t: 0, f: [116, 148], m: [122, -8], p: 60}},
  smith: {a: {h: [106, 92], t: 0, f: [124, 174], mt: [-2, 8]}, b: {h: [98, 134], t: 2, f: [124, 174], mt: [-2, 8]}, ch: 'd', deco: [['pad', 74, -30, 3, 208]]}, hack: {a: {h: [112, 94], t: -18, f: [140, 170], mt: [0, 12]}, b: {h: [98, 134], t: -18, f: [140, 170], mt: [0, 12]}, deco: [['trait', 106, 152, 60, 10], ['pad', 124, 176, 44, 4]]},
  presse: {a: {h: [84, 140], t: -50, f: [146, 88], m: [82, 152], p: -62}, b: {h: [84, 140], t: -50, f: [122, 110], m: [82, 152], p: -62}, deco: [['trait', 86, 154, 34, 106], ['pad', 74, 154, 30, 6]], ch: 'plateau'},
  legext: {a: {h: [90, 120], t: -10, f: [134, 160], m: [87, 122]}, c: {h: [90, 120], t: -10, f: [163, 148], m: [87, 122]}, b: {h: [90, 120], t: -10, f: [172, 118], m: [87, 122]}, deco: [['pad', 74, 131, 52, 6], ['trait', 78, 132, 66, 66], ['pad', 98, 137, 4, 41]], ch: 'f'},
  legcurlA: {a: {h: [90, 120], t: -10, f: [171, 124], m: [87, 122]}, c: {h: [90, 120], t: -10, f: [160, 150], m: [87, 122]}, b: {h: [90, 120], t: -10, f: [122, 158], m: [87, 122]}, deco: [['pad', 74, 131, 52, 6], ['trait', 78, 132, 66, 66], ['pad', 98, 137, 4, 41]], ch: 'f'},
  legcurlC: {a: {h: [110, 122], t: 90, f: [28, 124], m: [172, 150], p: 170}, c: {h: [110, 122], t: 90, f: [40, 95], m: [172, 150], p: 220}, b: {h: [110, 122], t: 90, f: [66, 82], m: [172, 150], p: 260}, deco: [['pad', 62, 131, 122, 7], ['pad', 74, 138, 4, 40], ['pad', 170, 138, 4, 40]], ch: 'f'},
  fente: {a: {h: [112, 92], t: 0, f: [124, 174], f2: [106, 174], m: [114, 96]}, b: {h: [112, 128], t: 0, f: [152, 174], f2: [70, 168], m: [114, 132], p2: 60}}, fenteAr: {a: {h: [130, 92], t: 0, f: [134, 174], f2: [128, 174], m: [132, 96]}, b: {h: [108, 128], t: 6, f: [134, 174], f2: [64, 168], m: [116, 130], p2: 60}},
  fenteSaut: {a: {h: [112, 128], t: 0, f: [152, 174], f2: [70, 168], m: [90, 110], m2: [140, 104], p2: 60}, c: {h: [112, 74], t: 0, f: [118, 154], f2: [106, 154], m: [130, 66], m2: [130, 66], p: 50, p2: 50}, b: {h: [112, 128], t: 0, f: [70, 168], f2: [152, 174], m: [140, 104], m2: [90, 110], p: 60}},
  bulgare: {a: {h: [112, 96], t: 4, f: [130, 174], f2: [58, 134], m: [118, 101], p2: 120}, b: {h: [104, 130], t: 12, f: [130, 174], f2: [58, 134], m: [118, 136], p2: 120}, deco: [['pad', 28, 142, 46, 7], ['pad', 34, 149, 4, 29], ['pad', 64, 149, 4, 29]]},
  stepup: {a: {h: [114, 100], t: 12, f: [146, 132], f2: [108, 174], m: [126, 104]}, b: {h: [146, 50], t: 0, f: [146, 132], f2: [150, 130], m: [148, 55]}, deco: [['pad', 128, 138, 60, 40]]},
  thruster: {a: {h: [90, 138], t: 24, f: [115, 174], m: [120, 84]}, c: x(DA, {m: [128, 30]}), b: x(DA, {m: [122, -17]})},
  pistol: {a: x(D, {m: [160, 78], f2: [142, 170]}), b: {h: [96, 138], t: 40, f: [120, 174], f2: [178, 134], m: [184, 92]}}, sissy: {a: {h: [116, 90], t: 0, f: [116, 172], m: [166, 60]}, b: {h: [112, 124], t: -34, f: [108, 164], m: [134, 86], p: 40}, deco: [['pad', 168, 40, 4, 138]]},
  sumo: {v: 'f', a: {y: 45, m: [8, 98], f: [34, 174]}, b: {y: 80, m: [8, 130], f: [40, 174]}, note: 'Vu de face', un: 1}, cosaque: {v: 'f', a: {y: 45, m: [6, 66], f: [44, 174], e: 1}, b: {y: 82, dx: 30, t: 8, m: [36, 100], mL: [0, 100], f: [44, 174], fL: [48, 174]}, note: 'Vu de face'},
  chaise: {a: {h: [92, 132], t: 0, f: [134, 174], m: [122, 124]}, tenir: 1, deco: [['pad', 72, -20, 5, 198]]},
  terre: {a: {h: [88, 122], t: 52, f: [112, 174], m: [127, 146]}, b: {h: [112, 91], t: 0, f: [112, 174], m: [120, 96]}}, roumain: {a: {h: [112, 91], t: 0, f: [112, 174], m: [120, 96]}, b: {h: [84, 100], t: 72, f: [112, 174], m: [130, 139]}}, morning: {a: x(DA, {mt: [-2, 8]}), b: {h: [86, 100], t: 72, f: [112, 174], mt: [-2, 8]}, ch: 'd'},
  uneJambe: {a: {h: [114, 91], t: 0, f: [114, 174], f2: [106, 172], m: [120, 95]}, b: {h: [108, 92], t: 80, f: [114, 174], f2: [26, 84], m: [158, 140], p2: 140}}, swing: {a: {h: [86, 106], t: 62, f: [108, 174], m: [96, 126]}, c: {h: [98, 98], t: 30, f: [109, 174], m: [138, 106]}, b: {h: [110, 91], t: -2, f: [110, 174], m: [164, 48]}},
  thrust: {a: {h: [112, 166], t: -51.5, f: [160, 174], m: [112, 150]}, b: {h: [124, 134], t: -88, f: [160, 174], m: [120, 122]}, deco: [['pad', 34, 142, 48, 9], ['pad', 40, 151, 5, 27], ['pad', 70, 151, 5, 27]], ch: 'h'},
  pont: {a: {h: [122, 170], t: -90, f: [152, 174], m: [126, 175]}, b: {h: [118, 146], t: -117, f: [152, 174], m: [122, 175]}}, pontLoin: {a: {h: [122, 170], t: -90, f: [186, 174], m: [126, 175], p: -40}, b: {h: [120, 148], t: -115, f: [186, 174], m: [122, 175], p: -40}},
  pont1: {a: {h: [122, 170], t: -90, f: [152, 174], f2: [198, 146], m: [126, 175], p2: -60}, b: {h: [118, 146], t: -117, f: [152, 174], f2: [194, 112], m: [122, 175], p2: -60}}, glisse: {a: {h: [118, 146], t: -117, f: [150, 174], m: [122, 175]}, b: {h: [120, 156], t: -106, f: [200, 172], m: [122, 175], p: -40}},
  nordic: {a: {h: [80, 132], t: 0, f: [40, 168], mt: [-10, 14], p: 170}, b: {h: [116, 153], t: 60, f: [40, 168], mt: [-10, 14], p: 170}, deco: [['pad', 34, 158, 14, 5]], lent: 1},
  kickF: {a: {h: [120, 91], t: 15, f: [128, 172], f2: [122, 174], m: [174, 66]}, b: {h: [120, 91], t: 22, f: [58, 146], f2: [122, 174], m: [174, 66], p: 40}, deco: [['pad', 178, 40, 5, 138]], ch: 'f', anc: [178, 172]},
  pull: {a: {h: [94, 104], t: 60, f: [116, 174], m: [100, 130]}, b: {h: [118, 91], t: 0, f: [116, 174], m: [124, 95]}, anc: [20, 160]},
  donkey: {a: x(QU, {m2: [146, 177], f2: [60, 172]}), b: x(QU, {m2: [146, 177], f: [64, 92], f2: [60, 172], p: -90})}, birddog: {a: x(QU, {m2: [146, 177], f2: [60, 172]}), b: x(QU, {m2: [203, 112], f: [14, 120], f2: [60, 172], p: 90}), lent: 1},
  add: {v: 'f', a: x(FD, {f: [46, 164], fL: [10, 174]}), b: x(FD, {f: [-2, 170], fL: [12, 174]}), ch: 'f', anc: [105, 174], note: 'Vu de face'},
  adducMachine: {v: 'f', a: {y: 76, m: [30, 126], f: [36, 172]}, b: {y: 76, m: [30, 126], f: [8, 174]}, L: [15, 40], deco: [['pad', 94, 135, 52, 7], ['pad', 117, 142, 6, 36]], note: 'Vu de face, assis'}, abducMachine: {v: 'f', a: {y: 76, m: [30, 126], f: [8, 174]}, b: {y: 76, m: [30, 126], f: [36, 172]}, L: [15, 40], deco: [['pad', 94, 135, 52, 7], ['pad', 117, 142, 6, 36]], note: 'Vu de face, assis'},
  clotJambe: {a: {h: [112, 162], t: -80, f: [194, 168], f2: [194, 166], m: [36, 168], m2: [86, 168]}, b: {h: [112, 162], t: -80, f: [184, 122], f2: [194, 168], m: [36, 168], m2: [86, 168]}, note: 'Allongé sur le côté'},
  mollet: {a: {h: [118, 86], t: 0, f: [118, 168], m: [122, 91], p: -14}, b: {h: [120, 72], t: 0, f: [120, 154], m: [124, 77], p: 42}, deco: [['pad', 122, 170, 42, 8]]}, mollet1: {a: {h: [118, 86], t: 0, f: [118, 168], f2: [92, 144], m: [168, 60], p: -14, p2: 60}, b: {h: [120, 72], t: 0, f: [120, 154], f2: [94, 130], m: [168, 50], p: 42, p2: 60}, deco: [['pad', 122, 170, 42, 8], ['pad', 170, -30, 5, 200]]},
  molletAssis: {a: {h: [86, 132], t: 0, f: [128, 168], m: [118, 118], p: -10}, b: {h: [86, 132], t: 0, f: [128, 156], m: [118, 114], p: 40}, deco: [['pad', 68, 144, 34, 6], ['pad', 83, 150, 4, 28], ['pad', 134, 170, 32, 8]]}, molletPresse: {a: {h: [84, 140], t: -50, f: [140, 90], m: [82, 152], p: -80}, b: {h: [84, 140], t: -50, f: [140, 90], m: [82, 152], p: -30}, deco: [['trait', 86, 154, 34, 106], ['pad', 74, 154, 30, 6]], ch: 'plateau'},
  corde: {a: x(D, {m: [142, 86], p: 10}), b: {h: [120, 78], t: 0, f: [120, 160], m: [142, 74], p: 50}, vite: 1, ch: 'corde'},
  planche: {a: PL, tenir: 1}, laterale2: {a: x(PL, {m2: [170, 90], f2: [38, 164]}), tenir: 1, note: 'De profil, épaules l\'une au-dessus de l\'autre'}, copenhague: {a: {h: [118.5, 140], t: 85, m: [196, 176], m2: [172, 82], f: [36, 132], f2: [44, 160], p: 75}, tenir: 1, deco: [['pad', 16, 142, 44, 6], ['pad', 22, 148, 4, 30], ['pad', 52, 148, 4, 30]]},
  crunch: {a: x(SO, {mt: [17, 4]}), b: x(SO, {t: -62, mt: [17, 4]})}, situp: {a: x(SO, {mt: [-8, 12]}), b: x(SO, {t: -8, mt: [-8, 12]})}, velo2: {a: x(SO, {t: -66, mt: [17, 4], f: [202, 152], f2: [148, 118]}), b: x(SO, {t: -66, mt: [17, 4], f: [148, 118], f2: [202, 152]})},
  crunchP: {a: {h: [100, 134], t: 10, f: [64, 172], mt: [16, 10], p: 170}, b: {h: [98, 136], t: 78, f: [64, 172], mt: [16, 10], p: 170}, anc: [150, -34]}, crunchM: {a: x(AS, {t: -10, mt: [8, 12]}), b: x(AS, {t: 40, mt: [8, 12]}), deco: SIEGE.slice(0, 1).concat(SIEGE.slice(2))},
  jambes: {a: {h: [110, 170], t: -90, f: [193, 166], m: [108, 175]}, c: {h: [110, 170], t: -90, f: [170, 112], m: [108, 175]}, b: {h: [110, 170], t: -90, f: [118, 88], m: [108, 175]}}, essuie: {v: 'b', a: {y: 60, m: [70, 66], f: [66, 170], fL: [-48, 170]}, b: {y: 60, m: [70, 66], f: [-48, 170], fL: [66, 170]}, dessus: 1, note: 'Vu de dessus, allongé sur le dos', av: 1},
  genouxS: {a: SUS, b: x(SUS, {h: [116, 86], t: 5, f: [142, 126]}), deco: BF}, jambesS: {a: SUS, c: x(SUS, {f: [176, 146]}), b: x(SUS, {h: [114, 86], t: 7, f: [197, 82], p: -30}), deco: BF}, piedsB: {a: SUS, c: x(SUS, {h: [112, 84], t: 8, f: [192, 66], p: -40}), b: x(SUS, {h: [146, 74], t: -28, f: [130, -8], p: -120}), deco: BF},
  roulette: {a: {h: [92, 130], t: 62, f: [58, 172], m: [142, 170], p: 170}, b: {h: [112, 142], t: 84, f: [58, 172], m: [212, 170], p: 170}, ch: 'roue'}, hollow: {a: {h: [110, 170], t: -78, f: [190, 150], m: [6, 144]}, tenir: 1},
  deadbug: {a: {h: [110, 170], t: -90, f: [154, 128], f2: [154, 128], m: [58, 113], m2: [58, 113]}, b: {h: [110, 170], t: -90, f: [190, 158], f2: [154, 128], m: [58, 113], m2: [5, 156]}, lent: 1}, climbers: {a: x(PA, {f: [44, 172], f2: [108, 162]}), b: x(PA, {f: [108, 162], f2: [44, 172]}), vite: 1},
  vup: {a: {h: [110, 170], t: -90, f: [193, 168], m: [2, 168]}, c: {h: [110, 170], t: -66, f: [180, 126], m: [46, 100]}, b: {h: [110, 168], t: -38, f: [150, 95], m: [128, 104]}}, lsit: {a: {h: [112, 124], t: -3, f: [195, 118], m: [114, 128], p: -10}, tenir: 1, deco: [['pad', 100, 132, 30, 5], ['pad', 113, 137, 4, 41]]},
  burpee: {a: x(D, {m: [126, 95]}), c: {h: [92, 140], t: 78, f: [104, 174], m: [142, 177], p: 20}, b: PA, vite: 1}, dragon: {a: {h: [92, 76], t: -164, f: [114, -4], m: [58, 128], p: -90}, c: {h: [115, 90], t: -134, f: [175, 31], m: [58, 128], p: -60}, b: {h: [128, 114], t: -103.5, f: [209, 94], m: [58, 128], p: -40}, deco: BANC, lent: 1},
  twist: {a: {h: [106, 166], t: -32, f: [170, 162], m: [118, 158]}, c: {h: [106, 166], t: -32, f: [170, 162], m: [128, 128]}, b: {h: [106, 166], t: -32, f: [170, 162], m: [72, 164]}}, rotation: {v: 'f', a: x(FD, {m: [38, 60], mL: [-34, 60], f: [18, 174]}), b: x(FD, {m: [-34, 60], mL: [38, 60], f: [18, 174]}), anc1: [222, 60], note: 'Vu de face'},
  pallof: {a: x(D, {m: [138, 54]}), b: x(D, {m: [176, 52]})}, flexion: {v: 'f', a: x(FD, {t: 16, m: [36, 104], mL: [16, 94]}), b: x(FD, {t: -8, m: [16, 92], mL: [20, 98]}), seul: 1, note: 'Vu de face'},
  hyper: {a: {h: [110, 106], t: 138, f: [62, 172], mt: [-10, 12]}, b: {h: [110, 106], t: 38, f: [62, 172], mt: [-10, 12]}, deco: [['trait', 112, 118, 82, 156], ['pad', 98, 136, 4, 42]]}, superman: {a: {h: [110, 170], t: 88, m: [217, 174], f: [28, 172], p: 170}, b: {h: [110, 170], t: 78, m: [214, 140], f: [30, 152], p: 170}},
  inversee: {a: {h: [112.3, 140], t: -67.7, f: [190, 172], m: [58, 176], p: -60}, tenir: 1},
  rameur: {a: {h: [112, 142], t: 22, f: [162, 150], m: [178, 116], p: -50}, b: {h: [82, 142], t: -20, f: [162, 150], m: [84, 114], p: -50}, deco: [['pad', 50, 156, 150, 5], ['pad', 188, 100, 26, 56]], anc: [200, 116]},
  velo: {cyc: [[118, 130], [134, 146], [118, 162], [102, 146]].map((f, i, l) => ({h: [96, 90], t: 32, m: [160, 96], f, f2: l[(i + 2) % 4]})), deco: [['pad', 82, 98, 26, 6], ['trait', 96, 100, 118, 146, 4], ['trait', 118, 146, 160, 98, 4], ['roue', 118, 146, 12]], vite: 1},
  elliptique: {cyc: [[136, 158], [118, 170], [98, 164], [116, 150]].map((f, i, l) => ({h: [114, 84], t: 6, m: [[150, 60], [144, 64], [138, 68], [144, 64]][i], m2: [[138, 68], [144, 64], [150, 60], [144, 64]][i], f, f2: l[(i + 2) % 4]})), deco: [['trait', 160, 20, 152, 176, 4]], vite: 1},
  course: {cyc: [{f: [152, 166], f2: [84, 136]}, {f: [118, 172], f2: [104, 132]}, {f: [84, 136], f2: [152, 166]}, {f: [104, 132], f2: [118, 172]}].map((p, i) => ({h: [118, i % 2 ? 90 : 87], t: 10, m: [[112, 66], [130, 74], [156, 58], [130, 74]][i], m2: [[156, 58], [130, 74], [112, 66], [130, 74]][i], ...p})), vite: 1},
  marche: {cyc: [{f: [144, 172], f2: [94, 168]}, {f: [118, 174], f2: [112, 164]}, {f: [94, 168], f2: [144, 172]}, {f: [112, 164], f2: [118, 174]}].map((p, i) => ({h: [118, 92], t: 3, m: [[104, 92], [124, 96], [146, 88], [124, 96]][i], m2: [[146, 88], [124, 96], [104, 92], [124, 96]][i], ...p}))},
  genoux: {a: {h: [118, 90], t: 0, f: [152, 130], f2: [118, 174], m: [112, 74], m2: [146, 50]}, b: {h: [118, 90], t: 0, f: [118, 174], f2: [152, 130], m: [146, 50], m2: [112, 74]}, vite: 1}, escalier: {a: {h: [114, 86], t: 8, f: [140, 142], f2: [110, 168], m: [156, 68]}, b: {h: [114, 86], t: 8, f: [110, 168], f2: [140, 142], m: [156, 68]}, deco: [['pad', 92, 174, 34, 5], ['pad', 126, 148, 34, 5], ['trait', 160, 60, 172, 178, 4]]},
  jacks: {v: 'f', a: FD, c: x(FD, {y: 36, m: [73, 48], f: [26, 174]}), b: {y: 34, m: [30, -20], f: [40, 172]}, vite: 1, note: 'Vu de face'}, boxe: {a: {h: [114, 94], t: 8, f: [140, 174], f2: [92, 172], m: [180, 40], m2: [142, 40]}, b: {h: [114, 94], t: 8, f: [140, 174], f2: [92, 172], m: [138, 42], m2: [180, 40]}, vite: 1}
};
// Exercice -> mouvement. « ~ » : variante proche, signalée à l'écran. « + » : lest à la taille.
const MV = Object.fromEntries(`developpe-couche-barre couche|developpe-couche-halteres couche|developpe-incline-barre incline|developpe-incline-halteres incline|developpe-decline-barre decline|developpe-couche-smith-machine couche|chest-press-machine poussee|pec-deck ecarte|ecarte-couche-halteres ecarteCouche|ecarte-incline-halteres ecarteCouche|ecarte-a-la-poulie-vis-a-vis ecarte|ecarte-poulie-basse ~ecarte|pull-over-haltere pullover|pompes pompes|pompes-sur-les-genoux pompesG|pompes-mains-surelevees pompesH|pompes-pieds-sureleves pompesP|pompes-larges pompes|pompes-archer ~pompes|pompes-claquees ~pompes|pompes-lestees +pompes|pompes-aux-anneaux pompes|pompes-avec-elastique pompes|dips-buste-penche dips
tractions-pronation traction|tractions-supination tractionS|tractions-prise-neutre tractionS|tractions-negatives negative|tractions-assistees-elastique traction|tractions-lestees +traction|muscle-up ~traction|suspension-active suspendu|tractions-australiennes australienne|rowing-aux-anneaux australienne|tirage-vertical-poitrine tirageV|tirage-vertical-prise-serree tirageV|tirage-horizontal-poulie tirageH|tirage-bras-tendus-poulie tirageBT|rowing-barre rowing|rowing-pendlay pendlay|rowing-haltere-un-bras rowing1|rowing-halteres-sur-banc-incline rowingInc|rowing-t-bar rowing|rowing-machine rowingM|rowing-elastique tirageH|tirage-vertical-elastique tirageV|rowing-serviette-a-la-porte ~australienne|nageur-au-sol nageur
shrugs-halteres shrug|shrugs-barre shrug|face-pull facepull|rowing-menton menton2|elevation-y-au-sol yausol|pompes-scapulaires scapula|face-pull-elastique facepull
developpe-militaire-barre militaire|developpe-epaules-halteres pressAssis|developpe-arnold pressAssis|developpe-epaules-machine pressAssis|push-press pushpress|elevations-laterales-halteres laterale|elevations-laterales-poulie laterale|elevations-laterales-machine laterale|elevations-frontales frontale|oiseau-halteres inverse|pec-deck-inverse inverse|elevations-laterales-elastique laterale|developpe-kettlebell-un-bras militaire|pompes-piquees pike|pompes-piquees-pieds-sureleves pikeP|pompes-en-equilibre-au-mur hspu|equilibre-contre-le-mur equilibre|marche-de-l-ours ours
curl-barre curl|curl-barre-ez curl|curl-halteres-alterne curl|curl-marteau curl|curl-incline-halteres curlInc|curl-concentre curlAppui|curl-pupitre curlAppui|curl-a-la-poulie curl|curl-elastique curl|curl-aux-anneaux curlAnneaux|chin-up-prise-serree tractionS|tenue-menton-a-la-barre menton|curl-serviette-avec-la-jambe ~curl
developpe-couche-prise-serree couche|barre-au-front front|extension-nuque-haltere nuque|kickback-haltere kickback|extension-triceps-corde pushdown|extension-triceps-barre-poulie pushdown|extension-nuque-poulie nuque|dips-machine ~dips|extension-triceps-elastique pushdown|dips dips|dips-lestes +dips|dips-sur-banc dipsBanc|pompes-diamant pompes|extension-triceps-au-sol tricepsSol
curl-poignets poignets|extension-poignets poignets|curl-inverse-barre curl|marche-du-fermier porter|suspension-a-la-barre suspendu|pompes-sur-les-doigts pompes
squat-barre squatB|front-squat squatF|goblet-squat goblet|hack-squat hack|presse-a-cuisses presse|squat-smith-machine smith|leg-extension legext|fentes-marchees-halteres fente|squat-bulgare-halteres bulgare|step-up-halteres stepup|thruster thruster|squat-poids-du-corps squat|squat-tempo squat|squat-saute squatSaut|fentes-avant fente|fentes-arriere fenteAr|fentes-sautees fenteSaut|squat-bulgare bulgare|squat-cosaque cosaque|pistol-squat pistol|sissy-squat sissy|chaise-au-mur chaise|montees-sur-chaise stepup
souleve-de-terre terre|souleve-de-terre-roumain roumain|souleve-de-terre-roumain-halteres roumain|leg-curl-allonge legcurlC|leg-curl-assis legcurlA|good-morning morning|swing-kettlebell swing|leg-curl-glisse-au-sol glisse|nordic-curl nordic|pont-talons-eloignes pontLoin|souleve-une-jambe-sans-charge uneJambe
hip-thrust-barre thrust|hip-thrust-machine thrust|souleve-de-terre-sumo ~terre|kickback-a-la-poulie kickF|abduction-machine abducMachine|pull-through-poulie pull|abduction-elastique ~abducMachine|pont-fessier pont|pont-fessier-une-jambe pont1|hip-thrust-poids-du-corps thrust|donkey-kick donkey|abduction-allongee clotJambe
adduction-machine adducMachine|adduction-a-la-poulie add|squat-sumo-haltere sumo|squat-sumo sumo|planche-copenhague copenhague|adduction-allongee ~clotJambe
mollets-debout-machine mollet|mollets-assis-machine molletAssis|mollets-a-la-presse molletPresse|mollets-debout-halteres mollet|mollets-sur-marche mollet|mollets-une-jambe mollet1|corde-a-sauter corde
planche planche|crunch crunch|crunch-a-la-poulie crunchP|crunch-machine crunchM|releve-de-jambes-au-sol jambes|releve-de-genoux-suspendu genouxS|releve-de-jambes-suspendu jambesS|pieds-a-la-barre piedsB|roulette-abdominale roulette|hollow-body hollow|dead-bug deadbug|mountain-climbers climbers|v-ups vup|sit-ups situp|l-sit lsit|burpees burpee|dragon-flag dragon
planche-laterale laterale2|russian-twist twist|crunch-velo velo2|rotation-a-la-poulie rotation|pallof-press pallof|flexion-laterale-haltere flexion|essuie-glaces-au-sol essuie|marche-valise porter
extension-au-banc hyper|superman superman|bird-dog birddog|planche-inversee inversee
rameur rameur|velo velo|tapis-de-course course|elliptique elliptique|escaliers-machine escalier|course-a-pied course|marche-rapide marche|jumping-jacks jacks|montees-de-genoux genoux|shadow-boxing boxe`.split(/[|\n]/).map(l => l.split(' ')).concat(Object.entries(ART_MV)));

// ---------- Dessin ----------
const RAD = Math.PI / 180, pt = (a, d, l) => [a[0] + d[0] * l, a[1] + d[1] * l], unit = (a, b) => { const X = b[0] - a[0], Y = b[1] - a[1], l = Math.hypot(X, Y) || 1; return [X / l, Y / l, l]; };
let etirement = 0; // plus grand dépassement vu, utile aux tests
function articule(a, b, l1, l2, s) { // position du coude ou du genou, et de l'extrémité atteignable
  let [X, Y, l] = unit(a, b); const max = l1 + l2 - .3; if (l > max) { etirement = Math.max(etirement, l - max); l = max; b = pt(a, [X, Y], l); } l = Math.max(l, 6);
  const u = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)); return [[a[0] + X * u + Y * h * s, a[1] + Y * u - X * h * s], b];
}
const seg = (a, b, w, c) => `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const ell = (c, d, rx, ry, col) => `<ellipse rx="${rx}" ry="${ry}" fill="${col}" transform="translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${(Math.atan2(d[1], d[0]) / RAD).toFixed(1)})"/>`;
// Muscle posé sur un segment a->b : u position le long, n décalage vers l'avant du corps
const pose = (a, b, u, n, rx, ry, c, s = 1) => { const [X, Y] = unit(a, b), p = [a[0] + (b[0] - a[0]) * u + Y * n * s, a[1] + (b[1] - a[1]) * u - X * n * s]; return ell(p, [X, Y], rx, ry, c); };
function deco(l) { return (l || []).map(([t, a, b, c, d, e]) => t === 'pad' ? `<rect x="${a}" y="${b}" width="${c}" height="${d}" rx="2" fill="var(--obj)"/>` : t === 'trait' ? seg([a, b], [c, d], e || 7, 'var(--obj)') : t === 'roue' ? `<circle cx="${a}" cy="${b}" r="${c}" fill="none" stroke="var(--obj)" stroke-width="4"/>` : `<circle cx="${a}" cy="${b}" r="8" fill="var(--obj)"/>${b < 0 ? seg([a, b], [a, -60], 4, 'var(--obj)') : ''}`).join(''); }
function charge(mat, p, dir = [1, 0]) {
  const c = `cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}"`;
  if (mat === 'b') return `<circle ${c} r="19" fill="var(--ink)" opacity=".82"/><circle ${c} r="13" fill="none" stroke="var(--pan)" stroke-width="1.5"/><circle ${c} r="4" fill="var(--pan)"/>`;
  if (mat === 'h') return `<circle ${c} r="8.5" fill="var(--ink)"/><circle ${c} r="3" fill="var(--pan)"/>`;
  if (mat === 'k') return `<circle ${c} r="4" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="${p[0]}" cy="${p[1] + 12}" r="9" fill="var(--ink)"/>`;
  return 'mpe'.includes(mat) ? `<circle ${c} r="4.5" fill="var(--ink)"/>` : '';
}
const lien = (mat, a, b) => a && b ? seg(a, b, {p: 1.8, e: 4, m: 5}[mat] || 0, mat === 'm' ? 'var(--obj)' : 'var(--ink)') : '';
function dessin(e, mv, q, lest) {
  const M = muscles([{ex: e.id}]), C = k => M[k] ? `var(--on${M[k] > 1 ? 1 : 2})` : '', mus = (k, f) => C(k) ? f(C(k)) : '', n = 'var(--corps)', loin = 'var(--loin)', mat = e.mat;
  let s = deco(mv.deco) + (mat === 's' ? seg([198, -60], [198, 4], 3, 'var(--obj)') + '<rect x="184" y="2" width="28" height="130" rx="12" fill="var(--obj)"/>' : ''), dev = '';
  if (!mv.v) { // de profil
    const h = q.h, t = q.t * RAD, up = [Math.sin(t), -Math.cos(t)], av = [-up[1], up[0]], ep = pt(pt(h, up, 52), [0, -1], q.u || 0), tete = pt(pt(h, up, 71), av, 2);
    const main = q.mt ? pt(pt(ep, up, q.mt[0]), av, q.mt[1]) : q.m || pt(ep, [0, 1], 57), E = mv.e || 1;
    const jambe = (f, p, c, pres) => { const [g, a] = articule(h, f, 42, 42, 1), o = pt(a, [Math.cos((p || 0) * RAD), Math.sin((p || 0) * RAD)], 13); return [seg(h, g, 17, c) + seg(g, a, 11.5, c) + seg(a, o, 7, c) + (pres ? mus('quadriceps', k => pose(h, g, .5, 2.8, 18, 6, k)) + mus('ischios', k => pose(h, g, .55, -3.2, 17, 5.4, k)) + mus('adducteurs', k => pose(h, g, .4, 0, 15, 5, k)) + mus('mollets', k => pose(g, a, .34, -1.6, 13, 4.8, k)) : ''), a, o]; };
    const bras = (m, c, pres) => { const [k, a] = articule(ep, m, 29, 28, -E); return [seg(ep, k, 11, c) + seg(k, a, 8.5, c) + (pres ? mus('biceps', z => pose(ep, k, .58, 1.7 * E, 11, 4.4, z)) + mus('triceps', z => pose(ep, k, .56, -1.7 * E, 12, 4.4, z)) + mus('avantbras', z => pose(k, a, .4, 0, 10, 3.8, z)) : ''), a]; };
    const [b2, a2] = bras(q.m2 || main, loin), [j2] = jambe(q.f2 || [q.f[0] + 5, q.f[1] - 2], q.f2 ? q.p2 || 0 : q.p, loin), [j1, ch, bout] = jambe(q.f, q.p, n, 1), [b1, a1] = bras(main, n, 1);
    const pc = {d: pt(pt(ep, av, -7), up, 2), h: pt(h, av, 12), f: ch}[mv.ch] || a1;
    if (mat !== 'c' && mv.anc) s += lien(mat, mv.anc, pc);
    if (mv.ch === 'plateau') { const d = unit(h, q.f); s += seg(pt(bout, [-d[1], d[0]], 22), pt(bout, [d[1], -d[0]], 22), 7, 'var(--ink)'); }
    const buste = seg(h, pt(ep, up, -6), 23, n) + ell(pt(h, av, -2), up, 12, 12, n) + seg(ep, pt(ep, up, 9), 9, n) + ell(tete, up, 12.5, 10, n);
    const L = (k, u, a, rx, ry) => mus(k, c => ell(pt(pt(h, up, u), av, a), up, rx, ry, c));
    const sur = L('obliques', 21, 1, 14, 6) + L('abdos', 20, 6.8, 17, 5) + L('pecs', 40, 5.6, 11, 6.8) + L('lombaires', 14, -6.6, 11, 5) + L('dos', 32, -5.4, 16, 6.6) + L('trapezes', 49, -4.4, 10, 5) + L('fessiers', -1, -5.6, 11, 8.6);
    const objet = mv.ch === 'plateau' ? '' : mv.ch === 'roue' ? `<circle cx="${a1[0]}" cy="${a1[1] - 2}" r="10" fill="var(--ink)"/>` : mv.ch === 'corde' ? `<ellipse cx="${h[0]}" cy="${h[1] - 6}" rx="44" ry="${94 - (q.f[1] < 168 ? 0 : 6)}" fill="none" stroke="var(--ink)" stroke-width="2"/>` : charge(mat === 'm' && mv.ch === 'd' ? 'b' : mat === 'm' && mv.ch === 'h' ? 'b' : mat, pc);
    if (q.m2 && mat === 'h' && !(mv.deco && q.f2)) dev += charge('h', a2);
    s += (mv.ch === 'd' ? objet : '') + b2 + dev + j2 + j1 + buste + sur + (mv.ch !== 'd' && mv.ch ? objet : '') + (lest ? charge('h', pt(h, av, -14)) : '') + (mv.ch ? '' : objet) + b1 + mus('epaules', c => ell(ep, up, 8, 7, c));
  } else { // de face ou de dos
    const dos = mv.v === 'b' && !mv.av, X = 120 + (q.dx || 0), t = (q.t || 0) * RAD, H = [X, q.y + 52], ce = [X + 52 * Math.sin(t), H[1] - 52 * Math.cos(t)], cote = [1, -1].map(k => {
      const ep = [ce[0] + 18 * k, ce[1] + 18 * k * Math.sin(t)], ha = [X + 9 * k, H[1]], mm = k < 0 && q.mL || q.m, ff = k < 0 && q.fL || q.f, but = [120 + mm[0] * k, mm[1]], sg = -k * (mm[1] < ep[1] + 12 ? -1 : 1), [c, a] = mv.bas ? [1, -1].map(z => articule(ep, but, 29, 28, z)).sort((u, v) => v[0][1] - u[0][1])[0] : articule(ep, but, 29, 28, sg), [g, ch] = articule(ha, [120 + ff[0] * k, ff[1]], ...(mv.L || [42, 42]), k);
      return {ep, c, a, g, ch, ha, k}; });
    if (mv.dessus && !mv.av && mv.v === 'f') s += '<rect x="98" y="8" width="44" height="100" rx="5" fill="var(--obj)"/>';
    const seul = mv.seul || mv.anc1;
    cote.forEach(o => { if ('pem'.includes(mat) && mv.anc && !(mv.ch === 'f' && o.k < 0)) s += lien(mat, [120 + mv.anc[0] * o.k, mv.anc[1]], mv.ch === 'f' ? o.ch : o.a); }); if (mv.anc1) s += lien(mat, mv.anc1, cote[0].a);
    const T = (k, u, d, rx, ry, an = 90) => mus(k, c => [1, -1].map(z => { const p = [H[0] + (ce[0] - H[0]) * u + d * z, H[1] + (ce[1] - H[1]) * u]; return `<ellipse rx="${rx}" ry="${ry}" fill="${c}" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${an * z})"/>`; }).join(''));
    s += cote.map(o => seg(o.ha, o.g, 16, n) + seg(o.g, o.ch, 11, n) + seg(o.ch, [o.ch[0] + 5 * o.k, o.ch[1] + 4], 7, n) + (dos ? mus('ischios', c => pose(o.ha, o.g, .58, 0, 13, 5.2, c)) + mus('mollets', c => pose(o.g, o.ch, .32, 0, 11, 4.4, c)) : mus('quadriceps', c => pose(o.ha, o.g, .5, 1.6 * o.k, 16, 5, c)) + mus('adducteurs', c => pose(o.ha, o.g, .34, -4 * o.k, 12, 3.4, c)) + mus('mollets', c => pose(o.g, o.ch, .32, 0, 10, 3.6, c)))).join('');
    s += `<path d="M${H[0] - 14} ${H[1] + 5}L${ce[0] - 18} ${ce[1] + 1 - 18 * Math.sin(t)}L${ce[0] + 18} ${ce[1] + 1 + 18 * Math.sin(t)}L${H[0] + 14} ${H[1] + 5}Z" fill="${n}" stroke="${n}" stroke-width="9" stroke-linejoin="round"/>` + seg(ce, [ce[0] + 8 * Math.sin(t), ce[1] - 10], 9, n) + `<ellipse cx="${ce[0] + 22 * Math.sin(t)}" cy="${ce[1] - 21}" rx="9.5" ry="12" fill="${n}"/>`;
    s += dos ? T('trapezes', .93, 6, 10, 5, 25) + T('dos', .6, 10, 15, 7, 72) + T('lombaires', .2, 5, 9, 4) + T('fessiers', -.08, 7.5, 7.5, 7.5) : T('pecs', .78, 8.5, 8.5, 7, 0) + T('abdos', .36, 4, 15, 3.8) + T('obliques', .34, 12, 12, 3.6) + T('fessiers', -.06, 14, 8, 4) + T('trapezes', 1.02, 9, 7, 2.6, 14);
    s += cote.map(o => seg(o.ep, o.c, 11, n) + seg(o.c, o.a, 8.5, n) + mus(dos ? 'triceps' : 'biceps', c => pose(o.ep, o.c, .56, 0, 10, 4, c)) + (dos ? mus('biceps', c => pose(o.ep, o.c, .56, 3 * o.k, 9, 2.6, c)) : mus('triceps', c => pose(o.ep, o.c, .56, 3 * o.k, 9, 2.6, c))) + mus('avantbras', c => pose(o.c, o.a, .4, 0, 10, 3.8, c)) + mus('epaules', c => ell(o.ep, [1, 0], 8, 7.5, c)) + (mv.un || (seul && o.k < 0) || mv.ch === 'f' ? '' : charge(mat, o.a))).join('');
    if (mv.un) s += charge(mat, [120, cote[0].a[1] + 8]); if (lest) s += charge('h', [H[0], H[1] + 6]);
  }
  if (mv.duo) s = `<g opacity=".45" transform="translate(236 0) scale(-1 1)">${s}</g>` + s;
  return (mv.dessus ? '' : '<path d="M-60 180H300" stroke="var(--line)" stroke-width="3" stroke-linecap="round"/>') + s;
}
const melangeP = (a, b, k) => { const r = {}; for (const c of new Set([...Object.keys(a), ...Object.keys(b)])) { const A_ = a[c] ?? (c === 'f2' ? a.f : c === 'm2' ? a.m : c === 'u' || c === 'p' || c === 'p2' || c === 'dx' || c === 't' ? 0 : b[c]), B_ = b[c] ?? (c === 'f2' ? b.f : c === 'm2' ? b.m : c === 'u' || c === 'p' || c === 'p2' || c === 'dx' || c === 't' ? 0 : a[c]); r[c] = Array.isArray(A_) ? A_.map((v, i) => v + (B_[i] - v) * k) : A_ + (B_ - A_) * k; } return r; };
const lisse = k => k * k * (3 - 2 * k);
function poseA(mv, ph) { // ph de 0 à 1 : un aller-retour complet
  if (mv.seq) { const n = mv.seq.length - 1, k = Math.min(.9999, ph * 1.2) * n, i = Math.floor(k); return melangeP(mv.seq[i], mv.seq[i + 1], k - i); } // sens unique, courte pause à la fin
  if (mv.cyc) { const n = mv.cyc.length, k = ph * n, i = Math.floor(k) % n; return melangeP(mv.cyc[i], mv.cyc[(i + 1) % n], k - Math.floor(k)); }
  if (mv.tenir) { const d = Math.sin(ph * 2 * Math.PI) * .8, q = mv.a; return q.h ? {...q, t: q.t + d * .6} : {...q, y: q.y + d}; }
  const temps = Math.min(1, Math.max(0, (ph < .5 ? ph * 2 : 2 - ph * 2) * 1.2 - .1)), k = lisse(temps); // courte pause à chaque bout
  return !mv.c ? melangeP(mv.a, mv.b, k) : k < .5 ? melangeP(mv.a, mv.c, k * 2) : melangeP(mv.c, mv.b, k * 2 - 1);
}
const mvtDe = e => { const m = MV[e.id]; return m ? {mv: MVT[m.replace(/[~+]/, '')], proche: m[0] === '~', lest: m[0] === '+'} : null; };
let animId = 0, animPh = 0, animPause = false, animVu = '';
const calme = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch { return false; } };
// Cadre serré sur le personnage, stable pendant tout le mouvement
function cadre(mv, sac) {
  const X = [], Y = [], pts = p => { X.push(p[0]); Y.push(p[1]); };
  for (let i = 0; i < 20; i++) { const q = poseA(mv, i / 20); if (!mv.v) { const t = q.t * RAD, S_ = l => [q.h[0] + Math.sin(t) * l, q.h[1] - Math.cos(t) * l]; [q.h, S_(52), S_(84), q.f, q.m, q.f2, q.m2].filter(Boolean).forEach(pts); } else { for (const k of ['m', 'f', 'mL', 'fL']) if (q[k]) [1, -1].forEach(z => pts([120 + q[k][0] * z, q[k][1]])); pts([120, q.y - 34]); } }
  if (mv.duo) X.push(...X.map(v => 236 - v)); if (sac) pts([212, 0]);
  (mv.deco || []).forEach(d => { if (d[0] === 'pad' && d[4] < 100) { pts([d[1], d[2]]); pts([d[1] + d[3], d[2]]); } });
  const x0 = Math.min(...X) - 24, x1 = Math.max(...X) + 24, y0 = Math.max(-36, Math.min(150, Math.min(...Y)) - 22), l = Math.max(x1 - x0, 130, (186 - y0) * .9), m = (x0 + x1) / 2;
  return [m - l / 2, y0, l, 190 - y0].map(v => Math.round(v)).join(' ');
}
function vAnim(e) {
  const r = mvtDe(e); if (!r) return '';
  if (animVu !== e.id) { animVu = e.id; animPh = calme() ? .5 : 0; animPause = calme(); }
  const t = [r.proche && 'Variante proche : suis la consigne ci-dessous', r.mv.note, r.mv.tenir && 'Position à tenir'].filter(Boolean).join('. ');
  return `<div class="anim bod"><svg id="anim" viewBox="${cadre(r.mv, e.mat === 's')}" role="img" aria-label="Animation du mouvement : ${esc(e.nom)}">${dessin(e, r.mv, poseA(r.mv, animPh), r.lest)}</svg></div>${t ? `<small class="mut">${t}.</small>` : ''}<div class="legende"><button type="button" class="ic" data-a="animPause" aria-label="${animPause ? 'Lancer' : 'Mettre en pause'} l'animation">${animPause ? '▶' : '❚❚'}</button><span><i style="background:var(--acc)"></i>Muscle principal</span>${e.sec.length ? '<span><i style="background:color-mix(in srgb,var(--acc) 45%,var(--corps))"></i>Muscles qui aident</span>' : ''}</div>`;
}
function animer() {
  cancelAnimationFrame(animId); let av = 0; const e = S.modal?.t === 'fiche' && ex(S.modal.id), r = e && mvtDe(e); if (!r) return;
  const duree = r.mv.duree || (r.mv.vite ? 1100 : r.mv.lent ? 5000 : r.mv.tenir ? 3500 : 3000);
  const pas = t => { const s = document.getElementById('anim'); if (!s || S.modal?.id !== e.id || !$('#dlg').open) return; if (!animPause) { if (av) animPh = (animPh + Math.min(100, t - av) / duree) % 1; s.innerHTML = dessin(e, r.mv, poseA(r.mv, animPh), r.lest); } av = t; animId = requestAnimationFrame(pas); };
  animId = requestAnimationFrame(pas);
}

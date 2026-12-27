'use strict';
// Arts martiaux. nom | muscle | matériel (s sac, w partenaire, sinon comme data.js) | type (r round en secondes, sinon p/i/s) | niveau | secondaires | arts | animation | consigne
const ARTS = {boxe: 'Boxe anglaise', thai: 'Boxe thaï', kungfu: 'Kung-fu', jjb: 'Jiu-jitsu', lutte: 'Judo et lutte', karate: 'Karaté et taekwondo'};
Object.assign(MATERIEL, {s: 'Sac de frappe', w: 'Avec partenaire'});
const COMBAT = `Jab en garde|epaules|c|r|1|triceps abdos|boxe thai|jab|Le poing part droit du menton et revient par le même chemin. L'autre main reste collée à la joue.
Direct du bras arrière|epaules|c|r|1|triceps obliques fessiers|boxe thai|cross|Pivote le pied arrière et la hanche, puis l'épaule. Reviens tout de suite en garde.
Enchaînement jab-direct|epaules|c|r|1|triceps obliques|boxe thai karate|undeux|Souffle à chaque coup. Cherche la fluidité avant la vitesse.
Crochets en shadow|obliques|c|r|2|epaules pecs|boxe thai|crochet|Coude à hauteur d'épaule, le corps tourne d'un bloc. Le bras ne part pas seul.
Uppercuts en shadow|epaules|c|r|2|biceps quadriceps obliques|boxe thai|uppercut|Plie les genoux, puis pousse dans les jambes. Le poing monte sans descendre loin de la garde.
Coups au corps|obliques|c|r|2|quadriceps epaules|boxe thai|corps|Descends avec les jambes, dos droit, sans baisser la tête en avant.
Esquives rotatives|quadriceps|c|r|2|obliques fessiers|boxe thai|rotative|Passe sous une corde imaginaire en dessinant un U avec la tête, regard devant.
Esquive arrière et contre|abdos|c|r|2|epaules triceps|boxe|retrait|Recule le buste de quelques centimètres, puis renvoie le direct aussitôt.
Déplacements en garde|mollets|c|r|1|quadriceps|boxe thai karate|deplacement|Le pied le plus proche de la direction part en premier. Ne croise jamais les pieds.
Shadow boxing complet|epaules|c|r|1|abdos mollets|boxe thai|undeux|Mélange coups, esquives et déplacements comme face à un vrai adversaire.
Rounds au sac|epaules|s|r|1|triceps obliques|boxe thai|undeux|Poignets droits, mains bandées et gants. Bouge autour du sac, ne le pousse pas.
Puissance au sac|obliques|s|r|2|epaules triceps fessiers|boxe thai|cross|Coups isolés à fond, avec replacement complet entre chaque.
Rafales au sac|epaules|s|s|2|triceps abdos|boxe thai|undeux|Un maximum de directs relâchés, mains hautes.
Pompes sur les poings|pecs|c|p|2|triceps epaules avantbras|boxe karate kungfu|pompes|Appui sur les deux premières phalanges, poignets bien droits, sur un tapis.
Pattes d'ours à deux|epaules|w|r|1|triceps obliques|boxe thai|undeux|L'un annonce, l'autre frappe. Force légère, changez de rôle à chaque round.
Toucher d'épaules à deux|mollets|w|r|1|epaules abdos|boxe thai lutte|deplacement|En garde, touche l'épaule de l'autre sans te faire toucher. Paumes ouvertes.
Teep|abdos|c|r|1|quadriceps fessiers|thai|teep|Monte le genou haut, puis pousse la hanche et la plante du pied vers l'avant.
Low kick|obliques|c|r|2|fessiers quadriceps adducteurs|thai|low|Pivote sur le pied d'appui, tourne la hanche, frappe avec le tibia.
Middle kick|obliques|c|r|2|fessiers quadriceps adducteurs|thai|middle|La hanche passe avant la jambe. Garde la main opposée haute.
Middle kick au sac|obliques|s|r|2|fessiers quadriceps adducteurs|thai|middle|Frappe avec le bas du tibia, jamais avec le pied. Commence doucement.
Genou direct|abdos|c|r|1|fessiers quadriceps|thai|genou|Tire les mains vers le bas, avance la hanche, monte sur la pointe d'appui.
Genoux au sac|abdos|s|r|1|fessiers quadriceps|thai|genou|Tiens le sac, alterne les genoux en poussant la hanche dedans.
Coups de coude|epaules|c|r|2|obliques pecs|thai|coude|La main passe près de l'oreille, le coude coupe devant toi, le buste tourne.
Garde haute sur une jambe|quadriceps|c|r|2|abdos fessiers mollets|thai|grue|Monte le tibia pour bloquer, coude au contact du genou, sans pencher.
Clinch à deux|dos|w|r|2|avantbras epaules abdos|thai lutte|clinch|Front contre épaule, dos droit, cherche la position intérieure. Sans tirer sur la nuque d'un coup sec.
Posture du cavalier|quadriceps|c|s|1|fessiers adducteurs|kungfu karate|mabu|Pieds larges et parallèles, dos droit, cuisses vers l'horizontale. Respire par le ventre.
Coups de poing en cavalier|epaules|c|r|1|quadriceps triceps|kungfu karate|mabuP|Bassin immobile, un poing part quand l'autre revient à la hanche.
Posture de l'arc|quadriceps|c|s|1|fessiers mollets|kungfu karate|arc|Genou avant plié, jambe arrière tendue, hanches de face.
Posture de la grue|quadriceps|c|s|1|mollets abdos|kungfu karate|grue|Un genou haut, pied relâché, regard fixe. Change de jambe.
Pas glissé dans la posture basse|adducteurs|c|r|2|quadriceps fessiers|kungfu|cosaque|Passe d'une jambe à l'autre au ras du sol, talons posés, buste haut.
Lancer de jambe tendue|abdos|c|i|2|quadriceps ischios|kungfu karate|jambeH|Jambe tendue vers le front, dos droit. Monte en contrôlant, sans à-coup.
Marche du tigre|epaules|c|r|2|abdos quadriceps pecs|kungfu jjb|ours|Genoux près du sol, avance en silence, main et pied opposés ensemble.
Marche du canard|quadriceps|c|r|2|fessiers mollets|kungfu lutte|canard|Reste bas, petits pas, buste droit. Arrête si les genoux tirent.
Chaîne de frappes au centre|triceps|c|r|1|epaules avantbras|kungfu|chaine|Coudes bas, les poings se remplacent sur la ligne du milieu, épaules relâchées.
Mains collantes à deux|avantbras|w|r|1|epaules|kungfu|mains|Avant-bras en contact, sens la pression de l'autre et redirige-la sans forcer.
Coup de pied de face|abdos|c|r|1|quadriceps|karate kungfu|teep|Genou, extension, retour du genou, puis pose. Quatre temps nets.
Coup de pied circulaire|obliques|c|r|2|quadriceps fessiers adducteurs|karate|middle|Arme le genou sur le côté, pivote, fouette, puis replie avant de poser.
Coup de pied latéral|fessiers|c|r|2|obliques quadriceps|karate kungfu|lateralK|Genou à la poitrine, pousse le talon, corps aligné du talon à l'épaule.
Coup de pied haut contrôlé|obliques|c|i|3|abdos adducteurs quadriceps|karate thai|haut|Échauffe bien les hanches. Monte seulement à la hauteur que tu contrôles.
Coup de poing en avançant|epaules|c|r|1|triceps quadriceps|karate|avance|Le poing arrive en même temps que le pied. La main arrière revient à la hanche.
Changements de garde sautés|mollets|c|r|1|quadriceps|karate boxe|garde|Petits sauts, change de pied avant, tête à la même hauteur.
Sortie de hanches|obliques|c|r|1|fessiers abdos ischios|jjb lutte|shrimp|Sur le côté, pousse dans un pied et recule les fesses. Alterne à gauche et à droite.
Pont sur les épaules|fessiers|c|i|1|ischios lombaires|jjb lutte|pont|Pousse dans les pieds, bascule vers une épaule. Jamais de poids sur la nuque.
Relevé technique|obliques|c|r|1|epaules quadriceps fessiers|jjb|releve|Une main au sol, une main en garde. Lève les hanches et passe la jambe dessous.
Montée de bassin en triangle|abdos|c|i|2|fessiers ischios|jjb|triangle|Sur le dos, jambes hautes, monte les hanches et ferme les jambes en triangle.
Roulade avant sur l'épaule|abdos|c|i|2|dos epaules|jjb lutte|roulade|Sur tapis. Menton rentré, roule en diagonale d'une épaule à la hanche opposée, jamais sur la tête.
Changements de côté bas|epaules|c|r|2|abdos quadriceps|jjb lutte|climbers|Poitrine basse, hanches lourdes, change de genou sans poser les fesses.
Tractions au kimono|dos|t|p|2|biceps avantbras|jjb lutte|tractionS|Kimono ou serviette solide sur la barre, serre fort et tire les coudes.
Suspension au kimono|avantbras|t|s|1|dos biceps|jjb lutte|suspendu|Tiens les deux pans de tissu, épaules actives.
Rowing au kimono|dos|a|p|1|biceps avantbras|jjb lutte|australienne|Kimono passé dans un point solide, corps gainé, tire vers la poitrine.
Garde fermée assise-couchée|abdos|c|i|1|obliques|jjb|situp|Monte vers une épaule puis l'autre, comme pour attraper le col de l'adversaire.
Passages de garde à deux|quadriceps|w|r|2|abdos epaules|jjb|deplacement|L'un reste au sol, l'autre contourne les jambes. Vitesse lente, sans soumission.
Lutte aux saisies à deux|avantbras|w|r|1|dos biceps|jjb lutte|clinch|Cherche ta saisie préférée et casse celle de l'autre. Arrête au premier signal.
Sprawls|quadriceps|c|r|1|epaules abdos|lutte jjb thai|sprawl|Mains au sol, jette les jambes en arrière, hanches lourdes, puis reviens en garde.
Entrée aux jambes|quadriceps|c|r|2|fessiers dos|lutte jjb|penetration|Descends avec les jambes, grand pas, dos droit et tête haute. Genou posé en douceur.
Entrées de projection à l'élastique|dos|e|r|1|obliques biceps epaules|lutte|facepull|Élastique fixé devant : tire haut, pivote et place tes appuis sous toi.
Équilibre sur une jambe penché|ischios|c|i|1|fessiers mollets|lutte|uneJambe|Imite la jambe arrière du fauchage, dos plat, appui stable.
Soulevé de hanches explosif|fessiers|k|p|2|ischios lombaires|lutte jjb|swing|La force vient des hanches, comme pour décoller un partenaire.
Pousser-tirer à deux|dos|w|r|1|quadriceps epaules abdos|lutte|clinch|Saisies aux bras, fais sortir l'autre d'un carré au sol. Pas de projection sans tapis ni encadrement.`;
const ART_MV = {};
COMBAT.split('\n').forEach(l => {
  const [nom, mu, mat, type, niv, sec, arts, mv, cue] = l.split('|'), id = slug(nom);
  EXOS.push({id, nom, mu, mat, type, niv: +niv, sec: sec ? sec.split(' ') : [], cue, art: arts.split(' ')}); ART_MV[id] = mv;
});
const SEANCES_ART = {
  boxe: ['Corde à sauter', 'Déplacements en garde', 'Enchaînement jab-direct', 'Esquives rotatives', 'Crochets en shadow', 'Coups au corps', 'Pompes sur les poings', 'Russian twist'],
  thai: ['Corde à sauter', 'Enchaînement jab-direct', 'Teep', 'Middle kick', 'Genou direct', 'Coups de coude', 'Garde haute sur une jambe', 'Planche latérale'],
  kungfu: ['Posture du cavalier', 'Coups de poing en cavalier', 'Posture de l\'arc', 'Lancer de jambe tendue', 'Chaîne de frappes au centre', 'Pas glissé dans la posture basse', 'Marche du tigre', 'Posture de la grue'],
  jjb: ['Sortie de hanches', 'Pont sur les épaules', 'Relevé technique', 'Montée de bassin en triangle', 'Changements de côté bas', 'Sprawls', 'Garde fermée assise-couchée', 'Rowing au kimono'],
  lutte: ['Changements de côté bas', 'Entrée aux jambes', 'Sprawls', 'Entrées de projection à l\'élastique', 'Équilibre sur une jambe penché', 'Pont sur les épaules', 'Marche du canard', 'Planche'],
  karate: ['Changements de garde sautés', 'Coup de poing en avançant', 'Coup de pied de face', 'Coup de pied latéral', 'Coup de pied circulaire', 'Posture du cavalier', 'Pompes sur les poings', 'Hollow body']
};
const seanceArt = k => { let g = 0; const n = {30: 4, 45: 5, 60: 7}[P.duree] || 8; const s = {id: uid(), nom: ARTS[k], corps: true, art: k, items: SEANCES_ART[k].slice(0, n).map(x => { const e = ex(slug(x)); return {ex: e.id, role: 'art', ...dose(e, 9)}; })}; ajusterDuree(s.items); return s; };
// Technique placée en début de séance, quand on est frais ; on tourne entre les arts choisis
function techniques(i, corps, n, pris) {
  const l = []; if (!P.arts.length) return l;
  for (let k = 0; k < n; k++) { const a = P.arts[(i * n + k) % P.arts.length], c = EXOS.filter(e => e.art?.includes(a) && e.type === 'r' && e.mat !== 'w' && !(corps && e.mat === 's') && permis(e, corps) && !pris.has(e.id)); if (!c.length) continue; const e = c[(i * n + k) % c.length]; pris.add(e.id); l.push({ex: e.id, role: 'art', ...dose(e, 9)}); }
  return l;
}

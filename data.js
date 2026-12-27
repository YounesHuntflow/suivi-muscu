// Bibliothèque : nom | matériel | type | niveau 1-3 | muscles secondaires | consigne
// matériel : b barre, h haltères, m machine, p poulie, k kettlebell, c poids du corps, t barre de traction, d barres parallèles ou chaises, a anneaux/TRX, e élastique
// type : p polyarticulaire, i isolation, s tenue ou effort en secondes
// L'identifiant est tiré du nom : ne pas renommer un exercice déjà en service, l'historique y est rattaché.
const LIB = {
pecs: `Développé couché barre|b|p|2|triceps epaules|Omoplates serrées, pieds au sol. Descends la barre au bas des pecs, coudes à 45°.
Développé couché haltères|h|p|1|triceps epaules|Descends jusqu'à sentir l'étirement, remonte sans cogner les haltères.
Développé incliné barre|b|p|2|epaules triceps|Banc à 30°. Barre vers le haut des pecs, fesses collées au banc.
Développé incliné haltères|h|p|1|epaules triceps|Banc à 30°. Poignets au-dessus des coudes pendant tout le mouvement.
Développé décliné barre|b|p|2|triceps|Pieds bien calés, barre au bas de la poitrine.
Développé couché Smith machine|m|p|1|triceps epaules|Aligne le banc pour que la barre tombe au milieu des pecs.
Chest press machine|m|p|1|triceps epaules|Poignées à hauteur de poitrine, dos plaqué, ne verrouille pas les coudes.
Pec deck|m|i|1||Coudes légèrement fléchis, serre une seconde au centre.
Écarté couché haltères|h|i|1|epaules|Bras presque tendus, ouvre lentement, arrête au niveau des épaules.
Écarté incliné haltères|h|i|2|epaules|Même geste sur banc à 30° pour le haut des pecs.
Écarté à la poulie vis-à-vis|p|i|1||Un pied devant, buste penché, mains qui se rejoignent devant le nombril.
Écarté poulie basse|p|i|2|epaules|Monte les mains du bas vers le haut des pecs.
Pull-over haltère|h|i|2|dos triceps|Allongé en travers du banc, descends derrière la tête en gardant les côtes basses.
Pompes|c|p|1|triceps epaules abdos|Corps gainé en ligne droite, poitrine au ras du sol, coudes à 45°.
Pompes sur les genoux|c|p|1|triceps epaules|Genoux au sol, corps droit des genoux à la tête.
Pompes mains surélevées|c|p|1|triceps epaules|Mains sur un banc ou une table : plus c'est haut, plus c'est facile.
Pompes pieds surélevés|c|p|2|epaules triceps abdos|Pieds sur une chaise pour cibler le haut des pecs.
Pompes larges|c|p|1|epaules triceps|Mains plus larges que les épaules, descends lentement.
Pompes archer|c|p|3|triceps epaules abdos|Descends d'un côté, l'autre bras reste tendu. Alterne.
Pompes claquées|c|p|3|triceps epaules|Pousse fort pour décoller les mains, réception coudes souples.
Pompes lestées|c|p|3|triceps epaules abdos|Sac à dos ou disque sur le haut du dos, gainage strict.
Pompes aux anneaux|a|p|3|triceps epaules abdos|Anneaux près du corps, tourne les paumes vers l'avant en haut.
Pompes avec élastique|e|p|2|triceps epaules|Élastique dans le dos, tenu sous les mains.
Dips buste penché|d|p|2|triceps epaules|Penche le buste vers l'avant, descends jusqu'à 90° aux coudes.`,
dos: `Tractions pronation|t|p|2|biceps avantbras|Mains larges, tire les coudes vers les hanches, menton au-dessus de la barre.
Tractions supination|t|p|2|biceps|Paumes vers toi, descente complète et contrôlée.
Tractions prise neutre|t|p|2|biceps avantbras|Paumes face à face, la prise la plus douce pour les épaules.
Tractions négatives|t|p|1|biceps|Monte avec une chaise, descends en 5 secondes.
Tractions assistées élastique|t|p|1|biceps|Élastique sous le genou ou le pied pour t'alléger.
Tractions lestées|t|p|3|biceps avantbras|Ceinture ou sac lesté, sans élan.
Muscle-up|t|p|3|triceps pecs epaules|Traction explosive jusqu'à la poitrine, puis bascule au-dessus de la barre.
Suspension active|t|s|1|avantbras epaules|Suspendu bras tendus, abaisse les omoplates et tiens.
Tractions australiennes|d|p|1|biceps trapezes|Sous une table solide ou une barre basse, corps gainé, poitrine vers la barre.
Rowing aux anneaux|a|p|1|biceps trapezes|Plus tu es à l'horizontale, plus c'est dur.
Tirage vertical poitrine|p|p|1|biceps|Buste légèrement incliné, amène la barre au haut de la poitrine.
Tirage vertical prise serrée|p|p|1|biceps|Triangle, coudes le long du corps.
Tirage horizontal poulie|p|p|1|biceps trapezes|Dos droit, tire vers le nombril, serre les omoplates.
Tirage bras tendus poulie|p|i|1|triceps|Bras presque tendus, amène la barre aux cuisses.
Rowing barre|b|p|2|biceps trapezes lombaires|Buste penché, dos plat, barre vers le nombril.
Rowing Pendlay|b|p|3|biceps trapezes lombaires|Buste parallèle au sol, la barre repart du sol à chaque répétition.
Rowing haltère un bras|h|p|1|biceps trapezes|Main et genou en appui, tire le coude vers la hanche.
Rowing haltères sur banc incliné|h|p|1|biceps trapezes|Poitrine contre le banc : le bas du dos ne force pas.
Rowing T-bar|m|p|2|biceps trapezes|Poitrine haute, serre les omoplates en haut.
Rowing machine|m|p|1|biceps trapezes|Poitrine contre l'appui, tire sans à-coups.
Rowing élastique|e|p|1|biceps trapezes|Assis, élastique sous les pieds, tire vers le ventre.
Tirage vertical élastique|e|p|1|biceps|Élastique accroché en hauteur, à genoux, coudes vers les hanches.
Rowing serviette à la porte|c|p|1|biceps|Serviette autour des deux poignées d'une porte solide, penche-toi et tire.
Nageur au sol|c|i|1|trapezes epaules|À plat ventre, bras de devant vers l'arrière sans toucher le sol.`,
trapezes: `Shrugs haltères|h|i|1|avantbras|Monte les épaules vers les oreilles, tiens une seconde.
Shrugs barre|b|i|1|avantbras|Mouvement vertical, sans rouler les épaules.
Face pull|p|i|1|epaules|Corde vers le front, coudes hauts, mains qui s'écartent.
Rowing menton|b|p|2|epaules|Prise large, coudes au plus haut à hauteur d'épaules.
Élévation Y au sol|c|i|1|epaules|À plat ventre, bras en Y, pouces vers le plafond.
Pompes scapulaires|c|i|1|epaules|En planche bras tendus, serre puis écarte les omoplates.
Face pull élastique|e|i|1|epaules|Élastique à hauteur de visage, écarte les mains en tirant.`,
epaules: `Développé militaire barre|b|p|2|triceps abdos|Debout, fessiers serrés, pousse la barre au-dessus de la tête.
Développé épaules haltères|h|p|1|triceps|Assis dos calé, descends à hauteur d'oreilles.
Développé Arnold|h|p|2|triceps|Paumes vers toi en bas, vers l'avant en haut.
Développé épaules machine|m|p|1|triceps|Dos plaqué, amplitude confortable.
Push press|b|p|3|triceps quadriceps|Petite impulsion des jambes puis poussée au-dessus de la tête.
Élévations latérales haltères|h|i|1|trapezes|Coudes souples, monte jusqu'à l'horizontale, descends lentement.
Élévations latérales poulie|p|i|1|trapezes|Tension continue, un bras à la fois.
Élévations latérales machine|m|i|1||Pousse avec les coudes, pas avec les mains.
Élévations frontales|h|i|1||Un bras à la fois jusqu'à hauteur d'yeux.
Oiseau haltères|h|i|1|trapezes|Buste penché, ouvre les bras sur les côtés.
Pec deck inversé|m|i|1|trapezes|Face à la machine, ouvre les bras à hauteur d'épaules.
Élévations latérales élastique|e|i|1||Élastique sous les pieds, monte sur les côtés.
Développé kettlebell un bras|k|p|2|triceps abdos|Kettlebell contre l'avant-bras, gainage fort.
Pompes piquées|c|p|2|triceps|Fesses hautes, corps en V inversé, tête vers le sol.
Pompes piquées pieds surélevés|c|p|3|triceps|Pieds sur une chaise pour charger davantage les épaules.
Pompes en équilibre au mur|c|p|3|triceps trapezes|Contre un mur, descends la tête sur un tapis avec contrôle.
Équilibre contre le mur|c|s|2|triceps abdos|Ventre face au mur, corps aligné, pousse dans le sol.
Marche de l'ours|c|s|1|abdos quadriceps|Genoux à 5 cm du sol, avance main et pied opposés.`,
biceps: `Curl barre|b|i|1|avantbras|Coudes fixes le long du corps, sans balancer.
Curl barre EZ|b|i|1|avantbras|Prise semi-inclinée, plus douce pour les poignets.
Curl haltères alterné|h|i|1|avantbras|Tourne la paume vers le haut pendant la montée.
Curl marteau|h|i|1|avantbras|Paumes face à face, coudes serrés.
Curl incliné haltères|h|i|2||Banc à 45°, bras qui pendent : gros étirement.
Curl concentré|h|i|1||Coude contre la cuisse, serre en haut.
Curl pupitre|m|i|1||Bras plaqués, ne tends pas brutalement en bas.
Curl à la poulie|p|i|1|avantbras|Tension continue, coudes fixes.
Curl élastique|e|i|1|avantbras|Élastique sous les pieds, descente freinée.
Curl aux anneaux|a|i|2|dos|Corps incliné, coudes hauts, amène les mains au front.
Chin-up prise serrée|t|p|2|dos|Mains serrées, paumes vers toi, monte en pliant les coudes.
Tenue menton à la barre|t|s|2|dos avantbras|Reste menton au-dessus de la barre.
Curl serviette avec la jambe|c|i|1|avantbras|Serviette sous la cuisse, la jambe fait la résistance.`,
triceps: `Développé couché prise serrée|b|p|2|pecs|Mains à largeur d'épaules, coudes près du corps.
Barre au front|b|i|2||Seuls les avant-bras bougent, descends vers le haut du front.
Extension nuque haltère|h|i|1||Coudes vers le plafond, descends derrière la tête.
Kickback haltère|h|i|1||Buste penché, tends le bras vers l'arrière.
Extension triceps corde|p|i|1||Écarte la corde en bas, coudes collés.
Extension triceps barre poulie|p|i|1||Épaules basses, tends complètement.
Extension nuque poulie|p|i|1||Dos à la poulie, étirement complet.
Dips machine|m|p|1|pecs epaules|Buste droit, pousse vers le bas.
Extension triceps élastique|e|i|1||Élastique accroché en hauteur, coudes collés.
Dips|d|p|2|pecs epaules|Buste droit pour cibler les triceps, descends à 90°.
Dips lestés|d|p|3|pecs epaules|Ceinture lestée, amplitude contrôlée.
Dips sur banc|c|p|1|epaules|Mains sur une chaise stable, fesses au ras du bord.
Pompes diamant|c|p|2|pecs epaules|Mains en losange sous la poitrine.
Extension triceps au sol|c|i|2|pecs abdos|En planche sur les avant-bras, pousse jusqu'à tendre les bras.`,
avantbras: `Curl poignets|h|i|1||Avant-bras sur les cuisses, enroule les poignets.
Extension poignets|h|i|1||Paumes vers le bas, petite charge.
Curl inversé barre|b|i|1|biceps|Paumes vers le bas, coudes fixes.
Marche du fermier|h|s|1|trapezes abdos|Charges lourdes, grand, petits pas rapides.
Suspension à la barre|t|s|1|dos|Tiens le plus longtemps possible, bras tendus.
Pompes sur les doigts|c|p|3|pecs triceps|Commence sur les genoux, doigts écartés.`,
quadriceps: `Squat barre|b|p|2|fessiers ischios lombaires|Dos plat, genoux dans l'axe des pieds, cuisses au moins à l'horizontale.
Front squat|b|p|3|fessiers abdos|Barre sur les épaules, coudes hauts, buste vertical.
Goblet squat|h|p|1|fessiers abdos|Haltère contre la poitrine, coudes entre les genoux en bas.
Hack squat|m|p|2|fessiers|Dos plaqué, descends profond sans décoller les talons.
Presse à cuisses|m|p|1|fessiers|Bas du dos collé, ne verrouille pas les genoux.
Squat Smith machine|m|p|1|fessiers|Pieds un peu en avant, descente contrôlée.
Leg extension|m|i|1||Tiens une seconde jambes tendues, descends lentement.
Fentes marchées haltères|h|p|1|fessiers ischios|Grand pas, genou arrière proche du sol.
Squat bulgare haltères|h|p|2|fessiers|Pied arrière sur un banc, poids sur le talon avant.
Step-up haltères|h|p|1|fessiers|Monte sur le banc sans pousser avec la jambe du bas.
Thruster|h|p|2|epaules triceps fessiers|Squat puis poussée au-dessus de la tête dans l'élan.
Squat poids du corps|c|p|1|fessiers|Bras devant, talons au sol, descends sous l'horizontale.
Squat tempo|c|p|1|fessiers|5 secondes pour descendre, 2 secondes en bas.
Squat sauté|c|p|2|fessiers mollets|Saut maximal, réception souple et silencieuse.
Fentes avant|c|p|1|fessiers ischios|Buste droit, les deux genoux à 90°.
Fentes arrière|c|p|1|fessiers ischios|Recule la jambe : plus doux pour les genoux.
Fentes sautées|c|p|2|fessiers mollets|Change de jambe en l'air, buste haut.
Squat bulgare|c|p|2|fessiers|Pied arrière sur une chaise, descends droit.
Squat cosaque|c|p|2|adducteurs fessiers|Déplace-toi d'un côté, l'autre jambe tendue.
Pistol squat|c|p|3|fessiers abdos|Une jambe, l'autre tendue devant. Commence en te tenant.
Sissy squat|c|i|3||Genoux vers l'avant, hanches ouvertes, tiens-toi à un appui.
Chaise au mur|c|s|1|fessiers|Dos au mur, cuisses à l'horizontale.
Montées sur chaise|c|p|1|fessiers|Chaise stable, pousse avec la jambe du haut.`,
ischios: `Soulevé de terre|b|p|3|fessiers lombaires dos trapezes|Barre contre les tibias, dos plat, pousse le sol avec les pieds.
Soulevé de terre roumain|b|p|2|fessiers lombaires|Recule les hanches, barre le long des cuisses, dos plat.
Soulevé de terre roumain haltères|h|p|1|fessiers lombaires|Genoux souples, étire les ischios, dos plat.
Leg curl allongé|m|i|1|mollets|Hanches collées au banc, descente freinée.
Leg curl assis|m|i|1||Cuisses bien bloquées, amplitude complète.
Good morning|b|p|3|lombaires fessiers|Charge légère, hanches en arrière, dos plat.
Swing kettlebell|k|p|2|fessiers lombaires|L'élan vient des hanches, les bras restent relâchés.
Leg curl glissé au sol|c|i|2|fessiers|Talons sur une serviette, hanches hautes, tends puis replie.
Nordic curl|c|i|3||Pieds bloqués, descends le plus lentement possible.
Pont talons éloignés|c|i|1|fessiers|Pieds loin des fesses, monte les hanches.
Soulevé une jambe sans charge|c|p|1|fessiers lombaires|Buste et jambe arrière sur une même ligne.`,
fessiers: `Hip thrust barre|b|p|2|ischios|Haut du dos sur le banc, menton rentré, serre fort en haut.
Hip thrust machine|m|p|1|ischios|Pause d'une seconde en haut.
Soulevé de terre sumo|b|p|3|ischios adducteurs lombaires|Pieds larges, genoux vers l'extérieur, buste haut.
Kickback à la poulie|p|i|1|ischios|Sangle à la cheville, sans cambrer.
Abduction machine|m|i|1||Pousse les genoux vers l'extérieur, reviens lentement.
Pull-through poulie|p|p|1|ischios|Dos à la poulie, corde entre les jambes, pousse les hanches.
Abduction élastique|e|i|1||Élastique au-dessus des genoux, assis ou allongé.
Pont fessier|c|p|1|ischios|Talons près des fesses, serre deux secondes en haut.
Pont fessier une jambe|c|p|2|ischios|Hanches à niveau, une jambe tendue.
Hip thrust poids du corps|c|p|1|ischios|Dos sur un canapé stable, amplitude complète.
Donkey kick|c|i|1||À quatre pattes, pousse le talon vers le plafond.
Abduction allongée|c|i|1||Sur le côté, jambe droite, monte sans basculer.`,
adducteurs: `Adduction machine|m|i|1||Serre les genoux, retour freiné.
Adduction à la poulie|p|i|1||Sangle à la cheville, croise devant toi.
Squat sumo haltère|h|p|1|quadriceps fessiers|Pieds larges, pointes ouvertes, haltère entre les jambes.
Squat sumo|c|p|1|quadriceps fessiers|Pieds larges, genoux vers l'extérieur.
Planche copenhague|c|s|3|abdos obliques|Jambe du haut sur un banc, corps aligné.
Adduction allongée|c|i|1||Sur le côté, monte la jambe du dessous.`,
mollets: `Mollets debout machine|m|i|1||Descends les talons au maximum, pause en haut.
Mollets assis machine|m|i|1||Amplitude complète, tempo lent.
Mollets à la presse|m|i|1||Pointes au bord du plateau, genoux souples.
Mollets debout haltères|h|i|1||Pointes sur une marche, étirement en bas.
Mollets sur marche|c|i|1||Talons dans le vide, monte haut, descends lentement.
Mollets une jambe|c|i|2||Une main au mur pour l'équilibre.
Corde à sauter|c|s|1|quadriceps|Petits sauts, poignets qui tournent, réception souple.`,
abdos: `Planche|c|s|1|obliques lombaires|Coudes sous les épaules, fessiers serrés, dos plat.
Crunch|c|i|1||Enroule la colonne, le bas du dos reste au sol.
Crunch à la poulie|p|i|1||À genoux, enroule le buste vers les cuisses.
Crunch machine|m|i|1||Souffle en enroulant, retour lent.
Relevé de jambes au sol|c|i|1||Bas du dos plaqué, descends sans toucher le sol.
Relevé de genoux suspendu|t|i|2|avantbras|Sans balancer, enroule le bassin.
Relevé de jambes suspendu|t|i|3|avantbras|Jambes tendues jusqu'à l'horizontale ou plus.
Pieds à la barre|t|i|3|dos avantbras|Touche la barre avec les pieds, descente contrôlée.
Roulette abdominale|a|i|3|dos epaules|Bassin rentré, va le plus loin possible sans creuser le dos.
Hollow body|c|s|2||Bas du dos collé au sol, bras et jambes tendus décollés.
Dead bug|c|i|1|lombaires|Tends bras et jambe opposés, dos plaqué.
Mountain climbers|c|s|1|epaules quadriceps|En planche, genoux vers la poitrine à bon rythme.
V-ups|c|i|2||Mains et pieds se rejoignent au-dessus du bassin.
Sit-ups|c|i|1||Monte complètement, descends vertèbre par vertèbre.
L-sit|d|s|3|triceps quadriceps|Bras tendus, jambes à l'horizontale.
Burpees|c|p|2|pecs quadriceps epaules|Planche, pompe, saut : garde un rythme régulier.
Dragon flag|c|i|3|dos|Corps rigide, descends lentement depuis les épaules.`,
obliques: `Planche latérale|c|s|1|abdos|Coude sous l'épaule, hanches hautes.
Russian twist|c|i|1|abdos|Buste incliné, tourne les épaules, pas seulement les bras.
Crunch vélo|c|i|1|abdos|Coude vers le genou opposé, lentement.
Rotation à la poulie|p|i|1|abdos|Bras tendus, tourne le buste, hanches fixes.
Pallof press|p|i|1|abdos|Résiste à la rotation en tendant les bras devant toi.
Flexion latérale haltère|h|i|1||Descends sur le côté, remonte sans élan.
Essuie-glaces au sol|c|i|2|abdos|Jambes d'un côté à l'autre, épaules au sol.
Marche valise|h|s|1|avantbras|Une seule charge, reste bien droit.`,
lombaires: `Extension au banc|m|i|1|fessiers ischios|Descends dos plat, remonte jusqu'à l'alignement.
Superman|c|i|1|fessiers|Décolle bras et jambes, tiens deux secondes.
Bird dog|c|i|1|abdos fessiers|Bras et jambe opposés tendus, bassin immobile.
Planche inversée|c|s|1|fessiers epaules|Face au plafond, bras tendus, hanches hautes.`,
cardio: `Rameur|m|s|1|dos quadriceps|Pousse avec les jambes, puis tire avec les bras.
Vélo|m|s|1|quadriceps|Selle à hauteur de hanche, cadence régulière.
Tapis de course|m|s|1|quadriceps mollets|Allure où tu peux encore parler.
Elliptique|m|s|1|quadriceps fessiers|Dos droit, talons posés.
Escaliers machine|m|s|1|fessiers mollets|Sans t'appuyer sur les barres.
Course à pied|c|s|1|quadriceps mollets|Petites foulées, épaules relâchées.
Marche rapide|c|s|1|mollets|Bon rythme, bras actifs.
Jumping jacks|c|s|1|epaules mollets|Rythme régulier, réception souple.
Montées de genoux|c|s|1|abdos quadriceps|Genoux à hauteur de hanches.
Shadow boxing|c|s|1|epaules abdos|Garde haute, enchaînements courts.`
};
const MUSCLES = {pecs:'Pectoraux',dos:'Dos',trapezes:'Trapèzes',epaules:'Épaules',biceps:'Biceps',triceps:'Triceps',avantbras:'Avant-bras',quadriceps:'Quadriceps',ischios:'Ischio-jambiers',fessiers:'Fessiers',adducteurs:'Adducteurs',mollets:'Mollets',abdos:'Abdominaux',obliques:'Obliques',lombaires:'Lombaires',cardio:'Cardio'};
const MATERIEL = {b:'Barre',h:'Haltères',m:'Machine',p:'Poulie',k:'Kettlebell',c:'Poids du corps',t:'Barre de traction',d:'Barres parallèles',a:'Anneaux ou roulette',e:'Élastique'};
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const EXOS = Object.entries(LIB).flatMap(([mu,t]) => t.split('\n').map(l => {
  const [nom,mat,type,niv,sec,cue] = l.split('|');
  return {id:slug(nom),nom,mu,mat,type,niv:+niv,sec:sec?sec.split(' '):[],cue};
}));
// Rôles des programmes : exercices par ordre de préférence, en salle et au poids du corps
const ROLES = {
  pousse:{mu:'pecs',salle:['Développé couché barre','Développé couché haltères','Chest press machine'],corps:['Pompes lestées','Pompes pieds surélevés','Pompes','Pompes mains surélevées']},
  incline:{mu:'pecs',salle:['Développé incliné haltères','Développé incliné barre'],corps:['Dips buste penché','Pompes archer','Pompes larges','Pompes sur les genoux']},
  ecarte:{mu:'pecs',salle:['Écarté à la poulie vis-à-vis','Pec deck'],corps:['Pompes larges','Pompes mains surélevées']},
  tirev:{mu:'dos',salle:['Tractions pronation','Tirage vertical poitrine'],corps:['Tractions lestées','Tractions pronation','Tractions négatives','Tractions australiennes']},
  tireh:{mu:'dos',salle:['Rowing barre','Rowing haltère un bras','Tirage horizontal poulie'],corps:['Tractions australiennes','Rowing serviette à la porte']},
  tireh2:{mu:'dos',salle:['Tirage horizontal poulie','Rowing machine'],corps:['Tractions prise neutre','Nageur au sol']},
  arriere:{mu:'trapezes',salle:['Face pull'],corps:['Élévation Y au sol']},
  presse:{mu:'epaules',salle:['Développé militaire barre','Développé épaules haltères'],corps:['Pompes piquées pieds surélevés','Pompes piquées','Marche de l\'ours']},
  lateral:{mu:'epaules',salle:['Élévations latérales haltères','Élévations latérales poulie'],corps:['Marche de l\'ours','Pompes scapulaires']},
  biceps:{mu:'biceps',salle:['Curl incliné haltères','Curl haltères alterné'],corps:['Chin-up prise serrée','Curl serviette avec la jambe']},
  marteau:{mu:'biceps',salle:['Curl marteau'],corps:['Tenue menton à la barre','Curl serviette avec la jambe']},
  triceps:{mu:'triceps',salle:['Extension triceps corde'],corps:['Pompes diamant','Dips sur banc']},
  triceps2:{mu:'triceps',salle:['Extension nuque haltère'],corps:['Dips','Extension triceps au sol','Dips sur banc']},
  squat:{mu:'quadriceps',salle:['Squat barre','Goblet squat','Presse à cuisses'],corps:['Pistol squat','Squat bulgare','Squat poids du corps','Montées sur chaise']},
  presseq:{mu:'quadriceps',salle:['Presse à cuisses','Leg extension'],corps:['Squat tempo','Chaise au mur']},
  fente:{mu:'quadriceps',salle:['Squat bulgare haltères','Fentes marchées haltères'],corps:['Squat bulgare','Fentes arrière']},
  quadi:{mu:'quadriceps',salle:['Leg extension'],corps:['Chaise au mur','Squat tempo']},
  charniere:{mu:'ischios',salle:['Soulevé de terre roumain','Soulevé de terre roumain haltères'],corps:['Nordic curl','Leg curl glissé au sol','Soulevé une jambe sans charge']},
  legcurl:{mu:'ischios',salle:['Leg curl allongé'],corps:['Leg curl glissé au sol','Pont talons éloignés']},
  hanche:{mu:'fessiers',salle:['Hip thrust barre','Hip thrust machine'],corps:['Pont fessier une jambe','Hip thrust poids du corps','Pont fessier']},
  mollet:{mu:'mollets',salle:['Mollets debout machine'],corps:['Mollets une jambe','Mollets sur marche']},
  gainage:{mu:'abdos',salle:['Planche'],corps:['Hollow body','Planche']},
  abdos:{mu:'abdos',salle:['Crunch à la poulie'],corps:['Relevé de genoux suspendu','Relevé de jambes au sol']},
  cardio:{mu:'cardio',salle:['Rameur','Vélo','Tapis de course'],corps:['Course à pied','Shadow boxing','Marche rapide']},
  oblique:{mu:'obliques',salle:['Pallof press'],corps:['Planche latérale']}
};
// Séances types : rôles classés du plus au moins important
const TYPES = {
  A:['Corps entier A','squat pousse tireh gainage hanche lateral triceps mollet'],
  B:['Corps entier B','charniere tirev presse fente abdos biceps ecarte mollet'],
  C:['Corps entier C','presseq incline tireh2 hanche oblique arriere biceps triceps'],
  push:['Poussée','pousse presse incline lateral triceps ecarte triceps2 gainage'],
  pull:['Tirage','tirev tireh arriere biceps tireh2 marteau abdos oblique'],
  legs:['Jambes','squat charniere fente hanche mollet legcurl quadi abdos'],
  haut1:['Haut du corps A','pousse tireh presse tirev biceps triceps lateral arriere'],
  bas1:['Bas du corps A','squat charniere hanche mollet gainage quadi legcurl oblique'],
  haut2:['Haut du corps B','tirev incline tireh2 lateral triceps2 marteau ecarte arriere'],
  bas2:['Bas du corps B','fente hanche legcurl presseq abdos mollet charniere oblique']
};
const SPLITS = {1:['A'],2:['A','B'],3:['A','B','C'],3.5:['push','pull','legs'],4:['haut1','bas1','haut2','bas2'],5:['push','pull','legs','haut2','bas2'],6:['push','pull','legs','haut1','bas1','haut2']};
const OBJECTIFS = {
  masse:{nom:'Prendre du muscle',reps:[8,12],iso:[10,15],repos:90,kcal:250,prot:1.8},
  force:{nom:'Gagner en force',reps:[4,6],iso:[8,10],repos:180,kcal:150,prot:1.8},
  seche:{nom:'Perdre du gras',reps:[8,12],iso:[12,15],repos:60,kcal:-400,prot:2},
  forme:{nom:'Être en forme',reps:[10,12],iso:[12,15],repos:75,kcal:0,prot:1.4},
  endurance:{nom:'Endurance musculaire',reps:[15,20],iso:[15,20],repos:45,kcal:0,prot:1.5},
  cardio:{nom:'Améliorer mon cardio',reps:[12,15],iso:[12,15],repos:60,kcal:0,prot:1.5}
};
const PRIO = {pecs:['Pectoraux',['pecs']],dos:['Dos',['dos','trapezes']],epaules:['Épaules',['epaules']],bras:['Bras',['biceps','triceps','avantbras']],jambes:['Jambes',['quadriceps','ischios','mollets']],fessiers:['Fessiers',['fessiers']],abdos:['Abdos',['abdos','obliques']]};
const ZONES = {
  genoux:['Genoux',/pistol|sissy|saut|burpee|leg-extension|fentes|squat-barre|front-squat|cosaque|hack|jumping|corde-a-sauter|course|montees-de|tapis|canard|posture-basse|cavalier|posture-de-l-arc|entree-aux-jambes|sprawls|rotatives|sautes|bulgare|step-up|montees-sur|thruster|chaise-au-mur/],
  epaules:['Épaules',/dips|militaire|menton$|muscle-up|equilibre|push-press|piquees|ecarte|arnold|pull-over|developpe-couche-barre|claquees|nuque|thruster/],
  dos:['Bas du dos',/souleve|good-morning|rowing-barre|pendlay|squat-barre|swing|superman|roulette|sit-ups|dragon|russian|militaire|roulade|explosif|coup-de-pied-haut|pont-sur/],
  poignets:['Poignets',/pompes|equilibre|ours|front-squat|curl-barre$|planche-inversee|burpee|mountain|tigre|sprawls|cote-bas/]
};

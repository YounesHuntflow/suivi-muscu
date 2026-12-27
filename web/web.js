'use strict';
// Version installable : fichiers, installation sur l'écran d'accueil, fonctionnement hors ligne
{
  const installee = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  window.APP_WEB = {fichiers: {async save({filename, data}) {
    const type = filename.endsWith('.ics') ? 'text/calendar' : 'application/json', f = new File([data], filename, {type});
    if (ios && navigator.canShare?.({files: [f]})) { try { return await navigator.share({files: [f]}); } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }}};
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (installee) { navigator.storage?.persist?.().catch(() => {}); document.documentElement.classList.add('installee'); }
  else {
    const el = document.getElementById('installer'), etapes = document.getElementById('etapes'), bouton = document.getElementById('bInstaller'); let invite = null;
    const deja = (() => { try { return Object.keys(localStorage).some(k => k.startsWith('muscu:moi/profile')) || sessionStorage.getItem('navigateur'); } catch { return false; } })();
    etapes.innerHTML = (ios ? ['Ouvre cette page dans <b>Safari</b>.', 'Touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut).', 'Choisis <b>Sur l\'écran d\'accueil</b>, puis <b>Ajouter</b>.', 'Ouvre l\'appli avec sa nouvelle icône et crée ton profil.'] : ['Touche <b>Installer</b> ci-dessous. Sans bouton, ouvre le menu de Chrome (⋮) et choisis <b>Installer l\'application</b> ou <b>Ajouter à l\'écran d\'accueil</b>.', 'Ouvre l\'appli avec sa nouvelle icône et crée ton profil.']).map(t => `<li>${t}</li>`).join('');
    if (!deja) el.hidden = false;
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; bouton.hidden = false; });
    bouton.onclick = async () => { if (!invite) return; invite.prompt(); await invite.userChoice; invite = null; bouton.hidden = true; };
    document.getElementById('bNavigateur').onclick = () => { el.hidden = true; try { sessionStorage.setItem('navigateur', '1'); } catch {} };
  }
}

// Code d'accès commun : l'appli n'est chargée qu'une fois le bon code tapé sur ce téléphone.
// Barrière pour les curieux seulement : les sources sont publiques. Le code lui-même n'est écrit nulle part ici.
{
  const A = window.ACCES, CLE = 'acces-muscu', porte = document.getElementById('porte'), champ = document.getElementById('codeAcces'), err = document.getElementById('errAcces'), b = document.getElementById('bAcces');
  const charger = () => { porte.hidden = true; window.FICHIERS.forEach(f => { const s = document.createElement('script'); s.src = f; s.async = false; document.body.append(s); }); };
  const lu = () => { try { return localStorage.getItem(CLE); } catch { return null; } };
  const calcul = async t => { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(t), 'PBKDF2', false, ['deriveBits']); return [...new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(A.sel.match(/../g).map(x => parseInt(x, 16))), iterations: A.tours}, k, 256))].map(x => x.toString(16).padStart(2, '0')).join(''); };
  if (lu() === A.empreinte) charger();
  else {
    porte.hidden = false;
    porte.onsubmit = async e => {
      e.preventDefault(); const t = champ.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!t || b.disabled) return;
      b.disabled = true; err.textContent = 'Vérification…';
      try {
        if (await calcul(t) === A.empreinte) { try { localStorage.setItem(CLE, A.empreinte); } catch {} err.textContent = ''; charger(); }
        else { err.textContent = 'Ce code n\'est pas le bon. Vérifie-le et réessaie.'; champ.select(); }
      } catch { err.textContent = 'Vérification impossible. Ouvre l\'appli avec son adresse en https, dans Safari ou Chrome.'; }
      b.disabled = false;
    };
  }
}

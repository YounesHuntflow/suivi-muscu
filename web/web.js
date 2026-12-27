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

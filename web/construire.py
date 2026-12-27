"""Assemble la version installable dans docs/ (dossier servi par GitHub Pages) à partir des mêmes fichiers que la page Claude."""
import hashlib, json, pathlib, re, shutil, urllib.request
R = pathlib.Path(__file__).resolve().parent; SRC = R.parent; OUT = SRC / 'docs'; F = R / 'polices'
F.mkdir(exist_ok=True)
if not (F / 'polices.css').exists():
    q = urllib.request.Request('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Barlow:wght@400;500;600&display=swap', headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'})
    css = urllib.request.urlopen(q).read().decode(); garde = []
    for sub, bloc in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})', css, re.S):
        if sub not in ('latin', 'latin-ext'): continue
        u = re.search(r'url\((.*?)\)', bloc).group(1); n = hashlib.md5(u.encode()).hexdigest()[:10] + '.woff2'
        (F / n).write_bytes(urllib.request.urlopen(u).read()); garde.append(bloc.replace(u, n))
    (F / 'polices.css').write_text('\n'.join(garde))
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(); shutil.copytree(F, OUT / 'polices'); shutil.copytree(R / 'icones', OUT / 'icones')
js = ['data.js', 'repas.js', 'nutrition.js', 'combat.js', 'anim.js', 'app.js']
for f in js + ['style.css']: shutil.copy(SRC / f, OUT / f)
shutil.copy(R / 'web.js', OUT / 'web.js')
with open(OUT / 'style.css', 'a') as c: c.write('''
body{padding-top:env(safe-area-inset-top,0px)}body::before{content:"";position:fixed;z-index:9;inset:0 0 auto;height:env(safe-area-inset-top,0px);background:var(--red)}
html{-webkit-text-size-adjust:100%}button,label{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#installer,#porte{position:fixed;z-index:30;inset:0;overflow:auto;background:var(--red);color:#fff;padding:calc(40px + env(safe-area-inset-top,0px)) 24px 40px}#installer>div,#porte>div{max-width:480px;margin:auto;display:grid;gap:20px}#installer img,#porte img{width:96px;height:96px;border-radius:22px}#installer ol{margin:0;padding-left:22px;display:grid;gap:12px;font-size:18px}#installer button,#porte button{background:#fff;color:#a50d26}#installer button.alt{background:#0003;color:#fff}
#porte{z-index:20}#porte[hidden]{display:none}#porte input{font-size:24px;letter-spacing:4px;text-align:center;text-transform:uppercase;background:#fff;color:#181214;min-height:56px;width:100%;box-sizing:border-box}#porte p{margin:0}#porte label{font-weight:600}
@media(min-width:900px){#nav{height:100vh}}
''')
(OUT / 'index.html').write_text('''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Suivi muscu</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="Carnet de musculation, repas et arts martiaux."><meta name="robots" content="noindex">
<meta name="theme-color" content="#c4122f"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Muscu"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icones/aigle-180.png"><link rel="icon" href="icones/aigle-192.png">
<link rel="stylesheet" href="polices/polices.css"><link rel="stylesheet" href="style.css">
</head><body>
<div id="app"><nav id="nav" aria-label="Rubriques"></nav><main id="main"><p class="attente" id="attente">Ouverture…</p></main></div>
<div id="timer" hidden></div><div id="toast" role="status" hidden></div><dialog id="dlg"></dialog>
<div id="installer" hidden><div><img src="icones/aigle-192.png" alt=""><h1>Installe l'appli sur ton téléphone</h1><p>Pas besoin de l'App Store. Elle marche ensuite sans internet.</p><ol id="etapes"></ol><button type="button" id="bInstaller" hidden>Installer</button><button type="button" class="alt" id="bNavigateur">Continuer dans le navigateur</button></div></div>
<form id="porte" hidden><div><img src="icones/aigle-192.png" alt=""><h1>Appli privée</h1><label for="codeAcces">Code d'accès</label><input id="codeAcces" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="20"><p id="errAcces" role="alert"></p><button id="bAcces">Entrer</button><p>Une seule fois par téléphone.</p></div></form>
<script>window.ACCES = ''' + (R / 'acces.json').read_text() + '''; window.FICHIERS = ''' + json.dumps(js) + ''';</script>
<script src="web.js"></script>
</body></html>
''')
(OUT / 'manifest.webmanifest').write_text(json.dumps({'name': 'Suivi muscu', 'short_name': 'Muscu', 'lang': 'fr', 'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#c4122f', 'theme_color': '#c4122f', 'icons': [{'src': f'icones/aigle-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': p} for n in (192, 512) for p in ('any', 'maskable')]}, ensure_ascii=False, indent=1))
fichiers = sorted(str(p.relative_to(OUT)) for p in OUT.rglob('*') if p.is_file())
v = hashlib.sha256(b''.join((OUT / f).read_bytes() for f in fichiers)).hexdigest()[:12]
(OUT / 'sw.js').write_text(f"const V = 'muscu-{v}', F = {json.dumps(['./'] + fichiers)};\n" + '''self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('muscu-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.open(V).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request).catch(() => caches.match('./')))); });
''')
(OUT / '.nojekyll').write_text('')
print(v, len(fichiers), 'fichiers')

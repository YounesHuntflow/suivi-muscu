"""Dessine le logo (haltère et ailes d'aigle) dans web/logo.svg."""
import pathlib
# Aile droite : grandes plumes superposées, de la plus basse à la plus haute, chacune (départ, courbe, pointe, retour)
PLUMES = [
 'M52 60C64 62 80 62 97 56C90 68 72 73 52 68Z',
 'M52 52C66 55 84 53 103 42C96 58 74 66 52 62Z',
 'M52 45C66 48 86 43 104 27C100 46 76 58 52 55Z',
 'M52 38C66 41 84 32 100 12C99 33 78 50 52 48Z',
 'M51 47C50 34 54 25 63 20C73 15 82 9 89 -2C93 14 84 31 69 37C61 40 55 42 51 47Z']
A = ''.join(f'<path d="{p}"/>' for p in PLUMES)
A = f'<g fill="#fff" stroke="#c4122f" stroke-width="2.6" stroke-linejoin="round">{A}</g>'
H = ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/>' for x, y, w, h, r in [(18,72,64,6.5,3),(30,59,9,32.5,3.4),(61,59,9,32.5,3.4),(21.8,64.5,6.8,21.5,2.8),(71.4,64.5,6.8,21.5,2.8)])
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#c4122f"/>
<g transform="translate(50 50) scale(.76) translate(-50 -45)">{A}<g transform="matrix(-1 0 0 1 100 0)">{A}</g><g stroke="#c4122f" stroke-width="5" stroke-linejoin="round">{H}</g><g fill="#fff">{H}</g></g></svg>'''
(pathlib.Path(__file__).parent / 'logo.svg').write_text(svg)

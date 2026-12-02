#!/usr/bin/env python3
"""Alinea words.json (tiempos de edge-tts) con el texto con puntuación y agrupa en líneas de subtítulo.
Salida: remotion/src/captions.json"""
import json, os, re, unicodedata
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
words = json.load(open(os.path.join(BASE, 'remotion/src/words.json')))
toks = open(os.path.join(BASE, 'tools/narracion.txt'), encoding='utf-8').read().split()
HL = {'2026', 'cuatro', 'meses', 'desempleo', '10', 'cinco', '2027', 'kast', 'crecimiento', 'seguridad', 'fiscal', 'frenó', 'imacec', '17', 'cuarta', 'minería', '7',
      'pib', '025', '075', 'empleo', 'desocupación', 'mujeres', '107', 'informalidad', '27', 'precios', 'petróleo', 'bencinas', 'inflación', '45', 'meta', '3',
      'tasa', 'subirla', 'cobre', 'peor', '2011', '14', 'dólar', '1046', 'histórico', 'reconstrucción', 'impuesto', '23', '2029', 'iva', 'viviendas', 'autónomo',
      'cierra', 'recuperación', '2', 'inversión', '8', 'riesgos', 'clave', '15', 'mejor', 'comentarios'}
def key(s): return re.sub(r'[^\w]', '', unicodedata.normalize('NFC', s)).lower()
assert len(toks) == len(words), (len(toks), len(words))
out = []
for tk, w in zip(toks, words):
    assert key(tk) == key(w['w']), (tk, w)
    disp = tk.replace('...', '…')
    out.append({'w': disp, 't': w['t'], 'e': round(w['t'] + w['d'], 3), 'hl': key(tk) in HL, 'brk': bool(re.search(r'[.,:?…]$', tk.replace('...', '…')))})
# fusiona "CO dos" -> "CO₂"
merged = []
for x in out:
    if x['w'] == '' and merged: merged[-1]['e'] = x['e']; merged[-1]['brk'] = x['brk']; continue
    merged.append(x)
lines, i = [], 0
for row in open(os.path.join(BASE, 'tools/lineas.txt'), encoding='utf-8').read().strip().split('\n'):
    n = len(row.split()); lines.append(merged[i:i + n])
    assert [y['w'] for y in lines[-1]] == row.split(), (row, [y['w'] for y in lines[-1]])
    i += n
assert i == len(merged)
caps = []
for i, ln in enumerate(lines):
    nxt = lines[i + 1][0]['t'] if i + 1 < len(lines) else ln[-1]['e'] + 1.5
    caps.append({'start': ln[0]['t'], 'end': round(min(nxt, ln[-1]['e'] + .6), 3), 'words': ln})
json.dump(caps, open(os.path.join(BASE, 'remotion/src/captions.json'), 'w'), ensure_ascii=False, indent=0)
for c in caps: print(c['start'], ' '.join(w['w'] for w in c['words']))

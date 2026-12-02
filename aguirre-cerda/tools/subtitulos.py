#!/usr/bin/env python3
"""Alinea words.json (tiempos de edge-tts) con el texto con puntuación y agrupa en líneas de subtítulo.
Salida: remotion/src/captions.json"""
import json, os, re, unicodedata
import sys
PARTE = sys.argv[1] if len(sys.argv) > 1 else '1'
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
words = json.load(open(os.path.join(BASE, f'remotion/src/words{PARTE}.json')))
toks = open(os.path.join(BASE, f'tools/narracion{PARTE}.txt'), encoding='utf-8').read().split()
HL = {'don', 'tinto', 'recordados', 'pedro', 'aguirre', 'cerda', '1879', 'pocuro', 'andes', 'campesina', 'huérfano', 'profesor', 'abogado', 'maestro', '1918',
      'instrucción', 'pública', 'punta', 'arenas', 'gabriela', 'mistral', 'morena', 'viñas', '1938', 'frente', 'popular', 'pan', 'techo', 'abrigo', 'cuatro', 'mil',
      'dos', 'terremoto', 'barco', 'refugiados', 'antártica', 'sígueme',
      'mes', 'mortífero', 'chillán', '24', 'enero', '1939', 'miles', 'ruinas', 'corfo', 'endesa', 'enap', 'cap', 'winnipeg', 'valparaíso', 'españoles', 'pablo', 'neruda',
      '1940', 'territorio', 'chileno', 'antártico', 'gobernar', 'educar', 'cientos', 'escuelas', 'tuberculosis', 'noviembre', '1941', 'mandato', 'calles', 'comentarios'}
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
for row in open(os.path.join(BASE, f'tools/lineas{PARTE}.txt'), encoding='utf-8').read().strip().split('\n'):
    n = len(row.split()); lines.append(merged[i:i + n])
    assert [y['w'] for y in lines[-1]] == row.split(), (row, [y['w'] for y in lines[-1]])
    i += n
assert i == len(merged)
caps = []
for i, ln in enumerate(lines):
    nxt = lines[i + 1][0]['t'] if i + 1 < len(lines) else ln[-1]['e'] + 1.5
    caps.append({'start': ln[0]['t'], 'end': round(min(nxt, ln[-1]['e'] + .6), 3), 'words': ln})
json.dump(caps, open(os.path.join(BASE, f'remotion/src/captions{PARTE}.json'), 'w'), ensure_ascii=False, indent=0)
for c in caps: print(c['start'], ' '.join(w['w'] for w in c['words']))

#!/usr/bin/env python3
"""Genera captionsN.json (subtítulos palabra a palabra) a partir de segmentos de voz medidos con silencedetect.
Uso: python3 subtitulos.py 3   (lee SEGMENTOS[N] de este archivo)"""
import json, os, sys

# (línea, inicio_voz_seg, fin_voz_seg, texto, palabras_resaltadas)
SEGMENTOS = {
  3: [
    (0, .61, 1.95, 'Dio un paso hacia mí.', {'paso', 'mí.'}),
    (1, 3.40, 5.13, 'Sentí un frío helado…', {'frío', 'helado…'}),
    (1, 5.64, 6.33, 'en la nuca.', {'nuca.'}),
    (2, 7.40, 9.71, 'Retrocedí un paso hacia la puerta…', {'puerta…'}),
    (2, 10.63, 12.76, 'pero él dio un paso hacia adelante,', {'él', 'adelante,'}),
    (2, 13.35, 14.96, 'pegando su nariz al vidrio…', {'nariz', 'vidrio…'}),
    (2, 15.37, 16.39, 'desde el otro lado.', {'otro', 'lado.'}),
    (3, 17.60, 18.78, 'Apagué la luz de golpe…', {'golpe…'}),
    (3, 19.10, 20.06, 'y cerré con llave.', {'llave.'}),
    (9, 20.90, 21.50, 'toc…', set()),
    (9, 21.80, 22.40, 'toc…', set()),
    (4, 23.40, 25.87, '¿Tu baño tiene llave por fuera?', {'llave', 'por', 'fuera?'}),
  ],
}

n = int(sys.argv[1]); segs = SEGMENTOS[n]; out = []
for i, (line, s, e, text, hl) in enumerate(segs):
    words = text.split(); w8 = [len(w) + 2 for w in words]; tot = sum(w8); acc = 0; ws = []
    for w, k in zip(words, w8):
        ws.append({'w': w, 't': round(s + (e - s) * acc / tot, 3), 'hl': w in hl}); acc += k
    nxt = segs[i + 1][1] if i + 1 < len(segs) else e + 4
    end = min(nxt - .05, e + 1.1) if line != 4 else e + 4
    if line == 9: end = e + .3
    out.append({'line': line, 'start': s, 'end': round(end, 3), 'words': ws})
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'remotion', 'src', f'captions{n}.json')
json.dump(out, open(dst, 'w'), ensure_ascii=False, indent=0); print('ok', dst, len(out))

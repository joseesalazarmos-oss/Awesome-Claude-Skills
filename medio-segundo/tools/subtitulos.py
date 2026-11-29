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
  4: [
    (0, .52, 1.86, 'Estaba empañado…', {'empañado…'}),
    (0, 2.54, 3.24, 'por dentro.', {'por', 'dentro.'}),
    (1, 4.10, 5.36, 'Esta mañana entré…', set()),
    (1, 5.69, 6.70, 'con el sol afuera.', {'sol'}),
    (2, 7.70, 10.21, 'El espejo estaba empañado por dentro…', {'por', 'dentro…'}),
    (2, 11.17, 14.00, 'con la marca de dos manos presionando el cristal.', {'dos', 'manos'}),
    (2, 15.05, 16.00, 'Lo limpié por fuera.', {'fuera.'}),
    (2, 16.64, 17.90, 'Las marcas seguían ahí.', {'seguían', 'ahí.'}),
    (3, 19.31, 20.11, 'Y alguien…', {'alguien…'}),
    (3, 20.53, 21.82, 'había escrito algo.', {'escrito'}),
    (4, 25.52, 29.42, '¿Qué harías tú? ¿Dejarlo dentro… o escucharlo?', {'dentro…', 'escucharlo?'}),
    (9, 30.56, 32.60, '(déjame… salir)', set()),
  ],
  5: [
    (0, .45, 2.10, 'Esta es la última vez…', {'última'}),
    (0, 2.41, 3.24, 'que te lo cuento.', set()),
    (1, 4.25, 5.92, 'Tapé todos los espejos…', {'todos', 'espejos…'}),
    (1, 6.29, 7.00, 'de la casa.', set()),
    (2, 10.78, 11.69, 'Pero olvidé…', {'olvidé…'}),
    (2, 12.13, 12.60, 'uno.', {'uno.'}),
    (3, 17.73, 18.85, 'Ya no necesita…', set()),
    (3, 19.01, 20.04, 'un espejo.', {'espejo.'}),
    (9, 24.62, 26.80, '(medio… segundo)', set()),
    (4, 28.05, 29.83, 'Bloquea tu pantalla ahora.', {'Bloquea', 'pantalla'}),
    (4, 30.75, 33.07, '¿Tu reflejo… tardó medio segundo?', {'medio', 'segundo?'}),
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

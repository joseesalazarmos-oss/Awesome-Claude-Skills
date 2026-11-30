#!/usr/bin/env python3
"""Subtítulos palabra a palabra para "Pipo y la manzana más grande" (tiempos medidos con silencedetect)."""
import json, os
# (quién, inicio, fin, texto, palabras resaltadas)
SEG = [
  ('pipo', .30, 1.25, '¡Wow!', {'¡Wow!'}),
  ('pipo', 1.58, 3.85, '¡Miren! ¡La manzana más grande del bosque!', {'manzana', 'grande'}),
  ('narr', 4.30, 5.87, 'Pipo, el osito,', {'Pipo,'}),
  ('narr', 6.44, 8.28, 'encontró una manzana roja…', {'roja…'}),
  ('narr', 9.06, 11.0, '¡enorme y brillante!', {'enorme', 'brillante!'}),
  ('pipo', 11.4, 12.7, '¡Es toda para mí!', {'mí!'}),
  ('pipo', 12.9, 14.4, '¡Toda, toda, toda!', set()),
  ('narr', 14.8, 15.72, 'Pero entonces…', set()),
  ('narr', 16.33, 17.96, 'se escuchó un ruidito.', {'ruidito.'}),
  ('narr', 18.62, 19.48, '¡Grrrr!', {'¡Grrrr!'}),
  ('lila', 19.9, 21.74, 'Ay… tengo mucha hambre.', {'hambre.'}),
  ('lila', 22.02, 24.1, 'Hoy no encontré nada para comer.', {'nada'}),
  ('narr', 24.7, 26.34, 'Pipo miró su manzana…', {'manzana…'}),
  ('narr', 27.2, 28.22, 'y miró a Lila.', {'Lila.'}),
  ('narr', 29.39, 31.3, '¿Tú qué harías?', {'¿Tú', 'harías?'}),
  ('pipo', 31.6, 32.15, '¡Lila!', set()),
  ('pipo', 32.65, 33.8, '¡Vamos a compartirla!', {'compartirla!'}),
  ('narr', 34.2, 36.33, 'Pipo partió la manzana en dos.', {'dos.'}),
  ('narr', 37.0, 38.36, '¡Una mitad para Pipo…', {'Pipo…'}),
  ('narr', 39.22, 41.0, 'y una mitad para Lila!', {'Lila!'}),
  ('lila', 41.4, 44.56, '¡Gracias, Pipo! ¡Eres mi mejor amigo!', {'¡Gracias,', 'amigo!'}),
  ('narr', 45.0, 46.23, 'Y comer juntos…', {'juntos…'}),
  ('narr', 46.86, 48.79, '¡fue mucho más divertido!', {'divertido!'}),
  ('narr', 49.3, 50.73, 'Recuerda, amiguito:', set()),
  ('narr', 51.24, 53.22, '¡compartir nos hace felices!', {'compartir', 'felices!'}),
  ('narr', 54.04, 56.38, '¿Con quién vas a compartir tú hoy?', {'compartir'}),
  ('pipo', 57.0, 58.4, '¡Adiós, amiguitos!', {'amiguitos!'}),
]
out = []
for i, (who, s, e, text, hl) in enumerate(SEG):
    words = text.split(); w8 = [len(w) + 2 for w in words]; tot = sum(w8); acc = 0; ws = []
    for w, k in zip(words, w8):
        ws.append({'w': w, 't': round(s + (e - s) * acc / tot, 3), 'hl': w in hl}); acc += k
    nxt = SEG[i + 1][1] if i + 1 < len(SEG) else e + 1.5
    out.append({'who': who, 'start': s, 'end': round(min(nxt - .05, e + 1.0), 3), 'words': ws})
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'remotion', 'src', 'captions.json')
json.dump(out, open(dst, 'w'), ensure_ascii=False, indent=0); print('ok', len(out))

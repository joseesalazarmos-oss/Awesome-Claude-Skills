#!/usr/bin/env python3
"""Narración con voz neuronal es-MX (edge-tts) + marcas de tiempo por palabra.
Salida: voces/narracion.mp3 y remotion/src/words.json"""
import asyncio, json, os, sys
import certifi
if os.path.exists('/root/.ccr/ca-bundle.crt'):
    certifi.where = lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
VOZ = sys.argv[1] if len(sys.argv) > 1 else 'es-MX-JorgeNeural'
RATE = sys.argv[2] if len(sys.argv) > 2 else '+0%'
PARTE = sys.argv[3] if len(sys.argv) > 3 else '1'
TEXTO = open(os.path.join(BASE, 'tools', f'narracion{PARTE}.txt'), encoding='utf-8').read().strip()

async def main():
    c = edge_tts.Communicate(TEXTO, VOZ, rate=RATE, boundary='WordBoundary')
    words = []
    with open(os.path.join(BASE, 'voces', f'narracion{PARTE}.mp3'), 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                parts = ch['text'].split(); t0 = ch['offset'] / 1e7; dd = ch['duration'] / 1e7 / len(parts)
                for k, pw in enumerate(parts):
                    words.append({'w': pw, 't': round(t0 + k * dd, 3), 'd': round(dd, 3)})
    json.dump(words, open(os.path.join(BASE, 'remotion', 'src', f'words{PARTE}.json'), 'w'), ensure_ascii=False, indent=0)
    print(len(words), 'palabras; última en', words[-1])
asyncio.run(main())

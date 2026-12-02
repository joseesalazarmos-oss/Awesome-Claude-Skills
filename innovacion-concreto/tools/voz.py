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
TEXTO = open(os.path.join(BASE, 'tools', 'narracion.txt'), encoding='utf-8').read().strip()

async def main():
    c = edge_tts.Communicate(TEXTO, VOZ, rate=RATE, boundary='WordBoundary')
    words = []
    with open(os.path.join(BASE, 'voces', 'narracion.mp3'), 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                words.append({'w': ch['text'], 't': round(ch['offset'] / 1e7, 3), 'd': round(ch['duration'] / 1e7, 3)})
    json.dump(words, open(os.path.join(BASE, 'remotion', 'src', 'words.json'), 'w'), ensure_ascii=False, indent=0)
    print(len(words), 'palabras; última en', words[-1])
asyncio.run(main())

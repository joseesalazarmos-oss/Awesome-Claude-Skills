#!/usr/bin/env python3
"""Monitor de errores de precio de iPhone nuevos en Chile (fuente: API pública de SoloTodo, que compara
las principales tiendas chilenas). Avisa cuando un iPhone 15, 16, 17 o 18 NUEVO (sin el 16e) aparece publicado bajo el umbral.

Uso: python3 monitor_iphone.py [--umbral 600000] [--todos]
  --todos  muestra todos los hallazgos, no solo los nuevos desde la última revisión.
Excluye ofertas atadas a planes de telefonía (el precio inicial no es el precio del equipo) y productos usados/reacondicionados.
Guarda en estado.json lo ya avisado para no repetir alertas (vuelve a avisar si el precio baja todavía más)."""
import json, os, re, sys, time, urllib.parse, urllib.request

API = 'https://publicapi.solotodo.com'
MODELOS = (15, 16, 17, 18)
DIR = os.path.dirname(os.path.abspath(__file__))
ESTADO = os.path.join(DIR, 'estado.json')
UA = {'User-Agent': 'Mozilla/5.0 (monitor de precios)'}

def get(url, intentos=3):
    for i in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return json.load(r)
        except Exception as e:
            if i == intentos - 1: raise
            time.sleep(3 * (i + 1))

def productos():
    out = {}
    for n in MODELOS:
        page = 1
        while True:
            q = urllib.parse.urlencode({'search': f'iphone {n}', 'page_size': 100, 'page': page})
            d = get(f'{API}/categories/6/browse/?{q}')
            for b in d['results']:
                for pe in b['product_entries']:
                    p = pe['product']; name = p['name']
                    if re.match(rf'^Apple iPhone {n}\b', name) and not re.match(r'^Apple iPhone 16e\b', name) and 'reacondicionado' not in name.lower():   # el 16e queda excluido (pedido del usuario)
                        out[p['id']] = name
            if len(d['results']) < 100: break
            page += 1
    return out

def tiendas():
    return {s['id']: s['name'] for s in get(f'{API}/stores/?page_size=500')}

def ofertas(ids):
    res = []
    ids = list(ids)
    for i in range(0, len(ids), 40):
        q = '&'.join(f'ids={x}' for x in ids[i:i + 40])
        url = f'{API}/products/available_entities/?{q}&page_size=200'
        while url:
            d = get(url)
            res.extend(d['results'])
            url = d.get('next')
    return res

def main():
    umbral = 600000
    if '--umbral' in sys.argv: umbral = int(sys.argv[sys.argv.index('--umbral') + 1])
    todos = '--todos' in sys.argv
    prods = productos(); st = tiendas()
    hallazgos = []
    for r in ofertas(prods):
        pname = r['product']['name']
        for e in r['entities']:
            reg = e.get('active_registry') or {}
            if not reg.get('is_available') or e.get('cell_plan') or e.get('currency') != 1: continue
            if e.get('condition') != 'https://schema.org/NewCondition': continue
            nombre = (e.get('name') or '').lower()
            if any(w in nombre for w in ('reacondicionado', 'usado', 'seminuevo', 'refurb', 'open box', 'outlet', 'certificado', 'carcasa', 'funda', 'case', 'lamina', 'mica')): continue
            precio = min(float(reg['offer_price']), float(reg['normal_price']))
            if precio <= 0 or precio >= umbral: continue
            hallazgos.append({'id': e['id'], 'producto': pname, 'publicacion': e.get('name'), 'tienda': st.get(e['store'], str(e['store'])),
                              'precio': int(precio), 'precio_normal': int(float(reg['normal_price'])), 'link': e.get('external_url'),
                              'solotodo': f"https://www.solotodo.cl/products/{r['product']['id']}"})
    estado = json.load(open(ESTADO)) if os.path.exists(ESTADO) else {}
    nuevos = [h for h in hallazgos if todos or str(h['id']) not in estado or h['precio'] < estado[str(h['id'])]]
    for h in hallazgos: estado[str(h['id'])] = min(h['precio'], estado.get(str(h['id']), 10 ** 12))
    json.dump(estado, open(ESTADO, 'w'), ensure_ascii=False, indent=1)
    print(json.dumps({'revisado': time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime()), 'productos_revisados': len(prods), 'umbral': umbral,
                      'bajo_umbral_total': len(hallazgos), 'nuevos': sorted(nuevos, key=lambda h: h['precio'])}, ensure_ascii=False, indent=1))

if __name__ == '__main__':
    main()

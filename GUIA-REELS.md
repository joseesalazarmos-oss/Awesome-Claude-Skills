# Guía de producción de reels (serie Historia / Economía de Chile)

Resumen del flujo usado en cada video, para retomarlo en cualquier sesión.

## Carpetas (una por video)
`<tema>/` contiene:
- el `.mp4` final;
- `guion.md`, con una tabla de tiempos, imagen y narración, más los datos y fuentes;
- `descripciones.md`, con las descripciones de TikTok y YouTube Shorts (también se suman a `descripciones-redes.md`, en la raíz);
- `tools/`: `voz.py`, `subtitulos.py`, `banda_sonora.py`, `narracion.txt`, `lineas.txt` y, si hay mapa, `mapa.mjs`;
- `voces/narracion.mp3`;
- `remotion/`: `src/Reel.tsx` (escenas), `src/ui.tsx` (componentes comunes), `src/captions.json` / `words.json`, `public/mix.wav`.

Videos hechos: innovacion-concreto, presidentes-chile, presidentes-dos-mandatos, presidentes-huelgas, balmaceda, aguirre-cerda (2 partes: Parte1/Parte2), poderes-del-estado, simbolos-presidente, constitucion, primera-junta, economia-chile-2026, monedas-chile, codelco-2026, paro-camioneros.

## Pasos
1. **Datos:** si el tema es actual o tiene fechas y cifras, verificar con búsqueda web y anotar las fuentes en `guion.md`. Tono neutral en temas políticos; sobrio en temas con víctimas.
2. **Guion:** gancho en los primeros 5 s y CTA al final con una pregunta para comentarios. Duración: 50–60 s, o lo que se pida (p. ej., 2 min).
3. **Voz:** `python3 tools/voz.py es-CL-LorenzoNeural <rate> [parte]` (edge-tts, voz chilena gratuita; ElevenLabs no tenía créditos). Ajustar `rate` (−7 % a +7 %) para cuadrar la duración. Genera `words.json` con tiempos por palabra.
4. **Subtítulos:** escribir los cortes en `tools/lineas.txt` (una línea por subtítulo, mismas palabras que la narración) y ajustar `HL` (palabras resaltadas) en `subtitulos.py`. Luego `python3 tools/subtitulos.py`.
5. **Banda sonora:** `python3 tools/banda_sonora.py`, con música sintetizada y efectos por tiempos, mezclada con la voz (ducking) a cerca de −14 LUFS → `remotion/public/mix.wav`.
6. **Mapas** (opcional): `node tools/mapa.mjs <dir con world-atlas, topojson-client y d3-geo> remotion/src/mapa.json` (Natural Earth 1:50m).
7. **Animación:** escenas en `Reel.tsx`, con tiempos tomados de `words.json`. Usar `ui.tsx` (Background, Scene, Chip, Medallion, Captions, pop, r).
8. **Revisión:**
   - render de borrador: `npx remotion render src/index.ts Reel out/draft.mp4 --scale=0.5`;
   - extraer de 20 a 30 fotogramas a una hoja de contacto y corregir solapes, textos cortados y primeros fotogramas vacíos.
9. **Final:** `npx remotion render src/index.ts Reel ../<nombre>.mp4 --crf=18`.
10. **Entrega:** `guion.md` + `descripciones.md`, commit y push a la rama de trabajo, y enviar el video.

`node_modules` es un symlink a `innovacion-concreto/remotion/node_modules` (Remotion 4.0.547), ignorado por git.

## Estilo de la serie
- Fondo azul noche con estrellas, colores de la bandera, dorado y franja tricolor abajo.
- Medallones con iniciales en vez de retratos.
- Subtítulos palabra a palabra en la zona y≈1360–1560.
- Contenido entre y≈200 y 1300 (zona segura de TikTok/IG).

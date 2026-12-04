---
name: pdoom-video
description: Código fuente completo de un videoclip generativo hecho solo con código (TypeScript + three.js) con tipografía karaoke sincronizada palabra por palabra, análisis de audio (tempo, beats, secciones, onsets con Demucs/Whisper/alineación forzada), timeline anclada a la letra y al beat, post-procesado (bloom, halation, grano) y render offline a 1080p60/4K60 con Chrome headless + ffmpeg. Úsala cuando el usuario quiera un lyric video, un videoclip sincronizado a una canción, subtítulos karaoke animados, o sincronizar animación con el beat de una pista.
---

# P(doom) Video

Fuente: [mexicat/pdoom-video](https://github.com/mexicat/pdoom-video) (código MIT). Video: https://www.youtube.com/watch?v=5EoO5413dBY

## Qué hay en `upstream/`

- `docs/TREATMENT.md` — concepto, biblia de estilo y tratamiento plano a plano.
- `docs/ENGINE.md` — el motor y la API de escenas.
- `analysis/` — herramientas Python (uv) para separar stems, alinear la letra palabra a palabra y sacar beats/secciones/onsets (`align.py`, `analyze.py`).
- `data/audio.json`, `data/lyrics.json` — ejemplo del formato de tiempos que produce el análisis.
- `app/` — el renderizador (bun + Vite + three.js): `src/engine/`, `src/scenes/`, `src/timeline.ts`, `scripts/render.ts`.

**No se copiaron** la canción (`audio/pdoom.mp3`), la letra original (`lyrics/`) ni `app/public/` (fuentes y planchas, ~16 MB): la canción no es del autor del repo. Para reutilizar el motor usa tu propia pista y tu letra.

## Cómo usarla para un videoclip propio

1. Pon tu pista y la letra; corre `analysis/` para obtener `audio.json` (BPM, beats, secciones) y `lyrics.json` (tiempos por palabra).
2. Escribe el tratamiento siguiendo el modelo de `docs/TREATMENT.md`.
3. Crea escenas en `app/src/scenes/` y ancla las ventanas en `app/src/timeline.ts` a líneas de la letra, ajustadas a la rejilla de beats.
4. Previsualiza (`cd app && bun install && bunx vite`) y renderiza con `scripts/render.ts`. Cada fotograma es función determinista del tiempo, así que preview y render son idénticos.
5. Necesitarás fuentes en `app/public/fonts/` (Archivo, IBM Plex Mono, Cormorant Garamond o las tuyas).

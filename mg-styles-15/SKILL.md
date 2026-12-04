---
name: mg-styles-15
description: Biblioteca de 15 estilos de motion graphics (flat vector, line art, isométrico 2.5D, render 3D, cel boil frame a frame, collage, líquido, morph, Bauhaus, synthwave, HUD cyberpunk, sticker explainer y más), cada uno con su prompt completo para que Claude haga un video de 10 s escrito en código (SVG/Canvas/WebGL/Three.js, audio sintetizado en Python, render con Chrome headless + ffmpeg) y una rúbrica para autoevaluarlo. Úsala cuando el usuario pida un video o reel de motion graphics en un estilo concreto, quiera elegir un estilo de animación, o pida "un prompt para un video de MG".
---

# MG Styles 15

Fuente: [Vincentwei1021/mg-styles-15](https://github.com/Vincentwei1021/mg-styles-15) (MIT). Galería con todos los videos: https://vincentwei1021.github.io/mg-styles-15/

## Qué hay en `upstream/`

- `prompts/NN-estilo.md` — el prompt completo de cada uno de los 15 estilos (incluye notas de estilo).
- `template.md` — plantilla para escribir el prompt de un estilo nuevo.
- `rubric.md` — rúbrica con la que un segundo revisor puntúa el video (úsala para autocriticar antes de entregar).
- `harness/` — el arnés de render: cada película es una página web que expone `window.renderAt(t)`; Chrome headless captura cada fotograma y ffmpeg une imagen y audio.
- `README.md` — explicación del método y lista de estilos.

## Cómo usarla

1. Ayuda al usuario a elegir estilo leyendo los encabezados de `upstream/prompts/` (o el README).
2. Lee el prompt del estilo elegido y adáptalo al tema del usuario (marca, historia, duración, formato 9:16 si es para reels/TikTok).
3. Construye la película como página HTML con `renderAt(t)` determinista, el audio con un `audio.py` sincronizado a los mismos cues, y renderiza con Chrome headless + ffmpeg (ver `upstream/harness/`).
4. Revisa el resultado con `upstream/rubric.md` y haz al menos una ronda de correcciones antes de entregar.

Los videos de demostración y el código fuente de cada demo (~500 MB) no se copiaron; si necesitas ver cómo se resolvió una técnica, clona el repo original y mira `demos/<estilo>/`.

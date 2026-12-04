---
name: pdoom-video-heibel
description: Código fuente de un videoclip pintado a mano (p5.js + p5.brush) de 2:36 para la canción "I'm Upping My P(doom)", donde el modelo generó todo - storyboard plano a plano, guía de estilo para subagentes en paralelo, nueve capítulos de escenas, personajes, props y timeline sincronizada a la letra - renderizado en Chrome headless + ffmpeg. Úsala cuando el usuario quiera un videoclip o lyric video animado largo con estilo de pincel/acuarela, quiera ver cómo dividir un video largo en capítulos y repartirlo entre subagentes, o necesite un ejemplo de STORYBOARD.md y ANIMATION_GUIDE.md reales.
---

# PDoomVideo (John Heibel)

Fuente: [JohnHeibel/PDoomVideo](https://github.com/JohnHeibel/PDoomVideo). Video: https://youtu.be/8j-hR4fJywU

Es la versión pintada a mano del mismo videoclip que `pdoom-video` (que usa three.js y tipografía karaoke). De este proyecto salió después el kit `claude-animation-base`, más general y fiable: para videos nuevos, empieza por ese kit y usa este como referencia.

El repositorio **no trae archivo de licencia** e incluye la canción, que no es del autor, así que no se copió aquí. Descárgalo cuando haga falta:

```sh
git clone --depth 1 https://github.com/JohnHeibel/PDoomVideo ~/pdoomvideo
```

## Qué contiene

- `STORYBOARD.md` — el plan plano a plano que escribió el modelo: un buen modelo de storyboard para videos largos.
- `ANIMATION_GUIDE.md` — la guía de estilo y de código con la que el modelo instruyó a los subagentes que trabajaron en paralelo.
- `src/ch/c01…c09_*.js` — los nueve capítulos, un archivo cada uno.
- `src/` — código compartido: el personaje, los personajes invitados, props, letra (`lyrics.js`) y timeline.
- `studio.html` (lienzo p5.js + p5.brush) y `render.mjs` (render en Chrome headless + ffmpeg).
- `legacy/` — la primera generación del video.

## Cómo usarla

1. Clona el repo (arriba) y lee `STORYBOARD.md` y `ANIMATION_GUIDE.md`.
2. Para un video largo propio: escribe primero tu storyboard con esa estructura, divide el video en capítulos y, si hay subagentes, dale a cada uno un capítulo y una guía común como `ANIMATION_GUIDE.md`.
3. Sincroniza las escenas con la letra igual que `src/lyrics.js` y `src/timeline.js`, usando tu propia canción.
4. Renderiza: `npm install`, luego `node render.mjs --frames=0:<duración> --workers=4` y `node render.mjs --encode --out=out/video.mp4` (en Linux pasa `--chrome=<ruta>`).
5. El personaje es Clawd, de Anthropic: para tus videos usa un personaje propio.

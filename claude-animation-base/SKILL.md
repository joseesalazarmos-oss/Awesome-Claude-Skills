---
name: claude-animation-base
description: Kit para animar un personaje dibujado a mano (estilo acuarela/pincel) con p5.js + p5.brush y renderizarlo a MP4, con hoja de 31 emociones actuadas, hoja de vistas del personaje y una guía de animación (ANIMATION_GUIDE.md) que el modelo sigue - storyboard primero, plano a plano, contact sheets para autorrevisión, transiciones siempre. Úsala cuando el usuario quiera un corto o reel animado con un personaje expresivo, una animación tipo cartoon pintado a mano, o pida animar emociones de un personaje.
---

# Claude Animation Base

Fuente: [JohnHeibel/ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase) (MIT). Basado en el código del videoclip *I'm Upping My P(doom)* (ver la skill `pdoom-video`).

## Cómo usarla

1. Copia `upstream/` a una carpeta de proyecto nueva y ejecuta `npm install` (necesita Node.js, Google Chrome/Chromium y ffmpeg).
2. **Lee `upstream/ANIMATION_GUIDE.md` completo antes de animar**: ahí están las reglas (hecho a mano, vivo, una sola pieza, sin texto, transiciones siempre, que pase algo en cada escena) y cómo usar emociones y vistas.
3. Haz el storyboard, luego construye escena a escena en `src/scenes/`. Revisa con contact sheets y `studio.html` (`?loop=emotions` o `?loop=views` para ver las hojas del personaje).
4. Renderiza: `node render.mjs --clip --out=out/video.mp4`. Sin GPU usa `--soft-gl` y evita los rellenos de acuarela (son lentos).

## Personaje

El personaje que trae el kit es Clawd, la mascota de Anthropic: su diseño y nombre son de Anthropic. Para videos propios (por ejemplo, para redes) sustituye el personaje por uno tuyo usando `src/clawd.js` y `src/sheets.js` como plantilla.

`docs/` trae las hojas de emociones y vistas en JPG; el WebP animado (6 MB) no se copió.

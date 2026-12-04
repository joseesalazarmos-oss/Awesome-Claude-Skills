---
name: awesome-opus5-5-videos
description: Colección de 703 prompts de videos virales hechos con Claude Opus 5.5 escribiendo código (motion graphics, explainers, escenas 3D, juegos interactivos), cada uno con enlace al post original del creador y metadatos en data/videos.json. Úsala cuando el usuario quiera inspiración o un prompt probado para un video, busque ejemplos de un tipo de animación concreto, o pida "un prompt como el de tal video viral".
---

# Awesome Opus 5.5 Videos

Fuente: [yihui-dev/awesome-opus5-5-videos](https://github.com/yihui-dev/awesome-opus5-5-videos) (MIT). Galería con remakes: https://skillry.dev/ai-videos/opus-5-5

## Qué hay en `upstream/`

- `prompts/<autor>-<id>.md` — 703 prompts (uno por video), con el texto que compartió el creador o su post original.
- `data/videos.json` — índice con categoría, autor, enlace y título de cada video. Úsalo para filtrar.
- `README.md` — los 100 destacados agrupados por categoría (Motion graphics, Explainers, 3D scenes, Games & interactive) y cómo usar un prompt.

## Cómo usarla

1. Busca en `upstream/data/videos.json` (o con `grep -ril "<tema>" upstream/prompts/`) los videos cercanos a lo que pide el usuario.
2. Lee 2–3 prompts candidatos y elige o combina.
3. Adapta el prompt al tema, idioma y formato del usuario y ejecútalo pidiendo que la animación se escriba como código (HTML/Canvas/SVG/Three.js) y se renderice a MP4.
4. Cita al creador original si el resultado se publica.

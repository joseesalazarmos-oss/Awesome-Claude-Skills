---
name: opus-video-prompts
description: Recopilación de 18 prompts completos y 54 casos públicos de videos hechos por Claude escribiendo código (lanzamiento de startup, showreel de 15 s, explainer de negocio, explainer de transformers, receta animada, zoom de habitación a quarks, promo de app con Remotion, video de producto premium, pixel art, isla prehistórica en Three.js, etc.) con notas de cómo escribir el prompt. Úsala cuando el usuario busque un prompt de partida para un video hecho con Claude, quiera ver qué técnica usar (Canvas, p5.js, Three.js, Remotion, Manim, Blender) o pida ejemplos de prompts de video.
---

# Opus Video Prompts

Fuente: [joeseesun/opus-video-prompts](https://github.com/joeseesun/opus-video-prompts) (en chino, con prompts en inglés y chino).

Ese repositorio **no publica licencia**, así que su contenido no se copió aquí. Descárgalo cuando haga falta:

```sh
git clone --depth 1 https://github.com/joeseesun/opus-video-prompts ~/opus-video-prompts
```

## Qué contiene

- `prompts/01-…18-*.md` — 18 prompts completos, cada uno con enlace al post original del autor.
- `cases.json` — los 54 casos (autor, enlace, técnica, si publicó el prompt).
- `README.md` — guía rápida, tabla de prompts, técnicas y "lecciones de escritura".

## Cómo usarla

1. Clona el repo (arriba) y lee el README para elegir un prompt cercano a lo que pide el usuario.
2. Traduce/adapta el prompt al tema, idioma (español latino) y formato del usuario.
3. Flujo típico: Claude escribe el código que dibuja cada fotograma → Chrome headless captura → ffmpeg une → audio con Web Audio o Python, voz con TTS.
4. Recuerda: este método destaca en motion graphics, animación de línea/acuarela, explainers y lyric videos; no en imagen realista de personas.

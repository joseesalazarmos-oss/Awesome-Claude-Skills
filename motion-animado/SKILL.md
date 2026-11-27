---
name: motion-animado
description: Diseña e implementa animaciones y motion graphics para interfaces y web con criterio de motion designer — transiciones, microinteracciones, animaciones de entrada, scroll, loaders, logos e ilustraciones SVG animadas, hero animados y secuencias con timeline. Cubre CSS (transitions, keyframes, View Transitions), Web Animations API, GSAP (ScrollTrigger, timelines) y Framer Motion / Motion para React, con curvas de easing, duraciones, coreografía, rendimiento a 60 fps y prefers-reduced-motion. Úsala siempre que el usuario pida animar algo, dar "vida", movimiento, fluidez o "efecto wow" a una página o componente, mencione animación, motion, transición, easing, hover animado, parallax, scroll animado, GSAP, Framer Motion, Lottie o keyframes, o diga que algo se ve estático, brusco o poco pulido — aunque no use la palabra "animación".
---

# Motion animado

El buen motion no decora: **explica**. Muestra de dónde viene algo, a dónde va, qué cambió y qué se puede tocar. Esta skill te da el criterio (qué animar, cómo y cuánto) y los patrones de implementación para hacerlo bien a la primera.

## Flujo de trabajo

1. **Entiende el propósito.** Antes de escribir código, decide qué comunica cada animación: feedback (respondí a tu clic), orientación (este panel salió de ese botón), jerarquía (mira esto primero), estado (cargando, éxito, error) o marca/expresión (hero, logo). Si una animación no cumple ningún propósito, sobra.
2. **Elige la herramienta más simple que sirva** (ver tabla abajo).
3. **Define el lenguaje de motion** antes de animar piezas sueltas: 2–3 duraciones y 2–3 curvas como tokens, reutilizados en todo. La coherencia es lo que hace que algo se sienta "diseñado".
4. **Implementa** animando solo `transform` y `opacity` (y `filter`/`clip-path` con moderación).
5. **Respeta `prefers-reduced-motion`** — siempre.
6. **Verifica**: si puedes, abre la página en un navegador (Playwright) y captura varios fotogramas o graba un vídeo corto para comprobar el timing real; revisa que no haya saltos de layout ni parpadeos.

## Elegir herramienta

| Necesidad | Herramienta |
|---|---|
| Hover, focus, estados, entrada simple | **CSS transitions / @keyframes** |
| Cambios de vista/página, morph entre estados del DOM | **View Transitions API** (con fallback) |
| Animación disparada por JS sin librerías, control de play/pause | **Web Animations API** (`element.animate`) |
| Revelar al hacer scroll (simple) | `IntersectionObserver` + clases CSS, o CSS `animation-timeline: view()` |
| Secuencias complejas, scroll narrativo, pinning, SVG, texto por letras | **GSAP** (+ ScrollTrigger) |
| Proyecto React: layout animado, montaje/desmontaje, gestos, drag | **Motion / Framer Motion** |
| Animaciones de After Effects ya hechas | **Lottie** |

Si el proyecto ya usa una librería, úsala en lugar de añadir otra. Para librerías desde CDN, fija versión exacta.

Lee la referencia que toque cuando la necesites:
- `references/easing-y-timing.md` — curvas, duraciones, coreografía y stagger, física de springs. **Léela siempre** que diseñes más de una animación.
- `references/patrones.md` — recetas listas: entradas, stagger de listas, modales, botones, loaders, skeletons, scroll reveal, parallax, texto animado, SVG line drawing, contadores, View Transitions.
- `references/librerias.md` — GSAP (timelines, ScrollTrigger, matchMedia), Motion/Framer Motion (variants, AnimatePresence, layout, springs), WAAPI, Lottie, y cómo limpiar animaciones.

`assets/plantilla-demo.html` es una página base con tokens de motion, reduced-motion y botón de "repetir" para prototipar o enseñar una animación aislada.

## Principios rápidos (el resumen de las referencias)

- **Duraciones**: microinteracciones 100–200 ms; elementos que entran/salen 200–350 ms; transiciones grandes de pantalla 350–500 ms; más de 600 ms solo para momentos expresivos (hero, intro de marca). Lo que sale va ~20–30 % más rápido que lo que entra.
- **Easing**: entradas con *ease-out* (desacelera al llegar), salidas con *ease-in*, movimientos de un punto a otro en pantalla con *ease-in-out*. Nunca `linear` salvo rotaciones continuas, progreso y marquesinas.
- **Distancia pequeña**: desplazamientos de entrada de 8–24 px bastan; escalas desde 0.95–0.98, no desde 0. Lo sutil se percibe como calidad.
- **Coreografía**: no animes todo a la vez. Ordena por jerarquía, con stagger de 30–80 ms entre elementos y un total que no supere ~600 ms.
- **Interrumpible**: un usuario que hace clic dos veces no debe esperar a que acabe una animación. Prefiere transiciones (que se revierten desde el estado actual) o springs sobre keyframes rígidos para estados interactivos.
- **No bloquees**: la interfaz debe ser usable durante la animación; nunca retrases contenido crítico por un efecto.

## Rendimiento

- Anima `transform` y `opacity`: los compone la GPU sin recalcular layout. Evita animar `width`, `height`, `top`, `left`, `margin`, `box-shadow` grandes o `filter: blur()` sobre áreas extensas.
- Para "animar tamaño", usa `transform: scale` o la técnica FLIP (Motion `layout` o GSAP Flip lo hacen por ti).
- `will-change: transform` solo en elementos que de verdad van a animarse, y quítalo después si es temporal.
- En scroll, nunca hagas trabajo pesado en el evento `scroll`; usa ScrollTrigger, `IntersectionObserver` o scroll-driven animations de CSS.
- Limpia: mata timelines/ScrollTriggers y cancela animaciones al desmontar componentes.

## Accesibilidad (no negociable)

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Reducir no significa eliminar todo: sustituye desplazamientos, parallax, zooms y rotaciones por fundidos cortos de opacidad. En JS, comprueba `matchMedia('(prefers-reduced-motion: reduce)')`; en GSAP usa `gsap.matchMedia()`, en Motion `useReducedMotion()` o `<MotionConfig reducedMotion="user">`. Nada debe parpadear más de 3 veces por segundo. Las animaciones en bucle de más de 5 s necesitan forma de pausarlas.

## Qué entregar

- Código listo para pegar en el stack del usuario (detecta si es HTML/CSS plano, React, Vue, etc.).
- Los **tokens de motion** usados (duraciones y curvas) como variables CSS o constantes, para que el resto del proyecto los reutilice.
- Una explicación breve de las decisiones: qué comunica cada animación y por qué esa duración/curva. Una o dos frases por animación, no un ensayo.
- Si el usuario quiere ver el resultado y no tiene proyecto, una demo autocontenida basada en `assets/plantilla-demo.html`.

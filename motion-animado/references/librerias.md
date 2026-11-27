# Librerías de animación

Contenido: GSAP · Motion / Framer Motion · Web Animations API · Lottie · Limpieza

Comprueba antes qué hay en el `package.json` del proyecto. GSAP (incluidos sus plugins como ScrollTrigger, SplitText, Flip, MorphSVG) es gratuito para uso comercial desde la versión 3.13. "Framer Motion" se llama ahora **Motion** (`motion` en npm, import `motion/react`); los proyectos antiguos importan de `framer-motion` con la misma API.

---

## GSAP

```js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
```

**Timeline** — la herramienta para coreografiar:
```js
const tl = gsap.timeline({ defaults: { duration: 0.5, ease: "power3.out" } });
tl.from(".hero-title", { y: 40, opacity: 0 })
  .from(".hero-sub",   { y: 20, opacity: 0 }, "-=0.3")   // se solapa 0.3 s
  .from(".hero-cta",   { scale: 0.9, opacity: 0 }, "<0.1") // 0.1 s después del inicio del anterior
  .from(".logos > *",  { y: 10, opacity: 0, stagger: 0.05 }, "-=0.2");
```

**ScrollTrigger**:
```js
gsap.from(".feature", {
  y: 40, opacity: 0, stagger: 0.1,
  scrollTrigger: { trigger: ".features", start: "top 80%", once: true }
});

// Scroll narrativo con pin y scrub
gsap.timeline({
  scrollTrigger: { trigger: ".story", start: "top top", end: "+=2000", scrub: 1, pin: true }
}).to(".panel-1", { opacity: 0 }).from(".panel-2", { yPercent: 50, opacity: 0 });
```
`scrub: true` liga la animación directamente al scroll; `scrub: 1` añade 1 s de suavizado. Llama a `ScrollTrigger.refresh()` si el layout cambia tras cargar imágenes/fuentes.

**Responsive y reduced-motion**:
```js
const mm = gsap.matchMedia();
mm.add({
  isDesktop: "(min-width: 800px)",
  reduce: "(prefers-reduced-motion: reduce)"
}, (ctx) => {
  const { isDesktop, reduce } = ctx.conditions;
  gsap.from(".card", { y: reduce ? 0 : (isDesktop ? 60 : 24), opacity: 0, duration: reduce ? 0.2 : 0.6 });
});
```

**React**: usa `@gsap/react`:
```jsx
import { useGSAP } from "@gsap/react";
const scope = useRef();
useGSAP(() => { gsap.from(".item", { y: 20, opacity: 0, stagger: 0.05 }); }, { scope });
return <div ref={scope}>…</div>;
```
`useGSAP` revierte todo al desmontar.

Útiles: `gsap.quickTo` para seguir el cursor sin crear tweens nuevos; `Flip` para animar cambios de layout; `SplitText` para texto; `MotionPathPlugin` para trayectorias.

---

## Motion (Framer Motion) para React

```jsx
import { motion, AnimatePresence, MotionConfig } from "motion/react";
```

**Básico**:
```jsx
<motion.div
  initial={{ opacity: 0, y: 16 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
/>
```

**Variants + stagger** (coreografía padre → hijos):
```jsx
const list = { show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };
<motion.ul variants={list} initial="hidden" animate="show">
  {items.map(i => <motion.li key={i.id} variants={item} />)}
</motion.ul>
```

**Montaje / desmontaje**:
```jsx
<AnimatePresence mode="wait">
  {open && (
    <motion.div key="modal"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }} />
  )}
</AnimatePresence>
```
Cada hijo directo de `AnimatePresence` necesita `key` estable.

**Layout** (FLIP automático):
```jsx
<motion.div layout />                      // anima cambios de tamaño/posición
<motion.div layoutId="selected-tab" />     // elemento compartido entre componentes
```

**Gestos**: `whileHover={{ y: -2 }}`, `whileTap={{ scale: 0.97 }}`, `drag="x" dragConstraints={ref}`, `whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.3 }}`.

**Scroll**: `const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] }); const y = useTransform(scrollYProgress, [0, 1], [40, -40]);`

**Reduced-motion global**: `<MotionConfig reducedMotion="user">` en la raíz (desactiva transforms y conserva opacidad).

Para bundles pequeños: `LazyMotion` + `m.div`.

---

## Web Animations API

Sin dependencias, con control programático:
```js
const anim = el.animate(
  [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
  { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both", delay: 50 }
);
await anim.finished;  // encadenar
anim.pause(); anim.reverse(); anim.cancel();
```

---

## Lottie

Para animaciones de After Effects exportadas a JSON (iconos animados, ilustraciones). Usa `lottie-web` o `@lottiefiles/dotlottie-web` (formato `.lottie`, más ligero). Carga diferida, `renderer: "svg"`, y con reduced-motion muestra el primer o último fotograma estático (`goToAndStop`). No uses Lottie para lo que unas líneas de CSS resuelven.

---

## Limpieza

- GSAP: `ctx = gsap.context(() => {...}, scope); ctx.revert();` o `useGSAP`. ScrollTriggers huérfanos causan saltos de scroll y fugas de memoria.
- WAAPI: `anim.cancel()` al desmontar.
- Observers: `io.disconnect()`.
- `requestAnimationFrame`: guarda el id y `cancelAnimationFrame(id)`.

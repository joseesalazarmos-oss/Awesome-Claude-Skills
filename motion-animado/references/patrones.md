# Patrones de motion listos para usar

Todos asumen los tokens de `easing-y-timing.md` (`--dur-*`, `--ease-*`). Contenido:

1. Entrada de elemento (fade + slide)
2. Stagger de lista
3. Scroll reveal
4. Botón con feedback de press
5. Modal / diálogo
6. Dropdown / popover
7. Toast
8. Loader y skeleton
9. Texto animado por palabras/letras
10. SVG: dibujar trazos
11. Contador numérico
12. Parallax
13. View Transitions (cambio de vista)
14. Hover de tarjeta con elevación

---

## 1. Entrada de elemento

```css
@keyframes enter {
  from { opacity: 0; transform: translateY(var(--shift-md)); }
  to   { opacity: 1; transform: none; }
}
.enter { animation: enter var(--dur-base) var(--ease-out) both; }
```

## 2. Stagger de lista

```css
.list > * { animation: enter var(--dur-base) var(--ease-out) both;
            animation-delay: calc(min(var(--i), 8) * 50ms); }
```
```html
<li style="--i:0">…</li><li style="--i:1">…</li>
```
El `min(..., 8)` evita que listas largas tarden segundos en aparecer.

## 3. Scroll reveal

CSS puro (navegadores con scroll-driven animations; envuélvelo en `@supports`):
```css
@supports (animation-timeline: view()) {
  .reveal { animation: enter linear both;
            animation-timeline: view();
            animation-range: entry 0% entry 40%; }
}
```
Con JS (compatible en todas partes, se dispara una vez):
```js
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    e.target.classList.add('is-visible'); io.unobserve(e.target);
  }
}, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
```
```css
.reveal { opacity: 0; transform: translateY(var(--shift-md));
          transition: opacity var(--dur-slow) var(--ease-out), transform var(--dur-slow) var(--ease-out); }
.reveal.is-visible { opacity: 1; transform: none; }
```
No ocultes con `opacity: 0` contenido sin JS: añade la clase `js` al `<html>` desde script y usa `.js .reveal`.

## 4. Botón con feedback

```css
.btn { transition: transform var(--dur-instant) var(--ease-out),
                   background-color var(--dur-fast) var(--ease-out); }
.btn:hover  { background-color: var(--btn-hover); }
.btn:active { transform: scale(0.97); }
```

## 5. Modal

Fondo con fade; panel con fade + escala desde 0.96 (o slide desde abajo en móvil). Salida más rápida.
```css
dialog[open] { animation: modal-in var(--dur-slow) var(--ease-out); }
dialog[open]::backdrop { animation: fade-in var(--dur-slow) var(--ease-out); }
@keyframes modal-in { from { opacity: 0; transform: translateY(8px) scale(0.96); } }
@keyframes fade-in  { from { opacity: 0; } }
```
Para animar también la salida de `<dialog>` con CSS: `transition-behavior: allow-discrete` + `@starting-style`, o usa Motion `AnimatePresence`.

## 6. Dropdown / popover

Escala desde el punto de origen (`transform-origin` hacia el disparador):
```css
.menu { transform-origin: top left; transition: opacity var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out); }
.menu[data-state="closed"] { opacity: 0; transform: scale(0.96) translateY(-4px); pointer-events: none; }
```

## 7. Toast

Entra deslizando desde el borde más cercano (16–24 px) con ease-out; sale con fade + ligero desplazamiento en ease-in, ~150 ms. Los demás toasts se reacomodan con transición de `transform` (o Motion `layout`).

## 8. Loader y skeleton

- Spinner: `animation: spin 0.8s linear infinite;` — linear es correcto aquí.
- Skeleton con brillo:
```css
.skeleton { background: linear-gradient(90deg, var(--sk) 0%, var(--sk-hi) 50%, var(--sk) 100%);
            background-size: 200% 100%; animation: shimmer 1.4s ease-in-out infinite; }
@keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
```
- No muestres loader si la espera es < 300 ms (retrásalo) y, si aparece, mantenlo al menos ~500 ms para evitar parpadeo.

## 9. Texto animado

Divide en palabras (mejor legibilidad que por letras) envolviendo cada una en `<span>` con `--i`, y aplica stagger de 30–60 ms. Mantén el texto original accesible: `aria-label` en el contenedor y `aria-hidden="true"` en los spans. Con GSAP, `SplitText` hace la división y la limpieza.

Revelado con máscara (texto que sube desde una línea):
```css
.line { overflow: hidden; }
.line > span { display: inline-block; animation: rise var(--dur-expressive) var(--ease-out) both; }
@keyframes rise { from { transform: translateY(110%); } }
```

## 10. SVG: dibujar trazos

```css
.draw path { stroke-dasharray: var(--len); stroke-dashoffset: var(--len);
             animation: draw 1.2s var(--ease-in-out) forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
```
```js
document.querySelectorAll('.draw path').forEach(p => p.style.setProperty('--len', p.getTotalLength()));
```
También: `pathLength="1"` en el `<path>` y usar `1` en lugar de `--len`.

## 11. Contador numérico

```js
function countUp(el, to, ms = 1200) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { el.textContent = to.toLocaleString(); return; }
  const t0 = performance.now(), ease = t => 1 - Math.pow(1 - t, 4);
  (function tick(now) {
    const t = Math.min((now - t0) / ms, 1);
    el.textContent = Math.round(to * ease(t)).toLocaleString();
    if (t < 1) requestAnimationFrame(tick);
  })(t0);
}
```
Usa `font-variant-numeric: tabular-nums` para que los dígitos no bailen.

## 12. Parallax

Sutil: capas con factores 0.1–0.3. CSS scroll-driven:
```css
@supports (animation-timeline: scroll()) {
  .layer-back { animation: px linear both; animation-timeline: scroll(root); }
  @keyframes px { to { transform: translateY(-120px); } }
}
```
Desactívalo por completo con reduced-motion (el parallax es de lo que más marea).

## 13. View Transitions

Mismo documento:
```js
function update(fn) {
  if (!document.startViewTransition) return fn();
  document.startViewTransition(fn);
}
```
```css
::view-transition-old(root), ::view-transition-new(root) { animation-duration: var(--dur-slow); }
.card-hero { view-transition-name: hero; } /* elemento compartido: se transforma entre estados */
```
Entre páginas (MPA): `@view-transition { navigation: auto; }` en ambas páginas. Cada `view-transition-name` debe ser único en la página.

## 14. Hover de tarjeta

```css
.card { transition: transform var(--dur-fast) var(--ease-out); position: relative; }
.card::after { content: ""; position: absolute; inset: 0; border-radius: inherit;
               box-shadow: 0 12px 32px rgb(0 0 0 / .15); opacity: 0;
               transition: opacity var(--dur-fast) var(--ease-out); }
.card:hover { transform: translateY(-4px); }
.card:hover::after { opacity: 1; }
```
La sombra va en un pseudo-elemento cuya opacidad se anima: es mucho más barato que animar `box-shadow`. Limita el hover a `@media (hover: hover)` para no dejar estados pegados en táctil.

# Easing, timing y coreografía

## Tokens de motion recomendados

Empieza con esto y ajusta a la personalidad de la marca (más rápido y seco = técnico/productivo; más lento y elástico = lúdico/premium).

```css
:root {
  /* Duraciones */
  --dur-instant: 100ms;  /* feedback de press, cambios de color */
  --dur-fast:    180ms;  /* hover, toggles, tooltips */
  --dur-base:    260ms;  /* entradas de elementos, dropdowns, toasts */
  --dur-slow:    400ms;  /* modales, paneles, cambios de vista */
  --dur-expressive: 700ms; /* hero, intro, momentos de marca */

  /* Curvas */
  --ease-out:    cubic-bezier(0.22, 1, 0.36, 1);   /* entradas: "out-quint" suave */
  --ease-in:     cubic-bezier(0.55, 0, 1, 0.45);   /* salidas */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);   /* de A a B dentro de pantalla */
  --ease-emphasis: cubic-bezier(0.2, 0, 0, 1);     /* estilo Material "emphasized" */
  --ease-back:   cubic-bezier(0.34, 1.56, 0.64, 1); /* ligero rebote; úsalo poco */

  /* Distancias */
  --shift-sm: 8px;
  --shift-md: 16px;
  --shift-lg: 32px;
}
```

Equivalentes en GSAP: `power2.out`/`power3.out` ≈ ease-out, `power2.in`, `power2.inOut`, `expo.out` (muy marcado), `back.out(1.7)` (rebote). En Motion: `ease: [0.22, 1, 0.36, 1]` o `type: "spring"`.

## Qué curva usar

| Situación | Curva | Por qué |
|---|---|---|
| Algo aparece / entra | ease-out | Llega rápido y se asienta: se siente responsivo |
| Algo desaparece / sale | ease-in | Arranca suave y se va: no roba atención |
| Algo se mueve dentro de la pantalla | ease-in-out | Acelera y frena como un objeto físico |
| Interacción directa (drag, toggle, botón) | spring | Responde a la velocidad y es interrumpible |
| Rotación continua, barra de progreso, marquesina | linear | El movimiento constante es el mensaje |

## Duración según tamaño y distancia

Cuanto mayor es el elemento o más lejos viaja, más tiempo necesita para que el ojo lo siga — pero crece menos que proporcionalmente.

- Icono, check, color: 100–150 ms
- Botón, chip, tooltip: 150–200 ms
- Tarjeta, dropdown, toast: 200–300 ms
- Modal, drawer, panel lateral: 300–400 ms
- Transición de página completa: 350–500 ms
- En móvil, ~15–20 % más corto que en escritorio en pantallas pequeñas; en pantallas grandes (tablet, TV), algo más largo.

## Coreografía

1. **Un foco a la vez.** Decide qué ve el usuario primero; el resto acompaña.
2. **Stagger** de 30–80 ms entre elementos de una lista. Si hay muchos elementos, limita el retraso total (p. ej. que solo los primeros 8–10 tengan stagger, el resto entra junto) para que el total no pase de ~600 ms.
3. **Contenedor antes que contenido.** El modal/tarjeta aparece y su contenido entra 50–100 ms después.
4. **Dirección coherente.** Si un panel entra desde la derecha, sale hacia la derecha. Navegar "adelante" desliza a la izquierda, "atrás" a la derecha.
5. **Elementos compartidos.** Si algo existe en ambos estados (miniatura → detalle), muévelo/transfórmalo en vez de desvanecer uno y aparecer otro (View Transitions, Motion `layoutId`, GSAP Flip).

## Springs

Los springs se definen por física, no por duración, y se sienten naturales porque conservan la velocidad cuando se interrumpen.

- Motion: `{ type: "spring", stiffness: 300, damping: 30 }` (ágil, sin rebote apreciable); `{ type: "spring", bounce: 0.25, duration: 0.5 }` (rebote ligero, más fácil de razonar).
- Rebote visible solo en interacciones lúdicas o confirmaciones (like, éxito). En UI de trabajo, damping alto.
- CSS moderno puede aproximar springs con `linear()` (generadores online producen la lista de puntos).

## Los 12 principios aplicados a UI (los útiles)

- **Anticipación**: un botón se encoge ligeramente (scale 0.97) al presionar antes de la acción.
- **Seguimiento y superposición**: los elementos hijos llegan un poco después del padre (stagger, delays pequeños).
- **Slow in / slow out**: el easing. Siempre.
- **Arcos**: movimientos largos en diagonal se ven más orgánicos con una ligera curva (GSAP MotionPath o animar x/y con curvas distintas).
- **Exageración**: solo en momentos de marca o celebración.
- **Squash & stretch**: muy sutil (escala 1.05/0.95) en elementos lúdicos; nunca en texto.

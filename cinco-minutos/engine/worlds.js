// worlds.js — una paleta por mundo + el portal "spinner de carga" de NORA (lo único que brilla: cian #3DF5FF)
// Escenario: 1080 de ancho, piso en y=1350; los fondos se dibujan de más para empujes y sacudidas de cámara
import { clamp, lerp, hash, vnoise, TAU, ss } from './lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text, bands } from './toon.js';
import { alarmClock, coffeeMug, pigeon, buzon, sandwich, PAL } from './chars.js';

export const FLOOR = 1350;
const X0 = -900, X1 = 2000, Y0 = -600, Y1 = 2600;
export const GLOW = '#3df5ff';

// ———————————————————— Portal: un spinner de carga que se abre ————————————————————
export function portal(cx, cy, r, t, { open = 1, spin = 1, wash = true, sx = 1 } = {}) {
  if (open <= .001) return;
  const R = r * open;
  push(); translate(cx, cy); scale(sx, 1);
  if (wash) { fillOnly(ell(0, 0, R * 1.6, R * 1.6, 48), 'rgba(61,245,255,.12)', { boil: .6 }); fillOnly(ell(0, 0, R * 1.3, R * 1.3, 48), 'rgba(61,245,255,.16)', { boil: .6 }); }
  // disco interior con remolino
  shape(ell(0, 0, R * .86, R * .86, 48), {
    fill: '#0e5a66', lw: 7, shade: () => {
      for (let k = 0; k < 3; k++) {
        const a1 = [], a2 = [];
        for (let j = 0; j <= 20; j++) { const u = j / 20, rr_ = R * .86 * (1 - u), a = k / 3 * TAU + u * 4 - t * 3.2 * spin; a1.push([Math.cos(a) * rr_, Math.sin(a) * rr_]); const b = a + .7 * (1 - u * .6); a2.push([Math.cos(b) * rr_, Math.sin(b) * rr_]); }
        fillOnly([...a1, ...a2.reverse()], k % 2 ? '#7af8ff' : '#1fc8d8', { boil: .4 });
      }
      fillOnly(ell(0, 0, R * .26, R * .26, 24), '#c9fdff', { boil: .5 });
      fillOnly(ell(0, 0, R * .11, R * .11, 16), '#ffffff', { boil: .5 });
    }
  });
  // anillo de 12 cápsulas que giran como un "cargando…" (cola que se desvanece)
  const N = 12, head = Math.floor(t * 14 * spin);
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, age = ((head - i) % N + N) % N, k = 1 - age / N;
    push(); rotate(a); translate(R * 1.04, 0);
    shape(rr(-R * .12, -R * .055, R * .24, R * .11, R * .055), { fill: k > .9 ? '#ffffff' : k > .6 ? GLOW : k > .3 ? '#1fc8d8' : '#0e5a66', lw: 6 });
    pop();
  }
  // chispas en órbita
  for (let i = 0; i < 10; i++) { const a = hash(i) * TAU + t * (1.4 + hash(i + 4) * 2), d = R * (1.2 + .2 * ((t * .8 + hash(i + 9)) % 1)); dot(Math.cos(a) * d, Math.sin(a) * d, 4 + hash(i + 2) * 4, i % 3 ? GLOW : '#ffffff'); }
  pop();
}

// ———————————————————— CASA (madrugada): azul noche, lila, crema ————————————————————
export function home(t, { ring = 0, clocks = true } = {}) {
  bands(['#25335c', '#2b3a67', '#33447a'], Y0, FLOOR - 40, X0, X1);
  // papel tapiz: rombos lila
  for (let y = -200; y < FLOOR - 100; y += 150) for (let x = -400; x < 1500; x += 150) fillOnly([[x, y - 22], [x + 14, y], [x, y + 22], [x - 14, y]], '#4a4f8c', { boil: .3 });
  // ventana con luna
  shape(rr(620, 260, 330, 400, 16), { fill: '#16204a', lw: 7, shade: () => { fillOnly(ell(860, 360, 56, 56, 30), '#f2e3c6', { boil: .3 }); fillOnly(ell(884, 344, 50, 52, 30), '#16204a', { boil: .3 }); for (let i = 0; i < 6; i++) dot(650 + hash(i) * 270, 290 + hash(i + 7) * 340, 3, '#f2e3c6'); } });
  stroke([[785, 260], [785, 660]], 7); stroke([[620, 460], [950, 460]], 7);
  shape(rect(600, 650, 370, 26), { fill: '#7a6fb0', lw: 6 });
  // repisa
  shape(rect(-40, 560, 420, 24), { fill: '#7a6fb0', lw: 6 });
  // piso
  shape(rect(X0, FLOOR - 40, X1 - X0, Y1 - FLOOR), { fill: '#1f2a4d', lw: 7, shade: () => { for (let x = -800; x < 2000; x += 140) stroke([[x, FLOOR - 40], [x - 120, Y1]], 4, { line: '#2a375f', boil: .3 }); } });
  // cama (vista lateral) con cobija crema
  shape(rr(-120, 1080, 620, 200, 20), { fill: '#7a6fb0', lw: 7 });
  shape(rr(-140, 960, 90, 330, 18), { fill: '#7a6fb0', lw: 7 });
  shape(rr(-50, 1040, 170, 70, 30), { fill: '#fffdf5', lw: 7 });   // almohada
  if (clocks) {
    const C = [[-10, 584, .8, '#ffd166'], [120, 584, .8, '#ef476f'], [250, 584, .8, '#9ee6c4'], [690, 650, .7, '#ffd166'], [820, 650, .7, '#e9e4f5'],
      [560, 1350, .9, '#ef476f'], [700, 1360, .85, '#f2e3c6'], [850, 1340, .95, '#9ee6c4'], [980, 1370, .8, '#ffd166'], [40, 1400, .85, '#e9e4f5'],
      [-80, 1250, .7, '#ef476f'], [430, 1240, .75, '#ffd166'], [1040, 1180, .7, '#ef476f'], [330, 1410, .8, '#9ee6c4']];
    C.forEach(([x, y, s, c], i) => alarmClock(x, y, s, t, { ring: ring * (hash(i * 3.3) > .1 ? 1 : 0), col: c, seed: i }));
  }
}
// la cobija va delante de Toño acostado
export function blanket(t, up = 0) {
  shape(spline([[-40, 1290], [-30, 1190], [60, 1150 + up * 20], [200, 1140 + up * 26], [360, 1160], [470, 1150], [530, 1210], [520, 1290]]), { fill: '#f2e3c6', lw: 7, shade: () => { for (let i = 0; i < 5; i++) fillOnly(rect(0 + i * 110, 1100, 40, 200), '#e4cfa7', { boil: .3 }); } });
}

// ———————————————————— PRODUCTIVIDAD: ultravioleta y oro ————————————————————
export function prod(t, { fall = 1 } = {}) {
  bands(['#3a1488', '#4b1fa8', '#5a2cc0'], Y0, FLOOR - 40, X0, X1);
  // cuadrícula de calendario gigante en la pared
  for (let c = 0; c < 7; c++) for (let r = 0; r < 5; r++) {
    const x = -60 + c * 170, y = 120 + r * 170;
    shape(rr(x, y, 150, 150, 10), { fill: (c + r * 3) % 4 === 0 ? '#f4c430' : '#6a3ad4', lw: 5, boil: .6 });
    text(String((r * 7 + c) % 31 + 1), x + 26, y + 28, { font: '400 34px VT323', fill: (c + r * 3) % 4 === 0 ? INK : '#f4c430' });
  }
  shape(rect(X0, FLOOR - 40, X1 - X0, Y1 - FLOOR), { fill: '#1d0b45', lw: 7 });
  // bloques de agenda que caen del cielo (en ciclo)
  for (let i = 0; i < 7; i++) {
    const ph = (t * .7 * fall + hash(i * 2.1)) % 1, x = -40 + hash(i * 5.3) * 1100, y = lerp(-250, 1500, ph), a = (hash(i) - .5) * .6 + ph * (hash(i + 3) - .5) * 2;
    push(); translate(x, y); rotate(a);
    shape(rr(-70, -40, 140, 80, 10), { fill: '#f4c430', lw: 6, shade: () => fillOnly(rect(-70, -40, 140, 22), '#c99a1f', { boil: .3 }) });
    text(['9:00', '9:20', '9:40', '10:00', '3:14', '6:00', '6:20'][i], 0, 10, { font: '400 36px VT323', fill: INK });
    pop();
  }
}

export function prodDesk(t) {
  shape(rect(-100, 1130, 720, 34), { fill: '#f4c430', lw: 7 });
  for (const sx of [-60, 560]) shape(rect(sx, 1164, 30, 190), { fill: '#c99a1f', lw: 6 });
  shape(rect(-100, 1164, 720, 120), { fill: '#e0b020', lw: 7 });   // faldón del escritorio
  for (let i = 0; i < 3; i++) shape(rr(-20 + i * 200, 1100, 170, 34, 8), { fill: '#2a1060', lw: 5, shade: () => { for (let k = 0; k < 7; k++) fillOnly(rect(-10 + i * 200 + k * 22, 1108, 14, 8), '#f4c430', { boil: .2 }); } });
}

// ———————————————————— GIMNASIO: naranja y teal ————————————————————
export function gym(t) {
  bands(['#ff6a00', '#ff7a1a', '#ff9440'], Y0, FLOOR - 40, X0, X1);
  for (let i = 0; i < 9; i++) { const y = 200 + i * 120, ph = (t * 3 + hash(i)) % 1; stroke([[1400 - ph * 2200, y], [1600 - ph * 2200, y]], 10, { line: '#ffd0a0' }); }
  shape(rect(X0, FLOOR - 40, X1 - X0, Y1 - FLOOR), { fill: '#0fa3a3', lw: 7 });
  // mancuernas gigantes de fondo
  for (const [x, y] of [[860, 760], [-10, 640]]) { shape(rect(x - 90, y - 10, 180, 20), { fill: '#2a2a3a', lw: 5 }); for (const sx of [-1, 1]) shape(rr(x + sx * 100 - 22, y - 60, 44, 120, 10), { fill: '#0fa3a3', lw: 6 }); }
}
export function treadmill(x, y, t, speed = 1) {
  shape(rr(x - 230, y - 50, 460, 60, 22), { fill: '#1b5e5e', lw: 7 });
  for (let i = 0; i < 9; i++) { const u = ((i / 9 - t * speed * 2.5) % 1 + 1) % 1; stroke([[x - 210 + u * 420, y - 44], [x - 210 + u * 420, y - 10]], 4, { line: '#0fa3a3' }); }
  shape(noodle([x + 200, y - 40], [x + 250, y - 420], 0, 26, 22), { fill: '#0fa3a3', lw: 6 });
  shape(rr(x + 170, y - 470, 150, 70, 14), { fill: '#1b5e5e', lw: 6 });
  text(String(Math.floor(30 + t * 120) % 1000), x + 245, y - 434, { font: '400 46px VT323', fill: '#ff9440' });
}

// ———————————————————— MEDITACIÓN AGRESIVA: menta y coral ————————————————————
export function zen(t, { beep = 0 } = {}) {
  bands(['#8fdcb9', '#9ee6c4', '#b5eed3'], Y0, FLOOR - 40, X0, X1);
  shape(ell(540, 520, 300, 300, 60), { fill: '#ff5e5b', lw: 7, boil: .6 });   // sol coral
  shape(rect(X0, FLOOR - 40, X1 - X0, Y1 - FLOOR), { fill: '#ff8a7a', lw: 7 });
  // cronómetro gigante que pita
  const s = 1 + beep * .08;
  push(); translate(880, 330); scale(s);
  shape(rr(-22, -150, 44, 40, 8), { fill: '#fffdf5', lw: 6 });
  shape(ell(0, 0, 120, 120, 40), { fill: '#fffdf5', lw: 7 });
  const a = -Math.PI / 2 + t * 6.5; stroke([[0, 0], [Math.cos(a) * 96, Math.sin(a) * 96]], 8, { line: '#ff5e5b' });
  text('4:00', 0, 52, { font: '400 44px VT323', fill: INK });
  pop();
  // nubes zen planas
  for (const [x, y] of [[100, 260], [-60, 420]]) shape(spline([[x - 100, y], [x - 60, y - 50], [x + 10, y - 60], [x + 80, y - 30], [x + 120, y + 10], [x - 90, y + 20]]), { fill: '#fffdf5', lw: 6 });
}

// ———————————————————— BANDEJA DE ENTRADA: gris azulado + rojo notificación ————————————————————
export function inbox(t, { freeze = -1, bubbles = 1 } = {}) {
  const tt = freeze >= 0 ? freeze : t;
  bands(['#5d6b7a', '#6c7a89', '#7b8998'], Y0, FLOOR - 40, X0, X1);
  // pilas de sobres
  for (let c = 0; c < 6; c++) { const h = 4 + Math.floor(hash(c * 1.7) * 7), x = -80 + c * 220; for (let k = 0; k < h; k++) shape(rect(x + (hash(c + k) - .5) * 20, FLOOR - 80 - k * 64, 170, 56), { fill: k % 2 ? '#f4f1ea' : '#dcd8cf', lw: 5, shade: () => stroke([[x, FLOOR - 80 - k * 64], [x + 85, FLOOR - 52 - k * 64], [x + 170, FLOOR - 80 - k * 64]], 3), boil: .7 }); }
  shape(rect(X0, FLOOR - 40, X1 - X0, Y1 - FLOOR), { fill: '#3d4752', lw: 7 });
  // globitos rojos que se multiplican
  const n = Math.min(14, Math.floor(2 + tt * 9 % 40)) * bubbles;
  for (let i = 0; i < n; i++) {
    const x = 40 + hash(i * 3.7) * 1000, y = 120 + hash(i * 1.9) * 900, born = (i / 14) * .9, u = clamp(((tt * 1.1) % 3 - born) * 6), s = u < 1 ? u * 1.15 : 1;
    if (u <= 0) continue;
    push(); translate(x, y); scale(s * (.7 + hash(i) * .5));
    shape(ell(0, 0, 44, 38, 24), { fill: '#e63946', lw: 6 });
    text(String(1 + Math.floor(hash(i * 7) * 98)), 0, 2, { font: '800 36px "Baloo 2"', fill: '#fff' });
    pop();
  }
}

// ———————————————————— NORMAL (parque): beige, café, verde apagado ————————————————————
export function park(t) {
  bands(['#e2d4b6', '#d8c8a8', '#cfbe9c'], Y0, FLOOR - 200, X0, X1);
  // árbol apagado
  shape(rect(820, 560, 70, 640), { fill: '#8a6a4a', lw: 7 });
  shape(spline([[700, 620], [690, 420], [800, 300], [960, 320], [1040, 460], [1010, 640], [860, 680]]), { fill: '#9aa57a', lw: 7, shade: () => fillOnly(spline([[940, 340], [1060, 460], [1020, 660], [920, 640]]), '#87925f', { boil: .3 }) });
  // pasto y camino
  shape(rect(X0, FLOOR - 200, X1 - X0, Y1 - FLOOR + 200), { fill: '#a8ad83', lw: 7 });
  shape([[-200, FLOOR + 20], [1400, FLOOR - 40], [1400, FLOOR + 160], [-200, FLOOR + 240]], { fill: '#c9b48e', lw: 6 });
  // farol (apagado: es de día)
  shape(rect(-30, 600, 24, 600), { fill: '#6b5a48', lw: 6 }); shape(rr(-56, 540, 76, 80, 12), { fill: '#d8c8a8', lw: 6 });
}
export function bench(x, y) {
  for (const sx of [-1, 1]) shape(rect(x + sx * 300 - 14, y - 110, 28, 110), { fill: '#6b5a48', lw: 6 });
  shape(rr(x - 360, y - 150, 720, 40, 10), { fill: '#a9825a', lw: 7 });           // asiento
  for (let i = 0; i < 2; i++) shape(rr(x - 350, y - 330 + i * 70, 700, 44, 10), { fill: '#a9825a', lw: 7 });   // respaldo
  for (const sx of [-1, 1]) shape(rect(x + sx * 280 - 12, y - 340, 24, 200), { fill: '#6b5a48', lw: 6 });
}
export { coffeeMug, pigeon, buzon, sandwich };

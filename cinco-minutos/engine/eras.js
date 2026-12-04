// eras.js — el mismo cuarto en siete tiempos (un mundo, muchos relojes). Una paleta por era; la cama y el buró siempre en su lugar.
import { clamp, lerp, hash, TAU, ss } from './lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, dot, text, bands } from './toon.js';
import { alarmClock, pizzaBox, PAL } from './chars.js';
export { portal, GLOW } from './worlds.js';

export const FLOOR = 1350;
const X0 = -900, X1 = 2000, Y0 = -600, Y1 = 2600;
// paletas: [pared ×3, piso, cama, cobija, cobija sombra, acento]
const P = {
  night: ['#25335c', '#2b3a67', '#33447a', '#1f2a4d', '#7a6fb0', '#f2e3c6', '#e4cfa7', '#4a4f8c'],
  min:   ['#25335c', '#2b3a67', '#33447a', '#1f2a4d', '#7a6fb0', '#f2e3c6', '#e4cfa7', '#4a4f8c'],
  days:  ['#b8ae55', '#c9c06a', '#d6ce80', '#6e6a2a', '#8f8a3a', '#e9e2a8', '#cfc584', '#a39b48'],
  years: ['#185a4a', '#1f6f5c', '#27806b', '#123f34', '#2f7a50', '#8fd08a', '#6fb86a', '#7ccf6a'],
  cent:  ['#d94d8f', '#e85d9f', '#f07ab2', '#c99c68', '#b98a5a', '#f2c48d', '#d9a86a', '#f2c48d'],
  myr:   ['#0a2f52', '#0d3b66', '#124a7a', '#0a2a40', '#3a6a8a', '#ff9f70', '#e8805a', '#ff7f50'],
  dawn:  ['#9d8fd0', '#c3a9d6', '#f2d3b8', '#5a5a8c', '#7a6fb0', '#f2e3c6', '#e4cfa7', '#f7c873'],
};

export function room(t, era, { ring = 0 } = {}) {
  const C = P[era];
  bands([C[0], C[1], C[2]], Y0, FLOOR - 40, X0, X1);
  // papel tapiz (rombos) salvo en ruinas y fondo marino
  if (era !== 'cent' && era !== 'myr') for (let y = -200; y < FLOOR - 100; y += 150) for (let x = -400; x < 1500; x += 150) fillOnly([[x, y - 22], [x + 14, y], [x, y + 22], [x - 14, y]], C[7], { boil: .3, alpha: era === 'years' ? .5 : 1 });
  window_(t, era);
  // piso
  shape(rect(X0, FLOOR - 40, X1 - X0, Y1 - FLOOR), { fill: C[3], lw: 7 });
  if (era === 'cent') { for (let i = 0; i < 6; i++) { const x = -100 + i * 220; stroke([[x, FLOOR - 40], [x + 40, FLOOR + 400]], 4, { line: '#a57e4e' }); } }
  // detalles de era (detrás de la cama)
  if (era === 'years') vines(t, 'back');
  if (era === 'cent') ruins(t);
  if (era === 'myr') sea(t, 'back');
  // cama
  shape(rr(-120, 1080, 620, 200, 20), { fill: C[4], lw: 7 });
  shape(rr(-140, 960, 90, 330, 18), { fill: C[4], lw: 7 });
  shape(rr(-50, 1040, 170, 70, 30), { fill: era === 'days' ? '#e9e2a8' : '#fffdf5', lw: 7 });
  // buró + despertador (siempre ahí)
  shape(rr(540, 1120, 150, 230, 12), { fill: C[4], lw: 7, shade: () => fillOnly(rect(640, 1110, 60, 250), 'rgba(0,0,0,.15)', { boil: .3 }) });
  stroke([[560, 1220], [670, 1220]], 5);
  alarmClock(615, 1120, .8, t, { ring, col: era === 'myr' ? '#b9c9a0' : '#ffd166', seed: 3 });
  if (era === 'myr') for (let i = 0; i < 4; i++) shape([[560 + i * 30, 1132], [570 + i * 30, 1110], [582 + i * 30, 1132]], { fill: '#d9cbb0', lw: 4 });
  if (era === 'days') {
    pizzaBox(720, FLOOR + 10, 1, 0); pizzaBox(730, FLOOR - 24, .95, .05); pizzaBox(715, FLOOR - 56, .9, -.06, 1);
    for (const [x, y, a] of [[60, FLOOR + 60, .4], [1010, FLOOR + 40, -.6]]) { push(); translate(x, y); rotate(a); shape(spline([[-12, -40], [12, -40], [14, 10], [40, 26], [36, 44], [-6, 40], [-12, 0]]), { fill: '#fffdf5', lw: 5, shade: () => fillOnly(rect(-20, -20, 70, 12), '#e0393e', { boil: .2 }) }); pop(); }
    for (let i = 0; i < 5; i++) { const x = 100 + hash(i * 2.2) * 800; stroke(spline([[x, 330], [x + 10, 360], [x - 6, 390]], false), 2, { line: 'rgba(255,255,255,.7)' }); }   // telarañas
  }
  if (era === 'years') vines(t, 'floor');
  if (era === 'myr') sea(t, 'floor');
}
// cobija: va delante de Toño
export function blanket(t, era, up = 0) {
  const C = P[era];
  shape(spline([[-40, 1290], [-30, 1190], [60, 1150 + up * 20], [200, 1140 + up * 26], [360, 1160], [470, 1150], [530, 1210], [520, 1290]]), { fill: C[5], lw: 7, shade: () => { for (let i = 0; i < 5; i++) fillOnly(rect(0 + i * 110, 1100, 40, 200), C[6], { boil: .3 }); } });
  if (era === 'years') for (let i = 0; i < 4; i++) shape(spline([[40 + i * 120, 1160], [70 + i * 120, 1130], [100 + i * 120, 1150], [80 + i * 120, 1180]]), { fill: '#4f9a44', lw: 5 });
  if (era === 'cent') for (let i = 0; i < 3; i++) shape(ell(80 + i * 160, 1250, 70, 26, 16), { fill: '#e8c48a', lw: 5 });   // arena encima
}

function window_(t, era) {
  const x = 620, y = 260, w = 330, h = 400;
  if (era === 'cent') {   // la pared se cayó: hueco irregular al cielo magenta
    shape(spline([[560, 200], [700, 140], [900, 180], [1000, 320], [960, 640], [760, 700], [600, 600], [540, 380]]), { fill: '#ffb3d1', lw: 7, shade: () => { fillOnly(ell(820, 330, 70, 70, 30), '#fff1a8', { boil: .3 }); fillOnly(rect(540, 560, 480, 160), '#f2c48d', { boil: .3 }); for (let i = 0; i < 3; i++) fillOnly(rect(600 + i * 120, 470 - i * 30, 50, 120 + i * 30), '#d9a86a', { boil: .3 }); } });
    return;
  }
  const sky = { night: '#16204a', min: '#16204a', days: '#8fd0e8', years: '#2f7a50', myr: '#062440', dawn: '#ffcf8a' }[era];
  shape(rr(x, y, w, h, 16), {
    fill: sky, lw: 7, shade: () => {
      if (era === 'night' || era === 'min') { fillOnly(ell(860, 360, 56, 56, 30), '#f2e3c6', { boil: .3 }); fillOnly(ell(884, 344, 50, 52, 30), sky, { boil: .3 }); }
      if (era === 'days') { fillOnly(ell(700, 340, 50, 50, 24), '#fff1a8', { boil: .3 }); for (let i = 0; i < 2; i++) fillOnly(spline([[760 + i * 80, 420 + i * 60], [800 + i * 80, 400 + i * 60], [850 + i * 80, 420 + i * 60], [820 + i * 80, 440 + i * 60]]), '#fff', { boil: .3 }); }
      if (era === 'years') for (let i = 0; i < 6; i++) fillOnly(ell(640 + hash(i) * 300, 280 + hash(i + 3) * 360, 70, 40, 16), i % 2 ? '#7ccf6a' : '#5aa84a', { boil: .4 });
      if (era === 'myr') for (let i = 0; i < 3; i++) { const fx = 640 + ((t * 60 + i * 120) % 360), fy = 330 + i * 110; fillOnly([[fx, fy], [fx + 40, fy - 16], [fx + 40, fy + 16]], '#3a7aa8', { boil: .2 }); }
      if (era === 'dawn') { fillOnly(ell(785, 640, 110, 110, 30), '#ff9a5a', { boil: .3 }); fillOnly(rect(620, 560, 330, 30), '#ffe0a8', { boil: .2 }); }
    }
  });
  stroke([[785, y], [785, y + h]], 7); stroke([[x, 460], [x + w, 460]], 7);
  if (era === 'myr') for (let i = 0; i < 3; i++) shape([[x + 30 + i * 110, y + h + 6], [x + 46 + i * 110, y + h - 20], [x + 62 + i * 110, y + h + 6]], { fill: '#d9cbb0', lw: 4 });
}
function vines(t, layer) {
  if (layer === 'back') {
    for (let i = 0; i < 7; i++) { const x = -60 + i * 170, L = 300 + hash(i) * 500, sw = Math.sin(t * 1.5 + i) * 10;
      stroke(spline([[x, -300], [x + 20 + sw, L * .4], [x - 10 + sw, L * .7], [x + 10 + sw * 1.5, L]], false), 8, { line: '#2f7a3a' });
      for (let k = 1; k < 5; k++) { const yy = L * k / 5, xx = x + sw * k / 4; shape(spline([[xx, yy], [xx + 26, yy - 18], [xx + 44, yy], [xx + 22, yy + 12]]), { fill: k % 2 ? '#7ccf6a' : '#5aa84a', lw: 5 }); } }
  } else {
    for (let i = 0; i < 9; i++) { const x = -40 + i * 130 + hash(i) * 40, hgt = 120 + hash(i + 2) * 160;
      shape(spline([[x - 30, FLOOR + 80], [x - 20, FLOOR + 80 - hgt * .6], [x, FLOOR + 80 - hgt], [x + 20, FLOOR + 80 - hgt * .6], [x + 30, FLOOR + 80]]), { fill: i % 2 ? '#7ccf6a' : '#4f9a44', lw: 6 }); }
  }
}
function ruins(t) {
  for (const [x, w, h] of [[-60, 120, 520], [430, 90, 380]]) shape(rect(x, FLOOR - 40 - h, w, h), { fill: '#f2c48d', lw: 7, shade: () => { for (let k = 0; k < h / 60; k++) stroke([[x, FLOOR - 40 - k * 60], [x + w, FLOOR - 40 - k * 60]], 4); } });
  for (const c of [[[100, 100], [170, 220], [140, 330], [200, 430]], [[960, 760], [900, 860], [940, 980]]]) stroke(spline(c, false), 5);
  for (let i = 0; i < 5; i++) shape(spline([[100 + i * 190, FLOOR + 40], [140 + i * 190, FLOOR - 20], [200 + i * 190, FLOOR - 10], [230 + i * 190, FLOOR + 40]]), { fill: '#d9a86a', lw: 6 });
}
function sea(t, layer) {
  if (layer === 'back') {
    for (let i = 0; i < 6; i++) { const x = -60 + i * 200, sw = Math.sin(t * 2 + i) * 18;
      stroke(spline([[x, FLOOR], [x + sw, FLOOR - 200], [x - sw, FLOOR - 400], [x + sw, FLOOR - 560]], false), 16, { line: '#1f7a5a' }); }
    for (let i = 0; i < 14; i++) { const u = ((t * .25 + hash(i)) % 1), x = hash(i * 3.3) * 1080 + Math.sin(t * 3 + i) * 10, y = lerp(1500, -200, u); shape(ell(x, y, 10 + hash(i) * 10, 10 + hash(i) * 10, 12), { fill: 'rgba(200,240,255,.35)', lw: 4, line: '#bfe9ff' }); }
  } else {
    for (let i = 0; i < 4; i++) { const x = 40 + i * 300; shape(spline([[x - 60, FLOOR + 90], [x - 50, FLOOR - 40], [x - 10, FLOOR - 120], [x + 20, FLOOR - 50], [x + 50, FLOOR - 140], [x + 70, FLOOR + 90]]), { fill: i % 2 ? '#ff7f50' : '#ff5e8a', lw: 6 }); }
  }
}

// "La torre" — prueba de estilo Art Deco · 1080×1920 · 24 fps · determinista en t
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import * as B from './engine/bulbs.js';
import { makeCam } from './engine/cam.js';

const { C, clamp, lerp, seg, ss, eio, eo, back, TAU } = D;
const W = 1080, H = 1920, CX = W / 2;
const CORAL = '#E2694B';
export const DUR = 34;

// ---------------- tiempos (una sola fuente; el mix lee window.EV) ----------------
const IGN = 0.5;                                  // el foco coral se enciende
const BANDS = [2, 20, 38, 56, 74, 96, 118];       // bordes de los 6 pisos (m)
const TB = [12, 14, 16, 18, 20, 22];              // cada piso queda encendido en el tiempo 1 del compás
const RISE = 1.4;                                 // la luz tarda 1,4 s en subir un piso
const LABELS = ['DESPERTAR', 'MOVERTE', 'APRENDER', 'CREAR', 'CUMPLIR', 'DESCANSAR'];
const SHUT = [23.0, 23.5], OPEN1 = [23.75, 24.15]; // puertas: cierran sobre la torre, se abren al dial
const TICK0 = 24.2, TICKDT = 0.2;                 // el dial cuenta 1..6
const OPEN2 = [25.75, 26.25];                     // el dial se abre por la costura → la corona
const LET = [26.5, 27, 27.5, 28, 28.5, 29, 29.5]; // E N F O Q U E
const CHASE = 30.0, PULL = [30.0, 33.6], TITLE = 30.0;
const SPIRE = [29.6, 30.4];                       // la luz sube a la punta de la aguja

const SUBS = [
  [0.7, 3.6, 'Nadie va a encender tu luz por ti.'],
  [4.6, 8.3, 'Pero cada piso que subes… se queda encendido.'],
  [11.5, 13.2, 'Un hábito.'],
  [13.3, 15.1, 'Otro.'],
  [15.3, 17.3, 'Y otro más.'],
  [18.1, 20.1, 'Desde abajo nadie lo ve.'],
  [20.4, 22.3, 'Tú sí.'],
  [29.8, 31.7, 'Enciende tu torre.'],
  [31.8, 33.7, 'Un piso a la vez.'],
];

export const EV = [
  { t: IGN, type: 'ignite' },
  ...TB.map((t, i) => ({ t, type: 'floor', i })),
  { t: SHUT[1], type: 'doorshut' }, { t: OPEN1[0], type: 'dooropen' },
  ...[0, 1, 2, 3, 4, 5].map(i => ({ t: TICK0 + i * TICKDT, type: 'tick', i })),
  { t: OPEN2[0], type: 'dooropen' },
  ...LET.map((t, i) => ({ t, type: 'letter', i })),
  { t: SPIRE[0], type: 'spire' }, { t: TITLE, type: 'title' },
];

// ---------------- geometría de la torre (metros, y hacia arriba, plano z = 0) ----------------
const halfW = y => y < 60 ? 22 : y < 96 ? 17 : y < 120 ? 12.5 : 9;
const SECT = [[0, 60, 22], [60, 96, 17], [96, 120, 12.5], [120, 142, 9]];
const CROWN_Y = 142, CROWN_R = 9, SPIRE_B = 151, SPIRE_T = 190;
const SIGN = { y0: 125.5, y1: 138.5, hw: 8.2 };

function outline() {
  const L = [];
  L.push([-22, 0]);
  for (const [y0, y1, hw] of SECT) { L.push([-hw, y0]); L.push([-hw, y1]); }
  for (let i = 0; i <= 32; i++) { const a = Math.PI - Math.PI * i / 32; L.push([Math.cos(a) * CROWN_R, CROWN_Y + Math.sin(a) * CROWN_R]); }
  for (const [y0, y1, hw] of [...SECT].reverse()) { L.push([hw, y1]); L.push([hw, y0]); }
  L.push([22, 0]);
  // quitar duplicados consecutivos
  return L.filter((p, i) => i === 0 || p[0] !== L[i - 1][0] || p[1] !== L[i - 1][1]);
}
const OUT = outline();

// ventanas por piso
const WINS = [];
for (let b = 0; b < 6; b++) {
  const y0 = BANDS[b], y1 = BANDS[b + 1];
  for (let y = y0 + 1.4; y + 2.2 <= y1 - 0.8; y += 3.6) {
    const hw = halfW(y + 1.1);
    for (let x = 2.6; x + 1.5 <= hw - 1.6; x += 3.0) for (const s of [-1, 1]) WINS.push({ x: s * x + (s < 0 ? -1.5 : 0), y, w: 1.5, h: 2.2, b });
  }
}
// luz coral: altura en función del tiempo
function lightY(t) {
  if (t < TB[0] - RISE) return BANDS[0];
  for (let i = 0; i < 6; i++) {
    if (t < TB[i] - RISE) return BANDS[i];
    if (t <= TB[i]) return lerp(BANDS[i], BANDS[i + 1], eio(seg(t, TB[i] - RISE, TB[i])));
  }
  if (t < SPIRE[0]) return lerp(BANDS[6], CROWN_Y + 3, eio(seg(t, 22.2, 23.0)));
  return lerp(CROWN_Y + 3, SPIRE_T, eio(seg(t, SPIRE[0], SPIRE[1])));
}
// instante en que la luz pasa por la altura y (para encender ventanas en orden)
for (const w of WINS) {
  const yc = w.y + w.h / 2, i = w.b; let lo = TB[i] - RISE, hi = TB[i];
  for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (lightY(m) < yc) lo = m; else hi = m; }
  w.on = hi;
}
const flash = (t, t0) => t < t0 ? 0 : (t - t0 < .18 ? 1 + .6 * (1 - (t - t0) / .18) : 1);

// vecinos (más atrás, sin luz)
const NB = [{ x: -60, w: 26, h: 112, z: 70 }, { x: 64, w: 24, h: 128, z: 80 }, { x: -104, w: 30, h: 84, z: 110 }, { x: 108, w: 28, h: 96, z: 120 }, { x: -150, w: 34, h: 70, z: 150 }, { x: 150, w: 30, h: 76, z: 150 }];
// estrellas en la bóveda
const STARS = []; { const r = D.mulberry(7); for (let i = 0; i < 160; i++) STARS.push([lerp(-3000, 3000, r()), lerp(200, 5200, r()), 3000 + r() * 500, r()]); }

// ---------------- cámara ----------------
const LOW = { y: 1.4, z: -34, f: 600, pitch: 0.5 };
const LOW2 = { y: 1.4, z: -34, f: 600, pitch: 1.02 };
const FRONT = (y, f) => ({ y, z: -600, f, pitch: 0 });
const lerpCam = (a, b, u) => ({ y: lerp(a.y, b.y, u), z: -Math.exp(lerp(Math.log(-a.z), Math.log(-b.z), u)), f: Math.exp(lerp(Math.log(a.f), Math.log(b.f), u)), pitch: lerp(a.pitch, b.pitch, u) });
const trackY = t => lerp(26, 106, seg(t, 11, 22));
function camAt(t) {
  let c;
  if (t < 9) c = lerpCam(LOW, LOW2, eio(seg(t, 4, 9)));
  else if (t < 11) c = lerpCam(LOW2, FRONT(26, 10800), eio(seg(t, 9, 11)));
  else if (t < 22.2) c = FRONT(trackY(t), 10800);
  else if (t < 26) c = lerpCam(FRONT(106, 10800), FRONT(98, 5000), eio(seg(t, 22.2, 23.2)));
  else if (t < PULL[0]) c = lerpCam(FRONT(132.5, 27500), FRONT(133, 29500), seg(t, 26, PULL[0]));
  else c = lerpCam(FRONT(133, 29500), FRONT(122, 3900), eio(seg(t, PULL[0], PULL[1])));
  return makeCam({ x: 0, y: c.y, z: c.z, f: c.f, pitch: c.pitch, W, H });
}

// ---------------- dibujo del mundo ----------------
function sky(g, cam) {
  const hz = cam.P(0, cam.y, 1e6)[1];
  const gr = g.createLinearGradient(0, Math.min(hz - 1400, 0), 0, hz);
  gr.addColorStop(0, '#04060b'); gr.addColorStop(.7, C.night); gr.addColorStop(1, '#10231f');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (hz < H) { g.fillStyle = C.ink; g.fillRect(0, hz, W, H - hz); }
  for (const [x, y, z, k] of STARS) {
    const [sx, sy, sz] = cam.P(x, y, z); if (sz < 1 || sx < -5 || sx > W + 5 || sy < -5 || sy > hz - 20) continue;
    g.fillStyle = `rgba(243,217,139,${.25 + .45 * k})`; g.fillRect(sx, sy, 1.6 + k * 1.4, 1.6 + k * 1.4);
  }
}
const prj = (cam, pts, z = 0) => pts.map(([x, y]) => { const p = cam.P(x, y, z); return [p[0], p[1]]; });

function plaza(g, cam) {
  const hz = cam.P(0, cam.y, 1e6)[1]; if (hz > H - 4) return;
  const ln = (a, b, al) => { const p = cam.P(...a), q = cam.P(...b); if (p[2] < .2 || q[2] < .2) return; D.gline(g, [[p[0], p[1]], [q[0], q[1]]], { w: 1, alpha: al }); };
  for (let x = -120; x <= 120; x += 8) ln([x, 0, -38], [x, 0, 600], .22 + (x === 0 ? .3 : 0));
  for (let z = -36; z <= 600; z += (z < 60 ? 6 : 24)) ln([-120, 0, z], [120, 0, z], .18);
}
function neighbours(g, cam) {
  for (const n of [...NB].sort((a, b) => b.z - a.z)) {
    const hw = n.w / 2, s1 = n.h * .78, s2 = n.h * .92;
    const pts = prj(cam, [[n.x - hw, 0], [n.x - hw, s1], [n.x - hw * .7, s1], [n.x - hw * .7, s2], [n.x - hw * .4, s2], [n.x - hw * .4, n.h], [n.x + hw * .4, n.h], [n.x + hw * .4, s2], [n.x + hw * .7, s2], [n.x + hw * .7, s1], [n.x + hw, s1], [n.x + hw, 0]], n.z);
    D.airbrush(g, pts, { base: '#14161c', dark: '#07080b', light: '#20232b', dir: -2.3 });
    D.gline(g, pts, { w: 1.2, alpha: .35 });
  }
}

function tower(g, cam, t, o = {}) {
  const { part = 1, lit = true } = o;
  const P = (x, y) => { const p = cam.P(x, y, 0); return [p[0], p[1]]; };
  const out = OUT.map(([x, y]) => P(x, y));
  const ppm = cam.scaleAt(0, cam.y, 0);
  // relleno laca aerografiado + filo dorado del lado iluminado
  if (part > .02) D.airbrush(g, out, { base: '#1b1712', dark: '#070605', light: '#3a3022', dir: -2.25, rim: 2.2, alpha: clamp(part * 1.6) });
  // ventanas
  if (part > .5) {
    const a = seg(part, .5, 1);
    g.save(); g.globalAlpha *= a;
    for (const w of WINS) {
      const q = [P(w.x, w.y), P(w.x + w.w, w.y), P(w.x + w.w, w.y + w.h), P(w.x, w.y + w.h)];
      const v = lit ? flash(t, w.on) : 0;
      g.beginPath(); q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath();
      if (v > 0) {
        const hv = D.hash(w.x * 3.1 + w.y * 7.3), tone = D.mix('#e8a64e', '#fff0c4', hv * .8);
        const gr = g.createLinearGradient(q[0][0], q[3][1], q[1][0], q[0][1]); gr.addColorStop(0, D.mix('#6a4a1e', tone, Math.min(1, v))); gr.addColorStop(1, D.mix('#4a3014', D.mix(tone, '#c9862e', .35), Math.min(1, v)));
        g.fillStyle = gr; g.fill(); if (v > 1) { g.fillStyle = `rgba(255,246,214,${(v - 1) * 1.2})`; g.fill(); }
        const mx = (q[0][0] + q[1][0]) / 2; g.strokeStyle = 'rgba(60,38,12,.75)'; g.lineWidth = Math.max(1, (q[1][0] - q[0][0]) * .08);
        g.beginPath(); g.moveTo(mx, q[0][1]); g.lineTo(mx, q[3][1]); g.stroke();
      }
      else { g.fillStyle = '#0d0b08'; g.fill(); g.strokeStyle = 'rgba(201,162,75,.28)'; g.lineWidth = 1; g.stroke(); }
    }
    // resplandor por piso encendido
    if (lit) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let b = 0; b < 6; b++) {
        const v = clamp(seg(t, TB[b] - RISE, TB[b])); if (v <= 0) continue;
        const yA = BANDS[b], yB = lerp(BANDS[b], BANDS[b + 1], v), hw = halfW(yA + .5);
        const p0 = P(0, yA), p1 = P(0, yB), wpx = (P(hw, yA)[0] - p0[0]);
        const gr = g.createLinearGradient(p0[0] - wpx, 0, p0[0] + wpx, 0);
        gr.addColorStop(0, 'rgba(255,190,90,0)'); gr.addColorStop(.5, 'rgba(255,190,90,.10)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
        g.fillStyle = gr; g.fillRect(p0[0] - wpx * 1.3, p1[1], wpx * 2.6, p0[1] - p1[1]);
      }
      g.restore();
    }
    g.restore();
  }
  // pilastras verticales (estrías)
  if (part > .3) {
    const a = seg(part, .3, .9);
    for (const [y0, y1, hw] of SECT) for (let x = 2.0; x < hw - .4; x += 3.0) for (const s of [-1, 1]) {
      if (y0 >= 120) continue;
      D.gline(g, [P(s * x, y0 + .3), P(s * x, y1 - .3)], { w: 1, alpha: .32 * a, part: a });
    }
  }
  // líneas de piso (bandas) con chevrones finos
  for (let b = 1; b < 7; b++) {
    const y = BANDS[b], hw = halfW(y - .1), v = lit ? clamp(seg(t, TB[b - 1] - .2, TB[b - 1] + .1)) : 0;
    D.gline(g, [P(-hw, y), P(hw, y)], { w: 2, part: clamp(part * 1.4 - .2), glow: v * .8 * (1 - seg(t, TB[b - 1] + .1, TB[b - 1] + 1.2)) });
  }
  // contorno dorado: se dibuja desde el eje
  D.gline(g, out, { w: Math.max(2, Math.min(3.4, ppm * .08)), part, glow: .25 });
  // abanico en el arco de la corona
  if (part > .8) {
    const a = seg(part, .8, 1), c = P(0, CROWN_Y), r = c[1] - P(0, CROWN_Y + CROWN_R * .82)[1];
    D.sunburst(g, c[0], c[1], { rays: 17, r0: r * .18, r1: r, a0: Math.PI, a1: TAU, mode: 'lines', w: Math.max(1.2, r * .02), alpha: .8 * a });
  }
  // aguja
  if (part > .9) {
    const a = seg(part, .9, 1), pts = [P(-1.5, SPIRE_B), P(0, SPIRE_T), P(1.5, SPIRE_B)];
    D.drawShape(g, pts, { lw: 1.6, alpha: a });
    for (const y of [155, 160, 166]) D.gline(g, [P(-1.1 * (SPIRE_T - y) / 39, y), P(1.1 * (SPIRE_T - y) / 39, y)], { w: 1.2, alpha: a });
  }
  // canal central (eje)
  for (const s of [-1, 1]) D.gline(g, [P(s * 1.25, 0), P(s * 1.25, CROWN_Y)], { w: 1.4, alpha: .9 });
}

// la luz coral y su estela
function coralTrail(g, cam, t) {
  const ly = Math.min(lightY(t), CROWN_Y), p = cam.P(0, ly, 0), ppm = cam.scaleAt(0, ly, 0), base = cam.P(0, BANDS[0], 0);
  if (t > TB[0] - RISE) D.gline(g, [[base[0], base[1]], [p[0], p[1]]], { w: Math.max(2.2, Math.min(5, ppm * .16)), color: CORAL, glow: .9 });
}
function coralLight(g, cam, t) {
  const ly = lightY(t), p = cam.P(0, ly, 0), ppm = cam.scaleAt(0, ly, 0);
  const vy = (lightY(t + .04) - lightY(t - .04)) / .08;
  if (vy > 2) D.speedLines(g, p[0], p[1] + 10, Math.PI / 2, { n: 5, len: Math.min(320, vy * 8), spread: 34, w: 3, color: CORAL, alpha: clamp(vy / 30), seed: Math.floor(t * 12) });
  const r = clamp(ppm * 1.9, 26, 64);
  D.glow(g, p[0], p[1], r * 4, CORAL, .55);
  D.drawShape(g, D.starPts(p[0], p[1], r, .24), { color: CORAL, lw: 1.6 });
  D.sparkle(g, p[0], p[1], r * .5, { color: '#fff1e6', alpha: .9 });
}

function world(g, t, o = {}) {
  const cam = camAt(t);
  sky(g, cam);
  // rayos de sol detrás de la corona (corona y final)
  if (t >= 26) {
    const c = cam.P(0, CROWN_Y + 2, 0), pp = cam.scaleAt(0, CROWN_Y, 0);
    D.sunburst(g, c[0], c[1], { rays: 64, r0: pp * 12, r1: 2600, mode: 'both', w: 2, alpha: .32 * ss(seg(t, 26, 27.5)), rot: t * .01, part: ss(seg(t, 26, 27.5)) });
  }
  if (t >= PULL[0]) {
    const c = cam.P(0, SPIRE_T, 0), a = ss(seg(t, PULL[0] + .6, PULL[0] + 2));
    for (const s of [-1, 1]) D.beam(g, c[0], c[1] + 40, -Math.PI / 2 + s * (.32 + .1 * Math.sin(t * .9 + s)), 1700, 420, .14 * a);
  }
  plaza(g, cam);
  neighbours(g, cam);
  tower(g, cam, t, o);
  const part = o.part ?? 1;
  coralTrail(g, cam, t);
  // panel y marquesina ENFOQUE (apagada hasta el clímax)
  if (part > .8) {
    const a = seg(part, .8, 1), P = (x, y) => { const q = cam.P(x, y, 0); return [q[0], q[1]]; }, ppm = cam.scaleAt(0, SIGN.y0, 0);
    const pts = [P(-SIGN.hw, SIGN.y0), P(SIGN.hw, SIGN.y0), P(SIGN.hw, SIGN.y1), P(-SIGN.hw, SIGN.y1)];
    g.save(); g.globalAlpha *= a; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = '#0a0706'; g.fill(); g.restore();
    D.gline(g, [...pts, pts[0]], { w: 2, double: Math.max(2, ppm * .18), alpha: a });
  }
  if (part > .95) {
    const sign = B.buildSign('ENFOQUE', { size: 260, spacing: 21, track: .1 });
    const pL = cam.P(-SIGN.hw + .7, (SIGN.y0 + SIGN.y1) / 2, 0), pR = cam.P(SIGN.hw - .7, (SIGN.y0 + SIGN.y1) / 2, 0);
    const s = (pR[0] - pL[0]) / sign.w, top = cam.P(0, SIGN.y1 - .6, 0)[1];
    const sh = sign.h * s, py = cam.P(0, (SIGN.y0 + SIGN.y1) / 2, 0)[1] - sh * .52;
    B.drawSign(g, sign, pL[0], Math.max(py, top), s, { lit: t < LET[0] ? B.litAll(0) : B.litSequence(t, LET, { chaseFrom: CHASE, chaseSpeed: 16 }), color: '#ff8a66', letterGlow: t < LET[0] ? 0 : 1 });
  }
  coralLight(g, cam, t);
  if (t >= SPIRE[1]) { const c = cam.P(0, SPIRE_T, 0); D.sparkle(g, c[0], c[1], 46 * (1 + .25 * Math.sin(t * 5)), { color: '#fff1e6' }); }
  D.vignette(g, W, H, .45);
}

// ---------------- escenas en pantalla ----------------
function scene1(g, t) {
  D.ground(g, W, H, { vig: .6 });
  const v = flash(t, IGN), bx = CX;
  // la luz baja hasta la base de la torre del plano 2 (match por forma)
  const base = camAt(4).P(0, BANDS[0], 0);
  const by = lerp(840, base[1], eio(seg(t, 3.2, 4)));
  if (v > 0) D.sunburst(g, bx, by, { rays: 56, r0: 120, r1: 2200, mode: 'wedges', colorA: 'rgba(226,105,75,.06)', alpha: ss(seg(t, IGN, IGN + 1.2)) * (1 - seg(t, 3.2, 4)) });
  // línea dorada que nace de la luz: será el eje de la torre
  const lp = eio(seg(t, 2.3, 3.5));
  if (lp > 0) D.gline(g, [[bx, by], [bx, lerp(by, -10, lp)]], { w: 2.4, glow: .7 });
  if (lp > 0) D.gline(g, [[bx, by], [bx, lerp(by, H + 10, lp)]], { w: 2.4, glow: .7 });
  if (t < IGN) { // foco apagado: cristal oscuro y filamento
    // antes de encenderse: foco frío pero legible (rayos tenues, cristal con reflejo y filete dorado)
    D.sunburst(g, bx, by, { rays: 56, r0: 120, r1: 2200, mode: 'wedges', colorA: 'rgba(201,162,75,.05)' });
    D.glow(g, bx, by, 260, '#c9a24b', .12);
    const gr = g.createRadialGradient(bx - 14, by - 14, 0, bx, by, 46); gr.addColorStop(0, '#5a4636'); gr.addColorStop(.5, '#2a1f17'); gr.addColorStop(1, '#0e0a07');
    g.beginPath(); g.arc(bx, by, 46, 0, TAU); g.fillStyle = gr; g.fill();
    D.gline(g, D.arcPts(bx, by, 46, 0, TAU, 48), { w: 2.2 }); D.gline(g, D.arcPts(bx, by, 58, 0, TAU, 48), { w: 1 });
    D.gline(g, [[bx - 10, by + 8], [bx - 4, by - 8], [bx + 4, by + 8], [bx + 10, by - 8]], { w: 1.4, color: '#8a5a3a' });
    return;
  }
  const r = 64 * (1 + .35 * Math.max(0, v - 1)) * lerp(1, .55, seg(t, 3.2, 4));
  D.glow(g, bx, by, r * 6, CORAL, .35 * Math.min(v, 1.3));
  D.drawShape(g, D.starPts(bx, by, r, .24), { color: CORAL, halo: .8 * (1 - seg(t, 3.2, 4)), lw: 2 });
  D.sparkle(g, bx, by, r * .55, { color: '#fff1e6', alpha: Math.min(1, v) });
}

const ACT = t => { let n = -1; for (let i = 0; i < 6; i++) if (t >= TB[i] - RISE - .1) n = i; return n; };
function plaque(g, t) {
  if (t < TB[0] - RISE - .1 || t > TB[5] + 1.0) return;
  const i = ACT(t), t0 = TB[i] - RISE - .1, t1 = i < 5 ? TB[i + 1] - RISE - .1 : TB[5] + 1.0;
  const p = clamp(seg(t, t0, t0 + .45)), out = clamp(seg(t, t1 - .2, t1));
  T.titleBar(g, LABELS[i], CX, 250, { p, out, size: 70, sub: `PISO ${i + 1} DE 6`, subSize: 26, wings: true });
}

function doorLeaves(g, close) { // hojas que se deslizan desde los bordes hasta la costura
  const w = CX * eio(close);
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? 0 : W - w, x1 = s < 0 ? w : W;
    g.fillStyle = '#0b0907'; g.fillRect(x0, 0, x1 - x0, H);
    const ex = s < 0 ? x1 : x0;
    D.sunburst(g, ex, H / 2, { rays: 22, r0: 40, r1: 900, a0: s < 0 ? Math.PI / 2 : -Math.PI / 2, a1: s < 0 ? Math.PI * 1.5 : Math.PI / 2, mode: 'lines', w: 2, alpha: .55 });
    D.gline(g, [[ex, 0], [ex, H]], { w: 3, glow: .4 });
    D.gline(g, [[ex - s * 22, 0], [ex - s * 22, H]], { w: 1.2 });
    D.chevrons(g, Math.min(x0, x1) + 30, Math.max(x0, x1) - 30, H - 140, { n: 6, h: 24, rows: 2 });
  }
}
function doorsClosed(g) { doorLeaves(g, 1); D.glow(g, CX, H / 2, 260, '#ffcf7a', .25); }

function dialScene(g, t) {
  D.ground(g, W, H, { vig: .5 });
  D.sunburst(g, CX, 1060, { rays: 48, r0: 470, r1: 2200, mode: 'wedges', alpha: .9 });
  const k = lerp(.93, 1.06, seg(t, OPEN1[0], OPEN2[0]));
  g.save(); g.translate(CX, 1000); g.scale(k, k); g.translate(-CX, -1000);
  D.archFrame(g, CX, 1500, 900, 1180, { rings: 3, gap: 16, steps: 3, burst: false, lw: 2.4 });
  let n = 0; for (let i = 0; i < 6; i++) if (t >= TICK0 + i * TICKDT) n = i + 1;
  const tn = TICK0 + (n - 1) * TICKDT, val = n === 0 ? 0 : (n - 1 + back(seg(t, tn, tn + .12), 2.2)) / 6;
  const lit = clamp(seg(t, TICK0 + 5 * TICKDT, TICK0 + 5 * TICKDT + .25));
  T.dial(g, CX, 1080, 400, val, { labels: ['0', '1', '2', '3', '4', '5', '6'], lit, needleColor: CORAL });
  T.floorMedallion(g, String(n), CX, 1360, 120, { sub: 'PISOS', lit });
  g.restore();
}

function crownStart(g, t) { world(g, t); }

// ---------------- subtítulos (hasta dos líneas) ----------------
function subtitle(g, t) {
  for (const [t0, t1, txt] of SUBS) {
    if (t < t0 || t > t1) continue;
    const p = seg(t, t0, t0 + .35), out = seg(t, t1 - .25, t1), size = 44;
    if (T.measure(g, txt, size, T.FONTS.sans, 1, 600) <= 860) T.subtitleCard(g, txt, { p, out, cx: CX, cy: 1530, size, maxW: 1000 });
    else {
      const wds = txt.split(' '); let best = 1, bd = 1e9;
      for (let i = 1; i < wds.length; i++) { const d = Math.abs(T.measure(g, wds.slice(0, i).join(' '), size, T.FONTS.sans, 1, 600) - T.measure(g, wds.slice(i).join(' '), size, T.FONTS.sans, 1, 600)); if (d < bd) { bd = d; best = i; } }
      T.subtitleCard(g, wds.slice(0, best).join(' '), { p, out, cx: CX, cy: 1490, size, maxW: 1000 });
      T.subtitleCard(g, wds.slice(best).join(' '), { p, out, cx: CX, cy: 1580, size, maxW: 1000 });
    }
  }
}
export function TEXTS(t) {
  const o = [];
  const i = ACT(t);
  if (i >= 0 && t <= TB[5] + 1.0) o.push({ id: 'plaque', text: LABELS[i], x0: 200, y0: 180, x1: 880, y1: 320 });
  if (t >= TITLE + .6) o.push({ id: 'title', text: 'MODO ENFOQUE', x0: 120, y0: 260, x1: 960, y1: 420 });
  return o;
}

// ---------------- composición ----------------
let OFF = null;
const off = () => OFF || (OFF = Object.assign(document.createElement('canvas'), { width: W, height: H }));
function swing(g, drawOld, u) { // la imagen saliente se parte en dos hojas con bisagra en los bordes
  const o = off(), og = o.getContext('2d'); og.setTransform(1, 0, 0, 1, 0, 0); drawOld(og);
  const a = eio(u) * Math.PI / 2 * .98, k = Math.cos(a);
  for (const s of [-1, 1]) {
    g.save();
    if (s < 0) { g.translate(0, 0); g.scale(k, 1); g.drawImage(o, 0, 0, CX, H, 0, 0, CX, H); g.fillStyle = `rgba(0,0,0,${.6 * (1 - k)})`; g.fillRect(0, 0, CX, H); }
    else { g.translate(W, 0); g.scale(k, 1); g.drawImage(o, CX, 0, CX, H, -CX, 0, CX, H); g.fillStyle = `rgba(0,0,0,${.6 * (1 - k)})`; g.fillRect(-CX, 0, CX, H); }
    g.restore();
  }
  if (u < .35) D.gline(g, [[CX, 0], [CX, H]], { w: 2.4, glow: 1 - u / .35 });
}

export function renderFilm(g, t) {
  if (t < 4) scene1(g, t);
  else if (t < SHUT[0]) world(g, t, { part: eio(seg(t, 4, 7)) });
  else if (t < OPEN1[0]) { world(g, t); doorLeaves(g, seg(t, SHUT[0], SHUT[1])); if (t >= SHUT[1]) doorsClosed(g); }
  else if (t < OPEN1[1]) { dialScene(g, t); swing(g, og => doorsClosed(og), seg(t, OPEN1[0], OPEN1[1])); }
  else if (t < OPEN2[0]) dialScene(g, t);
  else if (t < OPEN2[1]) { world(g, 26); swing(g, og => dialScene(og, t), seg(t, OPEN2[0], OPEN2[1])); }
  else world(g, t);
  if (t >= 9.5 && t < 23.2) plaque(g, t);
  if (t >= TITLE) T.titleBar(g, 'MODO ENFOQUE', CX, 330, { p: seg(t, TITLE, TITLE + 1.6), size: 76, sub: 'UN PISO A LA VEZ', subSize: 28 });
  subtitle(g, t);
  // fundido final a negro en el último medio segundo
  if (t > DUR - .5) { g.fillStyle = `rgba(0,0,0,${seg(t, DUR - .5, DUR)})`; g.fillRect(0, 0, W, H); }
}

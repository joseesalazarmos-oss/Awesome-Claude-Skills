// "Optimizado" — sci-fi sitcom toon · 1080×1920 · 24 fps · determinista en t
// Personajes a 12 fps (q); cámara, portal y barridos a 24 fps
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, TAU } from './engine/lib.js';
import { W, H, INK, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, screenRect, reset, S, tx as txw } from './engine/toon.js';
import { tono, nora, hand, PAL, sandwich, coffeeMug, pigeon, buzon } from './engine/chars.js';
import * as Wd from './engine/worlds.js';

export const DUR = 48.5;
const q = t => Math.floor(t * 12 + 1e-6) / 12;
const J = async f => { try { const r = await fetch(f); if (r.ok) return await r.json(); } catch (e) { } return null; };
const LINES = await J('lines.json'), DURS = (await J('voces/dur.json')) || {}, LIPS = (await J('voces/lips.json')) || {};
const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));
const vdur = id => DURS[id] ?? .8;

// —— diálogo: id → inicio ——
export const VO = { t1: 1.25, n1: 3.05, n2: 8.45, t2: 11.15, n3: 12.1, n4: 17.15, n5: 18.6, n6: 19.95, t3: 20.85, n7: 27.4, t4: 33.6, n8: 36.0, n9: 40.3 };
// —— planos [inicio, fin, nombre, mundo] ——
export const SHOTS = [
  [0, 2.25, 'bed', 'home'], [2.25, 4.75, 'two', 'home'], [4.75, 5.9, 'tCU', 'home'], [5.9, 8.0, 'open', 'home'],
  [8.0, 15.6, 'prod', 'prod'], [15.6, 16.8, 'belly', 'prod'],
  [16.8, 18.2, 'gym', 'gym'], [18.2, 19.4, 'zen', 'zen'], [19.4, 20.6, 'inbox', 'inbox'],
  [20.6, 22.5, 'scream', 'inbox'], [22.5, 26.8, 'calc', 'quiet'], [26.8, 30.0, 'screen', 'quiet'], [30.0, 31.75, 'open2', 'quiet'],
  [31.75, 39.6, 'park', 'park'], [39.6, 43.6, 'button', 'park'], [43.6, DUR, 'title', 'title'],
];
const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
// barridos por el portal: [tc, media duración, giro]
export const WIPES = [[8.0, .2, 2.2], [16.8, .18, 2.4], [18.2, .14, 2.6], [19.4, .12, 2.8], [31.75, .32, .8]];
const TAGS = [
  [8.25, 15.55, 'PLAN 01', 'PRODUCTIVIDAD +340%', '#f4c430', INK],
  [16.95, 18.15, 'PLAN 02', 'CARDIO OBLIGATORIO', '#0fa3a3', '#fff'],
  [18.3, 19.35, 'PLAN 03', 'CALMA EN 4:00', '#ff5e5b', '#fff'],
  [19.5, 20.55, 'PLAN 04', 'INBOX CERO', '#e63946', '#fff'],
  [32.1, 39.5, 'PLAN 05', 'NADA', '#8a6a4a', '#fff'],
];
// momentos clave
export const T = {
  pop: .62, noraIn: [2.3, 2.92], alarmsOff: 2.95, tic: [5.0, 5.35], armDown: 5.95, armUp: 6.2, press: 6.5, burst: 6.55,
  suck: [7.15, 7.6], noraGo: [7.4, 7.75], rush: [7.68, 8.0],
  stopType: 12.1, look: 13.6, gurgle: 15.95, chomp: [19.6, 19.85], silence: 22.5,
  dots: [23.3, 23.9, 24.5, 25.1, 25.7, 26.3], rows: 26.95, nada: 28.45,
  arm2: 30.25, press2: 30.6, open2: 30.65, nod: 31.2,
  smile: 37.0, tonoSmile: 37.7, coo: [35.3, 38.4], reach: 40.65, slap: 41.12, sip: [42.3, 43.0], blip: 43.15,
  title: 43.7, close: 47.6,
};
export const CUES = [
  { name: 'theme', t0: 2.95, t1: 8.0 },
  { name: 'office', t0: 8.0, t1: 15.6 },
  { name: 'sting', t0: 16.8, t1: 18.2, k: 0 }, { name: 'sting', t0: 18.2, t1: 19.4, k: 1 }, { name: 'sting', t0: 19.4, t1: 20.6, k: 2 },
  { name: 'panic', t0: 20.6, t1: 22.5 },
  { name: 'chord', t0: 28.45, t1: 31.6 },
  { name: 'tender', t0: 37.0, t1: 43.6 },
  { name: 'finale', t0: 43.7, t1: DUR },
];

// —— lip-sync ——
function talk(who, t) {
  const tq = q(t);
  for (const [id, t0] of Object.entries(VO)) {
    const L = LINE[id]; if (L.who !== who) continue;
    if (tq >= t0 && tq < t0 + vdur(id)) {
      const k = Math.floor((tq - t0) * 24), lp = LIPS[id];
      const o = lp ? (lp.o[k] ?? 0) : .5, b = lp ? (lp.b[k] ?? .5) : .5;
      return { o, w: .8 + .45 * b - .2 * o, talking: true, id };
    }
  }
  return { o: 0, w: 1, talking: false };
}
const tBlink = t => { const k = Math.floor(t * 12), c = Math.floor(k / 30); return k % 30 < 2 && hash(c * 7.1) > .35; };
const nBlink = t => { const k = Math.floor(t * 12), c = Math.floor(k / 40); return k % 40 < 2 && hash(c * 3.3 + 1) > .3; };
const popOpen = x => x <= 0 ? 0 : back(clamp(x / .3), 1.4);   // overshoot ~12 %
const landSq = (t, tl) => { const u = t - tl; if (u < 0 || u > .5) return 1; return 1 - .2 * Math.exp(-u * 9) * Math.cos(u * 30); };

function cam(cx, cy, z, rot = 0, shake = 0, t = 0) {
  reset(); translate(W / 2, H / 2);
  if (shake) { const f = Math.floor(t * 24); translate((hash(f) - .5) * shake * 2, (hash(f + 77) - .5) * shake * 2); }
  scale(z); if (rot) rotate(rot); translate(-cx, -cy);
}
const TX = 300, NX = 790, FL = Wd.FLOOR;
const TWO = [550, 1010, 1.22];   // encuadre firma a dos, se repite en cada mundo

// recorta lo que quede por debajo de y (mundo) — para esconder a Toño bajo la cobija
function clipBelow(yw) { const [, sy] = txw(0, yw); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, W, sy); g.clip(); }
// —— poses por defecto ——
function To(t, o = {}) {
  const m = talk('TOÑO', t), tq = q(t);
  return { x: TX, y: FL, t: tq, look: [.55, -.05], blink: tBlink(t), mouth: { o: m.o * 1.2, w: m.w, sm: -.3 }, headTilt: m.talking ? (m.o - .3) * .1 : Math.sin(tq * 1.7) * .03, sq: 1 + .012 * Math.sin(tq * 3.1), jit: .15, ...o };
}
function No(t, o = {}) {
  const m = talk('NORA', t), tq = q(t);
  const scr = { mode: 'face', open: nBlink(t) ? .05 : 1, look: [-.6, 0], o: m.o, curve: 0, ...(o.scr || {}) };
  return { x: NX, y: FL, t: tq, tilt: m.talking ? (m.o - .3) * .03 : 0, bob: Math.sin(tq * 2.2) * 2, arm: { a1: 2.05, a2: -1.75, grip: .25 }, ...o, scr };
}
function sucked(P, t, t0, t1, px, py) {
  const u = ei(seg(t, t0, t1)); if (u <= 0) return P;
  return { ...P, x: lerp(P.x, px, u), y: lerp(P.y, py + 200, u), s: (P.s ?? 1) * (1 - u * .95), sq: 1 + u * .6, lean: (P.lean || 0) + u * .4 };
}

// ———————————————————— planos ————————————————————
const SH = {};
// 1 · a mitad del desastre: 14 despertadores
SH.bed = (t, tq) => {
  const popU = seg(tq, T.pop, T.pop + .16), shake = t > T.pop && t < T.pop + .35 ? 10 : 4;
  cam(330, 1000, 1.45, 0, shake, t);
  Wd.home(t, { ring: 1 });
  const rise = 470 * (1 - eo(popU));
  clipBelow(1290);
  tono(To(t, { x: 240, y: FL - 60 + rise, wide: popU, jit: popU * .8, antenna: 0, look: [.3, -.3], closed: tq < T.pop, sq: landSq(tq, T.pop + .16), armR: { h: [120, -380], bend: -20 }, armL: { h: [-120, -390], bend: 20 }, brow: 1, mouth: { ...To(t).mouth, o: Math.max(To(t).mouth.o * 1.3, popU * .25) } }));
  g.restore();
  Wd.blanket(t, popU);
};
// 2 · plano a dos: entra NORA
SH.two = (t, tq) => {
  cam(...TWO);
  const ring = t < T.alarmsOff ? 1 : 0;
  Wd.home(t, { ring });
  const nx = lerp(1350, NX, eo(seg(tq, T.noraIn[0], T.noraIn[1])));
  tono(To(t, { x: 240, y: FL - 60, wide: .7, jit: ring ? .7 : .3, look: [.7, 0], brow: .9, armR: { h: [90, -200], bend: -16 }, armL: { h: [-100, -200], bend: 16 } }));
  Wd.blanket(t, 1);
  nora(No(t, { x: nx, sq: landSq(tq, T.noraIn[1]), tilt: tq < T.noraIn[1] ? -.06 : 0 }));
};
// 3 · reacción: tic en el ojo, la antena se dobla
SH.tCU = (t, tq) => {
  cam(300, 880, 2.5);
  Wd.home(t, { ring: 0 });
  const tic = T.tic.some(x => tq >= x && tq < x + .17);
  tono(To(t, { x: 240, y: FL - 60, wide: .5, lid: tic ? .55 : .1, jit: tic ? 1 : .2, antenna: .25 + .55 * ss(seg(tq, 4.9, 5.7)), look: [.8, 0], brow: .6, mouth: { o: 0, sm: -.8, skew: tic ? .6 : .2 } }));
  Wd.blanket(t, 1);
};
// 4 · NORA abre el portal; Toño es succionado
SH.open = (t, tq) => {
  const rz = ei(seg(t, T.rush[0], T.rush[1]));
  const PX = 520, PY = 640;
  cam(lerp(TWO[0], PX, rz), lerp(TWO[1], PY, rz), TWO[2] * (1 + rz * 2.8));
  Wd.home(t, { ring: 0 });
  const op = popOpen(t - T.burst);
  Wd.portal(PX, PY, 200, t, { open: op });
  // flexo: anticipación (baja) → arriba → clic
  const down = ss(seg(tq, T.armDown, T.armDown + .2)) * (1 - ss(seg(tq, T.armUp, T.armUp + .2))), up = ss(seg(tq, T.armUp, T.armUp + .22));
  const arm = { a1: 2.05 + down * .5 - up * 1.0, a2: -1.75 + up * 1.2, grip: .25 + up * .4, button: up > .5 ? (tq >= T.press && tq < T.press + .12 ? 1 : .2) : 0 };
  let P = To(t, { x: 240, y: FL - 60, wide: op > 0 ? 1 : .4, jit: op > 0 ? .8 : .2, look: op > 0 ? [.5, -.9] : [.8, 0], antenna: op > 0 ? 0 : .7, brow: 1, mouth: { o: op > 0 ? .45 : 0, sm: -.6 }, armR: { h: [90, -200], bend: -16 }, armL: { h: [-100, -200], bend: 16 } });
  const su = seg(tq, T.suck[0], T.suck[1]);
  if (su > 0) { P = sucked({ ...P, armR: { h: [140, -560], bend: -30 }, armL: { h: [-60, -580], bend: 30 } }, tq, T.suck[0], T.suck[1], PX, PY - 200); }
  if (su <= 0) { tono(P); Wd.blanket(t, 1); } else { Wd.blanket(t, 1); if (su < 1) tono(P); }
  let N = No(t, { arm, scr: { look: op > 0 ? [-.6, -.6] : [-.6, 0] } });
  N = sucked(N, tq, T.noraGo[0], T.noraGo[1], PX, PY - 200);
  if (seg(tq, T.noraGo[0], T.noraGo[1]) < 1) nora(N);
};
// 5 · mundo 1: productividad (6 brazos)
SH.prod = (t, tq) => {
  cam(...TWO);
  Wd.prod(t);
  const typing = tq < T.stopType || tq > 13.0 && tq < 15.2;
  const ty = i => typing ? (hash(Math.floor(tq * 12) * 3 + i) - .5) * 26 : 0;
  const lookDown = ss(seg(tq, T.look, T.look + .3));
  tono(To(t, {
    wide: .55, jit: .45, antenna: .35, brow: .8, look: lookDown > .5 ? [.2, .9] : [.75, -.1], sweat: t,
    armR: { h: [190, -248 + ty(0)], bend: -14 }, armL: { h: [-200, -262 + ty(1)], bend: 14 },
    extra: [[-250, -330 + ty(2)], [250, -320 + ty(3)], [-215, -420 + ty(4)], [215, -430 + ty(5)]],
  }));
  Wd.prodDesk(t);
  nora(No(t, { x: 830, scr: { look: [-.7, 0] } }));
};
// 6 · reacción: la panza
SH.belly = (t, tq) => {
  cam(330, 1020, 1.9);
  Wd.prod(t, { fall: .3 });
  const gl = tq > T.gurgle && tq < T.gurgle + .25;
  tono(To(t, { wide: .3, lid: .35, jit: .25, antenna: .6, brow: 1.2, look: [.1, .95], mouth: { o: 0, sm: -1, skew: .3 }, sq: gl ? 1.03 : 1, armR: { h: [40, -170], bend: -40 }, armL: { h: [-50, -150], bend: 30 } }));
};
// 7–9 · ametralladora: mismo encuadre, cambia el mundo
SH.gym = (t, tq) => {
  cam(...TWO);
  Wd.gym(t);
  Wd.treadmill(TX + 20, FL, t, 3);
  const ph = tq * 22, run = [[Math.sin(ph) * 46, -Math.max(0, Math.cos(ph)) * 30], [-Math.sin(ph) * 46, -Math.max(0, -Math.cos(ph)) * 30]];
  tono(To(t, { y: FL - 50, legs: run, lean: .16, sq: .93, wide: 1, jit: .7, antenna: 1, brow: 1.2, look: [.9, 0], mouth: { o: .55, w: 1.2, sm: -.8 }, sweat: t * 2, tieSwing: 18,
    armR: { h: [130 + Math.sin(ph) * 60, -190], bend: -30 }, armL: { h: [-110 - Math.sin(ph) * 60, -190], bend: 30 } }));
  nora(No(t, { x: NX + 40, scr: { look: [-.7, 0] } }));
};
SH.zen = (t, tq) => {
  cam(...TWO);
  const beep = [18.4, 18.9].some(x => tq >= x && tq < x + .17) ? 1 : 0;
  Wd.zen(t, { beep });
  const fl = -170 + Math.sin(tq * 5) * 14;
  tono(To(t, { y: FL + fl, pose: 'lotus', closed: true, jit: .6, antenna: -.2, brow: 1.4, mouth: { o: .7, w: .6, sm: -.4 }, armR: { h: [190, -250], bend: -20 }, armL: { h: [-200, -250], bend: 20 } }));
  nora(No(t, { x: NX + 40, scr: { look: [-.7, -.3] } }));
};
SH.inbox = (t, tq) => {
  cam(...TWO);
  Wd.inbox(t);
  const ch = seg(tq, T.chomp[0], T.chomp[1]), bitten = tq >= T.chomp[1];
  const by = -Math.sin(Math.PI * seg(tq, T.chomp[0] - .15, T.chomp[1] + .1)) * 180;
  tono(To(t, { wide: bitten ? 1 : .5, jit: .5, antenna: .5, brow: 1, look: bitten ? [.6, .8] : [.7, .3], mouth: { o: bitten ? .35 : 0, sm: -.7 }, armR: { h: [170, -250], bend: -20 }, armL: { h: [-100, -200], bend: 20 } }));
  if (!bitten) sandwich(TX + 175, FL - 262, .8, 0);
  buzon(590, FL + 10 + by, .85, tq, { chomp: bitten ? 0 : Math.sin(ch * Math.PI) > .2 ? 1 : (tq > T.chomp[0] - .2 ? .6 : 0), look: [-.6, -.3], sq: landSq(tq, T.chomp[1] + .1) });
  nora(No(t, { x: NX + 60, scr: { look: [-.7, .3] } }));
};
// 10 · el grito
SH.scream = (t, tq) => {
  const viv = t > 21.25 && t < 22.0;
  cam(330, 880, 2.6, 0, viv ? 16 : 5, t);
  Wd.inbox(t);
  const m = talk('TOÑO', t);
  tono(To(t, { wide: 1, jit: 1, antenna: -.35, brow: -.8, look: [.75, -.1], mouth: { o: Math.min(1, m.o * 1.8), w: m.w * 1.1, sm: -.8 }, armR: { h: [150, -420], bend: -30, fist: true }, armL: { h: [-150, -420], bend: 30, fist: true } }));
};
// 11 · silencio: "Calculando…"
SH.calc = (t, tq) => {
  const u = seg(t, 22.5, 26.8);
  cam(lerp(800, 760, u), lerp(1150, 1080, u), lerp(1.55, 2.35, ss(u)));
  Wd.inbox(t, { freeze: 2.2, bubbles: 0 });
  const dots = T.dots.filter(x => tq >= x).length % 4;
  nora(No(t, { x: NX, scr: { mode: 'calc', dots } }));
};
// 12 · la pantalla: mañana… nada
SH.screen = (t, tq) => {
  const u = seg(t, 26.8, 30.0);
  reset(); screenRect('#3a3328');
  cam(540, 960, lerp(1, 1.08, ss(u)));
  shape(rr(40, 300, 1000, 1300, 80), { fill: PAL.crt, lw: 8, shade: () => fillOnly(rect(900, 280, 160, 1340), PAL.crtS, { boil: .3 }) });
  const X = 110, Y = 380, Wd_ = 860, Hh = 1100;
  shape(rr(X, Y, Wd_, Hh, 70), {
    fill: PAL.scr, lw: 8, shade: () => {
      for (let y = Y + 10; y < Y + Hh; y += 22) fillOnly(rect(X, y, Wd_, 6), PAL.scrD, { boil: 0 });
      const C = PAL.scrL;
      const hd = 'MAÑANA'.slice(0, Math.floor(seg(tq, 26.9, 27.3) * 6 + .999));
      text(hd, X + Wd_ / 2, Y + 120, { font: '400 120px VT323', fill: C });
      stroke([[X + 70, Y + 200], [X + Wd_ - 70, Y + 200]], 6, { line: C });
      const merged = tq >= T.nada;
      if (!merged) {
        const n = Math.floor(seg(tq, T.rows, T.rows + .5) * 6 + .999);
        for (let i = 0; i < n; i++) { const yy = Y + 250 + i * 135; text(String(8 + i * 2).padStart(2, '0') + ':00', X + 80, yy + 50, { font: '400 54px VT323', fill: C, align: 'left' }); shape(rr(X + 280, yy, Wd_ - 360, 100, 14), { line: C, lw: 5, stroke: true }); }
      } else {
        const k = back(seg(tq, T.nada, T.nada + .25), 1.6);
        push(); translate(X + Wd_ / 2, Y + 640); scale(1, k);
        shape(rr(-(Wd_ - 160) / 2, -390, Wd_ - 160, 780, 30), { line: C, lw: 7 });
        pop();
        if (tq > T.nada + .35) text('( libre )', X + Wd_ / 2, Y + 650, { font: '400 72px VT323', fill: C });
      }
    }
  });
  dot(300, 1540, 18, PAL.crtD); dot(370, 1540, 18, PAL.crtD);
};
// 13 · portal suave
SH.open2 = (t, tq) => {
  const rz = ei(seg(t, 31.35, 31.75));
  const PX = 540, PY = 760;
  cam(lerp(TWO[0], PX, rz), lerp(TWO[1], PY, rz), TWO[2] * (1 + rz * 1.6));
  Wd.inbox(t, { freeze: 2.2, bubbles: 0 });
  const up = ss(seg(tq, T.arm2, T.arm2 + .3)), op = ss(seg(t, T.open2, T.open2 + .5));
  Wd.portal(PX, PY, 150, t * .6, { open: op, spin: .6 });
  const lookN = tq > 30.9 && tq < 31.3;
  tono(To(t, { wide: .2, lid: .25, jit: .05, antenna: .2, brow: .7, look: lookN ? [.9, -.1] : [.5, -.6], mouth: { o: 0, sm: 0 }, headTilt: tq > T.nod && tq < T.nod + .25 ? .12 : 0 }));
  nora(No(t, { arm: { a1: 2.05 - up * .9, a2: -1.75 + up * 1.1, grip: .25 + up * .3, button: up > .5 ? (tq >= T.press2 && tq < T.press2 + .12 ? 1 : .2) : 0 }, scr: { look: [-.8, -.2] } }));
};
// 14 · el mundo sospechosamente normal
const PARK = [540, 1060, 1.12];
function parkScene(t, tq, { noteU = 0, reach = 0, sip = 0 } = {}) {
  Wd.park(t);
  Wd.bench(540, FL);
  const coo = T.coo.some(x => tq >= x && tq < x + .3);
  pigeon(110, FL + 60, 1.1, tq, { coo: coo ? 1 : 0, peck: !coo && Math.floor(tq * 2) % 3 === 0 ? 1 : 0 });
  const m = talk('TOÑO', t), smile = ss(seg(tq, T.tonoSmile, T.tonoSmile + .3));
  const sipping = tq >= T.sip[0] && tq < T.sip[1];
  const mugH = sipping ? [150, -420] : [170, -250];
  const armR = reach > 0 ? { h: [lerp(170, 420, ss(reach)), lerp(-250, -470, ss(reach))], bend: -20 } : { h: mugH, bend: -24 };
  tono(To(t, { x: 300, pose: 'sit', wide: 0, lid: sipping ? 0 : .22, closed: sipping, jit: 0, antenna: .1, brow: .3 - smile * .3, look: tq > 36.0 ? [.9, -.1] : [.6, .45], mouth: { o: m.o * 1.1, w: m.w, sm: -.2 + smile * .9 }, armR, armL: { h: [-60, -170], bend: 20 } }));
  if (reach <= 0) coffeeMug(300 + mugH[0] + 18, FL + mugH[1] + 30, .8, t);
  else if (noteU <= 0) { push(); translate(300 + armR.h[0] + 20, FL + armR.h[1] - 20); rotate(-.1); shape(rect(-46, -42, 92, 86), { fill: PAL.note, lw: 5 }); pop(); }
  const sm = ss(seg(tq, T.smile, T.smile + .2));
  nora(No(t, { x: 790, y: FL - 150, s: .9, scr: { look: tq > 35.6 ? [-.9, 0] : [-.3, -.3], curve: sm, note: noteU } }));
}
SH.park = (t, tq) => { const u = seg(t, 31.75, 39.6); cam(PARK[0], lerp(PARK[1], PARK[1] - 30, u), lerp(PARK[2], PARK[2] * 1.06, ss(u))); parkScene(t, tq); };
// 15 · botón: el post-it
SH.button = (t, tq) => {
  const slap = tq >= T.slap && tq < T.slap + .12;
  cam(560, 960, 1.55, 0, slap ? 9 : 0, t);
  const reach = tq >= T.reach && tq < T.slap + .35 ? seg(tq, T.reach, T.slap) : 0;
  parkScene(t, tq, { noteU: tq >= T.slap ? eo(seg(tq, T.slap, T.slap + .12)) : 0, reach: reach > 0 ? reach : (tq >= T.slap && tq < T.slap + .35 ? 1 : 0), sip: 0 });
};
// 16 · cartón final
const TITLE = 'OPTIMIZAD';
const LCOL = ['#f4c430', '#ff7a1a', '#0fa3a3', '#ff5e5b', '#9ee6c4', '#e63946', '#8ec9f0', '#d8c8a8', '#f2e3c6'];
SH.title = (t, tq) => {
  reset(); screenRect('#241631');
  for (let i = 0; i < 40; i++) dot(hash(i) * W, hash(i + 5) * H, 2 + hash(i + 9) * 2, 'rgba(255,253,245,.35)');
  reset(); translate(540, 900); rotate(-.06);
  const step = 1 / 12 * 1.5;
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '400 150px "Titan One"';
  const ws = [...TITLE].map(c => g.measureText(c).width), total = ws.reduce((a, b) => a + b, 0) + 140;
  let x = -total / 2;
  [...TITLE].forEach((c, i) => {
    const t0 = T.title + i * step, u = seg(q(t), t0, t0 + step * 1.5);
    if (q(t) >= t0) {
      push(); translate(x + ws[i] / 2, (i % 2 ? 10 : -8)); scale(u < 1 ? back(u, 2.6) : 1); rotate((hash(i) - .5) * .16);
      text(c, 10, 10, { font: '400 150px "Titan One"', fill: INK, outlineW: 24, outlineCol: INK });
      text(c, 0, 0, { font: '400 150px "Titan One"', fill: LCOL[i], outlineW: 20, outlineCol: INK });
      pop();
    }
    x += ws[i];
  });
  // la última "O" es el portal, que se cierra
  const tO = T.title + TITLE.length * step, oc = popOpen(t - tO) * (1 - ei(seg(t, T.close, T.close + .35)));
  if (oc > 0) { push(); translate(x + 70, 0); Wd.portal(0, 0, 62, t, { open: oc, wash: false }); pop(); }
  const uo = seg(q(t), T.close + .3, T.close + .3 + step * 1.5);
  if (q(t) >= T.close + .3) { push(); translate(x + 70, 8); scale(uo < 1 ? back(uo, 2.6) : 1); rotate(.06);
    text('O', 10, 10, { font: '400 150px "Titan One"', fill: INK, outlineW: 24, outlineCol: INK });
    text('O', 0, 0, { font: '400 150px "Titan One"', fill: '#3df5ff', outlineW: 20, outlineCol: INK }); pop(); }
  reset();
  const b = ss(seg(t, T.title + 1.9, T.title + 2.4));
  if (b > 0) {
    g.globalAlpha = b;
    shape(rr(300, 1080, 480, 96, 14), { fill: '#8a6a4a', lw: 7 });
    text('▶ PLAN 05: NADA', 540, 1130, { font: '400 58px VT323', fill: '#fff' });
    g.globalAlpha = 1;
  }
};

// ———————————————————— capa de pantalla ————————————————————
function wipe(t) {
  for (const [tc, hw, sp] of WIPES) {
    const d = Math.abs(t - tc); if (d > hw) continue;
    const u = 1 - d / hw, R = 1500 * Math.pow(u, .6);
    reset(); Wd.portal(540, 960, R, t, { open: 1, spin: sp });
    if (d < .03) screenRect('#c9fdff', .6);
  }
}
function tag(t) {
  for (const [a, b, id, desc, bg, fg] of TAGS) {
    if (t < a || t >= b) continue;
    const n = Math.floor((t - a) * (b - a < 1.5 ? 110 : 40)), s1 = id.slice(0, n), s2 = desc.slice(0, Math.max(0, n - id.length));
    reset();
    push(); translate(60, 170); scale(back(seg(t, a, a + .18), 2.2));
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = '400 44px VT323'; const w1 = Math.max(360, g.measureText(desc).width + 60);
    shape(rr(0, 0, w1, 118, 12), { fill: bg, lw: 7 });
    text('▶ ' + s1 + (n < id.length && Math.floor(t * 6) % 2 ? '█' : ''), 24, 38, { font: '400 54px VT323', fill: fg, align: 'left' });
    text(s2, 26, 86, { font: '400 44px VT323', fill: fg, align: 'left' });
    pop();
  }
}
// subtítulos: Baloo 2 ExtraBold blanco con contorno negro + píldora del personaje
const WHO_COL = { 'TOÑO': '#e0393e', 'NORA': '#2fa86a' };
const CUTS = [8.0, 15.6, 16.8, 18.2, 19.4, 20.6, 22.5, 31.75, 43.6];
export const SUBS = Object.entries(VO).map(([id, t0]) => {
  const L = LINE[id], tx_ = L.text, d = vdur(id);
  let t1 = t0 + Math.max(d + .35, .9 + tx_.length / 17);
  const cut = CUTS.find(c => c > t0 + .1); if (cut && t1 > cut) t1 = Math.max(cut - .02, t0 + d + .1);
  if (id === 'n9') t1 = T.slap + .02;   // el post-it corta la frase
  return { id, t0, t1, who: L.who, text: tx_ };
});
export const TEXTS = SUBS.map(s => ({ t0: s.t0, t1: s.t1, text: s.text, who: s.who }));
function wrapSub(str) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 58px "Baloo 2"';
  if (g.measureText(str).width < 900) return [str];
  const mid = str.length / 2; let best = -1;
  for (let i = 0; i < str.length; i++) if (str[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return [str.slice(0, best), str.slice(best + 1)];
}
function subs(t) {
  const act = SUBS.filter(s => t >= s.t0 && t < s.t1).slice(-2);
  let y = 1560;
  for (let i = act.length - 1; i >= 0; i--) {
    const s = act[i], a = i === act.length - 1 ? 1 : .7, lines = wrapSub(s.text);
    const y0 = y - (lines.length - 1) * 70;
    reset(); g.globalAlpha = a;
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 28px "Baloo 2"'; const nw = g.measureText(s.who).width + 36;
    push(); translate(540, y0 - 74); scale(back(seg(t, s.t0, s.t0 + .12), 2));
    shape(rr(-nw / 2, -22, nw, 44, 14), { fill: WHO_COL[s.who], lw: 5 });
    text(s.who, 0, 2, { font: '800 28px "Baloo 2"', fill: '#fff' });
    pop();
    lines.forEach((l, k) => text(l, 540, y0 + k * 70, { font: '800 58px "Baloo 2"', fill: '#fff', outlineW: 12 }));
    g.globalAlpha = 1;
    y = y0 - 170;
  }
}

export function render(t) {
  frame(t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  screenRect('#000');
  const [, , name] = shotAt(t);
  SH[name](t, q(t));
  wipe(t);
  tag(t);
  subs(t);
}

// —— eventos de sonido (para mix.py) ——
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id, who: LINE[id].who });
  for (const c of CUES) add('cue', c.t0, c);
  let cur = null;
  for (const [a, b, , w] of SHOTS) { if (cur && cur.w === w) cur.b = b; else { if (cur) add('amb', cur.a, { w: cur.w, d: +(cur.b - cur.a).toFixed(3) }); cur = { a, b, w }; } }
  add('amb', cur.a, { w: cur.w, d: +(cur.b - cur.a).toFixed(3) });
  add('alarms', 0, { d: T.alarmsOff });
  add('boing', T.pop); add('sheet', T.pop + .02);
  add('motor', T.noraIn[0], { d: T.noraIn[1] - T.noraIn[0] }); add('thud', T.noraIn[1], { v: .5 }); add('click', T.alarmsOff);
  T.tic.forEach(x => add('tic', x));
  add('servo', T.armDown, { d: .2 }); add('servo', T.armUp, { d: .22 }); add('click', T.press);
  add('portalOpen', T.burst); add('portalHum', T.burst + .1, { d: 8.0 - T.burst - .1 });
  add('suck', T.suck[0]); add('suck', T.noraGo[0], { v: .8 }); add('whooshBig', T.rush[0]);
  for (const [tc, hw] of WIPES) add(hw > .25 ? 'softWhoosh' : 'portalWhoosh', tc - Math.min(.16, hw));
  // productividad
  add('typing', 8.05, { d: T.stopType - 8.05 }); add('typing', 13.0, { d: 2.2 });
  [9.1, 10.4, 11.9, 13.3, 14.6].forEach(x => add('thump', x, { v: .5 }));
  add('gurgle', T.gurgle);
  // ametralladora
  add('treadmill', 16.8, { d: 1.4 }); add('ding', 18.25, { v: .6 }); [18.4, 18.9].forEach(x => add('beep', x));
  add('glorp', T.chomp[0] - .15); add('chomp', T.chomp[0] + .1); add('chomp', T.chomp[1] - .02, { v: .8 }); add('pop', 19.5, { v: .4 }); add('pop', 19.75, { v: .4 });
  add('hum', T.silence, { d: 31.75 - T.silence });
  T.dots.forEach(x => add('blip', x, { v: .5 }));
  for (let i = 0; i < 6; i++) add('blip', 26.9 + i * .07, { v: .35 });
  for (let i = 0; i < 6; i++) add('blip', T.rows + i * .085, { v: .3 });
  add('servo', T.arm2, { d: .3 }); add('click', T.press2, { v: .6 }); add('portalSoft', T.open2);
  // parque
  T.coo.forEach(x => add('coo', x)); add('blip', T.smile, { v: .4 });
  add('fwip', T.reach + .1); add('slap', T.slap); add('sip', T.sip[0] + .1, { d: .55 }); add('blip', T.blip, { v: .3 }); add('blip', T.blip + .14, { v: .25 });
  // título
  for (let i = 0; i < TITLE.length; i++) add('letter', T.title + i / 12 * 1.5, { k: i });
  add('portalClose', T.close);
  return ev.sort((a, b) => a.t - b.t);
}
export const EV = events();

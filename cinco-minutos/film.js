// "Cinco minutitos" — Toño y NORA, ep. 2 · sci-fi sitcom toon · 1080×1920 · 24 fps · determinista en t
// Un mundo, muchos relojes: el mismo cuarto y el mismo encuadre; solo cambia el tiempo.
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from './engine/lib.js';
import { W, H, INK, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, dot, text, screenRect, reset, tx as txw } from './engine/toon.js';
import { tono, nora, cangrejo, peluson, turista, PAL } from './engine/chars.js';
import * as E from './engine/eras.js';

export const DUR = 44.0;
const q = t => Math.floor(t * 12 + 1e-6) / 12;
const J = async f => { try { const r = await fetch(f); if (r.ok) return await r.json(); } catch (e) { } return null; };
const LINES = await J('lines.json'), DURS = (await J('voces/dur.json')) || {}, LIPS = (await J('voces/lips.json')) || {};
const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));
const vdur = id => DURS[id] ?? .8;

export const VO = { t1: .95, n1: 3.5, t2: 5.6, n2: 8.2, t3: 9.7, t4: 11.5, n3: 12.45, t5: 16.1, n4: 18.35, n5: 19.7, n6: 20.9, t6: 22.1, n7: 23.8, n8: 27.1, t7: 28.35, t8: 32.8, n9: 34.4, t9: 37.7 };
export const SHOTS = [
  [0, 3.3, 'bedCU', 'night'], [3.3, 6.6, 'two', 'night'], [6.6, 7.9, 'nCU', 'night'],
  [7.9, 11.0, 'min', 'min'], [11.0, 15.6, 'days', 'days'], [15.6, 18.0, 'dCU', 'days'],
  [18.0, 19.4, 'years', 'years'], [19.4, 20.6, 'cent', 'cent'], [20.6, 21.8, 'myr', 'myr'],
  [21.8, 23.6, 'scream', 'myr'], [23.6, 25.2, 'answer', 'myr'], [25.2, 28.2, 'silence', 'myr'], [28.2, 30.4, 'no', 'myr'],
  [30.4, 32.0, 'rewind', 'rewind'], [32.0, 39.3, 'dawn', 'dawn'], [39.3, DUR, 'title', 'title'],
];
const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
// barridos del spinner-reloj: [tc, media duración, giro]
export const WIPES = [[7.9, .2, 2.2], [11.0, .2, 2.2], [18.0, .18, 2.4], [19.4, .14, 2.6], [20.6, .12, 2.8], [32.0, .18, -3], [39.3, .2, 2]];
const TAGS = [
  [8.15, 10.95, '+5 MIN', '6:05 A.M.', '#4a4f8c', '#fff'],
  [11.2, 17.95, '+5 DÍAS', 'SÁBADO (EL OTRO)', '#a39b48', '#fff'],
  [18.15, 19.35, '+5 AÑOS', 'AÑO 2031', '#2f7a50', '#fff'],
  [19.55, 20.55, '+5 SIGLOS', 'AÑO 2526', '#d94d8f', '#fff'],
  [20.75, 21.75, '+5 MILLONES', 'TODO ES CANGREJO', '#ff7f50', '#fff'],
  [32.2, 34.2, '◀ REGRESO', '6:00 A.M.', '#7a6fb0', '#fff'],
];
export const T = {
  alarmOff: .85, nType: 6.75, click: 7.55, wake: 11.3, chew: 11.0, tic: [16.0, 17.2], lieBack: [17.2, 17.9],
  flash: 20.05, wakeCrab: 21.9, bubble: [26.0, 26.9], ring2: [32.05, 32.5], pop: 32.15, jump: [32.3, 32.6],
  smile: 35.3, twitch: [35.8, 36.3], fall: [36.6, 37.5], eyesClose: 38.6, click2: 39.0,
  title: 39.5,
};
export const CUES = [
  { name: 'theme', t0: 7.9, t1: 11.0 }, { name: 'polka', t0: 11.0, t1: 15.6 },
  { name: 'sting', t0: 18.0, t1: 19.4, k: 0 }, { name: 'sting', t0: 19.4, t1: 20.6, k: 1 }, { name: 'sting', t0: 20.6, t1: 21.8, k: 2 },
  { name: 'panic', t0: 21.8, t1: 25.2 }, { name: 'rewind', t0: 30.4, t1: 32.0 }, { name: 'dawn', t0: 32.0, t1: 39.3 }, { name: 'finale', t0: 39.3, t1: DUR },
];

function talk(who, t) {
  const tq = q(t);
  for (const [id, t0] of Object.entries(VO)) {
    const L = LINE[id]; if (L.who !== who) continue;
    if (tq >= t0 && tq < t0 + vdur(id)) { const k = Math.floor((tq - t0) * 24), lp = LIPS[id]; const o = lp ? (lp.o[k] ?? 0) : .5, b = lp ? (lp.b[k] ?? .5) : .5; return { o, w: .8 + .45 * b - .2 * o, talking: true }; }
  }
  return { o: 0, w: 1, talking: false };
}
const tBlink = t => { const k = Math.floor(t * 12), c = Math.floor(k / 30); return k % 30 < 2 && hash(c * 7.1) > .35; };
const nBlink = t => { const k = Math.floor(t * 12), c = Math.floor(k / 40); return k % 40 < 2 && hash(c * 3.3 + 1) > .3; };
const landSq = (t, tl) => { const u = t - tl; if (u < 0 || u > .5) return 1; return 1 - .2 * Math.exp(-u * 9) * Math.cos(u * 30); };
function cam(cx, cy, z, rot = 0, shake = 0, t = 0) {
  reset(); translate(W / 2, H / 2);
  if (shake) { const f = Math.floor(t * 24); translate((hash(f) - .5) * shake * 2, (hash(f + 77) - .5) * shake * 2); }
  scale(z); if (rot) rotate(rot); translate(-cx, -cy);
}
function clipBelow(yw) { const [, sy] = txw(0, yw); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, W, sy); g.clip(); }
const FL = E.FLOOR, TX = 240, NX = 820;
const TWO = [550, 1010, 1.22];

// Toño acostado: sentado tras la cobija, ojos cerrados, cabeza ladeada
function To(t, o = {}) {
  const m = talk('TOÑO', t), tq = q(t);
  return { x: TX, y: FL - 60, t: tq, look: [.55, -.05], blink: tBlink(t), mouth: { o: m.o * 1.15, w: m.w, sm: -.3 }, headTilt: m.talking ? (m.o - .3) * .1 : Math.sin(tq * 1.7) * .03, sq: 1 + .012 * Math.sin(tq * 3.1), jit: .1, ...o };
}
const asleep = (t, o = {}) => { const m = talk('TOÑO', t), tq = q(t), br = Math.sin(tq * 2.2); return To(t, { closed: true, y: FL - 10, headTilt: -.22 + br * .02, sq: 1 + br * .015, antenna: .5, brow: -.1, mouth: { o: m.talking ? m.o * .8 : .12 + .08 * br, w: .7, sm: 0 }, armR: { h: [80, -170], bend: -10 }, armL: { h: [-80, -170], bend: 10 }, ...o }); };
function No(t, o = {}) {
  const m = talk('NORA', t), tq = q(t);
  const scr = { mode: 'face', open: nBlink(t) ? .05 : 1, look: [-.7, .1], o: m.o, curve: 0, ...(o.scr || {}) };
  return { x: NX, y: FL, t: tq, tilt: m.talking ? (m.o - .3) * .03 : 0, bob: Math.sin(tq * 2.2) * 2, arm: { a1: 2.05, a2: -1.75, grip: .25 }, ...o, scr };
}
// cuarto + Toño en cama + cobija
function bedScene(t, era, P, { ring = 0, crab = null } = {}) {
  E.room(t, era, { ring });
  if (crab) { E.blanket(t, era, 1); cangrejo(crab); return; }   // el cangrejo va sentado encima de la cobija
  clipBelow(1290);
  tono(P);
  g.restore();
  E.blanket(t, era, 1);
}

const SH = {};
SH.bedCU = (t, tq) => {
  cam(380, 1020, 1.55, 0, tq < T.alarmOff ? 3 : 0, t);
  bedScene(t, 'night', asleep(t, { y: FL + 40, lid: .9, closed: tq < T.alarmOff, brow: tq < T.alarmOff ? 1 : -.1 }), { ring: tq < T.alarmOff ? 1 : 0 });
};
SH.two = (t, tq) => {
  cam(...TWO);
  bedScene(t, 'night', asleep(t));
  nora(No(t, { scr: { look: [-.8, .2] } }));
};
SH.nCU = (t, tq) => {
  cam(720, 1080, 2.1);
  E.room(t, 'night');
  const L1 = 'UNIDAD:', L2 = 'LO QUE SEA';
  const n = Math.floor(seg(tq, T.nType, T.nType + .5) * (L1.length + L2.length + 1));
  const lines = n > 0 ? [L1.slice(0, n), L2.slice(0, Math.max(0, n - L1.length - 1)) + (n < L1.length + L2.length + 1 && Math.floor(t * 8) % 2 ? '█' : '')] : null;
  const up = ss(seg(tq, 7.2, 7.45));
  nora(No(t, { scr: lines && tq < 7.35 ? { mode: 'txt', lines } : { open: .35, look: [-.2, 0], curve: .6 }, arm: { a1: 2.05 - up * .9, a2: -1.75 + up * 1.1, grip: .3, button: up > .5 ? (tq >= T.click && tq < T.click + .12 ? 1 : .2) : 0 } }));
};
SH.min = (t, tq) => { cam(...TWO); bedScene(t, 'min', asleep(t)); nora(No(t)); };
SH.days = (t, tq) => {
  cam(...TWO);
  const awake = tq >= T.wake;
  E.room(t, 'days');
  clipBelow(1290);
  tono(awake ? To(t, { y: FL - 40, lid: .45, look: [.7, -.05], antenna: .75, brow: .2, headTilt: -.06, armR: { h: [90, -180], bend: -10 }, armL: { h: [-80, -180], bend: 10 } }) : asleep(t));
  g.restore();
  E.blanket(t, 'days', 1);
  peluson(390, 1175, .75, tq, { chew: tq, look: [.6, -.3] });
  nora(No(t, { scr: { look: [-.8, 0] } }));
};
SH.dCU = (t, tq) => {
  cam(300, 900, 2.4);
  E.room(t, 'days');
  const tic = T.tic.some(x => tq >= x && tq < x + .17), back_ = ss(seg(tq, T.lieBack[0], T.lieBack[1]));
  clipBelow(1290);
  tono(To(t, { y: FL - 40 + back_ * 50, lid: lerp(.45, .9, back_), closed: back_ > .95, look: [.85, 0], antenna: .75, jit: tic ? .8 : .05, brow: .2, headTilt: -.06 - back_ * .2, mouth: talk('TOÑO', t).talking ? { o: talk('TOÑO', t).o, w: .8, sm: -.2 } : { o: 0, sm: -.5, skew: tic ? .5 : 0 }, armR: { h: [90, -180], bend: -10 }, armL: { h: [-80, -180], bend: 10 } }));
  g.restore();
  E.blanket(t, 'days', 1);
};
SH.years = (t, tq) => { cam(...TWO); bedScene(t, 'years', asleep(t, { beard: .55 })); nora(No(t, { moss: 1 })); };
SH.cent = (t, tq) => {
  cam(...TWO); bedScene(t, 'cent', asleep(t, { beard: 1, web: 1, antenna: .9 }));
  const fl = Math.max(0, 1 - Math.abs(t - T.flash) / .08);
  nora(No(t, { x: 930, moss: 1, scr: { look: [-.8, .2] } }));
  turista(640, FL + 90, .95, tq, { flash: fl });
  if (fl > 0) { reset(); screenRect('#ffffff', fl * .5); }
};
const crabP = (t, o = {}) => { const m = talk('TOÑO', t); return { x: 250, y: 1190, s: .85, t: q(t), lid: .98, mouth: { o: m.o, w: m.w, sm: -.4 }, antenna: .3, ...o }; };
SH.myr = (t, tq) => { cam(...TWO); bedScene(t, 'myr', null, { crab: crabP(t, { lid: .98 }) }); nora(No(t, { barn: 1, scr: { look: [-.8, .2] } })); };
SH.scream = (t, tq) => {
  const wk = tq >= T.wakeCrab, m = talk('TOÑO', t);
  cam(260, 940, 1.9, 0, wk ? (m.talking ? 14 : 6) : 0, t);
  bedScene(t, 'myr', null, { crab: crabP(t, { lid: wk ? .05 : .98, wide: wk ? 1 : 0, jit: wk ? 1 : 0, claws: wk ? 1 : 0, snap: wk, antenna: wk ? -.3 : .3, look: [.1, -.4], mouth: { o: Math.min(1, m.o * 1.7), w: m.w * 1.1, sm: -.8 } }) });
};
SH.answer = (t, tq) => { cam(760, 1080, 2.0); E.room(t, 'myr'); nora(No(t, { barn: 1, scr: { look: [-.3, 0] } })); };
SH.silence = (t, tq) => {
  const u = seg(t, 25.2, 28.2);
  cam(lerp(TWO[0], 480, ss(u)), lerp(TWO[1], 1000, ss(u)), lerp(TWO[2], 1.6, ss(u)));
  const m = talk('NORA', t);
  bedScene(t, 'myr', null, { crab: crabP(t, { lid: .05, wide: .6, jit: 0, claws: .2, antenna: .6, look: [.8, 0], mouth: { o: 0, sm: -.7 } }) });
  nora(No(t, { barn: 1, scr: { look: [-.8, .1], curve: m.talking ? 0 : .3 } }));
};
SH.no = (t, tq) => {
  const m = talk('TOÑO', t);
  cam(270, 920, 2.0, 0, m.talking ? 10 : 3, t);
  bedScene(t, 'myr', null, { crab: crabP(t, { lid: .05, wide: 1, jit: .9, claws: 1, snap: true, antenna: -.3, look: [.7, -.1], mouth: { o: Math.min(1, m.o * 1.5), w: m.w, sm: -.8 } }) });
};
// rebobinado: las eras al revés, cada vez más rápido, con el spinner girando hacia atrás
const RW = [['myr', 30.4], ['cent', 30.75], ['years', 31.05], ['days', 31.3], ['min', 31.5], ['night', 31.68]];
SH.rewind = (t, tq) => {
  let era = 'myr'; for (const [e, a] of RW) if (t >= a) era = e;
  cam(...TWO);
  const P = { myr: null, cent: asleep(t, { beard: 1, web: 1 }), years: asleep(t, { beard: .55 }), days: asleep(t), min: asleep(t), night: asleep(t) }[era];
  bedScene(t, era, P, { crab: era === 'myr' ? crabP(t, { lid: .05, wide: 1, claws: 1 }) : null });
  nora(No(t, { barn: era === 'myr' ? 1 : 0, moss: era === 'years' || era === 'cent' ? 1 : 0, scr: { open: .4, look: [0, 0] } }));
  reset(); screenRect('#3df5ff', .08 + .05 * Math.sin(t * 60));
  for (let i = 0; i < 6; i++) { const y = ((t * 900 + i * 330) % 1920); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y, W, 10); }   // líneas de cinta
  reset(); g.globalAlpha = .55; push(); translate(540, 900); clockHands(520, -t * 4, -1); pop(); g.globalAlpha = 1;
};
SH.dawn = (t, tq) => {
  cam(...TWO);
  const ringOn = tq >= T.ring2[0] && tq < T.ring2[1];
  E.room(t, 'dawn', { ring: ringOn ? 1 : 0 });
  const popU = seg(tq, T.pop, T.pop + .12), ju = seg(tq, T.jump[0], T.jump[1]), fall = ss(seg(tq, T.fall[0], T.fall[1]));
  const tic = T.twitch[0] <= tq && tq < T.twitch[1] && Math.floor(tq * 12) % 3 === 0;
  if (ju < 1 && fall <= 0) {   // en la cama → salta
    if (ju <= 0) { clipBelow(1290); tono(asleep(t, { closed: popU < .5, wide: popU, y: FL - 10 - popU * 50 })); g.restore(); E.blanket(t, 'dawn', 1); }
    else { E.blanket(t, 'dawn', 1); tono(To(t, { x: lerp(TX, 400, ju), y: lerp(FL - 60, FL + 20, ju) - Math.sin(ju * Math.PI) * 200, wide: 1, armR: { h: [120, -560], bend: -20 }, armL: { h: [-120, -560], bend: 20 }, lean: (1 - ju) * -.2 })); }
  } else if (fall <= 0) {   // firmes
    E.blanket(t, 'dawn', 1);
    const m = talk('TOÑO', t);
    tono(To(t, { x: 400, y: FL + 20, sq: landSq(tq, T.jump[1]), wide: m.talking ? 1 : .4, lid: tic ? .5 : .05, jit: tic ? .6 : .15, antenna: -.2, brow: .5, look: tq > T.smile - .3 ? [.9, 0] : [.3, 0], armR: m.talking ? { h: [100, -480], bend: -20, fist: true } : { h: [60, -120], bend: -10 }, armL: { h: [-60, -120], bend: 10 }, mouth: m.talking ? { o: m.o * 1.3, w: m.w, sm: .3 } : { o: 0, sm: -.5, skew: tic ? .4 : 0 } }));
  } else {   // se vuelve a acostar despacio, de espaldas como tabla
    const x = lerp(400, TX, fall), y = lerp(FL + 20, FL - 10, fall);
    if (fall < 1) { E.blanket(t, 'dawn', 1); tono(To(t, { x, y, lean: -fall * .6, lid: lerp(.3, .9, fall), antenna: fall, brow: -.1, armR: { h: [60, -120], bend: -10 }, armL: { h: [-60, -120], bend: 10 }, mouth: { o: 0, sm: .2 } })); }
    else { clipBelow(1290); tono(asleep(t, { lid: tq < T.eyesClose ? .8 : 1, closed: tq >= T.eyesClose, mouth: talk('TOÑO', t).talking ? { o: talk('TOÑO', t).o * .9, w: .8, sm: .3 } : { o: 0, sm: .5 } })); g.restore(); E.blanket(t, 'dawn', 1); }
  }
  const sm = ss(seg(tq, T.smile - .9, T.smile - .6));
  const late = tq > 37.7;
  nora(No(t, { scr: late ? { open: .3, look: [-.8, .3], curve: 0 } : { curve: tq > 34.4 && tq < T.fall[0] ? 1 : 0, look: [-.8, 0] }, arm: late ? (() => { const up = ss(seg(tq, 38.7, 38.95)); return { a1: 2.05 - up * .9, a2: -1.75 + up * 1.1, grip: .3, button: up > .5 ? (tq >= T.click2 && tq < T.click2 + .12 ? 1 : .2) : 0 }; })() : undefined }));
};
// cartón final: "CINCO / MINUTITOS"
const TT = [['CINCO', 790], ['MINUTITOS', 990]];
const LCOL = ['#c9c06a', '#7ccf6a', '#e85d9f', '#ff7f50', '#f7c873', '#8ec9f0', '#c9c06a', '#7ccf6a', '#e85d9f', '#ff7f50', '#f7c873', '#8ec9f0', '#f2e3c6', '#3df5ff'];
SH.title = (t, tq) => {
  reset(); screenRect('#241631');
  for (let i = 0; i < 40; i++) dot(hash(i) * W, hash(i + 5) * H, 2 + hash(i + 9) * 2, 'rgba(255,253,245,.35)');
  const step = 1 / 12;
  let k = 0;
  TT.forEach(([word, y], row) => {
    const sz = row ? 128 : 168;
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = `400 ${sz}px "Titan One"`;
    const ws = [...word].map(c => g.measureText(c).width), total = ws.reduce((a, b) => a + b, 0);
    let x = 540 - total / 2;
    [...word].forEach((c, i) => {
      const t0 = T.title + k * step, u = seg(q(t), t0, t0 + step * 1.5);
      if (q(t) >= t0) {
        reset(); translate(x + ws[i] / 2, y + (i % 2 ? 8 : -6)); rotate(-.05 + (hash(k) - .5) * .14); scale(u < 1 ? back(u, 2.6) : 1);
        text(c, 9, 9, { font: `400 ${sz}px "Titan One"`, fill: INK, outlineW: 22, outlineCol: INK });
        text(c, 0, 0, { font: `400 ${sz}px "Titan One"`, fill: LCOL[k % LCOL.length], outlineW: 18, outlineCol: INK });
      }
      x += ws[i]; k++;
    });
  });
  // reloj-spinner girando detrás del subtítulo
  reset();
  const b = ss(seg(t, T.title + 1.6, T.title + 2.1));
  if (b > 0) {
    g.globalAlpha = b;
    shape(rr(250, 1160, 580, 96, 14), { fill: '#7a6fb0', lw: 7 });
    text('TOÑO Y NORA · EP. 2', 540, 1210, { font: '400 56px VT323', fill: '#fff' });
    g.globalAlpha = 1;
  }
  E.portal(540, 470, 90 * ss(seg(t, T.title + .3, T.title + .8)), t, { open: 1, wash: false });
};

// ———————————————————— capa de pantalla ————————————————————
function clockHands(R, t, sp) {
  const a1 = t * 9 * Math.sign(sp), a2 = t * 0.75 * Math.sign(sp);
  stroke([[0, 0], [Math.cos(a1) * R * .62, Math.sin(a1) * R * .62]], 14, { line: '#ffffff' });
  stroke([[0, 0], [Math.cos(a2) * R * .4, Math.sin(a2) * R * .4]], 18, { line: '#ffffff' });
  dot(0, 0, 14, INK);
}
function wipe(t) {
  for (const [tc, hw, sp] of WIPES) {
    const d = Math.abs(t - tc); if (d > hw) continue;
    const u = 1 - d / hw, R = 1500 * Math.pow(u, .6);
    reset(); E.portal(540, 960, R, t * Math.sign(sp), { open: 1, spin: Math.abs(sp) });
    push(); translate(540, 960); clockHands(R * .86, t * 3, sp); pop();
    if (d < .03) screenRect('#c9fdff', .6);
  }
}
function tag(t) {
  for (const [a, b, id, desc, bg, fg] of TAGS) {
    if (t < a || t >= b) continue;
    const n = Math.floor((t - a) * (b - a < 1.5 ? 110 : 40)), s1 = id.slice(0, n), s2 = desc.slice(0, Math.max(0, n - id.length));
    reset();
    push(); translate(60, 170); scale(back(seg(t, a, a + .18), 2.2));
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = '400 44px VT323'; const w1 = Math.max(380, g.measureText(desc).width + 60);
    shape(rr(0, 0, w1, 118, 12), { fill: bg, lw: 7 });
    text('▶ ' + s1 + (n < id.length && Math.floor(t * 6) % 2 ? '█' : ''), 24, 38, { font: '400 54px VT323', fill: fg, align: 'left' });
    text(s2, 26, 86, { font: '400 44px VT323', fill: fg, align: 'left' });
    pop();
  }
}
const WHO_COL = { 'TOÑO': '#e0393e', 'NORA': '#2fa86a' };
const CUTS = [7.9, 11.0, 18.0, 19.4, 20.6, 21.8, 25.2, 30.4, 32.0, 39.3];
export const SUBS = Object.entries(VO).map(([id, t0]) => {
  const L = LINE[id], tx_ = L.text, d = vdur(id);
  let t1 = t0 + Math.max(d + .35, .9 + tx_.length / 17);
  const cut = CUTS.find(c => c > t0 + .1); if (cut && t1 > cut) t1 = Math.max(cut - .02, t0 + d + .1);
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
    y = y0 - 180;
  }
}
export function render(t) {
  frame(t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  screenRect('#000');
  SH[shotAt(t)[2]](t, q(t));
  wipe(t); tag(t); subs(t);
}

function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id, who: LINE[id].who });
  for (const c of CUES) add('cue', c.t0, c);
  let cur = null;
  for (const [a, b, , w] of SHOTS) { if (cur && cur.w === w) cur.b = b; else { if (cur) add('amb', cur.a, { w: cur.w, d: +(cur.b - cur.a).toFixed(3) }); cur = { a, b, w }; } }
  add('amb', cur.a, { w: cur.w, d: +(cur.b - cur.a).toFixed(3) });
  add('alarm', 0, { d: T.alarmOff }); add('tick', 0, { d: 7.9 });
  add('snore', 4.0, { d: 1.4 }); add('snore', 8.0, { d: 1.6 }); add('snore', 10.7, { d: .3 });
  for (let i = 0; i < 10; i++) add('blip', T.nType + i * .05, { v: .3 });
  add('servo', 7.2, { d: .25 }); add('click', T.click);
  for (const [tc, hw, sp] of WIPES) add(sp < 0 ? 'whooshRev' : 'clockWhoosh', tc - Math.min(.16, hw));
  add('chew', 11.1, { d: 4.4 }); add('yawn', T.wake + .05);
  T.tic.forEach(x => add('tic', x)); add('creak', T.lieBack[0]);
  add('birds', 18.0, { d: 1.4 }); add('wind', 19.4, { d: 1.2 }); add('shutter', T.flash - .02); add('bubbles', 20.6, { d: 9.8 });
  add('snap', 22.15, { d: 1.0 });
  add('bubble', T.bubble[0]); add('bubble', T.bubble[1], { v: .7 });
  add('servo', 38.7, { d: .25 }); add('click', T.click2);
  add('rewind', 30.4, { d: 1.6 });
  add('alarm', T.ring2[0], { d: T.ring2[1] - T.ring2[0] }); add('boing', T.pop); add('jump', T.jump[0]); add('thud', T.jump[1]);
  add('blip', T.smile - .8, { v: .4 }); T.twitch.forEach(x => add('tic', x, { v: .7 })); add('fall', T.fall[0], { d: T.fall[1] - T.fall[0] }); add('flop', T.fall[1]);
  for (let i = 0; i < 14; i++) add('letter', T.title + i / 12, { k: i });
  return ev.sort((a, b) => a.t - b.t);
}
export const EV = events();

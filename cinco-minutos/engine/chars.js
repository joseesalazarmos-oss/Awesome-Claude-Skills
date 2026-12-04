// chars.js — elenco original de "Optimizado": Toño (usuario nervioso), NORA (IA doméstica), el Buzón (criatura), utilería
// eye/mouth/hand adaptados de Lemo-Opuscar (styles/scifi-toon/demo/chars.js, MIT). Personajes: origen en los pies, y hacia abajo; face=1 mira a la derecha
import { clamp, lerp, hash, TAU } from './lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text } from './toon.js';

export const PAL = {
  skin: '#f0b98a', skinS: '#d4946a', hair: '#4a2e2a', onesie: '#8ec9f0', onesieS: '#5fa3d6', sole: '#3f7fb8',
  tie: '#e0393e', tieS: '#b02a2f', collar: '#fffdf5', white: '#fffdf5', mouthIn: '#4a1a2a', tongue: '#e8637a', ear: '#f7a7b8',
  crt: '#e2d3b0', crtS: '#c4b28c', crtD: '#a8956f', scr: '#12281d', scrL: '#8cf5a8', scrD: '#1d3a2b', metal: '#9aa0aa', metalS: '#727885',
  vac: '#dcd6c8', vacS: '#b9b2a2', bump: '#5a5560',
  env: '#8e5bd9', envS: '#6c3fb5', badge: '#e63946', note: '#ffe14d', noteS: '#e8c62f',
};

// —— partes de la cara ——
export function eye(cx, cy, rx, ry, { lid = 0, look = [0, 0], pupil = 4.5, skin = PAL.skin, closed = false, lw = 6, jitter = 0, lower = 0 } = {}) {
  if (closed) { stroke(arc(cx, cy + ry * .15, rx * .8, ry * .45, Math.PI * .1, Math.PI * .9, 14), lw); return; }
  shape(ell(cx, cy, rx, ry, 36), {
    fill: PAL.white, lw, shade: () => {
      dot(cx + look[0] * rx * .55 + jitter, cy + look[1] * ry * .5, pupil);
      if (lid > 0) {
        const yl = cy - ry + lid * 2 * ry;
        fillOnly([[cx - rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, yl], [cx - rx * 1.3, yl + ry * .08]], skin, { boil: .5 });
        stroke([[cx - rx * 1.2, yl + ry * .08], [cx + rx * 1.2, yl]], lw);
      }
      if (lower > 0) { const yb = cy + ry - lower * 2 * ry; fillOnly([[cx - rx * 1.3, yb], [cx + rx * 1.3, yb], [cx + rx * 1.3, cy + ry * 1.4], [cx - rx * 1.3, cy + ry * 1.4]], skin, { boil: .5 }); stroke([[cx - rx * 1.2, yb], [cx + rx * 1.2, yb]], lw * .8); }
    }
  });
}
export function mouth(cx, cy, mw, { o = 0, w = 1, sm = 0, skew = 0, lw = 6, teeth = true, tongue = true } = {}) {
  const hw = mw * w / 2, k = mw * .22, lc = [cx - hw, cy - sm * k + skew * k], rc = [cx + hw, cy - sm * k - skew * k];
  if (o < .07) { stroke(quad(lc, [cx, cy + sm * k * 1.2], rc, 12), lw); return; }
  const h = o * mw * .62;
  const up = quad(lc, [cx, cy - h * .25 + sm * k * .4], rc, 12), dn = quad(rc, [cx, cy + h + sm * k * .6], lc, 14);
  shape([...up, ...dn], {
    fill: PAL.mouthIn, lw, shade: () => {
      if (teeth && o > .22) fillOnly(rect(cx - hw * 1.2, cy - h, hw * 2.4, h * .32 + (cy - Math.min(lc[1], rc[1])) * .2 + 6), PAL.white, { boil: .3 });
      if (tongue) fillOnly(ell(cx + hw * .15, cy + h * .95, hw * .6, h * .45, 20), PAL.tongue, { boil: .3 });
    }
  });
}
export function hand(x, y, ang, r = 21, col = PAL.skin, { fist = false, lw = 6 } = {}) {
  push(); translate(x, y); rotate(ang);
  const pts = fist ? spline([[-r * .6, -r * .8], [r * .7, -r * .9], [r * 1.1, -r * .1], [r * .8, r * .8], [-r * .5, r * .9], [-r * .9, 0]])
    : spline([[-r * .5, -r * .85], [r * .5, -r * 1.05], [r * 1.35, -r * .75], [r * 1.05, -r * .3], [r * 1.5, -r * .1], [r * 1.1, r * .3], [r * 1.35, r * .7], [r * .6, r * .95], [-r * .6, r * .8], [-r * .95, 0]]);
  shape(pts, { fill: col, lw });
  stroke([[r * .2, -r * .15], [r * .75, -r * .45]], lw * .6);
  pop();
}
export const sweat = (x, y, s = 1) => shape(spline([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]), { fill: '#bfe9ff', lw: 5 });

// brazo con manga de mameluco: hombro → mano
function arm(sh, h, bend, { sleeve = PAL.onesie, fist = false, r = 22 } = {}) {
  shape(noodle(sh, h, bend, 38, 30), { fill: sleeve, lw: 7 });
  const a = Math.atan2(h[1] - sh[1], h[0] - sh[0]);
  hand(h[0] + Math.cos(a) * 8, h[1] + Math.sin(a) * 8, a, r, PAL.skin, { fist });
}

// ———————————————————— TOÑO ————————————————————
// P: {x,y,s,face,sq,lean,bob, headTilt, lid,look,brow(+ preocupado / − enojado),browY, mouth:{o,w,sm,skew}, blink,
//     jit (pánico 0..1), t, antenna (0 parada → 1 doblada), armR:{h,bend,fist}, armL, extra:[[hx,hy],...] (brazos extra),
//     legs:[[dx,dy],[dx,dy]], pose:'stand'|'sit'|'lotus'|'bed', sweat, wide (ojos abiertos 0..1), belly}
export function tono(P) {
  const f = P.face ?? 1, s = P.s ?? 1, t = P.t ?? 0, k12 = Math.floor(t * 12);
  push(); translate(P.x, P.y + (P.bob || 0)); scale(s * f, s * (P.sq ?? 1)); rotate(P.lean || 0);
  const jit = P.jit || 0, jx = (hash(k12 * 3.1) - .5) * 10 * jit, jy = (hash(k12 * 5.7 + 2) - .5) * 8 * jit;
  translate(jx * .4, jy * .4);
  const pose = P.pose || 'stand';
  const armR = P.armR || { h: [70, -150], bend: -14 }, armL = P.armL || { h: [-78, -150], bend: 14 };
  // —— piernas ——
  if (pose === 'stand') {
    const lg = P.legs || [[0, 0], [0, 0]];
    for (const [sx, d] of [[-1, lg[0]], [1, lg[1]]]) {
      const hip = [sx * 44, -100], ank = [sx * 46 + d[0], -26 + d[1]];
      shape(noodle(hip, ank, sx * -5, 54, 46), { fill: PAL.onesie, lw: 7 });
      shape(spline([[ank[0] - 34, ank[1] + 26], [ank[0] - 30, ank[1] - 6], [ank[0] + 16, ank[1] - 8], [ank[0] + 48, ank[1] + 10], [ank[0] + 42, ank[1] + 28]]), { fill: PAL.onesie, lw: 7, shade: () => fillOnly(rect(ank[0] - 50, ank[1] + 16, 110, 30), PAL.sole, { boil: .3 }) });
    }
  } else if (pose === 'sit') {
    for (const sx of [1, -1]) {
      const hip = [sx * 30, -112], knee = [110 + sx * 12, -118], foot = [128 + sx * 12, -16];
      shape(noodle(hip, knee, 4, 56, 50), { fill: PAL.onesie, lw: 7 });
      shape(noodle(knee, foot, 0, 48, 44), { fill: PAL.onesie, lw: 7 });
      shape(spline([[foot[0] - 30, foot[1] + 16], [foot[0] - 26, foot[1] - 10], [foot[0] + 20, foot[1] - 10], [foot[0] + 50, foot[1] + 8], [foot[0] + 44, foot[1] + 18]]), { fill: PAL.onesie, lw: 7, shade: () => fillOnly(rect(foot[0] - 40, foot[1] + 8, 100, 20), PAL.sole, { boil: .3 }) });
    }
  } else if (pose === 'lotus') {
    shape(spline([[-150, -40], [-60, -95], [60, -95], [150, -40], [110, -5], [0, -30], [-110, -5]]), { fill: PAL.onesie, lw: 7, shade: () => fillOnly(rect(-170, -30, 340, 40), PAL.onesieS, { boil: .3 }) });
    for (const sx of [-1, 1]) shape(ell(sx * 120, -22, 34, 22, 20), { fill: PAL.onesie, lw: 7, shade: () => fillOnly(rect(sx * 120 - 40, -16, 80, 30), PAL.sole, { boil: .3 }) });
  }
  // —— capucha con orejitas (detrás de la cabeza) ——
  push(); translate(0, -330); rotate((P.headTilt || 0) * .6);
  shape(spline([[-96, 6], [-108, -110], [-60, -190], [30, -196], [80, -150], [96, -40], [80, 10]]), { fill: PAL.onesie, lw: 7, shade: () => fillOnly(rect(-120, -200, 60, 220), PAL.onesieS, { boil: .3 }) });
  for (const [ex, ey] of [[-78, -170], [44, -196]]) shape(ell(ex, ey, 30, 28, 22), { fill: PAL.onesie, lw: 7, shade: () => fillOnly(ell(ex, ey + 3, 15, 13, 14), PAL.ear, { boil: .3 }) });
  pop();
  // —— brazo de atrás + brazos extra ——
  arm([-62, -290], armL.h, armL.bend, { fist: armL.fist });
  for (const [i, h] of (P.extra || []).entries()) arm([-40 + (i % 2) * 70, -270 + Math.floor(i / 2) * 26], h, (i % 2 ? -1 : 1) * 16, { r: 19 });
  // —— cuerpo de pera ——
  const body = spline([[-66, -330], [66, -330], [104, -220], [120, -110], [92, -60], [0, -48], [-92, -60], [-120, -110], [-104, -220]]);
  shape(body, {
    fill: PAL.onesie, lw: 7, shade: () => {
      fillOnly(spline([[60, -330], [140, -240], [140, -40], [40, -40], [90, -150]]), PAL.onesieS, { boil: .3 });
      if (pose !== 'stand') fillOnly(rect(-140, -80, 280, 40), PAL.onesieS, { boil: .3 });
    }
  });
  stroke([[2, -300], [4, -70]], 4);                                   // cierre
  shape(rr(-6, -200, 16, 24, 4), { fill: PAL.metal, lw: 4 });
  // cuello de camisa + corbata
  shape([[-34, -334], [0, -310], [-6, -290], [-40, -312]], { fill: PAL.collar, lw: 5 });
  shape([[34, -334], [0, -310], [6, -290], [40, -312]], { fill: PAL.collar, lw: 5 });
  shape([[-12, -318], [12, -318], [9, -296], [-9, -296]], { fill: PAL.tie, lw: 5 });
  const sw = Math.sin(t * 9) * (P.tieSwing || 0);
  shape([[-9, -296], [9, -296], [22 + sw, -196], [3 + sw, -178], [-14 + sw, -198]], { fill: PAL.tie, lw: 6, shade: () => fillOnly([[4, -300], [30, -300], [30 + sw, -170], [6 + sw, -170]], PAL.tieS, { boil: .3 }) });
  // —— cabeza ——
  push(); translate(0, -330); rotate(P.headTilt || 0); translate(jx, jy);
  shape(ell(-80, -104, 18, 24, 16), { fill: PAL.skin, lw: 6 });       // oreja de atrás
  const head = spline([[-80, -60], [-90, -140], [-50, -205], [20, -214], [80, -180], [104, -110], [98, -50], [60, -8], [-30, -4]]);
  shape(head, { fill: PAL.skin, lw: 7, shade: () => fillOnly(spline([[-100, -150], [-80, -220], [-62, -150], [-66, -40], [-100, -30]]), PAL.skinS, { boil: .3 }) });
  // mechón-antena: se dobla con el estrés
  const an = P.antenna || 0, base = [-6, -206];
  const tip = [base[0] - Math.sin(an * 1.3) * 92, base[1] - 112 + (1 - Math.cos(an * 1.3)) * 70];
  shape(noodle(base, tip, -24 - an * 30, 30, 9), { fill: PAL.hair, lw: 6 });
  shape(noodle([-40, -196], [-84, -214], 10, 20, 8), { fill: PAL.hair, lw: 5 });
  shape(noodle([24, -206], [60, -226], -8, 18, 7), { fill: PAL.hair, lw: 5 });
  // ojos que se tocan (3/4), bolsas, cejas
  const wide = P.wide || 0, ery = 40 + wide * 10, erx = 33 + wide * 5, eyY = -126;
  const look = P.look || [.4, 0], pj = jit ? (hash(k12 * 9.3) - .5) * 6 * jit : 0;
  const lid = P.blink ? .98 : (P.lid ?? .12);
  eye(10, eyY, erx, ery, { lid, look, pupil: 4.5 - wide * .8, jitter: pj, closed: P.closed });
  eye(72, eyY, erx * .92, ery, { lid, look, pupil: 4.5 - wide * .8, jitter: pj, closed: P.closed });
  stroke(arc(14, eyY + ery + 4, 26, 10, .2, Math.PI - .2, 10), 4); stroke(arc(74, eyY + ery + 4, 22, 9, .2, Math.PI - .2, 10), 4);
  const br = P.brow ?? .4, by = (P.browY || 0) - wide * 14;
  stroke([[-14, eyY - ery - 14 + by - br * 10], [32, eyY - ery - 22 + by + br * 6]], 8);
  stroke([[54, eyY - ery - 22 + by + br * 6], [96, eyY - ery - 12 + by - br * 10]], 8);
  // nariz
  shape(spline([[86, -96], [112, -84], [108, -66], [86, -64]]), { fill: PAL.skin, lw: 6 });
  const m = P.mouth || {};
  if (P.beard > 0) {   // barba de años: cuelga de la mandíbula, tapa la corbata
    const L = 40 + P.beard * 380, sw = Math.sin(t * 2) * 6 * P.beard;
    shape(spline([[-36, -40], [8, -2], [106, -46], [112, -10], [80 + sw, L * .55], [40 + sw * 1.5, L], [10 + sw, L * .8], [-30, L * .45], [-60, -10]]), { fill: '#a39a92', lw: 7, shade: () => { fillOnly(spline([[60, -20], [120, -10], [90 + sw, L * .6], [46 + sw, L * 1.02], [70 + sw, L * .5]]), '#857b72', { boil: .3 }); for (let i = 0; i < 4; i++) stroke([[10 + i * 22, 20 + i * 8], [14 + i * 22 + sw * .5, 70 + L * .4]], 3, { line: '#6f665e' }); } });
    mouth(64, -46, 50, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.2, lw: 6 });
  } else mouth(64, -40, 62, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.2, skew: m.skew || 0, lw: 6 });
  if (P.web) { stroke(arc(-60, -200, 70, 70, .2, 1.6, 10), 3, { line: 'rgba(255,255,255,.8)' }); stroke([[-60, -200], [10, -140]], 3, { line: 'rgba(255,255,255,.8)' }); stroke([[-60, -200], [-90, -110]], 3, { line: 'rgba(255,255,255,.8)' }); stroke(arc(-60, -200, 40, 40, .2, 1.6, 8), 3, { line: 'rgba(255,255,255,.8)' }); }
  if (P.sweat != null) for (let i = 0; i < 2; i++) { const u = ((P.sweat * 1.6 + i * .5) % 1); sweat(-70 + i * 160, -180 + u * 90, .9); }
  pop();
  // —— brazo de adelante ——
  arm([60, -292], armR.h, armR.bend, { fist: armR.fist });
  pop();
}

// ———————————————————— NORA ————————————————————
// Monitor CRT beige sobre una aspiradora robot, con un brazo-flexo con pinza. La pantalla es de color plano: no brilla.
// P: {x,y,s,face,sq,tilt,bob, scr:{mode:'face'|'calc'|'off'|'note', open(ojos 0..1), look, curve(sonrisa −1..1), o (voz 0..1), t, dots, note(0..1 post-it)},
//     arm:{a1,a2,grip,lift}  (ángulos del flexo)}
export function nora(P) {
  const f = P.face ?? 1, s = P.s ?? 1, t = P.t ?? 0;   // face=1: mira a la izquierda (hacia Toño)
  push(); translate(P.x, P.y + (P.bob || 0)); scale(s * f, s * (P.sq ?? 1));
  // base: aspiradora robot
  shape(rr(-150, -64, 300, 52, 26), { fill: PAL.vac, lw: 7, shade: () => fillOnly(rect(-160, -34, 320, 30), PAL.vacS, { boil: .3 }) });
  shape(ell(0, -62, 148, 26, 40), { fill: PAL.vac, lw: 6 });
  stroke([[-146, -40], [146, -40]], 5, { line: PAL.bump });
  dot(-90, -62, 8, '#3ba55c'); stroke(ell(30, -64, 40, 9, 20).concat([ell(30, -64, 40, 9, 20)[0]]), 4);
  // cuello telescópico
  shape(rect(-16, -170, 32, 110), { fill: PAL.metal, lw: 6, shade: () => fillOnly(rect(4, -175, 20, 120), PAL.metalS, { boil: .3 }) });
  shape(rr(-24, -122, 48, 16, 6), { fill: PAL.metal, lw: 5 });
  // monitor (de 3/4: fondo del tubo hacia atrás)
  push(); translate(0, -170); rotate(P.tilt || 0);
  shape([[60, -270], [176, -238], [176, -60], [60, -30]], { fill: PAL.crtD, lw: 7, shade: () => fillOnly([[120, -280], [190, -280], [190, -20], [120, -20]], PAL.crtS, { boil: .3 }) });
  for (let i = 0; i < 4; i++) stroke([[120 + i * 13, -220 + i * 2], [120 + i * 13, -180 + i * 2]], 4);   // rejilla de ventilación
  shape(rr(-170, -290, 240, 262, 24), { fill: PAL.crt, lw: 7, shade: () => fillOnly(rect(40, -300, 40, 290), PAL.crtS, { boil: .3 }) });
  // pantalla
  const SC = { x: -150, y: -272, w: 200, h: 196 }, cx = SC.x + SC.w / 2, cy = SC.y + SC.h / 2;
  const sc = P.scr || {};
  shape(rr(SC.x, SC.y, SC.w, SC.h, 34), {
    fill: sc.mode === 'off' ? '#2c332f' : PAL.scr, lw: 7, shade: () => {
      for (let y = SC.y + 8; y < SC.y + SC.h; y += 14) fillOnly(rect(SC.x, y, SC.w, 4), PAL.scrD, { boil: 0 });
      screenFace(sc, cx, cy, t);
    }
  });
  // perillas y etiqueta
  dot(-96, -46, 9, PAL.crtD); dot(-66, -46, 9, PAL.crtD); stroke([[-20, -46], [30, -46]], 4);
  text('N.O.R.A.', 4, -44, { font: '800 17px "Baloo 2"', fill: '#7a6a4a', align: 'left' });
  if (P.moss) for (let i = 0; i < 7; i++) { const x = -170 + hash(i * 3.1) * 240, y = -290 + (i % 2 ? 0 : 250) + (hash(i * 1.7) - .5) * 30; shape(spline([[x - 40, y], [x - 20, y - 26], [x + 14, y - 30], [x + 42, y - 6], [x + 30, y + 14], [x - 30, y + 14]]), { fill: i % 2 ? '#6fb85a' : '#4f9a44', lw: 5 }); }
  if (P.moss) for (let i = 0; i < 3; i++) stroke(spline([[-170 + i * 30, -280], [-186 + i * 30, -200], [-166 + i * 30, -120], [-180 + i * 30, -40]], false), 5, { line: '#3f7f3a' });
  if (P.barn) for (let i = 0; i < 9; i++) { const x = -165 + hash(i * 2.3) * 300, y = i % 3 === 0 ? -285 : i % 3 === 1 ? -40 : -160 + hash(i) * 80; if (x > -150 && x < 50 && y > -270 && y < -80) continue; shape([[x - 18, y + 12], [x - 8, y - 16], [x + 8, y - 16], [x + 18, y + 12]], { fill: '#d9cbb0', lw: 5, shade: () => fillOnly(ell(x, y - 12, 7, 4, 8), '#5a4a3a', { boil: .2 }) }); }
  // post-it amarillo pegado a la pantalla
  if (sc.note > 0) {
    const u = sc.note;
    push(); translate(cx + 6, cy + 4); rotate(-.08 + (1 - u) * .5); scale(lerp(1.5, 1, u));
    shape(rect(-92, -84, 184, 172), { fill: PAL.note, lw: 6, shade: () => fillOnly(rect(-92, -84, 184, 30), PAL.noteS, { boil: .3 }) });
    text('DÍA', 0, -10, { font: '400 50px "Titan One"', fill: INK });   // text() ya des-espeja
    text('LIBRE', 0, 42, { font: '400 50px "Titan One"', fill: INK });
    pop();
  }
  pop();
  // brazo flexo con pinza (sale del costado del monitor)
  const A = P.arm || { a1: 2.2, a2: -1.9, grip: .3 };
  const sh = [-160, -300 + (P.tilt || 0) * 40], L1 = 120, L2 = 110;
  const el = [sh[0] + Math.cos(A.a1) * L1, sh[1] + Math.sin(A.a1) * L1], wr = [el[0] + Math.cos(A.a1 + A.a2) * L2, el[1] + Math.sin(A.a1 + A.a2) * L2];
  shape(noodle(sh, el, 0, 22, 20), { fill: PAL.metal, lw: 6 });
  shape(noodle(el, wr, 0, 20, 18), { fill: PAL.metal, lw: 6 });
  for (const p of [sh, el]) shape(ell(p[0], p[1], 16, 16, 14), { fill: PAL.metalS, lw: 5 });
  const ga = A.a1 + A.a2, gp = A.grip ?? .3;
  push(); translate(wr[0], wr[1]); rotate(ga);
  shape(rr(-6, -16, 34, 32, 8), { fill: PAL.metalS, lw: 5 });
  for (const sg of [-1, 1]) shape(spline([[24, sg * 8], [56, sg * (14 + gp * 20)], [70, sg * (6 + gp * 18)], [52, sg * (4 + gp * 10)], [26, sg * 2]]), { fill: PAL.metal, lw: 5 });
  if (A.button) shape(ell(10, -18, 9, 7, 12), { fill: A.button > .5 ? '#ff7b6b' : PAL.badge, lw: 4 });
  pop();
  pop();
}
// la cara en la pantalla: ojos de bloques y boca de ecualizador
function screenFace(sc, cx, cy, t) {
  const C = PAL.scrL, mode = sc.mode || 'face';
  if (mode === 'off') return;
  if (mode === 'txt') {   // texto de terminal en la pantalla (líneas cortas)
    (sc.lines || []).forEach((l, i, a) => text(l, cx, cy + (i - (a.length - 1) / 2) * 40, { font: '400 34px VT323', fill: C }));
    return;
  }
  if (mode === 'calc') {
    const n = sc.dots ?? 0;
    text('CALCULANDO', cx, cy - 22, { font: '400 30px VT323', fill: C });
    text('.'.repeat(n), cx - 40, cy + 18, { font: '400 54px VT323', fill: C, align: 'left' });
    return;
  }
  const op = sc.open ?? 1, lk = sc.look || [0, 0], eh = Math.max(4, 42 * op);
  for (const ex of [-44, 30]) fillOnly(rect(cx + ex + lk[0] * 12, cy - 30 - eh / 2 + lk[1] * 8, 24, eh), C, { boil: .3 });
  const o = sc.o || 0, mY = cy + 46;
  if (o > .05) {   // ecualizador: 7 barras que siguen la voz
    for (let i = 0; i < 7; i++) {
      const hh = 6 + o * 46 * (.45 + .55 * Math.abs(Math.sin(i * 1.9 + Math.floor(t * 12) * 2.3)));
      fillOnly(rect(cx - 52 + i * 15, mY - hh / 2, 9, hh), C, { boil: .2 });
    }
  } else {
    const cv = sc.curve || 0;   // 0 = línea plana; 1 = sonrisa de un pixel
    fillOnly(rect(cx - 50, mY - 3, 30, 7), C, { boil: .2 });
    fillOnly(rect(cx - 20, mY - 3 + cv * 7, 40, 7), C, { boil: .2 });
    fillOnly(rect(cx + 20, mY - 3, 30, 7), C, { boil: .2 });
  }
}

// ———————————————————— el Buzón (criatura) ————————————————————
export function buzon(x, y, s, t, { chomp = 0, look = [0, 0], blink = false, badge = '99+', sq = 1 } = {}) {
  push(); translate(x, y); scale(s, s * sq);
  for (const sx of [-1, 1]) shape(ell(sx * 46, -10, 26, 14, 16), { fill: PAL.envS, lw: 6 });
  const op = clamp(chomp);
  shape(rr(-96, -160, 192, 150, 18), { fill: PAL.env, lw: 7, shade: () => { fillOnly(rect(40, -170, 70, 170), PAL.envS, { boil: .3 }); stroke([[-96, -20], [-20, -80]], 4); stroke([[96, -20], [20, -80]], 4); } });
  if (op > .05) shape([[-86, -160], [86, -160], [0, -160 + op * 96]], { fill: PAL.mouthIn, lw: 6, shade: () => { for (let i = 0; i < 5; i++) fillOnly([[-74 + i * 32, -162], [-50 + i * 32, -162], [-62 + i * 32, -138]], PAL.white, { boil: .2 }); fillOnly(ell(0, -160 + op * 70, 26, 14, 14), PAL.tongue, { boil: .2 }); } });
  // solapa: abajo = cerrada, arriba = abierta
  const fy = lerp(86, -96, op);
  shape([[-96, -160], [96, -160], [0, -160 + fy]], { fill: op > .05 ? PAL.envS : PAL.env, lw: 7 });
  // ojos en antenitas
  for (const ex of [-34, 34]) {
    stroke([[ex * .6, -150], [ex, -205]], 6);
    if (blink) stroke([[ex - 22, -212], [ex + 22, -212]], 6);
    else eye(ex, -214, 24, 26, { look, pupil: 5 });
  }
  // globito rojo de notificaciones (rojo plano)
  shape(ell(86, -158, 34, 28, 22), { fill: PAL.badge, lw: 6 });
  text(badge, 86, -156, { font: '800 30px "Baloo 2"', fill: '#fff' });
  pop();
}

// ———————————————————— utilería ————————————————————
export function alarmClock(x, y, s, t, { ring = 0, col = '#e9e4f5', seed = 0 } = {}) {
  const k = Math.floor(t * 24), jx = ring ? (hash(k + seed * 13) - .5) * 14 * ring : 0, jy = ring ? -Math.abs(hash(k * 1.7 + seed) - .5) * 18 * ring : 0;
  push(); translate(x + jx, y + jy); scale(s); rotate(ring ? (hash(k * 2.3 + seed) - .5) * .25 : 0);
  for (const sx of [-1, 1]) stroke([[sx * 30, -16], [sx * 44, 4]], 7);
  for (const sx of [-1, 1]) shape(ell(sx * 40, -100, 24, 18, 16), { fill: '#c9c2d8', lw: 6 });
  stroke([[0, -92], [0, -116]], 6);
  shape(ell(0, -56, 54, 54, 36), { fill: col, lw: 7, shade: () => fillOnly(ell(20, -48, 50, 54, 24), 'rgba(0,0,0,.12)', { boil: .3 }) });
  shape(ell(0, -56, 40, 40, 30), { fill: '#fffdf5', lw: 5 });
  stroke([[0, -56], [0, -84]], 5); stroke([[0, -56], [18, -50]], 5);
  if (ring > .3) for (let i = 0; i < 3; i++) { const a = -2.3 + i * .55; stroke([[Math.cos(a) * 80, -60 + Math.sin(a) * 80], [Math.cos(a) * 104, -60 + Math.sin(a) * 104]], 6); stroke([[-Math.cos(a) * 80, -60 + Math.sin(a) * 80], [-Math.cos(a) * 104, -60 + Math.sin(a) * 104]], 6); }
  pop();
}
export function coffeeMug(x, y, s, t, { col = '#e9785a', steam = 1 } = {}) {
  push(); translate(x, y); scale(s);
  shape(spline([[34, -66], [62, -62], [62, -26], [34, -24]], false).concat([[34, -34], [50, -36], [50, -54], [34, -56]]), { fill: col, lw: 6 });
  shape(rr(-38, -84, 76, 84, 12), { fill: col, lw: 6, shade: () => fillOnly(rect(14, -90, 30, 96), 'rgba(0,0,0,.14)', { boil: .3 }) });
  shape(ell(0, -82, 36, 9, 20), { fill: '#6b3e26', lw: 5 });
  for (let k = 0; k < 2 && steam; k++) { const ph = t * .9 + k * .5, u = ph % 1, y0 = -100 - u * 50, x0 = -12 + k * 24; stroke(spline([[x0, y0], [x0 + 10, y0 - 18], [x0 - 6, y0 - 36], [x0 + 8, y0 - 54]], false), 5, { line: `rgba(255,255,255,${.8 * (1 - u)})` }); }
  pop();
}
export function sandwich(x, y, s, bite = 0) {
  push(); translate(x, y); scale(s);
  const cut = (p) => bite > 0 ? p.filter(q => q[0] < 70 - bite * 120) : p;
  shape(cut(rr(-70, -20, 140, 22, 10)), { fill: '#e9b768', lw: 6 });
  shape(cut(spline([[-76, -24], [-40, -34], [0, -26], [40, -36], [76, -24], [70, -16], [-70, -16]])), { fill: '#7cc95a', lw: 5 });
  shape(cut(rr(-68, -40, 136, 16, 6)), { fill: '#e8574a', lw: 5 });
  shape(cut(rr(-72, -66, 144, 28, 14)), { fill: '#f2c47a', lw: 6 });
  pop();
}
export function pigeon(x, y, s, t, { coo = 0, face = 1, peck = 0 } = {}) {
  push(); translate(x, y); scale(s * face, s);
  stroke([[-6, -6], [-10, 0]], 5, { line: '#e86a5a' }); stroke([[8, -6], [6, 0]], 5, { line: '#e86a5a' });
  shape(spline([[-60, -40], [-20, -60], [30, -54], [44, -30], [20, -6], [-30, -8], [-70, -24]]), { fill: '#a7a3b5', lw: 6, shade: () => fillOnly(spline([[-40, -40], [10, -44], [0, -14], [-50, -16]]), '#8a8599', { boil: .3 }) });
  push(); translate(30, -54); rotate(peck * .8 + coo * -.15);
  shape(ell(0, -14, 22, 22, 18), { fill: '#7d8aa6', lw: 6 });
  shape([[18, -16], [36, -10], [18, -6]], { fill: '#e8a14a', lw: 4 });
  dot(8, -20, 4.5); pop();
  pop();
}

// ———————————————————— Toño cangrejo (+5 millones de años: todo evoluciona a cangrejo) ————————————————————
// conserva lo que lo identifica: el mechón-antena, los ojos que se tocan, la corbata y el rojo-azul del mameluco en las pinzas
export function cangrejo(P) {
  const t = P.t ?? 0, k12 = Math.floor(t * 12), jit = P.jit || 0, jx = (hash(k12 * 3.1) - .5) * 10 * jit;
  push(); translate(P.x + jx, P.y); scale(P.s ?? 1, (P.s ?? 1) * (P.sq ?? 1));
  // patas
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const a = [sx * (70 + i * 26), -60], kn = [sx * (150 + i * 26), -110 + i * 10 + Math.sin(t * 9 + i) * 6 * (P.walk || 0)], f = [sx * (170 + i * 30), 0]; shape(noodle(a, kn, 0, 20, 16), { fill: '#e8572e', lw: 6 }); shape(noodle(kn, f, 0, 16, 8), { fill: '#e8572e', lw: 6 }); }
  // pinzas (arriba si grita)
  const up = P.claws || 0;
  for (const sx of [-1, 1]) {
    const sh = [sx * 120, -110], el = [sx * 200, -170 - up * 60], cl = [sx * (220 - up * 20), -250 - up * 150];
    shape(noodle(sh, el, sx * 10, 30, 26), { fill: '#e8572e', lw: 6 });
    shape(noodle(el, cl, 0, 26, 24), { fill: '#e8572e', lw: 6 });
    const op = (P.snap ? Math.abs(Math.sin(t * 18)) : .3) * .5;
    push(); translate(cl[0], cl[1]); rotate(sx * -.3);
    shape(spline([[-38, 10], [-46, -40], [-20, -86], [0, -60], [-10, -20], [10, 4]]), { fill: '#ff7a4a', lw: 6 });
    push(); rotate(op); shape(spline([[6, 6], [30, -30], [26, -80], [10, -60], [4, -20]]), { fill: '#ff7a4a', lw: 6 }); pop();
    pop();
  }
  // caparazón
  shape(spline([[-170, -70], [-150, -170], [-60, -220], [60, -220], [150, -170], [170, -70], [100, -30], [-100, -30]]), { fill: '#e8572e', lw: 7, shade: () => { fillOnly(spline([[40, -230], [190, -160], [190, -20], [60, -20], [110, -120]]), '#c23f1c', { boil: .3 }); for (let i = 0; i < 5; i++) dot(-110 + i * 50, -170 + (i % 2) * 18, 6, '#ff9a6a'); } });
  // cuello de camisa + corbata sobre el caparazón
  shape([[-34, -96], [0, -74], [-6, -56], [-40, -76]], { fill: '#fffdf5', lw: 5 }); shape([[34, -96], [0, -74], [6, -56], [40, -76]], { fill: '#fffdf5', lw: 5 });
  shape([[-10, -80], [10, -80], [18, -10], [0, 6], [-18, -10]], { fill: '#e0393e', lw: 6 });
  // boca
  const m = P.mouth || {};
  mouth(0, -128, 70, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.4, lw: 6 });
  // pedúnculos con los ojos de Toño
  const wide = P.wide || 0, look = P.look || [.2, -.2];
  for (const sx of [-1, 1]) {
    const base = [sx * 40, -210], top = [sx * 56, -330 - wide * 20];
    shape(noodle(base, top, sx * 8, 22, 18), { fill: '#e8572e', lw: 6 });
    eye(top[0], top[1] - 30, 34 + wide * 6, 40 + wide * 8, { look, pupil: 4.5, lid: P.blink ? .98 : (P.lid ?? .1), jitter: jit ? (hash(k12 * 9.3) - .5) * 6 : 0, skin: '#e8572e' });
  }
  stroke([[-80, -410 - wide * 30], [-20, -380 - wide * 20]], 8); stroke([[20, -380 - wide * 20], [80, -410 - wide * 30]], 8);   // cejas sueltas
  // el mechón-antena sobrevivió a la evolución
  shape(noodle([0, -214], [-(P.antenna || 0) * 60, -330], -20, 26, 8), { fill: PAL.hair, lw: 6 });
  pop();
}
// ———————————————————— el Pelusón (bola de polvo, +5 días) ————————————————————
export function peluson(x, y, s, t, { chew = 0, look = [0, 0] } = {}) {
  push(); translate(x, y); scale(s);
  const pts = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = (i % 2 ? 78 : 96) + Math.sin(t * 7 + i) * 4; pts.push([Math.cos(a) * r, -84 + Math.sin(a) * r * .86]); }
  shape(pts, { fill: '#9c96a8', lw: 6, shade: () => fillOnly(ell(30, -60, 70, 60, 20), '#7d778a', { boil: .4 }) });
  for (const ex of [-26, 26]) eye(ex, -110, 20, 24, { look, pupil: 5, skin: '#9c96a8' });
  // calcetín colgando de la boca
  push(); translate(0, -56); rotate(Math.sin(chew * 20) * .15);
  shape(spline([[-12, -6], [12, -6], [14, 50], [40, 66], [36, 84], [-6, 80], [-12, 40]]), { fill: '#fffdf5', lw: 5, shade: () => { fillOnly(rect(-20, 10, 70, 12), '#e0393e', { boil: .2 }); fillOnly(rect(-20, 30, 70, 10), '#e0393e', { boil: .2 }); } });
  pop();
  mouth(0, -60, 44, { o: .25 + Math.abs(Math.sin(chew * 12)) * .35, sm: .2, lw: 5, teeth: true });
  pop();
}
// ———————————————————— el turista de tres ojos (+5 siglos) ————————————————————
export function turista(x, y, s, t, { flash = 0 } = {}) {
  push(); translate(x, y); scale(s);
  for (const sx of [-1, 1]) shape(noodle([sx * 30, -120], [sx * 40, -8], 0, 30, 26), { fill: '#c6e05a', lw: 6 });
  shape(spline([[-70, -120], [-60, -300], [0, -350], [60, -300], [70, -120], [0, -100]]), { fill: '#c6e05a', lw: 7, shade: () => { fillOnly(rect(20, -360, 70, 270), '#a2bb3c', { boil: .3 }); fillOnly(rect(-70, -210, 140, 90), '#ff9ecb', { boil: .3 }); for (let i = 0; i < 4; i++) dot(-40 + i * 26, -170, 7, '#fffdf5'); } });   // camisa hawaiana
  for (const [ex, ey] of [[-26, -300], [22, -306], [0, -262]]) eye(ex, ey, 18, 20, { look: [-.8, 0], pupil: 4, skin: '#c6e05a' });
  // cámara de fotos
  shape(rr(-120, -240, 80, 54, 8), { fill: '#3a3340', lw: 6 }); shape(ell(-80, -213, 16, 16, 14), { fill: '#7a8a9a', lw: 5 });
  if (flash > 0) fillOnly(ell(-80, -213, 120 * flash, 120 * flash, 20), `rgba(255,255,255,${.85 * flash})`, { boil: 0 });
  shape(noodle([-50, -200], [-60, -180], 0, 24, 20), { fill: '#c6e05a', lw: 6 });
  pop();
}
export function pizzaBox(x, y, s, a = 0, open = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rect(-90, -22, 180, 22), { fill: '#d8b98a', lw: 6 });
  if (open) { shape([[-90, -22], [90, -22], [80, -120], [-80, -120]], { fill: '#e4c89a', lw: 6 }); shape(ell(0, -26, 70, 10, 20), { fill: '#e8a84a', lw: 4 }); }
  else { shape(rect(-90, -34, 180, 14), { fill: '#e4c89a', lw: 6 }); text('PIZZA', 0, -27, { font: '800 13px "Baloo 2"', fill: '#b02a2f' }); }
  pop();
}

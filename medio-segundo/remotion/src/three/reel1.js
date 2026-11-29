// Animación del reel 1 ("La regla"). update(t) coloca personajes, luces y cámara para el segundo t.
import { V, clamp, lerp, p, eo, eio, hash, vlerp } from './lib.js';

export const TL = {
  hookEnd: 9.7,      // fin del gancho en negro
  wideEnd: 15.5,     // fin del plano general cepillándose
  lower: 16.6,       // "Cuando bajé el cepillo…": Dani baja el cepillo
  delay: .55,        // el reflejo va medio segundo tarde
  povStart: 22.2,    // contraplano desde el espejo ("Pensé que era el sueño")
  blinkD: 25.3,      // "Hasta que parpadeé…"
  eyesCut: 25.9,     // corte a los ojos del reflejo
  blinkR: 26.9,      // "…y él parpadeó después"
  lightsOut: 28.4,   // apagón
  ctaStart: 29.0,
  end: 37,
};

const brushK = (t) => t < TL.lower ? 1 : 1 - eio(p(t, TL.lower, TL.lower + .6)) * .92;
const scrub = (t) => t < TL.lower ? t * 13 : TL.lower * 13;

export function updateReel1(w, t) {
  const { D, Rf, setCam, lights, setGlass, faceD, brushPose, sheet } = w;
  sheet.visible = false; setGlass({ fog: 0, hands: false, writing: 0, breath: 0 });
  w.Dp.visible = false; w.Rd.visible = false; w.phone.visible = false; w.faceFill.intensity = 0;
  for (const T of [D, Rf]) { w.resetPoseD(T); T.position.set(0, 0, .75); T.rotation.set(0, Math.PI, 0); T.visible = true; }
  w.root.visible = t >= TL.hookEnd - .4;
  // parpadeo del aplique
  let flick = 1;
  if (t > 13.0 && t < 13.35) flick = hash(Math.floor(t * 30)) > .5 ? .35 : 1;
  if (t > TL.povStart && t < TL.eyesCut) flick = hash(Math.floor(t * 14)) > .82 ? .45 : 1;
  if (t > TL.lightsOut - .5 && t < TL.lightsOut) flick = hash(Math.floor(t * 30)) > .4 ? .15 : 1;
  const out = t >= TL.lightsOut;
  lights({ on: out ? 0 : 1, flick, morning: 0 });

  // ---- poses: Dani y su reflejo (con retraso) ----
  const lag = t < TL.wideEnd ? .1 : TL.delay;
  const tr = t - lag;
  const kR = tr < TL.lower ? 1 : 1 - eio(p(tr, TL.lower, TL.lower + 1.0)) * .92;   // el reflejo baja más lento
  brushPose(D, brushK(t), scrub(t)); brushPose(Rf, kR, scrub(tr));
  const tired = t < TL.lower ? .42 : .15;
  const fearD = eo(p(t, TL.lower + 1.0, TL.lower + 2.4));
  const blD = Math.abs(t - TL.blinkD) < .09 ? 1 : (Math.abs(t - 12.2) < .08 ? 1 : 0);
  const blR = Math.abs(t - TL.blinkR) < .09 ? 1 : (Math.abs(t - 12.2 - lag) < .08 ? 1 : 0);
  const mB = (tt) => tt < TL.lower ? .28 + .06 * Math.sin(tt * 13) : 0;
  faceD(D, { blink: Math.max(tired * (1 - fearD), blD), fear: fearD * .6, wide: fearD * .25, mouth: mB(t) });
  // el reflejo: tras el retraso deja de imitar el miedo y se queda mirando fijo
  const stare = eo(p(t, TL.lower + TL.delay + .8, TL.lower + TL.delay + 2.2));
  faceD(Rf, { mouth: mB(tr), blink: Math.max(tired * (1 - stare), blR), wide: stare * .35 + (t > TL.blinkR + .2 ? .3 * eo(p(t, TL.blinkR + .2, TL.blinkR + 1.2)) : 0) });
  D.userData.head.rotation.x = t < TL.lower ? .12 : lerp(.12, -.02, eo(p(t, TL.lower, TL.lower + .8)));
  Rf.userData.head.rotation.x = tr < TL.lower ? .12 : lerp(.12, -.02, eo(p(tr, TL.lower, TL.lower + .8)));
  if (t > TL.lower + TL.delay + 1.2) Rf.userData.head.rotation.z = .06 * eo(p(t, TL.lower + TL.delay + 1.2, TL.lower + TL.delay + 3));

  // ---- cámara ----
  if (t < TL.wideEnd) {
    const k = eio(p(t, TL.hookEnd - .4, TL.wideEnd));
    setCam(vlerp(V(-.9, 2.05, 3.0), V(-.62, 1.92, 2.4), k), V(.08, 1.42, .05), 46);
  } else if (t < TL.povStart) {
    const k = eio(p(t, TL.wideEnd, TL.povStart));
    const hit = t > TL.lower + TL.delay && t < TL.lower + TL.delay + .25 ? Math.sin(t * 90) * .006 : 0;
    setCam(vlerp(V(-.55, 1.86, 2.1), V(-.4, 1.78, 1.65), k).add(V(hit, hit, 0)), V(.06, 1.5, .0), 42 - k * 6);
  } else if (t < TL.eyesCut) {
    const k = eio(p(t, TL.povStart, TL.eyesCut));
    setCam(V(0, 1.6, lerp(-.48, -.12, k)), V(0, 1.56, .7), lerp(40, 30, k));
  } else if (!out) {
    const k = eio(p(t, TL.eyesCut, TL.lightsOut));
    D.visible = false;
    setCam(V(0, 1.6, lerp(.34, .26, k)), V(0, 1.595, -.66), lerp(26, 22, k));
  } else {
    // apagón: el baño a oscuras, solo la silueta del reflejo sigue ahí
    D.visible = false;
    const k = p(t, TL.ctaStart, TL.end);
    faceD(Rf, { wide: .8, blink: 0 });
    setCam(V(.25, 1.65, lerp(2.4, 2.0, k)), V(0, 1.55, 0), 44);
  }
}

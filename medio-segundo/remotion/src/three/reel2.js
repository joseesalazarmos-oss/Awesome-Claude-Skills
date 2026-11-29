// Animación del reel 2 ("No sonrió"). La línea de tiempo (TL2) se ajusta a las pausas reales de la voz.
import { V, lerp, p, eo, eio, hash, vlerp } from './lib.js';

export const TL2 = {
  hookEnd: 3.0,     // gancho: primer plano del reflejo serio ("Él no sonrió.")
  raise: 5.8,       // "Levanté la mano… despacio"
  delay: .55,       // el reflejo va medio segundo tarde
  split: 9.4,       // pantalla partida YO / ÉL
  smile: 9.6,       // "Sonreí lentamente"
  wideAt: 17.0,     // "…con los ojos demasiado abiertos"
  eyes: 19.3,       // corte a los ojos del reflejo
  blinkR: 20.8,     // "Y entonces parpadeó."
  eyesD: 21.9,      // "Yo no." — los ojos de Dani
  cta: 23.4,
  end: 30,
};

// Mano levantada hacia el espejo, palma al frente (brazo derecho = arms[1])
function raisePose(T, k) {
  const a = T.userData.arms[1];
  a.g.rotation.set(-lerp(.0, 1.42, k), 0, lerp(.1, -.08, k));
  a.el.rotation.set(-lerp(.15, .18, k), 0, 0);
  a.hand.rotation.set(lerp(0, -1.35, k), 0, lerp(0, .15, k));
}

export function updateReel2(w, t, part) {
  const { D, Rf, setCam, lights, setGlass, faceD, sheet } = w;
  sheet.visible = false; setGlass({ fog: 0, hands: false, writing: 0, breath: 0 });
  w.Dp.visible = false; w.Rd.visible = false; w.phone.visible = false; w.faceFill.intensity = 0;
  for (const T of [D, Rf]) { w.resetPoseD(T); T.position.set(0, 0, .75); T.rotation.set(0, Math.PI, 0); T.visible = true; T.userData.brush.visible = false; }
  w.root.visible = true;
  let flick = 1;
  if (t < TL2.hookEnd) flick = hash(Math.floor(t * 12)) > .85 ? .5 : 1;
  if (t > TL2.eyes && t < TL2.cta) flick = hash(Math.floor(t * 14)) > .86 ? .5 : 1;
  if (t > TL2.cta) flick = .55 + .45 * (hash(Math.floor(t * 8)) > .3 ? 1 : 0);
  lights({ on: 1, flick, morning: 0 });

  // mano: Dani la levanta despacio; el reflejo, medio segundo después
  const kD = eio(p(t, TL2.raise, TL2.raise + 1.6)) * (1 - eio(p(t, TL2.split - .6, TL2.split)));
  const kR = eio(p(t, TL2.raise + TL2.delay, TL2.raise + TL2.delay + 1.6)) * (1 - eio(p(t, TL2.split - .6 + TL2.delay, TL2.split + TL2.delay)));
  raisePose(D, kD); raisePose(Rf, kR);

  // caras
  const smile = eo(p(t, TL2.smile, TL2.smile + 2.2));
  const wideR = .55 + .45 * eo(p(t, TL2.wideAt - .4, TL2.wideAt + .8));
  const fearD = eo(p(t, TL2.wideAt, TL2.wideAt + 1.5));
  const blR = Math.abs(t - TL2.blinkR) < .1 ? 1 : 0;
  faceD(D, { smile: t < TL2.eyes ? smile * (1 - fearD) : 0, fear: t > TL2.eyes ? 1 : fearD * .5, wide: t > TL2.eyesD ? .9 : fearD * .4, blink: t < TL2.split ? .12 : 0 });
  faceD(Rf, { wide: t < TL2.hookEnd ? .9 : (t < TL2.split ? .25 : wideR), blink: blR });
  Rf.userData.head.rotation.z = t > TL2.split ? .05 * eo(p(t, TL2.split + 2, TL2.split + 5)) : 0;

  // ---- cámara ----
  if (t < TL2.hookEnd) {
    D.visible = false;
    const k = eio(p(t, 0, TL2.hookEnd));
    setCam(V(0, 1.6, lerp(.34, .27, k)), V(0, 1.595, -.66), lerp(26, 22, k));
  } else if (t < TL2.split) {
    const k = eio(p(t, TL2.hookEnd, TL2.split));
    setCam(vlerp(V(-.7, 1.95, 2.6), V(-.5, 1.84, 2.0), k), V(.06, 1.46, .05), 44);
  } else if (t < TL2.eyes) {
    const k = eio(p(t, TL2.split, TL2.eyes));
    if (part === 'bottom') { D.visible = false; setCam(V(0, 1.6, lerp(.3, .22, k)), V(0, 1.56, -.66), lerp(30, 24, k)); }
    else setCam(V(0, 1.6, lerp(-.42, -.3, k)), V(0, 1.56, .7), lerp(30, 24, k));
  } else if (t < TL2.eyesD) {
    D.visible = false;
    const k = eio(p(t, TL2.eyes, TL2.eyesD));
    setCam(V(0, 1.6, .3), V(0, 1.595, -.66), lerp(20, 16, k));
  } else if (t < TL2.cta) {
    const k = eio(p(t, TL2.eyesD, TL2.cta));
    setCam(V(0, 1.6, lerp(-.1, .02, k)), V(0, 1.585, .7), lerp(22, 17, k));
  } else {
    D.visible = false;
    const k = p(t, TL2.cta, TL2.end);
    faceD(Rf, { wide: 1, blink: 0 });
    setCam(V(.15, 1.62, lerp(2.2, 1.7, k)), V(0, 1.56, 0), 40);
  }
}

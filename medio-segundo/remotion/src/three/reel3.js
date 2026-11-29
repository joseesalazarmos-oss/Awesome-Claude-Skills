// Animación del reel 3 ("Un paso"). La línea de tiempo (TL3) sigue las pausas reales de la voz.
import { V, lerp, p, eo, eio, hash, vlerp } from './lib.js';

export const TL3 = {
  hookEnd: 2.9,     // gancho: la nariz del reflejo pegada al cristal ("Dio un paso hacia mí.")
  chill: 3.4,       // "Sentí un frío helado…"
  nape: 5.64,       // "…en la nuca."
  wide: 7.2,        // plano general
  back: 7.6,        // "Retrocedí un paso hacia la puerta…"
  fwd: 10.9,        // "…pero él dio un paso hacia adelante"
  touch: 13.5,      // la nariz toca el vidrio
  close: 15.3,      // primer plano de la nariz contra el cristal
  door: 17.6,       // plano desde la puerta
  off: 18.45,       // "…de golpe": apagón
  shut: 19.3,       // "y cerré con llave": la puerta se cierra (overlay en Reel3.tsx)
  lock: 19.95,
  toc1: 20.9, toc2: 21.8,
  cta: 22.8,        // dentro del baño a oscuras: sigue ahí
  knock: 27.6,      // tercer golpe, ya con el reflejo a la vista
  end: 30,
};

// abrazarse por el frío (brazos cruzados)
function hug(T, k, shiver) {
  T.userData.arms.forEach((a, i) => {
    const s = i ? 1 : -1;
    a.g.rotation.set(-lerp(0, .55, k) + shiver, s * lerp(0, -.55, k), s * lerp(.1, .05, k));
    a.el.rotation.set(-lerp(.15, 1.95, k), 0, 0);
  });
}
// paso: una pierna se mueve (lado), fase 0..1
function step(T, ph, back = true, amp = .38) {
  const [l, r] = T.userData.legs, sw = Math.sin(Math.PI * ph);
  const lead = back ? l : r, other = back ? r : l;
  lead.rotation.x = (back ? 1 : -1) * amp * sw; lead.userData.knee.rotation.x = .55 * sw;
  other.rotation.x = -(back ? 1 : -1) * amp * .35 * sw;
}
function palms(T, knockK = 0) {
  T.userData.arms.forEach((a, i) => {
    const s = i ? 1 : -1;
    a.g.rotation.set(-1.45 + (i ? knockK * .22 : 0), 0, -s * .25);
    a.el.rotation.set(-.35 - (i ? knockK * .5 : 0), 0, 0);
  });
}

export function updateReel3(w, t) {
  const { D, Rf, setCam, lights, setGlass, faceD } = w;
  w.sheet.visible = false; w.Dp.visible = false; w.Rd.visible = false; w.phone.visible = false; w.faceFill.intensity = 0;
  for (const T of [D, Rf]) { w.resetPoseD(T); T.position.set(0, 0, .75); T.rotation.set(0, Math.PI, 0); T.visible = true; T.userData.brush.visible = false; }
  w.root.visible = true;

  // ---- el reflejo: avanza hasta pegar la nariz al vidrio ----
  const fk = eio(p(t, TL3.fwd, TL3.touch - .3));
  const rz = t < TL3.wide ? (t < TL3.hookEnd ? .13 : .75) : lerp(.75, .13, fk);
  Rf.position.z = rz;
  if (t >= TL3.wide && t < TL3.touch) step(Rf, (fk * 2) % 1, false, .3);
  const lean = t < TL3.hookEnd ? 1 : eo(p(t, TL3.touch - .5, TL3.touch));
  Rf.userData.torso.rotation.x = .12 * lean;
  const breath = t < TL3.hookEnd || (t > TL3.touch && t < TL3.cta) || t > TL3.cta
    ? Math.round((.55 + .45 * Math.sin(t * 2.6)) * (t < TL3.hookEnd ? 1 : Math.min(1, (t - TL3.touch) / .8)) * 10) / 10 : 0;
  setGlass({ fog: 0, hands: false, writing: 0, breath });
  faceD(Rf, { wide: t < TL3.wide ? 1 : .35 + .65 * eo(p(t, TL3.fwd, TL3.fwd + 1)), blink: 0 });
  // ---- Dani: frío en la nuca, retrocede ----
  const chillK = eo(p(t, TL3.chill - .2, TL3.chill + .6));
  const shiv = t > TL3.chill && t < TL3.wide + 1.5 ? .025 * Math.sin(t * 61) * (1 - p(t, TL3.wide, TL3.wide + 1.5)) : 0;
  hug(D, chillK, shiv);
  D.userData.torso.rotation.z = shiv * .4;
  const turn = eo(p(t, TL3.nape - .1, TL3.nape + .7)) * (1 - eo(p(t, TL3.wide - .3, TL3.wide + .3)));
  D.userData.head.rotation.y = .85 * turn; D.userData.head.rotation.x = -.06 * turn;
  const bk = eio(p(t, TL3.back, TL3.back + 1.8));
  D.position.set(lerp(0, -.1, bk), 0, lerp(.75, 1.55, bk));
  if (t > TL3.back && t < TL3.back + 1.8) step(D, (bk * 2) % 1, true);
  const fearD = Math.max(eo(p(t, TL3.chill, TL3.chill + 1)) * .6, eo(p(t, TL3.fwd, TL3.fwd + .8)));
  faceD(D, { fear: fearD, wide: eo(p(t, TL3.fwd + .3, TL3.touch)) * .7, blink: 0, mouth: t > TL3.touch ? .25 : 0 });

  // ---- luces ----
  let on = 1, flick = 1;
  if (t > TL3.touch && t < TL3.touch + .3) flick = hash(Math.floor(t * 30)) > .5 ? .3 : 1;
  if (t > TL3.off - .25 && t < TL3.off) flick = hash(Math.floor(t * 30)) > .4 ? .2 : 1;
  if (t >= TL3.off) on = 0;
  lights({ on, flick, morning: 0 });

  // ---- cámara ----
  if (t < TL3.hookEnd) {
    D.visible = false;
    const k = eio(p(t, 0, TL3.hookEnd));
    setCam(V(.02, 1.62, lerp(1.25, 1.0, k)), V(0, 1.6, -.2), lerp(30, 27, k));
  } else if (t < TL3.wide) {
    // detrás de la nuca de Dani; en el espejo, el reflejo inmóvil
    const k = eio(p(t, TL3.hookEnd, TL3.wide));
    setCam(vlerp(V(.5, 1.78, 2.15), V(.42, 1.74, 1.9), k), V(-.06, 1.5, .2), lerp(40, 36, k));
  } else if (t < TL3.close) {
    const k = eio(p(t, TL3.wide, TL3.close));
    const hit = t > TL3.touch && t < TL3.touch + .25 ? Math.sin(t * 90) * .008 : 0;
    setCam(vlerp(V(.34, 1.78, -1.75), V(.44, 1.74, -1.3), k).add(V(hit, hit, 0)), V(-.02, 1.52, .8), 50);
  } else if (t < TL3.door) {
    D.visible = false;
    const k = eio(p(t, TL3.close, TL3.door));
    setCam(V(0, 1.56, lerp(.9, .78, k)), V(0, 1.6, -.1), lerp(22, 19, k));
  } else if (t < TL3.cta) {
    D.visible = false;
    const k = p(t, TL3.door, TL3.shut + .6);
    setCam(V(.42, 1.62, lerp(2.5, 2.62, k)), V(0, 1.55, 0), 44);
  } else {
    D.visible = false;
    const kn = t > TL3.knock && t < TL3.knock + .9 ? Math.max(0, Math.sin((t - TL3.knock) * Math.PI / .45)) : 0;
    palms(Rf, kn);
    faceD(Rf, { wide: 1, blink: 0 });
    const k = eio(p(t, TL3.cta, TL3.end));
    setCam(V(.1, 1.62, lerp(1.9, 1.35, k)), V(0, 1.56, 0), 42);
  }
}

// Animación del reel 4 ("Por dentro"). La línea de tiempo (TL4) sigue las pausas reales de la voz.
import { THREE, V, lerp, p, eo, eio, hash, vlerp } from './lib.js';

export const TL4 = {
  hookEnd: 3.8,     // gancho: el espejo empañado con dos manos ("Estaba empañado… por dentro.")
  door: 4.1,        // "Esta mañana entré…": la puerta se abre, entra la luz del día
  walk: 5.4,        // Dani entra
  mirror: 7.6,      // "El espejo estaba empañado por dentro…"
  hands: 11.1,      // "…con la marca de dos manos…"
  wipe: 15.0,       // "Lo limpié por fuera."
  still: 16.6,      // "Las marcas seguían ahí."
  write: 19.2,      // "Y alguien… había escrito algo."
  wStart: 20.6, wEnd: 24.4,
  cta: 25.3,
  whisper: 30.4,    // "(déjame… salir)"
  end: 34,
};

let cache = null;
function setup(w) {
  if (cache && cache.w === w) return cache;
  const find = (g) => g.children.find((c) => c.isGroup && Math.abs(c.position.z - 2.78) < .02 && Math.abs(c.position.x - .5) < .02);
  const door = find(w.real), mdoor = find(w.mirror);
  // pasillo iluminado por el sol tras la puerta
  const hall = new THREE.Mesh(new THREE.PlaneGeometry(.85, 2.05), new THREE.MeshBasicMaterial({ color: 0xffe6bf }));
  hall.position.set(.5, 1.025, 2.772); hall.rotation.y = Math.PI; w.real.add(hall);
  const hallL = new THREE.SpotLight(0xffeccc, 0, 6, .7, .9, 1.2); hallL.position.set(.5, 1.9, 2.7); hallL.target.position.set(.1, 1.0, 1.0); w.real.add(hallL, hallL.target);
  cache = { w, door, mdoor, hall, hallL };
  return cache;
}
function openDoor(d, a) {   // bisagra en el canto derecho (x = .925)
  if (!d) return;
  d.rotation.y = Math.PI + a; d.position.set(.925 - .425 * Math.cos(a), 0, 2.78 + .425 * Math.sin(a));
}
function step(T, ph, amp = .32) {
  const [l, r] = T.userData.legs, sw = Math.sin(Math.PI * 2 * ph);
  l.rotation.x = -amp * sw; r.rotation.x = amp * sw;
  l.userData.knee.rotation.x = .45 * Math.max(0, sw); r.userData.knee.rotation.x = .45 * Math.max(0, -sw);
}
// brazo derecho hacia el cristal; wipe = vaivén circular de la palma
function reach(T, k, wipe = 0, ph = 0, i = 1) {
  const a = T.userData.arms[i], sg = i ? 1 : -1;
  a.g.rotation.set(-lerp(0, i ? 1.38 : 1.8, k) + wipe * .12 * Math.sin(ph), 0, sg * (lerp(.1, -.12, k) + wipe * .22 * Math.cos(ph)));
  a.el.rotation.set(-lerp(.15, .22, k), 0, 0);
  a.hand.rotation.set(lerp(0, -1.3, k), 0, 0);
}

export function updateReel4(w, t) {
  const { D, Rf, setCam, lights, setGlass, faceD } = w;
  const S = setup(w);
  w.sheet.visible = false; w.Dp.visible = false; w.Rd.visible = false; w.phone.visible = false; w.faceFill.intensity = 0;
  for (const T of [D, Rf]) { w.resetPoseD(T); T.position.set(0, 0, .75); T.rotation.set(0, Math.PI, 0); T.visible = true; T.userData.brush.visible = false; }
  w.root.visible = true;
  lights({ on: 0, morning: 1 });

  // ---- puerta y luz del pasillo ----
  const da = -1.45 * eio(p(t, TL4.door, TL4.door + 1.4));
  openDoor(S.door, t < TL4.door ? 0 : da); openDoor(S.mdoor, t < TL4.door ? 0 : da);
  S.hallL.intensity = 7 * eo(p(t, TL4.door, TL4.door + 1));
  S.hall.visible = t >= TL4.door;

  // ---- Dani: entra despacio, se acerca, limpia el cristal ----
  // cruza el umbral en un paso rápido (5.6–6.1) y luego avanza despacio hacia el espejo
  const t0 = 5.6, t1 = 6.1;
  const wk = eio(p(t, t1, TL4.mirror + 2.6));
  const zIn = t < t1 ? lerp(3.05, 2.45, p(t, t0, t1)) : lerp(2.45, .78, wk);
  D.position.set(lerp(.5, 0, wk), 0, zIn - .2 * eio(p(t, TL4.wipe - .6, TL4.wipe)) * (1 - eio(p(t, TL4.still + .2, TL4.still + 1))));
  if (t < t0) D.visible = false;   // sigue en el pasillo hasta que la puerta está abierta
  D.rotation.y = Math.PI + lerp(.25, 0, wk);
  if (t > t0 && t < TL4.mirror + 2.6) step(D, (t - t0) * .85);
  const rk = eio(p(t, TL4.wipe - .4, TL4.wipe + .2)) * (1 - eio(p(t, TL4.still - .1, TL4.still + .6)));
  const wipe = t > TL4.wipe && t < TL4.still ? 1 : 0;
  reach(D, rk, wipe, (t - TL4.wipe) * 9, 0);
  const fear = Math.max(.35, eo(p(t, TL4.hands, TL4.hands + 1)) * .7, eo(p(t, TL4.still, TL4.still + .6)));
  faceD(D, { fear, wide: eo(p(t, TL4.still, TL4.still + .8)) * .6, blink: t < TL4.mirror ? .2 : 0 });
  D.userData.head.rotation.x = t < TL4.mirror ? .12 : 0;

  // ---- el reflejo: en el día imita (oculto tras el vaho); al escribir, se adelanta ----
  Rf.position.copy(D.position); Rf.rotation.copy(D.rotation);
  if (t < TL4.write) { reach(Rf, rk, wipe, (t - TL4.wipe) * 9, 0); if (t > TL4.walk && t < TL4.mirror + 2.6) step(Rf, (t - TL4.walk) * .85); }
  else { Rf.position.set(0, 0, .32); Rf.rotation.set(0, Math.PI, 0); }
  faceD(Rf, { wide: t > TL4.write ? 1 : .2, blink: 0 });
  Rf.visible = t >= TL4.hookEnd;

  // ---- cristal ----
  const fog = 1;
  const writing = Math.round(eio(p(t, TL4.wStart, TL4.wEnd)) * 40) / 40;
  setGlass({ fog, hands: true, writing, breath: 0 });

  // ---- cámara ----
  if (t < TL4.hookEnd) {
    D.visible = false; Rf.visible = false;
    const k = eio(p(t, 0, TL4.hookEnd));
    setCam(V(.03, 1.6, lerp(1.35, 1.05, k)), V(0, 1.6, 0), 40);
  } else if (t < TL4.mirror) {
    // desde el espejo hacia la puerta: se abre, entra el sol, entra Dani
    const k = eio(p(t, TL4.hookEnd, TL4.mirror));
    setCam(vlerp(V(-.62, 1.5, .55), V(-.58, 1.5, .7), k), V(.42, 1.15, 2.7), 56);
  } else if (t < TL4.hands) {
    const k = eio(p(t, TL4.mirror, TL4.hands));
    setCam(vlerp(V(-.6, 1.82, 2.55), V(-.5, 1.76, 2.1), k), V(.04, 1.5, .1), 46);
  } else if (t < TL4.wipe) {
    // las dos manos marcadas, sobre el hombro de Dani
    const k = eio(p(t, TL4.hands, TL4.wipe));
    setCam(vlerp(V(-.62, 1.74, 1.8), V(-.55, 1.7, 1.55), k), V(.05, 1.6, 0), 40);
  } else if (t < TL4.write) {
    const k = eio(p(t, TL4.wipe, TL4.write));
    setCam(vlerp(V(.7, 1.76, 1.95), V(.64, 1.73, 1.75), k), V(-.08, 1.5, .2), 44);
  } else if (t < TL4.cta) {
    D.visible = false;
    const k = eio(p(t, TL4.write, TL4.cta));
    setCam(V(0, 1.62, lerp(1.75, 1.5, k)), V(0, 1.66, 0), 40);
  } else {
    D.visible = false;
    const k = eio(p(t, TL4.cta, TL4.end));
    setCam(V(0, 1.62, lerp(1.5, 1.3, k)), V(0, 1.64, 0), 40);
  }
}

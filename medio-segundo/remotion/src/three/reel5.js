// Animación del reel 5 ("Sin darle la espalda", final). La línea de tiempo (TL5) sigue las pausas reales de la voz.
import { THREE, V, lerp, p, eo, eio, hash, vlerp } from './lib.js';

let cache = null;
function setup(w) {
  if (cache && cache.w === w) return cache;
  const selfieL = new THREE.PointLight(0xbcd0ff, 0, 1.8, 1.6); selfieL.position.set(.3, 1.2, 1.0); w.bed.add(selfieL);
  const doorL = new THREE.SpotLight(0x9fb4ff, 0, 4, .55, .7, 1.2); doorL.position.set(-.6, 2.2, -.6); doorL.target.position.set(-1.05, 1.45, -1.7); w.bed.add(doorL, doorL.target);
  cache = { w, selfieL, doorL }; return cache;
}

export const TL5 = {
  hookEnd: 3.6,     // gancho: pantalla negra del móvil y una cara que sonríe
  lift: 4.2,        // "Tapé todos los espejos…": sube la sábana
  smile: 7.0,       // por encima del borde, el reflejo sonríe
  close: 7.8,       // primer plano de la sonrisa sobre la sábana
  bed: 9.8,         // dormitorio, de noche
  screen: 12.1,     // "…uno.": la pantalla negra del móvil, el reflejo sonríe
  cam: 16.0,        // la cámara frontal se abre sola
  appear: 19.0,     // "…un espejo.": él aparece en la puerta
  black: 23.2,      // corte a negro
  whisper: 24.4,    // "(medio… segundo)"
  fourth: 27.6,     // la pantalla del espectador: una cara que sonríe
  fin: 34.0,
  end: 36,
};

// brazos arriba sujetando el borde superior de la sábana (altura de manos = top)
function holdEdge(T, top, k) {
  const c = Math.max(-.99, Math.min(.99, (1.27 - top) / .88));
  const th = Math.acos(c) * k;
  T.userData.arms.forEach((a, i) => {
    const s = i ? 1 : -1;
    a.g.rotation.set(-th, 0, s * lerp(.1, -.18, k));
    a.el.rotation.set(-lerp(.15, .25, k), 0, 0);
  });
}
function sit(w, T, x, z) {
  w.resetPoseD(T); T.position.set(x, -.27, z); T.rotation.set(0, 0, 0); T.visible = true; T.userData.brush.visible = false;
  T.userData.legs.forEach(l => { l.rotation.x = -1.5; l.rotation.z = l.position.x > 0 ? -.08 : .08; l.userData.knee.rotation.x = 1.45; });
}
function holdPhone(T, up = 0) {
  T.userData.arms.forEach((a, i) => {
    const s = i ? 1 : -1;
    a.g.rotation.set(lerp(-.62, -1.15, up), 0, -s * lerp(.12, .1, up));
    a.el.rotation.set(lerp(-1.25, -.25, up), 0, s * lerp(.45, 0, up));
  });
}
const phoneCam = (w, fov = 34) => { w.camera.position.copy(w.pcam.position); w.camera.quaternion.copy(w.pcam.quaternion); w.camera.fov = fov; w.camera.updateProjectionMatrix(); };

export function updateReel5(w, t, gl, scene) {
  const { D, Rf, setCam, lights, setGlass, faceD } = w;
  w.Dp.visible = false; w.Rd.visible = false; w.phone.visible = false; w.faceFill.intensity = 0;
  if (w.screenM.map !== w.rt.texture) { w.screenM.map = w.rt.texture; w.screenM.needsUpdate = true; }
  w.screenM.color.set(0x050506); w.screenL.intensity = 0;
  for (const T of [D, Rf]) { w.resetPoseD(T); T.position.set(0, 0, .8); T.rotation.set(0, Math.PI, 0); T.visible = true; T.userData.brush.visible = false; }
  w.root.visible = true; setGlass({ fog: 0, hands: false, writing: 0, breath: 0 });
  w.resetPoseD(w.Rp); w.Rp.userData.brush.visible = false;
  // la cara de la pantalla negra: sonríe despacio, ojos demasiado abiertos
  const rpS = t < TL5.hookEnd ? eo(p(t, .3, 2.2)) : (t > TL5.fourth ? eo(p(t, TL5.fourth + 1.5, TL5.fourth + 4)) : 1);
  faceD(w.Rp, { smile: rpS, wide: .35 + .3 * rpS, blink: 0 });

  // ---- A: gancho / F: cuarta pared (la pantalla negra) ----
  if (t < TL5.hookEnd || t >= TL5.fourth) {
    w.sheet.visible = false; D.visible = false; Rf.visible = false;
    const k = t < TL5.hookEnd ? eio(p(t, 0, TL5.hookEnd)) : eio(p(t, TL5.fourth, TL5.end));
    phoneCam(w, lerp(36, 31, k));
    return;
  }
  // ---- B: el baño, la sábana ----
  if (t < TL5.bed) {
    lights({ on: 1, flick: t > TL5.smile && t < TL5.smile + .4 ? (hash(Math.floor(t * 30)) > .5 ? .4 : 1) : 1, morning: 0 });
    const lk = eio(p(t, TL5.lift - .2, TL5.lift + 1.6));
    const fin = eio(p(t, 9.0, 9.55));                       // termina de tapar: el borde sube por encima de su cara
    const y = lerp(.3, .93, lk) + .67 * fin;
    D.position.z = .6; Rf.position.z = .6;
    holdEdge(D, y + .5, Math.max(lk, .001)); holdEdge(Rf, y + .5, Math.max(lk, .001));
    w.sheet.visible = true; w.sheet.position.set(0, y, .05); w.sheet.rotation.set(0, 0, .03 * lk);
    faceD(D, { fear: .55, blink: 0 });
    const sm = eo(p(t, TL5.smile, TL5.smile + 1.6));
    faceD(Rf, { smile: sm, wide: .3 + .5 * sm, blink: 0 });
    Rf.userData.head.rotation.z = .07 * sm;
    if (t < TL5.close) {
      const k = eio(p(t, TL5.hookEnd, TL5.close));
      setCam(vlerp(V(-.7, 1.95, 2.6), V(-.58, 1.88, 2.3), k), V(.06, 1.45, .1), 46);
    } else {
      D.visible = false;
      const k = eio(p(t, TL5.close, TL5.bed));
      setCam(V(.0, 1.68, lerp(1.25, 1.0, k)), V(0, 1.66, -.5), lerp(32, 27, k));
    }
    return;
  }
  // ---- C/D: el dormitorio ----
  w.sheet.visible = false; D.visible = false; Rf.visible = false;
  lights({ on: 0, flick: 0 });
  const C = setup(w); C.selfieL.intensity = 0; C.doorL.intensity = 0;
  const Dp = w.Dp; sit(w, Dp, .3, .5);
  const selfie = t >= TL5.cam;
  holdPhone(Dp, selfie ? eio(p(t, TL5.cam, TL5.cam + .5)) : 0);
  faceD(Dp, { lookY: selfie ? 0 : -.85, fear: selfie ? 1 : .35, wide: selfie ? .3 + .4 * eo(p(t, TL5.appear, TL5.appear + .6)) : 0, blink: 0, mouth: t > TL5.appear ? .3 : 0 });
  Dp.userData.head.rotation.x = selfie ? lerp(.45, 0, eio(p(t, TL5.cam, TL5.cam + .5))) : .45;
  w.phone.position.set(.3, 1.03, .86); w.phone.rotation.set(.35, Math.PI, 0); w.phone.visible = true;
  if (t < TL5.screen) {
    // plano general: sentado en la cama, la luna por la ventana, el móvil apagado
    const k = eio(p(t, TL5.bed, TL5.screen));
    setCam(vlerp(V(20.8, 1.42, 2.4), V(20.68, 1.38, 2.15), k), V(20.3, 1.0, .5), 46);
  } else if (!selfie) {
    // sobre el hombro: en la pantalla negra, su reflejo sonríe; él no
    w.renderPhone(gl, scene); w.screenM.color.set(0x8a94a6); w.screenL.intensity = .9;
    const k = eio(p(t, TL5.screen, TL5.cam));
    setCam(vlerp(V(20.82, 1.45, .5), V(20.6, 1.34, .64), k), V(20.29, 1.02, .88), lerp(40, 24, k));
  } else {
    // la cámara frontal se abre sola: Dani aterrado y, detrás, en la puerta, ÉL
    w.phone.visible = false; C.selfieL.intensity = 2.4;
    if (t >= TL5.appear) {
      const Rd = w.Rd; Rd.visible = true; w.resetPoseD(Rd); Rd.userData.brush.visible = false;
      Rd.position.set(-1.05, 0, -1.7); Rd.rotation.set(0, .25, 0);
      faceD(Rd, { wide: 1, smile: 1, blink: 0 }); Rd.userData.head.rotation.z = .08;
      C.doorL.intensity = 9 * eo(p(t, TL5.appear, TL5.appear + .25));
    }
    const z = eio(p(t, TL5.appear + .6, TL5.black));
    const shake = t > TL5.appear && t < TL5.appear + .3 ? Math.sin(t * 80) * .01 : 0;
    setCam(V(lerp(20.3, 20.22, z) + shake, 1.18, 1.05), vlerp(V(20.12, 1.32, -.3), V(19.25, 1.5, -1.7), z * .75), lerp(70, 42, z));
  }
}

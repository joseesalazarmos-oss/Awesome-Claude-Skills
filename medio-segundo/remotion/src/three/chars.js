// Personaje de "Medio segundo": Dani (30 años, camiseta gris, chándal, pelo oscuro, barba de tres días).
// Misma estructura de rig que Tomás (lib.js) para reutilizar poses; añade sonrisa y "ojos demasiado abiertos".
import { THREE, RoundedBoxGeometry, M, mesh, headGeo, makeHand, lerp, hash } from './lib.js';

const PI = Math.PI;

export function makeDani() {
  const root = new THREE.Group();
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xe0a585, roughness: .5, sheen: .5, sheenColor: new THREE.Color(0xffc8a8), sheenRoughness: .6 });
  const lidM = skin.clone(); lidM.side = THREE.DoubleSide;
  const tee = M(0x8a8d93, .9), teeDark = M(0x74777d, .9), pants = M(0x2b2e36, .85), hairM = M(0x1d1712, .75);
  const stubble = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 1, transparent: true, opacity: .32 });
  const sockM = M(0xd8d8dc, .9);
  const HIP = .82, legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .095, HIP, 0); root.add(hip);
    mesh(new THREE.CapsuleGeometry(.085, .26, 8, 16), pants, [0, -.19, 0], null, hip);
    const knee = new THREE.Group(); knee.position.set(0, -.39, 0); hip.add(knee);
    mesh(new THREE.CapsuleGeometry(.07, .27, 8, 16), pants, [0, -.17, 0], null, knee);
    mesh(new RoundedBoxGeometry(.1, .06, .25, 4, .028), sockM, [0, -.385, .045], null, knee);
    hip.userData.knee = knee; legs.push(hip);
  }
  const torso = new THREE.Group(); root.add(torso);
  const prof = [[0, .78], [.18, .79], [.19, .88], [.195, .98], [.2, 1.08], [.21, 1.18], [.215, 1.26], [.19, 1.33], [.08, 1.37], [0, 1.375]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(prof, 56), tee, [0, 0, 0], [1, 1, .78], torso);
  mesh(new THREE.CylinderGeometry(.19, .185, .14, 48), pants, [0, .82, 0], [1, 1, .78], torso);
  mesh(new THREE.TorusGeometry(.075, .012, 8, 28), teeDark, [0, 1.36, .015], [1, .75, 1], torso).rotation.x = PI / 2 - .25;
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .225, 1.27, 0); torso.add(sh);
    mesh(new THREE.SphereGeometry(.07, 20, 14), tee, [0, 0, 0], null, sh);
    mesh(new THREE.CylinderGeometry(.068, .062, .14, 20), tee, [0, -.08, 0], null, sh);
    mesh(new THREE.CapsuleGeometry(.05, .14, 8, 16), skin, [0, -.18, 0], null, sh);
    const el = new THREE.Group(); el.position.set(0, -.28, 0); sh.add(el);
    mesh(new THREE.CapsuleGeometry(.043, .215, 8, 16), skin, [0, -.128, 0], null, el);
    const wrist = new THREE.Group(); wrist.position.set(0, -.25, 0); el.add(wrist);
    const hand = makeHand(skin, s); hand.position.y = -.015; hand.rotation.y = s * PI / 2; wrist.add(hand);
    sh.rotation.z = s * .1; el.rotation.x = -.15;
    arms.push({ g: sh, el, hand: wrist });
  }
  mesh(new THREE.CylinderGeometry(.055, .062, .11, 24), skin, [0, 1.385, -.005], null, torso);
  const head = new THREE.Group(); head.position.set(0, 1.42, 0); torso.add(head);
  const fc = new THREE.Group(); fc.position.set(0, .15, 0); head.add(fc);
  const HR = .15;
  mesh(headGeo(false), skin, [0, 0, 0], [HR * .96, HR, HR], fc);
  // barba de tres días: cáscara oscura translúcida en la mandíbula
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.SphereGeometry(1, 24, 16), skin, [s * .118, -.005, -.01], [.013, .034, .025], fc); ear.rotation.y = s * .3;
  }
  // pelo despeinado
  mesh(new THREE.SphereGeometry(HR * 1.06, 48, 24, 0, PI * 2, 0, PI * .5), hairM, [0, .05, -.012], [.86, .8, 1.0], fc);
  mesh(new THREE.SphereGeometry(HR * 1.05, 48, 24, PI * .85, PI * 1.3, PI * .18, PI * .5), hairM, [0, .012, -.004], [.87, 1, .97], fc);
  const fringe = mesh(new THREE.SphereGeometry(1, 32, 16, 0, PI * 2, 0, PI * .5), hairM, [0, .1, .06], [.1, .035, .065], fc); fringe.rotation.x = .7;
  for (const sx of [-1, 1]) { const sd = mesh(new THREE.SphereGeometry(1, 24, 12), hairM, [sx * .102, .065, .0], [.028, .05, .065], fc); sd.rotation.z = sx * .3; }
  // nariz
  const br = mesh(new THREE.CapsuleGeometry(.01, .03, 6, 10), skin, [0, .002, .13], null, fc); br.rotation.x = .38;
  mesh(new THREE.SphereGeometry(.017, 24, 16), M(0xd99475, .48), [0, -.026, .143], [1, .9, 1], fc);
  for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(.0095, 12, 10), skin, [s * .014, -.031, .134], null, fc); mesh(new THREE.SphereGeometry(.004, 8, 6), M(0x3a1810, .8), [s * .007, -.04, .138], null, fc, false); }
  // boca: interior, labio recto y arco de sonrisa
  const mouth = mesh(new THREE.SphereGeometry(1, 20, 12), M(0x2a0c0c, .7), [0, -.072, .125], [.02, .003, .01], fc, false);
  const lip = mesh(new THREE.CapsuleGeometry(.0055, .028, 4, 10), M(0xb06a5c, .45), [0, -.078, .128], null, fc); lip.rotation.z = PI / 2;
  const smileArc = mesh(new THREE.TorusGeometry(.036, .0075, 8, 24, 1.4), M(0x7a2a26, .45), [0, -.08 + .036, .139], null, fc, false); smileArc.rotation.z = -PI / 2 - .65; smileArc.visible = false;
  // ojos
  const eyes = [];
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf4f1ec, roughness: .1, clearcoat: 1, clearcoatRoughness: .05 });
  const iris = new THREE.MeshPhysicalMaterial({ color: 0x5a3e2a, roughness: .2, clearcoat: 1 });
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * .042, .016, .111); e.scale.setScalar(1.18); fc.add(e);
    mesh(new THREE.SphereGeometry(.021, 32, 24), white, [0, 0, 0], [1, 1, .92], e, false);
    const look = new THREE.Group(); e.add(look);
    mesh(new THREE.SphereGeometry(.0115, 24, 16), iris, [0, 0, .0172], [1, 1, .45], look, false);
    const pupil = mesh(new THREE.SphereGeometry(.0055, 16, 12), M(0x050505, .2), [0, 0, .0196], [1, 1, .4], look, false);
    mesh(new THREE.SphereGeometry(.0024, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), [-.004, .005, .0212], null, look, false);
    const lid = mesh(new THREE.SphereGeometry(.0228, 32, 16, 0, PI * 2, 0, PI / 2), lidM, [0, 0, 0], [1, 1, .94], e, false);
    const low = mesh(new THREE.SphereGeometry(.0224, 32, 16, 0, PI * 2, 0, PI / 2), lidM, [0, 0, 0], [1, 1, .94], e, false); low.rotation.x = PI + .5;
    mesh(new THREE.SphereGeometry(1, 16, 10), M(0xc98b72, .6), [0, -.027, .004], [.022, .007, .01], e); // ojeras
    const brow = mesh(new THREE.CapsuleGeometry(.0068, .03, 4, 8), hairM, [0, .033, .026], null, e); brow.rotation.z = PI / 2;
    eyes.push({ e, look, lid, low, brow, pupil, s, by: .033 });
  }
  // cepillo de dientes (mano derecha)
  const brush = new THREE.Group(); arms[1].hand.add(brush); brush.position.set(.0, -.07, .03); brush.rotation.x = -.2;
  mesh(new THREE.CylinderGeometry(.008, .009, .17, 12), M(0x2f8fcf, .35), [0, -.02, 0], null, brush);
  mesh(new RoundedBoxGeometry(.012, .028, .016, 2, .004), M(0xf2f2f2, .8), [0, -.11, .01], null, brush);
  root.userData = { legs, torso, arms, head, fc, eyes, mouth, lip, smileArc, brush };
  return root;
}

// Expresión: fear (cejas/ojos), blink, look, mouth (abrir), smile (0..1), wide (ojos demasiado abiertos 0..1)
export function faceD(T, o) {
  const u = T.userData, fear = o.fear || 0, blink = o.blink || 0, wide = o.wide || 0, smile = o.smile || 0;
  for (const e of u.eyes) {
    e.look.rotation.y = (o.lookX || 0) * .5; e.look.rotation.x = -(o.lookY || 0) * .35;
    e.lid.rotation.x = lerp(lerp(lerp(-.55, -.95, fear), -1.2, wide), 1.62, blink);
    e.low.rotation.x = PI + lerp(.75, 1.05, wide) - smile * .25;
    e.e.scale.setScalar(1.18 + wide * .14);
    e.pupil.scale.set(1 - wide * .45, 1 - wide * .45, .4);
    e.brow.position.y = e.by + fear * .012 + wide * .006; e.brow.rotation.z = PI / 2 + e.s * (-.08 - fear * .35 + smile * .1);
  }
  const m = o.mouth || 0;
  u.mouth.scale.y = .003 + m * .016; u.lip.position.y = -.078 - m * .012;
  u.smileArc.visible = smile > .05; u.lip.visible = smile < .35;
  u.smileArc.scale.set(1, .25 + smile * 1.1, 1);
}

export function resetPoseD(T) {
  const u = T.userData;
  u.arms.forEach(a => a.hand.rotation.set(0, 0, 0));
  u.legs.forEach(l => { l.rotation.set(0, 0, 0); l.userData.knee.rotation.set(0, 0, 0); });
  u.torso.position.set(0, 0, 0); u.torso.rotation.set(0, 0, 0);
  u.arms.forEach((a, i) => { const s = i ? 1 : -1; a.g.rotation.set(0, 0, s * .1); a.el.rotation.set(-.15, 0, 0); });
  u.head.rotation.set(0, 0, 0); u.brush.visible = true;
}

// Pose de cepillarse los dientes: k = 0 (brazo abajo) .. 1 (cepillo en la boca); scrub = vaivén
// Resuelve (una vez por personaje) la pose de cepillado: la cabeza del cepillo dentro de la boca
// y el mango saliendo hacia el lado de la mano. Búsqueda por coordenadas sobre hombro, codo y muñeca.
function solveBrush(T) {
  const u = T.userData, a = u.arms[1];
  const save = { p: T.position.clone(), r: T.rotation.clone(), s: T.scale.clone(), par: T.parent, hx: u.head.rotation.x };
  T.position.set(0, 0, 0); T.rotation.set(0, 0, 0); T.scale.set(1, 1, 1); u.head.rotation.set(.12, 0, 0);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const tipL = V3(0, -.11, .006), endL = V3(0, .05, 0);
  const want = V3(.7, -.35, .6).normalize();
  const P = [-1.0, -.55, -2.35, -.35, 0, 0, 0];       // g.x, g.z, el.x, el.z, wrist x,y,z
  const apply = (q) => { a.g.rotation.set(q[0], 0, q[1]); a.el.rotation.set(q[2], 0, q[3]); a.hand.rotation.set(q[4], q[5], q[6]); };
  const cost = (q) => {
    apply(q); T.updateMatrixWorld(true);
    const target = u.fc.localToWorld(V3(0, -.076, .118));
    const tip = u.brush.localToWorld(tipL.clone()), end = u.brush.localToWorld(endL.clone());
    const dir = end.clone().sub(tip).normalize();
    const elb = a.el.getWorldPosition(V3(0, 0, 0));
    const elbCost = (elb.x - .26) ** 2 * 6 + Math.max(0, elb.y - 1.1) ** 2 * 10 + (elb.z - .12) ** 2 * 3;
    return tip.distanceToSquared(target) * 400 + (1 - dir.dot(want)) * .5 + elbCost;
  };
  let best = cost(P), step = .3;
  for (let it = 0; it < 60 && step > .002; it++) {
    let improved = false;
    for (let i = 0; i < P.length; i++) for (const d of [step, -step]) {
      const q = P.slice(); q[i] += d; const c = cost(q);
      if (c < best) { best = c; P[i] = q[i]; improved = true; }
    }
    if (!improved) step *= .5;
  }
  T.position.copy(save.p); T.rotation.copy(save.r); T.scale.copy(save.s); u.head.rotation.x = save.hx;
  u.brushSol = P; u.brushErr = best;
  return P;
}
export function brushPose(T, k, scrub = 0) {
  const u = T.userData, a = u.arms[1];
  const P = u.brushSol || solveBrush(T);
  const R = [-.25, .1, -.3, 0, 0, 0, 0];               // brazo en reposo
  const q = R.map((r, i) => lerp(r, P[i], k));
  // vaivén de cepillado desde la muñeca (el cepillo no sale de la boca)
  q[5] += Math.sin(scrub) * .12 * k; q[6] += Math.sin(scrub * .5) * .05 * k;
  a.g.rotation.set(q[0], 0, q[1]); a.el.rotation.set(q[2], 0, q[3]); a.hand.rotation.set(q[4], q[5], q[6]);
}

// Librería compartida de "Turno de Noche": utilidades, personajes y atrezo en Three.js.
// Extraída del episodio 1 (ep1-3d.html) para reutilizarla en Remotion.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const p = (t, a, b) => clamp((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const pulse = (t, a, b, f = .3) => p(t, a, a + f) * (1 - p(t, b - f, b));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const vlerp = (a, b, t) => a.clone().lerp(b, t);
const SANS = '"DejaVu Sans", sans-serif', SERIF = '"DejaVu Serif", serif', MONO = '"DejaVu Sans Mono", monospace';

// ---------------- helpers ----------------
const M = (c, r = .6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
function mesh(g, m, pos = [0, 0, 0], s = null, parent = null, shadow = true) {
  const x = new THREE.Mesh(g, m); x.position.set(...pos); if (s) x.scale.set(...s);
  x.castShadow = shadow; x.receiveShadow = true; if (parent) parent.add(x); return x;
}
function ctex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  t.userData.ctx = x; t.userData.canvas = c; return t;
}
const grains = [];
for (let g = 0; g < 8; g++) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d'), im = x.createImageData(320, 180);
  for (let i = 0; i < im.data.length; i += 4) { const v = hash(i + g * 99991) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0); grains.push(c);
}

// ---------------- characters (human, stylized) ----------------
function sculpt(geo, fn) { const a = geo.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); fn(v); a.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; }
const gs = (v, x, y, z, r) => Math.exp(-((v.x - x) ** 2 + (v.y - y) ** 2 + (v.z - z) ** 2) / (r * r));
function headGeo(fem) {
  return sculpt(new THREE.SphereGeometry(1, 96, 72), v => {
    let s = 1;
    s -= .055 * (gs(v, .36, .1, .9, .2) + gs(v, -.36, .1, .9, .2));                       // eye sockets
    s += (fem ? .02 : .05) * (gs(v, .33, .32, .86, .2) + gs(v, -.33, .32, .86, .2));     // brow ridge
    s += (fem ? .04 : .08) * (gs(v, .52, -.25, .74, .3) + gs(v, -.52, -.25, .74, .3));   // cheeks
    if (!fem) s += .07 * (gs(v, .6, -.55, .45, .35) + gs(v, -.6, -.55, .45, .35));       // jowls
    s += .07 * gs(v, 0, -.85, .5, .3);                                                   // chin
    s -= .05 * (gs(v, .92, .3, 0, .35) + gs(v, -.92, .3, 0, .35));                       // temples
    v.multiplyScalar(s);
    v.x *= fem ? .76 : .82; v.z *= .93;
    if (v.y < 0) v.x *= 1 + (fem ? -.14 : .08) * (-v.y);
    if (v.y < -.3 && v.z > 0) v.z *= 1 - (fem ? .1 : .04) * (-v.y - .3);
  });
}
function makeHand(mat, s, L = 1) {
  const h = new THREE.Group();
  mesh(new RoundedBoxGeometry(.075, .085, .03, 3, .013), mat, [0, -.045, 0], null, h);
  for (let i = 0; i < 4; i++) { const f = mesh(new THREE.CapsuleGeometry(.0092, .036 * L * (i === 0 || i === 3 ? .82 : 1), 4, 8), mat, [-.027 + i * .018, -.1 - .012 * (L - 1), .004], null, h); f.rotation.x = .22; }
  const th = mesh(new THREE.CapsuleGeometry(.0105, .03 * L, 4, 8), mat, [s * .04, -.05, .014], null, h); th.rotation.z = s * .7; th.rotation.x = .4;
  return h;
}
function makeTomas() {
  const root = new THREE.Group();
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xe3a17f, roughness: .5, sheen: .5, sheenColor: new THREE.Color(0xffc2a0), sheenRoughness: .6 });
  const lidM = skin.clone(); lidM.side = THREE.DoubleSide;
  const shirt = M(0x86a6d6, .82), pocket = M(0x7a9acb, .85), pants = M(0x1c2846, .75), navy = M(0x16223f, .6), capM = M(0x1b2a50, .5);
  const grey = M(0xc4c4ca, .92), gold = M(0xe0b44c, .28, .85), gloss = new THREE.MeshPhysicalMaterial({ color: 0x111114, roughness: .3, clearcoat: .8 });
  const HIP = .8, legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .095, HIP, 0); root.add(hip);
    mesh(new THREE.CapsuleGeometry(.08, .26, 8, 16), pants, [0, -.19, 0], null, hip);
    const knee = new THREE.Group(); knee.position.set(0, -.39, 0); hip.add(knee);
    mesh(new THREE.CapsuleGeometry(.064, .26, 8, 16), pants, [0, -.17, 0], null, knee);
    mesh(new RoundedBoxGeometry(.11, .075, .27, 4, .03), gloss, [0, -.37, .05], null, knee);
    hip.userData.knee = knee; legs.push(hip);
  }
  const torso = new THREE.Group(); root.add(torso);
  const prof = [[0, .76], [.17, .77], [.195, .86], [.222, .97], [.228, 1.04], [.215, 1.13], [.207, 1.2], [.2, 1.26], [.16, 1.31], [.07, 1.345], [0, 1.35]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(prof, 56), shirt, [0, 0, 0], [1, 1, .8], torso);
  mesh(new THREE.CylinderGeometry(.2, .19, .16, 48), pants, [0, .8, 0], [1, 1, .8], torso);
  mesh(new THREE.CylinderGeometry(.205, .205, .04, 48), gloss, [0, .875, 0], [1, 1, .8], torso);
  mesh(new RoundedBoxGeometry(.06, .045, .02, 2, .008), gold, [0, .875, .165], null, torso);
  const tie = mesh(new RoundedBoxGeometry(.045, .26, .012, 2, .005), navy, [0, 1.17, .172], null, torso); tie.rotation.x = -.14;
  mesh(new RoundedBoxGeometry(.03, .03, .02, 2, .006), navy, [0, 1.31, .118], null, torso);
  for (const s of [-1, 1]) {
    const c = mesh(new RoundedBoxGeometry(.065, .035, .012, 2, .005), shirt, [s * .035, 1.315, .115], null, torso); c.rotation.set(-.3, 0, s * .55);
    mesh(new RoundedBoxGeometry(.075, .08, .01, 2, .004), pocket, [s * .095, 1.19, .162], null, torso);
    mesh(new RoundedBoxGeometry(.078, .022, .014, 2, .004), pocket, [s * .095, 1.228, .165], null, torso);
    const ep = mesh(new RoundedBoxGeometry(.1, .016, .055, 2, .006), navy, [s * .16, 1.305, 0], null, torso); ep.rotation.z = -s * .38;
  }
  const badge = mesh(new THREE.CylinderGeometry(.022, .022, .008, 6), gold, [.095, 1.255, .172], null, torso); badge.rotation.x = Math.PI / 2 - .25;
  mesh(new RoundedBoxGeometry(.06, .015, .005, 1, .002), M(0x222222, .5), [-.095, 1.255, .17], null, torso);
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .225, 1.25, 0); torso.add(sh);
    mesh(new THREE.SphereGeometry(.068, 20, 14), shirt, [0, 0, 0], null, sh);
    mesh(new THREE.CapsuleGeometry(.06, .2, 8, 16), shirt, [0, -.14, 0], null, sh);
    const el = new THREE.Group(); el.position.set(0, -.28, 0); sh.add(el);
    mesh(new THREE.CapsuleGeometry(.05, .18, 8, 16), shirt, [0, -.11, 0], null, el);
    mesh(new THREE.CylinderGeometry(.053, .053, .035, 20), pocket, [0, -.225, 0], null, el);
    const wrist = new THREE.Group(); wrist.position.set(0, -.25, 0); el.add(wrist);
    mesh(new THREE.CylinderGeometry(.033, .036, .05, 16), skin, [0, 0, 0], null, wrist);
    const hand = makeHand(skin, s); hand.position.y = -.015; hand.rotation.y = s * Math.PI / 2; wrist.add(hand);
    sh.rotation.z = s * .12; el.rotation.x = -.15;
    arms.push({ g: sh, el, hand: wrist });
  }
  mesh(new THREE.CylinderGeometry(.058, .066, .11, 24), skin, [0, 1.36, -.005], null, torso);
  const head = new THREE.Group(); head.position.set(0, 1.39, 0); torso.add(head);
  const fc = new THREE.Group(); fc.position.set(0, .15, 0); head.add(fc);
  const HR = .155;
  mesh(headGeo(false), skin, [0, 0, 0], [HR, HR, HR], fc);
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.SphereGeometry(1, 24, 16), skin, [s * .124, -.005, -.01], [.014, .036, .026], fc); ear.rotation.y = s * .3;
    mesh(new THREE.SphereGeometry(1, 16, 12), M(0xc07a5e, .6), [s * .132, -.003, -.006], [.006, .024, .016], fc);
    const sb = mesh(new RoundedBoxGeometry(.014, .045, .03, 2, .006), grey, [s * .121, .012, .03], null, fc); sb.rotation.y = s * .2;
  }
  mesh(new THREE.SphereGeometry(HR * 1.035, 48, 24, Math.PI * .98, Math.PI * 1.04, Math.PI * .22, Math.PI * .42), M(0xb8b8bf, .9, 0, { side: THREE.DoubleSide }), [0, 0, 0], [.85, 1, .95], fc);
  // nose
  const br = mesh(new THREE.CapsuleGeometry(.011, .03, 6, 10), skin, [0, .002, .134], null, fc); br.rotation.x = .38;
  mesh(new THREE.SphereGeometry(.021, 24, 16), M(0xdc9070, .48), [0, -.027, .149], [1.05, .9, 1], fc);
  for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(.011, 12, 10), skin, [s * .016, -.032, .139], null, fc); mesh(new THREE.SphereGeometry(.0045, 8, 6), M(0x3a1810, .8), [s * .008, -.043, .143], null, fc, false); }
  // mustache
  for (const s of [-1, 1]) { const m = mesh(new THREE.SphereGeometry(1, 20, 14), grey, [s * .021, -.055, .139], [.031, .012, .016], fc); m.rotation.z = s * .32; }
  mesh(new THREE.SphereGeometry(1, 20, 14), grey, [0, -.051, .143], [.02, .011, .012], fc);
  // mouth
  const mouth = mesh(new THREE.SphereGeometry(1, 20, 12), M(0x2a0c0c, .7), [0, -.077, .128], [.022, .004, .01], fc, false);
  const lip = mesh(new THREE.CapsuleGeometry(.0062, .03, 4, 10), M(0xb8705f, .45), [0, -.084, .131], null, fc); lip.rotation.z = Math.PI / 2;
  // eyes
  const eyes = [];
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf4f1ec, roughness: .1, clearcoat: 1, clearcoatRoughness: .05 });
  const iris = new THREE.MeshPhysicalMaterial({ color: 0x4d6f8c, roughness: .2, clearcoat: 1 });
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * .044, .016, .113); e.scale.setScalar(1.22); fc.add(e);
    mesh(new THREE.SphereGeometry(.021, 32, 24), white, [0, 0, 0], [1, 1, .92], e, false);
    const look = new THREE.Group(); e.add(look);
    mesh(new THREE.SphereGeometry(.0115, 24, 16), iris, [0, 0, .0172], [1, 1, .45], look, false);
    mesh(new THREE.SphereGeometry(.0055, 16, 12), M(0x050505, .2), [0, 0, .0196], [1, 1, .4], look, false);
    mesh(new THREE.SphereGeometry(.0024, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), [-.004, .005, .0212], null, look, false);
    const lid = mesh(new THREE.SphereGeometry(.0228, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidM, [0, 0, 0], [1, 1, .94], e, false);
    const low = mesh(new THREE.SphereGeometry(.0224, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidM, [0, 0, 0], [1, 1, .94], e, false); low.rotation.x = Math.PI + .5;
    mesh(new THREE.SphereGeometry(1, 16, 10), skin, [0, -.021, .01], [.023, .008, .012], e);
    const brow = mesh(new THREE.CapsuleGeometry(.0072, .03, 4, 8), grey, [0, .034, .026], null, e); brow.rotation.z = Math.PI / 2;
    eyes.push({ look, lid, brow, s, by: .034 });
  }
  // police cap
  const cap = new THREE.Group(); cap.position.set(0, .1, -.008); cap.rotation.x = -.1; fc.add(cap);
  mesh(new THREE.CylinderGeometry(.168, .142, .075, 48), capM, [0, .035, 0], null, cap);
  mesh(new THREE.CylinderGeometry(.17, .168, .014, 48), capM, [0, .078, .006], null, cap);
  mesh(new THREE.CylinderGeometry(.145, .145, .032, 48), gloss, [0, -.002, 0], null, cap);
  const visor = mesh(new THREE.CylinderGeometry(.125, .125, .01, 40, 1, false, -Math.PI / 2, Math.PI), gloss, [0, -.016, .095], [1, 1, .7], cap); visor.rotation.x = .32;
  const cb = mesh(new THREE.CylinderGeometry(.018, .018, .006, 6), gold, [0, .03, .152], null, cap); cb.rotation.x = Math.PI / 2 - .2;
  mesh(new RoundedBoxGeometry(.1, .008, .004, 1, .002), gold, [0, .006, .147], null, cap);
  // flashlight (right hand)
  const fl = new THREE.Group(); arms[1].hand.add(fl); fl.position.set(0, -.05, 0);
  mesh(new THREE.CylinderGeometry(.024, .024, .2, 20), M(0x2a2a30, .35, .7), [0, -.05, 0], null, fl);
  mesh(new THREE.CylinderGeometry(.04, .026, .07, 20), M(0x8a8f99, .25, .9), [0, -.18, 0], null, fl);
  const lens = mesh(new THREE.CircleGeometry(.036, 24), new THREE.MeshBasicMaterial({ color: 0xfff1c8 }), [0, -.216, 0], null, fl, false); lens.rotation.x = Math.PI / 2;
  const tip = new THREE.Object3D(); tip.position.set(0, -.23, 0); fl.add(tip);
  // thermos (left hand)
  const th = new THREE.Group(); arms[0].hand.add(th); th.position.set(0, -.07, .035);
  mesh(new THREE.CylinderGeometry(.034, .034, .17, 24), new THREE.MeshPhysicalMaterial({ color: 0xa82a26, roughness: .3, clearcoat: 1 }), [0, 0, 0], null, th);
  mesh(new THREE.CylinderGeometry(.036, .036, .04, 24), M(0xcfd3da, .25, .9), [0, .1, 0], null, th);
  root.userData = { legs, torso, arms, head, fc, eyes, mouth, lip, fl, tip, th, lens };
  return root;
}
function face(T, o) {
  const u = T.userData, fear = o.fear || 0, blink = o.blink || 0;
  for (const e of u.eyes) {
    e.look.rotation.y = (o.lookX || 0) * .5; e.look.rotation.x = -(o.lookY || 0) * .35;
    e.lid.rotation.x = lerp(lerp(-.3, -.85, fear), 1.62, blink);
    e.brow.position.y = e.by + fear * .012; e.brow.rotation.z = Math.PI / 2 + e.s * (-.08 - fear * .35);
  }
  const m = o.mouth || 0; u.mouth.scale.y = .004 + m * .016; u.lip.position.y = -.084 - m * .013;
}
function makeGhost() {
  const root = new THREE.Group(), mats = [];
  const T = m => { m.transparent = true; mats.push(m); return m; };
  const skinG = T(new THREE.MeshPhysicalMaterial({ color: 0x9ea6b3, roughness: .6, emissive: 0x0c1018, sheen: .3, sheenColor: new THREE.Color(0xdde6ff) }));
  const blouse = T(M(0x858a93, .9, 0, { emissive: 0x090c12 })), skirt = T(M(0x33363e, .85)), hairM = T(M(0x060709, .5)), shoe = T(M(0x101012, .4)), sock = T(M(0x010102, .95));
  for (const s of [-1, 1]) { mesh(new THREE.CapsuleGeometry(.038, .34, 6, 12), skinG, [s * .06, .24, 0], null, root); mesh(new RoundedBoxGeometry(.065, .045, .18, 3, .018), shoe, [s * .06, .022, .04], null, root); }
  const sk = [[0, .38], [.15, .38], [.156, .6], [.162, .85], [.15, 1.0], [.128, 1.08], [0, 1.09]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(sk, 40), skirt, [0, 0, 0], [1, 1, .75], root);
  const bl = [[0, 1.0], [.132, 1.0], [.126, 1.1], [.148, 1.28], [.168, 1.42], [.164, 1.5], [.12, 1.56], [.05, 1.59], [0, 1.595]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(bl, 40), blouse, [0, 0, 0], [1, 1, .7], root);
  for (const s of [-1, 1]) {
    const c = mesh(new RoundedBoxGeometry(.09, .06, .014, 2, .006), blouse, [s * .045, 1.555, .09], null, root); c.rotation.set(-.4, 0, s * .6);
    mesh(new THREE.SphereGeometry(.07, 16, 12), blouse, [s * .175, 1.53, 0], [1, .55, .9], root);
    const sh = new THREE.Group(); sh.position.set(s * .19, 1.52, 0); sh.rotation.z = s * .05; root.add(sh);
    mesh(new THREE.CapsuleGeometry(.042, .28, 6, 12), blouse, [0, -.18, 0], null, sh);
    mesh(new THREE.CapsuleGeometry(.031, .28, 6, 12), skinG, [0, -.5, 0], null, sh);
    const h = makeHand(skinG, s, 1.7); h.position.y = -.66; h.rotation.y = s * Math.PI / 2; h.scale.set(.9, 1.1, .9); sh.add(h);
  }
  mesh(new THREE.CylinderGeometry(.035, .041, .17, 16), skinG, [0, 1.64, 0], null, root);
  const hd = new THREE.Group(); hd.position.set(0, 1.83, 0); hd.rotation.x = .14; root.add(hd);
  const HR = .135;
  mesh(headGeo(true), skinG, [0, 0, 0], [HR, HR * 1.05, HR], hd);
  mesh(new THREE.SphereGeometry(1, 16, 12), skinG, [0, -.024, .122], [.011, .022, .014], hd);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.022, 20, 14), sock, [s * .034, .012, .097], [1, .8, .6], hd);
  mesh(new THREE.CapsuleGeometry(.0028, .026, 4, 6), sock, [0, -.074, .11], null, hd).rotation.z = Math.PI / 2;
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }); mats.push(eyeM);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.0062, 10, 8), eyeM, [s * .034, .012, .108], null, hd, false);
  mesh(new THREE.SphereGeometry(HR * 1.07, 40, 24, 0, Math.PI * 2, 0, Math.PI * .56), hairM, [0, .006, -.006], [.8, 1.08, .95], hd);
  mesh(new RoundedBoxGeometry(.29, .78, .06, 3, .025), hairM, [0, -.33, -.095], null, hd);
  for (const s of [-1, 1]) { const st = mesh(new RoundedBoxGeometry(.05, .5, .035, 2, .015), hairM, [s * .098, -.17, .055], null, hd); st.rotation.z = s * .04; }
  const glow = new THREE.PointLight(0xcfe0ff, 0, 1.5, 2); glow.position.set(0, 1.85, .3); root.add(glow);
  root.userData = { mats, eyeM, glow };
  return root;
}
function ghostAlpha(G, body, eyes) {
  const u = G.userData; u.mats.forEach(m => { if (m !== u.eyeM) { m.opacity = body; m.visible = body > .01; } });
  u.eyeM.opacity = eyes; u.eyeM.visible = eyes > .01; u.glow.intensity = eyes * .25;
}
function makeChair() {
  const g = new THREE.Group(), top = new THREE.Group(); g.add(top);
  const fab = M(0x7a2f2f, .85), blk = M(0x1d1d22, .4, .3);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, l = mesh(new RoundedBoxGeometry(.36, .04, .06, 2, .015), blk, [Math.cos(a) * .18, .07, Math.sin(a) * .18], null, g); l.rotation.y = -a; mesh(new THREE.SphereGeometry(.035, 12, 8), blk, [Math.cos(a) * .34, .035, Math.sin(a) * .34], null, g); }
  mesh(new THREE.CylinderGeometry(.03, .03, .36, 16), M(0x9aa0aa, .25, .9), [0, .26, 0], null, g);
  mesh(new RoundedBoxGeometry(.52, .1, .5, 4, .04), fab, [0, .48, 0], null, top);
  mesh(new RoundedBoxGeometry(.5, .6, .09, 4, .04), fab, [0, .86, -.24], null, top);
  mesh(new THREE.CylinderGeometry(.02, .02, .28, 12), blk, [0, .62, -.24], null, top);
  g.userData.top = top; return g;
}
function makeCopier() {
  const g = new THREE.Group();
  const body = M(0xaeb3bc, .5, .05), dark = M(0x3a3e46, .5);
  mesh(new RoundedBoxGeometry(1.0, .95, .7, 4, .05), body, [0, .475, 0], null, g);
  mesh(new RoundedBoxGeometry(1.04, .08, .74, 3, .03), M(0x6b707a, .4), [0, .99, 0], null, g);
  mesh(new RoundedBoxGeometry(.3, .04, .16, 2, .015), dark, [.3, 1.0, .3], null, g);
  const scr = mesh(new THREE.PlaneGeometry(.14, .07), new THREE.MeshBasicMaterial({ color: 0x1a3a26 }), [.3, 1.024, .3], null, g, false); scr.rotation.x = -Math.PI / 2;
  mesh(new RoundedBoxGeometry(.6, .03, .3, 2, .01), dark, [-.1, .7, .42], null, g);
  for (let i = 0; i < 3; i++) mesh(new RoundedBoxGeometry(.9, .2, .02, 2, .01), M(0xbfc4cc, .5), [0, .14 + i * .2, .352], null, g);
  const scan = mesh(new THREE.BoxGeometry(.04, .012, .6), new THREE.MeshBasicMaterial({ color: 0xa8ffcc }), [0, .955, 0], null, g, false);
  const paper = mesh(new THREE.PlaneGeometry(.42, .3), M(0xf3f1ea, .9), [-.1, .725, .3], null, g); paper.rotation.x = -Math.PI / 2;
  const light = new THREE.PointLight(0x5cff9a, 0, 6, 2); light.position.set(0, 1.6, 1.3); g.add(light);
  g.userData = { scr, scan, paper, light }; return g;
}

function walkPose(Tm, t, moving, armUp = 1.35) {
  const u = Tm.userData, ph = t * 5.2, a = moving ? 1 : 0;
  u.legs.forEach((l, i) => { const q = ph + i * Math.PI; l.rotation.x = -Math.sin(q) * .42 * a; l.userData.knee.rotation.x = (.08 + .55 * Math.max(0, Math.sin(q + 1.2))) * a; });
  u.torso.position.y = -Math.abs(Math.sin(ph)) * .025 * a; u.torso.rotation.z = Math.sin(ph) * .025 * a; u.torso.rotation.y = Math.sin(ph) * .05 * a;
  u.arms[0].g.rotation.x = Math.sin(ph) * .35 * a; u.arms[0].el.rotation.x = -.25 - .15 * a;
  u.arms[1].g.rotation.x = -armUp; u.arms[1].g.rotation.z = .1; u.arms[1].el.rotation.x = -.15;
}

// ---------------- linterna: spot + haz volumétrico ----------------
export function makeFlash(parent) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: .18 }, uColor: { value: new THREE.Color(0xffe4b0) } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(abs(dot(vN,vV)),2.5); float a=uOpacity*f*pow(vUv.y,1.6); gl_FragColor=vec4(uColor*a,a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const g = new THREE.ConeGeometry(1, 1, 48, 1, true); g.translate(0, -.5, 0);
  const beam = new THREE.Mesh(g, mat); beam.frustumCulled = false;
  const spot = new THREE.SpotLight(0xffe6b8, 0, 35, .36, .55, 1.6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0004; spot.shadow.camera.near = .1;
  parent.add(beam, spot, spot.target);
  function aim(T, target, on, power = 130) {
    const tp = new THREE.Vector3(); T.updateMatrixWorld(true); T.userData.tip.getWorldPosition(tp);
    const d = target.clone().sub(tp), dist = d.length(), len = Math.min(dist, 14); d.normalize();
    spot.position.copy(tp); spot.target.position.copy(target); spot.intensity = power * on * clamp((dist / 4.5) ** 2, .06, 1);
    beam.position.copy(tp); beam.quaternion.setFromUnitVectors(V(0, -1, 0), d); beam.scale.set(len * .36, len, len * .36);
    beam.visible = on > .05; mat.uniforms.uOpacity.value = .16 * on;
    T.userData.lens.material.color.setScalar(on > .05 ? 1 : .15);
  }
  function off() { spot.intensity = 0; beam.visible = false; }
  return { spot, beam, aim, off };
}
export function handheld(t, a = 1) { return V(Math.sin(t * 1.3) * .012 + Math.sin(t * 3.1) * .005, Math.sin(t * 1.7 + 1) * .01, 0).multiplyScalar(a); }

export { V, clamp, lerp, p, eo, eio, pulse, hash, vlerp, SANS, SERIF, MONO, M, mesh, ctex, grains, sculpt, headGeo, makeHand, makeTomas, face, makeGhost, ghostAlpha, makeChair, makeCopier, walkPose };

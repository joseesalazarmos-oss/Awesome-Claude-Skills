// Personajes del Bosque Arcoíris: Pipo (osito) y Lila (conejita). Estilo 3D tierno, formas redondas.
import { THREE, lerp, M, mesh } from './lib.js';

const PI = Math.PI;
const soft = (c, r = .75) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, sheen: .6, sheenColor: new THREE.Color(0xffffff), sheenRoughness: .7 });
const gloss = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .12, clearcoat: 1, clearcoatRoughness: .05 });

// ojos grandes y brillantes con párpado (para parpadear) y cejas
function eyes(head, { x, y, z, r, browY, browC }) {
  const out = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * x, y, z); head.add(g);
    const ball = mesh(new THREE.SphereGeometry(r, 32, 24), gloss(0x1b1210), [0, 0, 0], [1, 1.12, .7], g);
    mesh(new THREE.SphereGeometry(r * .36, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }), [r * .32, r * .42, r * .55], null, g, false);
    mesh(new THREE.SphereGeometry(r * .16, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), [-r * .3, -r * .35, r * .6], null, g, false);
    const lid = new THREE.Group(); g.add(lid);
    mesh(new THREE.SphereGeometry(r * 1.08, 24, 12, 0, PI * 2, 0, PI / 2), browC.lid, [0, 0, 0], [1, 1.12, .78], lid, false);
    lid.rotation.x = -1.7;
    const brow = mesh(new THREE.CapsuleGeometry(r * .16, r * .9, 4, 8), browC.brow, [s * x, browY, z + .01], null, head, false);
    brow.rotation.z = PI / 2;
    out.push({ g, ball, lid, brow, s, by: browY });
  }
  return out;
}

function mouthParts(head, y, z, scale = 1) {
  const smile = mesh(new THREE.TorusGeometry(.07 * scale, .013 * scale, 8, 24, PI), M(0x3a1a14, .5), [0, y + .01, z], null, head, false);
  smile.rotation.z = PI;
  const open = mesh(new THREE.SphereGeometry(.06 * scale, 20, 12), M(0x5a1a1a, .6), [0, y - .01, z - .01], [1, .8, .5], head, false);
  const tongue = mesh(new THREE.SphereGeometry(.035 * scale, 12, 8), M(0xff7a8a, .6), [0, y - .035 * scale, z + .005], [1.2, .6, .6], head, false);
  return { smile, open, tongue };
}

function limb(parent, mat, r, len, pos) {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  mesh(new THREE.CapsuleGeometry(r, len, 8, 16), mat, [0, -len / 2 - r * .3, 0], null, g);
  return g;
}

export function makePipo() {
  const root = new THREE.Group();
  const fur = soft(0xa0662e), light = soft(0xe8c08a), dark = soft(0x6e4320);
  const body = new THREE.Group(); root.add(body);
  mesh(new THREE.SphereGeometry(.4, 40, 32), fur, [0, .5, 0], [1, 1.05, .9], body);
  mesh(new THREE.SphereGeometry(.28, 32, 24), light, [0, .46, .2], [1, 1.1, .55], body);
  const head = new THREE.Group(); head.position.set(0, 1.12, 0); body.add(head);
  mesh(new THREE.SphereGeometry(.4, 48, 36), fur, [0, 0, 0], [1.05, .95, .95], head);
  mesh(new THREE.SphereGeometry(.17, 32, 24), light, [0, -.1, .3], [1.15, .85, .8], head);
  mesh(new THREE.SphereGeometry(.06, 20, 14), gloss(0x2a1810), [0, -.03, .45], [1.3, 1, 1], head);
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(.13, 24, 16), fur, [s * .29, .3, -.02], [1, 1, .6], head);
    mesh(new THREE.SphereGeometry(.08, 20, 12), soft(0xe7a1a0), [s * .29, .3, .04], [1, 1, .4], head, false);
    mesh(new THREE.SphereGeometry(.06, 16, 12), new THREE.MeshStandardMaterial({ color: 0xff8f9a, roughness: .9, transparent: true, opacity: .55 }), [s * .24, -.1, .31], [1.3, .8, .3], head, false);
  }
  const E = eyes(head, { x: .13, y: .07, z: .33, r: .07, browY: .2, browC: { lid: fur, brow: dark } });
  const mouth = mouthParts(head, -.19, .36);
  const arms = [];
  for (const s of [-1, 1]) arms.push(limb(body, fur, .095, .2, [s * .34, .72, .02]));
  arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .35; });
  const legs = [];
  for (const s of [-1, 1]) {
    const l = new THREE.Group(); l.position.set(s * .18, .2, .05); body.add(l);
    mesh(new THREE.SphereGeometry(.13, 24, 16), fur, [0, -.06, .03], [1, .85, 1.25], l);
    mesh(new THREE.SphereGeometry(.07, 16, 12), light, [0, -.06, .16], [1, 1, .4], l, false);
    legs.push(l);
  }
  root.userData = { body, head, eyes: E, mouth, arms, legs, kind: 'pipo' };
  return root;
}

export function makeLila() {
  const root = new THREE.Group();
  const fur = soft(0xfbf7f2), pink = soft(0xf6a9bd), dark = soft(0xc9b8b0);
  const body = new THREE.Group(); root.add(body);
  mesh(new THREE.SphereGeometry(.34, 40, 32), fur, [0, .44, 0], [1, 1.08, .9], body);
  mesh(new THREE.SphereGeometry(.12, 20, 16), fur, [0, .36, -.32], null, body);   // colita
  const head = new THREE.Group(); head.position.set(0, 1.0, 0); body.add(head);
  mesh(new THREE.SphereGeometry(.34, 48, 36), fur, [0, 0, 0], [1.05, .95, .95], head);
  mesh(new THREE.SphereGeometry(.13, 28, 20), fur, [0, -.1, .25], [1.25, .8, .8], head);
  mesh(new THREE.SphereGeometry(.042, 16, 12), gloss(0xf07a98), [0, -.05, .37], [1.3, .9, 1], head);
  const ears = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * .12, .26, -.02); head.add(e);
    mesh(new THREE.CapsuleGeometry(.075, .36, 8, 16), fur, [0, .25, 0], [1, 1, .55], e);
    mesh(new THREE.CapsuleGeometry(.045, .3, 8, 12), pink, [0, .25, .03], [1, 1, .3], e, false);
    e.rotation.z = s * -.15;
    ears.push(e);
    mesh(new THREE.SphereGeometry(.055, 16, 12), new THREE.MeshStandardMaterial({ color: 0xff8fae, roughness: .9, transparent: true, opacity: .6 }), [s * .2, -.1, .26], [1.3, .8, .3], head, false);
  }
  // lazo celeste en la oreja derecha
  const bow = new THREE.Group(); bow.position.set(.16, .3, .05); head.add(bow);
  const bowM = soft(0x6fc3ff, .5);
  for (const s of [-1, 1]) { const b = mesh(new THREE.ConeGeometry(.06, .11, 16), bowM, [s * .05, 0, 0], null, bow); b.rotation.z = s * PI / 2; }
  mesh(new THREE.SphereGeometry(.03, 12, 8), bowM, [0, 0, 0], null, bow);
  const E = eyes(head, { x: .12, y: .06, z: .28, r: .066, browY: .18, browC: { lid: fur, brow: dark } });
  const mouth = mouthParts(head, -.17, .31, .85);
  const arms = [];
  for (const s of [-1, 1]) arms.push(limb(body, fur, .075, .17, [s * .29, .64, .02]));
  arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .35; });
  const legs = [];
  for (const s of [-1, 1]) {
    const l = new THREE.Group(); l.position.set(s * .15, .16, .05); body.add(l);
    mesh(new THREE.SphereGeometry(.11, 24, 16), fur, [0, -.05, .06], [1, .7, 1.5], l);
    legs.push(l);
  }
  root.userData = { body, head, eyes: E, mouth, arms, legs, ears, kind: 'lila' };
  return root;
}

// Expresiones: smile 0..1, open (boca abierta/hablar) 0..1, sad 0..1, blink 0..1, lookX/lookY, wow 0..1
export function face(T, o = {}) {
  const u = T.userData, sad = o.sad || 0, wow = o.wow || 0, blink = o.blink || 0, open = o.open || 0, smile = o.smile ?? 1;
  for (const e of u.eyes) {
    e.lid.rotation.x = lerp(lerp(-1.75, -1.25, sad * .6), 0, blink);
    e.g.scale.setScalar(1 + wow * .18);
    e.g.rotation.y = (o.lookX || 0) * .35; e.g.rotation.x = -(o.lookY || 0) * .3;
    e.brow.position.y = e.by + wow * .035 + sad * .01;
    e.brow.rotation.z = PI / 2 + e.s * (sad * .35 - wow * .1);
  }
  const m = u.mouth;
  const op = Math.max(open, wow * .8);
  m.open.visible = op > .05; m.tongue.visible = op > .3;
  m.open.scale.set(lerp(.7, 1, op), lerp(.2, 1.1, op), .5);
  m.smile.visible = op < .25;
  m.smile.rotation.z = sad > .4 ? 0 : PI;
  m.smile.position.y = (sad > .4 ? -.24 : -.18) + (u.kind === 'lila' ? .02 : 0);
  m.smile.scale.set(1, lerp(.4, 1, sad > .4 ? .5 : smile), 1);
}

export function resetPose(T) {
  const u = T.userData;
  u.body.position.set(0, 0, 0); u.body.rotation.set(0, 0, 0); u.body.scale.set(1, 1, 1);
  u.head.rotation.set(0, 0, 0);
  u.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * .35));
  u.legs.forEach(l => l.rotation.set(0, 0, 0));
  if (u.ears) u.ears.forEach((e, i) => e.rotation.set(0, 0, (i ? 1 : -1) * -.15));
}

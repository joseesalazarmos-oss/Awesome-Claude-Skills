// Mundo 3D del episodio 2: cabina, ascensor y planta 13 (oficina de 1987).
// createWorld() construye la escena una vez; update(t) la coloca para el segundo t.
import { THREE, RoundedBoxGeometry, V, clamp, lerp, p, eo, eio, pulse, hash, vlerp, SANS, SERIF, MONO, M, mesh, ctex, grains, makeHand, makeTomas, face, makeChair, walkPose, makeFlash, handheld } from './lib.js';

const PI = Math.PI;

export function resetPose(T) {
  const u = T.userData;
  T.position.set(0, 0, 0); T.rotation.set(0, 0, 0);
  u.legs.forEach(l => { l.rotation.set(0, 0, 0); l.userData.knee.rotation.set(0, 0, 0); });
  u.torso.position.set(0, 0, 0); u.torso.rotation.set(0, 0, 0);
  u.arms.forEach((a, i) => { const s = i ? 1 : -1; a.g.rotation.set(0, 0, s * .12); a.el.rotation.set(-.15, 0, 0); });
  u.head.rotation.set(0, 0, 0); u.fl.visible = true; u.th.visible = false;
}
export function sitPose(T) {
  T.userData.legs.forEach(l => { l.rotation.x = -1.5; l.rotation.z = l.position.x > 0 ? -.12 : .12; l.userData.knee.rotation.x = 1.5; });
}

export function createWorld(W, H) {
  const root = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(38, W / H, .03, 200);
  const T = makeTomas(); root.add(T);
  const flash = makeFlash(root);
  const sets = {};

  // =============== CABINA ===============
  const booth = new THREE.Group(); booth.position.set(30, 0, 0); root.add(booth); sets.booth = booth;
  const wood = ctex(512, 512, (x, w) => { for (let i = 0; i < 8; i++) { x.fillStyle = ['#6b4630', '#73503a', '#5f3e2a', '#6e4a33'][i % 4]; x.fillRect(0, i * 64, w, 64); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, i * 64, w, 2); for (let k = 0; k < 40; k++) { x.fillStyle = 'rgba(30,15,5,.12)'; x.fillRect(hash(i * 50 + k) * w, i * 64 + hash(k) * 60, 80 + hash(k + 3) * 120, 1.5); } } }, [3, 3]);
  const wallT = ctex(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8a7462'); g.addColorStop(1, '#6d5949'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#4b3a2e'; x.fillRect(0, h * .62, w, h * .38); x.fillStyle = '#3a2c22'; x.fillRect(0, h * .6, w, 10); }, [4, 1]);
  mesh(new THREE.PlaneGeometry(5, 5), M(0xffffff, .55, 0, { map: wood }), [0, 0, 0], null, booth).rotation.x = -PI / 2;
  const bw = M(0xffffff, .9, 0, { map: wallT });
  mesh(new THREE.PlaneGeometry(5, 3), bw, [0, 1.5, -2.5], null, booth);
  mesh(new THREE.PlaneGeometry(5, 3), bw, [-2.5, 1.5, 0], null, booth).rotation.y = PI / 2;
  mesh(new THREE.PlaneGeometry(5, 3), bw, [2.5, 1.5, 0], null, booth).rotation.y = -PI / 2;
  mesh(new THREE.PlaneGeometry(5, 5), M(0x2a221c, .9), [0, 3, 0], null, booth).rotation.x = PI / 2;
  mesh(new RoundedBoxGeometry(.95, .07, 3.2, 3, .02), M(0xffffff, .45, 0, { map: wood }), [-1.95, .78, 0], null, booth);
  for (const z of [-1.5, 1.5]) mesh(new RoundedBoxGeometry(.85, .74, .06, 2, .02), M(0x3a2a20, .6), [-1.95, .38, z], null, booth);
  const monTex = [], monMeshes = [];
  ['CAM 01 · LOBBY', 'CAM 04 · PARKING', 'CAM 07 · ASCENSOR', 'CAM 13 · ???'].forEach((lab, i) => {
    const tx = ctex(512, 300, (x, w, h) => { x.fillStyle = '#0b1c24'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(140,230,235,.5)'; x.lineWidth = 2; x.strokeRect(w * .25, h * .3, w * .5, h * .4); for (let yy = 0; yy < h; yy += 4) { x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, yy, w, 2); } x.globalAlpha = .15; x.drawImage(grains[i], 0, 0, w, h); x.globalAlpha = 1; x.font = `bold 22px ${MONO}`; x.fillStyle = i === 3 ? '#ff6a5a' : '#bfe'; x.fillText(lab, 14, 30); });
    const col = i % 2, row = Math.floor(i / 2), zc = col ? -.52 : .52, yc = row ? 1.36 : 2.02;
    mesh(new RoundedBoxGeometry(.12, .64, 1.0, 3, .03), M(0x141418, .35, .3), [-2.4, yc, zc], null, booth);
    const mm = mesh(new THREE.PlaneGeometry(.94, .56), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, color: 0x9a9a9a }), [-2.335, yc, zc], null, booth, false); mm.rotation.y = PI / 2; monTex.push(tx); monMeshes.push(mm);
  });
  booth.add((() => { const l = new THREE.PointLight(0x7ab8ff, 4, 5, 2); l.position.set(-1.7, 1.7, 0); return l; })());
  const lamp = new THREE.Group(); lamp.position.set(-2.05, .815, -1.05); booth.add(lamp);
  mesh(new THREE.CylinderGeometry(.12, .14, .04, 24), M(0x1b1b20, .35, .6), [0, 0, 0], null, lamp);
  mesh(new THREE.CylinderGeometry(.015, .015, .5, 8), M(0x1b1b20, .35, .6), [0, .25, 0], null, lamp);
  mesh(new THREE.ConeGeometry(.16, .2, 24, 1, true), M(0x1f5a3a, .4, .3, { side: THREE.DoubleSide }), [.1, .5, .05], null, lamp).rotation.z = -.6;
  mesh(new THREE.SphereGeometry(.05, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), [.13, .46, .05], null, lamp, false);
  const lampL = new THREE.SpotLight(0xffc27a, 22, 6, .95, .6, 1.5); lampL.position.set(-1.9, 1.25, -1.0); lampL.target.position.set(-1.75, 0, .15); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -.0005; booth.add(lampL, lampL.target);
  booth.add((() => { const l = new THREE.PointLight(0xffb070, 8, 8, 1.6); l.position.set(1.4, 2.4, 1.6); return l; })());
  booth.add(new THREE.HemisphereLight(0x6a5a4c, 0x1a120c, .8));
  const clk = ctex(256, 96, x => { x.fillStyle = '#080808'; x.fillRect(0, 0, 256, 96); x.font = `bold 74px ${MONO}`; x.textAlign = 'center'; x.fillStyle = '#ff3b2b'; x.shadowColor = '#ff2010'; x.shadowBlur = 14; x.fillText('03:41', 128, 76); });
  mesh(new RoundedBoxGeometry(.7, .28, .06, 3, .02), M(0x0e0e10, .4), [.6, 2.3, -2.47], null, booth);
  mesh(new THREE.PlaneGeometry(.64, .24), new THREE.MeshBasicMaterial({ map: clk, toneMapped: false }), [.6, 2.3, -2.435], null, booth, false);
  const boothChair = makeChair(); boothChair.position.set(-.75, 0, .15); boothChair.rotation.y = -PI / 2; booth.add(boothChair);
  // planos (blueprint)
  const bpT = ctex(1024, 700, (x, w, h) => {
    x.fillStyle = '#1b4a86'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 1; for (let i = 0; i < w; i += 20) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let i = 0; i < h; i += 20) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    x.strokeStyle = '#e8f1ff'; x.fillStyle = '#e8f1ff'; x.lineWidth = 3;
    const bx = 330, bw2 = 360, top = 70, fh = 44;
    x.strokeRect(bx, top, bw2, fh * 12 + 40);
    for (let f = 0; f < 12; f++) { const y = top + 40 + f * fh; x.beginPath(); x.moveTo(bx, y); x.lineTo(bx + bw2, y); x.stroke(); x.font = `bold 20px ${MONO}`; x.textAlign = 'left'; x.fillText(`PLANTA ${12 - f}`, bx + bw2 + 20, y + 30); for (let k = 0; k < 6; k++) x.strokeRect(bx + 20 + k * 56, y + 12, 34, 20); }
    x.font = `bold 18px ${MONO}`; x.fillText('AZOTEA', bx + bw2 + 20, top + 26);
    x.fillRect(bx - 40, top + fh * 12 + 40, bw2 + 80, 6);
    x.font = `bold 28px ${MONO}`; x.textAlign = 'left'; x.fillText('TORRE ÁBACO', 40, 60); x.font = `18px ${MONO}`; x.fillText('SECCIÓN A-A  ·  ESC 1:200', 40, 90); x.fillText('PROYECTO 1979', 40, 115);
    x.strokeRect(30, h - 120, 250, 90); x.font = `16px ${MONO}`; x.fillText('Nº PLANTAS: 12', 45, h - 85); x.fillText('ALTURA: 46,0 m', 45, h - 60);
  });
  const bpG = new THREE.Group(); bpG.position.set(-1.88, .83, .2); bpG.rotation.y = PI / 2; booth.add(bpG);
  const bp = mesh(new THREE.PlaneGeometry(.9, .62, 16, 8), M(0xffffff, .85, 0, { map: bpT }), [0, 0, 0], null, bpG, false); bp.rotation.x = -PI / 2;
  { const pos = bp.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, .003 + .003 * Math.sin(pos.getX(i) * 9) + .002 * Math.cos(pos.getY(i) * 7)); bp.geometry.computeVertexNormals(); }
  const pSkinB = new THREE.MeshPhysicalMaterial({ color: 0xe3a17f, roughness: .5, sheen: .5, sheenColor: new THREE.Color(0xffc2a0) });
  const pointer = new THREE.Group(); booth.add(pointer);
  const ph = makeHand(pSkinB, 1); ph.rotation.set(-PI / 2, 0, -PI / 2); pointer.add(ph);
  const sleeve = mesh(new THREE.CapsuleGeometry(.05, .4, 8, 16), M(0x86a6d6, .82), [.3, .03, 0], null, pointer); sleeve.rotation.z = PI / 2;

  // =============== PLANTA 13 + ASCENSOR ===============
  const office = new THREE.Group(); root.add(office); sets.office = office;
  const carpet = ctex(256, 256, (x, w, h) => { x.fillStyle = '#5a4532'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${hash(i) > .5 ? '30,20,10' : '120,95,70'},.18)`; x.fillRect(hash(i + 1) * w, hash(i + 2) * h, 2, 2); } x.strokeStyle = 'rgba(40,28,18,.35)'; x.lineWidth = 3; for (let i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 16, h); x.stroke(); } }, [10, 10]);
  mesh(new THREE.PlaneGeometry(10, 10), M(0xffffff, .97, 0, { map: carpet }), [0, 0, -5], null, office).rotation.x = -PI / 2;
  const paper = ctex(512, 512, (x, w, h) => { x.fillStyle = '#b9ab88'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 64) { x.fillStyle = 'rgba(120,100,60,.25)'; x.fillRect(i, 0, 3, h); x.fillStyle = 'rgba(255,240,200,.08)'; x.fillRect(i + 30, 0, 6, h); } for (let k = 0; k < 14; k++) { const g = x.createRadialGradient(hash(k) * w, hash(k + 3) * h * .6, 0, hash(k) * w, hash(k + 3) * h * .6, 40 + hash(k + 5) * 70); g.addColorStop(0, 'rgba(90,70,30,.28)'); g.addColorStop(1, 'rgba(90,70,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } x.fillStyle = '#4c3826'; x.fillRect(0, h * .66, w, h * .34); x.fillStyle = '#2e2116'; x.fillRect(0, h * .64, w, 10); }, [5, 1]);
  const wpM = M(0xffffff, .92, 0, { map: paper });
  mesh(new THREE.PlaneGeometry(10, 2.8), wpM, [0, 1.4, -10], null, office);
  mesh(new THREE.PlaneGeometry(10, 2.8), wpM, [-5, 1.4, -5], null, office).rotation.y = PI / 2;
  mesh(new THREE.PlaneGeometry(10, 2.8), wpM, [5, 1.4, -5], null, office).rotation.y = -PI / 2;
  for (const [x, w] of [[-2.925, 4.15], [2.925, 4.15]]) mesh(new THREE.PlaneGeometry(w, 2.8), wpM, [x, 1.4, 0], null, office).rotation.y = PI;
  mesh(new THREE.PlaneGeometry(1.7, .6), wpM, [0, 2.5, 0], null, office).rotation.y = PI;
  const tiles = ctex(256, 256, (x, w, h) => { x.fillStyle = '#9c9583'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6d6758'; x.lineWidth = 4; x.strokeRect(0, 0, w, h); for (let k = 0; k < 500; k++) { x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(hash(k) * w, hash(k + 9) * h, 2, 2); } }, [8, 8]);
  mesh(new THREE.PlaneGeometry(10, 10), M(0xffffff, .95, 0, { map: tiles }), [0, 2.8, -5], null, office).rotation.x = PI / 2;
  for (const [x, z] of [[-2, -3], [2, -3], [-2, -6.5], [2, -6.5], [0, -9]]) mesh(new RoundedBoxGeometry(1.2, .04, .4, 2, .01), M(0x2a2a26, .6), [x, 2.78, z], null, office, false);
  // ascensor
  const steel = ctex(256, 512, (x, w, h) => { x.fillStyle = '#9097a0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${hash(i) > .5 ? '255,255,255' : '0,0,0'},${.05 + hash(i + 7) * .06})`; x.fillRect(hash(i + 1) * w, 0, 1, h); } });
  const stM = M(0xffffff, .38, .55, { map: steel });
  const elev = new THREE.Group(); office.add(elev);
  mesh(new THREE.PlaneGeometry(1.7, 1.5), M(0x22201d, .8), [0, .001, .75], null, elev).rotation.x = -PI / 2;
  mesh(new THREE.PlaneGeometry(1.7, 2.4), stM, [0, 1.2, 1.5], null, elev).rotation.y = PI;
  mesh(new THREE.PlaneGeometry(1.5, 2.4), stM, [-.85, 1.2, .75], null, elev).rotation.y = PI / 2;
  mesh(new THREE.PlaneGeometry(1.5, 2.4), stM, [.85, 1.2, .75], null, elev).rotation.y = -PI / 2;
  mesh(new THREE.PlaneGeometry(1.7, 1.5), M(0x3a3a3c, .6), [0, 2.4, .75], null, elev).rotation.x = PI / 2;
  const elPanel = mesh(new RoundedBoxGeometry(1.1, .02, .9, 2, .01), new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0xfff2d8, emissiveIntensity: 1.2 }), [0, 2.39, .75], null, elev, false);
  const elLight = new THREE.PointLight(0xfff0d8, 5, 6, 1.6); elLight.position.set(0, 2.2, .75); elev.add(elLight);
  mesh(new THREE.CylinderGeometry(.018, .018, 1.5, 12), M(0xcfd3da, .2, .9), [0, .95, 1.44], null, elev).rotation.z = PI / 2;
  mesh(new THREE.PlaneGeometry(1.7, .6), stM, [0, 2.5, .01], null, elev);
  // panel de botones (pared izquierda, mira a +x)
  const panel = new THREE.Group(); panel.position.set(-.835, 1.25, .32); panel.rotation.y = PI / 2; elev.add(panel);
  const panelT = ctex(256, 512, (x, w, h) => { x.fillStyle = '#c9ccd2'; x.fillRect(0, 0, w, h); x.fillStyle = '#222'; x.font = `bold 30px ${SANS}`; x.textAlign = 'center'; for (let n = 1; n <= 12; n++) { const c = (n - 1) % 2, r = Math.floor((n - 1) / 2); x.fillText(String(n), c ? 228 : 28, h - 70 - r * 62 + 10); } x.fillStyle = '#7a1010'; x.fillText('13', 28, h - 70 - 6 * 62 + 10); x.globalAlpha = 0; });
  const panelT2 = ctex(256, 512, (x, w, h) => { x.fillStyle = '#c9ccd2'; x.fillRect(0, 0, w, h); x.fillStyle = '#222'; x.font = `bold 30px ${SANS}`; x.textAlign = 'center'; for (let n = 1; n <= 12; n++) { const c = (n - 1) % 2, r = Math.floor((n - 1) / 2); x.fillText(String(n), c ? 228 : 28, h - 70 - r * 62 + 10); } });
  const plate = mesh(new THREE.PlaneGeometry(.24, .48), M(0xffffff, .35, .5, { map: panelT2 }), [0, 0, .004], null, panel, false);
  const btnGeo = new THREE.CylinderGeometry(.016, .016, .012, 20); btnGeo.rotateX(PI / 2);
  const buttons = {};
  for (let n = 1; n <= 13; n++) {
    const c = n === 13 ? 0 : (n - 1) % 2, r = n === 13 ? 6 : Math.floor((n - 1) / 2);
    const bx = (c ? .042 : -.042), by = -.24 + (70 + r * 62) / 512 * .48;
    const m = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: .7, roughness: .3, emissive: 0xffa040, emissiveIntensity: 0 });
    const b = mesh(btnGeo, m, [bx, by, .01], null, panel, false); buttons[n] = b;
  }
  const b13Glow = new THREE.PointLight(0xff3020, 0, .6, 2); b13Glow.position.set(-.79 + 0 * 1, 1.25 - .24 + (70 + 6 * 62) / 512 * .48, .30); elev.add(b13Glow);
  // indicador de planta (sobre la puerta, por dentro)
  const indT = ctex(192, 96, () => { });
  const paintInd = (txt) => { const x = indT.userData.ctx; x.fillStyle = '#100604'; x.fillRect(0, 0, 192, 96); x.font = `bold 66px ${MONO}`; x.textAlign = 'center'; x.fillStyle = '#ff8a2a'; x.shadowColor = '#ff6a00'; x.shadowBlur = 16; x.fillText(txt, 96, 72); x.shadowBlur = 0; indT.needsUpdate = true; };
  let indState = ''; mesh(new RoundedBoxGeometry(.34, .18, .04, 2, .01), M(0x1a1a1c, .4, .4), [0, 2.3, .03], null, elev);
  mesh(new THREE.PlaneGeometry(.3, .15), new THREE.MeshBasicMaterial({ map: indT, toneMapped: false }), [0, 2.3, .052], null, elev, false);
  const doorL = mesh(new RoundedBoxGeometry(.85, 2.2, .04, 2, .01), stM, [-.425, 1.1, .0], null, elev);
  const doorR = mesh(new RoundedBoxGeometry(.85, 2.2, .04, 2, .01), stM, [.425, 1.1, .0], null, elev);
  // mobiliario 1987
  const dusty = M(0x8e7d63, .95), laminate = M(0x9c8566, .8), beige = M(0xcfc3a3, .7), darkG = M(0x2a2f2a, .5);
  function desk(x, z, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; office.add(g);
    mesh(new RoundedBoxGeometry(1.5, .05, .8, 2, .01), laminate, [0, .74, 0], null, g);
    mesh(new RoundedBoxGeometry(.45, .7, .75, 2, .01), dusty, [.5, .36, 0], null, g);
    for (let i = 0; i < 3; i++) mesh(new RoundedBoxGeometry(.4, .005, .01, 1, .002), M(0x3a3024, .6), [.5, .2 + i * .2, .378], null, g);
    mesh(new RoundedBoxGeometry(.04, .7, .7, 1, .01), dusty, [-.7, .36, 0], null, g);
    const ch = makeChair(); ch.position.set(0, 0, .75); ch.rotation.y = PI + (hash(x * 7 + z) - .5) * .8; g.add(ch);
    for (let i = 0; i < 4; i++) { const pp = mesh(new THREE.PlaneGeometry(.21, .29), M(0xd9d0b8, .95), [-.35 + hash(i + x) * .3, .767 + i * .002, .15 - hash(i + z) * .2], null, g, false); pp.rotation.set(-PI / 2, 0, (hash(i * 3 + x) - .5) * .9); }
    return g;
  }
  function crt(g, x, z) {
    mesh(new RoundedBoxGeometry(.4, .36, .4, 3, .03), beige, [x, .95, z], null, g);
    mesh(new RoundedBoxGeometry(.3, .22, .2, 3, .04), beige, [x, .92, z - .25], null, g);
    const s = mesh(new THREE.PlaneGeometry(.3, .23), new THREE.MeshPhysicalMaterial({ color: 0x0a120d, roughness: .15, clearcoat: 1 }), [x, .96, z + .202], null, g, false);
    mesh(new RoundedBoxGeometry(.42, .03, .15, 2, .01), beige, [x, .78, z + .3], null, g);
    return s;
  }
  const d1 = desk(-2, -3), d2 = desk(2, -3), d3 = desk(-2, -6.5), d4 = desk(2, -6.5), d5 = desk(-2, -9.0, 0);
  const crtScreens = [crt(d1, -.15, -.15), crt(d2, .2, -.15), crt(d4, -.1, -.15), crt(d5, .1, -.15)];
  // máquina de escribir
  { const g = new THREE.Group(); g.position.set(-.1, .77, 0); d3.add(g);
    mesh(new RoundedBoxGeometry(.42, .12, .32, 3, .03), M(0x2c3e33, .45, .2), [0, .06, 0], null, g);
    mesh(new THREE.CylinderGeometry(.03, .03, .46, 16), M(0x111111, .4), [0, .14, -.12], null, g).rotation.z = PI / 2;
    const sh = mesh(new THREE.PlaneGeometry(.2, .26), M(0xe8e2d0, .9, 0, { side: THREE.DoubleSide }), [0, .27, -.13], null, g); sh.rotation.x = -.25;
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) mesh(new THREE.CylinderGeometry(.011, .011, .01, 10), M(0xdedad0, .5), [-.16 + k * .04 + r * .01, .125 - r * .012, .07 + r * .035], null, g, false);
  }
  // teléfono de disco
  const phone = new THREE.Group(); phone.position.set(-.45, .77, .1); d2.add(phone);
  mesh(new RoundedBoxGeometry(.22, .09, .24, 4, .035), new THREE.MeshPhysicalMaterial({ color: 0x8c1d18, roughness: .35, clearcoat: .8 }), [0, .045, 0], null, phone);
  const dial = mesh(new THREE.CylinderGeometry(.065, .065, .012, 28), M(0xe8e2d4, .4), [0, .085, .05], null, phone); dial.rotation.x = .5;
  const handset = new THREE.Group(); handset.position.set(0, .12, -.02); phone.add(handset);
  const hm = new THREE.MeshPhysicalMaterial({ color: 0x8c1d18, roughness: .35, clearcoat: .8 });
  mesh(new THREE.CapsuleGeometry(.025, .16, 6, 12), hm, [0, 0, 0], null, handset).rotation.z = PI / 2;
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.04, 16, 12), hm, [s * .11, -.01, 0], [1, .8, 1.1], handset);
  mesh(new THREE.CylinderGeometry(.008, .008, .3, 8), M(0x222222, .6), [.12, .04, -.1], null, phone).rotation.x = PI / 2;
  // archivadores
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(4.65, 0, -1.6 - i * .55); g.rotation.y = -PI / 2; office.add(g); mesh(new RoundedBoxGeometry(.5, 1.3, .6, 2, .015), M(0x7d7a6e, .55, .4), [0, .65, 0], null, g); for (let k = 0; k < 4; k++) { mesh(new RoundedBoxGeometry(.44, .27, .01, 1, .004), M(0x8a877b, .5, .4), [0, .18 + k * .31, .302], null, g); mesh(new RoundedBoxGeometry(.12, .025, .03, 1, .006), M(0xb0b3b8, .3, .8), [0, .26 + k * .31, .315], null, g); } }
  // planta muerta
  { const g = new THREE.Group(); g.position.set(-4.5, 0, -1.2); office.add(g); mesh(new THREE.CylinderGeometry(.2, .15, .4, 16), M(0x5c3b2a, .7), [0, .2, 0], null, g); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.CapsuleGeometry(.012, .5, 4, 6), M(0x4a3c22, .9), [0, .6, 0], null, g); l.rotation.set((hash(i) - .5) * 1.4, i, (hash(i + 2) - .5) * 1.4); } }
  // calendario (pared izquierda)
  const calT = ctex(512, 720, (x, w, h) => {
    x.fillStyle = '#efe6cf'; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 30, 0, 300); g.addColorStop(0, '#e07a3c'); g.addColorStop(1, '#f3c27a'); x.fillStyle = g; x.fillRect(30, 30, w - 60, 270);
    x.fillStyle = '#5a3a5a'; x.beginPath(); x.moveTo(30, 300); x.lineTo(150, 150); x.lineTo(240, 230); x.lineTo(350, 110); x.lineTo(w - 30, 260); x.lineTo(w - 30, 300); x.fill();
    x.fillStyle = '#fff3c0'; x.beginPath(); x.arc(380, 120, 34, 0, 7); x.fill();
    x.fillStyle = '#7a1e18'; x.font = `bold 50px ${SERIF}`; x.textAlign = 'center'; x.fillText('OCTUBRE 1987', w / 2, 370);
    x.font = `bold 20px ${SANS}`; x.fillStyle = '#333'; 'LMXJVSD'.split('').forEach((d, i) => x.fillText(d, 60 + i * 66, 410));
    x.font = `26px ${SANS}`; let day = 1; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const idx = r * 7 + c; if (idx < 3 || day > 31) continue; x.fillStyle = c === 6 ? '#a02020' : '#222'; x.fillText(String(day), 60 + c * 66, 455 + r * 56); if (day === 13) { x.strokeStyle = '#c4121a'; x.lineWidth = 5; x.beginPath(); x.ellipse(60 + c * 66, 446 + r * 56, 30, 24, -.2, 0, 7); x.stroke(); x.beginPath(); x.ellipse(60 + c * 66 + 2, 447 + r * 56, 27, 22, .1, 0, 7); x.stroke(); } day++; }
    for (let k = 0; k < 8; k++) { const gg = x.createRadialGradient(hash(k) * w, hash(k + 4) * h, 0, hash(k) * w, hash(k + 4) * h, 90); gg.addColorStop(0, 'rgba(120,90,40,.25)'); gg.addColorStop(1, 'rgba(120,90,40,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); }
  });
  const cal = mesh(new THREE.PlaneGeometry(.42, .59), M(0xffffff, .9, 0, { map: calT }), [-4.985, 1.55, -4.3], null, office, false); cal.rotation.y = PI / 2;
  // reloj de pared parado en 3:13
  const wcT = ctex(256, 256, (x, w) => { x.fillStyle = '#f2ead6'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.fillStyle = '#222'; x.font = `bold 26px ${SERIF}`; x.textAlign = 'center'; for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; x.fillText(String(i), 128 + Math.sin(a) * 96, 137 - Math.cos(a) * 96); } const hand = (a, l, wd) => { x.lineWidth = wd; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); x.stroke(); }; x.strokeStyle = '#111'; hand((3 + 13 / 60) / 12 * PI * 2, 55, 7); hand(13 / 60 * PI * 2, 85, 4); });
  mesh(new THREE.CylinderGeometry(.2, .2, .04, 40), M(0x3a2a1c, .5), [0, 2.2, -9.97], null, office).rotation.x = PI / 2;
  mesh(new THREE.CircleGeometry(.18, 40), M(0xffffff, .6, 0, { map: wcT }), [0, 2.2, -9.945], null, office, false);
  // reloj de fichar (pared derecha, mira a -x)
  const tc = new THREE.Group(); tc.position.set(4.89, 1.35, -6.5); tc.rotation.y = -PI / 2; office.add(tc);
  mesh(new RoundedBoxGeometry(.34, .46, .22, 4, .04), M(0xd6cdb4, .45, .25), [0, 0, 0], null, tc);
  const tcFace = ctex(256, 256, (x) => { x.fillStyle = '#f6f0de'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.strokeStyle = '#333'; x.lineWidth = 3; for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2, l = i % 5 ? 8 : 18; x.beginPath(); x.moveTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); x.lineTo(128 + Math.sin(a) * (112 - l), 128 - Math.cos(a) * (112 - l)); x.stroke(); } x.lineCap = 'round'; x.strokeStyle = '#111'; x.lineWidth = 8; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin((3 + 13 / 60) / 12 * PI * 2) * 55, 128 - Math.cos((3 + 13 / 60) / 12 * PI * 2) * 55); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(13 / 60 * PI * 2) * 88, 128 - Math.cos(13 / 60 * PI * 2) * 88); x.stroke(); x.font = `bold 18px ${SANS}`; x.fillStyle = '#7a1a10'; x.textAlign = 'center'; x.fillText('TIME-REC', 128, 180); });
  mesh(new THREE.CircleGeometry(.12, 40), new THREE.MeshPhysicalMaterial({ map: tcFace, roughness: .3, clearcoat: 1 }), [0, .08, .112], null, tc, false);
  mesh(new RoundedBoxGeometry(.2, .02, .06, 1, .005), M(0x222222, .5), [0, .225, .02], null, tc, false);
  const punch = mesh(new RoundedBoxGeometry(.24, .06, .08, 2, .01), M(0x5a5246, .4, .5), [0, -.17, .13], null, tc);
  const cardMat = new THREE.MeshStandardMaterial({ color: 0xe9dfc0, roughness: .8, emissive: 0xffd98a, emissiveIntensity: 0, side: THREE.DoubleSide });
  const popCard = mesh(new THREE.PlaneGeometry(.09, .17), cardMat, [0, .2, .02], null, tc, false);
  const rack = new THREE.Group(); rack.position.set(4.93, 1.35, -5.95); rack.rotation.y = -PI / 2; office.add(rack);
  mesh(new RoundedBoxGeometry(.3, .55, .04, 2, .01), M(0x6c6656, .5, .4), [0, 0, 0], null, rack);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) mesh(new THREE.PlaneGeometry(.09, .09), M(0xdcd2b4, .85), [-.07 + c * .14, .2 - r * .1, .03], null, rack, false);
  const glowCard = new THREE.PointLight(0xffd98a, 0, 1.2, 2); glowCard.position.set(4.75, 1.6, -6.5); office.add(glowCard);
  // puerta con cristal esmerilado (pared derecha, z -8.1)
  const glassT = ctex(256, 384, () => { });
  const paintGlass = (gx) => {
    const x = glassT.userData.ctx, w = 256, h = 384;
    const g = x.createRadialGradient(w * .5, h * .4, 10, w * .5, h * .5, 260); g.addColorStop(0, '#9fb6c8'); g.addColorStop(1, '#3d4c5a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    if (gx !== null) { x.save(); x.filter = 'blur(9px)'; x.fillStyle = 'rgba(12,14,18,.92)'; const cx = gx * w; x.beginPath(); x.ellipse(cx, 92, 26, 34, 0, 0, 7); x.fill(); x.fillRect(cx - 30, 100, 60, 150); x.beginPath(); x.moveTo(cx - 44, 135); x.lineTo(cx + 44, 135); x.lineTo(cx + 38, 384); x.lineTo(cx - 38, 384); x.fill(); x.restore(); }
    x.fillStyle = 'rgba(30,30,30,.75)'; x.font = `bold 30px ${SERIF}`; x.textAlign = 'center'; x.fillText('ARCHIVO', w / 2, 50);
    glassT.needsUpdate = true;
  };
  paintGlass(null); let glassState = -1;
  const door = new THREE.Group(); door.position.set(4.97, 0, -8.1); door.rotation.y = -PI / 2; office.add(door);
  mesh(new RoundedBoxGeometry(.95, 2.1, .05, 2, .01), M(0x4e3726, .55), [0, 1.05, 0], null, door);
  mesh(new THREE.PlaneGeometry(.62, .92), new THREE.MeshBasicMaterial({ map: glassT, toneMapped: false, color: 0x9a9a9a }), [0, 1.48, .03], null, door, false);
  mesh(new THREE.SphereGeometry(.035, 12, 8), M(0xc9a64a, .3, .9), [.36, 1.0, .05], null, door);
  for (const [w, h, x, y] of [[1.08, .07, 0, 2.13], [.07, 2.16, -.505, 1.06], [.07, 2.16, .505, 1.06]]) mesh(new RoundedBoxGeometry(w, h, .09, 2, .015), M(0x3a2a1c, .5), [x, y, 0], null, door);
  // polvo en suspensión
  const dustG = new THREE.BufferGeometry(), dp = [];
  for (let i = 0; i < 1600; i++) dp.push((hash(i) - .5) * 7, .2 + hash(i + 11) * 2.4, -.3 - hash(i + 23) * 9);
  dustG.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  const dustTex = ctex(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ size: .014, map: dustTex, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xc8b48c }));
  office.add(dust);
  const officeAmb = new THREE.HemisphereLight(0x4a4436, 0x0c0a08, .35); office.add(officeAmb);
  const cardOnChest = mesh(new THREE.PlaneGeometry(.09, .17), M(0xe9dfc0, .8, 0, { side: THREE.DoubleSide }), [0, 0, 0], null, root, false);
  const faceFill = new THREE.PointLight(0xffd9a0, 0, 1.4, 2); root.add(faceFill);
  const fill = new THREE.PointLight(0xffe6c8, 0, 3, 2); root.add(fill);

  // =============== INSERTO: TARJETA ===============
  const ins = new THREE.Group(); ins.position.set(60, 0, 0); root.add(ins); sets.insert = ins;
  const cardT = ctex(700, 1100, () => { });
  const paintCard = (stamp) => {
    const x = cardT.userData.ctx, w = 700, h = 1100;
    x.fillStyle = '#e8dcb8'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 10; k++) { const g = x.createRadialGradient(hash(k + 40) * w, hash(k + 41) * h, 0, hash(k + 40) * w, hash(k + 41) * h, 160); g.addColorStop(0, 'rgba(140,110,60,.18)'); g.addColorStop(1, 'rgba(140,110,60,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    x.fillStyle = '#2a2a2a'; x.textAlign = 'center'; x.font = `bold 40px ${MONO}`; x.fillText('TORRE ÁBACO', w / 2, 80); x.font = `24px ${MONO}`; x.fillText('PLANTA 13 · CONTROL HORARIO', w / 2, 118);
    x.textAlign = 'left'; x.font = `26px ${MONO}`; x.fillText('Nº  1313', 50, 185); x.fillText('NOMBRE:', 50, 235);
    x.font = `bold 40px ${MONO}`; x.fillStyle = '#1b2a6a'; x.fillText('TOMÁS MÉNDEZ', 200, 238);
    x.strokeStyle = '#7a5a5a'; x.lineWidth = 2; x.fillStyle = '#5a3a3a'; x.font = `bold 20px ${MONO}`;
    ['DÍA', 'ENTRADA', 'SALIDA'].forEach((t, i) => x.fillText(t, [60, 260, 480][i], 300));
    for (let r = 0; r <= 9; r++) { x.beginPath(); x.moveTo(40, 315 + r * 72); x.lineTo(w - 40, 315 + r * 72); x.stroke(); }
    for (const cx of [40, 230, 450, w - 40]) { x.beginPath(); x.moveTo(cx, 280); x.lineTo(cx, 315 + 9 * 72); x.stroke(); }
    const rows = [['24 NOV', '22:00', '06:00'], ['25 NOV', '22:00', '06:00'], ['26 NOV', '22:00', '06:00'], ['27 NOV', '22:00', '']];
    x.font = `30px ${MONO}`; rows.forEach((r, i) => { x.fillStyle = '#3a3a55'; x.fillText(r[0], 55, 365 + i * 72); x.fillStyle = '#4a2a7a'; x.fillText(r[1], 255, 365 + i * 72); x.fillText(r[2], 475, 365 + i * 72); });
    if (stamp > 0) { x.save(); x.globalAlpha = stamp; x.translate(0, 365 + 4 * 72); x.rotate(-.02); x.fillStyle = '#b01616'; x.font = `bold 34px ${MONO}`; x.fillText('28 NOV', 50, 0); x.fillText('03:13', 250, 0); x.restore(); }
    x.fillStyle = '#6a5a4a'; x.font = `18px ${MONO}`; x.fillText('Conserve esta tarjeta. No fiche por otro empleado.', 45, h - 40);
    cardT.needsUpdate = true;
  };
  paintCard(0); let cardState = -1;
  const card = mesh(new THREE.PlaneGeometry(.19, .3, 12, 18), M(0xffffff, .85, 0, { map: cardT, side: THREE.DoubleSide }), [0, 1.2, 0], null, ins);
  { const pos = card.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, -.012 * (pos.getX(i) / .095) ** 2); card.geometry.computeVertexNormals(); }
  const pSkin = new THREE.MeshPhysicalMaterial({ color: 0xe3a17f, roughness: .5, sheen: .5, sheenColor: new THREE.Color(0xffc2a0) });
  for (const s of [-1, 1]) {
    const h = makeHand(pSkin, s, 1); h.scale.setScalar(1.15); h.position.set(s * .132, 1.13, -.03); h.rotation.set(0, 0, -s * (PI / 2 - .35)); ins.add(h);
    mesh(new THREE.CapsuleGeometry(.012, .035, 6, 10), pSkin, [s * .1, 1.15, .012], null, ins).rotation.z = s * .5;
    const sl = mesh(new THREE.CapsuleGeometry(.05, .26, 8, 16), M(0x86a6d6, .82), [s * .3, .98, -.1], null, ins); sl.rotation.z = s * 1.0;
  }
  const insKey = new THREE.SpotLight(0xffe2b0, 7, 4, .6, .7, 1.5); insKey.position.set(.35, 1.0, .7); insKey.target.position.set(0, 1.2, 0); insKey.castShadow = true; ins.add(insKey, insKey.target);
  ins.add(new THREE.HemisphereLight(0x2a3550, 0x050505, .25));
  mesh(new THREE.PlaneGeometry(8, 8), M(0x0b0d12, .9), [0, 1, -1.5], null, ins);

  // =============== UPDATE ===============
  const setCam = (pos, look, fov = 38) => { camera.position.copy(pos); camera.lookAt(look); camera.fov = fov; camera.updateProjectionMatrix(); };
  function show(name) { for (const k in sets) sets[k].visible = k === name; T.visible = true; flash.off(); cardOnChest.visible = false; faceFill.intensity = 0; fill.intensity = 0; pointer.visible = false; }

  function update(t, scene) {
    resetPose(T);
    if (t < 5) { show('none'); T.visible = false; return; }
    if (t < 15) {
      show('booth'); scene.fog = null; scene.background = new THREE.Color(0);
      T.position.set(29.26, -.24, .17); T.rotation.y = -PI / 2; sitPose(T);
      const u = T.userData;
      u.arms[0].g.rotation.x = -.8; u.arms[0].el.rotation.x = -1.0; u.arms[1].g.rotation.x = -.75; u.arms[1].el.rotation.x = -.95;
      if (t < 10) {
        T.visible = false; pointer.visible = true;
        const k = eio(p(t, 5.8, 9.6)); const py = lerp(-.24, .2, k) + Math.sin(t * 9) * .003;
        booth.updateMatrixWorld(true);
        const tip = bp.localToWorld(V(-.02, py, .01));
        pointer.position.copy(tip).add(V(.12, .02, 0));
        pointer.position.x -= 30;
        setCam(V(28.42, 1.62, .55).add(handheld(t, .4)), V(28.05, .82, .18), 40 - k * 4);
      } else {
        const talk = (t > 10.6 && t < 13.4) ? .25 + .4 * Math.abs(Math.sin(t * 12)) : 0;
        u.head.rotation.x = lerp(.45, 0, eo(p(t, 10, 10.6))); u.head.rotation.y = .25 * p(t, 12.8, 14);
        face(T, { lookY: lerp(-.6, .05, p(t, 10, 10.6)), lookX: .15, mouth: talk, fear: .2 * p(t, 13, 15), blink: Math.abs(t - 14.1) < .08 ? 1 : 0 });
        const k = eio(p(t, 10, 15));
        setCam(V(28.3 + k * .1, 1.42, 1.75 - k * .25).add(handheld(t, .5)), V(28.95, 1.25, .05), 34 - k * 3);
      }
      return;
    }
    if (t < 46 || t >= 52) {
      show('office'); scene.background = new THREE.Color(0); scene.fog = new THREE.FogExp2(0x0d0c0b, .07);
      const u = T.userData;
      // ascensor: puertas, luz, indicador, botones
      let doorOpen = t < 16.4 ? 1 - eio(p(t, 15, 16.4)) * 0 : 0;
      doorOpen = t < 15.8 ? 1 : t < 16.8 ? 1 - eio(p(t, 15.8, 16.8)) : t < 26.4 ? 0 : eio(p(t, 26.4, 27.6));
      doorL.position.x = -.425 - doorOpen * .82; doorR.position.x = .425 + doorOpen * .82;
      const flick = (t > 23 && t < 26.2 && hash(Math.floor(t * 14)) > .65) ? .15 : 1;
      elLight.intensity = 5 * flick; elPanel.material.emissiveIntensity = 1.2 * flick;
      const floor = t < 17.4 ? 1 : t < 21.8 ? 1 + Math.floor(eio(p(t, 17.4, 21.6)) * 11) : t < 22.6 ? 12 : 13;
      const ind = String(floor); if (ind !== indState) { paintInd(ind); indState = ind; }
      for (let n = 1; n <= 12; n++) buttons[n].material.emissiveIntensity = n === 12 && t > 17.0 && t < 22.6 ? 2.5 : 0;
      const b13 = p(t, 19.6, 20.4) * (t < 27 ? 1 : 0); buttons[13].visible = t > 19.4; buttons[13].material.emissive.set(0xff2a1a); buttons[13].material.emissiveIntensity = 3 * b13 * (.8 + .2 * Math.sin(t * 9)); b13Glow.intensity = .25 * b13;
      plate.material.map = t > 19.6 ? panelT : panelT2;
      // personaje
      if (t < 27) {
        T.position.set(.1, 0, .95); T.rotation.y = PI;
        const press = pulse(t, 16.5, 17.6, .35);
        u.arms[1].g.rotation.x = -lerp(.3, 1.1, press); u.arms[1].g.rotation.z = lerp(.12, .55, press); u.arms[1].el.rotation.x = -lerp(.3, .5, press);
        u.arms[0].el.rotation.x = -.35;
        u.head.rotation.y = t > 20 && t < 26 ? -.5 * eo(p(t, 20, 20.6)) * (1 - p(t, 25.4, 26)) : 0;
        const fear = eo(p(t, 23, 24));
        const talk = (t > 23.6 && t < 25.6) ? .2 + .35 * Math.abs(Math.sin(t * 13)) : 0;
        face(T, { fear: Math.max(fear, .15 * p(t, 20, 21)), mouth: talk, lookX: t > 20 && t < 26 ? -.45 : 0, blink: Math.abs(t - 18.2) < .08 ? 1 : 0 });
        fill.color.set(0xffe6c8); fill.position.set(.3, 1.45, .25); fill.intensity = 1.6 * flick;
        if (t < 19) setCam(V(.42, 1.6, .16).add(handheld(t, .4)), V(-.1, 1.38, 1.15), 46);
        else if (t < 21) setCam(V(-.48, 1.4, .44).add(handheld(t, .25)), V(-.84, 1.36, .31), 36);
        else if (t < 23) setCam(V(.08, 2.02, .62).add(handheld(t, .25)), V(0, 2.3, .02), 32);
        else setCam(V(.3, 1.58, .22).add(handheld(t, .5)), V(.05, 1.52, .95), 34);
      } else if (t < 36) {
        const z = lerp(.75, -2.7, eio(p(t, 27.6, 34.8))); const moving = t > 27.6 && t < 34.8;
        T.position.set(-.2, 0, z); T.rotation.y = PI; walkPose(T, t, moving);
        const aim = t < 30.5 ? V(-1.6, .85, -3.2) : t < 33 ? vlerp(V(-1.6, .85, -3.2), V(1.7, .9, -3.1), eio(p(t, 30.5, 32.5))) : vlerp(V(1.7, .9, -3.1), V(-1.5, .9, -6.5), eio(p(t, 33, 35.5)));
        flash.aim(T, aim, 1);
        setCam(V(.58, 1.9, 1.42).add(handheld(t, .6)), V(-.1, .95, -4.5), 46);
      } else if (t < 39) {
        T.position.set(-2.5, 0, -3.95); T.rotation.y = -PI / 2; walkPose(T, t, false, 1.2);
        flash.aim(T, V(-4.98, 1.5, -4.3), 1, 80);
        const k = eio(p(t, 36, 39));
        setCam(V(-3.95 - k * .2, 1.56, -4.05), V(-4.98, 1.5, -4.32), 34 - k * 4);
      } else if (t < 42) {
        T.position.set(-2.5, 0, -3.95); const turn = eio(p(t, 39.75, 40.25)); T.rotation.y = lerp(-PI / 2, PI / 2 - .3, turn); walkPose(T, t, false, 1.2);
        flash.aim(T, turn < .5 ? V(-4.98, 1.5, -4.3) : V(1.55, .85, -2.9), 1, 80);
        const ring = t > 39.3 && t < 40.2;
        handset.position.y = .12 + (ring ? Math.abs(Math.sin(t * 70)) * .007 : 0); handset.rotation.z = ring ? Math.sin(t * 90) * .04 : 0;
        face(T, { fear: .7 * turn, mouth: .3 * turn });
        fill.position.set(2.0, 1.7, -2.2); fill.color.set(0x9fb4d8); fill.intensity = 1.4;
        setCam(V(2.45, 1.02, -2.15).add(handheld(t, .3)), V(1.55, .84, -2.95), 34);
      } else {
        T.position.set(3.25, 0, -5.4); T.rotation.y = Math.atan2(1.6, -1.1); walkPose(T, t, false, 1.15);
        flash.aim(T, V(4.85, 1.3, -6.5), 1, 70);
        const hit = p(t, 43.1, 43.22) * (1 - p(t, 43.3, 43.6));
        punch.position.y = -.17 - hit * .05;
        const pop = eo(p(t, 43.35, 44.2)); popCard.position.y = .2 + pop * .09; cardMat.emissiveIntensity = .6 * p(t, 43.35, 44) * (.85 + .15 * Math.sin(t * 7));
        glowCard.intensity = 1.2 * p(t, 43.35, 44);
        const k = eio(p(t, 42, 46));
        setCam(V(3.75 + k * .15, 1.5, -5.75 - k * .2).add(handheld(t, .4 + hit * 3)), V(4.9, 1.38, -6.5), 38 - k * 5);
      }
      if (t >= 52) {
        T.position.set(3.7, 0, -6.85); T.rotation.y = -PI / 2 - .15;
        u.arms[0].g.rotation.x = -.55; u.arms[0].g.rotation.z = .3; u.arms[0].el.rotation.x = -1.25;
        u.arms[1].g.rotation.x = -.5; u.arms[1].g.rotation.z = -.22; u.arms[1].el.rotation.x = -.9;
        u.head.rotation.x = .35;
        face(T, { lookY: -.7, fear: .45, mouth: .08, blink: Math.abs(t - 54.4) < .08 ? 1 : 0 });
        T.updateMatrixWorld(true);
        cardOnChest.visible = true; cardOnChest.position.copy(u.torso.localToWorld(V(-.02, 1.08, .36))); cardOnChest.rotation.set(-.75, -PI / 2 - .15, 0, 'YXZ');
        flash.aim(T, V(3.0, .9, -6.9), 1, 35);
        faceFill.position.copy(u.torso.localToWorld(V(0, 1.15, .45))); faceFill.intensity = .9;
        const gx = t > 52.5 && t < 55.6 ? lerp(-.2, 1.2, p(t, 52.5, 55.6)) : null;
        const key = gx === null ? -1 : Math.round(gx * 60); if (key !== glassState) { paintGlass(gx); glassState = key; }
        const k = p(t, 52, 56);
        setCam(V(1.5 + k * .25, 1.5, -6.45).add(handheld(t, .4)), V(3.7, 1.42, -7.25), 36 - k * 4);
      } else if (glassState !== -1) { paintGlass(null); glassState = -1; }
      dust.position.y = Math.sin(t * .3) * .04; dust.rotation.y = t * .004;
      return;
    }
    // 46-52: inserto tarjeta
    show('insert'); scene.fog = null; scene.background = new THREE.Color(0x050608); T.visible = false;
    const st = p(t, 47.6, 47.75); const q = Math.round(st * 10) / 10; if (q !== cardState) { paintCard(q); cardState = q; }
    card.rotation.set(-.05 + Math.sin(t * 29) * .006, Math.sin(t * 1.7) * .03, -.04 + Math.sin(t * 41) * .004);
    const k = p(t, 46, 52);
    setCam(V(60 + Math.sin(t * 37) * .001, 1.2, .46 - k * .1), V(60, 1.19, 0), 34);
  }
  return { root, camera, update, parts: { T, flash, sets, booth, office, doorL, doorR, elLight, elPanel, dust, fill, faceFill, monTex, monMeshes, desks: { d1, d2, d3, d4, d5 }, paintGlass, cardOnChest, officeAmb, glowCard, cardMat, popCard, pointer, boothChair, resetPose, sitPose, setCam, crtScreens, buttons, b13Glow, paintInd, panel, elev, plate, panelT, panelT2, lampL } };
}

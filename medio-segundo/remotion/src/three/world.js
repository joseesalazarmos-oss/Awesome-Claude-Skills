// Baño + "mundo del espejo" (habitación gemela invertida tras el cristal) para "Medio segundo".
import { THREE, RoundedBoxGeometry, V, clamp, lerp, p, eo, eio, hash, M, mesh, ctex, SANS, SERIF } from './lib.js';
import { makeDani, faceD, resetPoseD, brushPose } from './chars.js';

const PI = Math.PI;
const RW = 2.6, RD = 2.8, RH = 2.5;           // ancho, fondo, alto
const MW = .9, MH = .8, MY = 1.62;              // espejo
const tilesT = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#d9dcd8'; x.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { const ox = (r % 2) * 32; const g = x.createLinearGradient(0, r * 32, 0, r * 32 + 32); g.addColorStop(0, '#eef0ec'); g.addColorStop(1, '#d4d7d2'); x.fillStyle = g; x.fillRect(c * 64 + ox - 64 + 2, r * 32 + 2, 60, 28); x.fillRect(c * 64 + ox + 2, r * 32 + 2, 60, 28); } for (let k = 0; k < 60; k++) { const g = x.createRadialGradient(hash(k) * w, hash(k + 1) * h, 0, hash(k) * w, hash(k + 1) * h, 30 + hash(k + 2) * 60); g.addColorStop(0, 'rgba(90,85,60,.10)'); g.addColorStop(1, 'rgba(90,85,60,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } }, [3, 2.5]);
const floorT = () => ctex(256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#1d1f22' : '#cfd1cf'; x.fillRect(i * 32, j * 32, 32, 32); } x.strokeStyle = 'rgba(80,80,80,.5)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } }, [5, 5]);

function buildBathroom(g, mirrorSide) {
  const tile = M(0xffffff, .35, 0, { map: tilesT() });
  const R = {};
  mesh(new THREE.PlaneGeometry(RW, RD), M(0xffffff, .3, 0, { map: floorT() }), [0, 0, RD / 2], null, g).rotation.x = -PI / 2;
  mesh(new THREE.PlaneGeometry(RW, RD), M(0xd8d8d4, .9), [0, RH, RD / 2], null, g).rotation.x = PI / 2;
  mesh(new THREE.PlaneGeometry(RD, RH), tile, [-RW / 2, RH / 2, RD / 2], null, g).rotation.y = PI / 2;
  mesh(new THREE.PlaneGeometry(RD, RH), tile, [RW / 2, RH / 2, RD / 2], null, g).rotation.y = -PI / 2;
  const back = mesh(new THREE.PlaneGeometry(RW, RH), tile, [0, RH / 2, RD], null, g); back.rotation.y = PI;
  // pared del espejo (con hueco)
  const L = (RW - MW) / 2;
  mesh(new THREE.PlaneGeometry(L, RH), tile, [-(MW / 2 + L / 2), RH / 2, 0], null, g);
  mesh(new THREE.PlaneGeometry(L, RH), tile, [(MW / 2 + L / 2), RH / 2, 0], null, g);
  mesh(new THREE.PlaneGeometry(MW, MY - MH / 2), tile, [0, (MY - MH / 2) / 2, 0], null, g);
  mesh(new THREE.PlaneGeometry(MW, RH - MY - MH / 2), tile, [0, (RH + MY + MH / 2) / 2, 0], null, g);
  // marco
  const frame = M(0x2c2a27, .4, .5);
  for (const [w, h, x, y] of [[MW + .08, .04, 0, MY + MH / 2 + .02], [MW + .08, .04, 0, MY - MH / 2 - .02], [.04, MH + .08, -MW / 2 - .02, MY], [.04, MH + .08, MW / 2 + .02, MY]]) mesh(new RoundedBoxGeometry(w, h, .03, 2, .008), frame, [x, y, .015], null, g);
  // mueble y lavabo
  mesh(new RoundedBoxGeometry(1.0, .78, .5, 3, .02), M(0x4a3a2c, .6), [0, .39, .25], null, g);
  mesh(new RoundedBoxGeometry(1.06, .05, .55, 3, .015), M(0xe9e6df, .25), [0, .805, .275], null, g);
  const basin = mesh(new THREE.SphereGeometry(.2, 32, 16, 0, PI * 2, PI / 2, PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xf6f6f3, roughness: .1, clearcoat: 1, side: THREE.DoubleSide }), [0, .83, .3], [1.2, .5, .9], g);
  const chrome = M(0xdfe3e8, .15, 1);
  mesh(new THREE.CylinderGeometry(.018, .022, .16, 16), chrome, [0, .9, .07], null, g);
  const spout = mesh(new THREE.CapsuleGeometry(.012, .12, 6, 10), chrome, [0, .97, .13], null, g); spout.rotation.x = PI / 2 - .2;
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.02, .02, .03, 12), chrome, [s * .09, .845, .07], null, g);
  // vaso con cepillo, jabón, toalla
  mesh(new THREE.CylinderGeometry(.035, .03, .1, 20), new THREE.MeshPhysicalMaterial({ color: 0xbfe0e8, roughness: .1, transmission: .3, transparent: true, opacity: .7 }), [.36, .88, .12], null, g);
  mesh(new THREE.CylinderGeometry(.006, .006, .17, 8), M(0xe05a4a, .4), [.36, .95, .12], null, g).rotation.z = .15;
  mesh(new RoundedBoxGeometry(.09, .03, .06, 2, .012), M(0xd9c79a, .6), [-.38, .845, .12], null, g);
  mesh(new THREE.TorusGeometry(.09, .01, 8, 24), chrome, [-.95, 1.25, .02], null, g);
  mesh(new RoundedBoxGeometry(.24, .5, .04, 2, .02), M(0x6f8fa8, .95), [-.95, 1.05, .05], null, g);
  // aplique de luz sobre el espejo
  mesh(new RoundedBoxGeometry(.6, .06, .08, 2, .02), M(0x2c2a27, .4, .5), [0, MY + MH / 2 + .14, .05], null, g);
  const bulbM = new THREE.MeshStandardMaterial({ color: 0x332a1a, emissive: 0xffd9a0, emissiveIntensity: 1.5 });
  const bulbs = []; for (let i = -1; i <= 1; i++) bulbs.push(mesh(new THREE.SphereGeometry(.035, 16, 12), bulbM, [i * .2, MY + MH / 2 + .1, .1], null, g, false));
  const vanity = new THREE.PointLight(0xffc98a, 3.2, 4.5, 1.7); vanity.position.set(0, MY + MH / 2 + .05, .3); g.add(vanity);
  const key = new THREE.SpotLight(0xffd0a0, 6, 5, .9, .7, 1.5); key.position.set(0, 2.3, .35); key.target.position.set(0, 1.2, .9); key.castShadow = !mirrorSide; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0004; g.add(key, key.target);
  const amb = new THREE.HemisphereLight(0x4a5878, 0x1a1614, .35); g.add(amb);
  const rim = new THREE.PointLight(0x7f9fd8, 1.6, 4, 1.6); rim.position.set(-.6, 2.1, 2.3); g.add(rim);
  const fill = new THREE.PointLight(0xffe2c8, 1.1, 3, 1.8); fill.position.set(.2, 1.35, 1.25); g.add(fill);
  // puerta (pared del fondo) con cerrojo
  const door = new THREE.Group(); door.position.set(.5, 0, RD - .02); door.rotation.y = PI; g.add(door);
  mesh(new RoundedBoxGeometry(.85, 2.05, .05, 2, .01), M(0xe8e4da, .55), [0, 1.025, 0], null, door);
  mesh(new THREE.SphereGeometry(.03, 12, 8), chrome, [.33, 1.0, .04], null, door);
  mesh(new RoundedBoxGeometry(.04, .07, .02, 1, .006), chrome, [.33, 1.12, .04], null, door);
  // ventana (pared derecha) para la luz de la mañana
  const winT = ctex(256, 256, (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#bfe0ff'); gg.addColorStop(1, '#fff3d6'); x.fillStyle = gg; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(hash(i) * w, 0); x.lineTo(hash(i) * w + 20, h); x.stroke(); } });
  const winM = new THREE.MeshBasicMaterial({ map: winT, toneMapped: false, color: 0x101418 });
  const win = mesh(new THREE.PlaneGeometry(.55, .7), winM, [RW / 2 - .01, 1.75, 1.4], null, g, false); win.rotation.y = -PI / 2;
  mesh(new RoundedBoxGeometry(.04, .78, .63, 2, .01), M(0xeeeeee, .5), [RW / 2 - .015, 1.75, 1.4], null, g);
  const sun = new THREE.SpotLight(0xfff0d0, 0, 7, .6, .8, 1.2); sun.position.set(RW / 2 + .3, 2.2, 1.4); sun.target.position.set(-.3, .8, .7); sun.castShadow = !mirrorSide; g.add(sun, sun.target);
  Object.assign(R, { vanity, key, amb, bulbM, sun, winM, door, rim, fill });
  return R;
}

export function createWorld(W, H) {
  const root = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(40, W / H, .02, 60);
  const real = new THREE.Group(); root.add(real);
  const mirror = new THREE.Group(); mirror.scale.z = -1; root.add(mirror);
  const RR = buildBathroom(real, false), MR = buildBathroom(mirror, true);
  const D = makeDani(); real.add(D);
  const faceFill = new THREE.PointLight(0xffe0c4, 0, 2.5, 2); real.add(faceFill);
  const Rf = makeDani(); mirror.add(Rf);
  // cristal: leve reflejo + suciedad + vaho/huellas (canvas)
  const glassT = ctex(512, 456, () => { });
  const paintGlass = (st) => {
    const x = glassT.userData.ctx, w = 512, h = 456; x.clearRect(0, 0, w, h);
    for (let k = 0; k < 30; k++) { x.fillStyle = `rgba(255,255,255,${.02 + hash(k) * .03})`; x.beginPath(); x.arc(hash(k + 3) * w, hash(k + 4) * h, 2 + hash(k) * 6, 0, 7); x.fill(); }
    if (st.fog > 0) {
      x.fillStyle = `rgba(230,236,240,${.75 * st.fog})`; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'destination-out';
      const hand = (cx, cy, s) => {
        x.fillStyle = 'rgba(0,0,0,.82)'; x.strokeStyle = 'rgba(0,0,0,.82)'; x.lineCap = 'round';
        x.beginPath(); x.ellipse(cx, cy, 31 * s, 37 * s, 0, 0, 7); x.fill();
        [[-22, -88, 11], [-7, -100, 11], [8, -96, 10.5], [22, -80, 9.5]].forEach(([dx, dy, lw]) => { x.lineWidth = lw * s * 1.25; x.beginPath(); x.moveTo(cx + dx * .8 * s, cy - 22 * s); x.lineTo(cx + dx * s, cy + dy * s); x.stroke(); });
        x.lineWidth = 12 * s; x.beginPath(); x.moveTo(cx + 22 * s, cy + 6 * s); x.lineTo(cx + 50 * s, cy - 26 * s); x.stroke();
        x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 3 * s;   // gotas que escurren
        for (let k = 0; k < 5; k++) { const dx = (-22 + k * 11) * s, L = (30 + hash(k + cx) * 60) * s; x.beginPath(); x.moveTo(cx + dx, cy + 28 * s); x.lineTo(cx + dx + 2, cy + 28 * s + L); x.stroke(); }
      };
      if (st.hands) { hand(150, 260, 1.1); x.save(); x.translate(362, 260); x.scale(-1, 1); x.translate(-362, -260); hand(362, 260, 1.1); x.restore(); }
      if (st.writing > 0) { x.save(); x.beginPath(); x.rect(0, 0, w * st.writing, h); x.clip(); x.fillStyle = 'rgba(0,0,0,.9)'; x.font = `italic bold 40px ${SERIF}`; x.textAlign = 'center'; x.fillText('NO ME DEJES', w / 2, 120); x.fillText('AQUÍ', w / 2, 168); x.restore(); }
      x.globalCompositeOperation = 'source-over';
    }
    if (st.breath > 0) { const g2 = x.createRadialGradient(w / 2, h * .48, 0, w / 2, h * .48, 70); g2.addColorStop(0, `rgba(235,240,245,${.7 * st.breath})`); g2.addColorStop(1, 'rgba(235,240,245,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h); }
    glassT.needsUpdate = true;
  };
  const glass = mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshPhysicalMaterial({ color: 0xcfe0ea, roughness: .05, metalness: 0, transparent: true, opacity: .14, clearcoat: 1 }), [0, MY, .004], null, root, false);
  const glassOver = mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshStandardMaterial({ map: glassT, transparent: true, roughness: .9, depthWrite: false }), [0, MY, .006], null, root, false);
  // sábana sobre el espejo (rep. 5)
  const sheetG = new THREE.PlaneGeometry(1.1, 1.0, 20, 20); { const pos = sheetG.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, .02 * Math.sin(pos.getX(i) * 18) * (0.5 - pos.getY(i))); sheetG.computeVertexNormals(); }
  const sheet = mesh(sheetG, M(0xe8e6e0, .95, 0, { side: THREE.DoubleSide }), [0, MY, .04], null, root); sheet.visible = false;
  let glassKey = '';
  function setGlass(st) { const k = JSON.stringify(st); if (k !== glassKey) { paintGlass(st); glassKey = k; } }
  function lights({ on = 1, flick = 1, morning = 0 }) {
    for (const R of [RR, MR]) {
      R.vanity.intensity = 3.2 * on * flick; R.key.intensity = 6 * on * flick; R.bulbM.emissiveIntensity = 1.5 * on * flick;
      R.amb.intensity = .35 * (on ? 1 : .25) + morning * .9; R.amb.color.set(morning ? 0xdfe8ff : 0x4a5878);
      R.rim.intensity = 1.6 * (on ? 1 : .35); R.fill.intensity = 1.1 * on * flick;
      R.sun.intensity = 40 * morning; R.winM.color.set(morning ? 0xffffff : 0x101418);
    }
  }
  function setCam(pos, look, fov = 40) { camera.position.copy(pos); camera.lookAt(look); camera.fov = fov; camera.updateProjectionMatrix(); }

  // ---------- DORMITORIO (x = 20) ----------
  const bed = new THREE.Group(); bed.position.set(20, 0, 0); root.add(bed);
  const woodT = ctex(256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = ['#3a2a20', '#33241b', '#40302a', '#2e2119'][i % 4]; x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, i * 32, w, 2); } }, [4, 4]);
  mesh(new THREE.PlaneGeometry(4, 4), M(0xffffff, .7, 0, { map: woodT }), [0, 0, 0], null, bed).rotation.x = -PI / 2;
  const bw = M(0x3a4150, .95);
  mesh(new THREE.PlaneGeometry(4, 2.6), bw, [0, 1.3, -1.9], null, bed);
  mesh(new THREE.PlaneGeometry(4, 2.6), bw, [-2, 1.3, 0], null, bed).rotation.y = PI / 2;
  mesh(new THREE.PlaneGeometry(4, 2.6), bw, [2, 1.3, 0], null, bed).rotation.y = -PI / 2;
  mesh(new THREE.PlaneGeometry(4, 4), M(0x2a2e36, .9), [0, 2.6, 0], null, bed).rotation.x = PI / 2;
  mesh(new RoundedBoxGeometry(1.6, .3, 2.1, 3, .03), M(0x2b2420, .7), [.3, .17, -.8], null, bed);
  mesh(new RoundedBoxGeometry(1.5, .2, 2.0, 4, .06), M(0xd8d6d0, .9), [.3, .42, -.8], null, bed);
  mesh(new RoundedBoxGeometry(1.52, .12, 1.3, 4, .06), M(0x3e5068, .95), [.3, .54, -.45], null, bed);
  mesh(new RoundedBoxGeometry(1.6, 1.0, .08, 3, .02), M(0x2b2420, .7), [.3, .7, -1.85], null, bed);
  mesh(new RoundedBoxGeometry(.6, .16, .35, 4, .07), M(0xe8e6e0, .95), [.3, .6, -1.6], null, bed);
  mesh(new RoundedBoxGeometry(.45, .55, .4, 3, .02), M(0x2b2420, .7), [1.45, .275, -1.55], null, bed);
  // puerta entreabierta (pared del fondo, izquierda) con pasillo oscuro
  mesh(new THREE.PlaneGeometry(.9, 2.1), new THREE.MeshBasicMaterial({ color: 0x050608 }), [-1.05, 1.05, -1.89], null, bed, false);
  for (const [w2, h2, x2, y2] of [[1.02, .07, -1.05, 2.13], [.07, 2.16, -1.53, 1.06], [.07, 2.16, -.57, 1.06]]) mesh(new RoundedBoxGeometry(w2, h2, .08, 2, .01), M(0x8a8478, .6), [x2, y2, -1.87], null, bed);
  const doorLeaf = mesh(new RoundedBoxGeometry(.85, 2.05, .04, 2, .01), M(0x8a8478, .6), [-.62, 1.03, -1.55], null, bed); doorLeaf.rotation.y = -1.1;
  // ventana con luna
  const moonWin = mesh(new THREE.PlaneGeometry(.8, 1.0), new THREE.MeshBasicMaterial({ color: 0x5a7099, toneMapped: false }), [1.99, 1.5, -.3], null, bed, false); moonWin.rotation.y = -PI / 2;
  const moon = new THREE.SpotLight(0x8fa8ff, 28, 7, .8, .8, 1.2); moon.position.set(2.3, 1.8, -.3); moon.target.position.set(-.3, .5, .2); bed.add(moon, moon.target);
  bed.add(new THREE.HemisphereLight(0x3a4870, 0x0a0a0c, .7));
  // teléfono
  const phone = new THREE.Group(); bed.add(phone);
  mesh(new RoundedBoxGeometry(.078, .16, .009, 3, .008), new THREE.MeshPhysicalMaterial({ color: 0x15161a, roughness: .3, metalness: .6, clearcoat: 1 }), [0, 0, 0], null, phone);
  const screenM = new THREE.MeshBasicMaterial({ color: 0x0a0b0d, toneMapped: false });
  const screen = mesh(new THREE.PlaneGeometry(.07, .15), screenM, [0, 0, .0047], null, phone, false);
  const screenL = new THREE.PointLight(0xbcd0ff, 0, 1.6, 1.6); phone.add(screenL); screenL.position.set(0, 0, .15);
  const Dp = makeDani(); bed.add(Dp); Dp.visible = false;   // Dani en el dormitorio
  const Rd = makeDani(); bed.add(Rd); Rd.visible = false;   // "el otro" en la puerta
  // mundo de la pantalla negra: una cara que refleja (x = 60)
  const pw = new THREE.Group(); pw.position.set(60, 0, 0); root.add(pw);
  const Rp = makeDani(); pw.add(Rp); Rp.userData.brush.visible = false;
  const pwKey = new THREE.PointLight(0xa8b8d8, 3, 2, 1.6); pwKey.position.set(.25, 1.75, .6); pw.add(pwKey);
  pw.add(new THREE.HemisphereLight(0x303848, 0x000000, .15));
  const pcam = new THREE.PerspectiveCamera(30, .07 / .15, .02, 10); pcam.position.set(60, 1.58, .78); pcam.lookAt(60, 1.565, 0);
  const rt = new THREE.WebGLRenderTarget(280, 600); rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.repeat.x = -1;
  function renderPhone(gl, scene) { if (!gl) return; gl.setRenderTarget(rt); gl.render(scene, pcam); gl.setRenderTarget(null); }
  return { root, camera, faceFill, D, Rf, real, mirror, setGlass, lights, setCam, sheet, glass, faceD, resetPoseD, brushPose,
    bed, phone, screen, screenM, screenL, Dp, Rd, pw, Rp, pcam, rt, renderPhone };
}

// Mundo 3D del episodio 3 ("Horas extra"). Reutiliza la cabina, la oficina y a Tomás del episodio 2
// y añade: archivo, expediente de Elena, café humeante, pasillo y el doble de Tomás en la CAM 13.
import { THREE, RoundedBoxGeometry, V, clamp, lerp, p, eo, eio, pulse, hash, vlerp, SANS, SERIF, MONO, M, mesh, ctex, grains, makeHand, makeTomas, face, makeChair, makeGhost, ghostAlpha, walkPose, handheld } from './lib.js';
import { createWorld as createEp2World, resetPose, sitPose } from './ep2world.js';

const PI = Math.PI;

export function createWorld(W, H) {
  const base = createEp2World(W, H);
  const { root, camera } = base, P = base.parts, T = P.T, flash = P.flash, setCam = P.setCam;
  const sets = { booth: P.booth, office: P.office };
  P.sets.insert.visible = false;

  // =============== ARCHIVO ===============
  const arch = new THREE.Group(); arch.position.set(-40, 0, 0); root.add(arch); sets.arch = arch;
  const conc = ctex(256, 256, (x, w, h) => { x.fillStyle = '#5d5a54'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${hash(i) > .5 ? '0,0,0' : '255,255,255'},.06)`; x.fillRect(hash(i + 1) * w, hash(i + 2) * h, 3, 3); } }, [6, 8]);
  mesh(new THREE.PlaneGeometry(6, 9), M(0xffffff, .9, 0, { map: conc }), [0, 0, -4], null, arch).rotation.x = -PI / 2;
  const awall = M(0x3e4640, .9);
  mesh(new THREE.PlaneGeometry(9, 3), awall, [-3, 1.5, -4], null, arch).rotation.y = PI / 2;
  mesh(new THREE.PlaneGeometry(9, 3), awall, [3, 1.5, -4], null, arch).rotation.y = -PI / 2;
  mesh(new THREE.PlaneGeometry(6, 3), awall, [0, 1.5, -8.5], null, arch);
  mesh(new THREE.PlaneGeometry(6, 9), M(0x2a2c2a, .9), [0, 3, -4], null, arch).rotation.x = PI / 2;
  const LABELS = ['CONTABILIDAD 1985', 'NÓMINAS 1986', 'PERSONAL 1985', 'PERSONAL 1986', 'MANTENIM. 1984', 'FACTURAS 1987', 'CORRESP. 1986', 'ARCHIVO 1983'];
  const labTex = LABELS.map(l => ctex(256, 96, (x, w, h) => { x.fillStyle = '#e2d7b8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#555'; x.lineWidth = 3; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#222'; x.font = `bold 26px ${MONO}`; x.textAlign = 'center'; x.fillText(l, w / 2, 60); }));
  const targetLab = ctex(256, 96, (x, w, h) => { x.fillStyle = '#efe4c2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a1010'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#5a0c0c'; x.font = `bold 28px ${MONO}`; x.textAlign = 'center'; x.fillText('PERSONAL 1987', w / 2, 62); });
  const cardboard = M(0x9a7650, .9), metal = M(0x6a6e72, .45, .6);
  let targetBox = null;
  for (const side of [-1, 1]) {
    const sx = side * 1.35;
    for (const z of [-1.2, -7.0]) for (const dx of [-.3, .3]) mesh(new THREE.BoxGeometry(.04, 2.3, .04), metal, [sx + dx, 1.15, z], null, arch);
    for (let s = 0; s < 5; s++) {
      const y = .15 + s * .5;
      mesh(new THREE.BoxGeometry(.62, .025, 5.85), metal, [sx, y, -4.1], null, arch);
      for (let k = 0; k < 13; k++) {
        const z = -1.5 - k * .43, isT = side === 1 && s === 2 && k === 7;
        if (!isT && hash(side * 31 + s * 7 + k) < .12) continue;
        const b = mesh(new RoundedBoxGeometry(.5, .3, .38, 2, .015), cardboard, [sx, y + .165, z], null, arch);
        const l = mesh(new THREE.PlaneGeometry(.26, .095), M(0xffffff, .85, 0, { map: isT ? targetLab : labTex[Math.floor(hash(side + s * 13 + k * 3) * LABELS.length)] }), [sx - side * .252, y + .18, z], null, arch, false);
        l.rotation.y = -side * PI / 2;
        if (isT) targetBox = { b, l, y: y + .165, z };
      }
    }
  }
  const folder = mesh(new RoundedBoxGeometry(.04, .24, .32, 1, .006), M(0xc9a45c, .85), [1.35, targetBox.y + .02, targetBox.z], null, arch);
  const archAmb = new THREE.HemisphereLight(0x4a5a58, 0x101010, .7); arch.add(archAmb);
  const dustG = new THREE.BufferGeometry(), dp = []; for (let i = 0; i < 1200; i++) dp.push((hash(i * 3) - .5) * 4, .2 + hash(i + 9) * 2.6, -.5 - hash(i + 33) * 7.5);
  dustG.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  const dustTex = ctex(32, 32, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
  const archDust = new THREE.Points(dustG, new THREE.PointsMaterial({ size: .014, map: dustTex, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xc8b48c })); arch.add(archDust);

  // =============== EXPEDIENTE (inserto) ===============
  const ins = new THREE.Group(); ins.position.set(90, 0, 0); root.add(ins); sets.ins = ins;
  const fileT = ctex(1100, 800, () => { });
  const paintFile = (stamp) => {
    const x = fileT.userData.ctx, w = 1100, h = 800;
    x.fillStyle = '#ece3c8'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 10; k++) { const g = x.createRadialGradient(hash(k + 70) * w, hash(k + 71) * h, 0, hash(k + 70) * w, hash(k + 71) * h, 200); g.addColorStop(0, 'rgba(150,115,60,.16)'); g.addColorStop(1, 'rgba(150,115,60,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    // foto
    const px = 60, py = 120, pw = 300, ph = 380;
    x.fillStyle = '#fff'; x.fillRect(px - 12, py - 12, pw + 24, ph + 24);
    x.save(); x.beginPath(); x.rect(px, py, pw, ph); x.clip();
    const bg = x.createLinearGradient(0, py, 0, py + ph); bg.addColorStop(0, '#9a9a9a'); bg.addColorStop(1, '#5e5e5e'); x.fillStyle = bg; x.fillRect(px, py, pw, ph);
    x.fillStyle = '#d8d8d8'; x.beginPath(); x.moveTo(px + 20, py + ph); x.quadraticCurveTo(px + pw / 2, py + 250, px + pw - 20, py + ph); x.fill();
    x.fillStyle = '#ececec'; x.beginPath(); x.moveTo(px + 120, py + 300); x.lineTo(px + 150, py + 345); x.lineTo(px + 180, py + 300); x.fill();
    x.fillStyle = '#1c1c1c'; for (let i = 0; i < 46; i++) { const a = i / 46 * PI * 2; x.beginPath(); x.arc(px + 150 + Math.cos(a) * 88, py + 165 + Math.sin(a) * 104 - 10, 34 + hash(i) * 14, 0, 7); x.fill(); }
    x.fillStyle = '#c4c4c4'; x.beginPath(); x.ellipse(px + 150, py + 175, 62, 82, 0, 0, 7); x.fill();
    x.fillStyle = '#1c1c1c'; x.beginPath(); x.ellipse(px + 150, py + 112, 70, 34, 0, PI, 0); x.fill();
    x.fillStyle = '#3a3a3a'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(px + 150 + s * 24, py + 168, 9, 5, 0, 0, 7); x.fill(); }
    x.fillStyle = '#6a6a6a'; x.beginPath(); x.ellipse(px + 150, py + 222, 18, 5, 0, 0, 7); x.fill();
    x.fillStyle = '#9a9a9a'; x.fillRect(px + 146, py + 175, 6, 26);
    x.globalAlpha = .25; x.drawImage(grains[4], px, py, pw, ph); x.globalAlpha = 1; x.restore();
    x.fillStyle = '#8a8f96'; x.fillRect(px + 200, py - 30, 18, 70); // clip
    // texto
    x.fillStyle = '#222'; x.font = `bold 34px ${MONO}`; x.fillText('EXPEDIENTE DE PERSONAL', 420, 90); x.font = `20px ${MONO}`; x.fillText('TORRE ÁBACO, S.A.  ·  Nº 0413', 420, 122);
    const rows = [['NOMBRE', 'ELENA RUIZ SANTOS'], ['PUESTO', 'Auxiliar administrativa'], ['PLANTA', '13'], ['TURNO', 'NOCHE  (22:00 – 06:00)'], ['ALTA', '02-03-1981'], ['OBSERV.', 'No fichó la salida el 13-10-87.']];
    rows.forEach(([k, v], i) => { const y = 200 + i * 70; x.fillStyle = '#6a5a4a'; x.font = `bold 20px ${MONO}`; x.fillText(k, 420, y); x.fillStyle = '#1b2a6a'; x.font = `28px ${MONO}`; x.fillText(v, 560, y); x.strokeStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.moveTo(420, y + 16); x.lineTo(w - 50, y + 16); x.stroke(); });
    if (stamp > 0) { x.save(); x.globalAlpha = .85 * stamp; x.translate(640, 690); x.rotate(-.12); x.strokeStyle = '#b3141a'; x.fillStyle = '#b3141a'; x.lineWidth = 6; x.strokeRect(-230, -52, 460, 92); x.font = `bold 44px ${MONO}`; x.textAlign = 'center'; x.fillText('DESAPARECIDA', 0, -2); x.font = `bold 26px ${MONO}`; x.fillText('13 - 10 - 1987', 0, 32); x.restore(); }
    fileT.needsUpdate = true;
  };
  paintFile(0); let fileState = -1;
  const sheet = mesh(new THREE.PlaneGeometry(.44, .32, 20, 12), M(0xffffff, .85, 0, { map: fileT, side: THREE.DoubleSide }), [0, 1.2, 0], null, ins);
  { const pos = sheet.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, -.02 * (pos.getX(i) / .22) ** 2); sheet.geometry.computeVertexNormals(); }
  mesh(new RoundedBoxGeometry(.48, .36, .006, 2, .003), M(0xc9a45c, .85), [0, 1.19, -.025], null, ins);
  const fSkin = new THREE.MeshPhysicalMaterial({ color: 0xe3a17f, roughness: .5, sheen: .5, sheenColor: new THREE.Color(0xffc2a0) });
  for (const s of [-1, 1]) {
    const h = makeHand(fSkin, s, 1); h.scale.setScalar(1.2); h.position.set(s * .26, 1.12, -.045); h.rotation.set(0, 0, -s * (PI / 2 - .3)); ins.add(h);
    mesh(new THREE.CapsuleGeometry(.013, .04, 6, 10), fSkin, [s * .225, 1.12, .012], null, ins).rotation.z = s * .5;
    const sl = mesh(new THREE.CapsuleGeometry(.055, .28, 8, 16), M(0x86a6d6, .82), [s * .42, .96, -.1], null, ins); sl.rotation.z = s * .95;
  }
  const insKey = new THREE.SpotLight(0xffe2b0, 7, 4, .7, .7, 1.5); insKey.position.set(-.35, 1.05, .75); insKey.target.position.set(0, 1.2, 0); insKey.castShadow = true; ins.add(insKey, insKey.target);
  ins.add(new THREE.HemisphereLight(0x2a3550, 0x050505, .3));
  mesh(new THREE.PlaneGeometry(8, 8), M(0x0b0d12, .9), [0, 1, -1.5], null, ins);

  // =============== CAFÉ Y NOTA (en la cabina) ===============
  const coffee = new THREE.Group(); coffee.position.set(-1.68, .815, .62); P.booth.add(coffee);
  const cer = new THREE.MeshPhysicalMaterial({ color: 0xf2eee6, roughness: .25, clearcoat: .8 });
  mesh(new THREE.CylinderGeometry(.045, .04, .1, 28, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xf2eee6, roughness: .25, clearcoat: .8, side: THREE.DoubleSide }), [0, .05, 0], null, coffee);
  mesh(new THREE.CircleGeometry(.04, 24), M(0x2a1608, .2), [0, .085, 0], null, coffee, false).rotation.x = -PI / 2;
  mesh(new THREE.CylinderGeometry(.04, .04, .005, 24), cer, [0, .0025, 0], null, coffee);
  const hdl = mesh(new THREE.TorusGeometry(.025, .007, 10, 20, PI), cer, [.045, .05, 0], null, coffee); hdl.rotation.z = -PI / 2;
  mesh(new THREE.CylinderGeometry(.09, .09, .006, 28), cer, [0, -.0, 0], null, coffee);
  const noteT = ctex(400, 260, (x, w, h) => { x.fillStyle = '#f4ecd2'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,120,200,.35)'; for (let i = 60; i < h; i += 36) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } x.fillStyle = '#1d2a6a'; x.font = `italic 34px ${SERIF}`; x.fillText('Para el turno', 30, 92); x.fillText('de noche.', 60, 136); x.font = `italic bold 40px ${SERIF}`; x.fillText('— E.', 230, 210); });
  const note = mesh(new THREE.PlaneGeometry(.16, .104), M(0xffffff, .9, 0, { map: noteT }), [-1.62, .84, .42], null, P.booth, false); note.rotation.set(-PI / 2, 0, PI / 2 - .25);
  const steamTex = ctex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const steam = [];
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.06, .06), new THREE.MeshBasicMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0, color: 0xe8e2d8 })); P.booth.add(m); steam.push(m); }
  const mugL = new THREE.PointLight(0xffc880, 0, 1.2, 2); mugL.position.set(-1.55, 1.05, .62); P.booth.add(mugL);

  // =============== PASILLO ===============
  const hall = new THREE.Group(); hall.position.set(80, 0, 0); root.add(hall); sets.hall = hall;
  const HL = 30;
  const tiles = ctex(512, 512, (x, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#8d929c' : '#7c818b'; x.fillRect(i * 128, j * 128, 128, 128); } x.strokeStyle = 'rgba(30,30,35,.6)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); } }, [2, HL / 2]);
  mesh(new THREE.PlaneGeometry(4, HL), M(0xffffff, .22, 0, { map: tiles }), [0, 0, -HL / 2], null, hall).rotation.x = -PI / 2;
  const hwall = ctex(512, 512, (x, w, h) => { x.fillStyle = '#7c8799'; x.fillRect(0, 0, w, h); x.fillStyle = '#4f586a'; x.fillRect(0, h * .66, w, h * .34); x.fillStyle = '#9aa4b4'; x.fillRect(0, h * .64, w, 10); }, [HL / 3, 1]);
  const hwM = M(0xffffff, .8, 0, { map: hwall });
  mesh(new THREE.PlaneGeometry(HL, 3), hwM, [-2, 1.5, -HL / 2], null, hall).rotation.y = PI / 2;
  mesh(new THREE.PlaneGeometry(HL, 3), hwM, [2, 1.5, -HL / 2], null, hall).rotation.y = -PI / 2;
  mesh(new THREE.PlaneGeometry(4, HL), M(0xc9cdd4, .9), [0, 3, -HL / 2], null, hall).rotation.x = PI / 2;
  mesh(new THREE.PlaneGeometry(4, 3), M(0x3a4252, .8), [0, 1.5, -HL], null, hall);
  for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1, z = -3 - i * 4.5; const d = new THREE.Group(); d.position.set(side * 1.97, 0, z); d.rotation.y = -side * PI / 2; hall.add(d); mesh(new RoundedBoxGeometry(1.0, 2.1, .06, 2, .02), M(0x5e4130, .55), [0, 1.05, 0], null, d); mesh(new THREE.SphereGeometry(.04, 12, 8), M(0xd8b450, .25, .9), [.38, 1.0, .05], null, d); }
  const hLights = [];
  for (let i = 0; i < 6; i++) { const z = -3 - i * 4.4; const pm = new THREE.MeshStandardMaterial({ color: 0x222831, emissive: 0xdfe9ff, emissiveIntensity: 0 }); mesh(new RoundedBoxGeometry(1.3, .05, .45, 2, .015), pm, [0, 2.97, z], null, hall, false); const l = new THREE.PointLight(0xdfe8ff, 0, 9, 1.7); l.position.set(0, 2.7, z); hall.add(l); hLights.push({ pm, l }); }
  hall.add(new THREE.HemisphereLight(0x3a4a78, 0x0a0b10, .5));
  const G = makeGhost(); hall.add(G); G.position.set(0, 0, -24);

  // =============== DOBLE DE TOMÁS (planta 13) ===============
  const T2 = makeTomas(); P.office.add(T2); resetPose(T2); T2.userData.fl.visible = false; T2.userData.th.visible = false;
  T2.position.set(-2, -.24, -2.2); T2.rotation.y = PI; sitPose(T2);
  T2.userData.arms.forEach(a => { a.g.rotation.x = -.85; a.el.rotation.x = -.9; });
  const glowEyes = [];
  T2.userData.eyes.forEach(e => { const m = mesh(new THREE.SphereGeometry(.0105, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), [0, 0, .021], null, e.look, false); m.visible = false; glowEyes.push(m); });
  const deskLamp = new THREE.PointLight(0xffd8a0, 0, 5, 1.6); deskLamp.position.set(-1.7, 1.6, -2.6); P.office.add(deskLamp);
  const cctv = new THREE.PerspectiveCamera(52, 512 / 300, .05, 60); cctv.position.set(1.6, 2.55, -.6); cctv.lookAt(-2, .95, -3.0);
  const rt = new THREE.WebGLRenderTarget(512, 300);
  const monOrig = P.monMeshes[3].material.map;

  // =============== UPDATE ===============
  function show(name) {
    P.booth.visible = name === 'booth'; P.office.visible = name === 'office' || name === 'booth'; arch.visible = name === 'arch'; ins.visible = name === 'ins'; hall.visible = name === 'hall';
    P.sets.insert.visible = false; T.visible = true; flash.off(); P.fill.intensity = 0; P.faceFill.intensity = 0; P.pointer.visible = false; P.cardOnChest.visible = false;
    mugL.intensity = 0; deskLamp.intensity = 0; P.officeAmb.intensity = .35; G.visible = false;
  }
  function animSteam(t) {
    steam.forEach((m, i) => { const life = 2.4, ph = ((t + i * (life / steam.length)) % life) / life; m.position.set(-1.68 + Math.sin(ph * 5 + i) * .03 * ph, .9 + ph * .35, .62 + Math.cos(ph * 4 + i * 2) * .025 * ph); m.scale.setScalar(.6 + ph * 2.2); m.material.opacity = .6 * Math.sin(ph * PI); m.quaternion.copy(camera.quaternion); });
  }
  function cctvRender(gl, scene) {
    if (!gl) return;
    const prevFog = scene.fog, prevBg = scene.background, bv = P.booth.visible;
    P.booth.visible = false; P.office.visible = true; scene.fog = new THREE.FogExp2(0x0d0c0b, .045);
    P.officeAmb.intensity = 2.4; deskLamp.intensity = 5;
    gl.setRenderTarget(rt); gl.render(scene, cctv); gl.setRenderTarget(null);
    P.booth.visible = bv; scene.fog = prevFog; scene.background = prevBg; P.officeAmb.intensity = .35;
  }

  function update(t, scene, gl) {
    resetPose(T); P.monMeshes[3].material.map = monOrig; P.monMeshes[3].material.color.set(0x9a9a9a);
    T2.userData.head.rotation.set(0, 0, 0); glowEyes.forEach(e => e.visible = false);
    if (t < 5 || t >= 55) { show('none'); T.visible = false; return; }
    if (t < 14) {
      show('arch'); scene.background = new THREE.Color(0); scene.fog = new THREE.FogExp2(0x0a0b0a, .05);
      const u = T.userData;
      if (t < 10) {
        const z = lerp(-.4, -4.0, eio(p(t, 5.2, 9.6))); T.position.set(-40.15, 0, z); T.rotation.y = PI; walkPose(T, t, t > 5.2 && t < 9.6);
        u.head.rotation.y = -.4 * Math.sin(t * .9);
        const aim = V(-40 + 1.1, 1.0 + Math.sin(t * .7) * .4, z - 1.6 - Math.sin(t * 1.3) * .6);
        flash.aim(T, aim, 1, 110); P.fill.color.set(0x7f95b8); P.fill.position.set(-40.4, 2.1, z + 1.3); P.fill.intensity = 1.4;
        setCam(V(-40.55, 1.85, z + 2.4).add(handheld(t, .6)), V(-39.9, 1.1, z - 3), 44);
      } else {
        T.position.set(-40.15, 0, -4.35); T.rotation.y = PI / 2 + .25; walkPose(T, t, false, 1.2);
        const pull = eo(p(t, 12, 13.6)); folder.position.x = 1.35 - pull * .45; folder.rotation.z = pull * .15;
        flash.aim(T, V(-40 + 1.12, targetBox.y + .05, targetBox.z), 1, 60);
        const k = eio(p(t, 10, 14));
        setCam(V(-39.55 + k * .25, 1.3, -4.2 - k * .05).add(handheld(t, .4)), V(-38.65, targetBox.y + .05, targetBox.z), 34 - k * 6);
      }
      archDust.position.y = Math.sin(t * .3) * .05;
      return;
    }
    if (t < 22) {
      show('ins'); scene.fog = null; scene.background = new THREE.Color(0x050608); T.visible = false;
      const st = p(t, 17.6, 17.72); const q = Math.round(st * 10) / 10; if (q !== fileState) { paintFile(q); fileState = q; }
      sheet.rotation.set(-.06 + Math.sin(t * 27) * .004, Math.sin(t * 1.4) * .03, .02 + Math.sin(t * 39) * .003);
      const k = p(t, 14, 22);
      setCam(V(90 + Math.sin(t * .5) * .02, 1.18, .74 - k * .12), V(90 - .02 * k, 1.14, 0), 34);
      return;
    }
    if (t < 30 || t >= 38) {
      show('booth'); scene.fog = null; scene.background = new THREE.Color(0);
      animSteam(t); mugL.intensity = .6;
      const u = T.userData;
      if (t < 30) {
        T.position.set(29.05, 0, .95); T.rotation.y = -PI / 2 - .2; walkPose(T, t, false, .2);
        u.arms[1].g.rotation.x = -.15; u.fl.visible = false;
        if (t < 26) {
          const k = eio(p(t, 22, 26));
          setCam(V(28.72 - k * .12, 1.12 - k * .08, 1.0), V(28.3, .86, .48), 36);
        } else {
          const talk = (t > 25.4 && t < 27.4) ? .2 + .35 * Math.abs(Math.sin(t * 13)) : 0;
          u.head.rotation.x = .3;
          face(T, { lookY: -.5, lookX: -.2, mouth: talk, fear: .3, blink: Math.abs(t - 28.3) < .08 ? 1 : 0 });
          setCam(V(28.2, 1.5, 1.55).add(handheld(t, .5)), V(29.0, 1.42, .95), 34);
        }
      } else {
        T.position.set(29.26, -.24, .17); T.rotation.y = -PI / 2; sitPose(T); u.fl.visible = false;
        u.arms[0].g.rotation.x = -.8; u.arms[0].el.rotation.x = -1.0; u.arms[1].g.rotation.x = -.75; u.arms[1].el.rotation.x = -.95;
        // CAM 13 en vivo
        const live = t > 39.4;
        if (t > 38.6 && t < 39.4) { P.monMeshes[3].material.map = P.monTex[3]; P.monMeshes[3].material.color.setScalar(hash(Math.floor(t * 20)) > .5 ? 1.4 : .3); }
        if (live || t >= 42) {
          const turn = eio(p(t, 44, 47.4));
          T2.userData.head.rotation.y = -2.0 * turn; T2.userData.head.rotation.x = -.1 * turn;
          glowEyes.forEach(e => e.visible = t > 47.3);
          face(T2, { fear: 0, blink: 0, lookX: 0 });
        }
        if (t < 42) {
          cctvRender(gl, scene); P.monMeshes[3].material.map = rt.texture; P.monMeshes[3].material.color.set(0xa8e0b8);
          face(T, { lookX: -.3, fear: .25 * p(t, 39.4, 41) });
          setCam(V(29.95, 1.55, .85).add(handheld(t, .4)), V(27.6, 1.5, -.25), 40);
        } else if (t < 50) {
          show('office'); scene.fog = new THREE.FogExp2(0x0d0c0b, .045); T.visible = false;
          P.officeAmb.intensity = 2.4; deskLamp.intensity = 5;
          const k = p(t, 42, 50); const zoom = 52 - eio(k) * 30;
          camera.position.copy(cctv.position); camera.lookAt(V(-2, .95 + eio(k) * .5, -3.0 + eio(k) * .8)); camera.fov = zoom; camera.updateProjectionMatrix();
        } else {
          monOrig && (P.monMeshes[3].material.map = monOrig);
          P.faceFill.intensity = 0; T.updateMatrixWorld(true); const hc = u.fc.getWorldPosition(new THREE.Vector3());
          const talk = (t > 51.4 && t < 53.2) ? .15 + .3 * Math.abs(Math.sin(t * 12)) : 0;
          face(T, { fear: 1, mouth: Math.max(.25, talk), blink: Math.abs(t - 54) < .07 ? 1 : 0 });
          setCam(V(hc.x - .85 + p(t, 50, 55) * .15, hc.y + .03, hc.z + .14 + Math.sin(t * 50) * .002), V(hc.x, hc.y - .01, hc.z), 27);
        }
      }
      return;
    }
    // 30-38 pasillo
    show('hall'); scene.background = new THREE.Color(0); scene.fog = new THREE.FogExp2(0x03050a, .04);
    const ons = [31.2, 31.9, 32.6, 33.3, 34.0, 34.7];
    hLights.forEach((L, i) => {
      let on = t > ons[i] ? 1 : 0; if (t > ons[i] && t < ons[i] + .35) on = hash(Math.floor(t * 25) + i) > .5 ? 1 : .1;
      if (t > 37.6) on = 0;
      L.l.intensity = 7 * on; L.pm.emissiveIntensity = 2.2 * on;
    });
    const z = lerp(-.6, -4.2, eio(p(t, 30.2, 34.3))); T.position.set(80.2, 0, z); T.rotation.y = PI; walkPose(T, t, t > 30.2 && t < 34.3);
    const ga = t > 35.8 && t < 37.6 ? p(t, 35.8, 36.6) : 0; G.visible = ga > 0; ghostAlpha(G, ga * .85, ga);
    flash.aim(T, V(80, .5, z - 6), t > 37.6 ? 0 : 1, 70);
    face(T, { fear: .5 * p(t, 34.3, 35), mouth: (t > 34.6 && t < 35.4) ? .3 : 0 });
    const push = p(t, 34.3, 38);
    setCam(V(80.85, 1.85, z + 2.4 - push * .5).add(handheld(t, 1 + push)), V(79.9, 1.35, z - 8), 42 - push * 6);
  }
  return { root, camera, update };
}

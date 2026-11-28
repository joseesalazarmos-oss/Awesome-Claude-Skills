// Mundo 3D del episodio 5 ("Fin de turno"). Reutiliza la planta 13 del ep. 2, el libro y a Elena del ep. 4.
import { THREE, RoundedBoxGeometry, V, clamp, lerp, p, eo, eio, pulse, hash, vlerp, SANS, SERIF, MONO, M, mesh, ctex, makeHand, face, ghostAlpha, walkPose, handheld } from './lib.js';
import { createWorld as createEp4World } from './ep4world.js';
import { resetPose } from './ep2world.js';

const PI = Math.PI;

export function createWorld(W, H) {
  const base = createEp4World(W, H);
  const { root, camera } = base, Q = base.parts, P = Q.P, T = P.T, flash = P.flash, setCam = P.setCam, G = Q.G;
  const office = P.office;

  // ---------- tarjeta de Elena en el casillero (brilla) ----------
  const eCardT = ctex(128, 128, x => { x.fillStyle = '#e6dcbc'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#3a1d2a'; x.font = `bold 22px ${MONO}`; x.textAlign = 'center'; x.fillText('E. RUIZ', 64, 50); x.font = `16px ${MONO}`; x.fillText('Nº 0413', 64, 80); });
  const eCardMat = new THREE.MeshStandardMaterial({ map: eCardT, emissive: 0xffe0a0, emissiveMap: eCardT, emissiveIntensity: .5, side: THREE.DoubleSide });
  const eCard = mesh(new THREE.PlaneGeometry(.09, .09), eCardMat, [4.9, 1.55, -5.88], null, office, false); eCard.rotation.y = -PI / 2;
  const handCard = mesh(new THREE.PlaneGeometry(.09, .17), eCardMat, [0, 0, 0], null, root, false);
  const cardGlow = new THREE.PointLight(0xffd98a, 0, 1.4, 2); office.add(cardGlow);

  // ---------- sonrisa de Elena ----------
  const smile = mesh(new THREE.TorusGeometry(.019, .0032, 8, 20, PI), new THREE.MeshStandardMaterial({ color: 0x6a3038, roughness: .6, transparent: true }), [0, -.07, .113], null, Q.gHead, false);
  smile.rotation.z = PI; smile.visible = false;
  const hairCap = Q.gHead.children.find(c => c.geometry && c.geometry.parameters && Math.abs((c.geometry.parameters.thetaLength || 0) - PI * .56) < .01);
  const gMats = G.userData.mats; const skinG = gMats[0]; const skinCold = skinG.color.clone(), skinWarm = new THREE.Color(0xe2b494);

  // ---------- luz del amanecer en el ascensor + partículas ----------
  const dawnL = new THREE.PointLight(0xffb060, 0, 14, 1.4); dawnL.position.set(0, 1.6, .6); office.add(dawnL);
  const motesG = new THREE.BufferGeometry(), mp = []; for (let i = 0; i < 400; i++) mp.push((hash(i) - .5) * .7, hash(i + 5) * 2.0, (hash(i + 9) - .5) * .5);
  motesG.setAttribute('position', new THREE.Float32BufferAttribute(mp, 3));
  const moteTex = ctex(32, 32, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
  const motes = new THREE.Points(motesG, new THREE.PointsMaterial({ size: .03, map: moteTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe2a8 })); office.add(motes);

  // ---------- ventana con amanecer en la cabina ----------
  const booth = P.booth;
  const dawnT = ctex(512, 320, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a4a8a'); g.addColorStop(.45, '#e88a5a'); g.addColorStop(.75, '#ffd08a'); g.addColorStop(1, '#ffe8b8'); x.fillStyle = g; x.fillRect(0, 0, w, h); const s = x.createRadialGradient(330, 250, 0, 330, 250, 120); s.addColorStop(0, 'rgba(255,250,220,1)'); s.addColorStop(.25, 'rgba(255,240,190,.9)'); s.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = s; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1e2e'; for (let i = 0; i < 9; i++) { const bh = 60 + hash(i + 40) * 140; x.fillRect(i * 60, h - bh, 52, bh); } });
  const win = mesh(new THREE.PlaneGeometry(1.5, .95), new THREE.MeshBasicMaterial({ map: dawnT, toneMapped: false }), [1.5, 1.75, -2.49], null, booth, false);
  for (const [w, h, x, y] of [[1.62, .07, 1.5, 2.26], [1.62, .07, 1.5, 1.24], [.07, 1.08, .72, 1.75], [.07, 1.08, 2.28, 1.75], [.04, .95, 1.5, 1.75]]) mesh(new RoundedBoxGeometry(w, h, .08, 2, .015), M(0x3a2a20, .6), [x, y, -2.46], null, booth);
  const sun = new THREE.DirectionalLight(0xffc080, 0); sun.position.set(31.5, 2.2, -4); sun.target.position.set(29, 0, .5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -4; sun.shadow.camera.right = 4; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -4; root.add(sun, sun.target);
  const noSignal = ctex(512, 300, (x, w, h) => { x.fillStyle = '#0a1418'; x.fillRect(0, 0, w, h); x.fillStyle = '#bfe'; x.font = `bold 40px ${MONO}`; x.textAlign = 'center'; x.fillText('SIN SEÑAL', w / 2, h / 2 + 14); x.font = `bold 22px ${MONO}`; x.textAlign = 'left'; x.fillStyle = '#ff6a5a'; x.fillText('CAM 13', 14, 30); });

  // ---------- botón 14 y mano del nuevo vigilante ----------
  const panel = P.panel;
  const b14Mat = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: .7, roughness: .3, emissive: 0xff2a1a, emissiveIntensity: 0 });
  const btnGeo = new THREE.CylinderGeometry(.016, .016, .012, 20); btnGeo.rotateX(PI / 2);
  const y6 = -.24 + (70 + 6 * 62) / 512 * .48;
  const b14 = mesh(btnGeo, b14Mat, [.042, y6, .01], null, panel, false); b14.visible = false;
  const lab14T = ctex(64, 48, x => { x.fillStyle = '#c9ccd2'; x.fillRect(0, 0, 64, 48); x.fillStyle = '#7a1010'; x.font = `bold 30px ${SANS}`; x.textAlign = 'center'; x.fillText('14', 32, 36); });
  const lab14 = mesh(new THREE.PlaneGeometry(.04, .03), new THREE.MeshBasicMaterial({ map: lab14T, transparent: true }), [.094, y6, .006], null, panel, false); lab14.visible = false;
  const b14Glow = new THREE.PointLight(0xff3020, 0, .6, 2); panel.add(b14Glow); b14Glow.position.set(.042, y6, .05);
  const newSkin = new THREE.MeshPhysicalMaterial({ color: 0x9a6648, roughness: .5, sheen: .4, sheenColor: new THREE.Color(0xd8a080) });
  const newHand = new THREE.Group(); P.elev.add(newHand);
  const nh = makeHand(newSkin, 1); nh.rotation.set(0, 0, -PI / 2 + .2); newHand.add(nh);
  const nsl = mesh(new THREE.CapsuleGeometry(.045, .35, 8, 16), M(0x1a2440, .7), [.27, -.015, 0], null, newHand); nsl.rotation.z = PI / 2;

  // ---------- insertos: tarjeta de Elena y libro ----------
  const ins = new THREE.Group(); ins.position.set(170, 0, 0); root.add(ins);
  const cardT = ctex(700, 1000, () => { });
  const paintCard = (st) => {
    const x = cardT.userData.ctx, w = 700, h = 1000;
    x.fillStyle = '#e6dcbc'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 10; k++) { const g = x.createRadialGradient(hash(k + 200) * w, hash(k + 201) * h, 0, hash(k + 200) * w, hash(k + 201) * h, 160); g.addColorStop(0, 'rgba(120,90,40,.2)'); g.addColorStop(1, 'rgba(120,90,40,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    x.fillStyle = '#2a2a2a'; x.textAlign = 'center'; x.font = `bold 40px ${MONO}`; x.fillText('TORRE ÁBACO', w / 2, 80); x.font = `24px ${MONO}`; x.fillText('PLANTA 13 · CONTROL HORARIO', w / 2, 118);
    x.textAlign = 'left'; x.font = `26px ${MONO}`; x.fillText('Nº  0413', 50, 185); x.fillText('NOMBRE:', 50, 235); x.font = `bold 40px ${MONO}`; x.fillStyle = '#3a1d2a'; x.fillText('ELENA RUIZ', 200, 238);
    x.strokeStyle = '#7a5a5a'; x.lineWidth = 2; x.fillStyle = '#5a3a3a'; x.font = `bold 20px ${MONO}`; ['DÍA', 'ENTRADA', 'SALIDA'].forEach((t, i) => x.fillText(t, [60, 260, 480][i], 300));
    for (let r = 0; r <= 8; r++) { x.beginPath(); x.moveTo(40, 315 + r * 72); x.lineTo(w - 40, 315 + r * 72); x.stroke(); }
    for (const cx of [40, 230, 450, w - 40]) { x.beginPath(); x.moveTo(cx, 280); x.lineTo(cx, 315 + 8 * 72); x.stroke(); }
    x.font = `30px ${MONO}`; x.fillStyle = '#3a3a55'; x.fillText('13 OCT', 55, 365); x.fillStyle = '#4a2a7a'; x.fillText('22:00', 255, 365);
    if (st > 0) { x.save(); x.globalAlpha = st; x.translate(470, 365); x.rotate(-.03); x.fillStyle = '#1a5a2a'; x.font = `bold 34px ${MONO}`; x.fillText('03:14', 0, 0); x.restore(); }
    cardT.needsUpdate = true;
  };
  paintCard(0); let cardState = -1;
  const card = mesh(new THREE.PlaneGeometry(.19, .27, 12, 18), M(0xffffff, .85, 0, { map: cardT, side: THREE.DoubleSide }), [0, 1.2, 0], null, ins);
  const bookT = ctex(1400, 900, () => { });
  const paintBook = (wr, fade) => {
    const x = bookT.userData.ctx, w = 1400, h = 900;
    x.fillStyle = '#ece2c4'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 12; k++) { const g = x.createRadialGradient(hash(k + 90) * w, hash(k + 91) * h, 0, hash(k + 90) * w, hash(k + 91) * h, 220); g.addColorStop(0, 'rgba(140,105,50,.16)'); g.addColorStop(1, 'rgba(140,105,50,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    const sp = x.createLinearGradient(w / 2 - 50, 0, w / 2 + 50, 0); sp.addColorStop(0, 'rgba(0,0,0,0)'); sp.addColorStop(.5, 'rgba(60,40,20,.35)'); sp.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = sp; x.fillRect(w / 2 - 50, 0, 100, h);
    x.fillStyle = '#3a2a1a'; x.font = `bold 34px ${SERIF}`; x.textAlign = 'center'; x.fillText('LIBRO DE RELEVOS', w / 4, 80); x.font = `22px ${SERIF}`; x.fillText('Torre Ábaco · Planta 13', w / 4, 116);
    x.textAlign = 'left'; x.strokeStyle = 'rgba(80,60,40,.4)'; x.lineWidth = 2;
    for (let r = 0; r <= 8; r++) { x.beginPath(); x.moveTo(50, 200 + r * 78); x.lineTo(w / 2 - 50, 200 + r * 78); x.stroke(); x.beginPath(); x.moveTo(w / 2 + 50, 200 + r * 78); x.lineTo(w - 50, 200 + r * 78); x.stroke(); }
    [['02-03-1979', 'J. ALONSO', 'M. PRIETO'], ['13-06-1982', 'M. PRIETO', 'C. LUNA'], ['13-01-1985', 'C. LUNA', 'E. RUIZ'], ['13-10-1987', 'ELENA RUIZ', '']].forEach((r, i) => { const y = 255 + i * 78; x.fillStyle = '#333'; x.font = `24px ${MONO}`; x.fillText(r[0], 60, y); x.fillStyle = '#2a1d5a'; x.font = `italic 30px ${SERIF}`; x.fillText(r[1], 270, y); if (r[2]) x.fillText(r[2], 480, y); });
    x.fillStyle = '#333'; x.font = `26px ${MONO}`; x.fillText('13-10-1987', w / 2 + 80, 360); x.fillStyle = '#3a1d2a'; x.font = `italic 40px ${SERIF}`; x.fillText('Elena Ruiz', w / 2 + 300, 360);
    x.fillStyle = '#6a5040'; x.font = `bold 22px ${MONO}`; x.fillText('RELEVO:', w / 2 + 80, 470);
    x.save(); x.globalAlpha = 1 - fade; x.fillStyle = '#0c1440'; x.font = `italic bold 58px ${SERIF}`; x.fillText('Tomás Méndez', w / 2 + 225, 470); x.restore();
    x.fillStyle = '#6a5040'; x.font = `bold 22px ${MONO}`; x.fillText('SALIDA:', w / 2 + 80, 580);
    if (wr > 0) { x.save(); x.beginPath(); x.rect(w / 2 + 215, 500, (w / 2 - 280) * wr, 200); x.clip(); x.fillStyle = '#0c1440'; x.font = `italic bold 54px ${SERIF}`; x.fillText('03:14 · Fin de turno', w / 2 + 225, 580); x.font = `italic 34px ${SERIF}`; x.fillText('— T. M.', w / 2 + 480, 650); x.restore(); }
    bookT.needsUpdate = true;
  };
  paintBook(0, 0); let bookState = '';
  const spread = mesh(new THREE.PlaneGeometry(.62, .4, 30, 10), M(0xffffff, .85, 0, { map: bookT, side: THREE.DoubleSide }), [1, 1.2, 0], null, ins);
  { const pos = spread.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const xx = pos.getX(i); pos.setZ(i, .03 * Math.min(1, Math.abs(xx) / .05) - .025 * (Math.abs(xx) / .31) ** 2); } spread.geometry.computeVertexNormals(); }
  mesh(new RoundedBoxGeometry(.66, .44, .015, 2, .006), M(0x1f3d2a, .6), [1, 1.2, -.02], null, ins);
  const sk = new THREE.MeshPhysicalMaterial({ color: 0xe3a17f, roughness: .5, sheen: .5, sheenColor: new THREE.Color(0xffc2a0) });
  for (const s of [-1, 1]) { const h = makeHand(sk, s, 1); h.scale.setScalar(1.15); h.position.set(s * .125, 1.1, -.03); h.rotation.set(0, 0, -s * (PI / 2 - .35)); ins.add(h); mesh(new THREE.CapsuleGeometry(.05, .26, 8, 16), M(0x86a6d6, .82), [s * .3, .97, -.1], null, ins).rotation.z = s * 1.0; }
  const pen = new THREE.Group(); ins.add(pen);
  mesh(new THREE.CylinderGeometry(.006, .009, .14, 12), M(0x111111, .3, .5), [0, .07, 0], null, pen); mesh(new THREE.ConeGeometry(.006, .02, 12), M(0xc9a64a, .3, .9), [0, -.01, 0], null, pen).rotation.x = PI;
  const penHand = makeHand(sk, 1, 1); penHand.scale.setScalar(1.1); penHand.position.set(.03, .07, .02); penHand.rotation.set(0, 0, .9); pen.add(penHand);
  const insKey = new THREE.SpotLight(0xffd8a0, 8, 4, .7, .7, 1.5); insKey.position.set(.7, 1.65, .9); insKey.target.position.set(.85, 1.2, 0); insKey.angle = .9; insKey.castShadow = true; ins.add(insKey, insKey.target);
  ins.add(new THREE.HemisphereLight(0x2a3550, 0x050505, .3));
  mesh(new THREE.PlaneGeometry(8, 8), M(0x0b0d12, .9), [.5, 1, -1.5], null, ins);

  // ---------- update ----------
  function show(name) {
    office.visible = name === 'office'; ins.visible = name === 'ins'; booth.visible = name === 'booth'; Q.ins.visible = false; P.sets.insert.visible = false;
    T.visible = true; flash.off(); P.fill.intensity = 0; P.faceFill.intensity = 0; P.pointer.visible = false; P.cardOnChest.visible = false; Q.ghostKey.intensity = 0;
    handCard.visible = false; cardGlow.intensity = 0; dawnL.intensity = 0; sun.intensity = 0; motes.material.opacity = 0; newHand.visible = false;
    b14.visible = false; lab14.visible = false; b14Glow.intensity = 0; P.buttons[13].visible = false; P.b13Glow.intensity = 0; P.plate.material.map = P.panelT2;
  }
  function ghostState(t, warm) {
    G.visible = true; ghostAlpha(G, .95, 1 - .7 * warm);
    skinG.color.copy(skinCold).lerp(skinWarm, warm); skinG.emissive.setRGB(.05 * (1 - warm), .06 * (1 - warm), .09 * (1 - warm));
    smile.visible = warm > .3; smile.material.opacity = clamp((warm - .3) / .5);
    if (hairCap) hairCap.rotation.x = -.45 * warm;
  }
  function update(t, scene) {
    resetPose(T); T.userData.th.visible = false; G.visible = false; smile.visible = false; skinG.color.copy(skinCold); if (hairCap) hairCap.rotation.x = 0;
    Q.gArms.forEach(a => a.rotation.set(0, 0, a.position.x > 0 ? .05 : -.05)); if (Q.gHead) Q.gHead.rotation.set(.14, 0, 0);
    if (t < 5 || t >= 58) { show('none'); T.visible = false; return; }
    const u = T.userData;
    // insertos
    if ((t >= 17.8 && t < 22) || (t >= 22 && t < 30)) {
      show('ins'); scene.fog = null; scene.background = new THREE.Color(0x050608); T.visible = false;
      if (t < 22) {
        const st = p(t, 18.3, 18.45); const q = Math.round(st * 10) / 10; if (q !== cardState) { paintCard(q); cardState = q; }
        card.rotation.set(-.05, Math.sin(t * 1.5) * .03, -.03); pen.visible = false;
        const k = p(t, 17.8, 22); setCam(V(170, 1.2, .5 - k * .08), V(170, 1.19, 0), 34);
      } else {
        const wr = p(t, 23.5, 27.2), fd = p(t, 26.6, 28.6); const key = Math.round(wr * 40) + ':' + Math.round(fd * 20); if (key !== bookState) { paintBook(wr, fd); bookState = key; }
        spread.rotation.set(-.35, 0, 0); pen.visible = true;
        pen.position.set(171 - 170 + lerp(.02, .27, wr) - 1 + 1, 1.2 + (-.04 + Math.sin(wr * 60) * .004), .06); pen.position.x = 1 + lerp(.02, .27, wr); pen.rotation.set(-.4, 0, -.5);
        const k = p(t, 22, 30); setCam(V(171.14 - k * .03, 1.3, .7 - k * .08), V(171.13, 1.17, 0), 34);
      }
      return;
    }
    if (t < 40 || (t >= 52.5)) {
      show('office'); scene.background = new THREE.Color(0); scene.fog = new THREE.FogExp2(0x0d0c0b, .05);
      Q.lampL.intensity = 9; Q.lampFill.intensity = 1.6; Q.bulb.material.color.set(0xffe0a0); Q.hinge.rotation.z = PI * .97;
      P.crtScreens.forEach(s => s.material.emissiveIntensity = 0); Q.crtGlow.intensity = 0;
      const ticking = t > 37.5 && t < 52;
      Q.secHand.rotation.z = -(13 / 60) * PI * 2 - (ticking ? Math.floor((t - 37.5) * 1) * PI * 2 / 60 : 0);
      if (t >= 52.5) {
        // epílogo: el panel del ascensor una noche después
        T.visible = false; G.visible = false; newHand.visible = true;
        P.elLight.intensity = 3; P.elLight.color.set(0xcfe0ff); P.elPanel.material.emissiveIntensity = .8;
        P.doorL.position.x = -.425; P.doorR.position.x = .425;
        const press = pulse(t, 54.4, 55.2, .3);
        newHand.position.set(-.6 - press * .11, 1.25 + (-.24 + (70 + 5 * 62) / 512 * .48), .28);
        for (let n = 1; n <= 12; n++) P.buttons[n].material.emissiveIntensity = n === 12 && t > 54.9 ? 2.5 : 0;
        const a14 = p(t, 56, 56.6); b14.visible = t > 55.9; lab14.visible = t > 55.9; b14Mat.emissiveIntensity = 3 * a14 * (.8 + .2 * Math.sin(t * 9)); b14Glow.intensity = .3 * a14;
        P.fill.color.set(0xbcd0ff); P.fill.position.set(-.4, 1.5, .45); P.fill.intensity = .8;
        setCam(V(-.46, 1.42, .44).add(handheld(t, .25)), V(-.84, 1.38, .31), 36 - p(t, 55.8, 58) * 6);
        return;
      }
      if (t < 14) {
        T.position.set(-4.5, -.62, -5.6); T.rotation.y = PI / 2; u.legs.forEach(l => { l.rotation.x = -1.45; l.userData.knee.rotation.x = .25; });
        u.torso.rotation.x = -.12; u.arms.forEach(a => { a.g.rotation.x = -.5; a.el.rotation.x = -.7; });
        u.head.rotation.x = t < 9 ? .45 : lerp(.45, 0, p(t, 9, 9.6)); u.head.rotation.y = t > 9 ? -.25 : 0;
        ghostState(t, 0); G.position.set(-2.6, 0, -4.6); G.rotation.y = -PI / 2 - .4;
        eCardMat.emissiveIntensity = .5 + .4 * Math.sin(t * 2.5);
        if (t < 9) { P.fill.color.set(0xbcd0ff); P.fill.position.set(-3.4, 1.7, -5.8); P.fill.intensity = 2.6; Q.ghostKey.position.set(-2.4, 2.1, -5.4); Q.ghostKey.intensity = 1.2; setCam(V(-1.55, 1.35, -7.0).add(handheld(t, .4)), V(-3.7, .7, -5.3), 44); }
        else if (t < 11.5) { face(T, { lookX: .4, fear: .3, mouth: (t > 9.6 && t < 11.6) ? .2 + .3 * Math.abs(Math.sin(t * 12)) : 0 }); T.updateMatrixWorld(true); const hc = u.fc.getWorldPosition(new THREE.Vector3()); P.fill.color.set(0xffe2c0); P.fill.position.set(hc.x + .7, hc.y + .2, hc.z + .2); P.fill.intensity = 1.2; setCam(V(hc.x + .85, hc.y + .05, hc.z + .25), V(hc.x, hc.y - .02, hc.z), 32); }
        else { T.visible = false; cardGlow.position.set(4.7, 1.6, -5.9); cardGlow.intensity = 1.2; setCam(V(4.15, 1.55, -5.75).add(handheld(t, .3)), V(4.9, 1.5, -5.92), 32); }
        return;
      }
      if (t < 17.8) {
        T.position.set(3.95, 0, -6.35); T.rotation.y = PI / 2 + .25; walkPose(T, t, false, .9);
        u.arms[1].g.rotation.x = -1.25; u.arms[1].el.rotation.x = -.3; u.arms[1].g.rotation.z = -.2;
        const ins2 = eo(p(t, 16.4, 17.1));
        handCard.visible = t < 17.2; handCard.position.set(4.83, 1.62 - ins2 * .07, -6.5); handCard.rotation.set(0, -PI / 2, 0);
        const hit = p(t, 17.25, 17.32) * (1 - p(t, 17.4, 17.7));
        cardGlow.position.set(4.6, 1.6, -6.4); cardGlow.intensity = .9;
        P.fill.color.set(0xffe2c0); P.fill.position.set(3.6, 2, -5.4); P.fill.intensity = 1.2;
        setCam(V(3.35, 1.6, -5.35).add(handheld(t, .4 + hit * 3)), V(4.7, 1.4, -6.45), 40);
        return;
      }
      // 30-40 Elena se despide
      const warm = eio(p(t, 30.4, 33.2));
      ghostState(t, warm);
      const walk = eio(p(t, 35, 38.4));
      G.position.set(lerp(-.5, 0, walk), 0, lerp(-3.4, -.4, walk)); G.rotation.y = walk > 0 ? PI * .0 + 0 : PI;
      if (t < 35) G.rotation.y = PI; else G.rotation.y = 0;
      const fadeOut = p(t, 37.2, 38.8); if (fadeOut > 0) ghostAlpha(G, .95 * (1 - fadeOut), (1 - fadeOut) * .3);
      const open = eio(p(t, 33.4, 34.6)); P.doorL.position.x = -.425 - open * .82; P.doorR.position.x = .425 + open * .82;
      P.elLight.color.set(0xffc070); P.elLight.intensity = 5 + 14 * open; dawnL.intensity = 9 * open;
      motes.position.copy(G.position); motes.material.opacity = .9 * fadeOut * (1 - p(t, 39, 40)); motes.position.y = (t - 37.2) * .35;
      T.position.set(-.2, 0, -5.6); T.rotation.y = Math.atan2(.2, 5.2); walkPose(T, t, false, .9);
      face(T, { fear: .2 * (1 - warm), lookY: .1 });
      Q.ghostKey.position.set(-.5, 2.0, -4.3); Q.ghostKey.intensity = 1.4 * (1 - warm) + .4;
      if (t < 33.4) {
        const k = p(t, 30, 33.4); P.fill.color.set(0xffd8b0); P.fill.position.set(-.5, 1.9, -4.4); P.fill.intensity = .8 + warm * .8;
        setCam(V(-.5, 1.84, -4.5 + k * .12), V(-.5, 1.9, -3.4), 30);
      } else if (t < 38.5) {
        const k = p(t, 33.4, 38.5);
        setCam(V(.35, 1.7, -6.7 + k * .3).add(handheld(t, .3)), V(-.1, 1.3, -.5), 42);
      } else {
        T.visible = false; P.fill.color.set(0xffe6c8); P.fill.position.set(0, 2.2, -9.2); P.fill.intensity = 1.2;
        setCam(V(0, 2.2, -9.35), V(0, 2.2, -9.95), 32);
      }
      return;
    }
    if (t < 46) {
      // ascensor bajando
      show('office'); scene.background = new THREE.Color(0); scene.fog = new THREE.FogExp2(0x0d0c0b, .05);
      P.doorL.position.x = -.425; P.doorR.position.x = .425;
      P.elLight.color.set(0xffe6c8); P.elLight.intensity = 5; P.elPanel.material.emissiveIntensity = 1.2;
      const fl = Math.max(1, 13 - Math.floor(eio(p(t, 40.4, 45.4)) * 12)); P.paintInd(String(fl));
      for (let n = 1; n <= 12; n++) P.buttons[n].material.emissiveIntensity = n === 1 ? 2.5 : 0;
      T.position.set(.1, 0, .95); T.rotation.y = PI; walkPose(T, t, false, .2); u.fl.visible = false;
      const br = Math.sin(t * 2.2); u.torso.position.y = .008 * br;
      face(T, { blink: t > 42 && t < 44.2 ? .75 : (Math.abs(t - 41.2) < .08 ? 1 : 0), lookY: -.1 });
      P.fill.color.set(0xffe6c8); P.fill.position.set(.3, 1.45, .25); P.fill.intensity = 1.6;
      if (t < 43.5) setCam(V(.3, 1.58, .22).add(handheld(t, .3)), V(.05, 1.52, .95), 36);
      else setCam(V(.08, 2.02, .62), V(0, 2.3, .02), 32);
      return;
    }
    // 46-52.5 cabina al amanecer
    show('booth'); scene.fog = null; scene.background = new THREE.Color(0);
    sun.intensity = 3.2; P.lampL.intensity = 4;
    P.monMeshes[3].material.map = noSignal;
    T.position.set(29.05, 0, .55); T.rotation.y = -.25; walkPose(T, t, false, .2); u.fl.visible = false; u.th.visible = true;
    const sip = pulse(t, 46.6, 48.4, .5);
    u.arms[0].g.rotation.x = -lerp(.55, 1.05, sip); u.arms[0].g.rotation.z = -lerp(.12, -.25, sip); u.arms[0].el.rotation.x = -lerp(.6, 2.25, sip);
    u.head.rotation.x = -.15 * sip; u.head.rotation.y = .35 * p(t, 48.6, 49.2);
    face(T, { blink: Math.max(sip * .7, Math.abs(t - 51.4) < .08 ? 1 : 0), mouth: (t > 49.6 && t < 52.4) ? .15 + .25 * Math.abs(Math.sin(t * 11)) : 0, lookX: .3 });
    T.updateMatrixWorld(true); const hc = u.fc.getWorldPosition(new THREE.Vector3());
    P.fill.color.set(0xffc89a); P.fill.position.set(hc.x + .5, hc.y + .3, hc.z + .7); P.fill.intensity = 1.2;
    const k = p(t, 46, 52.5);
    setCam(V(28.45 + k * .1, 1.5, 1.85 - k * .2).add(handheld(t, .3)), V(29.05, 1.38, .5), 36);
  }
  return { root, camera, update };
}

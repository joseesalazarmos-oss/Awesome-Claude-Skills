// Mundo 3D del episodio 4 ("El relevo"). Reutiliza la planta 13, el ascensor y a Tomás del episodio 2.
import { THREE, RoundedBoxGeometry, V, clamp, lerp, p, eo, eio, pulse, hash, vlerp, SANS, SERIF, MONO, M, mesh, ctex, grains, makeHand, face, makeGhost, ghostAlpha, walkPose, handheld } from './lib.js';
import { createWorld as createEp2World, resetPose } from './ep2world.js';

const PI = Math.PI;

export function createWorld(W, H) {
  const base = createEp2World(W, H);
  const { root, camera } = base, P = base.parts, T = P.T, flash = P.flash, setCam = P.setCam;
  P.sets.insert.visible = false; P.booth.visible = false;
  const office = P.office;

  // ---------- libro de relevos + lámpara (escritorio del fondo, d5 en -2,-9) ----------
  const bookG = new THREE.Group(); bookG.position.set(-1.5, .768, -8.86); bookG.rotation.y = .12; office.add(bookG);
  const green = M(0x1f3d2a, .6), pages = M(0xe9dfc2, .9);
  mesh(new RoundedBoxGeometry(.3, .045, .4, 2, .01), pages, [0, .022, 0], null, bookG);
  mesh(new RoundedBoxGeometry(.31, .012, .41, 2, .005), green, [0, .003, 0], null, bookG);
  const hinge = new THREE.Group(); hinge.position.set(-.155, .048, 0); bookG.add(hinge);
  const coverT = ctex(256, 340, (x, w, h) => { x.fillStyle = '#1f3d2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a64a'; x.lineWidth = 4; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#d8b65a'; x.font = `bold 26px ${SERIF}`; x.textAlign = 'center'; x.fillText('LIBRO DE', w / 2, 130); x.fillText('RELEVOS', w / 2, 168); x.font = `18px ${SERIF}`; x.fillText('PLANTA 13', w / 2, 220); });
  const cover = mesh(new RoundedBoxGeometry(.31, .01, .41, 2, .004), [green, green, M(0xffffff, .55, 0, { map: coverT }), green, green, green], [.155, 0, 0], null, hinge);
  const lamp = new THREE.Group(); lamp.position.set(-2.5, .765, -9.25); office.add(lamp);
  mesh(new THREE.CylinderGeometry(.1, .12, .03, 24), M(0x2a2620, .35, .6), [0, 0, 0], null, lamp);
  const arm = mesh(new THREE.CylinderGeometry(.012, .012, .45, 8), M(0x2a2620, .35, .6), [.05, .22, 0], null, lamp); arm.rotation.z = -.25;
  mesh(new THREE.ConeGeometry(.13, .17, 24, 1, true), M(0x1d4d33, .45, .3, { side: THREE.DoubleSide }), [.15, .44, .05], null, lamp).rotation.z = -.7;
  const bulb = mesh(new THREE.SphereGeometry(.04, 12, 8), new THREE.MeshBasicMaterial({ color: 0x332a1a }), [.17, .41, .05], null, lamp, false);
  const lampL = new THREE.SpotLight(0xffc27a, 0, 4, .95, .6, 1.4); lampL.position.set(-2.33, 1.17, -9.2); lampL.target.position.set(-1.5, .77, -8.86); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); office.add(lampL, lampL.target);
  const lampFill = new THREE.PointLight(0xffb870, 0, 3.5, 1.8); lampFill.position.set(-2.2, 1.3, -8.9); office.add(lampFill);

  // ---------- puerta de salida (pared izquierda) ----------
  const exitDoor = new THREE.Group(); exitDoor.position.set(-4.97, 0, -7.6); exitDoor.rotation.y = PI / 2; office.add(exitDoor);
  mesh(new RoundedBoxGeometry(1.0, 2.1, .06, 2, .01), M(0x55606a, .5, .4), [0, 1.05, 0], null, exitDoor);
  for (const [w, h, x, y] of [[1.12, .07, 0, 2.13], [.07, 2.16, -.525, 1.06], [.07, 2.16, .525, 1.06]]) mesh(new RoundedBoxGeometry(w, h, .1, 2, .015), M(0x2c2f36, .4, .4), [x, y, 0], null, exitDoor);
  const handle = new THREE.Group(); handle.position.set(.36, 1.0, .06); exitDoor.add(handle);
  mesh(new THREE.CylinderGeometry(.02, .02, .05, 12), M(0xb8bcc4, .25, .9), [0, 0, 0], null, handle).rotation.x = PI / 2;
  mesh(new THREE.CapsuleGeometry(.016, .11, 4, 8), M(0xb8bcc4, .25, .9), [-.05, 0, .03], null, handle).rotation.z = PI / 2;
  const exitT = ctex(256, 96, x => { x.fillStyle = '#0c4a24'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#c8ffd8'; x.font = `bold 52px ${SANS}`; x.textAlign = 'center'; x.fillText('SALIDA', 128, 68); });
  const exitSign = mesh(new THREE.PlaneGeometry(.5, .19), new THREE.MeshBasicMaterial({ map: exitT, toneMapped: false }), [0, 2.4, .05], null, exitDoor, false);
  const exitL = new THREE.PointLight(0x4cff8a, 1.2, 2.5, 2); exitL.position.set(-4.7, 2.3, -7.6); office.add(exitL);
  // botón de llamada del ascensor
  mesh(new RoundedBoxGeometry(.1, .18, .02, 2, .006), M(0x9aa0a8, .3, .7), [1.05, 1.2, -.02], null, office);
  const callBtn = mesh(new THREE.CylinderGeometry(.022, .022, .015, 16), new THREE.MeshStandardMaterial({ color: 0xb8bcc4, emissive: 0xffa040, emissiveIntensity: 0 }), [1.05, 1.2, -.035], null, office, false); callBtn.rotation.x = PI / 2;
  // segundero del reloj de pared (parado en 3:13)
  const secHand = new THREE.Group(); secHand.position.set(0, 2.2, -9.935); office.add(secHand);
  mesh(new THREE.BoxGeometry(.006, .15, .004), new THREE.MeshBasicMaterial({ color: 0xb01010 }), [0, .055, 0], null, secHand, false);
  // pantallas de los monitores 1987: 03:13 en verde
  const crtT = ctex(256, 192, (x, w, h) => { x.fillStyle = '#021006'; x.fillRect(0, 0, w, h); x.fillStyle = '#5cff8a'; x.shadowColor = '#3cff6a'; x.shadowBlur = 18; x.font = `bold 76px ${MONO}`; x.textAlign = 'center'; x.fillText('03:13', w / 2, 120); x.shadowBlur = 0; for (let y = 0; y < h; y += 4) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, y, w, 2); } });
  P.crtScreens.forEach(s => { s.material = s.material.clone(); s.material.emissive = new THREE.Color(0xffffff); s.material.emissiveMap = crtT; s.material.emissiveIntensity = 0; });
  const crtGlow = new THREE.PointLight(0x5cff8a, 0, 12, 1.5); crtGlow.position.set(0, 1.6, -5.5); office.add(crtGlow);

  // ---------- Elena ----------
  const G = makeGhost(); office.add(G); G.visible = false;
  const gArms = G.children.filter(c => c.isGroup && Math.abs(c.position.y - 1.52) < .01);
  const gHead = G.children.find(c => c.isGroup && Math.abs(c.position.y - 1.83) < .01);
  const ghostKey = new THREE.PointLight(0xbcd0ff, 0, 3, 2); office.add(ghostKey);

  // ---------- inserto: el libro abierto ----------
  const ins = new THREE.Group(); ins.position.set(150, 0, 0); root.add(ins);
  const bookT = ctex(1400, 900, () => { });
  const ROWS = [['02-03-1979', 'J. ALONSO', 'M. PRIETO'], ['13-06-1982', 'M. PRIETO', 'C. LUNA'], ['13-01-1985', 'C. LUNA', 'E. RUIZ'], ['13-10-1987', 'ELENA RUIZ', '']];
  const paintBook = (write) => {
    const x = bookT.userData.ctx, w = 1400, h = 900;
    x.fillStyle = '#ece2c4'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 12; k++) { const g = x.createRadialGradient(hash(k + 90) * w, hash(k + 91) * h, 0, hash(k + 90) * w, hash(k + 91) * h, 220); g.addColorStop(0, 'rgba(140,105,50,.16)'); g.addColorStop(1, 'rgba(140,105,50,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    const sp = x.createLinearGradient(w / 2 - 50, 0, w / 2 + 50, 0); sp.addColorStop(0, 'rgba(0,0,0,0)'); sp.addColorStop(.5, 'rgba(60,40,20,.35)'); sp.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = sp; x.fillRect(w / 2 - 50, 0, 100, h);
    x.fillStyle = '#3a2a1a'; x.font = `bold 34px ${SERIF}`; x.textAlign = 'center'; x.fillText('LIBRO DE RELEVOS', w / 4, 80); x.font = `22px ${SERIF}`; x.fillText('Torre Ábaco · Planta 13', w / 4, 116);
    x.fillText('«Siempre habrá alguien de guardia»', w * .75, 100);
    x.textAlign = 'left'; x.font = `bold 20px ${MONO}`; x.fillStyle = '#6a5040';
    const cols = [60, 270, 480]; ['FECHA', 'VIGILANTE', 'RELEVADO POR'].forEach((c, i) => x.fillText(c, cols[i], 180));
    x.strokeStyle = 'rgba(80,60,40,.4)'; x.lineWidth = 2;
    for (let r = 0; r <= 8; r++) { x.beginPath(); x.moveTo(50, 200 + r * 78); x.lineTo(w / 2 - 50, 200 + r * 78); x.stroke(); x.beginPath(); x.moveTo(w / 2 + 50, 200 + r * 78); x.lineTo(w - 50, 200 + r * 78); x.stroke(); }
    const inkC = ['#1d2a6a', '#2a1d5a', '#1a3a4a', '#3a1d2a'];
    ROWS.forEach((r, i) => { const y = 255 + i * 78; x.fillStyle = '#333'; x.font = `24px ${MONO}`; x.fillText(r[0], 60, y); x.fillStyle = inkC[i]; x.font = `italic 30px ${SERIF}`; x.fillText(r[1], 270, y); if (r[2]) x.fillText(r[2], 480, y); });
    // página derecha: la línea pendiente, en grande
    x.fillStyle = '#333'; x.font = `26px ${MONO}`; x.fillText('13-10-1987', w / 2 + 80, 360);
    x.fillStyle = '#3a1d2a'; x.font = `italic 40px ${SERIF}`; x.fillText('Elena Ruiz', w / 2 + 300, 360);
    x.fillStyle = '#6a5040'; x.font = `bold 22px ${MONO}`; x.fillText('RELEVO:', w / 2 + 80, 470);
    x.strokeStyle = '#6a5040'; x.beginPath(); x.moveTo(w / 2 + 210, 478); x.lineTo(w - 90, 478); x.stroke();
    if (write > 0) {
      x.save(); x.beginPath(); x.rect(w / 2 + 215, 380, (w / 2 - 300) * write, 120); x.clip();
      x.fillStyle = '#0c1440'; x.font = `italic bold 58px ${SERIF}`; x.fillText('Tomás Méndez', w / 2 + 225, 470);
      x.restore();
      if (write < 1) { const px = w / 2 + 225 + (w / 2 - 320) * write; x.fillStyle = 'rgba(12,20,64,.8)'; x.beginPath(); x.arc(px, 452 + Math.sin(write * 60) * 10, 5, 0, 7); x.fill(); }
    }
    bookT.needsUpdate = true;
  };
  paintBook(0); let bookState = -1;
  const spread = mesh(new THREE.PlaneGeometry(.62, .4, 30, 10), M(0xffffff, .85, 0, { map: bookT, side: THREE.DoubleSide }), [0, 1.2, 0], null, ins);
  { const pos = spread.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const xx = pos.getX(i); pos.setZ(i, .03 * Math.min(1, Math.abs(xx) / .05) - .025 * (Math.abs(xx) / .31) ** 2); } spread.geometry.computeVertexNormals(); }
  mesh(new RoundedBoxGeometry(.66, .44, .015, 2, .006), M(0x1f3d2a, .6), [0, 1.2, -.02], null, ins);
  const bSkin = new THREE.MeshPhysicalMaterial({ color: 0xe3a17f, roughness: .5, sheen: .5, sheenColor: new THREE.Color(0xffc2a0) });
  for (const s of [-1, 1]) { const h = makeHand(bSkin, s, 1); h.scale.setScalar(1.2); h.position.set(s * .34, 1.04, .01); h.rotation.set(-.3, 0, -s * (PI / 2 - .7)); ins.add(h); const sl = mesh(new THREE.CapsuleGeometry(.055, .26, 8, 16), M(0x86a6d6, .82), [s * .46, .9, -.05], null, ins); sl.rotation.z = s * .8; }
  const insKey = new THREE.SpotLight(0xffd8a0, 8, 4, .7, .7, 1.5); insKey.position.set(-.45, 1.5, .7); insKey.target.position.set(0, 1.2, 0); insKey.castShadow = true; ins.add(insKey, insKey.target);
  ins.add(new THREE.HemisphereLight(0x2a3550, 0x050505, .3));
  mesh(new THREE.PlaneGeometry(8, 8), M(0x0b0d12, .9), [0, 1, -1.5], null, ins);

  // ---------- update ----------
  function show(name) {
    office.visible = name === 'office'; ins.visible = name === 'ins'; P.booth.visible = false; P.sets.insert.visible = false;
    T.visible = true; flash.off(); P.fill.intensity = 0; P.faceFill.intensity = 0; P.pointer.visible = false; P.cardOnChest.visible = false; ghostKey.intensity = 0;
  }
  function update(t, scene) {
    resetPose(T); T.userData.th.visible = false; G.visible = false;
    gArms.forEach(a => a.rotation.set(0, 0, a.position.x > 0 ? .05 : -.05)); if (gHead) gHead.rotation.set(.14, 0, 0);
    if (t < 5 || t >= 56) { show('none'); T.visible = false; return; }
    if (t >= 14 && t < 24) {
      show('ins'); scene.fog = null; scene.background = new THREE.Color(0x050608); T.visible = false;
      const wr = clamp((t - 21.4) / 2.6); const q = Math.round(wr * 40) / 40; if (q !== bookState) { paintBook(q); bookState = q; }
      spread.rotation.set(-.35 + Math.sin(t * 23) * .003, Math.sin(t * 1.3) * .02, 0);
      const k = p(t, 14, 24); const push = eio(p(t, 21, 24));
      setCam(V(150 + push * .12, 1.33 - push * .05, .72 - k * .08 - push * .2), V(150 + push * .14, 1.17, 0), 36);
      return;
    }
    show('office'); scene.background = new THREE.Color(0); scene.fog = new THREE.FogExp2(0x0d0c0b, .05);
    const u = T.userData;
    const lampOn = t > 9.2 ? (t < 9.5 && hash(Math.floor(t * 30)) > .5 ? .2 : 1) : 0;
    lampL.intensity = 9 * lampOn; lampFill.intensity = 1.6 * lampOn; bulb.material.color.set(lampOn > .5 ? 0xffe0a0 : 0x332a1a);
    hinge.rotation.z = t > 11.4 ? PI * .97 * eio(p(t, 11.4, 12.8)) : 0;
    P.crtScreens.forEach((s, i) => { s.material.emissiveIntensity = t > 52.6 + i * .15 ? 1.6 * (hash(Math.floor(t * 18) + i) > .08 ? 1 : .3) : 0; });
    crtGlow.intensity = t > 52.6 ? 3 * p(t, 52.6, 53.4) : 0;
    secHand.rotation.z = -(13 / 60) * PI * 2 + (t > 44 && t < 47 ? (Math.floor(t * 2) % 2 ? -.06 : 0) + Math.sin(t * 60) * .01 : 0);
    callBtn.material.emissiveIntensity = t > 34.3 && t < 38 ? 2.5 : 0;
    handle.rotation.z = t > 38.2 && t < 44 ? Math.sin(t * 38) * .35 * (t < 43.6 ? 1 : 0) : 0;

    if (t < 14) {
      if (t < 10) {
        const k = eio(p(t, 5, 9.6));
        T.position.set(lerp(.6, -1.45, k), 0, lerp(-3.2, -8.0, k)); T.rotation.y = t < 9.6 ? -2.74 : PI; walkPose(T, t, t < 9.6);
        u.head.rotation.y = t > 9 ? .4 * p(t, 9.2, 9.6) : 0;
        flash.aim(T, V(-1.5, .8, -8.86), 1, 90);
        face(T, { fear: .2 * p(t, 9.2, 9.8), lookX: .3 });
        T.updateMatrixWorld(true); const hp = u.fc.getWorldPosition(new THREE.Vector3()); P.fill.color.set(0xc8d4ff); P.fill.position.set(hp.x - .6, hp.y + .5, hp.z - 1.0); P.fill.intensity = 2.2;
        setCam(V(-3.5, 1.85, -9.55).add(handheld(t, .5)), V(-.6, 1.15, -5.2), 42);
      } else {
        T.position.set(-1.45, 0, -8.0); T.rotation.y = PI; walkPose(T, t, false, .5);
        u.arms[0].g.rotation.x = -.6; u.arms[0].el.rotation.x = -.8; u.head.rotation.x = .45;
        flash.aim(T, V(-1.5, .78, -8.86), 1, 30);
        const k = eio(p(t, 10, 14));
        setCam(V(-.95 - k * .1, 1.75 - k * .15, -7.6 - k * .3).add(handheld(t, .4)), V(-1.5, .8, -8.86), 38 - k * 4);
      }
      return;
    }
    if (t < 34) {
      const turn = eio(p(t, 24, 25));
      T.position.set(-1.7, 0, -8.05); T.rotation.y = lerp(PI, 0, turn); walkPose(T, t, false, .5);
      G.visible = true; G.position.set(-1.55, 0, -6.35); G.rotation.y = PI;
      const ga = p(t, 24.2, 25.4); ghostAlpha(G, ga * .95, ga);
      const reach = eio(p(t, 28.2, 30.5)); if (gArms[0]) { const a = gArms.find(g => g.position.x < 0) || gArms[0]; a.rotation.x = -1.25 * reach; }
      if (gHead) gHead.rotation.set(.14 - .1 * reach, 0, .12 * Math.sin(t * .8));
      ghostKey.position.set(-1.55, 2.1, -7.2); ghostKey.intensity = 1.4;
      lampL.intensity = 9; lampFill.intensity = 1.6;
      if (t < 28) {
        face(T, { fear: .9 * turn });
        setCam(V(-1.05, 1.8, -8.75).add(handheld(t, .5)), V(-1.55, 1.65, -6.35), 38);
      } else if (t < 31) {
        const k = p(t, 28, 31);
        setCam(V(-1.6, 1.85, -7.35 - k * .15).add(handheld(t, .3)), V(-1.55, 1.92, -6.35), 34 - k * 4);
      } else {
        face(T, { fear: 1, mouth: .35, lookY: .1, blink: Math.abs(t - 32.6) < .07 ? 1 : 0 });
        T.updateMatrixWorld(true); const hc = u.fc.getWorldPosition(new THREE.Vector3());
        P.fill.color.set(0xbcd0ff); P.fill.position.set(hc.x, hc.y + .2, hc.z + .8); P.fill.intensity = 1.2;
        setCam(V(hc.x + .05, hc.y + .02, hc.z + .85 - p(t, 31, 34) * .1), V(hc.x, hc.y - .01, hc.z), 30);
      }
      return;
    }
    if (t < 44) {
      lampL.intensity = 9; lampFill.intensity = 1.6;
      if (t < 38) {
        T.position.set(.15, 0, -.72); T.rotation.y = 0; walkPose(T, t, false, 1.2);
        const pound = Math.max(0, Math.sin(t * 9)); u.arms[1].g.rotation.x = -1.2 - pound * .35; u.arms[0].g.rotation.x = -1.3 + pound * .3; u.arms[0].el.rotation.x = -.4;
        u.torso.rotation.x = .05 * pound;
        flash.aim(T, V(.2, 1.0, 0), .6, 20);
        P.fill.color.set(0xffe6c8); P.fill.position.set(.8, 2.0, -1.8); P.fill.intensity = 1.2;
        setCam(V(1.45, 1.7, -3.05).add(handheld(t, 1.2)), V(.05, 1.3, -.1), 40);
      } else {
        T.position.set(-4.2, 0, -7.75); T.rotation.y = -PI / 2; walkPose(T, t, false, .9);
        const pull = Math.sin(t * 38); u.torso.rotation.x = -.12 + .05 * pull; T.position.x = -4.2 + .03 * pull;
        u.arms[1].g.rotation.x = -1.35; u.arms[1].el.rotation.x = -.1; u.arms[0].g.rotation.x = -1.0;
        face(T, { fear: 1, mouth: (t > 39.2 && t < 41.1) ? .4 + .4 * Math.abs(Math.sin(t * 14)) : .3 });
        P.fill.color.set(0x8cffb0); P.fill.position.set(-4.2, 2.1, -7.0); P.fill.intensity = .9;
        if (t < 41) setCam(V(-2.9, 1.6, -6.15).add(handheld(t, 1)), V(-4.55, 1.25, -7.65), 40);
        else { P.fill.color.set(0xd8ffe4); P.fill.position.set(-4.4, 1.5, -7.4); P.fill.intensity = 2.2; setCam(V(-4.4, 1.12, -7.25).add(handheld(t, .8)), V(-4.92, 1.0, -7.96), 34); }
      }
      return;
    }
    if (t < 52) {
      if (t < 47) { T.visible = false; P.fill.color.set(0xffe6c8); P.fill.position.set(0, 2.2, -9.2); P.fill.intensity = 1.0; setCam(V(.0, 2.2, -9.35), V(0, 2.2, -9.95), 32); }
      else if (t < 49) { T.visible = false; P.fill.color.set(0xffe6c8); P.fill.position.set(4.2, 1.6, -6.2); P.fill.intensity = 1.2; setCam(V(3.85, 1.45, -5.95), V(4.9, 1.38, -6.5), 36); }
      else {
        T.position.set(-3.5, 0, -7.4); T.rotation.y = PI / 2 - .3; walkPose(T, t, false, .3);
        const br = Math.sin(t * 7); u.torso.position.y = .012 * br; u.head.rotation.x = .1 + .04 * br;
        face(T, { fear: .8, mouth: (t > 49.5 && t < 52) ? .25 + .3 * Math.abs(Math.sin(t * 11)) : .2, blink: Math.abs(t - 51.6) < .07 ? 1 : 0 });
        P.fill.color.set(0xffe6c8); T.updateMatrixWorld(true); const hc = u.fc.getWorldPosition(new THREE.Vector3());
        P.fill.position.set(hc.x + .6, hc.y + .3, hc.z + .5); P.fill.intensity = 1.0;
        setCam(V(hc.x + 1.0, hc.y + .02, hc.z + .45).add(handheld(t, .5)), V(hc.x, hc.y - .05, hc.z), 32);
      }
      return;
    }
    // 52-56 plano general
    T.position.set(-.3, 0, -4.9); T.rotation.y = Math.sin(t * .9) * .9; walkPose(T, t, false, .9);
    face(T, { fear: 1 });
    G.visible = true; G.position.set(-.35, 0, -7.2); G.rotation.y = PI * 0; const ga = p(t, 53.4, 54.6); ghostAlpha(G, ga * .7, ga);
    flash.aim(T, V(-.3 + Math.sin(t * .9) * 2, .4, -4.9 + 2), .7, 40);
    const k = eio(p(t, 52, 56));
    setCam(V(3.9 - k * .3, 2.6, -.9 - k * .3).add(handheld(t, .3)), V(-.4, .3, -5.6), 56 - k * 8);
  }
  return { root, camera, update, parts: { P, G, gArms, gHead, ghostKey, bookG, hinge, cover, lamp, lampL, lampFill, bulb, ins, spread, bookT, secHand, crtGlow, callBtn, exitDoor, handle, show } };
}

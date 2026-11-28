// Borrador (storyboard): 15 fotogramas clave de los 5 reels.
import { V } from './lib.js';

export const SHOTS = [
  { reel: 1, t: '0:00', kind: 'hook', text: 'Si notas que tu reflejo tarda medio segundo más que tú en moverse… no lo mires a los ojos.', desc: 'Gancho: negro, estática suave, subtítulos blancos palabra a palabra.' },
  { reel: 1, t: '0:07', text: 'Anoche me lavaba los dientes a las tres de la mañana.', hl: 'tres de la mañana', desc: 'Baño a media luz. Dani se cepilla; en el espejo, su reflejo cansado.' },
  { reel: 1, t: '0:17', text: '…el tipo del espejo tardó un instante en bajar el suyo.', hl: 'un instante', desc: 'PLANO CLAVE: Dani ya bajó el cepillo. El reflejo todavía lo tiene en la boca.' },
  { reel: 1, t: '0:25', text: 'Pensé que era el sueño.', hl: 'sueño', desc: 'Contraplano desde dentro del espejo: Dani inmóvil, el aplique parpadea.' },
  { reel: 1, t: '0:31', kind: 'cta', text: '¿Cuándo fue la última vez que miraste bien tu espejo de noche?', desc: 'Cierre / CTA + "Parte 2 →".' },
  { reel: 2, t: '0:12', split: true, text: 'Sonreí lentamente. Él no sonrió.', hl: 'no sonrió', desc: 'Pantalla partida YO / ÉL: Dani sonríe; el reflejo, serio, con los ojos demasiado abiertos.' },
  { reel: 2, t: '0:24', text: 'Y entonces parpadeó. Yo no.', hl: 'parpadeó', desc: 'Primerísimo plano de los ojos del reflejo a través del cristal.' },
  { reel: 3, t: '0:15', text: '…pegando su nariz al vidrio desde el otro lado.', hl: 'su nariz al vidrio', desc: 'PLANO CLAVE: Dani retrocede hacia la puerta; el reflejo avanza y empaña el cristal.' },
  { reel: 3, t: '0:25', text: 'Apagué la luz de golpe y cerré con llave.', hl: 'cerré con llave', desc: 'Oscuridad. Desde la puerta: la silueta sigue pegada al cristal. "toc… toc…"' },
  { reel: 4, t: '0:12', text: '…empañado por dentro, con la marca de dos manos.', hl: 'por dentro', desc: 'Mañana, sol por la ventana. Espejo empañado DESDE DENTRO con dos manos.' },
  { reel: 4, t: '0:24', text: 'Y alguien había escrito algo.', hl: 'escrito', desc: 'Sobre el vaho, desde el otro lado: "NO ME DEJES AQUÍ".' },
  { reel: 5, t: '0:06', text: 'Tapé todos los espejos de la casa.', hl: 'todos', desc: 'Dani tapa el espejo con una sábana. Por encima del borde, el reflejo… sonríe.' },
  { reel: 5, t: '0:14', text: 'Pero olvidé uno.', hl: 'olvidé uno', desc: 'Dormitorio, de noche. La pantalla negra del móvil refleja su cara… sonriendo. Él no sonríe.' },
  { reel: 5, t: '0:22', kind: 'selfie', text: 'Ya no necesita un espejo.', hl: 'no necesita un espejo', desc: 'La cámara frontal se abre sola: detrás de Dani, en la puerta, está ÉL.' },
  { reel: 5, t: '0:30', kind: 'black', text: 'Bloquea tu pantalla ahora. ¿Tu reflejo tardó medio segundo?', desc: 'Rompe la cuarta pared: la pantalla se queda negra y en ella, una cara que sonríe. FIN.' },
];

function stand(w, T, z, rotY = Math.PI) { w.resetPoseD(T); T.position.set(0, 0, z); T.rotation.set(0, rotY, 0); T.visible = true; }
function palmsOnGlass(T) { T.userData.arms.forEach((a, i) => { const s = i ? 1 : -1; a.g.rotation.set(-1.45, 0, -s * .25); a.el.rotation.set(-.35, 0, 0); }); T.userData.brush.visible = false; }
function armsUp(T) { T.userData.arms.forEach((a, i) => { const s = i ? 1 : -1; a.g.rotation.set(-2.5, 0, s * .35); a.el.rotation.set(-.4, 0, 0); }); T.userData.brush.visible = false; }
function sit(w, T, x, z, rotY = 0) {
  w.resetPoseD(T); T.position.set(x, -.27, z); T.rotation.set(0, rotY, 0); T.visible = true;
  T.userData.legs.forEach(l => { l.rotation.x = -1.5; l.rotation.z = l.position.x > 0 ? -.08 : .08; l.userData.knee.rotation.x = 1.45; });
}
function holdPhone(T) { T.userData.arms.forEach((a, i) => { const s = i ? 1 : -1; a.g.rotation.set(-.62, 0, -s * .12); a.el.rotation.set(-1.25, 0, s * .45); }); T.userData.brush.visible = false; }

export function applyShot(w, i, part, gl, scene) {
  const { D, Rf, setCam, lights, setGlass, faceD, brushPose, sheet } = w;
  sheet.visible = false; setGlass({ fog: 0, hands: false, writing: 0, breath: 0 });
  lights({ on: 1, flick: 1, morning: 0 });
  stand(w, D, .75); stand(w, Rf, .75);
  faceD(D, { blink: .12 }); faceD(Rf, { blink: .12 }); w.faceFill.intensity = 0;
  w.root.visible = true; w.Dp.visible = false; w.Rd.visible = false; w.screenM.map = null; w.screenM.color.set(0x0a0b0d); w.screenL.intensity = 0;
  switch (i) {
    case 0: w.root.visible = false; break;
    case 1: brushPose(D, 1, .4); brushPose(Rf, 1, .4); faceD(D, { blink: .45 }); faceD(Rf, { blink: .45 });
      setCam(V(-.62, 1.92, 2.4), V(.08, 1.42, .05), 46); break;
    case 2: brushPose(D, .08); brushPose(Rf, 1, 0); faceD(D, { blink: .15, fear: .25 }); faceD(Rf, { blink: .15 });
      setCam(V(-.5, 1.82, 1.9), V(.06, 1.48, .0), 42); break;
    case 3: brushPose(D, .08); faceD(D, { fear: .55, wide: .25, lookY: .05 }); lights({ on: 1, flick: .55 });
      setCam(V(0, 1.6, -.45), V(0, 1.5, .7), 40); break;
    case 4: brushPose(D, 1, .4); brushPose(Rf, 1, .4); lights({ on: .45, flick: 1 });
      setCam(V(-.62, 1.92, 2.4), V(.08, 1.42, .05), 46); break;
    case 5: faceD(D, { smile: 1, blink: .1 }); faceD(Rf, { wide: .85, blink: 0 }); D.userData.brush.visible = false; Rf.userData.brush.visible = false;
      if (part === 'bottom') { D.visible = false; setCam(V(0, 1.6, .25), V(0, 1.56, -.66), 30); }
      else setCam(V(0, 1.6, -.4), V(0, 1.56, .7), 30);
      break;
    case 6: faceD(Rf, { wide: 1, blink: 0 }); D.visible = false; Rf.userData.brush.visible = false;
      setCam(V(.0, 1.6, .3), V(0, 1.595, -.66), 24); break;
    case 7: stand(w, D, 1.6); D.userData.brush.visible = false; faceD(D, { fear: .8 }); D.userData.head.rotation.y = .15;
      Rf.position.z = .13; Rf.userData.brush.visible = false; faceD(Rf, { wide: 1, blink: 0 }); Rf.userData.torso.rotation.x = .12;
      setGlass({ fog: 0, hands: false, writing: 0, breath: 1 });
      setCam(V(-.75, 1.9, 2.75), V(.05, 1.42, .3), 46); break;
    case 8: lights({ on: 0, flick: 0 }); D.visible = false; Rf.position.z = .13; Rf.userData.brush.visible = false; faceD(Rf, { wide: 1 }); palmsOnGlass(Rf);
      setGlass({ fog: 0, hands: false, writing: 0, breath: .6 });
      setCam(V(.4, 1.65, 2.55), V(0, 1.55, 0), 46); break;
    case 9: lights({ on: 0, morning: 1 }); stand(w, D, 1.35); D.userData.brush.visible = false; Rf.position.z = 1.35; Rf.userData.brush.visible = false;
      setGlass({ fog: 1, hands: true, writing: 0, breath: 0 });
      setCam(V(-.6, 1.75, 2.45), V(.05, 1.5, .1), 46); break;
    case 10: lights({ on: 0, morning: 1 }); D.visible = false; Rf.visible = false;
      setGlass({ fog: 1, hands: true, writing: 1, breath: 0 });
      setCam(V(0, 1.6, 2.15), V(0, 1.6, 0), 40); break;
    case 11: stand(w, D, .8); armsUp(D); faceD(D, { fear: .5 }); Rf.position.z = .8; Rf.userData.brush.visible = false; faceD(Rf, { smile: 1, wide: .4 });
      sheet.visible = true; sheet.position.set(0, 1.0, .05); sheet.rotation.set(0, 0, .04); lights({ on: 1, flick: .85 });
      setCam(V(-.62, 1.9, 2.4), V(.06, 1.42, .1), 46); break;
    case 12: case 13: case 14: {
      w.root.visible = true; lights({ on: 0, flick: 0 }); D.visible = false; Rf.visible = false;
      const Dp = w.Dp; sit(w, Dp, .3, .5, 0); holdPhone(Dp); faceD(Dp, { lookY: -.85, fear: i === 13 ? 1 : .35, wide: i === 13 ? .55 : 0, blink: 0 });
      Dp.userData.head.rotation.x = i === 13 ? 0 : .45;
      w.phone.position.set(.3, 1.03, .86); w.phone.rotation.set(.35, Math.PI, 0); w.phone.visible = true;
      w.Rp.position.set(0, 0, 0); w.resetPoseD(w.Rp); w.Rp.userData.brush.visible = false; faceD(w.Rp, { smile: 1, wide: .35, blink: 0 });
      if (i === 12) {
        w.renderPhone(gl, scene); w.screenM.map = w.rt.texture; w.screenM.color.set(0x8a94a6); w.screenL.intensity = .9;
        setCam(V(20.82, 1.45, .5), V(20.28, 1.02, .9), 40);
      } else if (i === 13) {
        w.Rd.visible = true; w.resetPoseD(w.Rd); w.Rd.position.set(-1.05, 0, -1.7); w.Rd.rotation.set(0, .25, 0); w.Rd.userData.brush.visible = false; faceD(w.Rd, { wide: 1, smile: .9, blink: 0 });
        w.screenL.intensity = 4; w.phone.visible = false;
        Dp.userData.arms.forEach((a, k) => { const s = k ? 1 : -1; a.g.rotation.set(-1.15, 0, -s * .1); a.el.rotation.set(-.25, 0, 0); });
        setCam(V(20.3, 1.18, 1.05), V(20.12, 1.32, -.3), 70);
      } else {
        w.phone.visible = false; Dp.visible = false;
        w.camera.position.copy(w.pcam.position); w.camera.quaternion.copy(w.pcam.quaternion); w.camera.fov = 34; w.camera.updateProjectionMatrix();
      }
      if (i === 13) { const l = w.screenL; l.position.set(0, 0, .15); }
      break;
    }
  }
}

// Borrador (storyboard): 14 fotogramas clave de los 5 reels.
import { V } from './lib.js';

export const SHOTS = [
  { reel: 1, t: '0:00', kind: 'hook', text: 'Si notas que tu reflejo tarda medio segundo más que tú en moverse… no lo mires a los ojos.', hl: 'medio segundo', desc: 'Gancho: negro, estática suave, subtítulos blancos palabra a palabra.' },
  { reel: 1, t: '0:07', text: 'Anoche me lavaba los dientes a las tres de la mañana.', hl: 'tres de la mañana', desc: 'Baño a media luz. Dani se cepilla de espaldas; su cara cansada en el espejo.' },
  { reel: 1, t: '0:17', text: '…el tipo del espejo tardó un instante en bajar el suyo.', hl: 'un instante', desc: 'PLANO CLAVE: Dani ya bajó el cepillo. El reflejo todavía lo tiene arriba.' },
  { reel: 1, t: '0:25', text: 'Pensé que era el sueño.', hl: 'sueño', desc: 'Contraplano desde el espejo: Dani inmóvil, el aplique parpadea.' },
  { reel: 1, t: '0:31', kind: 'cta', text: '¿Cuándo fue la última vez que miraste bien tu espejo de noche?', desc: 'Cierre / CTA + "Parte 2 →".' },
  { reel: 2, t: '0:12', split: true, text: 'Sonreí lentamente. Él no sonrió.', hl: 'no sonrió', desc: 'Dani sonríe de perfil; el reflejo, serio, con los ojos demasiado abiertos.' },
  { reel: 2, t: '0:24', text: 'Y entonces parpadeó. Yo no.', hl: 'parpadeó', desc: 'Primerísimo plano del reflejo a través del cristal, a mitad de parpadeo.' },
  { reel: 3, t: '0:15', text: '…pegando su nariz al vidrio desde el otro lado.', hl: 'su nariz al vidrio', desc: 'PLANO CLAVE: Dani retrocede hacia la puerta; el reflejo avanza y empaña el cristal.' },
  { reel: 3, t: '0:25', text: 'Apagué la luz de golpe y cerré con llave.', hl: 'cerré con llave', desc: 'Oscuridad. Desde la puerta: la silueta sigue pegada al cristal. "toc… toc…"' },
  { reel: 4, t: '0:12', text: '…empañado por dentro, con la marca de dos manos.', hl: 'por dentro', desc: 'Mañana, sol por la ventana. Espejo empañado DESDE DENTRO con dos manos.' },
  { reel: 4, t: '0:24', text: 'Y alguien había escrito algo.', hl: 'escrito', desc: 'Sobre el vaho, desde el otro lado: "NO ME DEJES AQUÍ".' },
  { reel: 5, t: '0:14', text: 'Y esta vez, él sonrió primero.', hl: 'sonrió primero', desc: 'La sábana del espejo resbala: el reflejo sonríe; Dani no.' },
  { reel: 5, t: '0:24', text: 'Recuerda la regla: sal sin darle la espalda. Yo se la di.', hl: 'Yo se la di', desc: 'GIRO: Dani atrapado dentro del espejo golpea el cristal; el otro se va.' },
  { reel: 5, t: '0:32', kind: 'cta', text: '¿Estás seguro de que eres el que está de este lado del espejo?', desc: 'El "otro" mira a cámara y sonríe. CTA + FIN.' },
];

function stand(w, T, z, rotY = Math.PI) { w.resetPoseD(T); T.position.set(0, 0, z); T.rotation.set(0, rotY, 0); T.visible = true; }
function palmsOnGlass(T) { T.userData.arms.forEach((a, i) => { const s = i ? 1 : -1; a.g.rotation.set(-1.45, 0, -s * .25); a.el.rotation.set(-.35, 0, 0); }); T.userData.brush.visible = false; }

export function applyShot(w, i, part) {
  const { D, Rf, setCam, lights, setGlass, faceD, brushPose, sheet } = w;
  sheet.visible = false; setGlass({ fog: 0, hands: false, writing: 0, breath: 0 });
  lights({ on: 1, flick: 1, morning: 0 });
  stand(w, D, .75); stand(w, Rf, .75);
  faceD(D, { blink: .12 }); faceD(Rf, { blink: .12 }); w.faceFill.intensity = 0;
  w.root.visible = true;
  switch (i) {
    case 0: w.root.visible = false; break;
    case 1: brushPose(D, 1, .4); brushPose(Rf, 1, .4); D.userData.head.rotation.x = .12; Rf.userData.head.rotation.x = .12;
      setCam(V(.5, 1.95, 2.45), V(-.02, 1.5, 0), 48); break;
    case 2: brushPose(D, .1); brushPose(Rf, 1, 0); faceD(D, { blink: .2, fear: .2 }); faceD(Rf, { blink: .2 });
      setCam(V(.42, 1.85, 1.85), V(-.06, 1.52, 0), 44); break;
    case 3: brushPose(D, .1); faceD(D, { fear: .55, wide: .25, lookY: .05 }); lights({ on: 1, flick: .55 });
      setCam(V(0, 1.62, -.4), V(0, 1.58, .7), 34); break;
    case 4: brushPose(D, 1, .4); brushPose(Rf, 1, .4); lights({ on: .45, flick: 1 });
      setCam(V(.42, 1.8, 2.05), V(-.02, 1.5, 0), 50); break;
    case 5: faceD(D, { smile: 1, blink: .1 }); faceD(Rf, { wide: .85, blink: 0 }); D.userData.brush.visible = false; Rf.userData.brush.visible = false;
      if (part === 'bottom') { w.D.visible = false; setCam(V(0, 1.6, .25), V(0, 1.59, -.66), 22); }
      else { setCam(V(0, 1.62, -.35), V(0, 1.59, .7), 22); }
      break;
    case 6: faceD(Rf, { wide: 1, blink: 0 }); D.visible = false; Rf.userData.brush.visible = false;
      setCam(V(.0, 1.6, .3), V(0, 1.595, -.66), 24); break;
    case 7: stand(w, D, 1.55); D.userData.brush.visible = false; faceD(D, { fear: .8 });
      Rf.position.z = .13; Rf.userData.brush.visible = false; faceD(Rf, { wide: 1, blink: 0 }); Rf.userData.torso.rotation.x = .12;
      setGlass({ fog: 0, hands: false, writing: 0, breath: 1 });
      setCam(V(.5, 1.82, 2.5), V(0, 1.55, 0), 48); break;
    case 8: lights({ on: 0, flick: 0 }); D.visible = false; Rf.position.z = .13; Rf.userData.brush.visible = false; faceD(Rf, { wide: 1 }); palmsOnGlass(Rf);
      setGlass({ fog: 0, hands: false, writing: 0, breath: .6 });
      setCam(V(.4, 1.65, 2.55), V(0, 1.6, 0), 46); break;
    case 9: lights({ on: 0, morning: 1 }); stand(w, D, 1.35); D.userData.brush.visible = false; Rf.position.z = 1.35; Rf.userData.brush.visible = false;
      setGlass({ fog: 1, hands: true, writing: 0, breath: 0 });
      setCam(V(.55, 1.62, 2.0), V(0, 1.6, 0), 44); break;
    case 10: lights({ on: 0, morning: 1 }); D.visible = false; Rf.visible = false;
      setGlass({ fog: 1, hands: true, writing: 1, breath: 0 });
      setCam(V(0, 1.6, 2.15), V(0, 1.6, 0), 40); break;
    case 11: lights({ on: 1, flick: .8 }); D.userData.brush.visible = false; Rf.userData.brush.visible = false; faceD(D, { fear: .4 }); faceD(Rf, { smile: 1, wide: .45 });
      sheet.visible = true; sheet.position.set(.08, 1.05, .05); sheet.rotation.set(0, 0, .3);
      setCam(V(.3, 1.72, 1.45), V(-.06, 1.55, 0), 46); break;
    case 12: stand(w, D, 2.0, 0); D.userData.brush.visible = false; faceD(D, { smile: .6 });
      Rf.position.z = .22; palmsOnGlass(Rf); faceD(Rf, { fear: 1, wide: .9, mouth: .9 });
      setGlass({ fog: 0, hands: false, writing: 0, breath: .5 });
      setCam(V(-.75, 1.68, 2.55), V(.05, 1.45, .6), 52); break;
    case 13: stand(w, D, 1.45, 0); D.userData.brush.visible = false; faceD(D, { smile: 1, wide: .35, blink: 0 });
      Rf.position.z = .22; palmsOnGlass(Rf); faceD(Rf, { fear: 1, wide: .9, mouth: .9 }); lights({ on: 1, flick: .7 });
      w.faceFill.position.set(.2, 1.75, 2.1); w.faceFill.intensity = 3; setCam(V(0, 1.6, 2.4), V(0, 1.56, 1.4), 40); break;
  }
}

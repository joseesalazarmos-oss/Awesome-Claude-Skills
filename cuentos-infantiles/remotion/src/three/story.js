// "Pipo y la manzana más grande": línea de tiempo (segundos) ajustada a las voces reales.
import { V, lerp, p, eo, eio, hash, vlerp } from './lib.js';
import { face, resetPose } from './chars.js';

export const T = {
  hookEnd: 4.2, hug: 4.6, spin: 11.2, stop: 14.6, rustle: 16.3, pop: 18.6, sad: 19.7,
  think: 24.5, look: 27.2, ask: 29.3, share: 31.4, split: 34.0, crack: 35.6, one: 37.0, two: 39.2,
  happy: 41.2, eat: 44.8, moral: 49.0, bye: 56.6, end: 60,
};
// cuándo habla cada uno (para mover la boca)
const SPEAK = {
  pipo: [[0.3, 1.25], [1.58, 3.85], [11.4, 12.7], [12.9, 14.4], [31.6, 32.15], [32.65, 33.8], [57.0, 58.4]],
  lila: [[19.9, 21.74], [22.02, 24.1], [41.4, 44.56]],
};
const talk = (who, t) => SPEAK[who].some(([a, b]) => t > a && t < b) ? .35 + .65 * Math.abs(Math.sin(t * 17 + (who === 'lila' ? 1 : 0))) : 0;
const blinkAt = (t, seed) => { const ph = (t + seed) % 3.3; return ph < .12 ? 1 : 0; };
const spring = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(10 * x);
const hop = (t, a, n, d = .45, h = .25) => { if (t < a || t > a + n * d) return 0; return h * Math.abs(Math.sin(((t - a) / d) * Math.PI)); };

const PIPO0 = V(-.32, 0, .55), LILA0 = V(.42, 0, .5);

export function updateStory(w, t) {
  const { Pipo, Lila, apple, setCam, bushL, butterflies } = w;
  resetPose(Pipo); resetPose(Lila);
  const P = Pipo.userData, L = Lila.userData;
  Pipo.position.copy(PIPO0); Pipo.rotation.set(0, .25, 0);
  Lila.position.copy(LILA0); Lila.rotation.set(0, -.3, 0); Lila.visible = t >= T.pop - .1;
  const breathe = (u, k) => u.body.scale.set(1, 1 + .015 * Math.sin(t * 2.4 + k), 1);
  breathe(P, 0); breathe(L, 1);
  apple.visible = true; apple.scale.setScalar(1); apple.rotation.set(0, 0, 0);
  apple.userData.halves.forEach(h => { h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.visible = true; });
  apple.userData.stem.visible = true; apple.userData.leaf.visible = true;
  bushL.scale.setScalar(1.0); bushL.rotation.set(0, 0, 0);
  butterflies.forEach(b => b.visible = false);

  let pf = { smile: 1, open: talk('pipo', t), blink: blinkAt(t, 0) };
  let lf = { smile: 1, open: talk('lila', t), blink: blinkAt(t, 1.4) };
  const hugApple = (k) => {   // la manzana en brazos de Pipo
    const hold = V(Pipo.position.x + .05, .55, Pipo.position.z + .45);
    P.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-1.25 * k, 0, s * lerp(.35, -.25, k)); });
    return hold;
  };

  if (t < T.hookEnd) {
    // GANCHO: la manzana brilla en el pasto, Pipo la descubre
    apple.position.set(.2, .3, 1.1); apple.rotation.y = t * .4;
    const k = spring(p(t, .15, .9));
    pf = { ...pf, wow: k, smile: 1 };
    P.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * lerp(.35, 2.5, k); });
    P.body.position.y = hop(t, .15, 1, .5, .18);
    const c = eio(p(t, 0, T.hookEnd));
    setCam(vlerp(V(.3, .75, 3.6), V(.12, 1.0, 4.4), c), vlerp(V(.02, .58, .85), V(-.05, .75, .7), c), 38);
  } else if (t < T.spin) {
    // la abraza; plano general del Bosque Arcoíris
    const k = eo(p(t, T.hug, T.hug + .7));
    const hold = hugApple(k);
    apple.position.copy(vlerp(V(.2, .3, 1.1), hold, k));
    P.body.position.y = hop(t, T.hug, 1, .5, .2);
    pf = { ...pf, smile: 1, blink: t > 6 && t < 7.2 ? .8 : pf.blink };   // ojitos felices
    P.head.rotation.z = .12 * Math.sin(t * 1.6);
    const c = eio(p(t, T.hookEnd, T.spin));
    setCam(vlerp(V(2.6, 4.2, 8.2), V(1.0, 1.35, 4.4), c), vlerp(V(-.3, 1.2, -1), V(-.25, .7, .4), c), lerp(42, 38, c));
  } else if (t < T.stop) {
    // gira feliz con la manzana: "¡Es toda para mí!"
    const hold = hugApple(1);
    const sp = eio(p(t, T.spin + .2, T.stop - .3));
    Pipo.rotation.y = .25 + sp * Math.PI * 4;
    P.body.position.y = hop(t, T.spin + .2, 6, .5, .15);
    const off = hold.clone().sub(Pipo.position); off.applyAxisAngle(V(0, 1, 0), Pipo.rotation.y - .25);
    apple.position.copy(Pipo.position).add(off);
    pf = { ...pf, smile: 1 };
    setCam(V(.2, 1.25, 4.3), V(-.3, .75, .5), 38);
  } else if (t < T.sad) {
    // "Pero entonces… un ruidito. ¡Grrrr!" — el arbusto se mueve y aparece Lila
    const hold = hugApple(1); apple.position.copy(hold);
    const lookB = eo(p(t, T.rustle - .3, T.rustle + .4));
    P.head.rotation.y = .7 * lookB; Pipo.rotation.y = .25 + .3 * lookB;
    const wob = t > T.rustle && t < T.pop ? Math.sin(t * 38) * .06 * (1 - p(t, T.pop - .2, T.pop)) : 0;
    bushL.rotation.z = wob; bushL.scale.set(1 + Math.abs(wob), 1 - Math.abs(wob) * .5, 1);
    pf = { ...pf, wow: t > T.pop ? .7 : .25 * lookB };
    // Lila asoma por detrás del arbusto y salta hacia Pipo
    const up = spring(p(t, T.pop, T.pop + .5));
    const hk = eio(p(t, T.pop + .5, T.sad + .3));
    Lila.position.set(lerp(1.35, LILA0.x, hk), lerp(-1.1, 0, up) + hop(t, T.pop + .5, 2, .4, .22), lerp(-1.4, LILA0.z, hk));
    lf = { ...lf, sad: .7, smile: .3 };
    const c = eio(p(t, T.stop, T.sad));
    setCam(vlerp(V(.2, 1.45, 5.5), V(.4, 1.4, 5.3), c), vlerp(V(.35, .8, -.3), V(.4, .78, -.2), c), 40);
  } else if (t < T.think) {
    // Lila triste: "tengo mucha hambre"
    const hold = hugApple(1); apple.position.copy(hold);
    P.head.rotation.y = .55; Pipo.rotation.y = .5;
    lf = { ...lf, sad: 1, smile: 0 };
    L.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * -lerp(.15, 1.05, eo(p(t, T.sad, T.sad + .8))); });
    L.arms[0].rotation.set(-.9, 0, .5);   // se toca la pancita
    L.head.rotation.z = .1; L.head.rotation.x = .12;
    const c = eio(p(t, T.sad, T.think));
    setCam(vlerp(V(.55, 1.05, 3.1), V(.52, 1.02, 2.85), c), V(.42, .9, .45), 34);
  } else if (t < T.share) {
    // Pipo mira la manzana… mira a Lila… "¿Tú qué harías?"
    const hold = hugApple(1); apple.position.copy(hold);
    lf = { ...lf, sad: 1, smile: 0 };
    L.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * -1.05; });
    const down = eo(p(t, T.think + .2, T.think + .8)) * (1 - eo(p(t, T.look - .3, T.look + .2)));
    const toL = eo(p(t, T.look - .2, T.look + .4)) * (1 - eo(p(t, T.ask - .2, T.ask + .3)));
    const toCam = eo(p(t, T.ask - .2, T.ask + .3));
    P.head.rotation.x = .38 * down - .05 * toCam; P.head.rotation.y = .7 * toL - .25 * toCam; P.head.rotation.z = .18 * toCam;
    pf = { ...pf, smile: .4, lookY: -.6 * down, lookX: .5 * toL };
    const c = eio(p(t, T.think, T.share));
    setCam(vlerp(V(.05, 1.25, 4.5), V(-.2, 1.15, 3.3), c), vlerp(V(.05, .85, .5), V(-.28, .95, .55), c), lerp(38, 34, c));
  } else if (t < T.split) {
    // "¡Lila! ¡Vamos a compartirla!": se la ofrece
    const k = eo(p(t, T.share, T.share + .7));
    Pipo.rotation.y = lerp(.25, .6, k);
    P.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-lerp(1.25, 1.5, k), 0, s * -.15); });
    apple.position.copy(vlerp(V(PIPO0.x + .05, .55, PIPO0.z + .45), V(.05, .72, .85), k));
    pf = { ...pf, smile: 1 };
    lf = { ...lf, sad: lerp(1, 0, eo(p(t, T.share + 1, T.share + 2))), wow: .4 * eo(p(t, T.share + 1, T.share + 1.6)) };
    L.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * -lerp(1.05, .15, eo(p(t, T.share + 1, T.share + 2))); });
    const c = eio(p(t, T.share, T.split));
    setCam(vlerp(V(.05, 1.25, 4.5), V(.05, 1.2, 4.2), c), V(.05, .82, .5), 38);
  } else if (t < T.happy) {
    // la manzana se parte en dos: una mitad para Pipo… y otra para Lila
    Pipo.rotation.y = .6; Lila.rotation.y = -.55;
    const mid = V(.05, .78, .85);
    apple.position.copy(mid);
    const cr = eo(p(t, T.crack, T.crack + .5));
    const H = apple.userData.halves;
    H[0].position.x = .14 * cr; H[1].position.x = -.14 * cr;
    H[0].rotation.z = -.5 * cr; H[1].rotation.z = .5 * cr;
    apple.userData.stem.visible = cr < .5; apple.userData.leaf.visible = cr < .5;
    apple.rotation.y = -Math.PI / 2 * (1 - cr) + Math.sin(t * 2) * .05;   // de frente al corte
    // cada mitad viaja a su dueño
    const g1 = eio(p(t, T.one, T.one + .8)), g2 = eio(p(t, T.two, T.two + .8));
    const pipoHand = V(PIPO0.x + .1, .62, PIPO0.z + .42).sub(mid), lilaHand = V(LILA0.x - .1, .55, LILA0.z + .38).sub(mid);
    // H[1] (x<0 tras el giro) para Pipo, H[0] para Lila
    H[1].position.add(pipoHand.clone().multiplyScalar(g1).applyAxisAngle(V(0, 1, 0), -apple.rotation.y));
    H[0].position.add(lilaHand.clone().multiplyScalar(g2).applyAxisAngle(V(0, 1, 0), -apple.rotation.y));
    P.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-lerp(1.5, 1.2, g1), 0, s * -.15); });
    L.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-1.3 * eo(p(t, T.two - .4, T.two + .4)), 0, s * -.15); });
    pf = { ...pf, smile: 1, wow: .3 * cr * (1 - g1) };
    lf = { ...lf, smile: 1, wow: .5 * (1 - g2) * cr };
    const c = eio(p(t, T.split, T.happy));
    setCam(vlerp(V(.05, 1.05, 3.6), V(.05, 1.15, 4.2), c), V(.05, .8, .6), lerp(34, 38, c));
  } else if (t < T.moral) {
    // ¡Gracias, Pipo!: Lila salta feliz; luego comen juntos con mariposas
    Pipo.rotation.y = .5; Lila.rotation.y = -.5;
    const H = apple.userData.halves; apple.userData.stem.visible = false; apple.userData.leaf.visible = false;
    apple.rotation.set(0, 0, 0); apple.position.set(0, 0, 0);
    const lilaY = hop(t, T.happy + .1, 4, .45, .3);
    Lila.position.y = lilaY;
    H[1].position.set(PIPO0.x + .12, .62, PIPO0.z + .42); H[1].rotation.set(0, -.6, -.3);
    H[0].position.set(LILA0.x - .1, .55 + lilaY, LILA0.z + .38); H[0].rotation.set(0, .6, .3);
    P.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-1.2, 0, s * -.15); });
    L.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-1.3, 0, s * -.15); });
    const eating = t > T.eat;
    if (eating) {   // mordiscos: la mitad sube a la boca
      const bp = (t - T.eat) % 1.3, bite = bp < .35 ? Math.sin(bp / .35 * Math.PI) : 0;
      const bp2 = (t - T.eat + .6) % 1.3, bite2 = bp2 < .35 ? Math.sin(bp2 / .35 * Math.PI) : 0;
      H[1].position.y += .3 * bite; H[0].position.y += .27 * bite2;
      pf = { ...pf, open: .6 * bite, smile: 1, blink: bite > .5 ? .9 : pf.blink };
      lf = { ...lf, open: .6 * bite2, smile: 1, blink: bite2 > .5 ? .9 : lf.blink };
      butterflies.forEach((b, i) => {
        b.visible = true; const a = t * (.8 + i * .2) + i * 2;
        b.position.set(.15 + Math.cos(a) * (1 + i * .3), 1.4 + Math.sin(a * 1.7) * .2 + i * .15, .4 + Math.sin(a) * .6);
        b.rotation.y = -a; const f = Math.sin(t * 28 + i) * .9; b.userData.wl.rotation.z = f; b.userData.wr.rotation.z = -f;
      });
    } else {
      lf = { ...lf, smile: 1, wow: .25 };
    }
    const c = eio(p(t, T.happy, T.moral));
    setCam(eating ? vlerp(V(.05, 1.45, 4.7), V(.05, 1.35, 4.2), p(t, T.eat, T.moral)) : V(.4, 1.1, 3.4), eating ? V(.05, .85, .5) : V(.4, .85, .5), eating ? 40 : 36);
  } else {
    // moraleja y despedida: abrazo y saludo
    apple.visible = false;
    const hugK = eo(p(t, T.moral, T.moral + .8)) * (1 - eo(p(t, T.bye - .3, T.bye + .3)));
    Pipo.position.x = lerp(PIPO0.x, -.22, hugK); Lila.position.x = lerp(LILA0.x, .32, hugK);
    Pipo.rotation.y = lerp(.25, .5, hugK); Lila.rotation.y = lerp(-.3, -.5, hugK);
    P.arms[1].rotation.set(-.9 * hugK, 0, .35 + .4 * hugK); L.arms[0].rotation.set(-.9 * hugK, 0, -.35 - .4 * hugK);
    pf = { ...pf, smile: 1, blink: hugK > .9 && t < T.moral + 3 ? .85 : pf.blink }; lf = { ...lf, smile: 1, blink: hugK > .9 && t < T.moral + 3 ? .85 : lf.blink };
    if (t > T.bye) {   // ¡Adiós, amiguitos!
      const wv = eo(p(t, T.bye, T.bye + .4));
      P.arms[0].rotation.z = -lerp(.35, 2.5, wv) + Math.sin(t * 12) * .25 * wv;
      L.arms[1].rotation.z = lerp(.35, 2.5, wv) - Math.sin(t * 12 + 1) * .25 * wv;
      Pipo.rotation.y = .15; Lila.rotation.y = -.15;
      P.body.position.y = hop(t, T.bye + .1, 4, .4, .1); L.body.position.y = hop(t, T.bye + .3, 4, .4, .12);
    }
    const c = eio(p(t, T.moral, T.end));
    setCam(vlerp(V(.05, 1.3, 4.9), V(.05, 1.25, 4.6), c), V(.05, .9, .5), 40);
  }
  face(Pipo, pf); face(Lila, lf);
}

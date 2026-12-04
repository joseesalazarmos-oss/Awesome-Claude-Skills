// hoja de modelo (solo para revisión): ?sheet=1
import { frame, reset, translate, scale, screenRect, push, pop, text } from './engine/toon.js';
import { tono, nora, buzon, alarmClock } from './engine/chars.js';
import * as Wd from './engine/worlds.js';
export const DUR = 2, EV = [], TEXTS = [];
export function render(t) {
  frame(t); screenRect('#d9d2e9');
  const k = Math.floor(t);
  if (k === 0) {
    reset(); Wd.home(t, { ring: 0 });
    reset(); tono({ x: 300, y: 1350, t, look: [.6, 0], mouth: { o: .5 } });
    reset(); nora({ x: 780, y: 1350, t, scr: { mode: 'face', o: .6 }, arm: { a1: 2.4, a2: -1.6, grip: .3 } });
  } else {
    reset(); Wd.prod(t);
    reset(); tono({ x: 300, y: 1350, t, wide: 1, jit: .6, antenna: .8, brow: 1, mouth: { o: .9, sm: -.6 }, extra: [[160, -180], [-120, -150], [180, -240], [-160, -220]], sweat: t });
    reset(); nora({ x: 780, y: 1350, t, scr: { mode: 'face', curve: 1, note: 1 }, arm: { a1: 3.6, a2: .8, grip: .8, button: 1 } });
    reset(); buzon(820, 1800, .9, t, { chomp: .7 });
    reset(); Wd.portal(540, 500, 230, t);
  }
}

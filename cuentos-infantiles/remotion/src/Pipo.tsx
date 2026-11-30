import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
// @ts-ignore
import { createWorld } from './three/world.js';
// @ts-ignore
import { updateStory, T } from './three/story.js';
import CAPS from './captions.json';

// tipografía redonda infantil (Fredoka, licencia OFL)
const fontHandle = delayRender('fuente');
const ff = new FontFace('Fredoka', `url(${staticFile('Fredoka.ttf')})`, { weight: '300 700' });
ff.load().then((f) => { (document as any).fonts.add(f); continueRender(fontHandle); }).catch(() => continueRender(fontHandle));

const FONT = 'Fredoka, "DejaVu Sans", sans-serif';
const ease = Easing.bezier(.22, 1, .36, 1);   // --ease-out de la skill motion-animado
const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const COLOR: Record<string, string> = { narr: '#6a3fc8', pipo: '#b8621b', lila: '#e0527e' };
const HL: Record<string, string> = { narr: '#ffd23f', pipo: '#ffb13d', lila: '#ff8fb6' };

const World: React.FC<{ world: any; t: number }> = ({ world, t }) => {
  const scene = useThree((s) => s.scene);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  React.useLayoutEffect(() => { set({ camera: world.camera }); }, [world, set]);
  if (world.root.parent !== scene) scene.add(world.root);
  world.camera.aspect = size.width / size.height;
  updateStory(world, t);
  return <primitive object={world.root} />;
};

type Word = { w: string; t: number; hl: boolean };
type Chunk = { who: string; start: number; end: number; words: Word[] };

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = (CAPS as Chunk[]).find((k) => t >= k.start - .05 && t < k.end);
  if (!c) return null;
  const exit = interpolate(t, [c.end - .15, c.end], [1, 0], clamp);
  const stroke = COLOR[c.who];
  const top = t >= T.moral && t < T.bye ? 1460 : 1500;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top, textAlign: 'center', opacity: exit, fontFamily: FONT, fontWeight: 700, fontSize: 78, lineHeight: 1.15 }}>
      {c.words.map((w, i) => {
        const k = spring({ frame: Math.round((t - w.t) * 30), fps: 30, config: { damping: 11, stiffness: 170 } });
        const a = interpolate(t, [w.t, w.t + .12], [0, 1], clamp);
        return (
          <span key={i} style={{ display: 'inline-block', marginRight: '0.25em', opacity: a,
            transform: `translateY(${(1 - k) * 30}px) scale(${.6 + .4 * k})`,
            color: w.hl ? HL[c.who] : '#fff', WebkitTextStroke: `10px ${stroke}`, paintOrder: 'stroke fill',
            textShadow: '0 6px 0 rgba(0,0,0,.18)' }}>{w.w}</span>
        );
      })}
    </div>
  );
};

const Sparkles: React.FC<{ t: number; x: number; y: number; a: number }> = ({ t, x, y, a }) => (
  <>
    {Array.from({ length: 9 }).map((_, i) => {
      const ph = (t * 1.3 + i * .37) % 1, ang = i * 2.1;
      const r = 90 + 140 * ph, s = Math.sin(ph * Math.PI);
      return <div key={i} style={{ position: 'absolute', left: x + Math.cos(ang) * r - 25, top: y + Math.sin(ang) * r * .8 - 25, width: 50, height: 50, opacity: a * s, transform: `scale(${.4 + s}) rotate(${t * 90 + i * 30}deg)`, fontSize: 50, lineHeight: '50px', textAlign: 'center', color: i % 2 ? '#fff6a8' : '#ffffff', textShadow: '0 0 18px #ffe066' }}>✦</div>;
    })}
  </>
);

export const PipoReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const world = useMemo(() => createWorld(), []);
  const sp = (at: number, d = 12, st = 170) => spring({ frame: frame - Math.round(at * fps), fps, config: { damping: d, stiffness: st } });
  // título
  const title = sp(4.35), titleOut = interpolate(t, [7.6, 8.1], [1, 0], clamp);
  // burbujas de pensamiento
  const bub = sp(T.ask), bubOut = interpolate(t, [T.share - .3, T.share], [1, 0], clamp);
  // números 1 y 2
  const one = sp(T.one, 9), two = sp(T.two, 9), numOut = interpolate(t, [T.happy - .3, T.happy], [1, 0], clamp);
  // corazones
  const heartsA = interpolate(t, [T.happy, T.happy + .3, T.eat - .3, T.eat], [0, 1, 1, 0], clamp);
  // moraleja
  const card = sp(T.moral + .2, 11, 140), cardOut = interpolate(t, [T.bye - .4, T.bye], [1, 0], clamp);
  const endFade = interpolate(t, [T.end - .6, T.end], [0, 1], clamp);
  const flash = interpolate(t, [T.crack, T.crack + .25], [.7, 0], clamp) * (t >= T.crack ? 1 : 0);
  return (
    <AbsoluteFill style={{ backgroundColor: '#a9dcff' }}>
      <Audio src={staticFile('pipo.wav')} />
      <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.1; }}>
        <World world={world} t={t} />
      </ThreeCanvas>
      {t < T.hookEnd && <Sparkles t={t} x={720} y={1180} a={interpolate(t, [.1, .5, 3.6, 4.2], [0, 1, 1, 0], clamp)} />}
      {t > T.hug && t < T.spin && <Sparkles t={t} x={380} y={1100} a={interpolate(t, [T.hug, T.hug + .5, 10.5, 11], [0, .7, .7, 0], clamp)} />}
      {flash > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(255,255,240,${flash})` }} />}
      {/* título */}
      {t > 4.3 && t < 8.1 && (
        <div style={{ position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: titleOut }}>
          <div style={{ transform: `scale(${title}) rotate(${(1 - title) * -8}deg)`, background: '#fff', borderRadius: 50, padding: '26px 54px', boxShadow: '0 14px 0 #ff9f43, 0 20px 40px rgba(0,0,0,.18)', textAlign: 'center', fontFamily: FONT }}>
            <div style={{ fontSize: 40, fontWeight: 600, color: '#ff7a59', letterSpacing: 2 }}>Cuentos del Bosque Arcoíris</div>
            <div style={{ fontSize: 70, fontWeight: 700, color: '#6a3fc8', lineHeight: 1.05 }}>Pipo y la manzana<br />más grande</div>
          </div>
        </div>
      )}
      {/* ¿Tú qué harías? */}
      {t > T.ask && t < T.share && (
        <div style={{ position: 'absolute', top: 240, left: 0, right: 0, height: 460, opacity: bubOut }}>
          {[[300, 560, 26], [360, 470, 40]].map(([x, y, r], i) => <div key={i} style={{ position: 'absolute', left: x, top: y - 240, width: r * 2, height: r * 2, borderRadius: '50%', background: '#fff', transform: `scale(${sp(T.ask + i * .12)})`, boxShadow: '0 6px 14px rgba(0,0,0,.12)' }} />)}
          <div style={{ position: 'absolute', left: 330, top: 0, width: 520, height: 230, borderRadius: 120, background: '#fff', transform: `scale(${bub})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, boxShadow: '0 10px 24px rgba(0,0,0,.15)', fontFamily: FONT }}>
            <span style={{ fontSize: 110 }}>🍎</span>
            <span style={{ fontSize: 130, fontWeight: 700, color: '#6a3fc8', transform: `rotate(${Math.sin(t * 6) * 12}deg)`, display: 'inline-block' }}>?</span>
          </div>
        </div>
      )}
      {/* 1 y 2 */}
      {t > T.one && t < T.happy && (
        <div style={{ position: 'absolute', top: 170, left: 150, transform: `scale(${one})`, opacity: numOut, fontFamily: FONT, fontWeight: 700, fontSize: 240, color: '#ffb13d', WebkitTextStroke: '16px #fff', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,.15)' }}>1</div>
      )}
      {t > T.two && t < T.happy && (
        <div style={{ position: 'absolute', top: 170, right: 150, transform: `scale(${two})`, opacity: numOut, fontFamily: FONT, fontWeight: 700, fontSize: 240, color: '#ff6fa3', WebkitTextStroke: '16px #fff', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,.15)' }}>2</div>
      )}
      {/* corazones */}
      {heartsA > 0 && Array.from({ length: 10 }).map((_, i) => {
        const ph = ((t - T.happy) * .45 + i * .1) % 1;
        return <div key={i} style={{ position: 'absolute', left: 520 + Math.sin(i * 2.3 + t * 2) * 260, top: 1150 - ph * 800, fontSize: 70 + (i % 3) * 20, opacity: heartsA * Math.sin(ph * Math.PI), transform: `scale(${.6 + ph * .6})` }}>💖</div>;
      })}
      {/* moraleja */}
      {t > T.moral && t < T.bye && (
        <div style={{ position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: cardOut }}>
          <div style={{ transform: `scale(${card})`, background: 'linear-gradient(180deg,#fff 0%,#fff6dc 100%)', borderRadius: 60, padding: '34px 56px 40px', boxShadow: '0 14px 0 #ffd23f, 0 24px 50px rgba(0,0,0,.2)', textAlign: 'center', fontFamily: FONT, position: 'relative' }}>
            <div style={{ fontSize: 44, fontWeight: 600, color: '#ff7a59', letterSpacing: 3 }}>⭐ MORALEJA ⭐</div>
            <div style={{ fontSize: 86, fontWeight: 700, color: '#6a3fc8', lineHeight: 1.05, marginTop: 8 }}>Compartir nos<br />hace felices</div>
          </div>
        </div>
      )}
      {t > T.moral + .3 && t < T.bye && Array.from({ length: 12 }).map((_, i) => {
        const ph = ((t - T.moral) * .5 + i / 12) % 1;
        return <div key={'s' + i} style={{ position: 'absolute', left: 540 + Math.cos(i * 0.52 + t) * (420 + ph * 40) - 25, top: 420 + Math.sin(i * 0.52 + t) * 250 - 25, fontSize: 46, color: '#ffd23f', opacity: cardOut * Math.sin(ph * Math.PI), textShadow: '0 0 12px #fff' }}>★</div>;
      })}
      <Captions t={t} />
      {endFade > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${endFade})` }} />}
    </AbsoluteFill>
  );
};

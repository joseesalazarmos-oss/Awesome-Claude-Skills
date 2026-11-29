import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
// @ts-ignore
import { createWorld } from './three/world.js';
// @ts-ignore
import { updateReel3, TL3 as TL } from './three/reel3.js';
import CAPS from './captions3.json';

const SANS = '"DejaVu Sans", sans-serif';
const SERIF = '"DejaVu Serif", serif';
const RED = '#ff4d42';
const ease = Easing.bezier(.22, 1, .36, 1);   // --ease-out de la skill motion-animado
const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

const World: React.FC<{ world: any; t: number; part?: string }> = ({ world, t, part }) => {
  const scene = useThree((s) => s.scene);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  React.useLayoutEffect(() => { set({ camera: world.camera }); }, [world, set]);
  if (world.root.parent !== scene) scene.add(world.root);
  scene.background = new THREE.Color(0x030303);
  world.camera.aspect = size.width / size.height;
  updateReel3(world, t);
  return <primitive object={world.root} />;
};

type Word = { w: string; t: number; hl: boolean };
type Chunk = { line: number; start: number; end: number; words: Word[] };

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = (CAPS as Chunk[]).find((k) => t >= k.start - .05 && t < k.end);
  if (!c) return null;
  const cta = c.line === 4, sfx = c.line === 9;
  const close = t < TL.hookEnd || (t >= TL.close && t < TL.door);
  const top = sfx ? 880 : cta ? 300 : (t >= TL.close && t < TL.door) ? 330 : close ? 1740 : t < TL.wide ? 1560 : t >= TL.door ? 1500 : 1600;
  const exit = interpolate(t, [c.end - .15, c.end], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top, textAlign: 'center', opacity: exit,
      fontFamily: cta || sfx ? SERIF : SANS, fontStyle: sfx ? 'italic' : 'normal', fontWeight: 800, fontSize: sfx ? 96 : cta ? 84 : 72, lineHeight: 1.18,
      letterSpacing: sfx ? 6 : 0 }}>
      {c.words.map((w, i) => {
        const k = interpolate(t, [w.t, w.t + .22], [0, 1], { ...clamp, easing: ease });
        return (
          <span key={i} style={{ display: 'inline-block', marginRight: '0.28em', opacity: k,
            transform: `translateY(${(1 - k) * 24}px) scale(${.92 + .08 * k})`,
            color: sfx ? 'rgba(220,220,220,.85)' : w.hl ? RED : '#fff',
            textShadow: w.hl ? `0 0 18px rgba(255,77,66,.55), 0 0 6px #000, 0 4px 6px #000` : '0 0 6px #000, 0 0 16px #000, 0 4px 6px #000' }}>{w.w}</span>
        );
      })}
    </div>
  );
};

export const Reel3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const world = useMemo(() => createWorld(width, height), [width, height]);
  const staticBurst = (t < .25) || (t > TL.hookEnd - .12 && t < TL.hookEnd + .1) || (t > TL.touch - .03 && t < TL.touch + .12) || (t > TL.off - .05 && t < TL.off + .08) || (t > TL.cta - .1 && t < TL.cta + .12) || (t > TL.knock - .03 && t < TL.knock + .1);
  const cold = interpolate(t, [TL.chill - .2, TL.chill + .6, TL.wide - .4, TL.wide], [0, 1, 1, 0], clamp) * (.8 + .2 * Math.sin(t * 5));
  // la puerta se cierra: hoja negra desde la derecha con canto iluminado
  const doorK = interpolate(t, [TL.shut, TL.lock], [0, 1], { ...clamp, easing: Easing.bezier(.6, 0, .9, .4) });
  const black = t >= TL.lock && t < TL.cta;
  const ctaDark = interpolate(t, [TL.cta + .3, TL.cta + 1.2], [0, .35], clamp);
  const part = spring({ frame: frame - Math.round(26.4 * fps), fps, config: { damping: 14, stiffness: 160 } });
  const labelA = interpolate(t, [.3, .8], [0, 1], clamp) * (black ? 0 : 1);
  const endFade = interpolate(t, [TL.end - .6, TL.end], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('reel3.wav')} />
      {(
        <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
          <World world={world} t={t} />
        </ThreeCanvas>
      )}
      {cold > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, rgba(120,170,255,0) 30%, rgba(90,140,230,${.38 * cold}) 100%)`, mixBlendMode: 'screen' }} />}
      {cold > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(60,110,200,${.12 * cold})`, mixBlendMode: 'color' }} />}
      {doorK > 0 && t < TL.lock && (
        <>
          <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: width * doorK, background: 'linear-gradient(90deg, #0b0b0c 0%, #000 30%)' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, right: width * doorK - 6, width: 6, background: 'rgba(255,220,170,.35)', filter: 'blur(3px)' }} />
        </>
      )}
      {black && <AbsoluteFill style={{ backgroundColor: '#000' }} />}
      {black && (
        <svg width={width} height={height} style={{ position: 'absolute', opacity: .07 }}>
          <filter id="bk"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={frame % 17} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="100%" height="100%" filter="url(#bk)" />
        </svg>
      )}
      {staticBurst && (
        <svg width={width} height={height} style={{ position: 'absolute', opacity: .75 }}>
          <filter id="sb"><feTurbulence type="fractalNoise" baseFrequency=".85 .03" numOctaves={1} seed={frame % 11} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="100%" height="100%" filter="url(#sb)" />
        </svg>
      )}
      {ctaDark > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${ctaDark})` }} />}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(0,0,0,.7) 100%)' }} />
      <svg width={width} height={height} style={{ position: 'absolute', mixBlendMode: 'overlay', opacity: .16 }}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves={1} seed={frame % 9} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#gr)" />
      </svg>
      <Captions t={t} />
      <div style={{ position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center', opacity: labelA, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: 'rgba(255,255,255,.78)' }}>
        MEDIO SEGUNDO · PARTE 3/5
      </div>
      {t > 26.3 && (
        <div style={{ position: 'absolute', top: 1640, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${part})`, opacity: Math.min(1, part * 1.4), fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: 6, color: '#fff', background: RED, borderRadius: 60, padding: '18px 46px', boxShadow: '0 0 40px rgba(255,77,66,.45)' }}>
            PARTE 4 →
          </div>
        </div>
      )}
      {endFade > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${endFade})` }} />}
    </AbsoluteFill>
  );
};

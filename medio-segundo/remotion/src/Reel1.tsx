import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
// @ts-ignore
import { createWorld } from './three/world.js';
// @ts-ignore
import { updateReel1, TL } from './three/reel1.js';
import CAPS from './captions1.json';

const SANS = '"DejaVu Sans", sans-serif';
const SERIF = '"DejaVu Serif", serif';
const RED = '#ff4d42';
const ease = Easing.bezier(.22, 1, .36, 1);   // --ease-out de la skill motion-animado
const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

const World: React.FC<{ world: any; t: number }> = ({ world, t }) => {
  const scene = useThree((s) => s.scene);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  React.useLayoutEffect(() => { set({ camera: world.camera }); }, [world, set]);
  if (world.root.parent !== scene) scene.add(world.root);
  scene.background = new THREE.Color(0x030303);
  world.camera.aspect = size.width / size.height;
  updateReel1(world, t);
  return <primitive object={world.root} />;
};

type Word = { w: string; t: number; hl: boolean };
type Chunk = { line: number; start: number; end: number; words: Word[] };

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = (CAPS as Chunk[]).find((k) => t >= k.start - .05 && t < k.end);
  if (!c) return null;
  const hook = c.line === 0, cta = c.line === 4;
  const exit = interpolate(t, [c.end - .15, c.end], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: hook ? 760 : cta ? 700 : 1180, textAlign: 'center', opacity: exit,
      fontFamily: cta ? SERIF : SANS, fontWeight: 800, fontSize: hook ? 82 : cta ? 84 : 72, lineHeight: 1.18 }}>
      {c.words.map((w, i) => {
        const k = interpolate(t, [w.t, w.t + .22], [0, 1], { ...clamp, easing: ease });
        return (
          <span key={i} style={{ display: 'inline-block', marginRight: '0.28em', opacity: k,
            transform: `translateY(${(1 - k) * 24}px) scale(${.92 + .08 * k})`,
            color: w.hl ? RED : '#fff',
            textShadow: w.hl ? `0 0 18px rgba(255,77,66,.55), 0 0 6px #000, 0 4px 6px #000` : '0 0 6px #000, 0 0 16px #000, 0 4px 6px #000' }}>{w.w}</span>
        );
      })}
    </div>
  );
};

export const Reel1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const world = useMemo(() => createWorld(width, height), [width, height]);
  const hook = t < TL.hookEnd;
  const staticBurst = (t > TL.hookEnd - .45 && t < TL.hookEnd + .1) || (t > TL.lightsOut - .1 && t < TL.lightsOut + .15);
  const fadeIn = interpolate(t, [TL.hookEnd - .4, TL.hookEnd + .3], [1, 0], clamp);
  const ctaDark = interpolate(t, [TL.ctaStart, TL.ctaStart + .8], [0, .55], clamp);
  const part = spring({ frame: frame - Math.round(33.8 * fps), fps, config: { damping: 14, stiffness: 160 } });
  const labelA = interpolate(t, [TL.hookEnd, TL.hookEnd + .5], [0, 1], clamp);
  const endFade = interpolate(t, [TL.end - .6, TL.end], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('reel1.wav')} />
      {!hook || t > TL.hookEnd - .4 ? (
        <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
          <World world={world} t={t} />
        </ThreeCanvas>
      ) : null}
      {hook && (
        <svg width={width} height={height} style={{ position: 'absolute', opacity: .2 + .06 * Math.sin(t * 9) }}>
          <filter id="st"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={frame % 23} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="100%" height="100%" filter="url(#st)" />
        </svg>
      )}
      {fadeIn > 0 && !hook && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${fadeIn})` }} />}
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
        MEDIO SEGUNDO · PARTE 1/5
      </div>
      {t > 33.7 && (
        <div style={{ position: 'absolute', top: 1290, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${part})`, opacity: Math.min(1, part * 1.4), fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: 6, color: '#fff', background: RED, borderRadius: 60, padding: '18px 46px', boxShadow: '0 0 40px rgba(255,77,66,.45)' }}>
            PARTE 2 →
          </div>
        </div>
      )}
      {endFade > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${endFade})` }} />}
    </AbsoluteFill>
  );
};

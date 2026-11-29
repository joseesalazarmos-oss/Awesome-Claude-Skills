import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
// @ts-ignore
import { createWorld } from './three/world.js';
// @ts-ignore
import { updateReel2, TL2 as TL } from './three/reel2.js';
import CAPS from './captions2.json';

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
  updateReel2(world, t, part);
  return <primitive object={world.root} />;
};

type Word = { w: string; t: number; hl: boolean };
type Chunk = { line: number; start: number; end: number; words: Word[] };

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = (CAPS as Chunk[]).find((k) => t >= k.start - .05 && t < k.end);
  if (!c) return null;
  const hook = c.line === 0, cta = c.line === 4; const split = t >= TL.split && t < TL.eyes; const close = t < TL.hookEnd || (t >= TL.eyes && t < TL.cta);
  const exit = interpolate(t, [c.end - .15, c.end], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: close ? 1740 : cta ? 760 : split ? 175 : 1180, textAlign: 'center', opacity: exit,
      fontFamily: cta ? SERIF : SANS, fontWeight: 800, fontSize: hook ? 82 : cta ? 84 : split ? 62 : 72, lineHeight: 1.18 }}>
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

export const Reel2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const world = useMemo(() => createWorld(width, height), [width, height]);
  const world2 = useMemo(() => createWorld(width, height / 2), [width, height]);
  const isSplit = t >= TL.split && t < TL.eyes;
  const slideTop = interpolate(t, [TL.split, TL.split + .35], [-width, 0], { ...clamp, easing: ease });
  const slideBot = interpolate(t, [TL.split + .12, TL.split + .47], [width, 0], { ...clamp, easing: ease });
  const hook = false;
  const staticBurst = (t < .25) || (t > TL.hookEnd - .12 && t < TL.hookEnd + .1) || (t > TL.eyes - .08 && t < TL.eyes + .06) || (t > TL.blinkR - .04 && t < TL.blinkR + .08);
  const fadeIn = 0;
  const ctaDark = interpolate(t, [TL.cta, TL.cta + .8], [0, .55], clamp);
  const part = spring({ frame: frame - Math.round(26.2 * fps), fps, config: { damping: 14, stiffness: 160 } });
  const labelA = interpolate(t, [.3, .8], [0, 1], clamp);
  const endFade = interpolate(t, [TL.end - .6, TL.end], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('reel2.wav')} />
      {isSplit ? (
        <>
          <div style={{ position: 'absolute', top: 0, left: 0, transform: `translateX(${slideTop}px)` }}>
            <ThreeCanvas width={width} height={height / 2} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
              onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
              <World world={world} t={t} part="top" />
            </ThreeCanvas>
          </div>
          <div style={{ position: 'absolute', top: height / 2, left: 0, transform: `translateX(${slideBot}px)` }}>
            <ThreeCanvas width={width} height={height / 2} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
              onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
              <World world={world2} t={t} part="bottom" />
            </ThreeCanvas>
          </div>
          <div style={{ position: 'absolute', top: height / 2 - 5, left: 0, right: 0, height: 10, background: '#000' }} />
          <div style={{ position: 'absolute', top: 860, left: 60, opacity: interpolate(t, [TL.split + .3, TL.split + .6], [0, 1], clamp), fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: '#fff', textShadow: '0 0 10px #000' }}>YO</div>
          <div style={{ position: 'absolute', top: 1010 + 640, left: 60, opacity: interpolate(t, [TL.split + .45, TL.split + .75], [0, 1], clamp), fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: RED, textShadow: '0 0 10px #000' }}>ÉL</div>
        </>
      ) : (
        <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
          <World world={world} t={t} />
        </ThreeCanvas>
      )}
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
      <div style={{ position: 'absolute', top: isSplit ? 92 : 130, left: 0, right: 0, textAlign: 'center', opacity: labelA, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: 'rgba(255,255,255,.78)' }}>
        MEDIO SEGUNDO · PARTE 2/5
      </div>
      {t > 26.1 && (
        <div style={{ position: 'absolute', top: 1290, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${part})`, opacity: Math.min(1, part * 1.4), fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: 6, color: '#fff', background: RED, borderRadius: 60, padding: '18px 46px', boxShadow: '0 0 40px rgba(255,77,66,.45)' }}>
            PARTE 3 →
          </div>
        </div>
      )}
      {endFade > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${endFade})` }} />}
    </AbsoluteFill>
  );
};

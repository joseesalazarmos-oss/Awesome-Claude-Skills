import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
// @ts-ignore
import { createWorld } from './three/world.js';
// @ts-ignore
import { updateReel5, TL5 as TL } from './three/reel5.js';
import CAPS from './captions5.json';

const SANS = '"DejaVu Sans", sans-serif';
const SERIF = '"DejaVu Serif", serif';
const RED = '#ff4d42';
const ease = Easing.bezier(.22, 1, .36, 1);   // --ease-out de la skill motion-animado
const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

const World: React.FC<{ world: any; t: number }> = ({ world, t }) => {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  React.useLayoutEffect(() => { set({ camera: world.camera }); }, [world, set]);
  if (world.root.parent !== scene) scene.add(world.root);
  scene.background = new THREE.Color(0x030303);
  world.camera.aspect = size.width / size.height;
  updateReel5(world, t, gl, scene);
  return <primitive object={world.root} />;
};

type Word = { w: string; t: number; hl: boolean };
type Chunk = { line: number; start: number; end: number; words: Word[] };

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = (CAPS as Chunk[]).find((k) => t >= k.start - .05 && t < k.end);
  if (!c) return null;
  const cta = c.line === 4, sfx = c.line === 9;
  const top = sfx ? 900 : cta ? 300 : (t >= TL.cam && t < TL.black) ? 330 : t < TL.hookEnd ? 1560 : 1600;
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

export const Reel5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const world = useMemo(() => createWorld(width, height), [width, height]);
  const black = t >= TL.black && t < TL.fourth;
  const selfie = t >= TL.cam && t < TL.black;
  const screenDark = t < TL.hookEnd ? .62 : t >= TL.fourth ? interpolate(t, [TL.fourth, TL.fourth + 3.5], [1, .64], { ...clamp, easing: ease }) : 0;
  const staticBurst = (t < .25) || (t > TL.hookEnd - .12 && t < TL.hookEnd + .1) || (t > TL.bed - .1 && t < TL.bed + .1) || (t > TL.cam - .15 && t < TL.cam + .2) || (t > TL.appear - .05 && t < TL.appear + .15) || (t > TL.black - .12 && t < TL.black);
  const camFlash = interpolate(t, [TL.cam + .15, TL.cam + .45], [.8, 0], clamp);
  const rec = Math.floor(t * 2) % 2 === 0;
  const labelA = interpolate(t, [.3, .8], [0, 1], clamp) * (t >= TL.black ? 0 : 1);
  const finA = interpolate(t, [TL.fin, TL.fin + .8], [0, 1], { ...clamp, easing: ease });
  const endFade = interpolate(t, [TL.end - .5, TL.end], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('reel5.wav')} />
      <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
        <World world={world} t={t} />
      </ThreeCanvas>
      {screenDark > 0 && (
        <>
          <AbsoluteFill style={{ backgroundColor: `rgba(2,3,6,${screenDark})` }} />
          <AbsoluteFill style={{ background: 'linear-gradient(125deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 70%, rgba(255,255,255,.05) 100%)' }} />
        </>
      )}
      {selfie && (
        <>
          <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${camFlash})` }} />
          {[[60, 220, '0 0'], [width - 60 - 90, 220, '90deg'], [60, height - 330 - 90, '-90deg'], [width - 60 - 90, height - 330 - 90, '180deg']].map(([x, y, r], i) => (
            <div key={i} style={{ position: 'absolute', left: x as number, top: y as number, width: 90, height: 90, borderLeft: '5px solid rgba(255,255,255,.85)', borderTop: '5px solid rgba(255,255,255,.85)', transform: `rotate(${i === 0 ? '0deg' : r})` }} />
          ))}
          <div style={{ position: 'absolute', top: 110, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: '#fff', background: 'rgba(0,0,0,.45)', borderRadius: 40, padding: '10px 30px', letterSpacing: 3 }}>
              <span style={{ color: RED, opacity: rec ? 1 : .25 }}>●</span> 03:13
            </div>
          </div>
          <div style={{ position: 'absolute', bottom: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: 150, height: 150, borderRadius: 999, border: '8px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 70, height: 70, borderRadius: 14, background: RED }} />
            </div>
          </div>
        </>
      )}
      {black && <AbsoluteFill style={{ backgroundColor: '#000' }} />}
      {black && (
        <svg width={width} height={height} style={{ position: 'absolute', opacity: .05 }}>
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
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(0,0,0,.7) 100%)' }} />
      <svg width={width} height={height} style={{ position: 'absolute', mixBlendMode: 'overlay', opacity: .16 }}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves={1} seed={frame % 9} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#gr)" />
      </svg>
      <Captions t={t} />
      <div style={{ position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center', opacity: labelA * (selfie ? 0 : 1), fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: 'rgba(255,255,255,.78)' }}>
        MEDIO SEGUNDO · PARTE 5/5
      </div>
      {finA > 0 && (
        <div style={{ position: 'absolute', top: 1600, left: 0, right: 0, textAlign: 'center', opacity: finA, transform: `translateY(${(1 - finA) * 20}px)`, fontFamily: SERIF, fontWeight: 800, fontSize: 64, letterSpacing: 24, color: RED, textShadow: '0 0 24px rgba(255,77,66,.5)' }}>
          FIN
        </div>
      )}
      {endFade > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${endFade})` }} />}
    </AbsoluteFill>
  );
};

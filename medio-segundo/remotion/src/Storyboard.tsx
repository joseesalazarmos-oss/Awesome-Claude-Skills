import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
// @ts-ignore
import { createWorld } from './three/world.js';
// @ts-ignore
import { SHOTS, applyShot } from './three/shots.js';

const SANS = '"DejaVu Sans", sans-serif';
const SERIF = '"DejaVu Serif", serif';

const World: React.FC<{ world: any; i: number; part?: string }> = ({ world, i, part }) => {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  React.useLayoutEffect(() => { set({ camera: world.camera }); }, [world, set]);
  if (world.root.parent !== scene) scene.add(world.root);
  scene.background = new THREE.Color(0x050505);
  world.camera.aspect = size.width / size.height;
  applyShot(world, i, part, gl, scene);
  return <primitive object={world.root} />;
};

// Subtítulo de reel: palabras grandes, la frase clave resaltada (en el video entra palabra a palabra)
const Caption: React.FC<{ text: string; hl?: string }> = ({ text, hl }) => {
  const parts = hl && text.includes(hl) ? text.split(hl) : [text];
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 1250, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 64, lineHeight: 1.18, color: '#ffffff',
      textShadow: '0 0 6px #000, 0 0 14px #000, 0 4px 4px #000' }}>
      {parts.length === 2 ? (<>{parts[0]}<span style={{ color: '#ff5a4e' }}>{hl}</span>{parts[1]}</>) : text}
    </div>
  );
};

export const Storyboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const world = useMemo(() => createWorld(width, height), [width, height]);
  const world2 = useMemo(() => createWorld(width, height / 2), [width, height]);
  const s = SHOTS[frame];
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {s.split ? (
        <>
          <div style={{ position: 'absolute', top: 0, left: 0 }}>
            <ThreeCanvas width={width} height={height / 2} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
              onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
              <World world={world} i={frame} part="top" />
            </ThreeCanvas>
          </div>
          <div style={{ position: 'absolute', top: height / 2, left: 0 }}>
            <ThreeCanvas width={width} height={height / 2} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
              onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
              <World world={world2} i={frame} part="bottom" />
            </ThreeCanvas>
          </div>
          <div style={{ position: 'absolute', top: height / 2 - 4, left: 0, right: 0, height: 8, background: '#000' }} />
          <div style={{ position: 'absolute', top: 880, left: 60, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: '#fff' }}>YO</div>
          <div style={{ position: 'absolute', top: 985, left: 60, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: '#ff5a4e' }}>ÉL</div>
        </>
      ) : (
        <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
          <World world={world} i={frame} />
        </ThreeCanvas>
      )}
      {s.kind === 'hook' && (
        <svg width={width} height={height} style={{ position: 'absolute', opacity: .22 }}>
          <filter id="st"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="100%" height="100%" filter="url(#st)" />
        </svg>
      )}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,.65) 100%)' }} />
      <svg width={width} height={height} style={{ position: 'absolute', mixBlendMode: 'overlay', opacity: .14 }}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves={1} seed={frame} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#gr)" />
      </svg>
      {s.kind === 'selfie' && (
        <>
          <div style={{ position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: '#fff', background: 'rgba(220,40,40,.85)', borderRadius: 10, padding: '6px 18px' }}>● 03:13</div>
          </div>
          <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 140 }}>
            <div style={{ width: 70, height: 70, borderRadius: 14, border: '3px solid rgba(255,255,255,.7)' }} />
            <div style={{ width: 140, height: 140, borderRadius: 70, border: '8px solid #fff', boxSizing: 'border-box', background: 'rgba(255,255,255,.15)' }} />
            <div style={{ width: 70, height: 70, borderRadius: 35, border: '3px solid rgba(255,255,255,.7)' }} />
          </div>
          <div style={{ position: 'absolute', bottom: 320, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: '#ffd24a' }}>FOTO</div>
        </>
      )}
      {s.kind === 'black' ? (
        <AbsoluteFill style={{ backgroundColor: 'rgba(0,0,0,.72)', justifyContent: 'center', alignItems: 'center', padding: 90 }}>
          <div style={{ marginTop: 760, fontFamily: SERIF, fontWeight: 700, fontSize: 64, lineHeight: 1.2, color: '#f4efe6', textAlign: 'center' }}>Bloquea tu pantalla ahora.</div>
          <div style={{ marginTop: 26, fontFamily: SERIF, fontWeight: 700, fontSize: 64, lineHeight: 1.2, color: '#ff5a4e', textAlign: 'center' }}>¿Tu reflejo tardó medio segundo?</div>
          <div style={{ marginTop: 50, fontFamily: SANS, fontWeight: 700, fontSize: 38, letterSpacing: 10, color: 'rgba(255,255,255,.6)' }}>FIN</div>
        </AbsoluteFill>
      ) : s.kind === 'cta' ? (
        <AbsoluteFill style={{ backgroundColor: 'rgba(0,0,0,.62)', justifyContent: 'center', alignItems: 'center', padding: 90 }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 78, lineHeight: 1.2, color: '#f4efe6', textAlign: 'center', textShadow: '0 0 30px rgba(255,90,78,.35)' }}>{s.text}</div>
          <div style={{ marginTop: 60, fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: '#ff5a4e' }}>{s.reel < 5 ? `PARTE ${s.reel + 1} →` : 'FIN'}</div>
        </AbsoluteFill>
      ) : s.kind === 'hook' ? (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 90 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, lineHeight: 1.22, color: '#fff', textAlign: 'center' }}>
            Si notas que tu reflejo tarda <span style={{ color: '#ff5a4e' }}>medio segundo</span> más que tú en moverse…<br /><br />no lo mires a los ojos.
          </div>
        </AbsoluteFill>
      ) : <Caption text={s.text} hl={s.hl} />}
      <div style={{ position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: 'rgba(255,255,255,.75)' }}>
        MEDIO SEGUNDO · PARTE {s.reel}/5
      </div>
    </AbsoluteFill>
  );
};

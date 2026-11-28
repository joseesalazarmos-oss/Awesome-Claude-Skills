import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, random } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
// @ts-ignore — módulo JS compartido
import { createWorld } from './three/ep5world.js';

const BAR = 62;
const SANS = '"DejaVu Sans", sans-serif';
const SERIF = '"DejaVu Serif", serif';
const MONO = '"DejaVu Sans Mono", monospace';

const World: React.FC<{ world: any; t: number }> = ({ world, t }) => {
  const scene = useThree((s) => s.scene);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  React.useLayoutEffect(() => { set({ camera: world.camera }); }, [world, set]);
  if (world.root.parent !== scene) scene.add(world.root);
  world.camera.aspect = size.width / size.height;
  world.update(t, scene);
  return <primitive object={world.root} />;
};

let CLEAN = false;
const Subtitle: React.FC<{ text: string; from: number; to: number; t: number; italic?: boolean; y?: number }> = ({ text, from, to, t, italic, y }) => {
  if (CLEAN) return null;
  const a = interpolate(t, [from, from + .3, to - .3, to], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (a <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: y ?? BAR + 18, textAlign: 'center', opacity: a,
      fontFamily: SANS, fontWeight: 600, fontStyle: italic ? 'italic' : 'normal', fontSize: 30, color: '#fff8e8',
      textShadow: '0 0 4px #000, 0 0 8px #000, 0 2px 2px #000' }}>{text}</div>
  );
};

export const Ep5: React.FC<{ clean?: boolean }> = ({ clean = false }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  CLEAN = clean;
  const world = useMemo(() => createWorld(width, height), [width, height]);

  // fundidos en los cortes suaves
  let fade = 0;
  for (const c of [5, 14, 30, 40, 46]) fade = Math.max(fade, 1 - Math.abs(t - c) / .4);
  fade = Math.max(fade, 1 - t / .6, interpolate(t, [57.6, 58], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const kachunk = (t > 17.25 && t < 17.4) || (t > 18.3 && t < 18.4);
  const nightA = interpolate(t, [52, 52.5, 53.6, 54.1], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const titleA = interpolate(t, [.8, 1.6, 4.2, 4.9], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const endA = interpolate(t, [58.1, 58.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const staticA = t < 5 ? (random(`s${frame}`) > .55 ? .55 : .22) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('ep5.wav')} />
      {t >= 5 && t < 58 && (
        <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
          <World world={world} t={t} />
        </ThreeCanvas>
      )}
      {/* título sobre estática */}
      {t < 5 && (
        <AbsoluteFill>
          <svg width={width} height={height} style={{ position: 'absolute', opacity: staticA }}>
            <filter id="st"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={frame % 17} /><feColorMatrix type="saturate" values="0" /></filter>
            <rect width="100%" height="100%" filter="url(#st)" />
          </svg>
          {!clean && Math.floor(t * 3) % 2 === 0 && <div style={{ position: 'absolute', top: BAR + 24, left: 40, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: '#ff6a5a' }}>● CAM 13 · ???  03:13:{String(frame % 60).padStart(2, '0')}</div>}
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: clean ? 0 : titleA }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 86, letterSpacing: 12, color: '#f2ead8', textShadow: '0 0 34px rgba(120,160,255,.85)' }}>TURNO DE NOCHE</div>
            <div style={{ fontFamily: SANS, fontSize: 24, letterSpacing: 8, color: '#c2cbe6', marginTop: 14 }}>EPISODIO 5 · FIN DE TURNO</div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {kachunk && <AbsoluteFill style={{ backgroundColor: 'rgba(255,240,210,.28)' }} />}
      <Subtitle t={t} from={9.5} to={12.2} text="Tomás: «Nunca fichaste la salida…»" />
      <Subtitle t={t} from={19.5} to={22} text="Tomás: «Tu turno ha terminado, Elena.»" />
      <Subtitle t={t} from={33.5} to={35.6} italic text="«Gracias, Tomás.»" />
      <Subtitle t={t} from={49.5} to={52.3} text="Tomás: «Aquí nunca pasa nada.»" />
      {nightA > 0 && !clean && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${nightA})`, justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: `rgba(242,234,216,${nightA})` }}>Una noche después…</div>
        </AbsoluteFill>
      )}
      {/* cartel final */}
      {t >= 58 && !clean && (
        <AbsoluteFill style={{ backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', opacity: endA }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 72, letterSpacing: 14, color: '#f2ead8' }}>FIN</div>
          <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: 4, color: '#9fb0d8', marginTop: 18 }}>TURNO DE NOCHE</div>
        </AbsoluteFill>
      )}
      {fade > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${Math.min(1, fade)})` }} />}
      {/* acabado de cine: viñeta, grano y bandas */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)' }} />
      <svg width={width} height={height} style={{ position: 'absolute', mixBlendMode: 'overlay', opacity: .16 }}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves={1} seed={frame % 9} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#gr)" />
      </svg>
      {!clean && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: BAR, background: '#000' }} />}
      {!clean && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: BAR, background: '#000' }} />}
    </AbsoluteFill>
  );
};

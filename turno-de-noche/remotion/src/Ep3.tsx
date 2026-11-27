import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, random } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
// @ts-ignore — módulo JS compartido
import { createWorld } from './three/ep3world.js';

const BAR = 62;
const SANS = '"DejaVu Sans", sans-serif';
const SERIF = '"DejaVu Serif", serif';
const MONO = '"DejaVu Sans Mono", monospace';

const World: React.FC<{ world: any; t: number }> = ({ world, t }) => {
  const scene = useThree((s) => s.scene);
  const set = useThree((s) => s.set);
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  React.useLayoutEffect(() => { set({ camera: world.camera }); }, [world, set]);
  if (world.root.parent !== scene) scene.add(world.root);
  world.camera.aspect = size.width / size.height;
  world.update(t, scene, gl);
  return <primitive object={world.root} />;
};

const Subtitle: React.FC<{ text: string; from: number; to: number; t: number; italic?: boolean; y?: number }> = ({ text, from, to, t, italic, y }) => {
  const a = interpolate(t, [from, from + .3, to - .3, to], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (a <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: y ?? BAR + 18, textAlign: 'center', opacity: a,
      fontFamily: SANS, fontWeight: 600, fontStyle: italic ? 'italic' : 'normal', fontSize: 30, color: '#fff8e8',
      textShadow: '0 0 4px #000, 0 0 8px #000, 0 2px 2px #000' }}>{text}</div>
  );
};

export const Ep3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const world = useMemo(() => createWorld(width, height), [width, height]);

  // fundidos en los cortes suaves
  let fade = 0;
  for (const c of [5, 14, 22, 30, 38]) fade = Math.max(fade, 1 - Math.abs(t - c) / .4);
  fade = Math.max(fade, 1 - t / .6, interpolate(t, [54.6, 55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const kachunk = (t > 17.6 && t < 17.75) || (t > 37.6 && t < 37.7);
  const cctvOn = t >= 42 && t < 50;
  const glitch = (t > 41.9 && t < 42.15) || (t > 49.4 && t < 50) || (t > 47.3 && t < 47.45);
  const titleA = interpolate(t, [.8, 1.6, 4.2, 4.9], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const endA = interpolate(t, [55.4, 56.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const staticA = t < 5 ? (random(`s${frame}`) > .55 ? .55 : .22) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('ep3.wav')} />
      {t >= 5 && t < 55 && (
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
          {Math.floor(t * 3) % 2 === 0 && <div style={{ position: 'absolute', top: BAR + 24, left: 40, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: '#ff6a5a' }}>● CAM 13 · ???  03:13:{String(frame % 60).padStart(2, '0')}</div>}
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: titleA }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 86, letterSpacing: 12, color: '#f2ead8', textShadow: '0 0 34px rgba(120,160,255,.85)' }}>TURNO DE NOCHE</div>
            <div style={{ fontFamily: SANS, fontSize: 24, letterSpacing: 8, color: '#c2cbe6', marginTop: 14 }}>EPISODIO 3 · HORAS EXTRA</div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {kachunk && <AbsoluteFill style={{ backgroundColor: 'rgba(255,240,210,.28)' }} />}
      {cctvOn && (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: 'rgba(40,140,80,.35)', mixBlendMode: 'color' }} />
          <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0px, rgba(0,0,0,.28) 2px, transparent 2px, transparent 4px)' }} />
          <div style={{ position: 'absolute', top: BAR + 22, left: 36, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: '#ff6a5a' }}>{Math.floor(t * 2) % 2 ? '●' : '○'} REC  CAM 13 · PLANTA 13</div>
          <div style={{ position: 'absolute', bottom: BAR + 20, right: 36, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: '#cfe' }}>28-11  03:13:{String(Math.floor(t - 30)).padStart(2, '0')}</div>
        </AbsoluteFill>
      )}
      {glitch && (
        <svg width={width} height={height} style={{ position: 'absolute', opacity: .7 }}>
          <filter id="gl"><feTurbulence type="fractalNoise" baseFrequency=".9 .02" numOctaves={1} seed={frame % 13} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="100%" height="100%" filter="url(#gl)" />
        </svg>
      )}
      <Subtitle t={t} from={15.9} to={21.2} text="Tomás: «Elena Ruiz… Turno de noche… Mil novecientos ochenta y siete.»" />
      <Subtitle t={t} from={25.3} to={28.2} text="Tomás: «Yo no he hecho café…»" />
      <Subtitle t={t} from={34.5} to={35.9} text="Tomás: «¿Elena…?»" />
      <Subtitle t={t} from={36.1} to={38.0} italic text="«Gracias por quedarte, Tomás.»" />
      <Subtitle t={t} from={51.3} to={54.4} text="Tomás: «Ese… soy yo.»" />
      {/* cartel final */}
      {t >= 55 && (
        <AbsoluteFill style={{ backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', opacity: endA }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 54, color: '#f2ead8' }}>Continuará…</div>
          <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: 4, color: '#9fb0d8', marginTop: 18 }}>EPISODIO 4 · EL RELEVO</div>
        </AbsoluteFill>
      )}
      {fade > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${Math.min(1, fade)})` }} />}
      {/* acabado de cine: viñeta, grano y bandas */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)' }} />
      <svg width={width} height={height} style={{ position: 'absolute', mixBlendMode: 'overlay', opacity: .16 }}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves={1} seed={frame % 9} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#gr)" />
      </svg>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: BAR, background: '#000' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: BAR, background: '#000' }} />
    </AbsoluteFill>
  );
};

// Piezas compartidas por las dos partes de Pedro Aguirre Cerda
import React from 'react';
import {Easing, interpolate, random} from 'remotion';
import {C, FONT, INOUT, MONO, SERIF, pop, r} from './ui';
import mapas from './mapas.json';

export const M = mapas as any;
export type Cam = {cx: number; cy: number; z: number};
export const lerpCam = (t: number, keys: [number, Cam][]): Cam => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, a] = keys[i], [tb, b] = keys[i + 1];
    if (t <= tb) {
      const k = INOUT(Math.max(0, Math.min(1, (t - ta) / (tb - ta))));
      return {cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k)};
    }
  }
  return keys[keys.length - 1][1];
};
export const scr = (cam: Cam, [x, y]: number[]) => [(x - cam.cx) * cam.z + 540, (y - cam.cy) * cam.z + 960] as [number, number];

// mapa de Chile con cámara
export const ChileMap: React.FC<{cam: Cam; gray?: number; children?: React.ReactNode; opacity?: number}> = ({cam, gray = 0, children, opacity = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', opacity, filter: gray ? `grayscale(${gray})` : undefined}}>
    <defs><pattern id="wv" width={40} height={22} patternUnits="userSpaceOnUse"><path d="M0 11q10-8 20 0t20 0" fill="none" stroke="#1b2c5c" strokeWidth={2} /></pattern></defs>
    <rect width={1080} height={1920} fill="url(#wv)" opacity={0.6} />
    <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
      {['argentina', 'bolivia', 'peru'].map((k) => <path key={k} d={M.chile.countries[k]} fill="#16244a" stroke="#2a3b6e" strokeWidth={2 / cam.z} />)}
      <path d={M.chile.countries.chile} fill="#2a4a92" stroke={C.gold} strokeWidth={2.5 / cam.z} />
    </g>
    {children}
  </svg>
);

export const Pin: React.FC<{x: number; y: number; label: string; t: number; at: number; color?: string; side?: 'l' | 'r'; size?: number}> = ({x, y, label, t, at, color = C.gold, side = 'r', size = 32}) => {
  const p = pop(t, at, 0.4);
  if (p <= 0) return null;
  const ring = ((t - at) * 0.8) % 1;
  return (
    <g>
      <circle cx={x} cy={y} r={14 + ring * 40} fill="none" stroke={color} strokeWidth={3} opacity={1 - ring} />
      <circle cx={x} cy={y} r={12 * p} fill={color} stroke={C.bg} strokeWidth={3} />
      <text x={x + (side === 'r' ? 26 : -26)} y={y + 10} textAnchor={side === 'r' ? 'start' : 'end'} fontFamily={MONO} fontWeight={800} fontSize={size} fill={C.white}
        opacity={p} style={{paintOrder: 'stroke'}} stroke={C.bg} strokeWidth={7}>{label}</text>
    </g>
  );
};

// pizarra con texto escrito a tiza (se revela de izquierda a derecha)
export const Chalkboard: React.FC<{t: number; at: number; lines: [string, number][]; y?: number; h?: number; id: string}> = ({t, at, lines, y = 640, h = 420, id}) => {
  const o = r(t, at, at + 0.35);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o}}>
      <defs>
        <filter id={id + 'ch'}><feTurbulence baseFrequency="1.4" numOctaves={1} seed={4} /><feDisplacementMap in="SourceGraphic" scale={3} /></filter>
        {lines.map(([, a], i) => <clipPath key={i} id={`${id}c${i}`}><rect x={120} y={y + 40 + i * 120} width={840 * r(t, a, a + 0.9, 0, 1, Easing.linear)} height={120} /></clipPath>)}
      </defs>
      <rect x={90} y={y} width={900} height={h} rx={14} fill="#8b6b43" />
      <rect x={108} y={y + 18} width={864} height={h - 36} rx={6} fill="#1f3b2f" />
      <rect x={108} y={y + 18} width={864} height={h - 36} rx={6} fill="#fff" opacity={0.04} />
      {lines.map(([txt, a], i) => (
        <g key={i} clipPath={`url(#${id}c${i})`}>
          <text x={540} y={y + 125 + i * 120} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={84} fill="#f1f1e6" filter={`url(#${id}ch)`} opacity={0.93}>{txt}</text>
        </g>
      ))}
      {lines.map(([, a], i) => {
        const k = r(t, a, a + 0.9, 0, 1, Easing.linear);
        if (k <= 0 || k >= 1) return null;
        const x = 120 + 840 * k;
        return <g key={'p' + i} transform={`translate(${x} ${y + 120 + i * 120}) rotate(-30)`}><rect x={-6} y={-40} width={14} height={50} rx={4} fill="#f4f1e6" /></g>;
      })}
      <rect x={300} y={y + h - 26} width={480} height={14} rx={7} fill="#6d5333" />
    </svg>
  );
};

export const Calendar: React.FC<{x: number; y: number; month: string; day: string; s?: number; dim?: boolean; w?: number; note?: string}> = ({x, y, month, day, s = 1, dim, w = 220, note}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, borderRadius: 22, overflow: 'hidden', background: C.white, opacity: dim ? 0.55 : 1, transform: `scale(${s})`,
    boxShadow: '0 16px 40px rgba(0,0,0,.5)'}}>
    <div style={{background: C.red, color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 28, textAlign: 'center', padding: 6}}>{month}</div>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 110, color: C.bg, textAlign: 'center', lineHeight: 1.1}}>{day}</div>
    {note && <div style={{fontFamily: MONO, fontSize: 22, color: C.bg, textAlign: 'center', paddingBottom: 8}}>{note}</div>}
  </div>
);

export const Candle: React.FC<{t: number; x?: number; y?: number; s?: number}> = ({t, x = 540, y = 860, s = 1}) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><radialGradient id="cglow"><stop offset="0" stopColor={C.gold} stopOpacity={0.45} /><stop offset="1" stopColor={C.gold} stopOpacity={0} /></radialGradient></defs>
      <circle r={170 * fl} fill="url(#cglow)" />
      <rect x={-25} y={0} width={50} height={160} rx={8} fill="#e9e4d6" />
      <ellipse cx={0} cy={-30} rx={14 * fl} ry={34 * fl} fill={C.gold} />
      <ellipse cx={0} cy={-20} rx={6} ry={16} fill="#fff6d6" />
    </g>
  );
};

export const Person: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <circle cx={0} cy={-62} r={14} />
    <path d="M-16 -44h32l6 44h-44z" />
  </g>
);

export const SchoolIcon: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.gold}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-26 0V-26L0 -42L26 -26V0Z" fill={c} stroke={C.bg} strokeWidth={3} />
    <rect x={-7} y={-16} width={14} height={16} fill={C.bg} />
    <path d="M0 -42V-58" stroke={c} strokeWidth={3} /><rect x={0} y={-58} width={14} height={8} fill={C.red} />
  </g>
);

export const Ship: React.FC<{x: number; y: number; s?: number; color?: string; rot?: number; smoke?: number; t?: number}> = ({x, y, s = 1, color = '#e6e9f2', rot = 0, smoke = 0, t = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {smoke > 0 && [0, 1, 2].map((i) => {
      const c = (t * 0.7 + i / 3) % 1;
      return <circle key={i} cx={-8 - c * 40} cy={-62 - c * 40} r={8 + c * 14} fill="#8b93a8" opacity={smoke * (1 - c) * 0.6} />;
    })}
    <path d="M-90 0h180l-24 28h-136z" fill={color} />
    <rect x={-60} y={-24} width={110} height={24} rx={3} fill={color} />
    <rect x={-14} y={-60} width={20} height={36} fill={C.red} />
    <rect x={-70} y={-12} width={140} height={6} fill="#5b6479" />
  </g>
);

// cámara lenta tipo Ken Burns para un bloque
export const Drift: React.FC<{t: number; a: number; b: number; children: React.ReactNode; from?: number; to?: number; ox?: number; oy?: number}> = ({t, a, b, children, from = 1, to = 1.06, ox = 540, oy = 900}) => (
  <div style={{position: 'absolute', inset: 0, transform: `scale(${interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>
);

export const Big: React.FC<{t: number; at: number; y: number; children: React.ReactNode; size?: number; color?: string; out?: number}> = ({t, at, y, children, size = 96, color = C.white, out}) => {
  const o = Math.min(r(t, at, at + 0.3), out ? r(t, out, out + 0.3, 1, 0) : 1);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size, color, letterSpacing: -2, lineHeight: 1.02, padding: '0 50px',
      opacity: o, transform: `scale(${0.85 + 0.15 * pop(t, at, 0.45)})`, textShadow: '0 8px 30px rgba(0,0,0,.6)'}}>{children}</div>
  );
};

export const rnd = random;

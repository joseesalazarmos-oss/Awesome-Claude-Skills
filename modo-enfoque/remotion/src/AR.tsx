import React from 'react';
import { C, FONT } from './lib';
import { Person, rnd } from './HC01';

/* Piezas compartidas de «Chile Contado · El asalto al Morro de Arica» (partes 1 y 2).
   Estética de grabado del siglo XIX: desierto, mar y pólvora. La violencia se sugiere con humo y destellos;
   no se muestran heridos ni muertos. Uniformes estilizados (no réplicas exactas). */

export const SAND = '#d9b77e';
export const SAND2 = '#b98f55';
export const ROCK = '#7a5a3e';
export const ROCK2 = '#5a4030';
export const SEA = '#2d5c7c';
export const SEA2 = '#1f4560';
export const PAPER = '#efe3c8';
export const RED = '#c0392b';
export const GOLD = '#e0b84a';
export const NIGHT = '#0e1626';
export const SMOKE = '#d8d0c0';

export const T: React.FC<{ x?: number; y: number; fs: number; fill?: string; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; family?: string; italic?: boolean; rot?: number; weight?: number; op?: number }> = ({ x = 0, y, fs, fill = C.ink, children, anchor = 'middle', family = FONT, italic, rot = 0, weight, op = 1 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={family} fontSize={fs} fill={fill} fontWeight={weight} opacity={op} fontStyle={italic ? 'italic' : undefined} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} style={{ dominantBaseline: 'middle' }}>{children}</text>
);

const rad = (a: number) => (a * Math.PI) / 180;
const step = (p: [number, number], a: number, L: number): [number, number] => [p[0] + L * Math.sin(rad(a)), p[1] + L * Math.cos(rad(a))];

export type SPose = 'march' | 'charge' | 'stand' | 'aim' | 'cheer';
const POSES: Record<SPose, { la: [number, number]; ra: [number, number] }> = {
  march: { la: [-14, -6], ra: [24, 170] },
  charge: { la: [70, 96], ra: [36, 100] },
  aim: { la: [80, 92], ra: [50, 96] },
  stand: { la: [-14, -6], ra: [12, 4] },
  cheer: { la: [-150, -170], ra: [24, 170] },
};

/** soldado de 1880 con fusil (y bayoneta calada) */
export const Soldier: React.FC<{ x: number; y: number; s?: number; side?: 'cl' | 'pe'; pose?: SPose; v?: number; flip?: boolean; face?: any; look?: number; walk?: number; rot?: number; bayonet?: boolean; rifle?: boolean }> = ({ x, y, s = 0.6, side = 'cl', pose = 'march', v = 0, flip, face = 'determined', look = 0, walk = 0, rot = 0, bayonet = true, rifle = true }) => {
  const P = POSES[pose];
  const LS: [number, number] = [-72, -168], RS: [number, number] = [72, -168];
  const lh = step(step(LS, P.la[0], 80), P.la[1], 76);
  const rh = step(step(RS, P.ra[0], 80), P.ra[1], 76);
  let gun: React.ReactNode = null;
  if (rifle) {
    let a: [number, number], b: [number, number];
    if (pose === 'charge' || pose === 'aim') {
      const dx = lh[0] - rh[0], dy = lh[1] - rh[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      a = [rh[0] - ux * 80, rh[1] - uy * 80];
      b = [lh[0] + ux * 150, lh[1] + uy * 150];
    } else {
      a = [rh[0] + 6, rh[1] + 40];
      b = [rh[0] - 50, rh[1] - 300];
    }
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const tip: [number, number] = [b[0] + ux * 90, b[1] + uy * 90];
    gun = (
      <g>
        <path d={`M ${a[0]} ${a[1]} L ${a[0] + ux * L * 0.35} ${a[1] + uy * L * 0.35}`} stroke="#6b4a2a" strokeWidth={22} strokeLinecap="round" />
        <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${a[0] + ux * 30} ${a[1] + uy * 30} L ${b[0] - ux * 20} ${b[1] - uy * 20}`} stroke="#8a5e34" strokeWidth={8} strokeLinecap="round" />
        {bayonet && <path d={`M ${b[0]} ${b[1]} L ${tip[0]} ${tip[1]}`} stroke="#dfe5ea" strokeWidth={6} strokeLinecap="round" />}
      </g>
    );
  }
  const ll: [number, number] = [-4 + walk * 22, 0], rl: [number, number] = [4 - walk * 22, 0];
  return <Person x={x} y={y} s={s} o={side === 'cl' ? 'linea' : 'peruano'} v={v} flip={flip} rot={rot} face={face} look={look} pose={{ la: P.la, ra: P.ra, ll, rl }} front={gun} />;
};

/** cielo: noche, alba o día */
export const Sky: React.FC<{ kind: 'night' | 'dawn' | 'day' | 'dusk'; t: number; stars?: boolean }> = ({ kind, t, stars = true }) => {
  const g: Record<string, [string, string]> = { night: ['#0b1222', '#1d2a44'], dawn: ['#2a3157', '#e8955a'], day: ['#8fc3e6', '#f0dcb0'], dusk: ['#3a2c4a', '#d77a4a'] };
  const [a, b] = g[kind];
  const id = `sky${kind}`;
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width={1080} height={1920} fill={`url(#${id})`} />
      {(kind === 'night' || kind === 'dawn') && stars && Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 9) * 900 + 60} r={1.5 + rnd(i + 3) * 2.5} fill="#fff" opacity={(kind === 'dawn' ? 0.3 : 0.7) * (0.6 + 0.4 * Math.sin(t * 2 + i))} />)}
    </g>
  );
};

export const Waves: React.FC<{ y: number; t: number; x0?: number; x1?: number; col?: string }> = ({ y, t, x0 = 0, x1 = 1080, col = SEA }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={1920 - y} fill={col} />
    {Array.from({ length: 7 }).map((_, i) => {
      const yy = y + 30 + i * 70, off = ((t * 40 + i * 50) % 120);
      return <path key={i} d={Array.from({ length: Math.ceil((x1 - x0) / 120) + 2 }).map((_, k) => `${k === 0 ? 'M' : 'L'} ${x0 - 120 + k * 120 + off} ${yy} q 30 -14 60 0`).join(' ')} stroke="#9cc3dc" strokeWidth={5} fill="none" opacity={0.5} />;
    })}
  </g>
);

/** bandera chilena (una estrella) o peruana (franjas verticales) */
export const Flag: React.FC<{ x: number; y: number; s?: number; t: number; kind: 'cl' | 'pe'; pole?: number; up?: number }> = ({ x, y, s = 1, t, kind, pole = 300, up = 1 }) => {
  const fy = -pole + (1 - up) * (pole - 130);
  const w = (k: number) => Math.sin(t * 5 + k) * 10;
  const cloth = `M 0 ${fy} Q 60 ${fy + w(0)} 120 ${fy} T 240 ${fy} L 240 ${fy + 150} Q 180 ${fy + 150 + w(1)} 120 ${fy + 150} T 0 ${fy + 150} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-6} y={-pole - 10} width={12} height={pole + 10} fill="#5a4030" stroke={C.ink} strokeWidth={4} />
      <defs><clipPath id={`fl${kind}${x}`}><path d={cloth} /></clipPath></defs>
      <g clipPath={`url(#fl${kind}${x})`}>
        {kind === 'cl' ? (
          <g>
            <rect x={0} y={fy - 20} width={260} height={100} fill="#fff" />
            <rect x={0} y={fy + 75} width={260} height={100} fill="#d52b1e" />
            <rect x={0} y={fy - 20} width={86} height={95} fill="#0039a6" />
            <path d={`M 43 ${fy + 16} l 9 20 l 21 2 l -16 14 l 5 21 l -19 -11 l -19 11 l 5 -21 l -16 -14 l 21 -2 Z`} fill="#fff" />
          </g>
        ) : (
          <g>
            <rect x={0} y={fy - 20} width={84} height={200} fill="#d91023" />
            <rect x={80} y={fy - 20} width={84} height={200} fill="#fff" />
            <rect x={160} y={fy - 20} width={100} height={200} fill="#d91023" />
          </g>
        )}
      </g>
      <path d={cloth} fill="none" stroke={C.ink} strokeWidth={5} />
    </g>
  );
};

export const Puff: React.FC<{ x: number; y: number; t: number; at: number; s?: number; col?: string; life?: number }> = ({ x, y, t, at, s = 1, col = SMOKE, life = 3 }) => {
  if (t < at) return null;
  const d = (t - at) / life;
  if (d > 1) return null;
  return (
    <g opacity={0.85 * (1 - d)}>
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x + (rnd(i + at) - 0.5) * 80 * s + d * 60 * s} cy={y - d * 120 * s - i * 14 * s} r={(30 + i * 10) * s * (0.6 + d)} fill={col} />)}
    </g>
  );
};

/** destello de disparo o explosión (sin sangre) */
export const Flash: React.FC<{ x: number; y: number; t: number; at: number; s?: number }> = ({ x, y, t, at, s = 1 }) => {
  const d = t - at;
  if (d < 0 || d > 0.35) return null;
  const k = 1 - d / 0.35;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.6 * (1 - k))})`} opacity={k}>
      <path d="M 0 -90 L 22 -24 L 90 -30 L 34 10 L 60 70 L 0 34 L -60 70 L -34 10 L -90 -30 L -22 -24 Z" fill="#ffd86b" stroke="#ff8a2a" strokeWidth={8} />
    </g>
  );
};

export const Boom: React.FC<{ x: number; y: number; t: number; at: number; s?: number }> = ({ x, y, t, at, s = 1 }) => (
  <g>
    <Flash x={x} y={y} t={t} at={at} s={s * 1.6} />
    <Puff x={x} y={y} t={t} at={at + 0.05} s={s * 1.6} col="#8a7a68" life={3.5} />
    {t > at && t < at + 1 && Array.from({ length: 10 }).map((_, i) => {
      const d = t - at, a = rnd(i + 2) * Math.PI - Math.PI;
      return <circle key={i} cx={x + Math.cos(a) * d * 380 * s} cy={y + Math.sin(a) * d * 380 * s + d * d * 300} r={8 * s} fill={SAND2} />;
    })}
  </g>
);

export const Cannon: React.FC<{ x: number; y: number; s?: number; dir?: number; elev?: number }> = ({ x, y, s = 1, dir = 1, elev = -8 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <g transform={`rotate(${elev} 0 -40)`}>
      <path d="M -70 -64 L 150 -54 L 150 -26 L -70 -16 Z" fill="#2c2f33" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <rect x={140} y={-60} width={20} height={40} rx={4} fill="#3a3e44" stroke={C.ink} strokeWidth={5} />
    </g>
    <circle cx={-10} cy={-14} r={42} fill="#6b4a2a" stroke={C.ink} strokeWidth={7} />
    <circle cx={-10} cy={-14} r={10} fill={C.ink} />
    {[0, 45, 90, 135].map((a) => <line key={a} x1={-10 - 36 * Math.cos(rad(a))} y1={-14 - 36 * Math.sin(rad(a))} x2={-10 + 36 * Math.cos(rad(a))} y2={-14 + 36 * Math.sin(rad(a))} stroke="#4a3220" strokeWidth={5} />)}
  </g>
);

/** fuerte de tierra: parapeto de sacos y cañón */
export const Fort: React.FC<{ x: number; y: number; s?: number; label?: string; flag?: 'cl' | 'pe' | null; t: number; flagUp?: number }> = ({ x, y, s = 1, label, flag = 'pe', t, flagUp = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -260 0 L -200 -110 L 200 -110 L 260 0 Z" fill={SAND2} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-196 + i * 44} y={-140} width={42} height={32} rx={12} fill="#cbb07a" stroke={C.ink} strokeWidth={5} />)}
    {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-174 + i * 44} y={-168} width={42} height={30} rx={12} fill="#cbb07a" stroke={C.ink} strokeWidth={5} />)}
    <Cannon x={20} y={-150} s={0.8} dir={1} />
    {flag && <Flag x={-150} y={-160} s={0.6} t={t} kind={flag} pole={260} up={flagUp} />}
    {label && <T y={60} fs={46} fill={PAPER}>{label}</T>}
  </g>
);

/** el Morro visto de lado: mar al oeste (izquierda), farellón vertical y meseta */
export const Morro: React.FC<{ t: number; top?: number; flag?: 'cl' | 'pe' | null; flagUp?: number; sea?: number; forts?: boolean; dark?: number }> = ({ t, top = 760, flag = 'pe', flagUp = 1, sea = 1380, forts = true, dark = 0 }) => (
  <g>
    <Waves y={sea} t={t} />
    <path d={`M 0 ${sea + 10} L 150 ${sea + 10} Q 170 ${top + 300} 200 ${top + 60} Q 220 ${top} 300 ${top} L 640 ${top + 10} Q 760 ${top + 40} 840 ${top + 160} L 1080 ${top + 360} L 1080 ${sea + 200} L 0 ${sea + 200} Z`} fill={ROCK} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${170 + rnd(i) * 70} ${top + 80 + i * 40} l ${40 + rnd(i + 3) * 60} ${10 + rnd(i + 1) * 20}`} stroke={ROCK2} strokeWidth={7} strokeLinecap="round" />)}
    <path d={`M 840 ${top + 160} L 1080 ${top + 360} L 1080 ${sea + 200} L 700 ${sea + 200} Z`} fill={SAND2} opacity={0.55} />
    {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={150 + rnd(i + 20) * 70} cy={sea + rnd(i + 21) * 20} r={6 + rnd(i + 22) * 10} fill="#e6f1f8" opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />)}
    {forts && (
      <g>
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={330 + i * 40} y={top - 26} width={38} height={28} rx={10} fill="#cbb07a" stroke={C.ink} strokeWidth={5} />)}
        <Cannon x={360} y={top - 20} s={0.55} dir={-1} />
        <Cannon x={560} y={top - 20} s={0.55} dir={1} />
      </g>
    )}
    {flag && <Flag x={470} y={top - 20} s={0.8} t={t} kind={flag} pole={300} up={flagUp} />}
    {dark > 0 && <rect width={1080} height={1920} fill={NIGHT} opacity={dark} />}
  </g>
);

/** mapa de Arica (norte arriba): mar al oeste */
export const MapArica: React.FC<{ t: number; children?: React.ReactNode; tacna?: boolean }> = ({ t, children, tacna = true }) => (
  <g>
    <rect width={1080} height={1920} fill="#e9dbb8" />
    {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 5) * 1920} r={20 + rnd(i + 2) * 60} fill="#dccb9f" opacity={0.5} />)}
    <path d="M 0 480 L 300 480 Q 330 700 280 900 Q 250 1040 300 1150 L 360 1260 Q 330 1330 250 1380 L 0 1380 Z" fill="#9fc1d4" stroke="#4d6f86" strokeWidth={6} />
    <T x={130} y={900} fs={44} fill="#4d6f86" italic family="Georgia, serif" rot={-80}>Océano Pacífico</T>
    {/* ciudad */}
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={330 + (i % 4) * 46} y={1000 + Math.floor(i / 4) * 40} width={34} height={28} fill="#b59a6a" stroke="#6b5636" strokeWidth={3} />)}
    <T x={420} y={960} fs={38} fill="#6b5636">ARICA</T>
    {/* morro */}
    <path d="M 290 1270 Q 360 1220 450 1250 Q 470 1320 380 1360 Q 310 1350 290 1270 Z" fill="#8a6a48" stroke="#4a3624" strokeWidth={6} />
    <T x={380} y={1410} fs={42} fill="#4a3624">EL MORRO</T>
    {/* ferrocarril a Tacna */}
    {tacna && <path d="M 460 1000 Q 700 820 1000 520" stroke="#4a3624" strokeWidth={6} strokeDasharray="22 10" fill="none" />}
    {tacna && <T x={900} y={500} fs={38} fill="#4a3624">→ TACNA</T>}
    {/* rosa de los vientos */}
    <g transform="translate(940 1700)"><path d="M 0 -70 L 16 0 L 0 70 L -16 0 Z" fill="#4a3624" /><T y={-96} fs={36} fill="#4a3624">N</T></g>
    {children}
  </g>
);

export const MapFort: React.FC<{ x: number; y: number; label: string; k?: number; col?: string; fs?: number; ly?: number }> = ({ x, y, label, k = 1, col = '#7a2a22', fs = 34, ly = 50 }) => (
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`}>
      <path d="M -26 -26 L 26 -26 L 36 0 L 26 26 L -26 26 L -36 0 Z" fill={col} stroke={C.ink} strokeWidth={5} />
      <T y={ly} fs={fs} fill="#4a3624">{label}</T>
    </g>
  )
);

export const Arrow: React.FC<{ d: string; k: number; col?: string; len?: number; w?: number }> = ({ d, k, col = '#1f3a8a', len = 900, w = 16 }) => (
  k <= 0 ? null : (
    <path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={`${len * Math.min(1, k)} ${len}`} markerEnd={k >= 1 ? 'url(#arw)' : undefined} />
  )
);
export const ArrowDefs: React.FC<{ col?: string }> = ({ col = '#1f3a8a' }) => (
  <defs><marker id="arw" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={col} /></marker></defs>
);

/** mina enterrada con cable */
export const Mine: React.FC<{ x: number; y: number; s?: number; wire?: number }> = ({ x, y, s = 1, wire = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-40} y={-30} width={80} height={60} rx={14} fill="#4a3a2a" stroke={C.ink} strokeWidth={6} />
    {[-20, 0, 20].map((yy) => <line key={yy} x1={-40} x2={40} y1={yy} y2={yy} stroke="#2c2218" strokeWidth={4} />)}
    <path d={`M 40 0 q 60 -30 ${120 * wire} 0`} stroke="#c9752a" strokeWidth={5} fill="none" />
  </g>
);

/** pergamino / carta */
export const Scroll: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; children?: React.ReactNode }> = ({ x, y, w = 820, h = 640, rot = -2, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={PAPER} stroke={C.ink} strokeWidth={8} />
    <rect x={-w / 2 + 20} y={-h / 2 + 20} width={w - 40} height={h - 40} fill="none" stroke="#b49a6a" strokeWidth={4} />
    {children}
  </g>
);

export const Fire: React.FC<{ x: number; y: number; s?: number; t: number; i?: number }> = ({ x, y, s = 1, t, i = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy={-40} r={110} fill="#ffb24a" opacity={0.15 + 0.04 * Math.sin(t * 9 + i)} />
    <path d="M -40 0 L 40 -14 M -40 -14 L 40 0" stroke="#4a3220" strokeWidth={12} strokeLinecap="round" />
    <path d={`M -30 -6 Q -36 -60 0 ${-110 + Math.sin(t * 12 + i) * 8} Q 36 -60 30 -6 Z`} fill="#ff8a2a" stroke={C.ink} strokeWidth={4} />
    <path d={`M -14 -6 Q -16 -40 0 ${-70 + Math.sin(t * 14 + i) * 6} Q 16 -40 14 -6 Z`} fill="#ffd86b" />
  </g>
);

export const Candle: React.FC<{ x: number; y: number; s?: number; t: number; i?: number }> = ({ x, y, s = 1, t, i = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy={-130} r={90} fill="#ffe7a8" opacity={0.12 + 0.03 * Math.sin(t * 9 + i)} />
    <rect x={-26} y={-90} width={52} height={130} rx={6} fill="#f4ecd8" stroke={C.ink} strokeWidth={6} />
    <path d={`M 0 ${-150 + Math.sin(t * 12 + i) * 4} Q -20 -110 0 -92 Q 20 -110 0 ${-150 + Math.sin(t * 12 + i) * 4} Z`} fill="#ffc24a" stroke={C.ink} strokeWidth={4} />
  </g>
);

export const Tag: React.FC<{ k: number; y?: number; txt?: string }> = ({ k, y = 1700, txt = 'CHILE CONTADO' }) =>
  k <= 0 ? null : (
    <g transform={`translate(540 ${y}) scale(${k})`}>
      <rect x={-340} y={-66} width={680} height={132} rx={66} fill={PAPER} stroke={C.ink} strokeWidth={10} />
      <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{txt}</text>
    </g>
  );

/** reloj de bolsillo / cronómetro */
export const Clock: React.FC<{ x: number; y: number; s?: number; min: number; label?: string }> = ({ x, y, s = 1, min, label }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-18} y={-150} width={36} height={30} rx={8} fill={GOLD} stroke={C.ink} strokeWidth={6} />
    <circle r={130} fill="#f6efdc" stroke={GOLD} strokeWidth={18} />
    <circle r={130} fill="none" stroke={C.ink} strokeWidth={6} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={Math.sin(rad(i * 30)) * 100} y1={-Math.cos(rad(i * 30)) * 100} x2={Math.sin(rad(i * 30)) * 116} y2={-Math.cos(rad(i * 30)) * 116} stroke={C.ink} strokeWidth={i % 3 ? 4 : 8} />)}
    <path d={`M 0 0 L ${Math.sin(rad(min * 6)) * 96} ${-Math.cos(rad(min * 6)) * 96}`} stroke={RED} strokeWidth={8} strokeLinecap="round" />
    <path d={`M 0 0 A 0 0 0 0 1 0 0`} />
    {min > 0 && <path d={`M 0 -80 A 80 80 0 ${min > 30 ? 1 : 0} 1 ${Math.sin(rad(min * 6)) * 80} ${-Math.cos(rad(min * 6)) * 80} L 0 0 Z`} fill={RED} opacity={0.18} />}
    <circle r={10} fill={C.ink} />
    {label && <T y={190} fs={56} fill={PAPER}>{label}</T>}
  </g>
);

/** monitor (buque acorazado) */
export const Monitor: React.FC<{ x: number; y: number; s?: number; sink?: number; t: number }> = ({ x, y, s = 1, sink = 0, t }) => (
  <g transform={`translate(${x} ${y + sink * 160}) rotate(${sink * 14}) scale(${s})`}>
    <path d="M -260 0 L 260 0 L 220 50 L -230 50 Z" fill="#3a3e44" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-70} y={-70} width={130} height={70} rx={30} fill="#4a4f57" stroke={C.ink} strokeWidth={7} />
    <rect x={60} y={-48} width={110} height={22} fill="#2c2f33" stroke={C.ink} strokeWidth={5} />
    <rect x={-150} y={-120} width={30} height={120} fill="#2c2f33" stroke={C.ink} strokeWidth={5} />
    {sink > 0 && Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={-200 + i * 60} cy={-20 - ((t * 120 + i * 40) % 160)} r={8 + (i % 3) * 4} fill="#cfe3f0" opacity={0.7} />)}
  </g>
);

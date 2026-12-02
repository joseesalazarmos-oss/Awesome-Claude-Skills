import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, SERIF, Scene, pop, r} from './ui';
import mapa from './mapa.json';
import caps from './captions.json';

export const FPS = 30;
export const DURATION_S = 58.3;
const S = {hook: [0, 7.3], eje: [7.3, 16.3], leg: [16.3, 28.3], jud: [28.3, 35.3], ctrl: [35.3, 45.6], aut: [45.6, 52.5], cta: [52.5, DURATION_S]};
const COL = {eje: C.red, leg: '#3d7bff', jud: C.gold};
const P = mapa.places as Record<string, [number, number]>;

// ---------- piezas ----------
const Pillar: React.FC<{x: number; y: number; h: number; color: string; label: string; s?: number; on?: number}> = ({x, y, h, color, label, s = 1, on = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.35 + 0.65 * on}>
    <rect x={-60} y={-h} width={120} height={h} fill={color} />
    {[-36, -12, 12, 36].map((dx) => <rect key={dx} x={dx - 4} y={-h + 20} width={8} height={h - 40} fill="#000" opacity={0.18} />)}
    <rect x={-74} y={-h - 22} width={148} height={22} rx={4} fill={color} />
    <rect x={-74} y={0} width={148} height={22} rx={4} fill={color} />
    <text y={66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={label.length > 10 ? 27 : 31} fill={C.white}>{label}</text>
  </g>
);
// encabezado con el "templo" de los tres poderes y el actual resaltado
const Header: React.FC<{t: number; at: number; which: 'eje' | 'leg' | 'jud'; title: string}> = ({t, at, which, title}) => {
  const o = r(t, at, at + 0.35);
  return (
    <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', opacity: o}}>
      <svg width={240} height={110} viewBox="-120 -110 240 110">
        <path d="M-110 -80 L0 -108 L110 -80Z" fill={C.white} opacity={0.8} />
        {(['eje', 'leg', 'jud'] as const).map((k, i) => (
          <rect key={k} x={-90 + i * 70} y={-76} width={40} height={66} fill={COL[k]} opacity={k === which ? 1 : 0.25} />
        ))}
        <rect x={-110} y={-10} width={220} height={10} fill={C.white} opacity={0.8} />
      </svg>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: COL[which], letterSpacing: -2, lineHeight: 1, marginTop: 6, transform: `scale(${0.85 + 0.15 * pop(t, at, 0.45)})`}}>{title}</div>
    </div>
  );
};
const Moneda: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-390} y={-180} width={780} height={180} fill="#e9e4d6" />
    <rect x={-390} y={-200} width={780} height={22} fill="#d6cfbd" />
    <rect x={-110} y={-250} width={220} height={250} fill="#efeadd" />
    <path d="M-125 -250 L0 -310 L125 -250 Z" fill="#d6cfbd" />
    {Array.from({length: 4}).map((_, i) => <rect key={i} x={-88 + i * 50} y={-235} width={20} height={235} fill="#cfc7b2" />)}
    {Array.from({length: 2}).map((_, row) => Array.from({length: 10}).map((__, col) => {
      const xx = -365 + col * 74; if (xx > -140 && xx < 120) return null;
      return <rect key={row + '-' + col} x={xx} y={-155 + row * 75} width={34} height={48} rx={3} fill="#5f6b8c" />;
    }))}
    <rect x={-30} y={-70} width={60} height={70} fill="#6b5a3e" />
    <line x1={0} x2={0} y1={-310} y2={-400} stroke="#ccc" strokeWidth={5} />
    <g transform="translate(0 -398)"><rect width={54} height={18} fill={C.white} /><rect width={18} height={18} fill={C.blue} /><rect y={18} width={54} height={18} fill={C.red} /></g>
  </g>
);
const Congreso: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-120} width={400} height={120} fill="#cfc7b2" />
    <path d="M-90 0 V-60 A90 90 0 0 1 90 -60 V0Z" fill="#8b93a8" />
    <rect x={-70} y={-330} width={140} height={210} fill="#e9e4d6" />
    {Array.from({length: 6}).map((_, i) => <rect key={i} x={-56} y={-318 + i * 32} width={112} height={18} fill="#5f6b8c" />)}
    <rect x={-210} y={0} width={420} height={10} fill="#a9a290" />
  </g>
);
const Corte: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-260 -200 L0 -290 L260 -200Z" fill="#d6cfbd" />
    <rect x={-250} y={-200} width={500} height={24} fill="#e9e4d6" />
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={-230 + i * 62} y={-176} width={28} height={176} fill="#e9e4d6" />)}
    <rect x={-270} y={0} width={540} height={14} fill="#a9a290" />
    <circle cx={0} cy={-235} r={18} fill={C.gold} />
  </g>
);
const PersonI: React.FC<{x: number; y: number; s?: number; c?: string; sash?: boolean}> = ({x, y, s = 1, c = C.white, sash}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-62} r={14} fill={c} />
    <path d="M-16 -44h32l6 44h-44z" fill={c} />
    {sash && <g><path d="M-14 -44 L16 -6" stroke={C.blue} strokeWidth={6} /><path d="M-11 -41 L19 -3" stroke={C.white} strokeWidth={5} /><path d="M-8 -38 L22 0" stroke={C.red} strokeWidth={5} /></g>}
  </g>
);
// hemiciclo con N escaños repartidos en filas
const seats = (n: number, rows: number, R0: number, R1: number) => {
  const radii = Array.from({length: rows}).map((_, i) => R0 + ((R1 - R0) * i) / (rows - 1));
  const tot = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((rr) => Math.round((n * rr) / tot));
  counts[rows - 1] += n - counts.reduce((a, b) => a + b, 0);
  const pts: {x: number; y: number; a: number}[] = [];
  radii.forEach((rr, i) => { for (let k = 0; k < counts[i]; k++) { const a = Math.PI - (Math.PI * k) / Math.max(1, counts[i] - 1); pts.push({x: Math.cos(a) * rr, y: -Math.sin(a) * rr, a}); } });
  return pts.sort((p, q) => q.a - p.a);
};
const DIP = seats(155, 7, 150, 380), SEN = seats(50, 4, 100, 220);
const Hemi: React.FC<{t: number; x: number; y: number; pts: {x: number; y: number; a: number}[]; a: number; b: number; color: string; r0: number}> = ({t, x, y, pts, a, b, color, r0}) => (
  <g transform={`translate(${x} ${y})`}>
    {pts.map((p, i) => {
      const k = r(t, a + ((b - a) * (Math.PI - p.a)) / Math.PI, a + ((b - a) * (Math.PI - p.a)) / Math.PI + 0.25);
      return <circle key={i} cx={p.x} cy={p.y} r={r0 * k} fill={color} />;
    })}
  </g>
);

// ---------- 1. gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const cam = {cx: 530, cy: 1060, z: 3.6 - r(t, 0, 7.3) * 0.3};
  const scr = ([x, y]: [number, number]) => [(x - cam.cx) * cam.z + 540, (y - cam.cy) * cam.z + 960] as [number, number];
  const [sx, sy] = scr(P.santiago), [vx, vy] = scr(P.valparaiso);
  const fly = r(t, 3.2, 4.1, 0, 1, INOUT);
  const bx = sx + (vx - sx) * fly, by = sy + (vy - sy) * fly - Math.sin(fly * Math.PI) * 220;
  const temple = r(t, 4.6, 5.1);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 1 - temple * 0.92}}>
        <defs><pattern id="wv" width={40} height={22} patternUnits="userSpaceOnUse"><path d="M0 11q10-8 20 0t20 0" fill="none" stroke="#1b2c5c" strokeWidth={2} /></pattern></defs>
        <rect width={1080} height={1920} fill="url(#wv)" opacity={0.6} />
        <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
          <path d={mapa.countries.argentina} fill="#16244a" stroke="#2a3b6e" strokeWidth={2 / cam.z} />
          <path d={mapa.countries.chile} fill="#2a4a92" stroke={C.gold} strokeWidth={2.5 / cam.z} />
        </g>
        {[[sx, sy, 'SANTIAGO', 0.2], [vx, vy, 'VALPARAÍSO', 3.6]].map(([x, y, l, at]: any) => {
          const p = pop(t, at, 0.4);
          return p > 0 ? <g key={l}><circle cx={x} cy={y} r={14 * p} fill={l === 'SANTIAGO' ? C.white : C.gold} stroke={C.bg} strokeWidth={4} />
            <text x={x + 24} y={y + 12} fontFamily={MONO} fontWeight={800} fontSize={36} fill={C.white} style={{paintOrder: 'stroke'}} stroke={C.bg} strokeWidth={8}>{l}</text></g> : null;
        })}
        {t > 1.6 && t < 3.4 && <g transform={`translate(${sx} ${sy - 150}) scale(${pop(t, 1.6, 0.35)})`}><circle r={46} fill={C.red} /><path d="M-18 -18L18 18M18 -18L-18 18" stroke={C.white} strokeWidth={9} strokeLinecap="round" /></g>}
        <g transform={`translate(${bx} ${by - 30}) scale(${0.42 * pop(t, 0.6, 0.45)})`}><Congreso x={0} y={0} /></g>
      </svg>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 92, color: C.white, lineHeight: 1.02, letterSpacing: -2,
        textShadow: '0 8px 30px rgba(0,0,0,.7)', opacity: 1 - temple}}>
        ¿DÓNDE ESTÁ<br />EL <span style={{color: COL.leg}}>CONGRESO</span>?
      </div>
      {temple > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: temple}}>
          <g transform={`translate(540 ${430 + (1 - temple) * 60})`}>
            <path d="M-420 0 L0 -150 L420 0Z" fill={C.white} />
            <text y={-40} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={56} fill={C.bg}>ESTADO DE CHILE</text>
          </g>
          {([['eje', 'EJECUTIVO', 270, 5.5], ['leg', 'LEGISLATIVO', 540, 5.75], ['jud', 'JUDICIAL', 810, 6.0]] as const).map(([k, l, x, at]) => {
            const h = 410 * r(t, at, at + 0.5, 0, 1, Easing.out(Easing.back(1.3)));
            return <Pillar key={k} x={x} y={1000} h={Math.max(1, h)} color={COL[k]} label={l} s={1.25} />;
          })}
          <rect x={120} y={1000} width={840} height={20} fill={C.white} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2. Ejecutivo ----------
const Eje: React.FC<{t: number}> = ({t}) => {
  const ph2 = t >= 10.9;
  const ring = r(t, 12.2, 13.0);
  return (
    <AbsoluteFill>
      <Header t={t} at={7.35} which="eje" title="PODER EJECUTIVO" />
      {!ph2 && (
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: r(t, 10.6, 10.9, 1, 0)}}>
          <g transform={`translate(540 980) scale(${4.2 * pop(t, 8.9, 0.5)})`}><PersonI x={0} y={0} sash c="#e6e9f2" /></g>
          <text x={540} y={1110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={C.white} opacity={r(t, 9.0, 9.3)}>PRESIDENTE</text>
          <text x={540} y={1160} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill={C.muted} opacity={r(t, 9.6, 9.9)}>JEFE DE ESTADO Y DE GOBIERNO</text>
        </svg>
      )}
      {ph2 && (
        <AbsoluteFill style={{opacity: r(t, 10.9, 11.2)}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <g transform={`translate(540 ${860 + (1 - r(t, 10.9, 11.4)) * 60})`}><Moneda x={0} y={0} s={1.15} /></g>
            {Array.from({length: 9}).map((_, i) => {
              const p = pop(t, 14.5 + i * 0.07, 0.35);
              return p > 0 ? <PersonI key={i} x={170 + i * 92} y={970} s={0.9 * p} c={i === 4 ? '#ffffff' : '#c9cfdf'} sash={i === 4} /> : null;
            })}
            <g transform="translate(250 1150)" opacity={ring}>
              <circle r={70} fill="none" stroke={C.line} strokeWidth={16} />
              <circle r={70} fill="none" stroke={COL.eje} strokeWidth={16} pathLength={1} strokeDasharray={`${r(t, 12.3, 13.1)} 1`} transform="rotate(-90)" strokeLinecap="round" />
              <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={C.white}>4</text>
              <text y={112} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={28} fill={C.white}>AÑOS</text>
            </g>
          </svg>
          <Chip t={t} at={13.3} x={680} y={1150} bg={C.panel} size={34}>⟲ ✕ SIN REELECCIÓN INMEDIATA</Chip>
          {t > 14.5 && <div style={{position: 'absolute', top: 1010, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.muted, opacity: r(t, 14.7, 15)}}>+ SUS MINISTROS</div>}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3. Legislativo ----------
const Leg: React.FC<{t: number}> = ({t}) => {
  const docK = r(t, 23.3, 24.1, 0, 1, INOUT);
  const vp = t >= 25.0;
  return (
    <AbsoluteFill>
      <Header t={t} at={16.35} which="leg" title="PODER LEGISLATIVO" />
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: vp ? r(t, 25.0, 25.3, 1, 0.07) : 1}}>
        <g opacity={r(t, 18.6, 19.0)}><Hemi t={t} x={540} y={900} pts={DIP} a={19.6} b={20.9} color={COL.leg} r0={12} /></g>
        <text x={540} y={880} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={C.white} opacity={r(t, 20.3, 20.6)}>155</text>
        <text x={540} y={945} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={26} fill={C.muted} opacity={r(t, 20.3, 20.6)}>CÁMARA DE DIPUTADAS Y DIPUTADOS</text>
        <g opacity={r(t, 21.2, 21.5)}><Hemi t={t} x={540} y={1250} pts={SEN} a={21.4} b={22.2} color={C.white} r0={13} /></g>
        <text x={540} y={1238} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={C.white} opacity={r(t, 21.9, 22.2)}>50</text>
        <text x={540} y={1290} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={26} fill={C.muted} opacity={r(t, 21.9, 22.2)}>SENADO</text>
        {t > 23.2 && t < 25.3 && (
          <g transform={`translate(${760} ${interpolate(docK, [0, 1], [720, 1080])}) rotate(${Math.sin(docK * Math.PI) * 10})`}>
            <rect x={-60} y={-75} width={120} height={150} rx={8} fill={C.white} />
            <text y={-30} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={24} fill={C.bg}>PROYECTO</text>
            {[0, 1, 2].map((k) => <rect key={k} x={-40} y={-10 + k * 22} width={80 - k * 14} height={8} fill="#c9cfdf" />)}
            {t > 24.3 && <text y={55} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.red} transform={`rotate(-14) scale(${pop(t, 24.35, 0.3)})`}>✓ LEY</text>}
          </g>
        )}
      </svg>
      <Chip t={t} at={17.6} y={480} bg={COL.leg} size={36}>CONGRESO NACIONAL · 2 CÁMARAS</Chip>
      {vp && (
        <div style={{position: 'absolute', top: 650, width: '100%', textAlign: 'center', transform: `scale(${pop(t, 25.05, 0.45)})`}}>
          <svg width={460} height={420} viewBox="-230 -400 460 420"><Congreso x={0} y={0} s={1} /></svg>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 72, color: C.white}}>📍 VALPARAÍSO</div>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 36, color: C.gold, marginTop: 6}}>DESDE 1990</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4. Judicial ----------
const Jud: React.FC<{t: number}> = ({t}) => {
  const tilt = Math.sin((t - 28.3) * 2.2) * 10 * Math.exp(-(t - 28.3) * 0.35);
  const hit = (at: number) => (t >= at - 0.25 && t < at + 0.3 ? (t < at ? interpolate(t, [at - 0.25, at], [-40, 0]) : interpolate(t, [at, at + 0.3], [0, -10])) : -10);
  const g = Math.max(hit(29.3), hit(30.8)) === -10 ? -10 : (t < 30 ? hit(29.3) : hit(30.8));
  const shock = (at: number) => r(t, at, at + 0.4);
  const bench = t >= 31.8;
  return (
    <AbsoluteFill>
      <Header t={t} at={28.35} which="jud" title="PODER JUDICIAL" />
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: bench ? r(t, 31.8, 32.1, 1, 0.0) : 1}}>
        <g transform="translate(420 560)">
          <rect x={-8} y={0} width={16} height={330} fill={C.gold} />
          <rect x={-90} y={320} width={180} height={20} rx={8} fill={C.gold} />
          <g transform={`rotate(${tilt})`}>
            <rect x={-230} y={-8} width={460} height={16} rx={8} fill={C.gold} />
            {[-1, 1].map((sd) => (
              <g key={sd} transform={`translate(${sd * 210} 0) rotate(${-tilt})`}>
                <path d="M0 0 L-60 130 M0 0 L60 130" stroke={C.gold} strokeWidth={4} />
                <path d="M-80 130 Q0 190 80 130Z" fill={C.gold} />
              </g>
            ))}
          </g>
          <circle r={18} fill={C.gold} />
        </g>
        <g transform="translate(800 860)">
          <rect x={-90} y={20} width={180} height={40} rx={8} fill="#6b4a2a" />
          <g transform={`rotate(${g} 60 -10)`}>
            <rect x={-70} y={-40} width={110} height={56} rx={10} fill="#8b5a32" />
            <rect x={30} y={-18} width={150} height={14} rx={7} fill="#a8703a" />
          </g>
          {[29.3, 30.8].map((at) => { const s = shock(at); return s > 0 && s < 1 ? <g key={at} opacity={1 - s}>{[-1, 0, 1].map((k) => <path key={k} d={`M${k * 50} 10 l${k * 30} -${40 + s * 30}`} stroke={C.white} strokeWidth={5} strokeLinecap="round" />)}</g> : null; })}
        </g>
      </svg>
      {!bench && <Chip t={t} at={29.2} x={330} y={1060} bg={C.panel} size={36}>RESUELVE CONFLICTOS</Chip>}
      {!bench && <Chip t={t} at={30.3} x={760} y={1150} bg={C.panel} size={36}>APLICA LA LEY</Chip>}
      {bench && (
        <AbsoluteFill style={{opacity: r(t, 31.8, 32.1)}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <g transform={`translate(540 ${900 + (1 - r(t, 31.8, 32.3)) * 40})`}><Corte x={0} y={0} s={1.15} /></g>
            {Array.from({length: 21}).map((_, i) => {
              const row = Math.floor(i / 7), col = i % 7;
              const p = pop(t, 33.6 + i * 0.03, 0.3);
              return p > 0 ? <g key={i} transform={`translate(${270 + col * 90} ${1030 + row * 84}) scale(${p})`}><rect x={-30} y={-36} width={60} height={60} rx={10} fill={C.gold} /><circle cy={-48} r={14} fill={C.white} /></g> : null;
            })}
          </svg>
          <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white, opacity: r(t, 32.5, 32.8)}}>CORTE SUPREMA</div>
          {t > 33.6 && <div style={{position: 'absolute', top: 492, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.gold, opacity: r(t, 33.6, 33.9)}}>21 MINISTROS</div>}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5. controles cruzados ----------
const NODES = {eje: [540, 520], leg: [250, 1080], jud: [830, 1080]} as const;
const Node: React.FC<{k: 'eje' | 'leg' | 'jud'; label: string; t: number; at: number; glow?: number}> = ({k, label, t, at, glow = 0}) => {
  const [x, y] = NODES[k], p = pop(t, at, 0.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={110 + glow * 12} fill={COL[k]} opacity={0.25 * glow} />
      <circle r={100} fill={C.panel} stroke={COL[k]} strokeWidth={8} />
      <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={label.length > 10 ? 30 : 36} fill={C.white}>{label}</text>
    </g>
  );
};
const Arrow: React.FC<{d: string; t: number; at: number; color: string; label: string; lx: number; ly: number}> = ({d, t, at, color, label, lx, ly}) => {
  const k = r(t, at, at + 0.6, 0, 1, INOUT);
  if (k <= 0) return null;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} markerEnd={k > 0.95 ? `url(#ah${color.slice(1)})` : undefined} />
      <g transform={`translate(${lx} ${ly}) scale(${pop(t, at + 0.4, 0.35)})`}>
        <rect x={-label.length * 13 - 20} y={-34} width={label.length * 26 + 40} height={60} rx={14} fill={color} />
        <text y={8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={color === C.gold ? C.bg : C.white}>{label}</text>
      </g>
    </g>
  );
};
const Ctrl: React.FC<{t: number}> = ({t}) => {
  const auth = pop(t, 42.8, 0.4);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, opacity: r(t, 35.35, 35.7)}}>SE CONTROLAN ENTRE SÍ</div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          {[C.red, COL.leg, C.gold].map((c) => <marker key={c} id={`ah${c.slice(1)}`} viewBox="0 0 10 10" refX={5} refY={5} markerWidth={4} markerHeight={4} orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill={c} /></marker>)}
        </defs>
        <path d={`M${NODES.eje[0]} ${NODES.eje[1]} L${NODES.leg[0]} ${NODES.leg[1]} L${NODES.jud[0]} ${NODES.jud[1]} Z`} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="10 12" opacity={r(t, 35.6, 36.2)} />
        <Arrow d={`M430 560 Q 220 700 220 960`} t={t} at={37.4} color={C.red} label="VETO" lx={250} ly={720} />
        <Arrow d={`M330 990 Q 420 760 480 640`} t={t} at={39.0} color={COL.leg} label="INSISTE 2/3" lx={560} ly={820} />
        {auth > 0 && (
          <g transform={`translate(560 1265) scale(${auth})`}>
            <rect x={-130} y={-40} width={260} height={80} rx={18} fill={C.white} />
            <text y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.bg}>AUTORIDAD</text>
          </g>
        )}
        <Arrow d={`M300 1170 Q 330 1265 420 1265`} t={t} at={41.4} color={COL.leg} label="CÁMARA ACUSA" lx={250} ly={1300} />
        <Node k="eje" label="EJECUTIVO" t={t} at={35.6} glow={t > 37.4 && t < 39 ? 1 : 0} />
        <Node k="leg" label="LEGISLATIVO" t={t} at={35.8} glow={t > 39 ? 1 : 0} />
        <Node k="jud" label="JUDICIAL" t={t} at={36.0} />
      </svg>
      {t > 44.0 && (
        <div style={{position: 'absolute', top: 1228, left: 700, transform: `scale(${pop(t, 44.1, 0.4)})`}}>
          <div style={{background: C.gold, color: C.bg, fontFamily: FONT, fontWeight: 900, fontSize: 36, padding: '12px 22px', borderRadius: 14, whiteSpace: 'nowrap'}}>⚖ SENADO JUZGA</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 6. órganos autónomos ----------
const AUT: [string, string, number, number, number][] = [['🔍', 'Contraloría', 48.05, 200, 600], ['⚖️', 'Tribunal Constitucional', 49.05, 880, 600], ['🏦', 'Banco Central', 50.5, 200, 1110], ['🗳️', 'Servel', 51.4, 880, 1110]];
const Aut: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', opacity: r(t, 45.65, 46.0)}}>
      <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.muted, letterSpacing: 5}}>ADEMÁS</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.white, lineHeight: 1}}>ÓRGANOS <span style={{color: C.gold}}>AUTÓNOMOS</span></div>
    </div>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <g transform={`translate(540 870) scale(${0.55 * pop(t, 46.4, 0.45)})`}>
        <path d="M-300 -330 L0 -430 L300 -330Z" fill={C.white} />
        {(['eje', 'leg', 'jud'] as const).map((k, i) => <rect key={k} x={-240 + i * 180} y={-320} width={120} height={300} fill={COL[k]} />)}
        <rect x={-300} y={-20} width={600} height={20} fill={C.white} />
      </g>
      {AUT.map(([, , at, x, y]) => <path key={at} d={`M540 820 L${x} ${y}`} stroke={C.gold} strokeWidth={3} strokeDasharray="8 10" opacity={r(t, at, at + 0.3) * 0.7} />)}
    </svg>
    {AUT.map(([ic, l, at, x, y], i) => {
      const p = pop(t, at, 0.45);
      if (p <= 0) return null;
      const fy = Math.sin(t * 1.6 + i) * 8;
      return (
        <div key={l} style={{position: 'absolute', left: x - 160, top: y - 85 + fy, width: 320, height: 170, background: C.panel, border: `3px solid ${C.gold}`, borderRadius: 26,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`}}>
          <div style={{fontSize: 56}}>{ic}</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: l.length > 14 ? 32 : 42, color: C.white, textAlign: 'center', lineHeight: 1.05}}>{l}</div>
        </div>
      );
    })}
  </AbsoluteFill>
);

// ---------- 7. CTA ----------
const Cta: React.FC<{t: number}> = ({t}) => {
  const sel = t > 53.6 ? Math.floor((t - 53.6) * 1.8) % 3 : -1;
  const btn = pop(t, 55.6, 0.5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 92, color: C.white, lineHeight: 1.02, opacity: r(t, 52.55, 52.9)}}>
        ¿Cuál tiene<br /><span style={{color: C.gold}}>más poder?</span>
      </div>
      <div style={{position: 'absolute', top: 540, left: 140, right: 140, display: 'flex', flexDirection: 'column', gap: 22}}>
        {(['eje', 'leg', 'jud'] as const).map((k, i) => (
          <div key={k} style={{height: 110, borderRadius: 26, border: `4px solid ${COL[k]}`, background: sel === i ? COL[k] : C.panel, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: FONT, fontWeight: 900, fontSize: 56, color: sel === i && k === 'jud' ? C.bg : C.white, transform: `scale(${pop(t, 52.8 + i * 0.12, 0.4) * (sel === i ? 1.04 : 1)})`}}>
            {['EJECUTIVO', 'LEGISLATIVO', 'JUDICIAL'][i]}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 980, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted, opacity: r(t, 54.8, 55.1)}}>💬 Te leo en comentarios</div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1090, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 52, padding: '18px 50px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>SÍGUEME · APRENDE DE CHILE</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Audio src={staticFile('mix.wav')} />
      <Background t={t} />
      <Scene t={t} span={S.hook} first><Hook t={t} /></Scene>
      <Scene t={t} span={S.eje}><Eje t={t} /></Scene>
      <Scene t={t} span={S.leg}><Leg t={t} /></Scene>
      <Scene t={t} span={S.jud}><Jud t={t} /></Scene>
      <Scene t={t} span={S.ctrl}><Ctrl t={t} /></Scene>
      <Scene t={t} span={S.aut}><Aut t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} data={caps} />
    </AbsoluteFill>
  );
};

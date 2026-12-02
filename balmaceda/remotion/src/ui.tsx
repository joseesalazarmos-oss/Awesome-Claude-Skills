import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';


export const C = {
  bg: '#0a1430', bg2: '#13254f', panel: '#12204a', line: '#22346a',
  red: '#d9372a', blue: '#2f62d8', white: '#f5f3ee', gold: '#f0c35a', goldDeep: '#b88a2a', muted: '#9ea9c6',
};
export const FONT = '"Inter Display", Inter, sans-serif';
export const SERIF = 'Caladea, "DejaVu Serif", serif';
export const MONO = '"JetBrains Mono", monospace';
export const OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
export const r = (t: number, a: number, b: number, from = 0, to = 1, e = OUT) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const pop = (t: number, at: number, d = 0.45) => {
  const x = Math.max(0, Math.min(1, (t - at) / d));
  if (x <= 0) return 0;
  const s = 1.70158 * 1.2, y = x - 1;
  return 1 + (s + 1) * y * y * y + s * y * y;
};

export const Scene: React.FC<{t: number; span: number[]; children: React.ReactNode; first?: boolean; last?: boolean}> = ({t, span, children, first, last}) => {
  const [a, b] = span;
  if (t < a - 0.01 || t > b + 0.3) return null;
  const inO = first ? 1 : r(t, a, a + 0.3);
  const outO = last ? 1 : r(t, b - 0.05, b + 0.25, 1, 0, Easing.in(Easing.quad));
  const sc = first ? 1 : r(t, a, a + 0.5, 1.04, 1);
  const lift = last ? 0 : r(t, b - 0.05, b + 0.25, 0, -40, Easing.in(Easing.quad));
  return <AbsoluteFill style={{opacity: Math.min(inO, outO), transform: `translateY(${lift}px) scale(${sc})`}}>{children}</AbsoluteFill>;
};

// estrella de cinco puntas (la de la bandera)
export const starPath = (R: number, rIn = R * 0.382) =>
  Array.from({length: 10}).map((_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? rIn : R;
    return `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ') + 'Z';

export const Background: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: `radial-gradient(110% 70% at 50% 38%, ${C.bg2} 0%, ${C.bg} 72%)`}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <defs>
        <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={5} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0" /></filter>
      </defs>
      {Array.from({length: 26}).map((_, i) => {
        const x = random('sx' + i) * 1080, y = (random('sy' + i) * 1920 + t * (8 + random('sv' + i) * 14)) % 1920;
        return <path key={i} d={starPath(4 + random('ss' + i) * 6)} transform={`translate(${x} ${y})`} fill={C.white} opacity={0.08 + random('so' + i) * 0.1} />;
      })}
      <rect width={1080} height={1920} filter="url(#paper)" />
      <rect x={0} y={1912} width={360} height={8} fill={C.blue} /><rect x={360} y={1912} width={360} height={8} fill={C.white} /><rect x={720} y={1912} width={360} height={8} fill={C.red} />
    </svg>
  </AbsoluteFill>
);

// ---------- piezas ----------
export const Medallion: React.FC<{x: number; y: number; R: number; initials: string; s?: number; sash?: boolean; icon?: React.ReactNode; tone?: string}> = ({x, y, R, initials, s = 1, sash = true, icon, tone = C.panel}) => (
  <svg width={R * 2 + 40} height={R * 2 + 40} style={{position: 'absolute', left: x - R - 20, top: y - R - 20, transform: `scale(${s})`, overflow: 'visible'}}>
    <defs>
      <clipPath id={'mc' + initials + R}><circle cx={R + 20} cy={R + 20} r={R - 10} /></clipPath>
      <radialGradient id={'mg' + initials + R} cx="40%" cy="30%" r="80%"><stop offset="0" stopColor="#24407e" /><stop offset="1" stopColor={tone} /></radialGradient>
    </defs>
    <circle cx={R + 20} cy={R + 20} r={R + 8} fill="rgba(240,195,90,.15)" />
    <circle cx={R + 20} cy={R + 20} r={R} fill={C.gold} />
    <circle cx={R + 20} cy={R + 20} r={R - 10} fill={`url(#mg${initials}${R})`} />
    {sash && (
      <g clipPath={`url(#mc${initials}${R})`} transform={`rotate(-28 ${R + 20} ${R + 20})`}>
        <rect x={-20} y={R * 1.55} width={R * 3} height={R * 0.16} fill={C.blue} />
        <rect x={-20} y={R * 1.71} width={R * 3} height={R * 0.16} fill={C.white} />
        <rect x={-20} y={R * 1.87} width={R * 3} height={R * 0.16} fill={C.red} />
      </g>
    )}
    <circle cx={R + 20} cy={R + 20} r={R - 22} fill="none" stroke={C.gold} strokeWidth={2} strokeDasharray="3 7" opacity={0.7} />
    <text x={R + 20} y={R + 20 + R * 0.2 - (icon ? R * 0.12 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={R * (initials.length > 2 ? 0.52 : 0.66)} fill={C.white}>{initials}</text>
    {icon && <g transform={`translate(${R + 20} ${R + 20 + R * 0.5})`}>{icon}</g>}
  </svg>
);

export const Name: React.FC<{t: number; at: number; y: number; name: string; sub?: string; size?: number}> = ({t, at, y, name, sub, size = 80}) => {
  const o = r(t, at, at + 0.4);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 24}px)`}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color: C.white, letterSpacing: -1.5, lineHeight: 1}}>{name}</div>
      {sub && <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 30, color: C.gold, marginTop: 14, letterSpacing: 4}}>{sub}</div>}
    </div>
  );
};

export const Chip: React.FC<{t: number; at: number; x?: number; y: number; children: React.ReactNode; bg?: string; fg?: string; size?: number}> = ({t, at, x = 540, y, children, bg = C.red, fg = C.white, size = 40}) => {
  const p = pop(t, at, 0.4);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, background: bg, color: fg, fontFamily: FONT, fontWeight: 800, fontSize: size,
      padding: '14px 30px', borderRadius: 16, whiteSpace: 'nowrap', boxShadow: '0 14px 40px rgba(0,0,0,.45)'}}>{children}</div>
  );
};

export const Kicker: React.FC<{t: number; at: number; y?: number; children: React.ReactNode}> = ({t, at, y = 300, children}) => {
  const o = r(t, at, at + 0.35);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', opacity: o}}>
      <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: C.gold, padding: '10px 24px', border: `3px solid ${C.gold}`, borderRadius: 999}}>{children}</span>
    </div>
  );
};

export const Anchor = ({c = C.gold, s = 1}) => (
  <g transform={`scale(${s})`} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round">
    <circle cx={0} cy={-26} r={7} /><path d="M0 -19V24M-16 -8H16M-26 6c4 14 14 20 26 20s22-6 26-20" />
  </g>
);
export const Book = ({c = C.gold, s = 1}) => (
  <g transform={`scale(${s})`} fill="none" stroke={c} strokeWidth={5} strokeLinejoin="round">
    <path d="M0 -14c-10-8-24-10-34-8v34c10-2 24 0 34 8 10-8 24-10 34-8v-34c-10-2-24 0-34 8zM0 -14v34" />
  </g>
);

// ---------- subtítulos ----------
type W = {w: string; t: number; e: number; hl: boolean};
export const Captions: React.FC<{t: number}> = ({t}) => {
  const cap = (captions as {start: number; end: number; words: W[]}[]).find((c) => t >= c.start - 0.05 && t < c.end);
  if (!cap) return null;
  return (
    <div style={{position: 'absolute', top: 1360, left: 60, right: 60, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px'}}>
      {cap.words.map((w, i) => {
        const shown = t >= w.t - 0.06;
        const p = shown ? pop(t, w.t - 0.06, 0.22) : 0;
        return (
          <span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: 80, lineHeight: 1.12, letterSpacing: -1, color: w.hl ? C.gold : C.white, opacity: shown ? 1 : 0,
            transform: `scale(${0.6 + 0.4 * p})`, display: 'inline-block', textShadow: '0 6px 0 rgba(0,0,0,.55), 0 0 30px rgba(0,0,0,.7)'}}>{w.w}</span>
        );
      })}
    </div>
  );
};


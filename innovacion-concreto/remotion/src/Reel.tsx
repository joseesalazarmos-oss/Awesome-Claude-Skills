import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';

export const FPS = 30;
export const DURATION_S = 59.4;

// ---------- lenguaje visual ----------
const C = {
  bg: '#101215', bg2: '#1a1d22', panel: '#1f232a', line: '#2c3139',
  concrete: '#8e908c', concreteHi: '#a9aba6', concreteLo: '#6b6e6b', aggregate: '#5c5f5c',
  lime: '#b6f24a', limeDeep: '#7fbf1f', white: '#f3f3ef', muted: '#9aa0a8',
  rust: '#e2733b', steel: '#7d8894', water: '#5ab9ff', crystal: '#f4f1e6',
};
const FONT = '"Inter Display", Inter, sans-serif';
const MONO = '"JetBrains Mono", monospace';
const OUT = Easing.bezier(0.22, 1, 0.36, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const r = (t: number, a: number, b: number, from = 0, to = 1, e = OUT) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
// pop con rebote suave (escala)
const pop = (t: number, at: number, d = 0.45) => {
  const x = Math.max(0, Math.min(1, (t - at) / d));
  if (x <= 0) return 0;
  const s = 1.70158 * 1.2;
  const y = x - 1;
  return 1 + (s + 1) * y * y * y + s * y * y;
};

// ---------- escenas (segundos) ----------
const S = {hook: [0, 4.85], prob: [4.85, 15.15], idea: [15.15, 23.35], sleep: [23.35, 31.35], crack: [31.35, 39.25], dato: [39.25, 42.25], result: [42.25, 51.35], cta: [51.35, DURATION_S]};

const Scene: React.FC<{t: number; span: number[]; children: React.ReactNode; first?: boolean; last?: boolean}> = ({t, span, children, first, last}) => {
  const [a, b] = span;
  if (t < a - 0.01 || t > b + 0.3) return null;
  const inO = first ? 1 : r(t, a, a + 0.3);
  const outO = last ? 1 : r(t, b - 0.05, b + 0.25, 1, 0, Easing.in(Easing.quad));
  const sc = first ? 1 : r(t, a, a + 0.5, 1.04, 1);
  const lift = last ? 0 : r(t, b - 0.05, b + 0.25, 0, -40, Easing.in(Easing.quad));
  return <AbsoluteFill style={{opacity: Math.min(inO, outO), transform: `translateY(${lift}px) scale(${sc})`}}>{children}</AbsoluteFill>;
};

// ---------- utilidades gráficas ----------
const Kicker: React.FC<{t: number; at: number; children: React.ReactNode; y?: number; color?: string}> = ({t, at, children, y = 250, color = C.lime}) => {
  const o = r(t, at, at + 0.35);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`}}>
      <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 6, color, padding: '12px 26px', border: `3px solid ${color}`, borderRadius: 999}}>
        {children}
      </span>
    </div>
  );
};

const Chip: React.FC<{t: number; at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number; dark?: boolean}> = ({t, at, x, y, children, color = C.lime, size = 38, dark = true}) => {
  const p = pop(t, at, 0.4);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, background: color, color: dark ? C.bg : C.white,
      fontFamily: FONT, fontWeight: 800, fontSize: size, padding: '12px 26px', borderRadius: 18, whiteSpace: 'nowrap', boxShadow: '0 14px 40px rgba(0,0,0,.45)'}}>
      {children}
    </div>
  );
};

// fondo: gradiente, rejilla técnica y grano
const Background: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 40%, ${C.bg2} 0%, ${C.bg} 70%)`}}>
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.35}}>
      <defs>
        <pattern id="grid" width={90} height={90} patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${(t * 12) % 90})`}>
          <path d="M90 0H0V90" fill="none" stroke={C.line} strokeWidth={1.5} />
        </pattern>
        <radialGradient id="vig" cx="50%" cy="45%" r="65%">
          <stop offset="55%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.9} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#grid)" />
      <rect width={1080} height={1920} fill="url(#vig)" />
    </svg>
  </AbsoluteFill>
);

// textura de concreto (gradiente + áridos + grano)
const Grain: React.FC<{id: string}> = ({id}) => (
  <filter id={id} x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} />
    <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
    <feComposite in2="SourceGraphic" operator="in" />
  </filter>
);
const Aggregates: React.FC<{seed: string; x: number; y: number; w: number; h: number; n?: number}> = ({seed, x, y, w, h, n = 70}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const cx = x + random(seed + 'x' + i) * w, cy = y + random(seed + 'y' + i) * h;
      const rr = 4 + random(seed + 'r' + i) * 14;
      const tone = random(seed + 'c' + i) > 0.5 ? C.aggregate : C.concreteHi;
      return <ellipse key={i} cx={cx} cy={cy} rx={rr} ry={rr * (0.6 + random(seed + 'e' + i) * 0.4)} fill={tone} opacity={0.55}
        transform={`rotate(${random(seed + 'a' + i) * 180} ${cx} ${cy})`} />;
    })}
  </g>
);

// grieta irregular de arriba a abajo
const crackPoints = (seed: string, x: number, y0: number, y1: number, n = 12, amp = 55) =>
  Array.from({length: n + 1}).map((_, i) => {
    const y = y0 + ((y1 - y0) * i) / n;
    const dx = i === 0 || i === n ? 0 : (random(seed + i) - 0.5) * 2 * amp;
    return [x + dx, y] as [number, number];
  });
const toPath = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

// ---------- personajes / iconos ----------
const Bacterium: React.FC<{x: number; y: number; s?: number; awake?: number; t: number; rot?: number; seed?: number; eat?: number}> = ({x, y, s = 1, awake = 0, t, rot = 0, seed = 0, eat = 0}) => {
  const wig = awake * Math.sin(t * 9 + seed) * 6;
  const bob = Math.sin(t * 2 + seed) * (3 + awake * 5);
  const flag = Array.from({length: 7}).map((_, i) => `${i ? 'L' : 'M'}${-62 - i * 9} ${Math.sin(t * (2 + awake * 10) + i * 1.1 + seed) * 8}`).join(' ');
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rot + wig}) scale(${s})`}>
      <path d={flag} fill="none" stroke={C.limeDeep} strokeWidth={5} strokeLinecap="round" />
      <rect x={-62} y={-30} width={124} height={60} rx={30} fill={C.lime} stroke={C.limeDeep} strokeWidth={4} />
      <ellipse cx={-20} cy={-14} rx={26} ry={7} fill="#fff" opacity={0.35} />
      {awake < 0.5 ? (
        <g stroke={C.bg} strokeWidth={4} strokeLinecap="round" fill="none">
          <path d="M14 -2 q8 7 16 0" />
          <path d="M36 -2 q8 7 16 0" />
        </g>
      ) : (
        <g>
          <circle cx={22} cy={-4} r={9} fill="#fff" /><circle cx={44} cy={-4} r={9} fill="#fff" />
          <circle cx={24} cy={-3} r={4.5} fill={C.bg} /><circle cx={46} cy={-3} r={4.5} fill={C.bg} />
        </g>
      )}
      {eat > 0 ? <ellipse cx={34} cy={14} rx={7} ry={4 + 4 * Math.abs(Math.sin(t * 14))} fill={C.bg} /> : <path d="M28 13 q6 4 12 0" stroke={C.bg} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
    </g>
  );
};

const Drop: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} d="M0 -34 C 14 -14 24 -2 24 12 A 24 24 0 0 1 -24 12 C -24 -2 -14 -14 0 -34 Z" fill={C.water} />
);

const Icon: React.FC<{kind: string; size?: number; color?: string}> = ({kind, size = 96, color = C.lime}) => {
  const st = {fill: 'none', stroke: color, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {kind === 'wrench' && <path {...st} d="M64 14a20 20 0 0 0-22 27L16 67a8 8 0 0 0 11 11l26-26a20 20 0 0 0 27-22l-12 12-11-3-3-11z" />}
      {kind === 'clock' && <g {...st}><circle cx={50} cy={50} r={36} /><path d="M50 30v22l14 9" /></g>}
      {kind === 'leaf' && <g {...st}><path d="M22 78C18 40 44 18 82 18c0 38-22 64-60 60z" /><path d="M22 78L58 42" /></g>}
      {kind === 'pin' && <g {...st}><path d="M50 90S20 58 20 38a30 30 0 0 1 60 0c0 20-30 52-30 52z" /><circle cx={50} cy={38} r={11} /></g>}
      {kind === 'micro' && <g {...st}><path d="M38 14l18 10-14 26-18-10z" /><path d="M46 46a24 24 0 0 1 14 40" /><path d="M24 86h56" /><path d="M36 74h20" /></g>}
      {kind === 'bulb' && <g {...st}><path d="M36 64c0-10-12-16-12-32a26 26 0 0 1 52 0c0 16-12 22-12 32z" /><path d="M38 76h24M42 88h16" /></g>}
      {kind === 'drop' && <path fill={color} d="M50 8C64 30 80 46 80 62a30 30 0 0 1-60 0c0-16 16-32 30-54z" />}
      {kind === 'brick' && <g {...st}><rect x={12} y={24} width={76} height={52} rx={6} /><path d="M12 50h76M40 24v26M62 50v26" /></g>}
      {kind === 'hourglass' && <g {...st}><path d="M28 12h44M28 88h44M32 12c0 26 36 26 36 38S32 62 32 88M68 12c0 26-36 26-36 38s36 12 36 38" /></g>}
    </svg>
  );
};

// ---------- ESCENA 1: gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const pts = crackPoints('hook', 540, 430, 1240, 14, 70);
  const d = toPath(pts);
  const crackP = r(t, 0.12, 0.42, 0, 1, Easing.out(Easing.cubic));
  const heal = r(t, 2.0, 4.5, 0, 1, INOUT);
  const shakeAmt = r(t, 0.12, 0.7, 1, 0) * (t > 0.12 ? 1 : 0);
  const sx = (random('sx' + Math.floor(t * 30)) - 0.5) * 34 * shakeAmt;
  const sy = (random('sy' + Math.floor(t * 30)) - 0.5) * 34 * shakeAmt;
  const zoom = 1 + t * 0.025;
  const head = r(t, 2.0, 4.5, 0, 1, INOUT);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', transform: `translate(${sx}px,${sy}px) scale(${zoom})`, transformOrigin: '540px 830px'}}>
        <defs>
          <Grain id="g1" />
          <linearGradient id="slab1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={C.concreteHi} /><stop offset="1" stopColor={C.concreteLo} /></linearGradient>
          <filter id="glow1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
        </defs>
        <rect x={60} y={400} width={960} height={870} rx={26} fill="url(#slab1)" />
        <Aggregates seed="h" x={70} y={410} w={940} h={850} n={110} />
        <rect x={60} y={400} width={960} height={870} rx={26} fill="#fff" filter="url(#g1)" opacity={0.5} />
        {/* grieta */}
        <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crackP} fill="none" stroke="#1d1f21" strokeWidth={30 * (1 - heal * 0.15)} strokeLinejoin="round" strokeLinecap="round" />
        <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crackP} fill="none" stroke="#000" strokeWidth={12} strokeLinejoin="round" />
        {/* relleno que cura */}
        {heal > 0.001 && <path d={d} pathLength={1} strokeDasharray={`${heal} 2`} fill="none" stroke={C.crystal} strokeWidth={34} strokeLinejoin="round" strokeLinecap="round" opacity={0.95} />}
        {heal > 0.001 && <path d={d} pathLength={1} strokeDasharray={`${heal} 2`} fill="none" stroke={C.lime} strokeWidth={34} strokeLinejoin="round" strokeLinecap="round" opacity={0.35 * (1 - r(t, 4.2, 4.8))} filter="url(#glow1)" />}
        {/* cabeza brillante */}
        {head > 0 && head < 1 && (
          <path d={d} pathLength={1} strokeDasharray="0.05 2" strokeDashoffset={-(head - 0.05)} fill="none" stroke={C.lime} strokeWidth={40} strokeLinecap="round" filter="url(#glow1)" />
        )}
      </svg>
      <div style={{position: 'absolute', top: 175, width: '100%', textAlign: 'center'}}>
        <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: C.bg, background: C.lime, padding: '10px 24px', borderRadius: 999}}>INNOVACIÓN</span>
      </div>
      {t < 1.75 ? (
        <div style={{position: 'absolute', top: 255, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1, letterSpacing: -2, color: C.white,
          opacity: r(t, 1.5, 1.75, 1, 0)}}>
          ¿VES ESTA <span style={{color: C.rust}}>GRIETA?</span>
        </div>
      ) : (
        <div style={{position: 'absolute', top: 255, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1, letterSpacing: -2,
          color: C.white, transform: `scale(${0.85 + 0.15 * pop(t, 1.75, 0.4)})`}}>
          SE CIERRA <span style={{color: C.lime}}>SOLA</span>
        </div>
      )}
      {heal > 0 && heal < 1 && (
        <div style={{position: 'absolute', top: 1180, right: 110, fontFamily: MONO, fontSize: 30, color: C.white, background: 'rgba(0,0,0,.55)', padding: '8px 18px', borderRadius: 10}}>
          ▶▶ CÁMARA RÁPIDA
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 2: problema ----------
const Problem: React.FC<{t: number}> = ({t}) => {
  const phaseB = t >= 9.0;
  const fadeA = r(t, 8.75, 9.0, 1, 0);
  if (!phaseB) {
    const swap = r(t, 7.5, 8.1, 0, 1, INOUT);
    const card = (y: number, rank: string, icon: string, label: string, hi: boolean, o: number) => (
      <div style={{position: 'absolute', left: 120, top: y, width: 840, height: 220, borderRadius: 32, background: C.panel, border: `4px solid ${hi ? C.lime : C.line}`,
        display: 'flex', alignItems: 'center', gap: 36, padding: '0 46px', opacity: o, boxShadow: '0 20px 60px rgba(0,0,0,.4)'}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 84, color: hi ? C.lime : C.muted, width: 120}}>{rank}</div>
        <Icon kind={icon} size={110} color={icon === 'drop' ? C.water : C.lime} />
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 70, color: C.white}}>{label}</div>
      </div>
    );
    const cIn = pop(t, 5.05, 0.5);
    const wIn = r(t, 7.5, 8.0);
    return (
      <AbsoluteFill style={{opacity: fadeA}}>
        <Kicker t={t} at={4.9}>LO MÁS USADO DEL MUNDO</Kicker>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${cIn})`, transformOrigin: '540px 800px'}}>
          {card(560 + swap * 300, swap > 0.5 ? '#2' : '#1', 'brick', 'Concreto', true, 1)}
        </div>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - wIn) * -120}px)`}}>
          {card(560, '#1', 'drop', 'Agua', false, wIn)}
        </div>
      </AbsoluteFill>
    );
  }
  // corte del concreto con armadura
  const pts = crackPoints('prob', 520, 560, 905, 8, 34);
  const crackP = r(t, 10.45, 10.85, 0, 1, Easing.out(Easing.cubic));
  const rust = r(t, 13.05, 14.4, 0, 1, Easing.inOut(Easing.quad));
  const steelCol = interpolate(rust, [0, 1], [0, 1]);
  const mixCol = (a: string, b: string, k: number) => {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
  };
  const enter = r(t, 9.0, 9.5);
  return (
    <AbsoluteFill>
      <Kicker t={t} at={9.0} color={C.rust}>EL PROBLEMA</Kicker>
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: enter, transform: `translateY(${(1 - enter) * 40}px)`}}>
        <defs>
          <Grain id="g2" />
          <linearGradient id="slab2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.concreteHi} /><stop offset="1" stopColor={C.concreteLo} /></linearGradient>
          <filter id="rustglow"><feGaussianBlur stdDeviation="14" /></filter>
        </defs>
        <rect x={110} y={560} width={860} height={560} rx={22} fill="url(#slab2)" />
        <Aggregates seed="p" x={120} y={570} w={840} h={540} n={80} />
        <rect x={110} y={560} width={860} height={560} rx={22} fill="#fff" filter="url(#g2)" opacity={0.45} />
        {/* armaduras (barras de acero) en corte longitudinal */}
        {[920, 1030].map((y, i) => (
          <g key={y}>
            <rect x={140} y={y - 22} width={800} height={44} rx={22} fill={mixCol(C.steel, C.rust, steelCol)} />
            {Array.from({length: 20}).map((_, k) => <rect key={k} x={158 + k * 40} y={y - 22} width={10} height={44} fill="#000" opacity={0.18} transform={`skewX(-20)`} style={{transformOrigin: `${163 + k * 40}px ${y}px`}} />)}
            <ellipse cx={520} cy={y} rx={60 + rust * (i ? 250 : 360)} ry={26 + rust * 22} fill={C.rust} opacity={rust * 0.55} filter="url(#rustglow)" />
          </g>
        ))}
        {/* grieta */}
        <path d={toPath(pts)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crackP} fill="none" stroke="#111" strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
        {/* agua que entra */}
        {[11.85, 12.2, 12.6].map((at, i) => {
          const p = r(t, at, at + 0.75, 0, 1, Easing.in(Easing.quad));
          if (t < at || p >= 1) return null;
          return <Drop key={i} x={520 + (i - 1) * 6} y={420 + p * 470} s={1.1 - p * 0.5} o={1 - r(p, 0.8, 1)} />;
        })}
        <path d={toPath(pts)} pathLength={1} strokeDasharray={`${r(t, 12.3, 13.4)} 2`} fill="none" stroke={C.water} strokeWidth={10} opacity={0.85} strokeLinecap="round" />
      </svg>
      <Chip t={t} at={10.5} x={800} y={640} color={C.white}>SE AGRIETA</Chip>
      <Chip t={t} at={12.0} x={300} y={470} color={C.water}>AGUA</Chip>
      <Chip t={t} at={13.15} x={790} y={1210} color={C.rust}>¡ÓXIDO EN EL ACERO!</Chip>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 3: la idea ----------
const Idea: React.FC<{t: number}> = ({t}) => {
  const p2 = t >= 20.35;
  const fade1 = r(t, 20.05, 20.35, 1, 0);
  if (!p2) {
    const card = (at: number, y: number, icon: string, title: string, sub: string) => {
      const o = r(t, at, at + 0.4);
      return (
        <div style={{position: 'absolute', left: 110, top: y, width: 860, height: 230, borderRadius: 32, background: C.panel, border: `3px solid ${C.line}`,
          display: 'flex', alignItems: 'center', gap: 40, padding: '0 50px', opacity: o, transform: `translateX(${(1 - o) * 80}px)`}}>
          <div style={{width: 140, height: 140, borderRadius: 999, background: 'rgba(182,242,74,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon kind={icon} size={92} /></div>
          <div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white, lineHeight: 1.05}}>{title}</div>
            <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 40, color: C.muted, marginTop: 8}}>{sub}</div>
          </div>
        </div>
      );
    };
    return (
      <AbsoluteFill>
        <Kicker t={t} at={15.2}>LA IDEA</Kicker>
        <AbsoluteFill style={{opacity: fade1}}>{card(15.95, 560, 'pin', 'TU Delft', 'Universidad · Países Bajos')}
        {card(18.5, 850, 'micro', 'Henk Jonkers', 'Microbiólogo')}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const bulb = pop(t, 20.4, 0.5);
  const eq = r(t, 21.3, 21.7);
  const bac = [pop(t, 21.45), pop(t, 21.65), pop(t, 21.85)];
  return (
    <AbsoluteFill>
      <Kicker t={t} at={15.2}>LA IDEA</Kicker>
      <div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center', transform: `scale(${bulb})`}}>
        <div style={{filter: `drop-shadow(0 0 ${20 + 15 * Math.sin(t * 6)}px ${C.lime})`}}><Icon kind="bulb" size={190} /></div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><Grain id="g3" /></defs>
        <g opacity={eq} transform={`translate(0 ${(1 - eq) * 30})`}>
          <rect x={90} y={760} width={360} height={300} rx={26} fill={C.concrete} />
          <Aggregates seed="i" x={100} y={770} w={340} h={280} n={34} />
          <rect x={90} y={760} width={360} height={300} rx={26} fill="#fff" filter="url(#g3)" opacity={0.45} />
          <text x={540} y={945} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={140} fill={C.lime}>+</text>
          <circle cx={810} cy={910} r={170} fill="rgba(182,242,74,.1)" stroke={C.lime} strokeWidth={4} strokeDasharray="12 12" />
        </g>
        <Bacterium t={t} x={780} y={850} s={0.85 * bac[0]} awake={1} rot={-15} seed={1} />
        <Bacterium t={t} x={860} y={960} s={0.75 * bac[1]} awake={1} rot={20} seed={2} />
        <Bacterium t={t} x={740} y={1000} s={0.6 * bac[2]} awake={1} rot={5} seed={3} />
      </svg>
      <div style={{position: 'absolute', top: 1120, width: '100%', display: 'flex', justifyContent: 'space-around', padding: '0 40px', fontFamily: FONT, fontWeight: 800, fontSize: 48, opacity: eq}}>
        <span style={{color: C.white, width: 380, textAlign: 'center'}}>CONCRETO</span>
        <span style={{color: C.lime, width: 380, textAlign: 'center'}}>BACTERIAS</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- lupa compartida ----------
const LENS = {cx: 540, cy: 840, r: 380};
const Lens: React.FC<{id: string; t: number; enter: number; children: React.ReactNode}> = ({id, t, enter, children}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', opacity: enter, transform: `scale(${0.9 + 0.1 * enter})`, transformOrigin: `${LENS.cx}px ${LENS.cy}px`}}>
    <defs>
      <clipPath id={id + 'clip'}><circle cx={LENS.cx} cy={LENS.cy} r={LENS.r} /></clipPath>
      <Grain id={id + 'g'} />
      <radialGradient id={id + 'rg'} cx="40%" cy="35%" r="75%"><stop offset="0" stopColor={C.concreteHi} /><stop offset="1" stopColor={C.concreteLo} /></radialGradient>
    </defs>
    <g clipPath={`url(#${id}clip)`}>
      <rect x={LENS.cx - LENS.r} y={LENS.cy - LENS.r} width={LENS.r * 2} height={LENS.r * 2} fill={`url(#${id}rg)`} />
      <Aggregates seed={id} x={LENS.cx - LENS.r} y={LENS.cy - LENS.r} w={LENS.r * 2} h={LENS.r * 2} n={60} />
      <rect x={LENS.cx - LENS.r} y={LENS.cy - LENS.r} width={LENS.r * 2} height={LENS.r * 2} fill="#fff" filter={`url(#${id}g)`} opacity={0.4} />
      {children}
    </g>
    <circle cx={LENS.cx} cy={LENS.cy} r={LENS.r} fill="none" stroke={C.white} strokeWidth={10} />
    <circle cx={LENS.cx} cy={LENS.cy} r={LENS.r + 16} fill="none" stroke={C.lime} strokeWidth={3} strokeDasharray="6 14" transform={`rotate(${t * 8} ${LENS.cx} ${LENS.cy})`} />
  </svg>
);

const Capsule: React.FC<{x: number; y: number; t: number; at: number; broken?: number; children?: React.ReactNode; food?: number; seed: string}> = ({x, y, t, at, broken = 0, children, food = 1, seed}) => {
  const p = pop(t, at, 0.45);
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={110} fill="rgba(255,255,255,.16)" stroke={C.white} strokeWidth={5} strokeDasharray={broken ? '30 18' : undefined} opacity={1 - broken * 0.6} />
      {Array.from({length: 9}).map((_, i) => {
        const a = random(seed + i) * Math.PI * 2, d = 60 + random(seed + 'd' + i) * 30;
        return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={9 * food} fill={C.crystal} opacity={0.9} />;
      })}
      {children}
    </g>
  );
};

// ---------- ESCENA 4: dormidas ----------
const Sleep: React.FC<{t: number}> = ({t}) => {
  const enter = r(t, 23.35, 23.8);
  const caps = [[380, 680, 23.55], [720, 740, 24.95], [520, 1020, 25.2]] as const;
  const zz = (x: number, y: number, ph: number) =>
    [0, 1, 2].map((k) => {
      const c = ((t * 0.6 + ph + k / 3) % 1);
      return <text key={k} x={x + c * 50} y={y - c * 120} fontFamily={FONT} fontWeight={900} fontSize={30 + c * 26} fill={C.white} opacity={Math.sin(c * Math.PI)}>z</text>;
    });
  const decades = pop(t, 29.7, 0.5);
  return (
    <AbsoluteFill>
      <Kicker t={t} at={23.4}>CÓMO FUNCIONA · 1</Kicker>
      <Lens id="l4" t={t} enter={enter}>
        {caps.map(([x, y, at], i) => (
          <Capsule key={i} x={x} y={y} t={t} at={at} seed={'c4' + i} food={1}>
            <Bacterium t={t} x={0} y={0} s={0.85} awake={0} rot={[-10, 12, -4][i]} seed={i} />
          </Capsule>
        ))}
        {t > 24.0 && caps.map(([x, y], i) => <g key={i}>{zz(x + 40, y - 40, i * 0.33)}</g>)}
      </Lens>
      <Chip t={t} at={23.7} x={300} y={420} size={36}>BACTERIAS DORMIDAS</Chip>
      <Chip t={t} at={25.0} x={840} y={480} size={36} color={C.white}>CÁPSULAS</Chip>
      <Chip t={t} at={26.95} x={540} y={1262} size={38} color={C.crystal}>● COMIDA: LACTATO DE CALCIO</Chip>
      {decades > 0 && (
        <div style={{position: 'absolute', left: 540, top: 840, transform: `translate(-50%,-50%) scale(${decades})`, background: C.bg, border: `4px solid ${C.lime}`, borderRadius: 30,
          padding: '24px 40px', display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 20px 60px rgba(0,0,0,.6)'}}>
          <Icon kind="hourglass" size={90} />
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 72, color: C.white}}>DÉCADAS</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 5: la grieta se cura ----------
const crackL = crackPoints('lens', 540, LENS.cy - LENS.r - 20, LENS.cy + LENS.r + 20, 12, 40);
const CRYSTALS = Array.from({length: 46}).map((_, i) => {
  const u = 1 - i / 45; // de abajo hacia arriba
  const y = LENS.cy - LENS.r + u * LENS.r * 2;
  const seg = Math.min(11, Math.floor(((y - crackL[0][1]) / (crackL[12][1] - crackL[0][1])) * 12));
  const [x0, y0] = crackL[Math.max(0, seg)], [x1, y1] = crackL[Math.max(0, seg) + 1];
  const k = (y - y0) / (y1 - y0 || 1);
  const cx = x0 + (x1 - x0) * Math.max(0, Math.min(1, k)) + (random('cx' + i) - 0.5) * 30;
  return {x: cx, y, s: 16 + random('cs' + i) * 14, rot: random('cr' + i) * 60, i};
});
const Heal: React.FC<{t: number}> = ({t}) => {
  const enter = r(t, 31.35, 31.8);
  const open = r(t, 31.6, 32.3, 0, 1, Easing.out(Easing.back(1.5)));
  const gap = 26 * open;
  const fillP = r(t, 35.75, 38.7, 0, 1, Easing.inOut(Easing.quad));
  const left = crackL.map(([x, y]) => [x - gap, y] as [number, number]);
  const right = crackL.map(([x, y]) => [x + gap, y] as [number, number]).reverse();
  const poly = toPath([...left, ...right]) + ' Z';
  const water = r(t, 32.9, 33.6);
  const awake = r(t, 33.55, 33.75);
  const eat = t > 35.0 && t < 36.4 ? 1 : 0;
  const food = 1 - r(t, 35.0, 36.2);
  const bac = [[400, 700, -20], [680, 860, 160], [410, 1020, 10]] as const;
  return (
    <AbsoluteFill>
      <Kicker t={t} at={31.4}>CÓMO FUNCIONA · 2</Kicker>
      <Lens id="l5" t={t} enter={enter}>
        <path d={poly} fill="#121314" />
        <path d={poly} fill={C.water} opacity={water * 0.45 * (1 - fillP)} />
        {[32.75, 33.0, 33.25].map((at, i) => {
          const p = r(t, at, at + 0.55, 0, 1, Easing.in(Easing.quad));
          if (t < at || p >= 1) return null;
          return <Drop key={i} x={540 + (i - 1) * 8} y={430 + p * 520} s={0.9} o={1 - r(p, 0.85, 1)} />;
        })}
        {CRYSTALS.map((c) => {
          const appear = c.i / 46;
          const sc = fillP > appear ? Math.min(1, (fillP - appear) * 12) : 0;
          if (sc <= 0) return null;
          const hex = Array.from({length: 6}).map((_, k) => `${k ? 'L' : 'M'}${(Math.cos((k * Math.PI) / 3) * c.s).toFixed(1)} ${(Math.sin((k * Math.PI) / 3) * c.s).toFixed(1)}`).join(' ') + 'Z';
          return <path key={c.i} d={hex} transform={`translate(${c.x} ${c.y}) rotate(${c.rot}) scale(${sc})`} fill={C.crystal} stroke="#d9d3bf" strokeWidth={2} />;
        })}
        {bac.map(([x, y, rot], i) => (
          <Capsule key={i} x={x} y={y} t={t} at={-1} seed={'c5' + i} broken={1} food={food}>
            <Bacterium t={t} x={0} y={0} s={0.85} awake={awake} rot={rot} seed={i} eat={eat} />
          </Capsule>
        ))}
        {bac.map(([x, y], i) => {
          const p = pop(t, 33.65 + i * 0.12, 0.35);
          return p > 0 && t < 35.0 ? <text key={i} x={x + 40} y={y - 70} fontFamily={FONT} fontWeight={900} fontSize={70 * p} fill={C.lime}>!</text> : null;
        })}
      </Lens>
      <Chip t={t} at={31.7} x={830} y={470} size={36} color={C.white}>GRIETA</Chip>
      <Chip t={t} at={32.9} x={250} y={470} size={36} color={C.water}>AGUA</Chip>
      {t < 35.0 && <Chip t={t} at={33.6} x={540} y={1262} size={38}>¡DESPIERTAN!</Chip>}
      {t > 35.0 && t < 36.2 && <Chip t={t} at={35.0} x={540} y={1262} size={38}>COMEN…</Chip>}
      {t > 36.2 && <Chip t={t} at={36.2} x={540} y={1262} size={38} color={C.crystal}>→ PIEDRA CALIZA (CaCO₃)</Chip>}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 6: dato ----------
const Dato: React.FC<{t: number}> = ({t}) => {
  const v = r(t, 39.5, 40.9, 0, 0.8, Easing.out(Easing.cubic));
  const w = 40 + v * 380;
  return (
    <AbsoluteFill>
      <Kicker t={t} at={39.3}>SELLA GRIETAS DE HASTA</Kicker>
      <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 250, color: C.lime, letterSpacing: -8, lineHeight: 1}}>
        {v.toFixed(1).replace('.', ',')}<span style={{fontSize: 120, color: C.white}}> mm</span>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={140} y={820} width={800} height={220} rx={20} fill={C.concrete} />
        <rect x={540 - w / 2} y={820} width={w} height={220} fill="#121314" />
        <rect x={540 - w / 2} y={820} width={w} height={220} fill={C.crystal} opacity={r(t, 41.0, 42.0) * 0.9} />
        {Array.from({length: 41}).map((_, i) => <line key={i} x1={140 + i * 20} x2={140 + i * 20} y1={1060} y2={i % 5 ? 1085 : 1110} stroke={C.white} strokeWidth={3} />)}
        <line x1={540 - w / 2} x2={540 + w / 2} y1={1140} y2={1140} stroke={C.lime} strokeWidth={6} />
        <line x1={540 - w / 2} x2={540 - w / 2} y1={1120} y2={1160} stroke={C.lime} strokeWidth={6} />
        <line x1={540 + w / 2} x2={540 + w / 2} y1={1120} y2={1160} stroke={C.lime} strokeWidth={6} />
      </svg>
      <div style={{position: 'absolute', top: 1190, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 42, color: C.muted, opacity: r(t, 41.0, 41.4)}}>
        ≈ el grosor de una tarjeta de crédito
      </div>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 7: resultado ----------
const Result: React.FC<{t: number}> = ({t}) => {
  const rows = [[43.35, 'wrench', 'Menos reparaciones'], [44.55, 'clock', 'Estructuras que duran más'], [46.15, 'leaf', 'Menos cemento nuevo']] as const;
  const stat = r(t, 48.4, 48.9);
  const pct = Math.round(r(t, 48.5, 49.4, 0, 8, Easing.out(Easing.cubic)));
  return (
    <AbsoluteFill>
      <Kicker t={t} at={42.3}>EL RESULTADO</Kicker>
      {rows.map(([at, icon, label], i) => {
        const o = r(t, at, at + 0.4);
        return (
          <div key={i} style={{position: 'absolute', left: 110, top: 400 + i * 150, width: 860, height: 125, borderRadius: 26, background: C.panel, border: `3px solid ${i === 2 && stat > 0 ? C.lime : C.line}`,
            display: 'flex', alignItems: 'center', gap: 30, padding: '0 34px', opacity: o, transform: `translateX(${(1 - o) * 100}px)`}}>
            <Icon kind={icon} size={72} />
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 50, color: C.white}}>{label}</div>
            <div style={{marginLeft: 'auto', fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.lime}}>✓</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 870, width: '100%', textAlign: 'center', opacity: stat, transform: `scale(${0.8 + 0.2 * pop(t, 48.4, 0.5)})`}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 230, color: C.lime, lineHeight: 0.95, letterSpacing: -6}}>~{pct}%</div>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 48, color: C.white, marginTop: 14, lineHeight: 1.2}}>del CO₂ del mundo<br />viene del cemento</div>
        <div style={{fontFamily: MONO, fontSize: 24, color: C.muted, marginTop: 18}}>Fuente: Chatham House (2018)</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 8: CTA ----------
const Cta: React.FC<{t: number}> = ({t}) => {
  const b = pop(t, 51.45, 0.6);
  const glow = 0.5 + 0.5 * Math.sin(t * 3);
  const btn = pop(t, 54.3, 0.5);
  const scan = ((t - 51.4) / 2.2) % 1;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.05, color: C.white,
        opacity: r(t, 51.45, 51.85), padding: '0 70px'}}>
        ¿Vivirías en una casa que <span style={{color: C.lime}}>se cura sola?</span>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <filter id="bglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16" /></filter>
          <clipPath id="bclip"><path d="M330 1190V620l210-130 210 130v570z" /></clipPath>
        </defs>
        <g transform={`translate(540 1190) scale(${b}) translate(-540 -1190)`}>
          <path d="M330 1190V620l210-130 210 130v570z" fill="none" stroke={C.lime} strokeWidth={14} filter="url(#bglow)" opacity={0.4 + 0.4 * glow} />
          <path d="M330 1190V620l210-130 210 130v570z" fill={C.concrete} stroke={C.lime} strokeWidth={8} />
          {Array.from({length: 4}).map((_, row) => Array.from({length: 3}).map((__, col) => (
            <rect key={row + '-' + col} x={378 + col * 110} y={680 + row * 115} width={74} height={74} rx={8} fill={C.bg} opacity={0.85} />
          )))}
          <rect x={500} y={1110} width={80} height={80} rx={6} fill={C.bg} />
          <g clipPath="url(#bclip)"><rect x={320} y={480 + scan * 720} width={440} height={30} fill={C.lime} opacity={0.35} /></g>
        </g>
      </svg>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1235, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
          <div style={{background: C.lime, color: C.bg, fontFamily: FONT, fontWeight: 900, fontSize: 56, padding: '22px 60px', borderRadius: 999, boxShadow: `0 0 ${30 + 20 * glow}px rgba(182,242,74,.55)`}}>
            SÍGUEME + INNOVACIÓN
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- subtítulos palabra a palabra ----------
type W = {w: string; t: number; e: number; hl: boolean};
const Captions: React.FC<{t: number}> = ({t}) => {
  const cap = (captions as {start: number; end: number; words: W[]}[]).find((c) => t >= c.start - 0.05 && t < c.end);
  if (!cap) return null;
  return (
    <div style={{position: 'absolute', top: 1360, left: 60, right: 60, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px'}}>
      {cap.words.map((w, i) => {
        const shown = t >= w.t - 0.06;
        const p = shown ? pop(t, w.t - 0.06, 0.22) : 0;
        const active = t >= w.t - 0.06 && t < w.e + 0.05;
        return (
          <span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: 82, lineHeight: 1.12, letterSpacing: -1, color: w.hl ? C.lime : C.white, opacity: shown ? 1 : 0,
            transform: `scale(${0.6 + 0.4 * p}) translateY(${active ? -4 : 0}px)`, display: 'inline-block',
            textShadow: '0 6px 0 rgba(0,0,0,.55), 0 0 30px rgba(0,0,0,.7)', WebkitTextStroke: '2px rgba(0,0,0,.35)'}}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Audio src={staticFile('mix.wav')} />
      <Background t={t} />
      <Scene t={t} span={S.hook} first><Hook t={t} /></Scene>
      <Scene t={t} span={S.prob}><Problem t={t} /></Scene>
      <Scene t={t} span={S.idea}><Idea t={t} /></Scene>
      <Scene t={t} span={S.sleep}><Sleep t={t} /></Scene>
      <Scene t={t} span={S.crack}><Heal t={t} /></Scene>
      <Scene t={t} span={S.dato}><Dato t={t} /></Scene>
      <Scene t={t} span={S.result}><Result t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} />
      <div style={{position: 'absolute', top: 0, left: 0, height: 8, width: `${(t / DURATION_S) * 100}%`, background: C.lime}} />
    </AbsoluteFill>
  );
};

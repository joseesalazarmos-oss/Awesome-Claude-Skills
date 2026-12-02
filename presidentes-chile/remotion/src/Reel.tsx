import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';

export const FPS = 30;
export const DURATION_S = 57.0;

const C = {
  bg: '#0a1430', bg2: '#13254f', panel: '#12204a', line: '#22346a',
  red: '#d9372a', blue: '#2f62d8', white: '#f5f3ee', gold: '#f0c35a', goldDeep: '#b88a2a', muted: '#9ea9c6',
};
const FONT = '"Inter Display", Inter, sans-serif';
const SERIF = 'Caladea, "DejaVu Serif", serif';
const MONO = '"JetBrains Mono", monospace';
const OUT = Easing.bezier(0.22, 1, 0.36, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const r = (t: number, a: number, b: number, from = 0, to = 1, e = OUT) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const pop = (t: number, at: number, d = 0.45) => {
  const x = Math.max(0, Math.min(1, (t - at) / d));
  if (x <= 0) return 0;
  const s = 1.70158 * 1.2, y = x - 1;
  return 1 + (s + 1) * y * y * y + s * y * y;
};

const S = {hook: [0, 4.1], blanco: [4.1, 12.6], dec: [12.6, 23.9], pac: [23.9, 33.75], bach: [33.75, 41.45], boric: [41.45, 48.35], cta: [48.35, DURATION_S]};

const Scene: React.FC<{t: number; span: number[]; children: React.ReactNode; first?: boolean; last?: boolean}> = ({t, span, children, first, last}) => {
  const [a, b] = span;
  if (t < a - 0.01 || t > b + 0.3) return null;
  const inO = first ? 1 : r(t, a, a + 0.3);
  const outO = last ? 1 : r(t, b - 0.05, b + 0.25, 1, 0, Easing.in(Easing.quad));
  const sc = first ? 1 : r(t, a, a + 0.5, 1.04, 1);
  const lift = last ? 0 : r(t, b - 0.05, b + 0.25, 0, -40, Easing.in(Easing.quad));
  return <AbsoluteFill style={{opacity: Math.min(inO, outO), transform: `translateY(${lift}px) scale(${sc})`}}>{children}</AbsoluteFill>;
};

// estrella de cinco puntas (la de la bandera)
const starPath = (R: number, rIn = R * 0.382) =>
  Array.from({length: 10}).map((_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? rIn : R;
    return `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ') + 'Z';

const Background: React.FC<{t: number}> = ({t}) => (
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

// ---------- línea de tiempo persistente ----------
const Y0 = 1810, Y1 = 2030;
const yx = (y: number) => 110 + ((y - Y0) / (Y1 - Y0)) * 860;
const MARKS = [1826, 1831, 1871, 1938, 2006, 2022];
const yearAt = (t: number) => {
  if (t < 14.3) return 1826;
  if (t < 20.2) return interpolate(t, [14.3, 20.2], [1831, 1871], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: INOUT});
  if (t < 23.9) return 1871;
  if (t < 24.6) return interpolate(t, [23.9, 24.6], [1871, 1938], {easing: INOUT});
  if (t < 33.75) return 1938;
  if (t < 34.4) return interpolate(t, [33.75, 34.4], [1938, 2006], {easing: INOUT});
  if (t < 39.7) return 2006;
  if (t < 40.2) return interpolate(t, [39.7, 40.2], [2006, 2014], {easing: INOUT});
  if (t < 41.45) return 2014;
  if (t < 42.0) return interpolate(t, [41.45, 42.0], [2014, 2022], {easing: INOUT});
  return 2022;
};
const Timeline: React.FC<{t: number}> = ({t}) => {
  const o = Math.min(r(t, 3.9, 4.4), r(t, 48.2, 48.6, 1, 0));
  if (o <= 0) return null;
  const y = yearAt(t), x = yx(y);
  return (
    <svg width={1080} height={300} style={{position: 'absolute', top: 40, opacity: o}}>
      <line x1={110} x2={970} y1={200} y2={200} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
      <line x1={110} x2={x} y1={200} y2={200} stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
      {MARKS.map((m) => <circle key={m} cx={yx(m)} cy={200} r={9} fill={y >= m - 0.5 ? C.gold : C.line} />)}
      {[1850, 1900, 1950, 2000].map((m) => <text key={m} x={yx(m)} y={248} textAnchor="middle" fontFamily={MONO} fontSize={22} fill={C.muted}>{m}</text>)}
      <path d={starPath(26)} transform={`translate(${x} 200) rotate(${t * 20})`} fill={C.white} stroke={C.red} strokeWidth={4} />
      <text x={Math.max(170, Math.min(910, x))} y={150} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={46} fill={C.gold}>{Math.round(y)}</text>
    </svg>
  );
};

// ---------- piezas ----------
const Medallion: React.FC<{x: number; y: number; R: number; initials: string; s?: number; sash?: boolean; icon?: React.ReactNode; tone?: string}> = ({x, y, R, initials, s = 1, sash = true, icon, tone = C.panel}) => (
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

const Name: React.FC<{t: number; at: number; y: number; name: string; sub?: string; size?: number}> = ({t, at, y, name, sub, size = 80}) => {
  const o = r(t, at, at + 0.4);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 24}px)`}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color: C.white, letterSpacing: -1.5, lineHeight: 1}}>{name}</div>
      {sub && <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 30, color: C.gold, marginTop: 14, letterSpacing: 4}}>{sub}</div>}
    </div>
  );
};

const Chip: React.FC<{t: number; at: number; x?: number; y: number; children: React.ReactNode; bg?: string; fg?: string; size?: number}> = ({t, at, x = 540, y, children, bg = C.red, fg = C.white, size = 40}) => {
  const p = pop(t, at, 0.4);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, background: bg, color: fg, fontFamily: FONT, fontWeight: 800, fontSize: size,
      padding: '14px 30px', borderRadius: 16, whiteSpace: 'nowrap', boxShadow: '0 14px 40px rgba(0,0,0,.45)'}}>{children}</div>
  );
};

const Kicker: React.FC<{t: number; at: number; y?: number; children: React.ReactNode}> = ({t, at, y = 300, children}) => {
  const o = r(t, at, at + 0.35);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', opacity: o}}>
      <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: C.gold, padding: '10px 24px', border: `3px solid ${C.gold}`, borderRadius: 999}}>{children}</span>
    </div>
  );
};

const Anchor = ({c = C.gold, s = 1}) => (
  <g transform={`scale(${s})`} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round">
    <circle cx={0} cy={-26} r={7} /><path d="M0 -19V24M-16 -8H16M-26 6c4 14 14 20 26 20s22-6 26-20" />
  </g>
);
const Book = ({c = C.gold, s = 1}) => (
  <g transform={`scale(${s})`} fill="none" stroke={c} strokeWidth={5} strokeLinejoin="round">
    <path d="M0 -14c-10-8-24-10-34-8v34c10-2 24 0 34 8 10-8 24-10 34-8v-34c-10-2-24 0-34 8zM0 -14v34" />
  </g>
);

// ---------- ESCENA 1: gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const st = pop(t, 0.0, 0.6);
  const flip = r(t, 2.0, 2.5, 0, 1, INOUT);
  const arc = r(t, 2.4, 3.4, 0, 1, INOUT);
  const stamp = t >= 2.1 ? interpolate(t, [2.1, 2.3], [1.6, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)}) : 0;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.02, color: C.white, letterSpacing: -2}}>
        EL <span style={{color: C.gold}}>PRIMER</span> PRESIDENTE<br />DE CHILE…
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><filter id="sglow"><feGaussianBlur stdDeviation="18" /></filter></defs>
        {/* estrella grande que se va al mapa */}
        <g transform={`translate(${540 - flip * 0} ${720 - flip * 90}) scale(${st * (1 - flip * 0.55)}) rotate(${t * 12})`}>
          <path d={starPath(230)} fill={C.white} filter="url(#sglow)" opacity={0.35} />
          <path d={starPath(230)} fill={C.white} />
        </g>
        {/* cordillera y ruta Santiago -> Buenos Aires */}
        <g opacity={flip}>
          {Array.from({length: 7}).map((_, i) => {
            const x = 470 + i * 22, h = 110 + random('m' + i) * 90;
            return <path key={i} d={`M${x - 70} 1010 L${x} ${1010 - h} L${x + 70} 1010 Z`} fill={i % 2 ? '#3a4f86' : '#4a62a0'} />;
          })}
          {Array.from({length: 7}).map((_, i) => {
            const x = 470 + i * 22, h = 110 + random('m' + i) * 90;
            return <path key={'n' + i} d={`M${x - 22} ${1010 - h + 34} L${x} ${1010 - h} L${x + 22} ${1010 - h + 34} Z`} fill={C.white} opacity={0.9} />;
          })}
          <rect x={60} y={1008} width={960} height={6} rx={3} fill={C.line} />
          <path d="M250 990 Q 540 640 830 990" fill="none" stroke={C.gold} strokeWidth={8} strokeDasharray="20 16" pathLength={1000} strokeDashoffset={0}
            style={{clipPath: `inset(0 ${100 - arc * 100}% 0 0)`}} />
          <g transform="translate(250 990)"><circle r={18} fill={C.white} /><circle r={8} fill={C.blue} /></g>
          <g transform={`translate(830 990) scale(${pop(t, 3.2, 0.4)})`}><path d="M0 0c-24-30-34-44-34-60a34 34 0 0 1 68 0c0 16-10 30-34 60z" fill={C.red} /><circle cy={-60} r={13} fill={C.white} /></g>
          <text x={250} y={1070} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={34} fill={C.white}>SANTIAGO</text>
          <text x={830} y={1070} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={34} fill={C.red}>BUENOS AIRES</text>
        </g>
      </svg>
      {stamp > 0 && (
        <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${stamp}) rotate(-3deg)`, opacity: r(t, 2.1, 2.2)}}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.white, background: C.red, padding: '14px 34px', borderRadius: 14}}>¡NACIÓ EN BUENOS AIRES!</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 2: Blanco Encalada ----------
const Blanco: React.FC<{t: number}> = ({t}) => {
  const dur = r(t, 10.0, 11.2, 0, 1, INOUT);
  return (
    <AbsoluteFill>
      <Kicker t={t} at={4.15} y={320}>1er PRESIDENTE</Kicker>
      <Medallion x={540} y={560} R={150} initials="MBE" s={pop(t, 4.2, 0.5)} icon={<Anchor s={0.9} />} />
      <Name t={t} at={4.35} y={760} name="Manuel Blanco Encalada" size={70} />
      <Chip t={t} at={5.6} y={890} bg={C.blue}>⚓ ALMIRANTE</Chip>
      <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 120, color: C.gold, opacity: r(t, 7.6, 7.9), transform: `scale(${0.8 + 0.2 * pop(t, 7.6)})`}}>1826</div>
      <div style={{position: 'absolute', left: 140, top: 1135, width: 800, opacity: r(t, 9.9, 10.2)}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.muted, marginBottom: 12}}>Tiempo en el cargo</div>
        <div style={{height: 46, borderRadius: 23, background: C.line, overflow: 'hidden'}}>
          <div style={{height: '100%', width: `${dur * 16.7}%`, background: C.red, borderRadius: 23}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 26, color: C.muted, marginTop: 8}}>
          <span>0</span><span style={{color: C.white, fontWeight: 800, opacity: r(t, 11.0, 11.3)}}>≈ 2 MESES</span><span>1 año</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 3: los decenios ----------
const DEC = [['Prieto', 'José Joaquín', 'JP', 21.1, C.blue], ['Bulnes', 'Manuel', 'MB', 21.74, '#e9e6de'], ['Montt', 'Manuel', 'MM', 22.29, C.red], ['Pérez', 'José Joaquín', 'JJP', 22.7, C.gold]] as const;
const Decenios: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 110, color: C.white, letterSpacing: -3,
      opacity: r(t, 12.7, 13.1), transform: `scale(${0.85 + 0.15 * pop(t, 12.7)})`}}>
      LOS <span style={{color: C.gold}}>DECENIOS</span>
    </div>
    <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted, opacity: r(t, 17.4, 17.8)}}>
      4 presidentes seguidos · 10 años cada uno
    </div>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {DEC.map(([, , , , col], i) => {
        const x = 120 + i * 210;
        const f = r(t, 15.8 + i * 1.0, 16.8 + i * 1.0, 0, 1, Easing.linear);
        return (
          <g key={i}>
            <rect x={x + 3} y={590} width={204} height={110} rx={14} fill={C.line} />
            <rect x={x + 3} y={590} width={204 * f} height={110} rx={14} fill={col} />
            <text x={x + 105} y={660} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={i === 1 || i === 3 ? C.bg : C.white} opacity={r(t, 19.2, 19.5)}>10 AÑOS</text>
          </g>
        );
      })}
      {[1831, 1841, 1851, 1861, 1871].map((y, i) => (
        <g key={y} opacity={r(t, 14.3 + (i === 4 ? 1.5 : i * 0.25), 14.7 + (i === 4 ? 1.5 : i * 0.25))}>
          <line x1={120 + i * 210} x2={120 + i * 210} y1={570} y2={720} stroke={C.white} strokeWidth={3} />
          <text x={120 + i * 210} y={760} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={i === 0 || i === 4 ? 34 : 26} fill={i === 0 || i === 4 ? C.gold : C.muted}>{y}</text>
        </g>
      ))}
    </svg>
    {DEC.map(([sur, first, ini, at], i) => {
      const x = 120 + i * 210 + 105;
      const p = pop(t, at - 0.1, 0.4);
      return (
        <React.Fragment key={i}>
          <Medallion x={x} y={920} R={82} initials={ini} s={p} sash={false} />
          <div style={{position: 'absolute', left: x - 105, width: 210, top: 1030, textAlign: 'center', opacity: r(t, at - 0.1, at + 0.2)}}>
            <div style={{fontFamily: MONO, fontSize: 22, color: C.muted}}>{first}</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.white}}>{sur}</div>
          </div>
        </React.Fragment>
      );
    })}
  </AbsoluteFill>
);

// ---------- ESCENA 4: Pedro Aguirre Cerda ----------
const Pac: React.FC<{t: number}> = ({t}) => {
  const quoteOut = r(t, 30.4, 30.7, 1, 0);
  const seis = r(t, 30.6, 30.9);
  const shake = t > 30.9 && t < 32.4 ? Math.sin(t * 70) * 8 * r(t, 30.9, 32.4, 1, 0) : 0;
  const pts = Array.from({length: 90}).map((_, i) => {
    const x = 120 + i * 9.4;
    const center = 540, amp = Math.exp(-Math.pow((x - center) / 120, 2)) * 110 * r(t, 30.9, 31.6);
    const y = 1010 + Math.sin(i * 1.7 + t * 30) * (6 + amp) * (random('q' + i) * 0.6 + 0.4);
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Medallion x={540} y={470} R={130} initials="PAC" s={pop(t, 24.0, 0.5)} icon={<Book s={0.85} />} />
      <Name t={t} at={25.6} y={640} name="Pedro Aguirre Cerda" size={70} sub="PRESIDENTE 1938 – 1941" />
      {quoteOut > 0 && (
        <div style={{position: 'absolute', top: 880, width: '100%', textAlign: 'center', opacity: Math.min(r(t, 28.55, 28.9), quoteOut), transform: `scale(${0.9 + 0.1 * pop(t, 28.55)})`}}>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 104, color: C.gold, lineHeight: 1.05}}>«Gobernar<br />es educar»</div>
        </div>
      )}
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: seis}}>
        <rect x={100} y={870} width={880} height={280} rx={24} fill={C.panel} stroke={C.line} strokeWidth={3} />
        <path d={pts} fill="none" stroke={C.red} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      <Chip t={t} at={30.7} y={900} bg={C.white} fg={C.bg} size={34}>TERREMOTO DE CHILLÁN · 1939</Chip>
      {t > 32.5 && (
        <div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${pop(t, 32.55, 0.4)})`}}>
          <div style={{background: C.gold, color: C.bg, fontFamily: FONT, fontWeight: 900, fontSize: 64, padding: '10px 40px', borderRadius: 14, display: 'flex', alignItems: 'baseline', gap: 18}}>
            CREA LA CORFO
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 5: Bachelet ----------
const Moneda: React.FC<{o: number}> = ({o}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', opacity: o}}>
    <g transform={`translate(0 ${80 + (1 - o) * 30})`}>
      <rect x={150} y={960} width={780} height={180} fill="#e9e4d6" />
      <rect x={150} y={940} width={780} height={22} fill="#d6cfbd" />
      <rect x={430} y={890} width={220} height={250} fill="#efeadd" />
      <path d="M415 890 L540 830 L665 890 Z" fill="#d6cfbd" />
      {Array.from({length: 4}).map((_, i) => <rect key={i} x={452 + i * 50} y={905} width={20} height={235} fill="#cfc7b2" />)}
      {Array.from({length: 2}).map((_, row) => Array.from({length: 10}).map((__, col) => {
        const x = 175 + col * 74; if (x > 400 && x < 660) return null;
        return <rect key={row + '-' + col} x={x} y={985 + row * 75} width={34} height={48} rx={3} fill="#5f6b8c" />;
      }))}
      <rect x={510} y={1070} width={60} height={70} fill="#6b5a3e" />
      <line x1={540} x2={540} y1={830} y2={740} stroke="#ccc" strokeWidth={5} />
      <rect x={540} y={742} width={36} height={13} fill={C.white} /><rect x={540} y={742} width={13} height={13} fill={C.blue} />
      <rect x={540} y={755} width={36} height={13} fill={C.red} />
      <rect x={120} y={1140} width={840} height={10} fill={C.line} />
    </g>
  </svg>
);
const Bachelet: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Medallion x={540} y={450} R={120} initials="MB" s={pop(t, 33.85, 0.5)} />
    <Name t={t} at={34.85} y={610} name="Michelle Bachelet" size={76} />
    <Chip t={t} at={36.45} y={730} bg={C.red} size={44}>1ª MUJER PRESIDENTA</Chip>
    <Moneda o={r(t, 37.45, 37.9)} />
    <div style={{position: 'absolute', top: 1262, width: '100%', display: 'flex', justifyContent: 'center', gap: 30}}>
      {[['2006 – 2010', 34.0], ['2014 – 2018', 39.8]].map(([lbl, at]) => (
        <div key={lbl as string} style={{fontFamily: MONO, fontWeight: 800, fontSize: 38, color: C.bg, background: C.gold, padding: '10px 24px', borderRadius: 12,
          transform: `scale(${pop(t, at as number, 0.4)})`}}>{lbl}</div>
      ))}
    </div>
  </AbsoluteFill>
);

// ---------- ESCENA 6: Boric ----------
const Boric: React.FC<{t: number}> = ({t}) => {
  const n = Math.round(r(t, 43.7, 44.6, 0, 36, Easing.out(Easing.cubic)));
  const big = t >= 43.6;
  return (
    <AbsoluteFill>
      <Medallion x={540} y={450} R={120} initials="GB" s={pop(t, 41.55, 0.5)} />
      <Name t={t} at={42.85} y={610} name="Gabriel Boric" size={80} sub="ASUME EN 2022" />
      {big && (
        <div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', transform: `scale(${0.8 + 0.2 * pop(t, 43.6)})`}}>
          <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 300, color: C.gold, letterSpacing: -10, lineHeight: 1}}>{n}</span>
          <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 90, color: C.white}}> años</span>
        </div>
      )}
      <Chip t={t} at={45.5} y={1150} bg={C.red} size={46}>EL MÁS JOVEN DE LA HISTORIA</Chip>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 7: CTA ----------
const ROW = ['MBE', 'JP', 'MB', 'MM', 'JJP', 'PAC', 'MB', 'GB', '?'];
const Cta: React.FC<{t: number}> = ({t}) => {
  const slide = r(t, 48.4, 51.6, 0, 760, INOUT);
  const btn = pop(t, 52.85, 0.5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 280, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 86, lineHeight: 1.05, color: C.white, padding: '0 70px',
        opacity: r(t, 48.4, 48.8)}}>
        ¿Qué presidente quieres para el <span style={{color: C.gold}}>próximo video?</span>
      </div>
      {ROW.map((ini, i) => {
        const x = 140 + i * 190 - slide;
        const isQ = ini === '?';
        return <Medallion key={i} x={x} y={720} R={isQ ? 95 : 80} initials={ini} sash={false} tone={isQ ? '#7a1d16' : C.panel} s={pop(t, 48.5 + i * 0.08, 0.4)} />;
      })}
      <div style={{position: 'absolute', top: 900, left: 140, right: 140, background: C.white, borderRadius: 30, padding: '26px 34px', opacity: r(t, 51.2, 51.5),
        transform: `translateY(${(1 - r(t, 51.2, 51.5)) * 30}px)`, display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{width: 64, height: 64, borderRadius: 32, background: C.blue}} />
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.bg}}>Escríbelo en comentarios{'.'.repeat(1 + (Math.floor(t * 3) % 3))}</div>
      </div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1110, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: '22px 54px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>
            SÍGUEME · HISTORIA DE CHILE
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- subtítulos ----------
type W = {w: string; t: number; e: number; hl: boolean};
const Captions: React.FC<{t: number}> = ({t}) => {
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

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Audio src={staticFile('mix.wav')} />
      <Background t={t} />
      <Timeline t={t} />
      <Scene t={t} span={S.hook} first><Hook t={t} /></Scene>
      <Scene t={t} span={S.blanco}><Blanco t={t} /></Scene>
      <Scene t={t} span={S.dec}><Decenios t={t} /></Scene>
      <Scene t={t} span={S.pac}><Pac t={t} /></Scene>
      <Scene t={t} span={S.bach}><Bachelet t={t} /></Scene>
      <Scene t={t} span={S.boric}><Boric t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} />
    </AbsoluteFill>
  );
};

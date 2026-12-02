import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, Medallion, SERIF, Scene, pop, r, starPath} from './ui';
import mapa from './mapa.json';

export const FPS = 30;
export const DURATION_S = 59.0;

const S = {hook: [0, 6.8], intro: [6.8, 18.7], conf: [18.7, 27.8], war: [27.8, 42.9], end: [42.9, 50.4], cta: [50.4, DURATION_S]};
const NAVY = '#3d7bff', ARMY = '#d9372a';
const P = mapa.places as Record<string, [number, number]>;

// ---------- mapa con cámara ----------
type Cam = {cx: number; cy: number; z: number};
const lerpCam = (t: number, keys: [number, Cam][]): Cam => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, a] = keys[i], [tb, b] = keys[i + 1];
    if (t <= tb) {
      const k = INOUT(Math.max(0, Math.min(1, (t - ta) / (tb - ta))));
      // zoom interpolado en escala logarítmica para que el movimiento se sienta parejo
      return {cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k)};
    }
  }
  return keys[keys.length - 1][1];
};
const toScreen = (cam: Cam, [x, y]: [number, number]) => [(x - cam.cx) * cam.z + 540, (y - cam.cy) * cam.z + 960] as [number, number];

const MapView: React.FC<{cam: Cam; gray?: number; children?: React.ReactNode; nitrate?: number}> = ({cam, gray = 0, children, nitrate = 0}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', filter: gray ? `grayscale(${gray}) brightness(${1 - gray * 0.25})` : undefined}}>
    <defs>
      <clipPath id="chileclip"><path d={mapa.countries.chile} /></clipPath>
      <pattern id="waves" width={40} height={22} patternUnits="userSpaceOnUse"><path d="M0 11q10-8 20 0t20 0" fill="none" stroke="#1b2c5c" strokeWidth={2} /></pattern>
    </defs>
    <rect width={1080} height={1920} fill="url(#waves)" opacity={0.6} />
    <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
      {(['argentina', 'bolivia', 'peru'] as const).map((k) => <path key={k} d={mapa.countries[k]} fill="#16244a" stroke="#2a3b6e" strokeWidth={2 / cam.z} />)}
      <path d={mapa.countries.chile} fill="#2a4a92" stroke={C.gold} strokeWidth={2.5 / cam.z} />
      {nitrate > 0 && (
        <g clipPath="url(#chileclip)">
          <rect x={540} y={200} width={160} height={330} fill={C.gold} opacity={nitrate * 0.4} />
          {Array.from({length: 40}).map((_, i) => <circle key={i} cx={560 + random('n' + i) * 120} cy={210 + random('m' + i) * 310} r={3 / cam.z + 1.5} fill={C.white} opacity={nitrate * 0.7} />)}
        </g>
      )}
    </g>
    {children}
  </svg>
);

const Pin: React.FC<{x: number; y: number; label: string; t: number; at: number; color?: string; side?: 'l' | 'r'; size?: number}> = ({x, y, label, t, at, color = C.gold, side = 'r', size = 30}) => {
  const p = pop(t, at, 0.4);
  if (p <= 0) return null;
  const ring = ((t - at) * 0.8) % 1;
  return (
    <g>
      <circle cx={x} cy={y} r={14 + ring * 40} fill="none" stroke={color} strokeWidth={3} opacity={1 - ring} />
      <circle cx={x} cy={y} r={12 * p} fill={color} stroke={C.bg} strokeWidth={3} />
      <text x={x + (side === 'r' ? 26 : -26)} y={y + 10} textAnchor={side === 'r' ? 'start' : 'end'} fontFamily={MONO} fontWeight={800} fontSize={size} fill={C.white}
        opacity={p} style={{paintOrder: 'stroke'}} stroke={C.bg} strokeWidth={6}>{label}</text>
    </g>
  );
};

// ---------- iconos ----------
const Ship: React.FC<{x: number; y: number; s?: number; color?: string; flip?: boolean; smoke?: number; t?: number}> = ({x, y, s = 1, color = '#c9cfdf', flip, smoke = 0, t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {smoke > 0 && [0, 1, 2].map((i) => {
      const c = ((t * 0.7 + i / 3) % 1);
      return <circle key={i} cx={-8 - c * 40} cy={-62 - c * 40} r={8 + c * 14} fill="#8b93a8" opacity={smoke * (1 - c) * 0.6} />;
    })}
    <path d="M-80 0h160l-22 26h-120z" fill={color} />
    <rect x={-46} y={-22} width={80} height={22} rx={3} fill={color} />
    <rect x={-16} y={-58} width={18} height={36} fill={color} />
    <rect x={-18} y={-62} width={22} height={6} fill="#5b6479" />
    <line x1={40} x2={40} y1={-22} y2={-70} stroke={color} strokeWidth={4} />
    <rect x={30} y={-16} width={34} height={8} fill="#5b6479" />
  </g>
);
const Soldier: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <rect x={-16} y={-118} width={32} height={16} rx={4} /><rect x={-20} y={-104} width={40} height={6} rx={3} />
    <circle cx={0} cy={-84} r={16} />
    <path d="M-24 -64h48l8 64h-64z" />
    <rect x={26} y={-140} width={7} height={120} rx={3} />
    <path d="M26 -140l3.5 -18 3.5 18z" />
  </g>
);

// ---------- ESCENA 1: gancho (pantalla partida) ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const split = r(t, 2.15, 2.7, 0, 1, Easing.out(Easing.back(1.6)));
  const gap = split * 26;
  const leftOn = r(t, 3.0, 3.4), rightOn = r(t, 5.0, 5.4);
  const shake = t > 2.15 && t < 2.6 ? Math.sin(t * 90) * 10 * r(t, 2.15, 2.6, 1, 0) : 0;
  const cam = {cx: 560, cy: 820, z: 0.95 + t * 0.012};
  const crack = 'M560 0 L520 260 L600 520 L500 800 L590 1080 L510 1360 L570 1640 L530 1920';
  const half = (side: 'l' | 'r') => (
    <div style={{position: 'absolute', inset: 0, clipPath: side === 'l' ? 'polygon(0 0, 52% 0, 47% 41%, 55% 56%, 47% 71%, 50% 100%, 0 100%)' : 'polygon(52% 0, 100% 0, 100% 100%, 50% 100%, 47% 71%, 55% 56%, 47% 41%)',
      transform: `translateX(${side === 'l' ? -gap : gap}px) rotate(${side === 'l' ? -split * 1.2 : split * 1.2}deg)`}}>
      <MapView cam={cam} />
      <div style={{position: 'absolute', inset: 0, background: side === 'l' ? ARMY : NAVY, opacity: (side === 'l' ? leftOn : rightOn) * 0.55, mixBlendMode: 'multiply'}} />
    </div>
  );
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      {half('l')}{half('r')}
      {split > 0 && <svg width={1080} height={1920} style={{position: 'absolute'}}><path d={crack} fill="none" stroke={C.gold} strokeWidth={6} opacity={r(t, 2.15, 2.3) * r(t, 2.7, 3.2, 1, 0.25)} /></svg>}
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 220, color: C.gold, letterSpacing: -8, lineHeight: 1,
        textShadow: '0 10px 40px rgba(0,0,0,.6)', transform: `scale(${1.12 - 0.12 * r(t, 0, 0.6)})`}}>1891</div>
      <div style={{position: 'absolute', top: 440, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.white, opacity: r(t, 1.8, 2.1),
        textShadow: '0 6px 30px rgba(0,0,0,.8)'}}>CHILE SE PARTIÓ EN DOS</div>
      <div style={{position: 'absolute', left: 40, top: 700, width: 440, textAlign: 'center', opacity: leftOn, transform: `translateY(${(1 - leftOn) * 40}px)`}}>
        <svg width={240} height={240} viewBox="-120 -200 240 240"><Soldier x={0} y={30} s={1.3} /></svg>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white}}>EJÉRCITO</div>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.white, background: ARMY, display: 'inline-block', padding: '6px 16px', borderRadius: 10, marginTop: 8}}>CON EL PRESIDENTE</div>
      </div>
      <div style={{position: 'absolute', right: 40, top: 700, width: 440, textAlign: 'center', opacity: rightOn, transform: `translateY(${(1 - rightOn) * 40}px)`}}>
        <svg width={240} height={240} viewBox="-120 -150 240 240"><Ship x={0} y={20} s={1.3} color={C.white} smoke={1} t={t} /></svg>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white}}>ARMADA</div>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.white, background: NAVY, display: 'inline-block', padding: '6px 16px', borderRadius: 10, marginTop: 8}}>CONTRA ÉL</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 2: Balmaceda y sus obras ----------
const Viaduct: React.FC<{t: number; o: number}> = ({t, o}) => {
  const trainX = interpolate(t, [14.4, 18.9], [-420, 1180]);
  const pillars = [150, 330, 540, 750, 930];
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o}}>
      <defs><linearGradient id="riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f3a78" /><stop offset="1" stopColor="#0e1a3a" /></linearGradient></defs>
      {/* quebrada */}
      <path d="M0 860 C 180 900 260 1180 420 1240 L 660 1240 C 820 1180 900 900 1080 860 L1080 1300 L0 1300Z" fill="#1a2a55" />
      <path d="M380 1240 Q540 1262 700 1240 L700 1300 L380 1300Z" fill="url(#riv)" />
      {/* pilares metálicos */}
      {pillars.map((x, i) => {
        const bottom = 1250 - Math.abs(x - 540) * 0.55, w = 34 + (1250 - bottom < 0 ? 0 : (bottom - 780) * 0.06);
        return (
          <g key={i} opacity={r(t, 13.4 + i * 0.12, 13.8 + i * 0.12)}>
            <path d={`M${x - 14} 780 L${x - w} ${bottom} L${x + w} ${bottom} L${x + 14} 780Z`} fill="none" stroke="#c9cfdf" strokeWidth={4} />
            {Array.from({length: 7}).map((_, k) => {
              const y1 = 780 + ((bottom - 780) * k) / 7, y2 = 780 + ((bottom - 780) * (k + 1)) / 7;
              const wa = 14 + ((w - 14) * k) / 7, wb = 14 + ((w - 14) * (k + 1)) / 7;
              return <path key={k} d={`M${x - wa} ${y1} L${x + wb} ${y2} M${x + wa} ${y1} L${x - wb} ${y2}`} stroke="#8b93a8" strokeWidth={2.5} />;
            })}
          </g>
        );
      })}
      {/* tablero en celosía */}
      <g opacity={r(t, 13.4, 13.8)}>
        <rect x={40} y={740} width={1000} height={40} fill="none" stroke="#e6e9f2" strokeWidth={5} />
        {Array.from({length: 25}).map((_, i) => <path key={i} d={`M${40 + i * 40} 780 L${80 + i * 40} 740`} stroke="#c9cfdf" strokeWidth={3} />)}
      </g>
      {/* tren */}
      <g transform={`translate(${trainX} 738)`} opacity={r(t, 14.4, 14.6)}>
        {[0, 1, 2].map((i) => {
          const c = ((t * 1.4 + i / 3) % 1);
          return <circle key={i} cx={330 - c * 120} cy={-70 - c * 60} r={10 + c * 22} fill="#c9cfdf" opacity={(1 - c) * 0.55} />;
        })}
        {[0, 1, 2].map((i) => <rect key={i} x={i * 100} y={-46} width={90} height={40} rx={5} fill={i % 2 ? C.gold : '#e9e6de'} />)}
        <rect x={300} y={-58} width={70} height={52} rx={6} fill={ARMY} />
        <rect x={330} y={-80} width={18} height={26} fill={ARMY} />
        <rect x={280} y={-66} width={30} height={60} fill="#7e1f17" />
        {Array.from({length: 8}).map((_, i) => <circle key={i} cx={20 + i * 46} cy={-4} r={9} fill={C.bg} stroke="#c9cfdf" strokeWidth={3} />)}
      </g>
    </svg>
  );
};
const Intro: React.FC<{t: number}> = ({t}) => {
  const shrink = r(t, 13.2, 13.8, 0, 1, INOUT);
  const yr = Math.round(r(t, 10.2, 10.9, 1880, 1886, Easing.out(Easing.cubic)));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${-shrink * 330}px, ${-shrink * 250}px) scale(${1 - shrink * 0.55})`, transformOrigin: '540px 560px'}}>
        <Medallion x={540} y={560} R={160} initials="JMB" s={pop(t, 6.9, 0.55)} />
      </div>
      <div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', opacity: Math.min(r(t, 7.8, 8.2), r(t, 13.0, 13.3, 1, 0))}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 74, color: C.white, letterSpacing: -1.5}}>José Manuel Balmaceda</div>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.gold, marginTop: 10, opacity: r(t, 9.8, 10.1)}}>PRESIDENTE {yr} – 1891</div>
      </div>
      {t < 13.3 && <Chip t={t} at={12.15} y={1000} bg={C.gold} fg={C.bg} size={40}>💰 RIQUEZA DEL SALITRE</Chip>}
      <div style={{position: 'absolute', top: 290, left: 280, opacity: shrink}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gold, letterSpacing: 4}}>BALMACEDA</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, lineHeight: 1}}>LLENÓ EL PAÍS<br />DE OBRAS</div>
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + r(t, 13.4, 18.7) * 0.06})`, transformOrigin: '540px 900px'}}>
        <Viaduct t={t} o={r(t, 13.3, 13.7)} />
      </div>
      {[['🚂 FERROCARRILES', 14.6, 230], ['🏫 ESCUELAS', 15.5, 560], ['⚓ PUERTOS', 16.2, 850]].map(([l, at, x]) => (
        <Chip key={l as string} t={t} at={at as number} x={x as number} y={560} bg={C.panel} fg={C.white} size={32}>{l}</Chip>
      ))}
      <Chip t={t} at={17.05} y={1300} bg={C.red} size={38}>VIADUCTO DEL MALLECO · 1890</Chip>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 3: choque con el Congreso ----------
const Building: React.FC<{x: number; y: number; s?: number; dome?: boolean}> = ({x, y, s = 1, dome}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-120} width={300} height={120} fill="#e9e4d6" />
    <path d="M-170 -120L0 -190L170 -120Z" fill="#d6cfbd" />
    {dome && <path d="M-40 -186a40 40 0 0 1 80 0z" fill="#d6cfbd" />}
    {Array.from({length: 6}).map((_, i) => <rect key={i} x={-130 + i * 50} y={-112} width={16} height={112} fill="#cfc7b2" />)}
    <rect x={-170} y={0} width={340} height={12} fill="#a9a290" />
  </g>
);
const Conf: React.FC<{t: number}> = ({t}) => {
  const vs = pop(t, 19.45, 0.4);
  const doc = r(t, 22.6, 23.1, 0, 1, INOUT);
  const stamp = t >= 23.3 ? interpolate(t, [23.3, 23.45], [2.2, 1], {extrapolateRight: 'clamp'}) : 0;
  const shake = t > 23.3 && t < 23.6 ? Math.sin(t * 80) * 8 : 0;
  const p2 = r(t, 24.5, 24.9);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g opacity={r(t, 18.75, 19.1)} transform={`translate(${-(1 - r(t, 18.75, 19.3)) * 120} 0)`}><Building x={260} y={560} s={0.95} /></g>
        <g opacity={r(t, 18.95, 19.3)} transform={`translate(${(1 - r(t, 18.95, 19.5)) * 120} 0)`}><Building x={820} y={560} s={0.95} dome /></g>
        <g transform={`translate(540 470) scale(${vs})`}>
          <path d="M-14 -70L22 -10H2L18 60L-26 -6H-4Z" fill={C.gold} />
        </g>
      </svg>
      <div style={{position: 'absolute', top: 600, left: 90, width: 340, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, opacity: r(t, 18.8, 19.1)}}>PRESIDENTE</div>
      <div style={{position: 'absolute', top: 600, right: 90, width: 340, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, opacity: r(t, 19.4, 19.7)}}>CONGRESO</div>
      {/* ley de presupuesto rechazada */}
      <div style={{position: 'absolute', top: interpolate(doc, [0, 1], [620, 760]), left: interpolate(doc, [0, 1], [700, 290]), width: 500, opacity: Math.min(doc * 3, r(t, 24.4, 24.7, 1, 0.0)),
        background: C.white, borderRadius: 16, padding: '24px 28px', transform: `rotate(${interpolate(doc, [0, 1], [8, -3])}deg)`, boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.muted}}>LEY DE</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.bg, lineHeight: 1, whiteSpace: 'nowrap'}}>PRESUPUESTO 1891</div>
        {[0, 1].map((k) => <div key={k} style={{height: 12, background: '#d9dce6', borderRadius: 6, marginTop: 14, width: `${90 - k * 25}%`}} />)}
        {stamp > 0 && <div style={{position: 'absolute', right: -30, top: 118, fontFamily: FONT, fontWeight: 900, fontSize: 50, color: ARMY, border: `6px solid ${ARMY}`, borderRadius: 12,
          padding: '2px 16px', background: 'rgba(255,255,255,.92)', transform: `rotate(-14deg) scale(${stamp})`}}>NO APROBADO</div>}
      </div>
      {/* gobernar con el del año anterior */}
      {p2 > 0 && (
        <div style={{position: 'absolute', top: 780, left: 110, right: 110, opacity: p2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26}}>
          <div style={{background: C.white, borderRadius: 16, padding: '20px 26px', transform: `scale(${pop(t, 24.55, 0.4)}) rotate(-2deg)`}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted}}>PRESUPUESTO</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 80, color: C.bg, lineHeight: 1}}>1890</div>
          </div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.gold, transform: `translateX(${Math.sin(t * 6) * 6}px)`, opacity: r(t, 26.0, 26.3)}}>→</div>
          <div style={{background: C.gold, borderRadius: 16, padding: '20px 26px', transform: `scale(${pop(t, 26.3, 0.4)})`}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.bg}}>SE APLICA EN</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 80, color: C.bg, lineHeight: 1}}>1891</div>
          </div>
        </div>
      )}
      {p2 > 0 && <Chip t={t} at={25.0} y={1060} bg={ARMY} size={38}>BALMACEDA DECIDE</Chip>}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 4: la guerra en el mapa ----------
const WAR_CAM: [number, Cam][] = [
  [27.8, {cx: 505, cy: 1100, z: 2.6}], [28.9, {cx: 505, cy: 1100, z: 2.6}],
  [30.4, {cx: 560, cy: 470, z: 1.3}], [31.7, {cx: 560, cy: 470, z: 1.3}],
  [32.5, {cx: 551, cy: 720, z: 4.2}], [35.5, {cx: 551, cy: 725, z: 4.4}],
  [36.4, {cx: 510, cy: 1100, z: 8.5}], [42.9, {cx: 512, cy: 1102, z: 9.2}],
];
const ROUTE: [number, number][] = [[480, 1108], [478, 1000], [505, 860], [522, 700], [545, 520], [560, 350], [568, 240]];
const along = (pts: [number, number][], k: number): [number, number] => {
  const n = pts.length - 1, f = Math.max(0, Math.min(0.9999, k)) * n, i = Math.floor(f), u = f - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
};
const NavalInset: React.FC<{t: number}> = ({t}) => {
  const o = Math.min(r(t, 31.95, 32.3), r(t, 35.3, 35.6, 1, 0));
  if (o <= 0) return null;
  const boatX = interpolate(t, [32.0, 32.85], [-80, 230], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  const torp = r(t, 32.9, 33.3, 0, 1, Easing.in(Easing.quad));
  const boom = t >= 33.3 ? r(t, 33.3, 34.2) : 0;
  const sink = r(t, 33.6, 35.4, 0, 1, Easing.in(Easing.quad));
  const bob = Math.sin(t * 2.2) * 4;
  return (
    <div style={{position: 'absolute', left: 70, top: 1010, width: 940, height: 300, borderRadius: 26, overflow: 'hidden', opacity: o, border: `4px solid ${C.gold}`, boxShadow: '0 20px 60px rgba(0,0,0,.6)',
      transform: `scale(${0.9 + 0.1 * o})`}}>
      <svg width={940} height={300} viewBox="160 50 780 250" style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2b58" /><stop offset="1" stopColor="#2c4377" /></linearGradient>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d4f8f" /><stop offset="1" stopColor="#0d2452" /></linearGradient>
        </defs>
        <rect width={940} height={180} fill="url(#sky)" />
        <path d="M600 180 L660 130 L720 150 L800 110 L940 140 L940 180Z" fill="#26375f" />
        {/* blindado */}
        <g transform={`translate(${660 + sink * 20} ${172 + bob * (1 - sink) + sink * 110}) rotate(${sink * 28})`}>
          <Ship x={0} y={0} s={1.15} color="#c9cfdf" smoke={1 - sink} t={t} />
        </g>
        {/* torpedera */}
        <g transform={`translate(${boatX} ${178 + bob * 0.6})`}><Ship x={0} y={0} s={0.55} color="#8b93a8" flip /></g>
        {/* torpedo */}
        {torp > 0 && torp < 1 && (
          <g>
            <line x1={boatX + 40} x2={boatX + 40 + torp * (600 - boatX)} y1={205} y2={205} stroke="#cfe6ff" strokeWidth={4} strokeDasharray="10 8" opacity={0.8} />
            <rect x={boatX + 30 + torp * (600 - boatX)} y={200} width={26} height={10} rx={5} fill={C.white} />
          </g>
        )}
        <rect y={180} width={940} height={120} fill="url(#sea)" opacity={0.93} />
        {Array.from({length: 18}).map((_, i) => <path key={i} d={`M${(i * 60 + t * 30) % 980 - 40} ${200 + (i % 3) * 30}q12-6 24 0`} stroke="#6aa7e6" strokeWidth={3} fill="none" opacity={0.5} />)}
        {/* explosión y columna de agua */}
        {boom > 0 && boom < 1 && (
          <g opacity={1 - boom}>
            <circle cx={620} cy={180} r={20 + boom * 120} fill={C.gold} opacity={0.6} />
            <path d={`M590 180 Q620 ${180 - boom * 160} 650 180Z`} fill="#cfe6ff" />
          </g>
        )}
        {sink > 0 && Array.from({length: 10}).map((_, i) => {
          const c = ((t * 0.9 + i / 10) % 1);
          return <circle key={i} cx={660 + (random('b' + i) - 0.5) * 120} cy={290 - c * 110} r={4 + random('r' + i) * 6} fill="none" stroke="#cfe6ff" strokeWidth={2} opacity={(1 - c) * sink} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 20, top: 16, fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.gold, letterSpacing: 3}}>BAHÍA DE CALDERA · 23 ABR 1891</div>
    </div>
  );
};
const War: React.FC<{t: number}> = ({t}) => {
  const cam = lerpCam(t, WAR_CAM);
  const sail = r(t, 29.0, 30.7, 0, 1, Easing.inOut(Easing.quad));
  const gray = r(t, 40.6, 41.6, 0, 0.75);
  const scr = (k: string) => toScreen(cam, P[k]);
  const ships = [0, 0.04, 0.08].map((d) => toScreen(cam, along(ROUTE, Math.max(0, sail - d))));
  const showShips = t < 31.8;
  const land = r(t, 35.9, 36.7, 0, 1, INOUT);
  const q = scr('quintero'), cc = scr('concon'), pl = scr('placilla'), va = scr('valparaiso'), sa = scr('santiago');
  const battle = (at: number, [x, y]: [number, number], label: string, date: string, side: 'l' | 'r') => {
    const p = pop(t, at, 0.4);
    if (p <= 0) return null;
    return (
      <g>
        {[0, 1, 2].map((i) => {
          const c = ((t - at) * 0.9 + i / 3) % 1;
          return <circle key={i} cx={x + (random(label + i) - 0.5) * 50} cy={y - c * 60} r={10 + c * 34} fill="#9aa3b8" opacity={(1 - c) * 0.45 * (1 - gray * 0.5)} />;
        })}
        <g transform={`translate(${x} ${y}) scale(${p})`}>
          <circle r={30} fill={C.bg} stroke={C.gold} strokeWidth={4} />
          <path d="M-16 -16L16 16M16 -16L-16 16" stroke={C.white} strokeWidth={6} strokeLinecap="round" />
        </g>
        <text x={x + (side === 'r' ? 46 : -46)} y={y - 2} textAnchor={side === 'r' ? 'start' : 'end'} fontFamily={FONT} fontWeight={900} fontSize={42} fill={C.white} opacity={p}
          style={{paintOrder: 'stroke'}} stroke={C.bg} strokeWidth={8}>{label}</text>
        <text x={x + (side === 'r' ? 46 : -46)} y={y + 34} textAnchor={side === 'r' ? 'start' : 'end'} fontFamily={MONO} fontWeight={800} fontSize={28} fill={C.gold} opacity={p}
          style={{paintOrder: 'stroke'}} stroke={C.bg} strokeWidth={6}>{date}</text>
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <MapView cam={cam} gray={gray} nitrate={r(t, 30.2, 30.7) * r(t, 31.6, 32.2, 1, 0)}>
        {/* fase 1: sublevación y viaje al norte */}
        {t < 30.9 && <Pin {...{x: scr('valparaiso')[0], y: scr('valparaiso')[1]}} label="VALPARAÍSO" t={t} at={27.9} side="r" color={NAVY} />}
        {showShips && ships.map(([x, y], i) => (
          <g key={i} opacity={r(t, 28.0 + i * 0.1, 28.3 + i * 0.1) * r(t, 31.3, 31.8, 1, 0)}>
            <g transform={`rotate(-85 ${x} ${y})`}><Ship x={x} y={y} s={0.6} color={C.white} smoke={sail > 0 && sail < 1 ? 1 : 0} t={t} /></g>
          </g>
        ))}
        {showShips && sail > 0.05 && (
          <path d={ROUTE.slice(0, Math.max(2, Math.ceil(sail * (ROUTE.length - 1)) + 1)).map((p, i) => { const [x, y] = toScreen(cam, p); return `${i ? 'L' : 'M'}${x} ${y}`; }).join(' ')}
            fill="none" stroke={NAVY} strokeWidth={5} strokeDasharray="14 10" opacity={0.8 * r(t, 31.3, 31.8, 1, 0)} />
        )}
        {t > 29.6 && t < 31.9 && <Pin x={scr('iquique')[0]} y={scr('iquique')[1]} label="IQUIQUE" t={t} at={29.9} side="l" color={NAVY} />}
        {t > 30.2 && t < 31.9 && (
          <text x={scr('antofagasta')[0] + 70} y={scr('antofagasta')[1] - 60} fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.gold} opacity={r(t, 30.3, 30.6)}
            style={{paintOrder: 'stroke'}} stroke={C.bg} strokeWidth={8}>SALITRERAS</text>
        )}
        {/* fase 2: Caldera */}
        {t > 31.8 && t < 35.6 && <Pin x={scr('caldera')[0]} y={scr('caldera')[1]} label="CALDERA" t={t} at={32.0} side="l" color={C.gold} size={34} />}
        {/* fase 3: Quintero, Concón y Placilla */}
        {t > 35.6 && (
          <g>
            <path d={`M${q[0] - 420} ${q[1] + 40} Q ${q[0] - 200} ${q[1] - 60} ${q[0] - 14} ${q[1]}`} fill="none" stroke={NAVY} strokeWidth={10} strokeLinecap="round"
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - land} />
            {land > 0.95 && <Pin x={q[0]} y={q[1]} label="QUINTERO · 20 AGO" t={t} at={36.6} side="r" color={NAVY} size={28} />}
            {t > 37.0 && <path d={`M${q[0]} ${q[1] + 20} L${cc[0]} ${cc[1] - 30}`} stroke={NAVY} strokeWidth={8} strokeDasharray="12 10" pathLength={1} />}
            {t > 37.4 && <path d={`M${cc[0] + 10} ${cc[1] + 30} Q ${cc[0] + 60} ${(cc[1] + pl[1]) / 2} ${pl[0] + 14} ${pl[1] - 30}`} fill="none" stroke={NAVY} strokeWidth={8} strokeDasharray="12 10" />}
            {battle(37.1, cc, 'CONCÓN', '21 AGO', 'r')}
            {battle(37.55, pl, 'PLACILLA', '28 AGO', 'r')}
            {t < 38.9 && <Pin x={sa[0]} y={sa[1]} label="SANTIAGO" t={t} at={36.0} side="l" color={ARMY} size={28} />}
            <Pin x={va[0]} y={va[1]} label="VALPARAÍSO" t={t} at={36.0} side="l" color={C.white} size={26} />
          </g>
        )}
      </MapView>
      <NavalInset t={t} />
      {t < 31.8 && <Chip t={t} at={28.0} y={330} bg={NAVY} size={42}>⚓ LA ESCUADRA SE SUBLEVA</Chip>}
      {t >= 31.8 && t < 35.6 && <Chip t={t} at={33.9} y={330} bg={C.white} fg={C.bg} size={36}>HUNDIDO: BLINDADO BLANCO ENCALADA</Chip>}
      {t >= 35.6 && <Chip t={t} at={35.7} y={330} bg={C.panel} size={40}>AGOSTO 1891 · LAS BATALLAS</Chip>}
      {t > 39.0 && (
        <div style={{position: 'absolute', top: 1110, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${pop(t, 39.05, 0.45)})`}}>
          <div style={{background: NAVY, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 60, padding: '14px 40px', borderRadius: 16}}>GANÓ EL CONGRESO</div>
        </div>
      )}
      {t > 40.7 && (
        <div style={{position: 'absolute', top: 1230, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.white, opacity: r(t, 40.75, 41.1)}}>
          Miles de muertos
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 5: el final ----------
const End: React.FC<{t: number}> = ({t}) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23);
  const cal2 = pop(t, 45.6, 0.45);
  return (
    <AbsoluteFill style={{filter: 'saturate(.35)'}}>
      <Medallion x={540} y={470} R={120} initials="JMB" tone="#1c2440" s={pop(t, 43.0, 0.5)} />
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: Math.min(r(t, 44.1, 44.5), r(t, 45.3, 45.6, 1, 0))}}>
        <g transform="translate(540 960)">
          <rect x={-210} y={-160} width={420} height={200} fill="#d9d3c3" />
          <path d="M-235 -160L0 -250L235 -160Z" fill="#bfb7a4" />
          {[-150, -60, 30, 120].map((x) => <rect key={x} x={x} y={-130} width={40} height={60} fill="#5f6b8c" />)}
          <rect x={-30} y={-40} width={60} height={80} fill="#6b5a3e" />
          <line x1={0} x2={0} y1={-250} y2={-340} stroke="#ccc" strokeWidth={5} />
          <g transform={`translate(0 -338) skewY(${Math.sin(t * 4) * 4})`}>
            <rect width={90} height={18} fill="#74acdf" /><rect y={18} width={90} height={18} fill={C.white} /><rect y={36} width={90} height={18} fill="#74acdf" />
            <circle cx={45} cy={27} r={6} fill={C.gold} />
          </g>
        </g>
      </svg>
      <div style={{position: 'absolute', top: 1040, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.white, letterSpacing: 4,
        opacity: Math.min(r(t, 44.2, 44.5), r(t, 45.3, 45.6, 1, 0))}}>LEGACIÓN ARGENTINA</div>
      {t > 45.3 && (
        <div style={{position: 'absolute', top: 690, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, opacity: r(t, 48.3, 48.7, 1, 0)}}>
          <div style={{width: 210, borderRadius: 20, overflow: 'hidden', background: C.white, opacity: 0.55, transform: `scale(${pop(t, 45.35, 0.4)})`}}>
            <div style={{background: '#555', color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 26, textAlign: 'center', padding: 6}}>SEP 1891</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 100, color: C.bg, textAlign: 'center', lineHeight: 1.1}}>18</div>
            <div style={{fontFamily: MONO, fontSize: 20, color: C.bg, textAlign: 'center', paddingBottom: 8}}>fin del mandato</div>
          </div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, opacity: r(t, 46.9, 47.2)}}>+1 día →</div>
          <div style={{width: 210, borderRadius: 20, overflow: 'hidden', background: C.white, transform: `scale(${cal2})`}}>
            <div style={{background: '#333', color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 26, textAlign: 'center', padding: 6}}>SEP 1891</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 100, color: C.bg, textAlign: 'center', lineHeight: 1.1}}>19</div>
            <div style={{height: 34}} />
          </div>
        </div>
      )}
      {t > 48.4 && (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', opacity: r(t, 48.5, 49.0)}}>
            <defs><radialGradient id="glow"><stop offset="0" stopColor={C.gold} stopOpacity={0.45} /><stop offset="1" stopColor={C.gold} stopOpacity={0} /></radialGradient></defs>
            <circle cx={540} cy={860} r={170 * fl} fill="url(#glow)" />
            <rect x={515} y={860} width={50} height={160} rx={8} fill="#e9e4d6" />
            <ellipse cx={540} cy={830} rx={14 * fl} ry={34 * fl} fill={C.gold} />
            <ellipse cx={540} cy={840} rx={6} ry={16} fill="#fff6d6" />
          </svg>
          <div style={{position: 'absolute', top: 1080, width: '100%', textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 50, color: C.white, opacity: r(t, 48.9, 49.4)}}>
            José Manuel Balmaceda<br /><span style={{fontFamily: MONO, fontStyle: 'normal', fontSize: 34, color: C.muted}}>1840 – 1891</span>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 6: república parlamentaria + CTA ----------
const Cta: React.FC<{t: number}> = ({t}) => {
  const bar = r(t, 51.0, 52.4, 0, 1, INOUT);
  const q = r(t, 53.2, 53.5);
  const sel = t > 54.6 ? (Math.floor((t - 54.6) * 1.4) % 2) : -1;
  const btn = pop(t, 56.4, 0.5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 270, width: '100%', textAlign: 'center', opacity: r(t, 50.45, 50.8)}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.gold, letterSpacing: 5}}>COMIENZA LA</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, lineHeight: 1.05}}>REPÚBLICA<br />PARLAMENTARIA</div>
      </div>
      <div style={{position: 'absolute', top: 540, left: 120, width: 840}}>
        <div style={{height: 40, borderRadius: 20, background: C.line, overflow: 'hidden'}}><div style={{height: '100%', width: `${bar * 100}%`, background: NAVY}} /></div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.muted, marginTop: 10}}><span>1891</span><span style={{opacity: bar}}>1925</span></div>
      </div>
      <div style={{position: 'absolute', top: 720, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white, opacity: q}}>¿Cómo lo recuerdas?</div>
      <div style={{position: 'absolute', top: 830, width: '100%', display: 'flex', justifyContent: 'center', gap: 30}}>
        {['VISIONARIO', 'AUTORITARIO'].map((l, i) => (
          <div key={l} style={{fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: '22px 34px', borderRadius: 22, border: `4px solid ${i ? ARMY : C.gold}`,
            background: sel === i ? (i ? ARMY : C.gold) : C.panel, color: sel === i ? (i ? C.white : C.bg) : C.white, transform: `scale(${pop(t, 53.35 + i * 0.6, 0.45) * (sel === i ? 1.06 : 1)})`}}>{l}</div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 990, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted, opacity: r(t, 55.4, 55.7)}}>💬 Te leo en comentarios</div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1100, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: '18px 48px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>
            SÍGUEME · HISTORIA DE CHILE
          </div>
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
      <Scene t={t} span={S.intro}><Intro t={t} /></Scene>
      <Scene t={t} span={S.conf}><Conf t={t} /></Scene>
      <Scene t={t} span={S.war}><War t={t} /></Scene>
      <Scene t={t} span={S.end}><End t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} />
    </AbsoluteFill>
  );
};

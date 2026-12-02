import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, Medallion, SERIF, Scene, pop, r, starPath} from './ui';
import mapa from './mapa.json';
import caps from './captions.json';

export const FPS = 30;
export const DURATION_S = 56.8;
const S = {hook: [0, 4.8], napo: [4.8, 14.4], cabildo: [14.4, 31.2], junta: [31.2, 40.9], fiesta: [40.9, 50.6], cta: [50.6, DURATION_S]};

// ---------- piezas ----------
const Firework: React.FC<{t: number; at: number; x: number; y: number; c: string}> = ({t, at, x, y, c}) => {
  const k = ((t - at) % 2.2) / 2.2;
  if (t < at) return null;
  return (
    <g opacity={1 - k}>
      {Array.from({length: 14}).map((_, i) => {
        const a = (i / 14) * Math.PI * 2, d = 20 + k * 150;
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d + k * k * 60} r={6 * (1 - k * 0.5)} fill={c} />;
      })}
    </g>
  );
};
const Crown: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-80 40 L-90 -40 L-45 0 L0 -60 L45 0 L90 -40 L80 40Z" fill={C.gold} stroke="#8a6418" strokeWidth={5} />
    <rect x={-82} y={34} width={164} height={24} rx={6} fill={C.gold} stroke="#8a6418" strokeWidth={5} />
    {[-50, 0, 50].map((dx) => <circle key={dx} cx={dx} cy={46} r={8} fill={dx ? C.blue : C.red} />)}
  </g>
);
const Bicorne: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120 10 Q0 -110 120 10 Q0 -20 -120 10Z" fill="#1b1f2a" stroke="#5b6479" strokeWidth={4} />
    <circle cx={0} cy={-38} r={14} fill={C.blue} stroke={C.white} strokeWidth={4} /><circle cx={0} cy={-38} r={5} fill={C.red} />
  </g>
);
const PersonP: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#c9cfdf'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}><circle cy={-62} r={14} /><path d="M-16 -44h32l6 44h-44z" /></g>
);
const Consulado: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-330} y={-200} width={660} height={200} fill="#e4d5b5" />
    <path d="M-350 -200 L350 -200 L320 -250 L-320 -250Z" fill="#a8452f" />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${-300 + i * 90} 0 V-90 A35 35 0 0 1 ${-230 + i * 90} -90 V0Z`} fill="#5b3d22" opacity={0.75} />)}
    {Array.from({length: 7}).map((_, i) => <rect key={'w' + i} x={-290 + i * 90} y={-180} width={50} height={50} fill="#5f6b8c" />)}
    <rect x={-350} y={0} width={700} height={12} fill="#8b6b43" />
  </g>
);
const OldMan: React.FC<{x: number; y: number; s?: number; baton?: boolean}> = ({x, y, s = 1, baton = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy={-250} r={50} fill="#e6d3b8" />
    <path d="M-50 -270 q50 -60 100 0" fill="#f4f1e6" />
    <path d="M-80 -190 h160 l24 190 h-208z" fill="#2c3a66" />
    <path d="M-20 -190 l20 40 20 -40" fill={C.white} />
    {baton && <g transform="translate(110 -110) rotate(10)"><rect x={-7} y={-120} width={14} height={240} rx={7} fill="#3a2614" /><circle cy={-124} r={14} fill={C.gold} /><path d="M0 -110 q24 20 6 60" stroke={C.gold} strokeWidth={4} fill="none" /></g>}
  </g>
);
const Baton: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x={-7} y={-120} width={14} height={240} rx={7} fill="#3a2614" /><circle cy={-124} r={14} fill={C.gold} /><path d="M0 -110 q24 20 6 60" stroke={C.gold} strokeWidth={4} fill="none" /></g>
);

// ---------- 1. gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const strike = r(t, 1.85, 2.25, 0, 1, Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Firework t={t} at={0.0} x={230} y={460} c={C.red} />
        <Firework t={t} at={0.5} x={850} y={420} c={C.white} />
        <Firework t={t} at={1.1} x={760} y={1180} c={C.blue} />
        <Firework t={t} at={1.6} x={260} y={1150} c={C.gold} />
      </svg>
      <div style={{position: 'absolute', left: 390, top: 380, width: 300, borderRadius: 28, overflow: 'hidden', background: C.white, boxShadow: '0 20px 60px rgba(0,0,0,.5)',
        transform: `scale(${1.08 - 0.08 * r(t, 0, 0.5)})`}}>
        <div style={{background: C.red, color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 40, textAlign: 'center', padding: 8}}>SEPTIEMBRE</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 190, color: C.bg, textAlign: 'center', lineHeight: 1.05}}>18</div>
      </div>
      <div style={{position: 'absolute', top: 820, width: '100%', textAlign: 'center'}}>
        <span style={{position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.white, letterSpacing: -2}}>
          INDEPENDENCIA
          <span style={{position: 'absolute', left: -10, top: '52%', height: 14, width: `${strike * 105}%`, background: C.red, borderRadius: 7, transform: 'rotate(-4deg)'}} />
        </span>
      </div>
      {t > 2.2 && (
        <div style={{position: 'absolute', top: 980, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${interpolate(t, [2.2, 2.4], [1.6, 1], {extrapolateRight: 'clamp'})}) rotate(-4deg)`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 60, padding: '12px 30px', borderRadius: 14}}>✗ NO ES LO QUE CELEBRAMOS</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2. Napoleón y las juntas ----------
const Napo: React.FC<{t: number}> = ({t}) => {
  const phB = t >= 10.0;
  const march = r(t, 5.6, 7.4, 0, 1, INOUT);
  const cage = r(t, 8.2, 8.6, 0, 1, Easing.in(Easing.quad));
  const P = mapa.places as Record<string, [number, number]>;
  if (!phB) {
    return (
      <AbsoluteFill style={{opacity: r(t, 9.7, 10.0, 1, 0)}}>
        <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 140, color: C.gold, lineHeight: 1}}>1808</div>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <text x={850} y={500} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={38} fill={C.white} opacity={r(t, 5.2, 5.5)}>FRANCIA</text>
          <text x={230} y={500} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={38} fill={C.white} opacity={r(t, 5.2, 5.5)}>ESPAÑA</text>
          <path d={`M780 560 L${780 - march * 480} 560`} stroke={C.red} strokeWidth={10} strokeDasharray="20 14" />
          <Bicorne x={780 - march * 480} y={600 + Math.abs(Math.sin(t * 8)) * -10 * (march < 1 ? 1 : 0)} s={1.4} />
          <text x={780 - march * 480} y={680} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.white} opacity={r(t, 5.8, 6.1)}>NAPOLEÓN</text>
          <g opacity={r(t, 7.5, 7.8)}><Crown x={540} y={930} s={1.3} /></g>
          {cage > 0 && (
            <g transform={`translate(540 ${930 - (1 - cage) * 400})`}>
              <path d="M-150 -150 Q0 -230 150 -150" fill="none" stroke="#8b93a8" strokeWidth={10} />
              {Array.from({length: 7}).map((_, i) => <rect key={i} x={-150 + i * 50 - 5} y={-170} width={10} height={290} rx={5} fill="#8b93a8" />)}
              <rect x={-160} y={110} width={320} height={16} rx={8} fill="#8b93a8" />
            </g>
          )}
        </svg>
        <Chip t={t} at={8.6} y={1170} bg={C.panel} size={40}>FERNANDO VII · PRISIONERO</Chip>
      </AbsoluteFill>
    );
  }
  const pins: [string, string, number, 'l' | 'r'][] = [['caracas', 'CARACAS · ABR', 11.3, 'r'], ['buenosaires', 'BUENOS AIRES · MAY', 11.85, 'r'], ['bogota', 'BOGOTÁ · JUL', 12.35, 'l'], ['santiago', 'SANTIAGO · SEP', 12.95, 'l']];
  return (
    <AbsoluteFill style={{opacity: r(t, 10.0, 10.3)}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {(mapa.countries as {n: string; d: string}[]).map((c) => <path key={c.n} d={c.d} fill={c.n === 'Chile' ? '#2a4a92' : '#1a2a55'} stroke={c.n === 'Chile' ? C.gold : '#2a3b6e'} strokeWidth={c.n === 'Chile' ? 2.5 : 1.5} />)}
        {pins.map(([k, l, at, side]) => {
          const [x, y] = P[k], p = pop(t, at, 0.4);
          if (p <= 0) return null;
          const ring = ((t - at) * 0.8) % 1;
          return (
            <g key={k}>
              <circle cx={x} cy={y} r={14 + ring * 40} fill="none" stroke={k === 'santiago' ? C.red : C.gold} strokeWidth={3} opacity={1 - ring} />
              <circle cx={x} cy={y} r={13 * p} fill={k === 'santiago' ? C.red : C.gold} stroke={C.bg} strokeWidth={3} />
              <text x={x + (side === 'r' ? 24 : -24)} y={y + 10} textAnchor={side === 'r' ? 'start' : 'end'} fontFamily={MONO} fontWeight={800} fontSize={k === 'santiago' ? 34 : 28} fill={C.white}
                style={{paintOrder: 'stroke'}} stroke={C.bg} strokeWidth={7} opacity={p}>{l}</text>
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.white, lineHeight: 1}}>1810: <span style={{color: C.gold}}>JUNTAS DE GOBIERNO</span></div>
    </AbsoluteFill>
  );
};

// ---------- 3. el cabildo abierto ----------
const Cabildo: React.FC<{t: number}> = ({t}) => {
  const phB = t >= 22.2;
  const n = Math.round(r(t, 18.1, 19.6, 0, 350, Easing.out(Easing.cubic)));
  const give = r(t, 28.3, 29.4, 0, 1, INOUT);
  if (!phB) {
    return (
      <AbsoluteFill style={{opacity: r(t, 21.9, 22.2, 1, 0)}}>
        <div style={{position: 'absolute', left: 120, top: 220, width: 230, borderRadius: 20, overflow: 'hidden', background: C.white, transform: `scale(${pop(t, 15.5, 0.45)})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 26, textAlign: 'center', padding: 4}}>SEP 1810</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.bg, textAlign: 'center', lineHeight: 1.05}}>18</div>
        </div>
        <div style={{position: 'absolute', left: 390, top: 250, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white, lineHeight: 1.05, opacity: r(t, 14.5, 14.8)}}>SANTIAGO<br /><span style={{fontSize: 40, color: C.gold}}>Real Tribunal del Consulado</span></div>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <g opacity={r(t, 14.6, 15.0)}><Consulado x={540} y={760} s={1.35} /></g>
          {Array.from({length: 70}).map((_, i) => {
            const row = Math.floor(i / 14), col = i % 14;
            const p = r(t, 18.1 + (row * 14 + col) * 0.018, 18.3 + (row * 14 + col) * 0.018);
            return <g key={i} opacity={p}><PersonP x={60 + col * 74 + (row % 2) * 30} y={890 + row * 64 + (1 - p) * 20} s={0.9} c={['#9aa3b8', '#b8bfd0', '#d5d9e4', '#e9ecf3', '#f5f3ee'][row]} /></g>;
          })}
        </svg>
        {t > 18.1 && (
          <div style={{position: 'absolute', right: 70, top: 830, background: C.white, borderRadius: 18, padding: '8px 22px', textAlign: 'center', transform: `scale(${pop(t, 18.15, 0.4)})`}}>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.red, lineHeight: 1}}>~{n}</div>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 22, color: C.bg}}>VECINOS</div>
          </div>
        )}
        <Chip t={t} at={20.55} y={1260} bg={C.gold} fg={C.bg} size={42}>CABILDO ABIERTO</Chip>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{opacity: r(t, 22.2, 22.5)}}>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: r(t, 22.3, 22.6)}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 5}}>EL GOBERNADOR</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 66, color: C.white, lineHeight: 1.05}}>Mateo de Toro y Zambrano</div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g opacity={r(t, 22.4, 22.8)}><OldMan x={330} y={1180} s={1.35} baton={give === 0} /></g>
        <rect x={600} y={1050} width={380} height={30} rx={8} fill="#6b4a2a" opacity={r(t, 26.0, 26.4)} />
        <rect x={630} y={1080} width={20} height={110} fill="#5b3d22" opacity={r(t, 26.0, 26.4)} /><rect x={930} y={1080} width={20} height={110} fill="#5b3d22" opacity={r(t, 26.0, 26.4)} />
        {give > 0 && <Baton x={interpolate(give, [0, 1], [330 + 110 * 1.35 * 1.0, 790])} y={interpolate(give, [0, 1], [1180 - 110 * 1.35, 1030]) - Math.sin(give * Math.PI) * 120} rot={interpolate(give, [0, 1], [10, 90])} s={1.1} />}
      </svg>
      <Chip t={t} at={25.25} x={330} y={640} bg={C.panel} size={40}>👴 +80 AÑOS</Chip>
      {t > 27.7 && (
        <div style={{position: 'absolute', left: 520, right: 60, top: 520, background: '#f4ecd6', borderRadius: 18, padding: '24px 28px', transform: `rotate(2deg) scale(${pop(t, 27.75, 0.45)})`, boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 44, color: C.bg, lineHeight: 1.15}}>
            «Aquí está el bastón,<br /><span style={{opacity: r(t, 29.0, 29.3)}}>disponed de él<br />y del mando»</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4. la Primera Junta ----------
const MEMB = ['JMA', 'FMP', 'JMR', 'IC', 'FJR', 'JER'];
const Junta: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 66, color: C.white, lineHeight: 1.02, opacity: r(t, 31.25, 31.6),
      transform: `scale(${0.85 + 0.15 * pop(t, 31.3, 0.45)})`}}>PRIMERA JUNTA<br /><span style={{color: C.gold}}>NACIONAL DE GOBIERNO</span></div>
    <Medallion x={540} y={480} R={80} initials="MTZ" s={pop(t, 32.0, 0.45)} />
    <div style={{position: 'absolute', top: 572, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.gold, opacity: r(t, 32.1, 32.4)}}>PRESIDENTE · TORO Y ZAMBRANO</div>
    {MEMB.map((m, i) => <Medallion key={m} x={165 + i * 150} y={680} R={56} initials={m} sash={false} s={pop(t, 32.4 + i * 0.08, 0.4)} />)}
    {t > 34.6 && (
      <div style={{position: 'absolute', left: 90, right: 90, top: 780, display: 'flex', alignItems: 'center', gap: 18, background: C.panel, borderRadius: 22, padding: '14px 22px', border: `3px solid ${C.line}`,
        transform: `scale(${pop(t, 34.65, 0.4)})`}}>
        <svg width={110} height={90} viewBox="-100 -80 200 160"><Crown x={0} y={0} s={0.9} /></svg>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, color: C.white}}>Juró lealtad a <b style={{color: C.gold}}>Fernando VII</b></div>
      </div>
    )}
    <div style={{position: 'absolute', top: 950, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.gold, letterSpacing: 4, opacity: r(t, 36.0, 36.3)}}>…PERO ABRIÓ EL CAMINO ↓</div>
    <div style={{position: 'absolute', top: 1010, left: 90, right: 90, display: 'flex', gap: 20}}>
      {[['🏛️', '1811', 'PRIMER CONGRESO NACIONAL', 37.15], ['⛵', '1811', 'LIBERTAD DE COMERCIO', 39.0]].map(([ic, y, l, at]) => (
        <div key={l as string} style={{flex: 1, background: C.white, borderRadius: 22, padding: '14px 12px', textAlign: 'center', transform: `scale(${pop(t, at as number, 0.45)})`}}>
          <div style={{fontSize: 56}}>{ic}</div>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.red}}>{y}</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.bg, lineHeight: 1.05}}>{l}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// ---------- 5. 1818 y las Fiestas Patrias ----------
const Kite: React.FC<{t: number; x: number; y: number; c1: string; c2: string; ph: number}> = ({t, x, y, c1, c2, ph}) => {
  const dx = Math.sin(t * 1.3 + ph) * 30, dy = Math.cos(t * 1.1 + ph) * 20;
  return (
    <g>
      <path d={`M${x + dx} ${y + dy + 70} Q ${x + dx + 40} ${y + 300} ${x - 60} ${y + 600}`} stroke="#e6e9f2" strokeWidth={2} fill="none" opacity={0.6} />
      <g transform={`translate(${x + dx} ${y + dy}) rotate(${Math.sin(t * 2 + ph) * 10})`}>
        <path d="M0 -70 L55 0 L0 70 L-55 0Z" fill={c1} /><path d="M0 -70 L55 0 L0 0Z" fill={c2} /><path d="M0 0 L-55 0 L0 70Z" fill={c2} />
        <path d={`M0 70 q10 20 -6 40 q-12 20 6 40`} stroke={c2} strokeWidth={4} fill="none" />
      </g>
    </g>
  );
};
const Empanada: React.FC<{t: number}> = ({t}) => (
  <g>
    {[0, 1, 2].map((i) => { const c = (t * 0.6 + i / 3) % 1; return <path key={i} d={`M${-30 + i * 30} ${-40 - c * 60} q10 -15 0 -30`} stroke="#e6e9f2" strokeWidth={4} fill="none" opacity={(1 - c) * 0.6} />; })}
    <path d="M-90 30 Q0 -80 90 30Z" fill="#d9963f" stroke="#a8692a" strokeWidth={5} />
    {Array.from({length: 9}).map((_, i) => <circle key={i} cx={-80 + i * 20} cy={30} r={7} fill="#c07e30" />)}
  </g>
);
const Fiesta: React.FC<{t: number}> = ({t}) => {
  const phB = t >= 46.3;
  if (!phB) {
    const g = r(t, 41.2, 42.3, 0, 1, INOUT);
    return (
      <AbsoluteFill style={{opacity: r(t, 46.0, 46.3, 1, 0)}}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <line x1={150} x2={930} y1={760} y2={760} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
          <line x1={150} x2={150 + 780 * g} y1={760} y2={760} stroke={C.gold} strokeWidth={10} strokeLinecap="round" />
          <circle cx={150} cy={760} r={22} fill={C.gold} /><text x={150} y={710} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={C.white}>1810</text>
          <text x={150} y={830} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={24} fill={C.muted}>PRIMERA JUNTA</text>
          <g opacity={g > 0.95 ? 1 : 0}><circle cx={930} cy={760} r={26} fill={C.red} /><text x={930} y={710} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={C.white}>1818</text></g>
          <text x={540} y={740} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={30} fill={C.gold} opacity={r(t, 41.6, 41.9)}>8 AÑOS DESPUÉS</text>
        </svg>
        <Chip t={t} at={42.35} x={760} y={930} bg={C.red} size={40}>INDEPENDENCIA · 12 FEB 1818</Chip>
        <Chip t={t} at={44.7} y={1100} bg={C.gold} fg={C.bg} size={44}>EL 18: EL INICIO DE TODO</Chip>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{opacity: r(t, 46.3, 46.6)}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Kite t={t} x={200} y={470} c1={C.red} c2={C.white} ph={0} />
        <Kite t={t} x={880} y={430} c1={C.blue} c2={C.white} ph={2} />
        {/* banderines */}
        {[0, 1].map((row) => (
          <g key={row}>
            <path d={`M-20 ${330 + row * 70} Q540 ${420 + row * 70 + Math.sin(t * 2) * 10} 1100 ${330 + row * 70}`} stroke="#e6e9f2" strokeWidth={3} fill="none" />
            {Array.from({length: 16}).map((_, i) => {
              const u = (i + 0.5) / 16, x = -20 + u * 1120, y = 330 + row * 70 + 4 * u * (1 - u) * (90 + Math.sin(t * 2) * 10);
              return <path key={i} d={`M${x - 22} ${y} L${x + 22} ${y} L${x} ${y + 44 + Math.sin(t * 5 + i) * 4}Z`} fill={[C.red, C.white, C.blue][(i + row) % 3]} />;
            })}
          </g>
        ))}
        {/* fonda */}
        <g transform="translate(540 1100)" opacity={r(t, 47.9, 48.2)}>
          <path d="M-280 -180 L0 -270 L280 -180Z" fill="#a8452f" />
          {[-250, 250].map((x) => <rect key={x} x={x - 10} y={-180} width={20} height={190} fill="#6b4a2a" />)}
          <path d="M-280 -180 Q-140 -140 0 -180 Q140 -140 280 -180" stroke={C.white} strokeWidth={8} fill="none" />
          <text y={-205} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={40} fill={C.white}>FONDA</text>
        </g>
        {/* cueca: pañuelos */}
        {t > 48.5 && [-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${540 + sd * 120} 1080) scale(${sd} 1)`}>
            <PersonP x={0} y={0} s={2} c="#e6e9f2" />
            <path d={`M20 -110 q30 ${-20 + Math.sin(t * 9) * 25} 60 ${-10 + Math.sin(t * 9 + 1) * 20} q-20 20 -60 10Z`} fill={C.white} stroke="#c9cfdf" strokeWidth={2} />
          </g>
        ))}
        {t > 48.9 && <g transform={`translate(${880} 1180) scale(${pop(t, 48.95, 0.4)})`}><Empanada t={t} /></g>}
      </svg>
      <div style={{position: 'absolute', top: 560, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 104, color: C.white, letterSpacing: -2, lineHeight: 1,
        transform: `scale(${0.85 + 0.15 * pop(t, 46.5, 0.45)})`, textShadow: '0 8px 30px rgba(0,0,0,.6)'}}>FIESTAS<br /><span style={{color: C.gold}}>PATRIAS</span></div>
      <div style={{position: 'absolute', top: 1250, width: '100%', display: 'flex', justifyContent: 'center', gap: 16}}>
        {[['🎪 FONDAS', 48.0], ['💃 CUECA', 48.6], ['🥟 EMPANADAS', 49.0]].map(([l, at]) => (
          <div key={l as string} style={{background: C.panel, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 34, padding: '8px 18px', borderRadius: 14, border: `3px solid ${C.gold}`,
            transform: `scale(${pop(t, at as number, 0.35)})`}}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6. CTA ----------
const Cta: React.FC<{t: number}> = ({t}) => {
  const opts: [string, string][] = [['🎪', 'En la fonda'], ['🍖', 'Con asado'], ['💃', 'Bailando cueca'], ['🪁', 'Con volantín']];
  const sel = t > 51.8 ? Math.floor((t - 51.8) * 1.6) % 4 : -1;
  const btn = pop(t, 53.8, 0.5);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Firework t={t} at={50.7} x={200} y={300} c={C.red} /><Firework t={t} at={51.3} x={880} y={330} c={C.white} />
      </svg>
      <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 88, color: C.white, lineHeight: 1.03, opacity: r(t, 50.65, 51.0)}}>
        ¿Cómo celebras<br /><span style={{color: C.gold}}>tú el 18?</span>
      </div>
      <div style={{position: 'absolute', top: 500, left: 110, right: 110, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22}}>
        {opts.map(([ic, l], i) => (
          <div key={l} style={{height: 200, borderRadius: 26, background: sel === i ? C.gold : C.panel, border: `3px solid ${sel === i ? C.gold : C.line}`, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(t, 50.9 + i * 0.12, 0.4)})`}}>
            <div style={{fontSize: 76}}>{ic}</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 36, color: sel === i ? C.bg : C.white}}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 970, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted, opacity: r(t, 53.0, 53.3)}}>💬 Te leo en comentarios</div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1080, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 52, padding: '18px 50px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>SÍGUEME · HISTORIA DE CHILE</div>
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
      <Scene t={t} span={S.napo}><Napo t={t} /></Scene>
      <Scene t={t} span={S.cabildo}><Cabildo t={t} /></Scene>
      <Scene t={t} span={S.junta}><Junta t={t} /></Scene>
      <Scene t={t} span={S.fiesta}><Fiesta t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} data={caps} />
    </AbsoluteFill>
  );
};

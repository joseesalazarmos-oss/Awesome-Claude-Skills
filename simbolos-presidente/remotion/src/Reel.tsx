import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, Medallion, SERIF, Scene, pop, r, starPath} from './ui';
import caps from './captions.json';

export const FPS = 30;
export const DURATION_S = 54.7;
const S = {hook: [0, 6.0], piocha: [6.0, 21.7], banda: [21.7, 30.9], traspaso: [30.9, 39.6], estandarte: [39.6, 46.2], cta: [46.2, DURATION_S]};
const GOLD2 = '#ffe39a';

// ---------- piezas ----------
// Piocha (ilustración estilizada): estrella de cinco puntas dorada con esmalte blanco
const Piocha: React.FC<{t: number; x: number; y: number; s?: number; o?: number; spin?: boolean; dashed?: boolean}> = ({t, x, y, s = 1, o = 1, spin = true, dashed}) => {
  const sx = spin ? 0.82 + 0.18 * Math.cos(t * 1.3) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`} opacity={o}>
      <defs>
        <radialGradient id="pg" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor={GOLD2} /><stop offset="1" stopColor="#b8862a" /></radialGradient>
        <filter id="pglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
        <clipPath id="pclip"><path d={starPath(120)} /></clipPath>
      </defs>
      {!dashed && <path d={starPath(130)} fill={C.gold} opacity={0.45} filter="url(#pglow)" />}
      {dashed ? <path d={starPath(120)} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 12" /> : (
        <g>
          <path d={starPath(120)} fill="url(#pg)" stroke="#8a6418" strokeWidth={4} />
          <path d={starPath(92)} fill="#f7f4ec" />
          <path d={starPath(70)} fill="none" stroke={C.gold} strokeWidth={3} />
          <circle r={30} fill={C.blue} stroke={C.gold} strokeWidth={5} />
          <path d={starPath(18)} fill={C.white} />
          {/* brillo que recorre la pieza */}
          <g clipPath="url(#pclip)"><g transform="rotate(20)"><rect x={-260 + ((t * 120) % 520)} y={-200} width={36} height={400} fill="#fff" opacity={0.3} /></g></g>
        </g>
      )}
    </g>
  );
};
// banda presidencial (cinta tricolor ondulante)
const Sash: React.FC<{t: number; x: number; y: number; w: number; k?: number; rot?: number; escudo?: number; s?: number}> = ({t, x, y, w, k = 1, rot = 0, escudo = 0, s = 1}) => {
  const L = w * k, H = 46;
  const wave = (yy: number) => Array.from({length: 25}).map((_, i) => { const xx = -w / 2 + (L * i) / 24; return `${i ? 'L' : 'M'}${xx} ${yy + Math.sin(t * 2.4 + i * 0.5) * 8}`; }).join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {[[C.blue, -H], [C.white, 0], [C.red, H]].map(([c, dy]: any) => <path key={c} d={wave(dy)} stroke={c} strokeWidth={H + 1} fill="none" strokeLinecap="butt" />)}
      {escudo > 0 && <g transform={`translate(${-w / 2 + L * 0.5} ${Math.sin(t * 2.4 + 6) * 8}) scale(${0.55 * escudo})`}><Escudo t={t} p={1} /></g>}
    </g>
  );
};
// escudo nacional (silueta simplificada): campo azul/rojo con estrella y penacho tricolor
const Escudo: React.FC<{t: number; p: number}> = ({p}) => (
  <g>
    <path d="M-90 -110 H90 V10 Q90 110 0 140 Q-90 110 -90 10Z" fill={C.red} stroke={C.gold} strokeWidth={8} />
    <path d="M-90 -110 H90 V-10 H-90Z" fill={C.blue} />
    <path d={starPath(46)} transform="translate(0 -8)" fill={C.white} opacity={p} />
    {[[-30, C.blue], [0, C.white], [30, C.red]].map(([dx, c]: any) => <ellipse key={dx} cx={dx} cy={-150} rx={16} ry={38} fill={c} stroke={C.gold} strokeWidth={3} />)}
  </g>
);
const Figure: React.FC<{x: number; y: number; s?: number; c?: string; label?: string; sash?: number}> = ({x, y, s = 1, c = '#c9cfdf', label, sash = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy={-200} r={44} fill={c} />
    <path d="M-70 -145 h140 l20 150 h-180z" fill={c} />
    {sash > 0 && <g opacity={sash}><path d="M-58 -140 L70 0" stroke={C.blue} strokeWidth={14} /><path d="M-50 -148 L78 -8" stroke={C.white} strokeWidth={10} /><path d="M-66 -132 L62 8" stroke={C.red} strokeWidth={10} />
      <path d={starPath(20)} transform="translate(62 -4)" fill={C.gold} /></g>}
    {label && <text y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.white}>{label}</text>}
  </g>
);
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
  </g>
);
// bandera chilena ondeando (opcional: escudo al centro = estandarte presidencial)
const Flag: React.FC<{t: number; w: number; h: number; escudo?: boolean}> = ({t, w, h, escudo}) => {
  const n = 24, cols = Array.from({length: n});
  const dy = (i: number) => Math.sin(t * 4 - i * 0.45) * (i / n) * 18;
  const strip = (y0: number, y1: number, x0: number, x1: number, fill: string) => {
    const i0 = Math.round((x0 / w) * n), i1 = Math.round((x1 / w) * n);
    const top = cols.slice(i0, i1 + 1).map((_, k) => { const i = i0 + k; return `${k ? 'L' : 'M'}${(i / n) * w} ${y0 + dy(i)}`; }).join(' ');
    const bot = cols.slice(i0, i1 + 1).map((_, k) => { const i = i1 - k; return `L${(i / n) * w} ${y1 + dy(i)}`; }).join(' ');
    return <path d={`${top} ${bot} Z`} fill={fill} />;
  };
  const sq = w / 3;
  return (
    <g>
      {strip(0, h / 2, 0, w, C.white)}
      {strip(h / 2, h, 0, w, C.red)}
      {strip(0, h / 2, 0, sq, C.blue)}
      <path d={starPath(h / 9)} transform={`translate(${sq / 2} ${h / 4 + dy(4)})`} fill={C.white} />
      {escudo && <g transform={`translate(${w / 2} ${h / 2 + dy(12)}) scale(${h / 520})`}><Escudo t={t} p={1} /></g>}
    </g>
  );
};

// ---------- 1. gancho ----------
const PARTS = Array.from({length: 90}).map((_, i) => ({a: random('pa' + i) * Math.PI * 2, d: 40 + random('pd' + i) * 120, v: 120 + random('pv' + i) * 380, sz: 3 + random('ps' + i) * 7}));
const Hook: React.FC<{t: number}> = ({t}) => {
  const dis = r(t, 3.85, 5.0, 0, 1, Easing.out(Easing.quad));
  const spot = 0.6 + 0.4 * Math.sin(t * 2);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(40% 25% at 50% 45%, rgba(240,195,90,${0.18 * spot}), transparent 70%)`}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {dis < 1 && <Piocha t={t} x={540} y={860} s={1.9 * (1 + t * 0.02)} o={1 - dis} />}
        {dis > 0 && PARTS.map((p, i) => {
          const d = p.d + p.v * dis;
          return <circle key={i} cx={540 + Math.cos(p.a) * d} cy={860 + Math.sin(p.a) * d - dis * 60} r={p.sz * (1 - dis * 0.6)} fill={i % 3 ? C.gold : '#fff'} opacity={1 - dis} />;
        })}
        {t > 4.4 && <g opacity={r(t, 4.4, 5.0)}><Piocha t={t} x={540} y={860} s={1.9} dashed spin={false} /><text x={540} y={905} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={140} fill={C.muted}>?</text></g>}
      </svg>
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 80, color: C.white, lineHeight: 1.05, letterSpacing: -2, padding: '0 60px',
        transform: `scale(${1.06 - 0.06 * r(t, 0, 0.5)})`}}>
        EL SÍMBOLO MÁS<br />IMPORTANTE <span style={{color: C.gold}}>DEL PODER</span>
      </div>
      {t > 4.3 && (
        <div style={{position: 'absolute', top: 1210, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${interpolate(t, [4.3, 4.5], [1.4, 1], {extrapolateRight: 'clamp'})}) rotate(-3deg)`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 60, padding: '12px 34px', borderRadius: 14}}>LA ORIGINAL DESAPARECIÓ</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2. la piocha ----------
const PiochaS: React.FC<{t: number}> = ({t}) => {
  const ph = t < 13.2 ? 'a' : t < 18.7 ? 'b' : 'c';
  const hang = r(t, 10.8, 11.9, 0, 1, INOUT);
  const pts = Math.min(5, Math.floor(r(t, 8.15, 8.75, 0, 5.99, Easing.linear)));
  return (
    <AbsoluteFill>
      {ph === 'a' && (
        <AbsoluteFill style={{opacity: r(t, 12.9, 13.2, 1, 0)}}>
          <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', opacity: r(t, 6.05, 6.4)}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.muted, letterSpacing: 6}}>LA</div>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 104, color: C.gold, lineHeight: 1}}>Piocha de O'Higgins</div>
          </div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {/* figura con la banda: la piocha baja hasta la cadera */}
            <g opacity={r(t, 10.6, 11.0)}><Figure x={540} y={1260} s={2.1} c="#2f3f6e" sash={r(t, 10.7, 11.2)} /></g>
            <Piocha t={t} x={interpolate(hang, [0, 1], [540, 540 + 62 * 2.1])} y={interpolate(hang, [0, 1], [760, 1260 - 4 * 2.1])} s={interpolate(hang, [0, 1], [1.5, 0.36]) * pop(t, 6.1, 0.5)} spin={hang < 1} />
            {t > 8.1 && t < 10.7 && Array.from({length: 5}).map((_, i) => {
              const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
              return i < pts ? <circle key={i} cx={540 + Math.cos(a) * 200} cy={760 + Math.sin(a) * 200} r={34} fill={C.red} stroke={C.white} strokeWidth={4} /> : null;
            })}
            {t > 8.1 && t < 10.7 && Array.from({length: 5}).map((_, i) => {
              const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
              return i < pts ? <text key={'n' + i} x={540 + Math.cos(a) * 200} y={772 + Math.sin(a) * 200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.white}>{i + 1}</text> : null;
            })}
          </svg>
          {t < 10.7 && <Chip t={t} at={8.2} y={1080} bg={C.panel} size={40}>★ ESTRELLA DE 5 PUNTAS</Chip>}
          {t < 10.7 && <Chip t={t} at={9.3} y={1180} bg={C.blue} size={38}>LA USÓ BERNARDO O'HIGGINS</Chip>}
          <Chip t={t} at={11.4} y={480} bg={C.gold} fg={C.bg} size={36}>CUELGA DE LA BANDA PRESIDENCIAL</Chip>
        </AbsoluteFill>
      )}
      {ph === 'b' && (
        <AbsoluteFill style={{opacity: Math.min(r(t, 13.2, 13.5), r(t, 18.4, 18.7, 1, 0)), filter: 'saturate(.25)'}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <g transform="translate(540 1080)"><Moneda x={0} y={0} s={1.15} /></g>
            {t > 14.6 && Array.from({length: 14}).map((_, i) => {
              const c = ((t - 14.6) * 0.35 + i / 14) % 1;
              return <circle key={i} cx={420 + random('sx' + i) * 240 + c * 60} cy={760 - c * 380} r={30 + c * 90} fill="#5a5f6b" opacity={(1 - c) * 0.55 * r(t, 14.6, 15.2)} />;
            })}
            {t > 16.6 && <g opacity={r(t, 16.6, 17.2)}><Piocha t={t} x={540} y={520} s={0.75} dashed spin={false} /><text x={540} y={548} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={C.muted}>?</text></g>}
          </svg>
          <div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
            <div style={{transform: `scale(${pop(t, 15.9, 0.4)})`, background: C.white, borderRadius: 16, padding: '8px 24px', fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.bg}}>11 · SEP · 1973</div>
          </div>
          <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 72, color: C.white, opacity: r(t, 13.3, 13.6)}}>LA ORIGINAL SE PERDIÓ</div>
        </AbsoluteFill>
      )}
      {ph === 'c' && (
        <AbsoluteFill style={{opacity: r(t, 18.7, 19.0)}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}><Piocha t={t} x={540} y={820} s={1.7 * pop(t, 18.8, 0.55)} /></svg>
          <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 72, color: C.white, opacity: r(t, 18.75, 19.1)}}>DESDE ENTONCES…</div>
          {t > 20.3 && (
            <div style={{position: 'absolute', top: 1090, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${interpolate(t, [20.35, 20.55], [1.6, 1], {extrapolateRight: 'clamp'})}) rotate(-6deg)`}}>
              <div style={{border: `7px solid ${C.gold}`, color: C.gold, fontFamily: FONT, fontWeight: 900, fontSize: 76, padding: '4px 30px', borderRadius: 14}}>RÉPLICA</div>
            </div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3. la banda ----------
const Banda: React.FC<{t: number}> = ({t}) => {
  const unroll = r(t, 21.8, 22.9, 0, 1, Easing.out(Easing.cubic));
  const stitch = r(t, 24.5, 26.0, 0, 1, Easing.linear);
  const newOne = t >= 27.1;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.white, opacity: r(t, 21.75, 22.1)}}>LA BANDA PRESIDENCIAL</div>
      {!newOne && (
        <AbsoluteFill style={{opacity: r(t, 26.8, 27.1, 1, 0)}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <Sash t={t} x={540} y={720} w={980} k={unroll} />
            <text x={540} y={830} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={32} fill={C.white} opacity={r(t, 23.3, 23.6)}>LOS COLORES DE LA BANDERA</text>
            {/* escudo bordado: aparece con una línea de puntadas */}
            <g transform="translate(540 1010)" opacity={r(t, 24.4, 24.6)}>
              <circle r={210} fill={C.panel} stroke={C.line} strokeWidth={4} />
              <clipPath id="stclip"><rect x={-130} y={-210} width={260} height={400 * stitch} /></clipPath>
              <g clipPath="url(#stclip)" transform="scale(.85)"><Escudo t={t} p={1} /></g>
              {stitch > 0 && stitch < 1 && <g transform={`translate(${Math.sin(t * 30) * 70} ${-210 + 400 * stitch})`}><rect x={-3} y={-60} width={6} height={60} fill="#e6e9f2" /><circle cy={-60} r={5} fill="none" stroke="#e6e9f2" strokeWidth={2} /></g>}
            </g>
          </svg>
          <Chip t={t} at={24.5} y={1270} bg={C.gold} fg={C.bg} size={38}>ESCUDO NACIONAL BORDADO</Chip>
        </AbsoluteFill>
      )}
      {newOne && (
        <AbsoluteFill style={{opacity: r(t, 27.1, 27.4)}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {Array.from({length: 5}).map((_, i) => {
              const p = r(t, 27.3 + i * 0.25, 27.8 + i * 0.25, 0, 1, Easing.out(Easing.back(1.4)));
              return <g key={i} transform={`translate(${-60 + p * 0} ${560 + i * 120})`} opacity={p}><Sash t={t + i} x={540} y={0} w={760} s={0.62} rot={-4 + i * 2} escudo={1} /></g>;
            })}
          </svg>
          <div style={{position: 'absolute', top: 1170, width: '100%', textAlign: 'center', transform: `scale(${pop(t, 27.6, 0.45)})`}}>
            <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.bg, background: C.white, padding: '12px 28px', borderRadius: 16, whiteSpace: 'nowrap'}}>✂️ UNA NUEVA PARA CADA PRESIDENTE</span>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4. el traspaso del 11 de marzo ----------
const Traspaso: React.FC<{t: number}> = ({t}) => {
  const A = [230, 1180], B = [540, 1140], N = [850, 1180];
  const k1 = r(t, 34.3, 35.3, 0, 1, INOUT), k2 = r(t, 37.3, 38.3, 0, 1, INOUT);
  const pos = k2 > 0 ? [B[0] + (N[0] - B[0]) * k2, 700 + (1 - Math.sin(k2 * Math.PI)) * 0 - Math.sin(k2 * Math.PI) * 90] : [A[0] + (B[0] - A[0]) * k1, 700 - Math.sin(k1 * Math.PI) * 90];
  const onA = t < 34.3 ? 1 : 0, onN = k2 >= 1 ? 1 : 0;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 210, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, opacity: r(t, 30.95, 31.3)}}>
        <div style={{width: 170, borderRadius: 18, overflow: 'hidden', background: C.white, transform: `scale(${pop(t, 31.1, 0.4)})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 26, textAlign: 'center', padding: 4}}>MARZO</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 90, color: C.bg, textAlign: 'center', lineHeight: 1.1}}>11</div>
        </div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.white, lineHeight: 1.05, opacity: r(t, 32.3, 32.6)}}>CONGRESO<br /><span style={{color: C.gold, fontSize: 40}}>📍 VALPARAÍSO</span></div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={60} y={1185} width={960} height={14} rx={7} fill={C.line} />
        <g opacity={r(t, 33.2, 33.6)}><Figure x={A[0]} y={A[1]} s={1.05} c="#8b93a8" label="SALIENTE" sash={onA} /></g>
        <g opacity={r(t, 35.6, 36.0)}><Figure x={B[0]} y={B[1]} s={1.15} c="#c9cfdf" label="PDTE. SENADO" /></g>
        <g opacity={r(t, 37.8, 38.2)}><Figure x={N[0]} y={N[1]} s={1.05} c="#e6e9f2" label="NUEVO" sash={onN} /></g>
        {t >= 34.3 && k2 < 1 && (
          <g transform={`translate(${pos[0]} ${pos[1]})`}>
            <g transform="rotate(-20)"><Sash t={t} x={0} y={0} w={240} s={0.5} /></g>
            <Piocha t={t} x={50} y={30} s={0.22} spin={false} />
          </g>
        )}
      </svg>
      {onN > 0 && <Chip t={t} at={38.3} x={850} y={760} bg={C.gold} fg={C.bg} size={36}>✨ NUEVO MANDATARIO</Chip>}
    </AbsoluteFill>
  );
};

// ---------- 5. el estandarte ----------
const Estandarte: React.FC<{t: number}> = ({t}) => {
  const up = r(t, 41.8, 43.1, 0, 1, Easing.inOut(Easing.quad));
  const fy = interpolate(up, [0, 1], [900, 420]);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform="translate(540 1230)" opacity={r(t, 39.65, 40.0)}><Moneda x={0} y={0} s={1.1} /></g>
        <rect x={536} y={400} width={8} height={500} fill="#ccc" opacity={r(t, 40.3, 40.6)} />
        <circle cx={540} cy={398} r={10} fill={C.gold} opacity={r(t, 40.3, 40.6)} />
        <g transform={`translate(544 ${fy})`} opacity={r(t, 41.7, 41.9)}><Flag t={t} w={330} h={220} escudo /></g>
      </svg>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', opacity: r(t, 39.7, 40.0)}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.muted, letterSpacing: 5}}>PRESIDENTE EN LA MONEDA</div>
      </div>
      <Chip t={t} at={42.8} y={340} bg={C.gold} fg={C.bg} size={44}>ESTANDARTE PRESIDENCIAL</Chip>
      {t > 43.7 && (
        <div style={{position: 'absolute', top: 1270, width: '100%', textAlign: 'center', transform: `scale(${pop(t, 43.75, 0.4)})`}}>
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.white, background: C.panel, padding: '10px 26px', borderRadius: 14}}>Bandera + escudo al centro</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 6. CTA ----------
const Cta: React.FC<{t: number}> = ({t}) => {
  const opts = ['La piocha', 'La banda', 'El traspaso', 'El estandarte'];
  const sel = t > 47.4 ? Math.floor((t - 47.4) * 1.6) % 4 : -1;
  const btn = pop(t, 50.5, 0.5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 86, color: C.white, lineHeight: 1.03, opacity: r(t, 46.25, 46.6)}}>
        ¿Cuál <span style={{color: C.gold}}>no conocías?</span>
      </div>
      <div style={{position: 'absolute', top: 400, left: 110, right: 110, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24}}>
        {opts.map((o, i) => (
          <div key={o} style={{height: 230, borderRadius: 26, background: sel === i ? C.gold : C.panel, border: `3px solid ${sel === i ? C.gold : C.line}`, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 8, transform: `scale(${pop(t, 46.5 + i * 0.12, 0.4)})`}}>
            <svg width={150} height={120} viewBox="-150 -120 300 240">
              {i === 0 && <Piocha t={t} x={0} y={0} s={0.85} spin={false} />}
              {i === 1 && <Sash t={t} x={0} y={0} w={280} s={0.85} rot={-12} />}
              {i === 2 && <g><Figure x={-70} y={110} s={0.5} c="#8b93a8" /><Figure x={70} y={110} s={0.5} c="#e6e9f2" sash={1} /><path d="M-30 -40 L30 -40" stroke={sel === i ? C.bg : C.gold} strokeWidth={8} markerEnd="" /></g>}
              {i === 3 && <g transform="translate(-110 -80)"><Flag t={t} w={220} h={150} escudo /></g>}
            </svg>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 42, color: sel === i ? C.bg : C.white}}>{o}</div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 920, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted, opacity: r(t, 49.0, 49.3)}}>💬 Te leo en comentarios</div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1030, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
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
      <Scene t={t} span={S.piocha}><PiochaS t={t} /></Scene>
      <Scene t={t} span={S.banda}><Banda t={t} /></Scene>
      <Scene t={t} span={S.traspaso}><Traspaso t={t} /></Scene>
      <Scene t={t} span={S.estandarte}><Estandarte t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} data={caps} />
    </AbsoluteFill>
  );
};

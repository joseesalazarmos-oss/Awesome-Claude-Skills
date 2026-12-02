import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, SERIF, Scene, pop, r} from './ui';
import caps from './captions.json';

export const FPS = 30;
export const DURATION_S = 58.4;
const S = {hook: [0, 7.4], quees: [7.4, 13.1], hist: [13.1, 23.9], c80: [23.9, 33.6], votos: [33.6, 48.3], cta: [48.3, DURATION_S]};
const YES = '#3d7bff', NO = C.red;

// ---------- piezas ----------
const Book: React.FC<{x: number; y: number; s?: number; title?: string; year?: string; open?: number}> = ({x, y, s = 1, title = 'CONSTITUCIÓN', year, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-200} width={300} height={400} rx={12} fill="#7a1d16" />
    <rect x={-150} y={-200} width={300} height={400} rx={12} fill="none" stroke={C.gold} strokeWidth={6} />
    <rect x={-128} y={-178} width={256} height={356} rx={6} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.7} />
    <circle cy={-90} r={36} fill="none" stroke={C.gold} strokeWidth={4} />
    <path d="M0 -112 L7 -97 L23 -97 L10 -87 L15 -71 L0 -81 L-15 -71 L-10 -87 L-23 -97 L-7 -97Z" fill={C.gold} />
    <text y={-10} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={30} fill={C.gold}>{title}</text>
    <text y={24} textAnchor="middle" fontFamily={SERIF} fontSize={18} fill={C.gold}>POLÍTICA DE LA REPÚBLICA</text>
    {year && <text y={120} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={64} fill={C.gold}>{year}</text>}
    {open > 0 && <g transform={`scale(${1 - open} 1)`} style={{transformOrigin: '-150px 0'}}><rect x={-150} y={-200} width={300} height={400} rx={12} fill="#5e140f" /></g>}
  </g>
);
const Bars: React.FC<{t: number; at: number; y: number; year: string; rows: [string, number, string][]; winner: number; stampAt?: number; stamp?: string; label?: string}> = ({t, at, y, year, rows, winner, stampAt, stamp, label}) => {
  const o = r(t, at, at + 0.35);
  if (o <= 0) return null;
  const f = r(t, at + 0.8, at + 1.9, 0, 1, Easing.out(Easing.cubic));
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: y, opacity: o, transform: `translateX(${(1 - o) * 80}px)`, background: C.panel, borderRadius: 26, padding: '18px 26px', border: `3px solid ${C.line}`}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
        <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.gold}}>{year}</span>
        {label && <span style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted, letterSpacing: 2}}>{label}</span>}
      </div>
      {rows.map(([n, v, col], i) => (
        <div key={n} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10}}>
          <div style={{width: 190, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: i === winner ? C.white : C.muted}}>{n}</div>
          <div style={{flex: 1, height: 40, borderRadius: 12, background: C.line, overflow: 'hidden'}}><div style={{height: '100%', width: `${v * f}%`, background: col, opacity: i === winner ? 1 : 0.55, borderRadius: 12}} /></div>
          <div style={{width: 110, textAlign: 'right', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: i === winner ? C.white : C.muted}}>{Math.round(v * f)}%</div>
        </div>
      ))}
      {stampAt !== undefined && t > stampAt && (
        <div style={{position: 'absolute', right: 24, top: 16, transform: `rotate(-6deg) scale(${interpolate(t, [stampAt, stampAt + 0.18], [1.8, 1], {extrapolateRight: 'clamp'})})`,
          border: `5px solid ${NO}`, color: NO, fontFamily: FONT, fontWeight: 900, fontSize: 36, padding: '0 14px', borderRadius: 10, background: 'rgba(18,32,74,.9)'}}>{stamp}</div>
      )}
    </div>
  );
};

// ---------- 1. gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const drop = r(t, 0.3, 1.1, 0, 1, Easing.in(Easing.quad));
  const items: [string, string, string, string, number][] = [['2020', '¿CAMBIAR LA CONSTITUCIÓN?', 'SÍ', YES, 1.2], ['2022', 'PROPUESTA 1', 'NO', NO, 3.5], ['2023', 'PROPUESTA 2', 'NO', NO, 4.4]];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.white, letterSpacing: -2, lineHeight: 1,
        transform: `scale(${1.06 - 0.06 * r(t, 0, 0.5)})`}}>CHILE Y SU<br /><span style={{color: C.gold}}>CONSTITUCIÓN</span></div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform="translate(540 1180)">
          <rect x={-150} y={-120} width={300} height={190} rx={16} fill={C.blue} />
          <rect x={-150} y={-140} width={300} height={40} rx={10} fill="#2550b4" />
          <rect x={-70} y={-128} width={140} height={14} rx={7} fill={C.bg} />
          <path d="M0 -60 l10 22 24 2 -18 16 6 24 -22 -13 -22 13 6 -24 -18 -16 24 -2z" fill={C.white} />
        </g>
        {drop < 1 && <g transform={`translate(540 ${700 + drop * 360})`} opacity={1 - r(drop, 0.85, 1)}><rect x={-60} y={-80} width={120} height={150} rx={8} fill={C.white} /><rect x={-34} y={-48} width={30} height={30} rx={4} fill="none" stroke={C.bg} strokeWidth={5} /></g>}
      </svg>
      <div style={{position: 'absolute', top: 470, left: 90, right: 90, display: 'flex', flexDirection: 'column', gap: 18}}>
        {items.map(([y, q, a, col, at]) => {
          const p = pop(t, at, 0.4);
          return (
            <div key={y} style={{display: 'flex', alignItems: 'center', gap: 20, background: C.panel, borderRadius: 22, padding: '14px 22px', border: `3px solid ${col}`, opacity: p > 0 ? 1 : 0,
              transform: `scale(${Math.max(0.001, p)})`}}>
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.gold, width: 140}}>{y}</div>
              <div style={{flex: 1, fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.white}}>{q}</div>
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.white, background: col, borderRadius: 14, padding: '2px 22px'}}>{a === 'SÍ' ? '✓ SÍ' : '✗ NO'}</div>
            </div>
          );
        })}
      </div>
      {t > 5.8 && (
        <div style={{position: 'absolute', top: 905, width: '100%', textAlign: 'center', transform: `scale(${pop(t, 5.85, 0.4)})`}}>
          <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.bg, background: C.gold, padding: '10px 30px', borderRadius: 16}}>¿CÓMO LLEGAMOS AQUÍ?</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2. ¿qué es? ----------
const QueEs: React.FC<{t: number}> = ({t}) => {
  const lv: [string, number, string][] = [['CONSTITUCIÓN', 8.4, C.gold], ['LEYES', 8.75, '#3d7bff'], ['DECRETOS', 8.95, '#2f4f9a'], ['REGLAMENTOS', 9.15, '#243c78']];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.muted, letterSpacing: 5, opacity: r(t, 7.45, 7.8)}}>LA LEY MÁS IMPORTANTE</div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {lv.map(([l, at, col], i) => {
          const w = 400 + i * 150, y = 330 + i * 120, p = r(t, at, at + 0.4, 0, 1, Easing.out(Easing.back(1.4)));
          return (
            <g key={l} transform={`translate(540 ${y + (1 - p) * 60})`} opacity={Math.min(1, p * 2)}>
              <path d={`M${-w / 2 + 30} 0 L${w / 2 - 30} 0 L${w / 2} 105 L${-w / 2} 105Z`} fill={col} />
              <text y={66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={i === 0 ? 38 : 34} fill={i === 0 ? C.bg : C.white}>{l}</text>
            </g>
          );
        })}
        {t > 8.4 && <path d="M540 290 l12 -28 12 28" fill="none" stroke={C.gold} strokeWidth={0} />}
      </svg>
      <div style={{position: 'absolute', top: 870, left: 90, right: 90, display: 'flex', gap: 24}}>
        {[['🏛️', 'ORGANIZA EL ESTADO', 10.1], ['🛡️', 'GARANTIZA DERECHOS', 11.05]].map(([ic, l, at]) => (
          <div key={l as string} style={{flex: 1, background: C.panel, border: `3px solid ${C.gold}`, borderRadius: 26, padding: '22px 10px', textAlign: 'center', transform: `scale(${pop(t, at as number, 0.45)})`}}>
            <div style={{fontSize: 80}}>{ic}</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 36, color: C.white}}>{l}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3. historia ----------
const Y0 = 1805, Y1 = 2030, yx = (y: number) => 90 + ((y - Y0) / (Y1 - Y0)) * 900;
const CONST = [1812, 1818, 1822, 1823, 1828, 1833, 1925, 1980];
const Hist: React.FC<{t: number}> = ({t}) => {
  const grow = r(t, 16.6, 17.6, 0, 1, Easing.inOut(Easing.quad));
  const n = Math.round(grow * 92);
  const split = r(t, 21.75, 22.6, 0, 1, Easing.out(Easing.back(1.5)));
  const ph2 = t >= 20.2;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, opacity: r(t, 13.15, 13.5)}}>
        CHILE HA TENIDO <span style={{color: C.gold}}>VARIAS</span>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <line x1={90} x2={990} y1={560} y2={560} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
        {[1850, 1900, 1950, 2000].map((y) => <text key={y} x={yx(y)} y={620} textAnchor="middle" fontFamily={MONO} fontSize={24} fill={C.muted}>{y}</text>)}
        <rect x={yx(1833)} y={540} width={(yx(1925) - yx(1833)) * grow} height={40} rx={10} fill={C.gold} opacity={0.9} />
        {grow > 0.2 && <text x={(yx(1833) + yx(1833) + (yx(1925) - yx(1833)) * grow) / 2} y={570} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.bg}>{n} AÑOS</text>}
        {CONST.map((y, i) => {
          const p = pop(t, 13.3 + i * 0.12, 0.35);
          const hi = (y === 1833 && t > 15.2 && !ph2) || (y === 1925 && ph2) || y === 1980;
          return p > 0 ? <g key={y} transform={`translate(${yx(y)} 560) scale(${p})`}><circle r={hi ? 20 : 13} fill={hi ? C.gold : C.white} stroke={C.bg} strokeWidth={4} />
            {(y === 1833 || y === 1925 || y === 1980) && <text y={-36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={hi ? C.gold : C.white}>{y}</text>}</g> : null;
        })}
      </svg>
      {!ph2 && <Chip t={t} at={18.1} y={720} bg={C.gold} fg={C.bg} size={42}>🏆 LA MÁS LONGEVA</Chip>}
      {ph2 && (
        <AbsoluteFill style={{opacity: r(t, 20.2, 20.5)}}>
          <div style={{position: 'absolute', top: 690, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.gold}}>1925</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <g transform={`translate(${540 - 130 - split * 110} 1010)`}>
              <path d="M-80 0 V-120 L0 -190 L80 -120 V0Z" fill="#e9e4d6" /><rect x={-8} y={-260} width={16} height={80} fill="#e9e4d6" /><rect x={-30} y={-236} width={60} height={14} fill="#e9e4d6" />
              <rect x={-24} y={-70} width={48} height={70} rx={24} fill="#6b5a3e" />
              <text y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.white}>IGLESIA</text>
            </g>
            <g transform={`translate(${540 + 130 + split * 110} 1010)`}>
              <rect x={-100} y={-140} width={200} height={140} fill="#e9e4d6" /><path d="M-110 -140 L0 -200 L110 -140Z" fill="#d6cfbd" />
              {[-70, -35, 0, 35, 70].map((x) => <rect key={x} x={x - 8} y={-130} width={16} height={130} fill="#cfc7b2" />)}
              <text y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.white}>ESTADO</text>
            </g>
            {split < 0.3 && <path d="M495 930 h90" stroke={C.gold} strokeWidth={10} strokeDasharray="18 8" />}
            {split > 0.3 && <path d="M540 820 V1060" stroke={C.red} strokeWidth={6} strokeDasharray="16 10" />}
          </svg>
          <Chip t={t} at={22.2} y={1150} bg={C.panel} size={40}>SEPARACIÓN IGLESIA – ESTADO</Chip>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4. la de 1980 ----------
const NOTES: [string, number, number, number, number][] = [['1989', 29.4, 360, 560, -12], ['1997', 29.7, 720, 520, 9], ['2001', 30.0, 330, 860, 7], ['2005', 30.3, 750, 830, -8], ['2022', 30.6, 560, 1000, 4]];
const C80: React.FC<{t: number}> = ({t}) => {
  const lagos = t >= 30.9;
  const sig = r(t, 31.9, 32.9, 0, 1, Easing.linear);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, opacity: r(t, 23.95, 24.3)}}>LA ACTUAL</div>
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: lagos ? r(t, 30.9, 31.2, 1, 0.25) : 1}}>
        <Book x={540} y={760} s={1.25 * pop(t, 24.1, 0.5)} year="1980" />
      </svg>
      {!lagos && <Chip t={t} at={26.7} y={1120} bg={'#4a4f5e'} size={38}>REDACTADA EN DICTADURA · A. PINOCHET</Chip>}
      {NOTES.map(([y, at, x, yy, rot]) => {
        const p = pop(t, at, 0.35);
        if (p <= 0 || lagos) return null;
        return <div key={y} style={{position: 'absolute', left: x - 90, top: yy - 60, width: 180, height: 120, background: '#ffe98a', boxShadow: '0 10px 24px rgba(0,0,0,.4)', transform: `rotate(${rot}deg) scale(${p})`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 20, color: '#7a5a00'}}>REFORMA</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.bg}}>{y}</div>
        </div>;
      })}
      {!lagos && <Chip t={t} at={29.4} y={1240} bg={C.gold} fg={C.bg} size={40}>✏️ REFORMADA MUCHAS VECES</Chip>}
      {lagos && (
        <div style={{position: 'absolute', top: 560, left: 190, width: 700, background: '#f4ecd6', borderRadius: 14, padding: '28px 36px', transform: `rotate(-2deg) scale(${pop(t, 31.0, 0.45)})`, boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 28, color: '#8b6b43', letterSpacing: 3}}>REFORMA CONSTITUCIONAL · 2005</div>
          {[0, 1, 2, 3].map((k) => <div key={k} style={{height: 12, background: '#d9cfb4', borderRadius: 6, marginTop: 16, width: `${92 - k * 14}%`}} />)}
          <svg width={420} height={110} style={{marginTop: 16}}>
            <path d="M10 70 C 40 20 60 90 90 50 S 140 20 160 60 S 200 90 230 40 S 290 60 320 45 S 380 70 410 50" fill="none" stroke="#1f3b8f" strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - sig} />
          </svg>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: C.bg, opacity: r(t, 32.3, 32.7)}}>Ricardo Lagos</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5. los plebiscitos ----------
const Votos: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: r(t, 33.65, 34.0)}}>
      <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.muted, letterSpacing: 5}}>TRAS EL ESTALLIDO SOCIAL</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, lineHeight: 1}}>3 PLEBISCITOS</div>
    </div>
    <Bars t={t} at={35.0} y={400} year="2020" label="¿NUEVA CONSTITUCIÓN?" rows={[['Apruebo', 78, YES], ['Rechazo', 22, NO]]} winner={0} />
    <Bars t={t} at={39.2} y={690} year="2022" label="CONVENCIÓN" rows={[['Rechazo', 62, NO], ['Apruebo', 38, YES]]} winner={0} stampAt={42.35} stamp="RECHAZADA" />
    <Bars t={t} at={43.95} y={980} year="2023" label="2ª PROPUESTA" rows={[['En contra', 56, NO], ['A favor', 44, YES]]} winner={0} stampAt={46.7} stamp="RECHAZADA" />
  </AbsoluteFill>
);

// ---------- 6. cierre + CTA ----------
const Cta: React.FC<{t: number}> = ({t}) => {
  const q = t >= 52.5;
  const sel = t > 53.7 ? Math.floor((t - 53.7) * 1.6) % 2 : -1;
  const btn = pop(t, 55.6, 0.5);
  return (
    <AbsoluteFill>
      {!q && (
        <AbsoluteFill style={{opacity: r(t, 52.2, 52.5, 1, 0)}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}><Book x={540} y={760} s={1.3 * pop(t, 48.4, 0.5)} year="1980" /></svg>
          {t > 50.95 && (
            <div style={{position: 'absolute', top: 1080, width: '100%', display: 'flex', justifyContent: 'center', transform: `rotate(-6deg) scale(${interpolate(t, [50.95, 51.15], [1.8, 1], {extrapolateRight: 'clamp'})})`}}>
              <div style={{border: `7px solid ${C.gold}`, color: C.gold, fontFamily: FONT, fontWeight: 900, fontSize: 76, padding: '4px 30px', borderRadius: 14, background: 'rgba(10,20,48,.85)'}}>SIGUE VIGENTE</div>
            </div>
          )}
        </AbsoluteFill>
      )}
      {q && (
        <AbsoluteFill style={{opacity: r(t, 52.5, 52.8)}}>
          <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 86, color: C.white, lineHeight: 1.03, padding: '0 60px'}}>
            ¿Chile necesita una <span style={{color: C.gold}}>nueva Constitución?</span>
          </div>
          <div style={{position: 'absolute', top: 620, width: '100%', display: 'flex', justifyContent: 'center', gap: 40}}>
            {['SÍ', 'NO'].map((l, i) => (
              <div key={l} style={{width: 300, height: 180, borderRadius: 30, border: `5px solid ${i ? NO : YES}`, background: sel === i ? (i ? NO : YES) : C.panel, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.white, transform: `scale(${pop(t, 53.4 + i * 0.15, 0.4) * (sel === i ? 1.05 : 1)})`}}>{l}</div>
            ))}
          </div>
          <div style={{position: 'absolute', top: 870, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted, opacity: r(t, 54.9, 55.2)}}>💬 Te leo en comentarios</div>
          {btn > 0 && (
            <div style={{position: 'absolute', top: 980, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
              <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 52, padding: '18px 50px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>SÍGUEME · APRENDE DE CHILE</div>
            </div>
          )}
        </AbsoluteFill>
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
      <Scene t={t} span={S.quees}><QueEs t={t} /></Scene>
      <Scene t={t} span={S.hist}><Hist t={t} /></Scene>
      <Scene t={t} span={S.c80}><C80 t={t} /></Scene>
      <Scene t={t} span={S.votos}><Votos t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} data={caps} />
    </AbsoluteFill>
  );
};

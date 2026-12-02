import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, Medallion, SERIF, Scene, pop, r} from './ui';

export const FPS = 30;
export const DURATION_S = 59.5;

const S = {hook: [0, 3.9], montt: [3.9, 19.9], allende: [19.9, 29.6], bach: [29.6, 40.1], pin: [40.1, 52.9], cta: [52.9, DURATION_S]};

// cabecera común: año grande + medallón + nombre
const Header: React.FC<{t: number; at: number; year: string; place?: string; ini: string; role: string; name: string; nameAt: number}> = ({t, at, year, place, ini, role, name, nameAt}) => {
  const o = r(t, at, at + 0.35);
  const n = r(t, nameAt, nameAt + 0.4);
  return (
    <>
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', opacity: o, transform: `scale(${0.85 + 0.15 * pop(t, at, 0.45)})`}}>
        {place && <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 8, color: C.muted}}>{place}</div>}
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.gold, letterSpacing: -4, lineHeight: 1}}>{year}</div>
      </div>
      <Medallion x={250} y={555} R={88} initials={ini} s={pop(t, nameAt - 0.1, 0.45)} />
      <div style={{position: 'absolute', left: 370, top: 505, opacity: n, transform: `translateX(${(1 - n) * 30}px)`}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 5, color: C.gold}}>{role}</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white, lineHeight: 1.05, letterSpacing: -1}}>{name}</div>
      </div>
    </>
  );
};

const School: React.FC<{x: number; y: number; s?: number; stroke?: string; fill?: string}> = ({x, y, s = 1, stroke = C.white, fill = 'none'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} stroke={stroke} strokeWidth={6} strokeLinejoin="round">
    <path d="M-220 0V-170H220V0Z" />
    <path d="M-240 -170L0 -260L240 -170" />
    <rect x={-40} y={-110} width={80} height={110} />
    {[-170, -110, 70, 130].map((wx) => <rect key={wx} x={wx} y={-140} width={40} height={50} />)}
    <circle cx={0} cy={-200} r={18} />
  </g>
);

const Person: React.FC<{x: number; y: number; s?: number; c?: string; arm?: number}> = ({x, y, s = 1, c = C.white, arm = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <circle cx={0} cy={-62} r={14} />
    <path d="M-16 -44h32l6 44h-44z" />
    {arm > 0 && <rect x={10} y={-90 + (1 - arm) * 30} width={7} height={48} rx={3} />}
  </g>
);

// ---------- ESCENA 1: gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const school = 1;
  const red = t >= 2.05;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.white, letterSpacing: -3, lineHeight: 1,
        transform: `scale(${1.08 - 0.08 * r(t, 0, 0.5)})`}}>
        UNA <span style={{color: C.gold}}>HUELGA</span>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g opacity={school}><School x={540} y={1000} s={1.25} /></g>
        {red && Array.from({length: 9}).map((_, i) => {
          const fl = 0.75 + 0.25 * Math.sin(t * 9 + i * 1.7);
          const x = 240 + i * 75, y = 1080;
          return (
            <g key={i} opacity={pop(t, 2.1 + i * 0.07, 0.3)}>
              <rect x={x - 9} y={y} width={18} height={44} rx={4} fill={C.white} />
              <ellipse cx={x} cy={y - 12} rx={8 * fl} ry={16 * fl} fill={C.gold} />
            </g>
          );
        })}
      </svg>
      {red && (
        <div style={{position: 'absolute', top: 1170, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${interpolate(t, [2.05, 2.3], [1.4, 1], {extrapolateRight: 'clamp'})})`}}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 72, color: C.white, background: C.red, padding: '12px 34px', borderRadius: 14}}>CIENTOS DE MUERTOS</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 2: Santa María de Iquique ----------
const Montt: React.FC<{t: number}> = ({t}) => {
  const phB = t >= 8.8 && t < 15.4, phC = t >= 15.4;
  const march = r(t, 8.9, 12.0, 0, 1, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Header t={t} at={3.95} year="1907" place="IQUIQUE" ini="PM" role="PRESIDENTE" name="Pedro Montt" nameAt={6.6} />
      {phB && (
        <AbsoluteFill style={{opacity: Math.min(r(t, 8.8, 9.1), r(t, 15.1, 15.4, 1, 0))}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <text x={130} y={720} fontFamily={MONO} fontWeight={700} fontSize={26} fill={C.muted}>PAMPA SALITRERA</text>
            <text x={950} y={720} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={26} fill={C.gold}>IQUIQUE →</text>
            <line x1={110} x2={970} y1={900} y2={900} stroke={C.line} strokeWidth={4} />
            {Array.from({length: 24}).map((_, i) => {
              const row = i % 3, col = Math.floor(i / 3);
              const x = 130 + col * 62 + row * 24 + march * 300 + Math.sin(t * 7 + i) * 3;
              return <Person key={i} x={x} y={850 + row * 26} s={1.15} c={row === 1 ? '#c9cfdf' : C.white} arm={i % 5 === 0 ? 1 : 0} />;
            })}
          </svg>
          {/* dinero sí, fichas no */}
          <div style={{position: 'absolute', top: 960, left: 110, right: 110, display: 'flex', gap: 30, opacity: r(t, 12.4, 12.8)}}>
            {[['$', 'DINERO', C.gold, '✓', 13.1], ['F', 'FICHAS', C.muted, '✕', 14.0]].map(([sym, lbl, col, mk, at]) => (
              <div key={lbl as string} style={{flex: 1, background: C.panel, border: `3px solid ${col}`, borderRadius: 26, padding: '20px', display: 'flex', alignItems: 'center', gap: 20,
                transform: `scale(${pop(t, at as number, 0.4) || 0.001})`}}>
                <div style={{width: 96, height: 96, borderRadius: 48, background: col as string, color: C.bg, fontFamily: SERIF, fontWeight: 700, fontSize: 56, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{sym}</div>
                <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.white}}>{lbl}</div>
                <div style={{marginLeft: 'auto', fontFamily: FONT, fontWeight: 900, fontSize: 60, color: mk === '✓' ? C.gold : C.red}}>{mk}</div>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}
      {phC && (
        <AbsoluteFill style={{opacity: r(t, 15.4, 15.7)}}>
          <div style={{position: 'absolute', top: 690, left: 395, width: 290, borderRadius: 24, overflow: 'hidden', background: C.white, transform: `scale(${pop(t, 15.5, 0.45)})`}}>
            <div style={{background: C.red, color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 32, textAlign: 'center', padding: 8}}>DICIEMBRE</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, color: C.bg, textAlign: 'center', lineHeight: 1.1}}>21</div>
          </div>
          <svg width={1080} height={1920} style={{position: 'absolute', opacity: r(t, 17.4, 17.9)}}>
            <School x={540} y={1250} s={0.85} stroke={C.muted} />
          </svg>
          <div style={{position: 'absolute', top: 1270, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 26, color: C.muted, opacity: r(t, 18.9, 19.2)}}>
            Las cifras de víctimas aún se discuten
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 3: paro de octubre ----------
const Truck: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-90} width={150} height={80} rx={8} fill={C.white} />
    <path d="M44 -70h38l28 32v28H44z" fill="#c9cfdf" />
    <rect x={60} y={-62} width={26} height={22} rx={3} fill={C.bg} />
    <circle cx={-70} cy={-6} r={18} fill={C.bg} stroke={C.white} strokeWidth={5} />
    <circle cx={70} cy={-6} r={18} fill={C.bg} stroke={C.white} strokeWidth={5} />
  </g>
);
const Allende: React.FC<{t: number}> = ({t}) => {
  const bar = r(t, 27.6, 28.9, 0, 0.9, INOUT);
  return (
    <AbsoluteFill>
      <Header t={t} at={19.95} year="1972" ini="SA" role="PRESIDENTE" name="Salvador Allende" nameAt={21.7} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {[0, 1, 2].map((i) => <g key={i} opacity={r(t, 23.9 + i * 0.15, 24.2 + i * 0.15)}><Truck x={230 + i * 310} y={900} s={1.05} /></g>)}
        {[0, 1, 2].map((i) => (
          <g key={'s' + i} transform={`translate(${190 + i * 310} 720) scale(${pop(t, 24.6 + i * 0.12, 0.35)})`}>
            <rect x={-80} y={-30} width={160} height={60} rx={10} fill={C.red} />
            <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={C.white}>PARO</text>
          </g>
        ))}
        <line x1={90} x2={990} y1={920} y2={920} stroke={C.line} strokeWidth={5} />
      </svg>
      <Chip t={t} at={25.8} y={1000} bg={C.gold} fg={C.bg} size={46}>PARO DE OCTUBRE</Chip>
      <div style={{position: 'absolute', left: 140, top: 1090, width: 800, opacity: r(t, 27.5, 27.8)}}>
        <div style={{height: 44, borderRadius: 22, background: C.line, overflow: 'hidden'}}><div style={{width: `${bar * 100}%`, height: '100%', background: C.red}} /></div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 28, color: C.muted, marginTop: 10}}>
          <span>OCT 1972</span><span style={{color: C.white, fontWeight: 800}}>CASI 1 MES PARALIZADO</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 4: revolución pingüina ----------
const Penguin: React.FC<{x: number; y: number; s?: number; t: number; ph?: number}> = ({x, y, s = 1, t, ph = 0}) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(t * 5 + ph)) * -10}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={52} ry={74} fill="#1b1f2a" stroke={C.white} strokeWidth={4} />
    <ellipse cx={0} cy={14} rx={34} ry={54} fill={C.white} />
    <circle cx={-14} cy={-38} r={7} fill={C.white} /><circle cx={14} cy={-38} r={7} fill={C.white} />
    <circle cx={-14} cy={-38} r={3} fill={C.bg} /><circle cx={14} cy={-38} r={3} fill={C.bg} />
    <path d="M-10 -24h20l-10 14z" fill={C.gold} />
    <path d="M-12 -6h24l-4 6h-16z" fill={C.blue} />
  </g>
);
const Bach: React.FC<{t: number}> = ({t}) => {
  const law = t >= 37.6;
  return (
    <AbsoluteFill>
      <Header t={t} at={29.65} year="2006" ini="MB" role="PRESIDENTA" name="Michelle Bachelet" nameAt={30.65} />
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: law ? r(t, 37.6, 37.9, 1, 0.25) : 1}}>
        <g opacity={r(t, 33.1, 33.5)}><School x={540} y={1080} s={1.0} fill={C.panel} /></g>
        <g transform={`translate(540 ${845}) scale(${pop(t, 34.7, 0.4)})`}>
          <rect x={-170} y={-36} width={340} height={72} rx={8} fill={C.red} />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={C.white}>¡LICEO EN TOMA!</text>
        </g>
        {[[250, 1140], [400, 1160], [680, 1160], [830, 1140]].map(([x, y], i) => <g key={i} opacity={pop(t, 36.6 + i * 0.1, 0.4) > 0 ? 1 : 0}><Penguin x={x} y={y} s={0.75 * pop(t, 36.6 + i * 0.1, 0.4)} t={t} ph={i} /></g>)}
      </svg>
      <Chip t={t} at={36.75} y={1270} bg={C.blue} size={42}>REVOLUCIÓN PINGÜINA</Chip>
      {law && (
        <div style={{position: 'absolute', top: 760, left: 270, width: 540, background: C.white, borderRadius: 18, padding: '30px 34px', transform: `scale(${pop(t, 37.65, 0.45)}) rotate(-2deg)`,
          boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted}}>LEY DE EDUCACIÓN</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.bg, marginTop: 6}}>LOCE <span style={{color: C.red}}>→</span> LGE</div>
          {[0, 1, 2].map((k) => <div key={k} style={{height: 12, background: '#d9dce6', borderRadius: 6, marginTop: 16, width: `${90 - k * 18}%`}} />)}
          <div style={{position: 'absolute', right: -24, bottom: -28, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.red, border: `5px solid ${C.red}`, borderRadius: 12,
            padding: '4px 16px', transform: `rotate(-12deg) scale(${pop(t, 38.6, 0.3)})`, background: C.white}}>CAMBIO</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 5: huelga general 2019 ----------
const Pot: React.FC<{x: number; y: number; t: number; ph: number}> = ({x, y, t, ph}) => {
  const hit = Math.max(0, Math.sin(t * 12 + ph));
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-50 -20h100v40a20 20 0 0 1-20 20h-60a20 20 0 0 1-20-20z" fill="#c9cfdf" />
      <rect x={-58} y={-28} width={116} height={12} rx={6} fill="#e6e9f2" />
      <rect x={50} y={-22} width={50} height={10} rx={5} fill="#8b93a8" />
      <g transform={`rotate(${-40 + hit * 30} -20 -40)`}><rect x={-30} y={-120} width={10} height={80} rx={5} fill={C.gold} /></g>
      {hit > 0.9 && <path d="M-60 -60l-20-14M60 -60l20-14M0 -78v-20" stroke={C.gold} strokeWidth={5} strokeLinecap="round" />}
    </g>
  );
};
const Pin: React.FC<{t: number}> = ({t}) => {
  const ph2 = t >= 48.8;
  return (
    <AbsoluteFill>
      <Header t={t} at={40.15} year="2019" ini="SP" role="PRESIDENTE" name="Sebastián Piñera" nameAt={41.35} />
      {!ph2 && (
        <AbsoluteFill style={{opacity: r(t, 48.5, 48.8, 1, 0)}}>
          <Chip t={t} at={43.9} y={730} bg={C.red} size={46}>ESTALLIDO SOCIAL</Chip>
          <svg width={1080} height={1920} style={{position: 'absolute', opacity: r(t, 43.9, 44.2)}}>
            {[0, 1, 2].map((i) => <Pot key={i} x={260 + i * 280} y={900} t={t} ph={i * 1.3} />)}
          </svg>
          <div style={{position: 'absolute', top: 1030, left: 140, right: 140, background: C.panel, border: `3px solid ${C.gold}`, borderRadius: 26, padding: '20px 30px', textAlign: 'center',
            transform: `scale(${pop(t, 45.4, 0.45)})`}}>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white}}>HUELGA GENERAL</div>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.gold, marginTop: 4}}>12 · NOV · 2019</div>
          </div>
        </AbsoluteFill>
      )}
      {ph2 && (
        <AbsoluteFill style={{opacity: r(t, 48.8, 49.1)}}>
          <div style={{position: 'absolute', top: 740, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}>
            {[['12', 'NOV'], ['15', 'NOV']].map(([d, m], i) => (
              <React.Fragment key={d}>
                {i === 1 && <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.gold, opacity: r(t, 48.9, 49.3)}}>+3 DÍAS →</div>}
                <div style={{width: 180, borderRadius: 20, overflow: 'hidden', background: C.white, transform: `scale(${i ? pop(t, 49.3, 0.4) : 1})`}}>
                  <div style={{background: C.red, color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 28, textAlign: 'center', padding: 6}}>{m}</div>
                  <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.bg, textAlign: 'center', lineHeight: 1.1}}>{d}</div>
                </div>
              </React.Fragment>
            ))}
          </div>
          <div style={{position: 'absolute', top: 1030, left: 150, right: 150, background: C.white, borderRadius: 18, padding: '24px 30px', textAlign: 'center',
            transform: `scale(${pop(t, 50.35, 0.45)})`, boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.muted}}>ACUERDO POR LA PAZ SOCIAL Y</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.bg, lineHeight: 1.05}}>LA NUEVA CONSTITUCIÓN</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 6: CTA ----------
const OPTS = [['1907', 'Santa María'], ['1972', 'Paro de octubre'], ['2006', 'Pingüinos'], ['2019', 'Huelga general']];
const Cta: React.FC<{t: number}> = ({t}) => {
  const btn = pop(t, 55.45, 0.5);
  const sel = Math.floor(((t - 54.3) * 1.6) % 4);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 90, lineHeight: 1.04, color: C.white, padding: '0 70px', opacity: r(t, 52.95, 53.3)}}>
        ¿Cuál cambió más<br /><span style={{color: C.gold}}>a Chile?</span>
      </div>
      <div style={{position: 'absolute', top: 520, left: 120, right: 120, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24}}>
        {OPTS.map(([y, l], i) => {
          const on = t > 54.3 && sel === i;
          return (
            <div key={y} style={{background: on ? C.gold : C.panel, border: `3px solid ${on ? C.gold : C.line}`, borderRadius: 24, padding: '26px 20px', textAlign: 'center',
              transform: `scale(${pop(t, 53.2 + i * 0.1, 0.4)})`}}>
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, color: on ? C.bg : C.gold, lineHeight: 1}}>{y}</div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: on ? C.bg : C.white, marginTop: 6}}>{l}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 42, color: C.muted, opacity: r(t, 55.3, 55.6)}}>💬 Comenta tu respuesta</div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1080, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 52, padding: '18px 50px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>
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
      <Scene t={t} span={S.montt}><Montt t={t} /></Scene>
      <Scene t={t} span={S.allende}><Allende t={t} /></Scene>
      <Scene t={t} span={S.bach}><Bach t={t} /></Scene>
      <Scene t={t} span={S.pin}><Pin t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} />
    </AbsoluteFill>
  );
};

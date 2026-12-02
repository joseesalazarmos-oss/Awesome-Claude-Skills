import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, Medallion, SERIF, Scene, pop, r} from './ui';
import mapa from './mapa.json';
import caps from './captions.json';

export const FPS = 30;
export const DURATION_S = 119.0;
const S = {hook: [0, 9.1], hist: [9.1, 20.1], prod: [20.1, 34.9], fin: [34.9, 54.5], caus: [54.5, 66.9], gob: [66.9, 76.1], metas: [76.1, 93.6], plan: [93.6, 103.2], litio: [103.2, 112.5], cta: [112.5, DURATION_S]};
const CU = '#d9824a', CU2 = '#f2a56e', DOWN = '#e5484d', UP = '#3ecf8e', LI = '#5fd3c6';
const P = mapa.places as Record<string, [number, number]>;
const fmt = (v: number, d = 1) => v.toFixed(d).replace('.', ',');
const miles = (v: number) => Math.round(v).toLocaleString('es-CL');

// ---------- piezas ----------
const Title: React.FC<{t: number; at: number; kicker: string; title: React.ReactNode}> = ({t, at, kicker, title}) => {
  const o = r(t, at, at + 0.35);
  return (
    <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`}}>
      <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 5}}>{kicker}</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, lineHeight: 1.02, letterSpacing: -1.5}}>{title}</div>
    </div>
  );
};
const Source: React.FC<{t: number; at: number; children: React.ReactNode; y?: number}> = ({t, at, children, y = 1290}) => (
  <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 22, color: C.muted, opacity: r(t, at, at + 0.4) * 0.9, padding: '0 40px'}}>Fuente: {children}</div>
);
const Card: React.FC<{t: number; at: number; x: number; y: number; w: number; children: React.ReactNode; border?: string}> = ({t, at, x, y, w, children, border = C.line}) => {
  const p = pop(t, at, 0.45);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x, top: y, width: w, background: C.panel, border: `3px solid ${border}`, borderRadius: 26, padding: '18px 24px', transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(0,0,0,.35)'}}>{children}</div>;
};
const Arrow: React.FC<{up?: boolean; c: string; s?: number}> = ({up, c, s = 1}) => (
  <svg width={60 * s} height={70 * s} viewBox="0 0 60 70"><path d={up ? 'M30 4 L56 34 H40 V66 H20 V34 H4Z' : 'M30 66 L56 36 H40 V4 H20 V36 H4Z'} fill={c} /></svg>
);
const Brand: React.FC<{s?: number}> = ({s = 1}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 14 * s, transform: `scale(${s})`}}>
    <svg width={90} height={90} viewBox="-50 -50 100 100"><path d="M0 -46 L40 -23 L40 23 L0 46 L-40 23 L-40 -23Z" fill={CU} stroke={CU2} strokeWidth={4} /><text y={14} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={40} fill="#3a1a08">Cu</text></svg>
    <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: CU2, letterSpacing: 4}}>CODELCO</span>
  </div>
);
const MapNorth: React.FC<{cam: {cx: number; cy: number; z: number}; children?: React.ReactNode}> = ({cam, children}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}>
    <defs><pattern id="wv" width={40} height={22} patternUnits="userSpaceOnUse"><path d="M0 11q10-8 20 0t20 0" fill="none" stroke="#1b2c5c" strokeWidth={2} /></pattern></defs>
    <rect width={1080} height={1920} fill="url(#wv)" opacity={0.5} />
    <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
      {['argentina', 'bolivia', 'peru'].map((k) => <path key={k} d={(mapa.countries as any)[k]} fill="#16244a" stroke="#2a3b6e" strokeWidth={2 / cam.z} />)}
      <path d={mapa.countries.chile} fill="#2a4a92" stroke={C.gold} strokeWidth={2.5 / cam.z} />
    </g>
    {children}
  </svg>
);
const scr = (cam: {cx: number; cy: number; z: number}, [x, y]: [number, number]) => [(x - cam.cx) * cam.z + 540, (y - cam.cy) * cam.z + 960] as [number, number];
const MPin: React.FC<{x: number; y: number; label: string; t: number; at: number; side?: 'l' | 'r'; color?: string; size?: number}> = ({x, y, label, t, at, side = 'r', color = CU2, size = 28}) => {
  const p = pop(t, at, 0.4);
  if (p <= 0) return null;
  return (
    <g>
      <circle cx={x} cy={y} r={11 * p} fill={color} stroke={C.bg} strokeWidth={3} />
      <text x={x + (side === 'r' ? 22 : -22)} y={y + 9} textAnchor={side === 'r' ? 'start' : 'end'} fontFamily={MONO} fontWeight={800} fontSize={size} fill={C.white} style={{paintOrder: 'stroke'}} stroke={C.bg} strokeWidth={7} opacity={p}>{label}</text>
    </g>
  );
};

// ---------- 1. gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const v = 377;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', transform: `scale(${1.04 - 0.04 * r(t, 0, 0.5)})`}}><Brand /></div>
      <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 4}}>RESULTADO ENE–SEP 2026</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 170, color: DOWN, letterSpacing: -6, lineHeight: 1.05, transform: `scale(${0.9 + 0.1 * pop(t, 0, 0.5)})`}}>−US${miles(v)} M</div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 42, color: C.white, opacity: r(t, 2.0, 2.3)}}>en pérdidas</div>
      </div>
      <div style={{position: 'absolute', top: 820, width: '100%', display: 'flex', justifyContent: 'center', gap: 60}}>
        <div style={{textAlign: 'center', transform: `scale(${pop(t, 3.7, 0.4)})`}}>
          <Arrow up c={UP} s={1.3} />
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, color: UP}}>COBRE</div>
          <div style={{fontFamily: MONO, fontSize: 22, color: C.muted}}>precio al alza</div>
        </div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 80, color: C.muted, alignSelf: 'center', opacity: r(t, 4.2, 4.4)}}>vs</div>
        <div style={{textAlign: 'center', transform: `scale(${pop(t, 4.4, 0.4)})`}}>
          <Arrow c={DOWN} s={1.3} />
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, color: DOWN}}>CODELCO</div>
          <div style={{fontFamily: MONO, fontSize: 22, color: C.muted}}>en pérdidas</div>
        </div>
      </div>
      {t > 6.0 && <div style={{position: 'absolute', top: 1140, width: '100%', textAlign: 'center', transform: `scale(${pop(t, 6.05, 0.4)})`}}>
        <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.bg, background: C.gold, padding: '10px 28px', borderRadius: 16}}>¿QUÉ LE PASA?</span></div>}
    </AbsoluteFill>
  );
};

// ---------- 2. qué es Codelco ----------
const Hist: React.FC<{t: number}> = ({t}) => {
  const cam = {cx: 610, cy: 790, z: 1.0 + r(t, 9.1, 20.1) * 0.06};
  const pins: [string, string, number, 'l' | 'r'][] = [['radomirotomic', 'CHUQUICAMATA · R. TOMIC · M. HALES', 11.0, 'l'], ['gabrielamistral', 'GABRIELA MISTRAL', 11.25, 'l'], ['salvador', 'SALVADOR', 11.5, 'l'], ['andina', 'ANDINA', 11.75, 'r'], ['teniente', 'EL TENIENTE', 12.0, 'r']];
  return (
    <AbsoluteFill>
      <MapNorth cam={cam}>
        {pins.map(([k, l, at, sd]) => { const [x, y] = scr(cam, P[k]); return <MPin key={k} x={x} y={y} label={l} t={t} at={at} side={sd} size={26} />; })}
      </MapNorth>
      <div style={{position: 'absolute', top: 200, left: 60, opacity: r(t, 9.15, 9.5)}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 150, color: CU2, lineHeight: 1}}>1976</div>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.white, opacity: r(t, 11.8, 12.1)}}>TRAS LA NACIONALIZACIÓN<br />DEL COBRE (1971)</div>
      </div>
      <Chip t={t} at={14.4} x={330} y={1110} bg={CU} fg="#2a1206" size={32}>🏆 POR DÉCADAS, Nº1 DEL MUNDO</Chip>
      <Chip t={t} at={17.3} x={330} y={1190} bg={C.gold} fg={C.bg} size={32}>🏛️ APORTA AL ESTADO</Chip>
    </AbsoluteFill>
  );
};

// ---------- 3. producción y costos ----------
const Prod: React.FC<{t: number}> = ({t}) => {
  const bars: [string, number, string, number][] = [['ENE–SEP 2025', 937, '#8b93a8', 24.6], ['ENE–SEP 2026', 853, DOWN, 25.0]];
  const cost = r(t, 31.0, 32.2, 0, 10.1, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Title t={t} at={20.15} kicker="PRODUCCIÓN PROPIA DE COBRE" title={<>PRODUCE <span style={{color: DOWN}}>MENOS</span></>} />
      <div style={{position: 'absolute', top: 400, left: 160, right: 160, height: 400, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around'}}>
        {bars.map(([l, v, c, at]) => {
          const k = r(t, at, at + 0.9, 0, 1, Easing.out(Easing.cubic));
          return (
            <div key={l} style={{textAlign: 'center', width: 280}}>
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 60, color: c, opacity: r(t, at + 0.4, at + 0.7)}}>{miles(v * k)}</div>
              <div style={{fontFamily: MONO, fontSize: 22, color: C.muted, opacity: r(t, at + 0.4, at + 0.7)}}>mil toneladas</div>
              <div style={{height: (v / 937) * 270 * k, background: c, borderRadius: '14px 14px 0 0', margin: '8px 40px 0'}} />
              <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted, marginTop: 10}}>{l}</div>
            </div>
          );
        })}
      </div>
      <Chip t={t} at={27.6} x={540} y={600} bg={DOWN} size={48}>−9%</Chip>
      <Card t={t} at={30.8} x={160} y={890} w={760} border={C.gold}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
          <Arrow up c={DOWN} s={1.1} />
          <div>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted}}>COSTO DIRECTO (C1)</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, color: DOWN, lineHeight: 1}}>+{fmt(cost)}%</div>
            <div style={{fontFamily: MONO, fontSize: 24, color: C.white}}>237,9 ¢US$ por libra</div>
          </div>
        </div>
      </Card>
      <Source t={t} at={25.0}>Codelco, resultados enero–septiembre 2026 (27 nov 2026)</Source>
    </AbsoluteFill>
  );
};

// ---------- 4. finanzas ----------
const Fin: React.FC<{t: number}> = ({t}) => {
  const ph = t < 41.9 ? 'a' : t < 50.2 ? 'b' : 'c';
  const imp = r(t, 37.0, 39.0, 0, 4820, Easing.out(Easing.cubic));
  const debt = r(t, 51.0, 52.6, 0, 27.5, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Title t={t} at={34.95} kicker="LAS CUENTAS" title={<>UN GOLPE <span style={{color: DOWN}}>CONTABLE</span></>} />
      {ph === 'a' && (
        <AbsoluteFill style={{opacity: r(t, 41.6, 41.9, 1, 0)}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {Array.from({length: 5}).map((_, i) => {
              const h = 150 + i * 40, x = 170 + i * 160, crack = r(t, 37.2 + i * 0.15, 37.8 + i * 0.15);
              return (
                <g key={i} transform={`translate(${x} 820) scale(1 ${1 - crack * 0.45})`}>
                  <rect x={-55} y={-h} width={110} height={h} fill={CU} opacity={0.85 - crack * 0.4} />
                  {crack > 0 && <path d={`M-20 ${-h} L10 ${-h * 0.6} L-10 ${-h * 0.3} L15 0`} stroke={C.bg} strokeWidth={6} fill="none" />}
                </g>
              );
            })}
            <line x1={90} x2={990} y1={822} y2={822} stroke={C.line} strokeWidth={6} />
          </svg>
          <div style={{position: 'absolute', top: 880, width: '100%', textAlign: 'center'}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.muted, opacity: r(t, 36.9, 37.2)}}>DETERIORO DE ACTIVOS</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, color: DOWN, letterSpacing: -4, lineHeight: 1, opacity: r(t, 36.9, 37.2)}}>−US${miles(imp)} M</div>
          </div>
        </AbsoluteFill>
      )}
      {ph === 'b' && (
        <AbsoluteFill style={{opacity: Math.min(r(t, 41.9, 42.2), r(t, 49.9, 50.2, 1, 0))}}>
          {[['EBITDA', 'US$7.496 M', '+80%', UP, 43.8], ['APORTE AL FISCO', 'US$1.945 M', '+57%', UP, 45.3], ['RESULTADO NETO', '−US$377 M', 'pérdida', DOWN, 48.3]].map(([l, v, d, c, at], i) => (
            <Card key={l as string} t={t} at={at as number} x={130} y={420 + i * 230} w={820} border={c as string}>
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <div><div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.muted}}>{l}</div><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, lineHeight: 1.05}}>{v}</div></div>
                <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: c as string}}>{d}</div>
              </div>
            </Card>
          ))}
        </AbsoluteFill>
      )}
      {ph === 'c' && (
        <AbsoluteFill style={{opacity: r(t, 50.2, 50.5)}}>
          <div style={{position: 'absolute', top: 430, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 3}}>DEUDA FINANCIERA BRUTA</div>
          <div style={{position: 'absolute', top: 480, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: DOWN, letterSpacing: -5, lineHeight: 1.05}}>US${fmt(debt)} mil M</div>
          <div style={{position: 'absolute', top: 700, left: 140, right: 140}}>
            <div style={{height: 70, borderRadius: 18, background: C.line, overflow: 'hidden'}}><div style={{height: '100%', width: `${(debt / 30) * 100}%`, background: `linear-gradient(90deg, ${CU}, ${DOWN})`}} /></div>
            <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 24, color: C.muted, marginTop: 8}}><span>0</span><span style={{color: C.white, opacity: r(t, 52.6, 52.9)}}>+9,9% en 12 meses</span><span>30 mil M</span></div>
          </div>
        </AbsoluteFill>
      )}
      <Source t={t} at={37.5} y={1270}>Codelco, Nine-Month 2026 Results; La Tercera; BioBioChile (27 nov 2026)</Source>
    </AbsoluteFill>
  );
};

// ---------- 5. causas ----------
const Caus: React.FC<{t: number}> = ({t}) => {
  const ph2 = t >= 58.8;
  const grade = r(t, 55.5, 58.0, 0, 1, INOUT);
  return (
    <AbsoluteFill>
      {!ph2 && (
        <AbsoluteFill style={{opacity: r(t, 58.5, 58.8, 1, 0)}}>
          <Title t={t} at={54.55} kicker="¿POR QUÉ?" title={<>MINAS <span style={{color: CU2}}>ENVEJECIDAS</span></>} />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {[0, 1].map((side) => {
              const x0 = side ? 600 : 140, n = side ? Math.round(60 - grade * 42) : 60;
              return (
                <g key={side} opacity={r(t, 55.0 + side * 0.4, 55.4 + side * 0.4)}>
                  <path d={`M${x0} 840 L${x0 + 40} 500 L${x0 + 200} 440 L${x0 + 340} 520 L${x0 + 340} 840Z`} fill="#4a4f5e" />
                  {Array.from({length: n}).map((_, i) => <circle key={i} cx={x0 + 50 + random('gx' + i) * 270} cy={530 + random('gy' + i) * 290} r={7} fill={CU2} />)}
                  <text x={x0 + 170} y={900} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={30} fill={C.white}>{side ? 'HOY' : 'ANTES'}</text>
                </g>
              );
            })}
          </svg>
          <Chip t={t} at={57.0} y={1000} bg={CU} fg="#2a1206" size={38}>MENOS COBRE POR TONELADA DE ROCA</Chip>
        </AbsoluteFill>
      )}
      {ph2 && (
        <AbsoluteFill style={{opacity: r(t, 58.8, 59.1), filter: 'saturate(.35)'}}>
          <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 80, color: C.white}}>EL TENIENTE</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <path d="M100 900 L100 640 Q540 420 980 640 L980 900Z" fill="#2c303b" />
            <path d="M380 900 L380 720 Q540 600 700 720 L700 900Z" fill="#11131a" />
            {Array.from({length: 6}).map((_, i) => <rect key={i} x={395 + i * 50} y={730 - Math.sin((i / 5) * Math.PI) * 60} width={8} height={170} fill="#6b5a3e" opacity={0.6} />)}
            {Array.from({length: 6}).map((_, i) => {
              const fl = 0.85 + 0.15 * Math.sin(t * 11 + i);
              return <g key={'c' + i} opacity={pop(t, 63.2 + i * 0.1, 0.3) > 0 ? 1 : 0} transform={`translate(${290 + i * 100} 1010)`}><rect x={-10} y={0} width={20} height={56} rx={4} fill="#e9e4d6" /><ellipse cy={-10} rx={7 * fl} ry={16 * fl} fill={C.gold} /></g>;
            })}
          </svg>
          <div style={{position: 'absolute', top: 340, width: '100%', textAlign: 'center', opacity: r(t, 60.4, 60.8)}}>
            <span style={{fontFamily: MONO, fontWeight: 800, fontSize: 36, color: C.bg, background: C.white, padding: '6px 20px', borderRadius: 12}}>31 · JUL · 2025</span>
          </div>
          <div style={{position: 'absolute', top: 1100, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.white, opacity: r(t, 63.3, 63.7)}}>6 trabajadores fallecidos</div>
          <Chip t={t} at={65.3} y={1210} bg={'#4a4f5e'} size={36}>PARTE DE LA MINA SIGUE DETENIDA</Chip>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 6. cambio en el directorio ----------
const Gob: React.FC<{t: number}> = ({t}) => {
  const sw = r(t, 70.6, 71.5, 0, 1, INOUT);
  return (
    <AbsoluteFill>
      <Title t={t} at={66.95} kicker="MAYO 2026" title={<>CAMBIO EN EL <span style={{color: C.gold}}>DIRECTORIO</span></>} />
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${-sw * 700}px)`, opacity: 1 - sw * 0.8}}>
        <Medallion x={540} y={640} R={150} initials="MP" sash={false} s={pop(t, 67.2, 0.45)} />
        <div style={{position: 'absolute', top: 820, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.muted}}>Máximo Pacheco</div>
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - sw) * 700}px)`}}>
        <Medallion x={540} y={640} R={150} initials="BF" sash={false} s={sw > 0 ? 1 : 0} />
        <div style={{position: 'absolute', top: 820, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white}}>Bernardo Fontaine</div>
        <div style={{position: 'absolute', top: 895, left: 0, right: 0, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.gold}}>PRESIDENTE DEL DIRECTORIO</div>
      </div>
      <Chip t={t} at={73.3} y={1050} bg={C.panel} size={36}>🔎 MANDATO: REVISAR LAS CUENTAS</Chip>
      <Source t={t} at={71.0} y={1150}>Gobierno de Chile / prensa (14 may 2026)</Source>
    </AbsoluteFill>
  );
};

// ---------- 7. metas de producción ----------
const Metas: React.FC<{t: number}> = ({t}) => {
  const X = (y: number) => 200 + ((y - 2026) / 4) * 700, Y = (v: number) => 1050 - ((v - 1.0) / 0.8) * 520;
  const old: [number, number][] = [[2027, 1.5], [2030, 1.7]];
  const nw: [number, number][] = [[2026, 1.2], [2027, 1.2], [2030, 1.3]];
  const kOld = r(t, 80.0, 81.8, 0, 1, INOUT), kNew = r(t, 85.6, 87.6, 0, 1, INOUT);
  const path = (pts: [number, number][], k: number) => {
    const n = Math.max(2, Math.ceil(k * (pts.length - 1)) + 1);
    return pts.slice(0, n).map((p, i) => `${i ? 'L' : 'M'}${X(p[0])} ${Y(p[1])}`).join(' ');
  };
  return (
    <AbsoluteFill>
      <Title t={t} at={76.15} kicker="¿QUÉ SE ESPERA?" title={<>LAS METAS <span style={{color: DOWN}}>BAJARON</span></>} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {[1.0, 1.2, 1.4, 1.6, 1.8].map((v) => <g key={v}><line x1={190} x2={920} y1={Y(v)} y2={Y(v)} stroke={C.line} strokeWidth={2} /><text x={175} y={Y(v) + 9} textAnchor="end" fontFamily={MONO} fontSize={24} fill={C.muted}>{fmt(v)}</text></g>)}
        {[2026, 2027, 2028, 2029, 2030].map((y) => <text key={y} x={X(y)} y={1100} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={C.muted}>{y}</text>)}
        <text x={175} y={490} textAnchor="end" fontFamily={MONO} fontSize={22} fill={C.muted}>Mt</text>
        {kOld > 0 && <path d={path(old, kOld)} fill="none" stroke="#8b93a8" strokeWidth={8} strokeDasharray="18 12" strokeLinecap="round" />}
        {kOld > 0.98 && <text x={X(2030) - 10} y={Y(1.7) - 24} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#c9cfdf">ANTES: 1,7 Mt</text>}
        {kNew > 0 && <path d={path(nw, kNew)} fill="none" stroke={CU2} strokeWidth={10} strokeLinecap="round" />}
        {kNew > 0 && nw.map(([y, v], i) => (i / 2 <= kNew + 0.01 ? <circle key={y} cx={X(y)} cy={Y(v)} r={12} fill={CU2} /> : null))}
        {kNew > 0.98 && <text x={X(2030) - 10} y={Y(1.3) + 52} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={34} fill={CU2}>AHORA: ~1,3 Mt</text>}
      </svg>
      <Source t={t} at={80.5} y={1150}>Codelco / declaraciones de B. Fontaine (REDIMIN, Reporte Minero, 2026). Producción con filiales y coligadas.</Source>
    </AbsoluteFill>
  );
};

// ---------- 8. plan de recuperación ----------
const Plan: React.FC<{t: number}> = ({t}) => {
  const pie = r(t, 100.5, 101.6, 0, 40, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Title t={t} at={93.65} kicker="LO QUE VIENE" title={<>PLAN DE <span style={{color: UP}}>RECUPERACIÓN</span></>} />
      <div style={{position: 'absolute', top: 430, width: '100%', display: 'flex', justifyContent: 'center', gap: 18}}>
        {[['🦺', 'Seguridad', 96.2], ['💲', 'Costos', 97.0], ['⚙️', 'Productividad', 97.5]].map(([ic, l, at]) => (
          <div key={l as string} style={{width: 280, background: C.panel, border: `3px solid ${UP}`, borderRadius: 24, padding: '18px 10px', textAlign: 'center', transform: `scale(${pop(t, at as number, 0.4)})`}}>
            <div style={{fontSize: 70}}>{ic}</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white}}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 740, left: 150, right: 150, display: 'flex', alignItems: 'center', gap: 30, opacity: r(t, 98.4, 98.8)}}>
        <svg width={240} height={240} viewBox="-120 -120 240 240">
          <circle r={90} fill="none" stroke={C.line} strokeWidth={44} />
          <circle r={90} fill="none" stroke={C.gold} strokeWidth={44} pathLength={100} strokeDasharray={`${pie} 100`} transform="rotate(-90)" />
          <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={C.white}>{Math.round(pie)}%</text>
        </svg>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.white, lineHeight: 1.15}}>de sus costos son <span style={{color: C.gold}}>contratos con terceros</span> que serán revisados</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 9. litio ----------
const Litio: React.FC<{t: number}> = ({t}) => {
  const cam = {cx: 700, cy: 450, z: interpolate(t, [103.2, 105.0], [1.4, 4.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: INOUT})};
  const [sx, sy] = scr(cam, P.salar);
  return (
    <AbsoluteFill>
      <MapNorth cam={cam}>
        <g opacity={r(t, 104.6, 105.2)}>
          {Array.from({length: 12}).map((_, i) => {
            const row = Math.floor(i / 4), col = i % 4, w = 60 + random('pw' + i) * 30;
            return <rect key={i} x={sx - 150 + col * 78} y={sy - 90 + row * 64} width={w} height={48} rx={6} fill={[LI, '#3fb6b0', '#a6e8df'][i % 3]} opacity={0.85} />;
          })}
        </g>
        <MPin x={sx + 170} y={sy - 120} label="SALAR DE ATACAMA" t={t} at={104.8} side="l" color={LI} size={30} />
      </MapNorth>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', opacity: r(t, 103.25, 103.6)}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 5}}>LA GRAN APUESTA</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 96, color: LI, lineHeight: 1}}>LITIO</div>
      </div>
      <Card t={t} at={106.0} x={130} y={1010} w={820} border={LI}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.white}}>NovaAndino Litio</div>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted}}>CODELCO + SQM</div>
          </div>
          <div style={{textAlign: 'right', opacity: r(t, 107.9, 108.2)}}>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 56, color: LI}}>2031</div>
            <div style={{fontFamily: MONO, fontSize: 20, color: C.white}}>Codelco toma el control</div>
          </div>
        </div>
      </Card>
    </AbsoluteFill>
  );
};

// ---------- 10. CTA ----------
const Cta: React.FC<{t: number}> = ({t}) => {
  const sel = t > 114.0 ? Math.floor((t - 114.0) * 1.6) % 2 : -1;
  const btn = pop(t, 116.0, 0.5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center'}}><Brand s={0.8} /></div>
      <div style={{position: 'absolute', top: 360, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 86, color: C.white, lineHeight: 1.03, opacity: r(t, 112.55, 112.9)}}>
        ¿Puede<br /><span style={{color: C.gold}}>recuperarse?</span>
      </div>
      <div style={{position: 'absolute', top: 620, width: '100%', display: 'flex', justifyContent: 'center', gap: 40}}>
        {['SÍ', 'NO'].map((l, i) => (
          <div key={l} style={{width: 300, height: 180, borderRadius: 30, border: `5px solid ${i ? DOWN : UP}`, background: sel === i ? (i ? DOWN : UP) : C.panel, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.white, transform: `scale(${pop(t, 113.4 + i * 0.15, 0.4) * (sel === i ? 1.05 : 1)})`}}>{l}</div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 870, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted, opacity: r(t, 115.3, 115.6)}}>💬 Te leo en comentarios</div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 980, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: '18px 46px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>SÍGUEME · ECONOMÍA EN SIMPLE</div>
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
      <Scene t={t} span={S.hist}><Hist t={t} /></Scene>
      <Scene t={t} span={S.prod}><Prod t={t} /></Scene>
      <Scene t={t} span={S.fin}><Fin t={t} /></Scene>
      <Scene t={t} span={S.caus}><Caus t={t} /></Scene>
      <Scene t={t} span={S.gob}><Gob t={t} /></Scene>
      <Scene t={t} span={S.metas}><Metas t={t} /></Scene>
      <Scene t={t} span={S.plan}><Plan t={t} /></Scene>
      <Scene t={t} span={S.litio}><Litio t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} data={caps} />
      <div style={{position: 'absolute', top: 120, left: 50, fontFamily: MONO, fontWeight: 800, fontSize: 24, color: CU2, opacity: 0.9}}>● CODELCO HOY</div>
      <div style={{position: 'absolute', top: 120, right: 50, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.muted, opacity: 0.85}}>Datos al 2 dic 2026</div>
    </AbsoluteFill>
  );
};

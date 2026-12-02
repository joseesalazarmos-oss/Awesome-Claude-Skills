import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, Medallion, SERIF, Scene, pop, r} from './ui';
import {Big, Calendar, Candle, Chalkboard, ChileMap, Drift, M, Person, Pin, SchoolIcon, Ship, lerpCam, rnd, scr} from './kit';
import caps from './captions2.json';

export const D2 = 55.4;
const S = {hook: [0, 5.5], chillan: [5.5, 13.0], corfo: [13.0, 20.3], winni: [20.3, 28.1], ant: [28.1, 33.2], esc: [33.2, 39.4], muerte: [39.4, 49.1], cta: [49.1, D2]};

const shakeAt = (t: number, a: number, b: number, amp: number) => (t > a && t < b ? Math.sin(t * 73) * amp * r(t, a, b, 1, 0) : 0);

// ---------- 1. gancho: un mes y el terremoto ----------
const CRACKS = ['M540 0 L500 180 L590 380 L470 560 L560 760', 'M0 900 L220 860 L320 960 L520 920', 'M1080 700 L860 760 L780 660 L590 720', 'M200 1300 L330 1150 L300 1020 L420 960'];
const Hook: React.FC<{t: number}> = ({t}) => {
  const flip = r(t, 0.5, 1.2, 0, 1, INOUT);
  const quake = t > 1.85;
  const sx = shakeAt(t, 1.85, 5.2, 26), sy = shakeAt(t + 0.37, 1.85, 5.2, 18);
  const seis = Array.from({length: 120}).map((_, i) => {
    const x = 60 + i * 8, amp = quake ? Math.exp(-Math.pow((i - 60 - (t - 1.9) * 25) / 22, 2)) * 120 * r(t, 1.85, 2.3) : 0;
    return `${i ? 'L' : 'M'}${x} ${1180 + Math.sin(i * 1.9 + t * 40) * (4 + amp) * (0.5 + rnd('s' + i) * 0.5)}`;
  }).join(' ');
  return (
    <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
      <Big t={t} at={-0.5} y={230} size={96}>LLEVABA <span style={{color: C.gold}}>1 MES</span><br />EN EL PODER</Big>
      <Calendar x={540} y={520} month={flip < 0.5 ? 'DIC 1938' : 'ENE 1939'} day="24" s={1.1} note={flip < 0.5 ? 'asume' : ''} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 520, height: 300, transform: `rotateX(${Math.sin(flip * Math.PI) * 70}deg)`, transformOrigin: '540px 0px', pointerEvents: 'none'}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={60} y={1060} width={960} height={240} rx={18} fill="rgba(10,20,48,.8)" stroke={C.line} strokeWidth={3} opacity={r(t, 1.7, 1.9)} />
        <path d={seis} fill="none" stroke={C.red} strokeWidth={4} opacity={r(t, 1.7, 1.9)} />
        {quake && CRACKS.map((d, i) => <path key={i} d={d} fill="none" stroke="#000" strokeWidth={7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - r(t, 1.95 + i * 0.15, 2.4 + i * 0.15)} opacity={0.75} />)}
      </svg>
      {t > 3.0 && (
        <div style={{position: 'absolute', top: 860, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${interpolate(t, [3.0, 3.2], [1.4, 1], {extrapolateRight: 'clamp'})}) rotate(-2deg)`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: '14px 30px', borderRadius: 14, textAlign: 'center', lineHeight: 1.05}}>EL TERREMOTO MÁS<br />MORTÍFERO DE CHILE</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2. Chillán ----------
const CH_CAM: [number, {cx: number; cy: number; z: number}][] = [[5.5, {cx: 540, cy: 960, z: 0.75}], [7.2, {cx: 508, cy: 880, z: 4.2}], [9.8, {cx: 508, cy: 885, z: 4.6}]];
const City: React.FC<{t: number}> = ({t}) => {
  const bs = Array.from({length: 9}).map((_, i) => ({x: 90 + i * 104, w: 80 + rnd('w' + i) * 30, h: 160 + rnd('h' + i) * 220, at: 10.0 + rnd('a' + i) * 1.6, dir: rnd('d' + i) > 0.5 ? 1 : -1}));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', filter: 'saturate(.4)'}}>
      <rect x={0} y={1110} width={1080} height={10} fill="#6b6155" />
      {bs.map((b, i) => {
        const f = r(t, b.at, b.at + 0.7, 0, 1, Easing.in(Easing.quad));
        return (
          <g key={i} transform={`translate(${b.x + b.dir * f * 30} ${1110 + f * 40}) rotate(${b.dir * f * 22})`} opacity={1 - f * 0.85}>
            <rect x={0} y={-b.h} width={b.w} height={b.h} fill={i % 2 ? '#c8bba3' : '#b3a68f'} />
            {Array.from({length: Math.floor(b.h / 60)}).map((_, k) => <rect key={k} x={14} y={-b.h + 20 + k * 60} width={b.w - 28} height={26} fill="#5d5547" />)}
            {f > 0 && <path d={`M${b.w * 0.3} ${-b.h} L${b.w * 0.6} ${-b.h * 0.6} L${b.w * 0.4} ${-b.h * 0.3}`} stroke="#222" strokeWidth={4} fill="none" />}
          </g>
        );
      })}
      {bs.map((b, i) => {
        const c = r(t, b.at + 0.3, b.at + 2.2);
        if (c <= 0) return null;
        return <ellipse key={'d' + i} cx={b.x + b.w / 2} cy={1100 - c * 80} rx={60 + c * 90} ry={30 + c * 50} fill="#a89a85" opacity={(1 - c) * 0.6} />;
      })}
    </svg>
  );
};
const Chillan: React.FC<{t: number}> = ({t}) => {
  const cam = lerpCam(t, CH_CAM);
  const [x, y] = scr(cam, M.chile.places.chillan);
  const city = t >= 9.6;
  return (
    <AbsoluteFill>
      {!city && (
        <AbsoluteFill style={{opacity: r(t, 9.3, 9.6, 1, 0)}}>
          <ChileMap cam={cam}>
            {[0, 1, 2, 3].map((i) => { const c = ((t - 5.6) * 0.6 + i / 4) % 1; return t > 6 ? <circle key={i} cx={x} cy={y} r={c * 520} fill="none" stroke={C.red} strokeWidth={6 * (1 - c)} opacity={1 - c} /> : null; })}
            <Pin x={x} y={y} label="CHILLÁN" t={t} at={5.7} color={C.red} side="r" size={40} />
          </ChileMap>
          <Calendar x={540} y={230} month="ENE 1939" day="24" s={pop(t, 6.3, 0.45)} />
        </AbsoluteFill>
      )}
      {city && (
        <AbsoluteFill style={{opacity: r(t, 9.6, 9.9), transform: `translateX(${shakeAt(t, 9.9, 11.8, 10)}px)`}}>
          <City t={t} />
          <Big t={t} at={9.9} y={300} size={110} color={C.white}>CHILLÁN</Big>
          <Chip t={t} at={10.1} y={520} bg={'#3a3f4d'} size={46}>MILES DE MUERTOS</Chip>
          <Chip t={t} at={11.3} y={610} bg={'#3a3f4d'} size={40}>UNA CIUDAD EN RUINAS</Chip>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3. Corfo ----------
const Gear: React.FC<{t: number}> = ({t}) => (
  <svg width={420} height={420} viewBox="-210 -210 420 420">
    <g transform={`rotate(${t * 40})`}>
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={-26} y={-200} width={52} height={70} rx={8} fill={C.gold} transform={`rotate(${i * 30})`} />)}
      <circle r={150} fill={C.gold} />
      <circle r={110} fill={C.bg} />
    </g>
    <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.white}>CORFO</text>
    <text y={74} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={30} fill={C.gold}>1939</text>
  </svg>
);
const Industry: React.FC<{k: string; t: number}> = ({k, t}) => (
  <svg width={260} height={240} viewBox="-130 -200 260 240">
    {k === 'endesa' && <g>
      <path d="M-120 30 L-80 -110 L80 -110 L120 30Z" fill="#8b93a8" />
      <path d="M-70 -90 L70 -90 L60 -60 L-60 -60Z" fill="#5a6ea8" />
      {[0, 1, 2].map((i) => <rect key={i} x={-60 + i * 50} y={-50} width={20} height={70} fill="#c9e3ff" opacity={0.5 + 0.5 * Math.sin(t * 8 + i)} />)}
      <path d={`M60 -190 l-26 60h22l-16 50 44-70h-22l18-40z`} fill={C.gold} />
    </g>}
    {k === 'enap' && <g>
      <path d="M-60 30 L0 -170 L60 30" fill="none" stroke="#c9cfdf" strokeWidth={8} />
      <path d="M-42 -30 L42 -30 M-26 -90 L26 -90" stroke="#c9cfdf" strokeWidth={6} />
      <ellipse cx={0} cy={-185} rx={14 + Math.sin(t * 12) * 3} ry={26} fill="#ff8a3d" />
      <rect x={-110} y={10} width={220} height={22} fill="#5b6479" />
    </g>}
    {k === 'cap' && <g>
      <rect x={-110} y={-80} width={150} height={110} fill="#8b93a8" />
      <rect x={60} y={-170} width={34} height={200} fill="#5b6479" />
      {[0, 1, 2].map((i) => { const c = (t * 0.6 + i / 3) % 1; return <circle key={i} cx={77 - c * 20} cy={-180 - c * 60} r={10 + c * 20} fill="#8b93a8" opacity={(1 - c) * 0.6} />; })}
      <path d="M-90 -20 Q-35 -60 20 -20 L20 10 L-90 10Z" fill="#ff8a3d" opacity={0.6 + 0.4 * Math.sin(t * 5)} />
    </g>}
  </svg>
);
const Corfo: React.FC<{t: number}> = ({t}) => {
  const ind: [string, string, string, number][] = [['endesa', 'ENDESA', '1944', 17.95], ['enap', 'ENAP', '1950', 18.65], ['cap', 'CAP', '1946', 19.2]];
  const g = pop(t, 15.6, 0.55);
  const up = r(t, 16.6, 17.2, 0, 1, INOUT);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 78, color: C.white, opacity: r(t, 13.05, 13.4)}}>PARA LEVANTAR EL PAÍS</div>
      <Medallion x={540} y={480} R={90} initials="PAC" s={pop(t, 14.4, 0.45) * (1 - up)} />
      <div style={{position: 'absolute', left: 330, top: interpolate(up, [0, 1], [560, 340]), transform: `scale(${g * interpolate(up, [0, 1], [1, 0.75])})`, transformOrigin: '210px 210px'}}><Gear t={t} /></div>
      <div style={{position: 'absolute', top: 790, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.muted, letterSpacing: 4, opacity: r(t, 16.9, 17.2)}}>DESPUÉS IMPULSÓ</div>
      <div style={{position: 'absolute', top: 850, width: '100%', display: 'flex', justifyContent: 'center', gap: 10}}>
        {ind.map(([k, l, y, at]) => {
          const p = r(t, at, at + 0.45, 0, 1, Easing.out(Easing.back(1.4)));
          return (
            <div key={k} style={{textAlign: 'center', width: 320, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 140}px)`}}>
              <Industry k={k} t={t} />
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white}}>{l}</div>
              <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.gold}}>{y}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4. Winnipeg ----------
const ROUTE = (M.world.route as string).split(/[ML]/).filter(Boolean).map((s) => s.trim().split(' ').map(Number)) as [number, number][];
const LENS = ROUTE.map((p, i) => (i ? Math.hypot(p[0] - ROUTE[i - 1][0], p[1] - ROUTE[i - 1][1]) : 0));
const TOT = LENS.reduce((a, b) => a + b, 0);
const alongRoute = (k: number): [number, number, number] => {
  let d = Math.max(0, Math.min(1, k)) * TOT;
  for (let i = 1; i < ROUTE.length; i++) {
    if (d <= LENS[i]) { const u = d / LENS[i]; const [a, b] = [ROUTE[i - 1], ROUTE[i]]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    d -= LENS[i];
  }
  const l = ROUTE[ROUTE.length - 1]; return [l[0], l[1], 0];
};
const Winni: React.FC<{t: number}> = ({t}) => {
  const k = r(t, 20.6, 23.0, 0, 1, Easing.inOut(Easing.quad));
  const [sx, sy, ang] = alongRoute(k);
  const shown = Math.max(2, Math.ceil(k * (ROUTE.length - 1)) + 1);
  const path = ROUTE.slice(0, shown).map((p, i) => (i === shown - 1 && k < 1 ? [sx, sy] : p)).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const n = Math.round(r(t, 23.2, 24.6, 0, 2000, Easing.out(Easing.cubic)));
  const P = M.world.places;
  return (
    <AbsoluteFill>
      <Drift t={t} a={20.3} b={28.1} from={1} to={1.05} oy={800}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <defs><pattern id="wv2" width={40} height={22} patternUnits="userSpaceOnUse"><path d="M0 11q10-8 20 0t20 0" fill="none" stroke="#1b2c5c" strokeWidth={2} /></pattern></defs>
          <rect x={0} y={360} width={1080} height={960} fill="url(#wv2)" opacity={0.6} />
          {(M.world.countries as {n: string; d: string}[]).map((c) => <path key={c.n} d={c.d} fill={c.n === 'Chile' ? '#2a4a92' : c.n === 'Spain' ? '#6b2a2a' : '#1a2a55'} stroke={c.n === 'Chile' ? C.gold : '#2a3b6e'} strokeWidth={c.n === 'Chile' ? 2.5 : 1.2} />)}
          <path d={path} fill="none" stroke={C.gold} strokeWidth={5} strokeDasharray="14 10" />
          {k > 0 && <Ship x={sx} y={sy} s={0.42} rot={(ang * 180) / Math.PI} smoke={k < 1 ? 1 : 0} t={t} />}
          <Pin x={P.pauillac[0]} y={P.pauillac[1]} label="FRANCIA" t={t} at={20.5} side="l" color={C.white} size={30} />
          <Pin x={P.panama[0]} y={P.panama[1]} label="PANAMÁ" t={t} at={21.9} side="r" color={C.white} size={28} />
          <Pin x={P.valparaiso[0]} y={P.valparaiso[1]} label="VALPARAÍSO" t={t} at={22.95} side="r" color={C.gold} size={34} />
        </svg>
      </Drift>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', opacity: r(t, 20.35, 20.7)}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.muted, letterSpacing: 5}}>1939 · EL BARCO</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 104, color: C.white, lineHeight: 1}}>Winnipeg</div>
      </div>
      {t > 23.1 && (
        <div style={{position: 'absolute', left: 560, top: 1000, width: 440, background: C.white, borderRadius: 22, padding: '16px 22px', transform: `scale(${pop(t, 23.15, 0.45)})`, boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.red, lineHeight: 1}}>+{n.toLocaleString('es-CL')}</div>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.bg}}>refugiados españoles</div>
          <svg width={396} height={50} viewBox="0 0 396 50">{Array.from({length: 18}).map((_, i) => <g key={i} opacity={r(t, 23.3 + i * 0.06, 23.4 + i * 0.06)}><Person x={12 + i * 21.5} y={50} s={0.55} c={C.bg} /></g>)}</svg>
        </div>
      )}
      {t > 26.4 && (
        <div style={{position: 'absolute', left: 60, top: 1120, background: C.gold, borderRadius: 18, padding: '12px 22px', transform: `scale(${pop(t, 26.45, 0.45)})`}}>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 22, color: C.bg}}>GESTIÓN DE</div>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 52, color: C.bg, lineHeight: 1}}>Pablo Neruda</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5. Antártica ----------
const Ant: React.FC<{t: number}> = ({t}) => {
  const w = r(t, 29.8, 31.2, 0, 1, INOUT);
  const A = M.ant;
  return (
    <AbsoluteFill>
      <Drift t={t} a={28.1} b={33.2} from={1.08} to={1} oy={900}>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <defs>
            <pattern id="hatch" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={9} height={18} fill={C.red} opacity={0.55} /></pattern>
            <clipPath id="sweep"><circle cx={A.pole[0]} cy={A.pole[1]} r={w * 900} /></clipPath>
          </defs>
          <g transform="translate(0 -290)">
            <rect x={0} y={400} width={1080} height={1120} fill="#0f1d44" opacity={0.5} />
            <path d={A.graticule} fill="none" stroke="#22346a" strokeWidth={1.5} />
            <path d={A.countries.argentina} fill="#16244a" stroke="#2a3b6e" strokeWidth={2} />
            <path d={A.countries.chile} fill="#2a4a92" stroke={C.gold} strokeWidth={2.5} />
            <path d={A.countries.antarctica} fill="#e6eef8" stroke="#b9c7dc" strokeWidth={2} />
            <g clipPath="url(#sweep)"><path d={A.wedge} fill="url(#hatch)" stroke={C.red} strokeWidth={5} /></g>
            <circle cx={A.pole[0]} cy={A.pole[1]} r={9} fill={C.bg} />
            <text x={A.pole[0]} y={A.pole[1] + 44} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={28} fill={C.bg}>POLO SUR</text>
            {[[A.m53, '53° O', 'start'], [A.m90, '90° O', 'end']].map(([p, l, an]: any) => (
              <text key={l} x={p[0] + (an === 'start' ? 16 : -16)} y={p[1] - 12} textAnchor={an} fontFamily={MONO} fontWeight={800} fontSize={34} fill={C.white} opacity={r(t, 29.9, 30.3)}
                style={{paintOrder: 'stroke'}} stroke={C.bg} strokeWidth={7}>{l}</text>
            ))}
          </g>
        </svg>
      </Drift>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', opacity: r(t, 28.15, 28.5)}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.gold, lineHeight: 1}}>1940</div>
      </div>
      <Chip t={t} at={30.9} y={1270} bg={C.red} size={40}>TERRITORIO CHILENO ANTÁRTICO</Chip>
    </AbsoluteFill>
  );
};

// ---------- 6. Gobernar es educar ----------
const SCH = (() => {
  const keys = ['arica', 'iquique', 'antofagasta', 'copiapo', 'laserena', 'ovalle', 'valparaiso', 'santiago', 'rancagua', 'talca', 'chillan', 'concepcion', 'losangeles', 'temuco', 'valdivia', 'osorno', 'puertomontt', 'coyhaique', 'puntaarenas'];
  const pts: [number, number][] = [];
  keys.forEach((k, i) => {
    const p = M.chile.places[k]; pts.push(p);
    if (i < keys.length - 1) { const q = M.chile.places[keys[i + 1]]; pts.push([(p[0] + q[0]) / 2 + 8, (p[1] + q[1]) / 2]); }
  });
  return pts;
})();
const Esc: React.FC<{t: number}> = ({t}) => {
  const mapOn = t >= 36.2;
  const cam = {cx: 540, cy: 990, z: 0.66 + r(t, 36.2, 39.4) * 0.04};
  const n = Math.round(r(t, 36.5, 38.5, 0, 300, Easing.out(Easing.quad)));
  return (
    <AbsoluteFill>
      {!mapOn && <AbsoluteFill style={{opacity: r(t, 35.9, 36.2, 1, 0)}}><Chalkboard id="b2" t={t} at={33.25} lines={[['Gobernar', 34.45], ['es educar', 34.95]]} y={560} h={420} /></AbsoluteFill>}
      {mapOn && (
        <AbsoluteFill style={{opacity: r(t, 36.2, 36.5)}}>
          <ChileMap cam={cam}>
            {SCH.map((p, i) => { const [x, y] = scr(cam, p); const pp = pop(t, 36.5 + i * 0.05, 0.35); return pp > 0 ? <SchoolIcon key={i} x={x + (i % 2 ? 40 : -40)} y={y} s={0.8 * pp} /> : null; })}
          </ChileMap>
          <div style={{position: 'absolute', left: 60, top: 760, width: 330, background: C.white, borderRadius: 22, padding: '16px 20px', transform: `scale(${pop(t, 36.7, 0.45)})`}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted}}>ESCUELAS NUEVAS</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.bg, lineHeight: 1}}>CIENTOS</div>
          </div>
        </AbsoluteFill>
      )}
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.gold, letterSpacing: 5, opacity: r(t, 33.3, 33.6)}}>CUMPLIÓ SU LEMA</div>
    </AbsoluteFill>
  );
};

// ---------- 7. la muerte ----------
const Muerte: React.FC<{t: number}> = ({t}) => {
  const bar = r(t, 44.5, 45.4, 0, 1, INOUT);
  const crowd = t >= 45.9;
  return (
    <AbsoluteFill style={{filter: 'saturate(.3)'}}>
      {!crowd && (
        <AbsoluteFill style={{opacity: r(t, 45.6, 45.9, 1, 0)}}>
          <Medallion x={540} y={450} R={115} initials="PAC" tone="#1c2440" s={pop(t, 39.45, 0.5)} />
          <div style={{position: 'absolute', top: 610, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white, opacity: r(t, 39.9, 40.3)}}>TUBERCULOSIS</div>
          <Calendar x={540} y={720} month="NOV 1941" day="25" s={pop(t, 41.95, 0.45)} />
          <div style={{position: 'absolute', left: 120, top: 1040, width: 840, opacity: r(t, 44.3, 44.6)}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.muted, marginBottom: 10}}>MANDATO 1938 – 1944</div>
            <div style={{height: 40, borderRadius: 20, background: C.line, overflow: 'hidden', position: 'relative'}}>
              <div style={{height: '100%', width: `${bar * 50}%`, background: C.gold}} />
              <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 4, background: C.white, opacity: bar}} />
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.muted, marginTop: 8}}><span>1938</span><span style={{color: C.white, opacity: bar}}>1941</span><span>1944</span></div>
          </div>
        </AbsoluteFill>
      )}
      {crowd && (
        <AbsoluteFill style={{opacity: r(t, 45.9, 46.3)}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <Candle t={t} x={540} y={560} s={0.9} />
            {Array.from({length: 70}).map((_, i) => {
              const row = Math.floor(i / 14), col = i % 14;
              const x = 30 + col * 75 + (row % 2) * 37, y = 1000 + row * 52;
              return <g key={i} opacity={r(t, 46.0 + (row * 14 + (col % 7)) * 0.02, 46.4 + (row * 14 + (col % 7)) * 0.02)}><Person x={x} y={y} s={1 + row * 0.12} c={['#9aa3b8', '#b8bfd0', '#d5d9e4', '#e9ecf3', '#f5f3ee'][row]} /></g>;
            })}
          </svg>
          <div style={{position: 'absolute', top: 840, width: '100%', textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 50, color: C.white, opacity: r(t, 46.4, 46.9)}}>
            Pedro Aguirre Cerda<br /><span style={{fontFamily: MONO, fontStyle: 'normal', fontSize: 32, color: C.muted}}>1879 – 1941</span>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 8. CTA ----------
const ROW = ['MBE', 'AA', 'CI', 'JMB', 'PAC', '?'];
const Cta: React.FC<{t: number}> = ({t}) => {
  const btn = pop(t, 52.3, 0.5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.04, color: C.white, padding: '0 70px', opacity: r(t, 49.15, 49.5)}}>
        ¿Qué presidente quieres que <span style={{color: C.gold}}>cuente ahora?</span>
      </div>
      {ROW.map((ini, i) => (
        <Medallion key={i} x={140 + i * 160} y={640} R={ini === '?' ? 76 : 66} initials={ini} sash={false} tone={ini === '?' ? '#7a1d16' : C.panel} s={pop(t, 49.6 + i * 0.12, 0.4)} />
      ))}
      <div style={{position: 'absolute', top: 800, left: 140, right: 140, background: C.white, borderRadius: 30, padding: '22px 30px', opacity: r(t, 51.8, 52.1), display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{width: 56, height: 56, borderRadius: 28, background: C.red}} />
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.bg}}>Te leo en comentarios{'.'.repeat(1 + (Math.floor(t * 3) % 3))}</div>
      </div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 960, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 52, padding: '18px 50px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>
            SÍGUEME · HISTORIA DE CHILE
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Parte2: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Audio src={staticFile('mix2.wav')} />
      <Background t={t} />
      <Scene t={t} span={S.hook} first><Hook t={t} /></Scene>
      <Scene t={t} span={S.chillan}><Chillan t={t} /></Scene>
      <Scene t={t} span={S.corfo}><Corfo t={t} /></Scene>
      <Scene t={t} span={S.winni}><Winni t={t} /></Scene>
      <Scene t={t} span={S.ant}><Ant t={t} /></Scene>
      <Scene t={t} span={S.esc}><Esc t={t} /></Scene>
      <Scene t={t} span={S.muerte}><Muerte t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} data={caps} />
      <div style={{position: 'absolute', top: 60, right: 50, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.gold, border: `3px solid ${C.gold}`, borderRadius: 999, padding: '6px 18px'}}>PARTE 2/2</div>
    </AbsoluteFill>
  );
};

import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, MONO, Medallion, SERIF, Scene, pop, r} from './ui';
import caps from './captions.json';

export const FPS = 30;
export const DURATION_S = 66.5;
const S = {hook: [0, 7.3], paro: [7.3, 13.5], acu: [13.5, 31.2], ley: [31.2, 37.4], hist: [37.4, 57.7], cta: [57.7, DURATION_S]};
const DOWN = '#e5484d', UP = '#3ecf8e', FUEL = '#f2a33a';

// ---------- piezas ----------
const Title: React.FC<{t: number; at: number; kicker: string; title: React.ReactNode; y?: number; size?: number}> = ({t, at, kicker, title, y = 210, size = 76}) => {
  const o = r(t, at, at + 0.35);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`}}>
      <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 5}}>{kicker}</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color: C.white, lineHeight: 1.02, letterSpacing: -1.5}}>{title}</div>
    </div>
  );
};
const Source: React.FC<{t: number; at: number; children: React.ReactNode; y?: number}> = ({t, at, children, y = 1300}) => (
  <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 22, color: C.muted, opacity: r(t, at, at + 0.4) * 0.9, padding: '0 40px'}}>Fuente: {children}</div>
);

// camión de perfil (mira a la derecha), origen en la base de la rueda trasera
const Truck: React.FC<{color?: string; s?: number; wheel?: number}> = ({color = C.red, s = 1, wheel = 0}) => (
  <g transform={`scale(${s})`}>
    <rect x={-40} y={-150} width={300} height={120} rx={8} fill={C.panel} stroke={C.muted} strokeWidth={4} />
    <rect x={-40} y={-150} width={300} height={22} fill={color} opacity={0.85} />
    <path d="M268 -30 V-112 H330 L366 -72 V-30Z" fill={color} stroke="#00000055" strokeWidth={3} />
    <path d="M282 -100 H326 L352 -72 H282Z" fill="#9fc4ff" opacity={0.85} />
    <rect x={-46} y={-34} width={416} height={10} rx={4} fill="#1a1f33" />
    {[0, 50, 300].map((x) => (
      <g key={x} transform={`translate(${x} -6)`}>
        <circle r={26} fill="#11131c" stroke="#3a3f55" strokeWidth={4} />
        <g transform={`rotate(${wheel})`}><circle r={10} fill={C.muted} /><rect x={-2} y={-22} width={4} height={14} fill={C.muted} /></g>
      </g>
    ))}
    <circle cx={362} cy={-48} r={6} fill={C.gold} />
  </g>
);
const Barrier: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-130} width={14} height={130} fill={C.muted} /><rect x={196} y={-130} width={14} height={130} fill={C.muted} />
    <clipPath id="barr"><rect x={-30} y={-120} width={260} height={46} rx={6} /></clipPath>
    <g clipPath="url(#barr)">
      <rect x={-30} y={-120} width={260} height={46} fill={C.white} />
      {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${-30 + i * 40} -74 l30 -46 h20 l-30 46z`} fill={DOWN} />)}
    </g>
    <circle cx={0} cy={-140} r={12} fill={FUEL} opacity={0.9} /><circle cx={202} cy={-140} r={12} fill={FUEL} opacity={0.9} />
  </g>
);
const Pump: React.FC<{s?: number; c?: string}> = ({s = 1, c = FUEL}) => (
  <g transform={`scale(${s})`} fill="none" stroke={c} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
    <rect x={-50} y={-70} width={70} height={130} rx={8} /><rect x={-38} y={-56} width={46} height={34} rx={4} fill={c} opacity={0.35} />
    <path d="M20 -40 H38 L52 -24 V36 a10 10 0 0 0 20 0 V-6 L60 -26" /><path d="M-62 60 H32" />
  </g>
);
const Moneda: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`} fill="none" stroke={C.gold} strokeWidth={5} strokeLinejoin="round">
    <path d="M-220 80 V-30 H220 V80Z" fill={C.panel} />
    <path d="M-70 -30 V-70 H70 V-30" fill={C.panel} />
    <path d="M-40 -70 V-100 H40 V-70" fill={C.panel} /><path d="M0 -100 V-150" /><path d="M0 -150 h34 v18 h-34" fill={C.red} stroke="none" />
    {[-180, -130, -80, 80, 130, 180].map((x) => <rect key={x} x={x - 14} y={0} width={28} height={42} />)}
    {[-40, 0, 40].map((x) => <path key={x} d={`M${x - 14} 80 V20 a14 14 0 0 1 28 0 V80`} />)}
    <path d="M-240 80 H240" strokeWidth={7} />
  </g>
);
const Shield: React.FC<{s?: number; c?: string}> = ({s = 1, c = C.blue}) => (
  <g transform={`scale(${s})`} strokeLinejoin="round">
    <path d="M0 -70 L56 -48 V0 C56 40 28 62 0 74 C-28 62 -56 40 -56 0 V-48Z" fill={c} opacity={0.3} stroke={c} strokeWidth={8} />
    <path d="M-22 2 L-4 20 L26 -16" fill="none" stroke={C.white} strokeWidth={9} strokeLinecap="round" />
  </g>
);
const Drop: React.FC<{s?: number; c?: string}> = ({s = 1, c = FUEL}) => (
  <g transform={`scale(${s})`}>
    <path d="M0 -72 C30 -30 52 -2 52 26 a52 52 0 0 1 -104 0 C-52 -2 -30 -30 0 -72Z" fill={c} opacity={0.3} stroke={c} strokeWidth={8} />
    <text y={44} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.white}>D</text>
  </g>
);

// carretera con camiones que avanzan y se detienen ante la barrera
const Road: React.FC<{t: number; y: number; stopAt: number; t0: number; trucks?: number}> = ({t, y, stopAt, t0, trucks = 3}) => {
  const k = r(t, t0, stopAt, 0, 1, Easing.out(Easing.cubic));
  const dash = (t < stopAt ? (t - t0) * 260 : (stopAt - t0) * 260) % 120;
  return (
    <svg width={1080} height={420} style={{position: 'absolute', top: y, left: 0, overflow: 'visible'}}>
      <rect x={0} y={250} width={1080} height={150} fill="#141c33" />
      <rect x={0} y={250} width={1080} height={6} fill={C.muted} opacity={0.5} /><rect x={0} y={394} width={1080} height={6} fill={C.muted} opacity={0.5} />
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 120 - dash} y={322} width={60} height={8} fill={C.gold} opacity={0.7} />)}
      <Barrier x={840} y={360} s={0.9} />
      {Array.from({length: trucks}).map((_, i) => {
        const tx = 420 - i * 300 - 560 * (1 - k);
        return <g key={i} transform={`translate(${tx} 372)`}><Truck s={0.62} color={[C.red, C.blue, '#8a5cd6'][i % 3]} wheel={(t - t0) * 400 * (1 - k)} /></g>;
      })}
    </svg>
  );
};

// ---------- 1. gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center'}}>
      <span style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.bg, background: C.gold, padding: '8px 22px', borderRadius: 10, letterSpacing: 4}}>PARO DE CAMIONEROS · NOV 2026</span>
    </div>
    <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', transform: `scale(${1.06 - 0.06 * r(t, 0, 0.6)})`}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 230, color: UP, letterSpacing: -8, lineHeight: 1}}>−$142</div>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: C.white, opacity: r(t, 2.0, 2.4)}}>por litro de <span style={{color: FUEL}}>diésel</span></div>
    </div>
    <Road t={t} y={640} t0={0} stopAt={2.2} />
    <Chip t={t} at={0.15} x={540} y={1085} bg={DOWN} size={46}>🚧 3 DÍAS DE CORTES</Chip>
    {t > 5.05 && <div style={{position: 'absolute', top: 1175, width: '100%', textAlign: 'center', transform: `scale(${pop(t, 5.1, 0.4)})`}}>
      <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.bg, background: C.gold, padding: '10px 28px', borderRadius: 16}}>¿QUÉ CONSIGUIERON?</span></div>}
  </AbsoluteFill>
);

// ---------- 2. el paro ----------
const Paro: React.FC<{t: number}> = ({t}) => {
  const price = 1000 + r(t, 11.2, 12.4, 0, 42, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 300, borderRadius: 24, overflow: 'hidden', background: C.white, boxShadow: '0 16px 40px rgba(0,0,0,.4)', transform: `scale(${pop(t, 7.38, 0.45)}) rotate(-3deg)`}}>
          <div style={{background: DOWN, color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 34, textAlign: 'center', padding: '8px 0', letterSpacing: 4}}>NOVIEMBRE</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.bg, textAlign: 'center', lineHeight: 1.1}}>10</div>
          <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.bg, textAlign: 'center', paddingBottom: 10}}>MARTES · 2026</div>
        </div>
      </div>
      <Road t={t} y={500} t0={8.4} stopAt={10.0} />
      <div style={{position: 'absolute', top: 980, left: 130, right: 130, display: 'flex', alignItems: 'center', gap: 36, opacity: r(t, 10.6, 10.9), transform: `translateY(${(1 - r(t, 10.6, 11.0)) * 30}px)`}}>
        <svg width={170} height={170} viewBox="-85 -85 170 170"><Pump s={1} /></svg>
        <div>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.muted}}>ALZA DEL DIÉSEL (POR LITRO)</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 110, color: DOWN, lineHeight: 1}}>+${Math.round(price - 1000)}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3. el acuerdo ----------
const ITEMS: [number, string, React.ReactNode, string][] = [
  [19.08, '1', <>Revertir el alza<div style={{fontSize: 32, color: C.muted, fontWeight: 700}}>−$42 diésel · −$39 bencinas</div></>, UP],
  [21.27, '2', <><span style={{color: UP}}>−$100</span> extra por litro de diésel</>, UP],
  [24.46, '3', <>Techo a los combustibles <span style={{color: C.gold}}>hasta 2027</span></>, C.gold],
  [28.14, '4', <>Más devolución del <span style={{color: C.gold}}>impuesto específico</span></>, C.gold],
];
const Acuerdo: React.FC<{t: number}> = ({t}) => {
  const lift = r(t, 18.6, 19.2, 0, 1, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 205 - lift * 30, width: '100%', textAlign: 'center', opacity: r(t, 13.55, 13.9)}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 5}}>JUEVES 12 DE NOVIEMBRE</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84 - lift * 14, color: C.white, letterSpacing: -1.5}}>EL <span style={{color: C.gold}}>ACUERDO</span></div>
      </div>
      {/* fase 1: La Moneda + gremios */}
      <div style={{opacity: 1 - lift}}>
        <svg width={1080} height={420} style={{position: 'absolute', top: 420}} viewBox="-540 -230 1080 420">
          <g transform={`scale(${0.85 + 0.15 * pop(t, 14.6, 0.5)})`}><Moneda s={1.3} /></g>
        </svg>
        <div style={{position: 'absolute', top: 800, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.gold, letterSpacing: 5, opacity: r(t, 14.7, 15.0)}}>LA MONEDA</div>
        <Chip t={t} at={15.45} x={540} y={900} bg={C.blue} size={38}>🏛️ GOBIERNO</Chip>
        <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.gold, opacity: r(t, 15.85, 16.1)}}>🤝</div>
        <Chip t={t} at={16.39} x={540} y={1110} bg={C.red} size={36}>🚛 FUERZA DEL NORTE</Chip>
        <Chip t={t} at={17.25} x={540} y={1205} bg={C.red} size={36}>🚛 CAMIONEROS CENTRO SUR</Chip>
      </div>
      {/* fase 2: cuatro puntos */}
      {t > 18.9 && ITEMS.map(([at, n, txt, c], i) => {
        const p = pop(t, at - 0.05, 0.45);
        if (p <= 0) return null;
        const active = t < (ITEMS[i + 1]?.[0] ?? 31.2) - 0.1;
        return (
          <div key={n} style={{position: 'absolute', left: 80, right: 80, top: 360 + i * 222, height: 190, display: 'flex', alignItems: 'center', gap: 30, padding: '0 34px',
            background: C.panel, border: `4px solid ${active ? c : C.line}`, borderRadius: 28, transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(0,0,0,.35)'}}>
            <div style={{width: 110, height: 110, borderRadius: 999, background: c, color: C.bg, fontFamily: FONT, fontWeight: 900, fontSize: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{n}</div>
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 46, color: C.white, lineHeight: 1.12}}>{txt}</div>
          </div>
        );
      })}
      {t > 23.0 && t < 24.4 && <Chip t={t} at={23.1} x={540} y={899} bg={UP} fg={C.bg} size={50}>DIÉSEL: TOTAL ≈ −$142</Chip>}
    </AbsoluteFill>
  );
};

// ---------- 4. ley y costo ----------
const Ley: React.FC<{t: number}> = ({t}) => {
  const pts: [string, string, number][] = [['12 NOV', 'Acuerdo', 31.3], ['16 NOV', 'Congreso\naprueba', 31.9], ['19 NOV', 'Rige la\nrebaja', 32.6]];
  const line = r(t, 31.3, 33.0, 0, 1, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Title t={t} at={31.25} kicker="CONGRESO NACIONAL" title={<>LEY EN <span style={{color: C.gold}}>4 DÍAS</span></>} />
      <div style={{position: 'absolute', top: 520, left: 160, width: 760 * line, height: 10, background: C.gold, borderRadius: 6}} />
      {pts.map(([d, l, at], i) => (
        <div key={d} style={{position: 'absolute', top: 470, left: 160 + i * 380 - 90, width: 180, textAlign: 'center', transform: `scale(${pop(t, at, 0.4)})`}}>
          <div style={{width: 64, height: 64, margin: '0 auto', borderRadius: 999, background: i === 2 ? UP : C.gold, border: `8px solid ${C.bg}`}} />
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.white, marginTop: 14}}>{d}</div>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.muted, whiteSpace: 'pre-line', lineHeight: 1.1}}>{l}</div>
        </div>
      ))}
      <div style={{position: 'absolute', top: 860, left: 140, right: 140, background: C.panel, border: `4px solid ${C.gold}`, borderRadius: 28, padding: '26px 30px', textAlign: 'center', transform: `scale(${pop(t, 34.1, 0.45)})`}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.muted, letterSpacing: 3}}>COSTO FISCAL ESTIMADO</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.gold, lineHeight: 1.05}}>≈ US$500 M</div>
        <div style={{fontFamily: MONO, fontSize: 24, color: C.muted}}>según Hacienda · 2026–2027</div>
      </div>
      <Source t={t} at={34.5}>El Mostrador, BioBioChile (nov. 2026)</Source>
    </AbsoluteFill>
  );
};

// ---------- 5. historia ----------
const ROWS: [number, string, string, string, React.ReactNode][] = [
  [39.6, '1972', 'SA', 'Allende', <>Paro de <b style={{color: C.gold}}>casi un mes</b></>],
  [44.1, '1973', 'SA', 'Allende', <>Paro <b style={{color: C.gold}}>hasta el golpe</b></>],
  [47.25, '2020', 'SP', 'Piñera', <>Urgencia a <b style={{color: C.gold}}>13 leyes</b> de seguridad</>],
  [52.3, '2022', 'GB', 'Boric', <>Diésel congelado + <b style={{color: C.gold}}>US$1.500 M</b> al Mepco</>],
  [56.75, '2026', 'JAK', 'Kast', <><b style={{color: UP}}>−$142</b> el litro de diésel</>],
];
const Hist: React.FC<{t: number}> = ({t}) => {
  const rail = r(t, 39.4, 57.0, 0, 1, Easing.linear);
  return (
    <AbsoluteFill>
      <Title t={t} at={37.45} kicker="PAROS DE CAMIONEROS" title={<>NO ES LA <span style={{color: C.gold}}>PRIMERA VEZ</span></>} size={70} />
      <div style={{position: 'absolute', left: 150, top: 410, width: 8, height: 870 * rail, background: `linear-gradient(${C.gold}, ${C.red})`, borderRadius: 4}} />
      {ROWS.map(([at, y, ini, who, txt], i) => {
        const p = pop(t, at - 0.1, 0.45);
        if (p <= 0) return null;
        const cur = t >= at - 0.1 && t < (ROWS[i + 1]?.[0] ?? 99) - 0.1;
        return (
          <div key={y} style={{position: 'absolute', left: 40, right: 50, top: 370 + i * 182, height: 170, display: 'flex', alignItems: 'center', gap: 26, opacity: cur ? 1 : 0.62}}>
            <div style={{width: 230, height: 170, position: 'relative', flexShrink: 0, transform: `scale(${p})`}}>
              <Medallion x={115} y={85} R={72} initials={ini} />
            </div>
            <div style={{transform: `translateX(${(1 - Math.min(1, p)) * 60}px)`}}>
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: cur ? C.gold : C.white, lineHeight: 1}}>{y} <span style={{fontSize: 34, color: C.muted, fontWeight: 700}}>· {who}</span></div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 38, color: C.white, marginTop: 6}}>{txt}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- 6. cierre ----------
const Cta: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', top: 230, width: '100%', display: 'flex', justifyContent: 'center', gap: 120}}>
      {[[57.85, 'DIÉSEL', <Drop s={1.5} />], [58.3, 'SEGURIDAD', <Shield s={1.5} />]].map(([at, l, ic]) => (
        <div key={l as string} style={{textAlign: 'center', transform: `scale(${pop(t, at as number, 0.45)})`}}>
          <svg width={240} height={240} viewBox="-120 -120 240 240">{ic as React.ReactNode}</svg>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white, letterSpacing: 2}}>{l as string}</div>
        </div>
      ))}
    </div>
    <div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', opacity: r(t, 59.0, 59.4)}}>
      <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 4}}>LAS DEMANDAS QUE MÁS SE REPITEN</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, color: C.gold, lineHeight: 1.1, transform: `scale(${pop(t, 60.0, 0.45) || 0.001})`}}>1972 → 2026</div>
    </div>
    {t > 61.1 && <div style={{position: 'absolute', top: 980, width: '100%', textAlign: 'center', transform: `scale(${pop(t, 61.2, 0.4)})`}}>
      <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.bg, background: C.gold, padding: '12px 30px', borderRadius: 16}}>¿QUÉ OPINAS DEL ACUERDO?</span></div>}
    <Chip t={t} at={63.05} x={540} y={1200} bg={C.red} size={44}>💬 COMENTA</Chip>
  </AbsoluteFill>
);

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Background t={t} />
      <Scene t={t} span={S.hook} first><Hook t={t} /></Scene>
      <Scene t={t} span={S.paro}><Paro t={t} /></Scene>
      <Scene t={t} span={S.acu}><Acuerdo t={t} /></Scene>
      <Scene t={t} span={S.ley}><Ley t={t} /></Scene>
      <Scene t={t} span={S.hist}><Hist t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} data={caps} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};

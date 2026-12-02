import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, Medallion, SERIF, Scene, pop, r} from './ui';
import caps from './captions.json';

export const FPS = 30;
export const DURATION_S = 118.3;
const S = {hook: [0, 11.6], gob: [11.6, 17.9], act: [17.9, 34.8], emp: [34.8, 44.8], pre: [44.8, 61.2], ext: [61.2, 71.9], ley: [71.9, 88.2], proy: [88.2, 107.2], fin: [107.2, DURATION_S]};
const DOWN = '#e5484d', UP = '#3ecf8e', NEU = '#3d7bff';
const fmt = (v: number, d = 1) => v.toFixed(d).replace('.', ',');

// ---------- piezas comunes ----------
const Title: React.FC<{t: number; at: number; kicker: string; title: React.ReactNode; y?: number}> = ({t, at, kicker, title, y = 210}) => {
  const o = r(t, at, at + 0.35);
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`}}>
      <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 5}}>{kicker}</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, lineHeight: 1.02, letterSpacing: -1.5}}>{title}</div>
    </div>
  );
};
const Source: React.FC<{t: number; at: number; children: React.ReactNode; y?: number}> = ({t, at, children, y = 1300}) => (
  <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 22, color: C.muted, opacity: r(t, at, at + 0.4) * 0.9}}>Fuente: {children}</div>
);
const Card: React.FC<{t: number; at: number; x: number; y: number; w: number; children: React.ReactNode; border?: string}> = ({t, at, x, y, w, children, border = C.line}) => {
  const p = pop(t, at, 0.45);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x, top: y, width: w, background: C.panel, border: `3px solid ${border}`, borderRadius: 26, padding: '18px 24px', transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(0,0,0,.35)'}}>{children}</div>;
};
const Big: React.FC<{v: number; d?: number; suffix?: string; color?: string; size?: number; sign?: boolean}> = ({v, d = 1, suffix = '%', color = C.white, size = 160, sign}) => (
  <span style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color, letterSpacing: -4, lineHeight: 1}}>{sign && v > 0 ? '+' : v < 0 ? '−' : ''}{fmt(Math.abs(v), d)}{suffix}</span>
);
const Arrow: React.FC<{up?: boolean; c: string; s?: number}> = ({up, c, s = 1}) => (
  <svg width={60 * s} height={70 * s} viewBox="0 0 60 70"><path d={up ? 'M30 4 L56 34 H40 V66 H20 V34 H4Z' : 'M30 66 L56 36 H40 V4 H20 V36 H4Z'} fill={c} /></svg>
);

// ---------- 1. gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const draw = r(t, 0.1, 3.4, 0, 1, Easing.inOut(Easing.quad));
  const pts = [[110, 520], [230, 500], [330, 560], [440, 610], [560, 690], [680, 760], [800, 800]];
  const n = Math.max(2, Math.ceil(draw * (pts.length - 1)) + 1);
  const d = pts.slice(0, n).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const q = t >= 8.1;
  const proj = r(t, 8.6, 10.2, 0, 1, INOUT);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 92, color: C.white, letterSpacing: -2, lineHeight: 1,
        transform: `scale(${1.06 - 0.06 * r(t, 0, 0.5)})`}}>CHILE <span style={{color: C.gold}}>2026</span></div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={DOWN} stopOpacity={0.35} /><stop offset="1" stopColor={DOWN} stopOpacity={0} /></linearGradient></defs>
        <path d={`${d} L${pts[n - 1][0]} 900 L110 900Z`} fill="url(#fall)" opacity={0.8} />
        <path d={d} fill="none" stroke={DOWN} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
        {proj > 0 && <path d={`M800 800 L${800 + 180 * proj} ${800 - 230 * proj}`} stroke={UP} strokeWidth={8} strokeDasharray="18 14" strokeLinecap="round" />}
        {proj > 0.95 && <text x={1000} y={540} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={52} fill={UP}>2027 ?</text>}
      </svg>
      <div style={{position: 'absolute', top: 340, width: '100%', display: 'flex', justifyContent: 'center', gap: 16, alignItems: 'center'}}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{transform: `scale(${pop(t, 2.7 + i * 0.18, 0.35)})`}}><Arrow c={DOWN} s={0.9} /></div>)}
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, opacity: r(t, 3.2, 3.5), marginLeft: 10}}>4 MESES<br />CAYENDO</div>
      </div>
      {!q && t > 4.8 && (
        <div style={{position: 'absolute', top: 930, width: '100%', textAlign: 'center', transform: `scale(${pop(t, 4.85, 0.45)})`}}>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 4}}>DESEMPLEO</div>
          <Big v={10} d={0} color={DOWN} size={190} />
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, color: C.white}}>el más alto en 5 años</div>
        </div>
      )}
      {q && (
        <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center', transform: `scale(${pop(t, 8.15, 0.45)})`}}>
          <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.bg, background: C.gold, padding: '12px 30px', borderRadius: 16}}>¿QUÉ VIENE PARA 2027?</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2. gobierno ----------
const Gob: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Title t={t} at={11.65} kicker="DESDE EL 11 DE MARZO DE 2026" title="EL GOBIERNO" />
    <Medallion x={540} y={600} R={150} initials="JAK" s={pop(t, 11.9, 0.5)} />
    <div style={{position: 'absolute', top: 780, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.white, opacity: r(t, 12.7, 13.0)}}>José Antonio Kast</div>
    <div style={{position: 'absolute', top: 920, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.muted, letterSpacing: 4, opacity: r(t, 14.2, 14.5)}}>AGENDA</div>
    <div style={{position: 'absolute', top: 980, width: '100%', display: 'flex', justifyContent: 'center', gap: 18}}>
      {[['📈 Crecimiento', 15.1], ['🛡️ Seguridad', 15.85], ['🧮 Orden fiscal', 16.5]].map(([l, at]) => (
        <div key={l as string} style={{background: C.panel, border: `3px solid ${C.gold}`, borderRadius: 16, padding: '12px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 36, color: C.white,
          transform: `scale(${pop(t, at as number, 0.4)})`}}>{l}</div>
      ))}
    </div>
  </AbsoluteFill>
);

// ---------- 3. actividad ----------
const Act: React.FC<{t: number}> = ({t}) => {
  const ph2 = t >= 27.8;
  const v = r(t, 20.3, 21.7, 0, -1.7, Easing.out(Easing.cubic));
  const sect: [string, number, number][] = [['Minería', -7.2, 24.6], ['Industria', -4.8, 25.0], ['Comercio', -1.8, 25.4]];
  return (
    <AbsoluteFill>
      <Title t={t} at={17.95} kicker="ACTIVIDAD ECONÓMICA" title={<>LA ECONOMÍA <span style={{color: DOWN}}>SE FRENÓ</span></>} />
      {!ph2 && (
        <AbsoluteFill style={{opacity: r(t, 27.5, 27.8, 1, 0)}}>
          <Card t={t} at={20.2} x={110} y={410} w={860} border={DOWN}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div><div style={{fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.muted}}>IMACEC · OCTUBRE 2026</div><Big v={v} color={DOWN} size={150} /></div>
              <div style={{textAlign: 'center', opacity: r(t, 23.0, 23.3)}}>
                <div style={{display: 'flex', gap: 6}}>{['JUL', 'AGO', 'SEP', 'OCT'].map((m, i) => <div key={m} style={{textAlign: 'center', transform: `scale(${pop(t, 23.0 + i * 0.12, 0.3)})`}}><Arrow c={DOWN} s={0.55} /><div style={{fontFamily: MONO, fontSize: 18, color: C.muted}}>{m}</div></div>)}</div>
                <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.white}}>4ª baja seguida</div>
              </div>
            </div>
          </Card>
          <div style={{position: 'absolute', top: 730, left: 110, right: 110}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.muted, marginBottom: 10, opacity: r(t, 24.5, 24.8)}}>POR SECTOR (VAR. ANUAL)</div>
            {sect.map(([n, val, at]) => {
              const k = r(t, at, at + 0.8, 0, 1, Easing.out(Easing.cubic));
              return (
                <div key={n} style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, opacity: r(t, at, at + 0.2)}}>
                  <div style={{width: 200, fontFamily: FONT, fontWeight: 900, fontSize: 38, color: C.white}}>{n}</div>
                  <div style={{flex: 1, height: 52, position: 'relative'}}><div style={{position: 'absolute', left: 0, height: '100%', width: `${(Math.abs(val) / 7.2) * 100 * k}%`, background: DOWN, borderRadius: 10, opacity: n === 'Minería' ? 1 : 0.65}} /></div>
                  <div style={{width: 130, textAlign: 'right', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: DOWN}}>−{fmt(Math.abs(val) * k)}%</div>
                </div>
              );
            })}
          </div>
          <Source t={t} at={21.0} y={1010}>Banco Central de Chile, Imacec (preliminar, 1 dic 2026)</Source>
        </AbsoluteFill>
      )}
      {ph2 && (
        <AbsoluteFill style={{opacity: r(t, 27.8, 28.1)}}>
          <div style={{position: 'absolute', top: 430, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: 3}}>CRECIMIENTO DEL PIB 2026 · PROYECCIÓN</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {(() => {
              const X = (v: number) => 140 + (v / 2) * 800;
              const k = r(t, 30.9, 31.9, 0, 1, INOUT);
              return (
                <g>
                  <line x1={140} x2={940} y1={760} y2={760} stroke={C.line} strokeWidth={4} />
                  {[0, 0.5, 1, 1.5, 2].map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={750} y2={770} stroke={C.muted} strokeWidth={3} /><text x={X(v)} y={810} textAnchor="middle" fontFamily={MONO} fontSize={28} fill={C.muted}>{fmt(v, 1)}%</text></g>)}
                  <rect x={X(1)} y={560} width={X(1.75) - X(1)} height={70} rx={14} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={r(t, 28.3, 28.6)} />
                  <text x={X(1.375)} y={545} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={26} fill={C.muted} opacity={r(t, 28.3, 28.6)}>IPoM junio: 1 – 1,75%</text>
                  <rect x={interpolate(k, [0, 1], [X(1), X(0.25)])} y={660} width={interpolate(k, [0, 1], [X(1.75) - X(1), X(0.75) - X(0.25)])} height={70} rx={14} fill={DOWN} opacity={r(t, 30.8, 31.0)} />
                  <text x={X(0.5)} y={705} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.white} opacity={r(t, 31.8, 32.1)}>0,25 – 0,75%</text>
                  <text x={X(0.5)} y={650} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={26} fill={C.white} opacity={r(t, 31.8, 32.1)}>IPoM septiembre</text>
                </g>
              );
            })()}
          </svg>
          <Chip t={t} at={32.3} y={930} bg={DOWN} size={44}>CRECERÍA APENAS ~0,5%</Chip>
          <Source t={t} at={28.4} y={1010}>Banco Central de Chile, IPoM septiembre 2026</Source>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4. empleo ----------
const Emp: React.FC<{t: number}> = ({t}) => {
  const k = r(t, 37.0, 38.1, 0, 1, Easing.out(Easing.cubic));
  const inf = r(t, 41.9, 42.9, 0, 27, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Title t={t} at={34.85} kicker="MERCADO LABORAL" title={<>EL GOLPE MÁS DURO: <span style={{color: DOWN}}>EMPLEO</span></>} />
      <div style={{position: 'absolute', top: 420, left: 140, right: 140, height: 380, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around'}}>
        {[['AGO–OCT 2025', 8.4, '#8b93a8'], ['AGO–OCT 2026', 10.0, DOWN]].map(([l, v, c], i) => (
          <div key={l as string} style={{textAlign: 'center', width: 260}}>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: c as string, opacity: r(t, 37.3 + i * 0.3, 37.6 + i * 0.3)}}>{fmt(v as number)}%</div>
            <div style={{height: ((v as number) / 10) * 260 * r(t, 37.0 + i * 0.3, 37.9 + i * 0.3, 0, 1, Easing.out(Easing.cubic)), background: c as string, borderRadius: '14px 14px 0 0', margin: '0 30px'}} />
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted, marginTop: 10}}>{l}</div>
          </div>
        ))}
      </div>
      <Chip t={t} at={38.3} x={540} y={560} bg={DOWN} size={40}>+1,6 pp</Chip>
      <div style={{position: 'absolute', top: 880, left: 110, right: 110, display: 'flex', gap: 20}}>
        <Card t={t} at={39.4} x={0} y={0} w={410} border={DOWN}>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted}}>MUJERES</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, color: DOWN}}>10,7%</div>
          <div style={{fontFamily: MONO, fontSize: 22, color: C.muted}}>hombres: 9,4%</div>
        </Card>
        <div style={{position: 'absolute', left: 450, top: 0, width: 410, transform: `scale(${pop(t, 41.8, 0.45)})`, background: C.panel, border: `3px solid ${C.gold}`, borderRadius: 26, padding: '14px 20px',
          display: 'flex', alignItems: 'center', gap: 16}}>
          <svg width={120} height={120} viewBox="-60 -60 120 120">
            <circle r={46} fill="none" stroke={C.line} strokeWidth={16} />
            <circle r={46} fill="none" stroke={C.gold} strokeWidth={16} pathLength={100} strokeDasharray={`${inf} 100`} transform="rotate(-90)" />
          </svg>
          <div><div style={{fontFamily: MONO, fontWeight: 800, fontSize: 22, color: C.muted}}>INFORMALIDAD</div><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white}}>{Math.round(inf)}%</div></div>
        </div>
      </div>
      <Source t={t} at={37.0} y={1110}>INE, Encuesta Nacional de Empleo, trimestre ago–oct 2026</Source>
    </AbsoluteFill>
  );
};

// ---------- 5. precios y tasa ----------
const Gauge: React.FC<{t: number; at: number; v: number}> = ({t, at, v}) => {
  const k = r(t, at, at + 1.2, 0, 1, Easing.out(Easing.back(1.2)));
  const ang = -180 + (Math.min(6, v * k) / 6) * 180;
  const pos = (x: number) => { const a = ((-180 + (x / 6) * 180) * Math.PI) / 180; return [Math.cos(a) * 250, Math.sin(a) * 250]; };
  return (
    <svg width={640} height={360} viewBox="-320 -300 640 360">
      {[[0, 2, '#2e6b4f'], [2, 4, '#7a8a3a'], [4, 6, '#8a3a3a']].map(([a, b, c]: any) => {
        const [x1, y1] = pos(a), [x2, y2] = pos(b);
        return <path key={a} d={`M${x1} ${y1} A250 250 0 0 1 ${x2} ${y2}`} stroke={c} strokeWidth={48} fill="none" />;
      })}
      {(() => { const [x, y] = pos(3); return <g><line x1={x * 0.78} y1={y * 0.78} x2={x * 1.12} y2={y * 1.12} stroke={C.white} strokeWidth={6} /><text x={x * 1.25} y={y * 1.25} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={26} fill={C.white}>META 3%</text></g>; })()}
      <g transform={`rotate(${ang + 90})`}><path d="M-10 0 L0 -220 L10 0Z" fill={C.gold} /></g>
      <circle r={22} fill={C.gold} />
      <text y={56} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.white}>{fmt(v * k)}%</text>
    </svg>
  );
};
const Pre: React.FC<{t: number}> = ({t}) => {
  const ph2 = t >= 55.4;
  return (
    <AbsoluteFill>
      <Title t={t} at={44.85} kicker="PRECIOS" title={<>INFLACIÓN <span style={{color: DOWN}}>AL ALZA</span></>} />
      {!ph2 && (
        <AbsoluteFill style={{opacity: r(t, 55.1, 55.4, 1, 0)}}>
          <div style={{position: 'absolute', top: 420, width: '100%', display: 'flex', justifyContent: 'center', gap: 40, alignItems: 'center'}}>
            {[['🛢️', 'PETRÓLEO', 48.4], ['⛽', 'BENCINAS', 49.6]].map(([ic, l, at]) => (
              <div key={l as string} style={{textAlign: 'center', transform: `scale(${pop(t, at as number, 0.4)})`}}>
                <div style={{fontSize: 96}}>{ic}</div>
                <div style={{display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center'}}><Arrow up c={DOWN} s={0.6} /><span style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white}}>{l}</span></div>
              </div>
            ))}
          </div>
          <Chip t={t} at={47.3} y={400} bg={C.panel} size={34}>CONFLICTO EN MEDIO ORIENTE</Chip>
          <div style={{position: 'absolute', top: 700, left: 220, opacity: r(t, 50.5, 50.8)}}><Gauge t={t} at={51.2} v={4.5} /></div>
          <div style={{position: 'absolute', top: 1070, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.muted, opacity: r(t, 51.2, 51.5)}}>IPC · VARIACIÓN 12 MESES · OCTUBRE 2026</div>
          <Source t={t} at={51.5} y={1120}>INE, IPC octubre 2026</Source>
        </AbsoluteFill>
      )}
      {ph2 && (
        <AbsoluteFill style={{opacity: r(t, 55.4, 55.7)}}>
          <Card t={t} at={55.6} x={190} y={430} w={700} border={NEU}>
            <div style={{textAlign: 'center'}}>
              <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.muted}}>TASA DE POLÍTICA MONETARIA</div>
              <Big v={4.5} color={C.white} size={170} />
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.muted}}>sin cambios desde diciembre de 2025</div>
            </div>
          </Card>
          {t > 59.2 && (
            <div style={{position: 'absolute', top: 860, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, transform: `scale(${pop(t, 59.25, 0.45)})`}}>
              <Arrow up c={C.gold} s={0.9} />
              <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.white, lineHeight: 1.1}}>En octubre evaluó<br />subirla a <span style={{color: C.gold}}>4,75%</span></div>
            </div>
          )}
          <Source t={t} at={56.0} y={1080}>Banco Central de Chile, RPM y minuta de octubre 2026</Source>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 6. cobre y dólar ----------
const Ext: React.FC<{t: number}> = ({t}) => {
  const c = r(t, 63.3, 64.6, 0, -14, Easing.out(Easing.cubic));
  const usd = Math.round(r(t, 67.9, 69.0, 980, 1046, Easing.out(Easing.cubic)));
  const fall = r(t, 63.3, 64.6, 0, 1, Easing.in(Easing.quad));
  return (
    <AbsoluteFill>
      <Title t={t} at={61.25} kicker="EL FRENTE EXTERNO" title="COBRE Y DÓLAR" />
      <Card t={t} at={62.2} x={90} y={420} w={430} border={DOWN}>
        <svg width={380} height={160} viewBox="0 0 380 160">
          <g transform={`translate(190 ${40 + fall * 50}) rotate(${fall * 8})`}>
            <path d="M-110 30 L-80 -20 H80 L110 30Z" fill="#c8733a" /><path d="M-80 -20 H80 L70 -30 H-70Z" fill="#e39a5f" />
            <text y={18} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={22} fill="#5a2c10">Cu</text>
          </g>
        </svg>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted}}>COBRE · NOVIEMBRE</div>
        <Big v={c} d={0} color={DOWN} size={110} />
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.white, opacity: r(t, 63.8, 64.1)}}>peor mes desde 2011</div>
      </Card>
      <Card t={t} at={67.4} x={560} y={420} w={430} border={C.gold}>
        <div style={{fontSize: 110, textAlign: 'center', lineHeight: 1.3}}>💵</div>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.muted}}>DÓLAR · 25 NOV (INTRADÍA)</div>
        <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 104, color: C.gold, letterSpacing: -3}}>${usd.toLocaleString('es-CL')}</span>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.white, opacity: r(t, 69.7, 70.0)}}>= máximo histórico (jul. 2022)</div>
      </Card>
      <Source t={t} at={64.0} y={1010}>Cochilco / Min. Minería y Banco Central (prensa, nov. 2026)</Source>
    </AbsoluteFill>
  );
};

// ---------- 7. Ley de Reconstrucción ----------
const Ley: React.FC<{t: number}> = ({t}) => {
  const ph2 = t >= 84.0;
  const tax = r(t, 77.8, 79.8, 27, 23, Easing.inOut(Easing.quad));
  const stamp = t >= 75.2 ? interpolate(t, [75.2, 75.4], [1.8, 1], {extrapolateRight: 'clamp'}) : 0;
  return (
    <AbsoluteFill>
      <Title t={t} at={71.95} kicker="LA APUESTA DEL GOBIERNO" title={<>LEY DE <span style={{color: C.gold}}>RECONSTRUCCIÓN</span></>} />
      <AbsoluteFill style={{opacity: ph2 ? r(t, 84.0, 84.3, 1, 0.15) : 1}}>
        <div style={{position: 'absolute', left: 110, top: 410, width: 380, height: 420, background: '#f4ecd6', borderRadius: 14, padding: '22px 24px', transform: `rotate(-2deg) scale(${pop(t, 73.4, 0.45)})`, boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 20, color: '#8b6b43'}}>LEY DE RECONSTRUCCIÓN NACIONAL Y DESARROLLO ECONÓMICO Y SOCIAL</div>
          {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{height: 12, background: '#d9cfb4', borderRadius: 6, marginTop: 18, width: `${92 - (k % 3) * 14}%`}} />)}
          {stamp > 0 && <div style={{position: 'absolute', right: -20, bottom: 40, transform: `rotate(-12deg) scale(${stamp})`, border: `6px solid ${C.red}`, color: C.red, fontFamily: FONT, fontWeight: 900, fontSize: 34,
            padding: '2px 14px', borderRadius: 10, background: 'rgba(244,236,214,.95)', textAlign: 'center', lineHeight: 1.05}}>PROMULGADA<br /><span style={{fontSize: 24}}>9 OCT 2026</span></div>}
        </div>
        <Card t={t} at={76.3} x={530} y={410} w={440} border={C.gold}>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 22, color: C.muted}}>IMPUESTO A LAS EMPRESAS</div>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, height: 200, marginTop: 10}}>
            <div style={{width: 90, height: 27 * 6.5, background: '#8b93a8', borderRadius: '10px 10px 0 0'}} />
            <div style={{width: 90, height: tax * 6.5, background: C.gold, borderRadius: '10px 10px 0 0'}} />
            <Big v={tax} d={0} color={C.gold} size={86} />
          </div>
          <div style={{fontFamily: MONO, fontSize: 22, color: C.muted, marginTop: 6}}>27% → 23% · gradual 2027–2029</div>
        </Card>
        <Card t={t} at={80.8} x={530} y={760} w={440} border={UP}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <div style={{fontSize: 70}}>🏠</div>
            <div><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 36, color: C.white, lineHeight: 1.05}}>Sin IVA</div><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, color: C.muted}}>1ª venta de vivienda nueva</div></div>
          </div>
        </Card>
      </AbsoluteFill>
      {ph2 && (
        <div style={{position: 'absolute', top: 560, left: 110, right: 110, background: C.panel, border: `4px solid ${C.gold}`, borderRadius: 26, padding: '28px 30px', transform: `scale(${pop(t, 84.1, 0.45)})`}}>
          <div style={{fontSize: 72}}>⚠️</div>
          <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.gold}}>CONSEJO FISCAL AUTÓNOMO</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.white, lineHeight: 1.08}}>"El financiamiento<br />no cierra"</div>
          <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 28, color: C.muted, marginTop: 8}}>Valora el foco pro-crecimiento, pero advierte déficit al menos hasta 2031.</div>
        </div>
      )}
      <Source t={t} at={74.0} y={1110}>Ley de Reconstrucción Nacional (promulgada 9 oct 2026); Consejo Fiscal Autónomo</Source>
    </AbsoluteFill>
  );
};

// ---------- 8. proyecciones ----------
const Proy: React.FC<{t: number}> = ({t}) => {
  const X = (v: number) => 230 + (v / 4) * 700;
  const rows: [string, number, number, string, number][] = [['2026', 0.25, 0.75, DOWN, 92.2], ['2027', 2, 3, UP, 92.6], ['2028', 2.25, 3.25, UP, 93.0]];
  const risks = t >= 103.7;
  return (
    <AbsoluteFill>
      <Title t={t} at={88.25} kicker="PROYECCIONES" title={<>¿Y LO QUE <span style={{color: UP}}>VIENE</span>?</>} />
      <div style={{position: 'absolute', top: 400, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.muted, letterSpacing: 3, opacity: r(t, 90.0, 90.3)}}>CRECIMIENTO DEL PIB (RANGO PROYECTADO)</div>
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: risks ? r(t, 103.7, 104.0, 1, 0.06) : 1}}>
        {[0, 1, 2, 3, 4].map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={450} y2={800} stroke={C.line} strokeWidth={2} /><text x={X(v)} y={835} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={C.muted}>{v}%</text></g>)}
        {rows.map(([y, a, b, c, at], i) => {
          const k = r(t, at, at + 0.7, 0, 1, Easing.out(Easing.cubic));
          const yy = 490 + i * 105;
          return (
            <g key={y} opacity={r(t, at, at + 0.2)}>
              <text x={200} y={yy + 40} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.white}>{y}</text>
              <rect x={X(a)} y={yy} width={(X(b) - X(a)) * k} height={60} rx={14} fill={c} />
              <text x={X(b) + 14} y={yy + 42} fontFamily={FONT} fontWeight={900} fontSize={32} fill={C.white} opacity={r(t, at + 0.6, at + 0.9)}>{fmt(a, a % 1 ? 2 : 0)}–{fmt(b, b % 1 ? 2 : 0)}%</text>
            </g>
          );
        })}
      </svg>
      {!risks && (
        <div style={{position: 'absolute', top: 880, left: 110, right: 110, display: 'flex', gap: 20}}>
          <div style={{flex: 1, background: C.panel, border: `3px solid ${UP}`, borderRadius: 22, padding: '14px 18px', transform: `scale(${pop(t, 96.3, 0.45)})`}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 22, color: C.muted}}>INVERSIÓN 2027</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, color: UP}}>+8,1%</div>
          </div>
          <div style={{flex: 1, background: C.panel, border: `3px solid ${C.gold}`, borderRadius: 22, padding: '14px 18px', transform: `scale(${pop(t, 99.7, 0.45)})`}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 22, color: C.muted}}>INFLACIÓN → META</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.gold}}>3%</div>
            <div style={{fontFamily: MONO, fontSize: 22, color: C.muted}}>2º trimestre 2027</div>
          </div>
        </div>
      )}
      {risks && (
        <div style={{position: 'absolute', top: 600, width: '100%', textAlign: 'center'}}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white, transform: `scale(${pop(t, 103.75, 0.4)})`}}>⚠️ LOS RIESGOS</div>
          <div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 30}}>
            {[['🛢️ Petróleo', 104.8], ['🟠 Cobre', 105.6], ['👷 Empleo', 106.1]].map(([l, at]) => (
              <div key={l as string} style={{background: C.panel, border: `3px solid ${DOWN}`, borderRadius: 16, padding: '12px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white,
                transform: `scale(${pop(t, at as number, 0.4)})`}}>{l}</div>
            ))}
          </div>
        </div>
      )}
      <Source t={t} at={92.4} y={1110}>Banco Central de Chile, IPoM septiembre 2026 (incluye efecto de la Ley de Reconstrucción)</Source>
    </AbsoluteFill>
  );
};

// ---------- 9. cierre ----------
const Fin: React.FC<{t: number}> = ({t}) => {
  const q = t >= 111.4;
  const sel = t > 112.6 ? Math.floor((t - 112.6) * 1.6) % 2 : -1;
  const btn = pop(t, 115.4, 0.5);
  return (
    <AbsoluteFill>
      {!q && (
        <AbsoluteFill style={{opacity: r(t, 111.1, 111.4, 1, 0)}}>
          <Title t={t} at={107.25} kicker="DICIEMBRE SERÁ CLAVE" title="LO QUE VIENE" />
          <div style={{position: 'absolute', left: 390, top: 450, width: 300, borderRadius: 26, overflow: 'hidden', background: C.white, transform: `scale(${pop(t, 108.7, 0.45)})`}}>
            <div style={{background: C.red, color: C.white, fontFamily: MONO, fontWeight: 800, fontSize: 34, textAlign: 'center', padding: 8}}>DICIEMBRE</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 170, color: C.bg, textAlign: 'center', lineHeight: 1.05}}>15</div>
          </div>
          <div style={{position: 'absolute', top: 820, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.white, opacity: r(t, 109.3, 109.6)}}>Reunión de Política Monetaria</div>
          <div style={{position: 'absolute', top: 885, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.gold, opacity: r(t, 109.8, 110.1)}}>¿SUBE, BAJA O SE MANTIENE EL 4,5%?</div>
        </AbsoluteFill>
      )}
      {q && (
        <AbsoluteFill style={{opacity: r(t, 111.4, 111.7)}}>
          <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 92, color: C.white, lineHeight: 1.03}}>¿2027 será<br /><span style={{color: C.gold}}>mejor para Chile?</span></div>
          <div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', justifyContent: 'center', gap: 40}}>
            {['SÍ', 'NO'].map((l, i) => (
              <div key={l} style={{width: 300, height: 180, borderRadius: 30, border: `5px solid ${i ? DOWN : UP}`, background: sel === i ? (i ? DOWN : UP) : C.panel, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.white, transform: `scale(${pop(t, 112.0 + i * 0.15, 0.4) * (sel === i ? 1.05 : 1)})`}}>{l}</div>
            ))}
          </div>
          <div style={{position: 'absolute', top: 810, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted, opacity: r(t, 114.7, 115.0)}}>💬 Te leo en comentarios</div>
          {btn > 0 && (
            <div style={{position: 'absolute', top: 920, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
              <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: '18px 46px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>SÍGUEME · ECONOMÍA EN SIMPLE</div>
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
      <Scene t={t} span={S.gob}><Gob t={t} /></Scene>
      <Scene t={t} span={S.act}><Act t={t} /></Scene>
      <Scene t={t} span={S.emp}><Emp t={t} /></Scene>
      <Scene t={t} span={S.pre}><Pre t={t} /></Scene>
      <Scene t={t} span={S.ext}><Ext t={t} /></Scene>
      <Scene t={t} span={S.ley}><Ley t={t} /></Scene>
      <Scene t={t} span={S.proy}><Proy t={t} /></Scene>
      <Scene t={t} span={S.fin} last><Fin t={t} /></Scene>
      <Captions t={t} data={caps} />
      <div style={{position: 'absolute', top: 120, left: 50, fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.gold, opacity: 0.85}}>● ECONOMÍA CHILE</div>
      <div style={{position: 'absolute', top: 120, right: 50, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.muted, opacity: 0.85}}>Datos al 2 dic 2026</div>
    </AbsoluteFill>
  );
};

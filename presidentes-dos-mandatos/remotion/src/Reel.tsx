import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, Kicker, MONO, Medallion, Name, Scene, pop, r, starPath} from './ui';

export const FPS = 30;
export const DURATION_S = 59.6;

const S = {hook: [0, 5.0], alt: [5.0, 11.1], why: [11.1, 16.3], ales: [16.3, 32.6], iba: [32.6, 45.1], dec: [45.1, 51.3], cta: [51.3, DURATION_S]};

// banda presidencial (cinta tricolor)
const Sash: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = -25}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-120} y={-27} width={240} height={18} fill={C.blue} />
    <rect x={-120} y={-9} width={240} height={18} fill={C.white} />
    <rect x={-120} y={9} width={240} height={18} fill={C.red} />
    <path d={starPath(16)} fill={C.gold} />
  </g>
);

// eje de años con mandatos que se van llenando
type Block = {a: number; b: number; at: number; color: string; label?: string; fg?: string};
const Terms: React.FC<{t: number; y: number; from: number; to: number; ticks: number[]; blocks: Block[]; appear: number; h?: number}> = ({t, y, from, to, ticks, blocks, appear, h = 120}) => {
  const X0 = 110, X1 = 970;
  const yx = (v: number) => X0 + ((v - from) / (to - from)) * (X1 - X0);
  const o = r(t, appear, appear + 0.4);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: o}}>
      <rect x={X0} y={y} width={X1 - X0} height={h} rx={16} fill={C.panel} stroke={C.line} strokeWidth={3} />
      {blocks.map((bk, i) => {
        const f = r(t, bk.at, bk.at + 0.45, 0, 1, Easing.out(Easing.cubic));
        const x = yx(bk.a), w = yx(bk.b) - x;
        return (
          <g key={i}>
            <rect x={x + 2} y={y + 8} width={Math.max(0, (w - 4) * f)} height={h - 16} rx={10} fill={bk.color} />
            {bk.label && <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w < 90 ? 30 : 42} fill={bk.fg ?? C.bg} opacity={r(t, bk.at + 0.25, bk.at + 0.5)}>{bk.label}</text>}
          </g>
        );
      })}
      {ticks.map((v) => (
        <g key={v}>
          <line x1={yx(v)} x2={yx(v)} y1={y + h} y2={y + h + 18} stroke={C.muted} strokeWidth={3} />
          <text x={yx(v)} y={y + h + 54} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill={C.muted}>{v}</text>
        </g>
      ))}
    </svg>
  );
};

// ---------- ESCENA 1: gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const n = 16;
  // la banda va de un lado a otro: izquierda -> derecha -> izquierda -> derecha
  const legs = [[3.2, 3.75], [3.85, 4.4], [4.5, 4.95]];
  let pos = 0; // 0 = izquierda, 1 = derecha
  legs.forEach(([a, b], i) => { if (t >= a) pos = i % 2 === 0 ? r(t, a, b, 0, 1, INOUT) : r(t, a, b, 1, 0, INOUT); });
  const sx = 320 + pos * 440, sy = 1000 - Math.sin(pos * Math.PI) * 160;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: C.white, letterSpacing: -3}}>
        <div style={{fontSize: 190, lineHeight: 1, color: C.gold, transform: `scale(${1.1 - 0.1 * r(t, 0, 0.5)})`}}>{n} AÑOS</div>
        <div style={{fontSize: 96, lineHeight: 1.05, opacity: r(t, 2.2, 2.5), transform: `scale(${0.85 + 0.15 * pop(t, 2.2)})`}}>SOLO 2 PRESIDENTES</div>
      </div>
      <Medallion x={320} y={820} R={150} initials="MB" sash={false} s={pop(t, 1.4, 0.5)} />
      <Medallion x={760} y={820} R={150} initials="SP" sash={false} s={pop(t, 1.6, 0.5)} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {t > 3.0 && <path d="M320 1010 Q 540 760 760 1010" fill="none" stroke={C.gold} strokeWidth={5} strokeDasharray="14 14" opacity={0.6} />}
        <Sash x={sx} y={sy + (t < 3.2 ? 0 : 0)} s={pop(t, 2.9, 0.4)} rot={-25 + pos * 50} />
      </svg>
      <div style={{position: 'absolute', top: 1170, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.gold, opacity: r(t, 3.3, 3.6)}}>
        ⇄ SE TURNARON EL PODER
      </div>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 2: alternancia ----------
const Alt: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Kicker t={t} at={5.05}>2006 – 2022</Kicker>
    <Medallion x={300} y={540} R={115} initials="MB" s={pop(t, 5.1, 0.5)} />
    <Medallion x={780} y={540} R={115} initials="SP" s={pop(t, 5.95, 0.5)} />
    <div style={{position: 'absolute', top: 690, left: 120, width: 360, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.white, lineHeight: 1.05, opacity: r(t, 5.15, 5.5)}}>Michelle<br />Bachelet</div>
    <div style={{position: 'absolute', top: 690, left: 600, width: 360, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.white, lineHeight: 1.05, opacity: r(t, 6.0, 6.35)}}>Sebastián<br />Piñera</div>
    <Terms t={t} y={900} from={2006} to={2022} ticks={[2006, 2010, 2014, 2018, 2022]} appear={7.0}
      blocks={[{a: 2006, b: 2010, at: 7.35, color: C.gold, label: 'MB'}, {a: 2010, b: 2014, at: 7.6, color: C.white, label: 'SP'}, {a: 2014, b: 2018, at: 7.85, color: C.gold, label: 'MB'}, {a: 2018, b: 2022, at: 8.1, color: C.white, label: 'SP'}]} />
    <Chip t={t} at={7.6} y={1180} bg={C.red} size={44}>4 MANDATOS SEGUIDOS · 2 NOMBRES</Chip>
  </AbsoluteFill>
);

// ---------- ESCENA 3: la regla ----------
const Why: React.FC<{t: number}> = ({t}) => {
  const up = r(t, 12.3, 12.8, 0, 1, INOUT);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: interpolate(up, [0, 1], [640, 300]), width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900,
        fontSize: interpolate(up, [0, 1], [180, 90]), color: C.gold, transform: `scale(${pop(t, 11.15, 0.45)})`, letterSpacing: -3}}>¿POR QUÉ?</div>
      <div style={{position: 'absolute', top: 470, left: 110, right: 110, borderRadius: 30, background: C.panel, border: `4px solid ${C.red}`, padding: '34px 40px', display: 'flex', alignItems: 'center', gap: 30,
        opacity: r(t, 12.9, 13.3), transform: `translateY(${(1 - r(t, 12.9, 13.3)) * 40}px)`}}>
        <svg width={120} height={120} viewBox="0 0 100 100">
          <path d="M78 50a28 28 0 1 1-9-20.6" fill="none" stroke={C.white} strokeWidth={8} strokeLinecap="round" />
          <path d="M72 14v18H54" fill="none" stroke={C.white} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 30l40 40M70 30L30 70" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.white, lineHeight: 1.05}}>Sin reelección<br /><span style={{color: C.red}}>inmediata</span></div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: r(t, 14.4, 14.8)}}>
        <rect x={110} y={860} width={250} height={130} rx={18} fill={C.gold} />
        <text x={235} y={940} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.bg}>GOBIERNA</text>
        <rect x={380} y={860} width={320} height={130} rx={18} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="14 12" />
        <text x={540} y={940} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={C.muted}>ESPERA</text>
        <rect x={720} y={860} width={250} height={130} rx={18} fill={C.gold} opacity={r(t, 15.1, 15.5)} />
        <text x={845} y={940} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.bg} opacity={r(t, 15.1, 15.5)}>VUELVE</text>
        <text x={540} y={1060} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={32} fill={C.white} opacity={r(t, 15.2, 15.6)}>(un periodo completo)</text>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 4: Alessandri ----------
const Lion = () => (
  <g fill="none" stroke={C.gold} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" transform="scale(.8)">
    {Array.from({length: 12}).map((_, i) => {
      const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 22} ${Math.sin(a) * 22}L${Math.cos(a) * 34} ${Math.sin(a) * 34}`} />;
    })}
    <circle r={20} /><circle cx={-7} cy={-4} r={2} fill={C.gold} /><circle cx={7} cy={-4} r={2} fill={C.gold} /><path d="M-6 8q6 5 12 0" />
  </g>
);
const Ales: React.FC<{t: number}> = ({t}) => {
  const p1 = t < 18.4;
  return (
    <AbsoluteFill>
      {p1 ? (
        <div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1.02, color: C.white, letterSpacing: -2,
          opacity: Math.min(r(t, 16.35, 16.7), r(t, 18.1, 18.4, 1, 0)), transform: `scale(${0.85 + 0.15 * pop(t, 16.35)})`}}>
          NO FUERON<br />LOS <span style={{color: C.gold}}>PRIMEROS</span>
        </div>
      ) : (
        <>
          <Kicker t={t} at={18.4}>VOLVIÓ · 1932</Kicker>
          <Medallion x={540} y={530} R={130} initials="AA" s={pop(t, 18.45, 0.5)} icon={<Lion />} />
          <Name t={t} at={18.55} y={700} name="Arturo Alessandri" size={76} sub="EL LEÓN DE TARAPACÁ" />
          <Terms t={t} y={900} from={1918} to={1940} ticks={[1920, 1925, 1932, 1938]} appear={20.6}
            blocks={[{a: 1920, b: 1924.7, at: 21.2, color: C.gold, label: '1°'}, {a: 1925.2, b: 1925.8, at: 25.5, color: C.gold}, {a: 1932, b: 1938, at: 29.8, color: C.gold, label: '2°'}]} />
          {t < 26.6 && <Chip t={t} at={23.25} y={1150} bg={C.white} fg={C.bg} size={40}>✈ 1924: SALE DEL PAÍS</Chip>}
          {t > 26.6 && t < 29.7 && <Chip t={t} at={26.65} y={1150} bg={C.blue} size={40}>📜 CONSTITUCIÓN DE 1925</Chip>}
          <Chip t={t} at={31.5} y={1150} bg={C.red} size={44}>¡VUELVE A GANAR!</Chip>
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------- ESCENA 5: Ibáñez ----------
const Broom: React.FC<{t: number}> = ({t}) => {
  const sw = Math.sin((t - 42.3) * 7) * 18;
  return (
    <g transform={`translate(930 1250) rotate(${-20 + sw}) scale(.62)`}>
      <rect x={-6} y={-200} width={12} height={170} rx={6} fill="#c9a06a" />
      <path d="M-34 -36h68l22 90h-112z" fill={C.gold} />
      {Array.from({length: 7}).map((_, i) => <line key={i} x1={-40 + i * 13} x2={-50 + i * 17} y1={-10} y2={54} stroke={C.goldDeep} strokeWidth={3} />)}
    </g>
  );
};
const Iba: React.FC<{t: number}> = ({t}) => {
  const fall = r(t, 37.0, 37.6, 0, 1, Easing.in(Easing.quad));
  const broom = r(t, 42.3, 42.6);
  return (
    <AbsoluteFill>
      <Kicker t={t} at={32.7}>VOLVIÓ · 1952</Kicker>
      <Medallion x={540} y={530} R={130} initials="CI" s={pop(t, 32.75, 0.5)} />
      <Name t={t} at={32.85} y={700} name="Carlos Ibáñez del Campo" size={66} sub="EL GENERAL" />
      <div style={{transform: `rotate(${fall * 0}deg)`}}>
        <Terms t={t} y={900} from={1925} to={1960} ticks={[1927, 1931, 1952, 1958]} appear={34.6}
          blocks={[{a: 1927, b: 1931, at: 35.1, color: '#8f2a22', label: '1°', fg: C.white}, {a: 1952, b: 1958, at: 39.3, color: C.gold, label: '2°'}]} />
      </div>
      {t < 36.9 && <Chip t={t} at={34.6} y={1150} bg={'#8f2a22'} size={40}>MANO DURA</Chip>}
      {t < 39.2 && <Chip t={t} at={36.95} x={540} y={1150} bg={C.white} fg={C.bg} size={40}>⬇ CAE EN 1931</Chip>}
      {t >= 39.2 && t < 42.3 && <Chip t={t} at={40.45} x={540} y={1150} bg={C.gold} fg={C.bg} size={44}>🗳 ESTA VEZ, ELEGIDO</Chip>}
      {broom > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: broom}}>
          <Broom t={t} />
        </svg>
      )}
      <Chip t={t} at={43.5} x={430} y={1150} bg={C.red} size={40}>BARRER LA CORRUPCIÓN</Chip>
    </AbsoluteFill>
  );
};

// ---------- ESCENA 6: decenios ----------
const DEC = [['JP', 'Prieto', 1831], ['MB', 'Bulnes', 1841], ['MM', 'Montt', 1851], ['JJP', 'Pérez', 1861]] as const;
const Dec: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', top: 290, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 92, color: C.white, letterSpacing: -2, lineHeight: 1,
      opacity: r(t, 45.15, 45.5)}}>
      SIGLO <span style={{color: C.gold}}>XIX</span>
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.muted, letterSpacing: 4, marginTop: 14}}>LOS DECENIOS</div>
    </div>
    {DEC.map(([ini, sur, y0], i) => {
      const x = 180 + i * 240;
      const f1 = r(t, 48.9 + i * 0.12, 49.3 + i * 0.12), f2 = r(t, 49.9 + i * 0.12, 50.3 + i * 0.12);
      return (
        <React.Fragment key={ini}>
          <Medallion x={x} y={610} R={90} initials={ini} sash={false} s={pop(t, 46.7 + i * 0.12, 0.4)} />
          <div style={{position: 'absolute', left: x - 110, width: 220, top: 715, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, opacity: r(t, 46.8 + i * 0.12, 47.1 + i * 0.12)}}>{sur}</div>
          <div style={{position: 'absolute', left: x - 70, width: 140, top: 800, display: 'flex', flexDirection: 'column-reverse', gap: 10}}>
            {[f1, f2].map((f, k) => (
              <div key={k} style={{height: 140, borderRadius: 14, background: C.line, overflow: 'hidden', position: 'relative'}}>
                <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: `${f * 100}%`, background: k ? C.gold : C.white}} />
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.bg, opacity: f}}>5</div>
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', left: x - 110, width: 220, top: 1105, textAlign: 'center', fontFamily: MONO, fontSize: 26, color: C.muted, opacity: r(t, 50.3, 50.6)}}>{y0}–{y0 + 10}</div>
        </React.Fragment>
      );
    })}
    <Chip t={t} at={47.9} y={1215} bg={C.gold} fg={C.bg} size={40}>✓ REELECCIÓN INMEDIATA</Chip>
  </AbsoluteFill>
);

// ---------- ESCENA 7: CTA ----------
const Cta: React.FC<{t: number}> = ({t}) => {
  const drop = r(t, 52.5, 53.2, 0, 1, Easing.in(Easing.quad));
  const btn = pop(t, 55.9, 0.5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 280, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 88, lineHeight: 1.04, color: C.white, padding: '0 70px', opacity: r(t, 51.35, 51.7)}}>
        ¿Votarías de nuevo por un <span style={{color: C.gold}}>expresidente?</span>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g opacity={r(t, 51.6, 51.9)}>
          <g transform={`translate(540 ${560 + drop * 220})`} opacity={1 - r(drop, 0.85, 1)}>
            <rect x={-60} y={-80} width={120} height={150} rx={8} fill={C.white} />
            <rect x={-38} y={-50} width={30} height={30} rx={4} fill="none" stroke={C.bg} strokeWidth={5} />
            <path d="M-33 -36l8 8 14-16" stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" />
            <rect x={4} y={-42} width={40} height={8} fill={C.muted} /><rect x={-38} y={4} width={82} height={8} fill={C.muted} /><rect x={-38} y={28} width={60} height={8} fill={C.muted} />
          </g>
          <rect x={360} y={760} width={360} height={260} rx={22} fill={C.blue} />
          <rect x={360} y={740} width={360} height={40} rx={10} fill="#2550b4" />
          <rect x={460} y={752} width={160} height={14} rx={7} fill={C.bg} />
          <path d={starPath(54)} transform="translate(540 900)" fill={C.white} />
        </g>
      </svg>
      <div style={{position: 'absolute', top: 1060, left: 140, right: 140, background: C.white, borderRadius: 30, padding: '22px 30px', opacity: r(t, 53.9, 54.2),
        transform: `translateY(${(1 - r(t, 53.9, 54.2)) * 30}px)`, display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{width: 56, height: 56, borderRadius: 28, background: C.red}} />
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.bg}}>Te leo en comentarios{'.'.repeat(1 + (Math.floor(t * 3) % 3))}</div>
      </div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1190, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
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
      <Scene t={t} span={S.alt}><Alt t={t} /></Scene>
      <Scene t={t} span={S.why}><Why t={t} /></Scene>
      <Scene t={t} span={S.ales}><Ales t={t} /></Scene>
      <Scene t={t} span={S.iba}><Iba t={t} /></Scene>
      <Scene t={t} span={S.dec}><Dec t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} />
    </AbsoluteFill>
  );
};

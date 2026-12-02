import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, SERIF, Scene, pop, r} from './ui';
import caps from './captions.json';

export const FPS = 30;
export const DURATION_S = 57.2;
const S = {hook: [0, 4.4], colonia: [4.4, 9.1], peso: [9.1, 18.9], escudo: [18.9, 26.9], peso75: [26.9, 35.5], moderno: [35.5, 49.9], cta: [49.9, DURATION_S]};
const METAL: Record<string, [string, string, string]> = {silver: ['#f2f4f8', '#aab2c0', '#6f7888'], gold: ['#ffe9a3', '#d9a93a', '#8a6418'], copper: ['#f5b88a', '#c8733a', '#7a3f1c'], alu: ['#e9edf2', '#c3cad4', '#8b93a8']};

// ---------- piezas ----------
const Coin: React.FC<{x: number; y: number; R: number; metal?: string; label: string; sub?: string; spin?: number; id: string; bites?: number}> = ({x, y, R, metal = 'silver', label, sub, spin = 1, id, bites = 0}) => {
  const [hi, mid, lo] = METAL[metal];
  return (
    <g transform={`translate(${x} ${y}) scale(${spin} 1)`}>
      <defs>
        <radialGradient id={id + 'g'} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor={hi} /><stop offset=".55" stopColor={mid} /><stop offset="1" stopColor={lo} /></radialGradient>
        <mask id={id + 'm'}>
          <rect x={-R * 1.2} y={-R * 1.2} width={R * 2.4} height={R * 2.4} fill="#fff" />
          {Array.from({length: Math.ceil(bites)}).map((_, i) => {
            const a = -0.6 + i * 1.6, k = Math.min(1, bites - i);
            return <circle key={i} cx={Math.cos(a) * R * 1.05} cy={Math.sin(a) * R * 1.05} r={R * 0.42 * k} fill="#000" />;
          })}
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <circle r={R} fill={`url(#${id}g)`} />
        <circle r={R * 0.86} fill="none" stroke={lo} strokeWidth={R * 0.04} opacity={0.6} />
        {Array.from({length: 48}).map((_, i) => { const a = (i / 48) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * R * 0.93} y1={Math.sin(a) * R * 0.93} x2={Math.cos(a) * R * 0.99} y2={Math.sin(a) * R * 0.99} stroke={lo} strokeWidth={R * 0.02} opacity={0.5} />; })}
        <text y={sub ? R * 0.12 : R * 0.2} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={R * (label.length > 3 ? 0.42 : 0.6)} fill={lo}>{label}</text>
        {sub && <text y={R * 0.5} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={R * 0.17} fill={lo}>{sub}</text>}
      </g>
    </g>
  );
};
const YEARS = [[1817, 9.1], [1851, 13.6], [1960, 21.6], [1975, 28.7], [2004, 37.6], [2017, 42.3]] as const;
const Timeline: React.FC<{t: number}> = ({t}) => {
  const o = Math.min(r(t, 9.0, 9.4), r(t, 49.6, 49.9, 1, 0));
  if (o <= 0) return null;
  let act = -1; YEARS.forEach(([, at], i) => { if (t >= at) act = i; });
  return (
    <div style={{position: 'absolute', top: 150, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', opacity: o}}>
      {YEARS.map(([y], i) => (
        <div key={y} style={{fontFamily: MONO, fontWeight: 800, fontSize: i === act ? 34 : 26, color: i === act ? C.gold : i < act ? C.white : C.muted, borderBottom: `4px solid ${i <= act ? C.gold : C.line}`, padding: '0 6px 4px'}}>{y}</div>
      ))}
    </div>
  );
};
// conversión: "1.000 X" -> los tres ceros salen volando -> "1 Y"
const Convert: React.FC<{t: number; at: number; from: string; to: string; y?: number}> = ({t, at, from, to, y = 1020}) => {
  const k = r(t, at + 0.6, at + 1.4, 0, 1, Easing.in(Easing.quad));
  const o = r(t, at, at + 0.3);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 4, opacity: o, fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.white}}>
      <span>1</span>
      {['.', '0', '0', '0'].map((c, i) => (
        <span key={i} style={{display: 'inline-block', color: C.red, opacity: 1 - k, transform: `translate(${k * (40 + i * 30)}px, ${-k * (220 + random('z' + at + i) * 160)}px) rotate(${k * (120 + i * 60)}deg)`, width: k > 0.98 ? 0 : undefined}}>{c}</span>
      ))}
      <span style={{fontSize: 60, marginLeft: 18, color: k > 0.6 ? C.gold : C.muted}}>{k > 0.6 ? to : from}</span>
    </div>
  );
};

// ---------- 1. gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const n = Math.round(interpolate(t, [0.3, 2.6], [1, 1000000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)}));
  const spin = Math.cos(t * 2.4);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 78, color: C.white, lineHeight: 1.02}}>
        TU MONEDA DE <span style={{color: C.gold}}>$1</span>…
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Coin id="h1" x={540} y={620} R={200 * (1.06 - 0.06 * r(t, 0, 0.5))} metal="silver" label="1" sub="PESO" spin={Math.max(0.12, Math.abs(spin))} />
        {Array.from({length: 14}).map((_, i) => {
          const c = ((t * 0.9 + i / 14) % 1);
          return t > 0.3 ? <text key={i} x={160 + random('cx' + i) * 760} y={360 + c * 900} fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.gold} opacity={0.12 + (1 - c) * 0.25}>0</text> : null;
        })}
      </svg>
      <div style={{position: 'absolute', top: 880, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.muted, opacity: r(t, 0.6, 0.9)}}>=</div>
      <div style={{position: 'absolute', top: 950, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.gold, letterSpacing: -5, lineHeight: 1, opacity: r(t, 0.3, 0.5)}}>
        {n.toLocaleString('es-CL')}
      </div>
      <div style={{position: 'absolute', top: 1120, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, opacity: r(t, 2.85, 3.1)}}>de pesos antiguos</div>
    </AbsoluteFill>
  );
};

// ---------- 2. Colonia ----------
const Colonia: React.FC<{t: number}> = ({t}) => {
  const merge = r(t, 7.0, 8.0, 0, 1, INOUT);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: r(t, 4.45, 4.8)}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.muted, letterSpacing: 5}}>LA COLONIA</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.white}}>EL <span style={{color: C.gold}}>REAL</span> ESPAÑOL</div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 8}).map((_, i) => {
          const row = Math.floor(i / 4), col = i % 4;
          const x0 = 210 + col * 220, y0 = 560 + row * 220;
          const x = interpolate(merge, [0, 1], [x0, 540]), y = interpolate(merge, [0, 1], [y0, 760]);
          const p = pop(t, 5.8 + i * 0.1, 0.35);
          return p > 0 ? <g key={i} opacity={1 - r(merge, 0.85, 1)}><Coin id={'r' + i} x={x} y={y} R={90 * p} metal="silver" label="1" sub="REAL" /></g> : null;
        })}
        {merge > 0.85 && <Coin id="pe" x={540} y={760} R={220 * pop(t, 7.85, 0.45)} metal="silver" label="8R" sub="= 1 PESO" />}
      </svg>
      <Chip t={t} at={6.8} y={1130} bg={C.gold} fg={C.bg} size={44}>8 REALES = 1 PESO</Chip>
    </AbsoluteFill>
  );
};

// ---------- 3. el peso chileno y el sistema decimal ----------
const Peso: React.FC<{t: number}> = ({t}) => {
  const dec = t >= 13.6;
  return (
    <AbsoluteFill>
      {!dec && (
        <AbsoluteFill style={{opacity: r(t, 13.3, 13.6, 1, 0)}}>
          <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 160, color: C.gold, lineHeight: 1, transform: `scale(${pop(t, 10.75, 0.45)})`}}>1817</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}><Coin id="p17" x={540} y={760} R={210 * pop(t, 11.0, 0.5)} metal="silver" label="1" sub="PESO · CHILE" spin={Math.max(0.15, Math.abs(Math.cos(t * 1.8)))} /></svg>
          <Chip t={t} at={12.2} y={1060} bg={C.red} size={44}>NACE EL PESO CHILENO</Chip>
        </AbsoluteFill>
      )}
      {dec && (
        <AbsoluteFill style={{opacity: r(t, 13.6, 13.9)}}>
          <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 160, color: C.gold, lineHeight: 1}}>1851</div>
          <div style={{position: 'absolute', top: 440, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 36, color: C.white, letterSpacing: 4, opacity: r(t, 15.5, 15.8)}}>SISTEMA DECIMAL</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <Coin id="p51" x={540} y={770} R={190 * (1 - r(t, 16.2, 16.6))} metal="silver" label="1" sub="PESO" />
            {Array.from({length: 100}).map((_, i) => {
              const row = Math.floor(i / 10), col = i % 10;
              const p = pop(t, 16.4 + (row + col) * 0.035, 0.3);
              return p > 0 ? <Coin key={i} id={'c' + i} x={315 + col * 50} y={545 + row * 50} R={22 * p} metal="copper" label="1" /> : null;
            })}
          </svg>
          <Chip t={t} at={17.2} y={1110} bg={C.gold} fg={C.bg} size={44}>1 PESO = 100 CENTAVOS</Chip>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4. inflación y escudo ----------
const Escudo: React.FC<{t: number}> = ({t}) => {
  const bites = r(t, 19.8, 21.3, 0, 4, Easing.linear);
  const ph2 = t >= 21.6;
  return (
    <AbsoluteFill>
      {!ph2 && (
        <AbsoluteFill style={{opacity: r(t, 21.3, 21.6, 1, 0)}}>
          <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 100, color: C.red}}>INFLACIÓN</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}><Coin id="bit" x={540} y={760} R={240} metal="silver" label="1" sub="PESO" bites={bites} /></svg>
        </AbsoluteFill>
      )}
      {ph2 && (
        <AbsoluteFill style={{opacity: r(t, 21.6, 21.9)}}>
          <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 160, color: C.gold, lineHeight: 1, transform: `scale(${pop(t, 21.65, 0.45)})`}}>1960</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}><Coin id="esc" x={540} y={680} R={190 * pop(t, 22.9, 0.5)} metal="alu" label="1" sub="ESCUDO" spin={Math.max(0.15, Math.abs(Math.cos(t * 1.8)))} /></svg>
          <Chip t={t} at={22.9} y={1170} bg={C.blue} size={44}>LLEGA EL ESCUDO</Chip>
          <Convert t={t} at={23.8} from="PESOS" to="ESCUDO" y={930} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5. vuelve el peso ----------
const Peso75: React.FC<{t: number}> = ({t}) => {
  const line = r(t, 30.6, 32.0, 0, 1, Easing.out(Easing.quad));
  const ph2 = t >= 32.2;
  return (
    <AbsoluteFill>
      {!ph2 && (
        <AbsoluteFill style={{opacity: r(t, 31.9, 32.2, 1, 0)}}>
          <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.white, transform: `scale(${pop(t, 27.0, 0.4)})`}}>DURÓ POCO…</div>
          <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.gold, lineHeight: 1, opacity: r(t, 28.7, 29.0)}}>1975</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <line x1={140} x2={940} y1={1150} y2={1150} stroke={C.line} strokeWidth={4} />
            <path d={`M140 1140 Q 600 1130 ${140 + 800 * line} ${1140 - Math.pow(line, 2) * 520}`} fill="none" stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={r(t, 30.6, 30.8)} />
            <text x={140} y={1215} textAnchor="start" fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.red} opacity={r(t, 31.2, 31.5)}>INFLACIÓN DESATADA ↗</text>
          </svg>
        </AbsoluteFill>
      )}
      {ph2 && (
        <AbsoluteFill style={{opacity: r(t, 32.2, 32.5)}}>
          <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 90, color: C.white}}>VUELVE EL <span style={{color: C.gold}}>PESO</span></div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}><Coin id="p75" x={540} y={650} R={190 * pop(t, 32.3, 0.5)} metal="gold" label="1" sub="PESO" spin={Math.max(0.15, Math.abs(Math.cos(t * 1.8)))} /></svg>
          <Convert t={t} at={32.9} from="ESCUDOS" to="PESO" y={900} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 6. polímero y redondeo ----------
const Moderno: React.FC<{t: number}> = ({t}) => {
  const ph2 = t >= 42.1;
  const shine = ((t - 38) * 0.6) % 1;
  return (
    <AbsoluteFill>
      {!ph2 && (
        <AbsoluteFill style={{opacity: r(t, 41.8, 42.1, 1, 0)}}>
          <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.gold, lineHeight: 1, opacity: r(t, 37.6, 37.9)}}>2004</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="bill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6fae7d" /><stop offset="1" stopColor="#3d7a5a" /></linearGradient>
              <clipPath id="bclip"><rect x={-330} y={-170} width={660} height={340} rx={22} /></clipPath>
            </defs>
            <g transform={`translate(540 760) rotate(${-4 + Math.sin(t * 1.5) * 2}) scale(${pop(t, 38.0, 0.5)})`}>
              <g clipPath="url(#bclip)">
                <rect x={-330} y={-170} width={660} height={340} fill="url(#bill)" />
                <rect x={-310} y={-150} width={620} height={300} rx={14} fill="none" stroke="#e9f5ec" strokeWidth={3} opacity={0.6} />
                <rect x={160} y={-110} width={110} height={150} rx={12} fill="#dff3ff" opacity={0.35} stroke="#ffffff" strokeWidth={3} />
                <text x={-280} y={-90} fontFamily={FONT} fontWeight={900} fontSize={70} fill="#f4fbf6">$2.000</text>
                <text x={-280} y={120} fontFamily={MONO} fontWeight={800} fontSize={24} fill="#e9f5ec">BANCO CENTRAL DE CHILE</text>
                <rect x={-330 + shine * 900 - 120} y={-200} width={60} height={400} fill="#fff" opacity={0.3} transform="rotate(20)" />
              </g>
            </g>
          </svg>
          <Chip t={t} at={39.3} y={1060} bg={C.gold} fg={C.bg} size={42}>PRIMER BILLETE DE POLÍMERO</Chip>
        </AbsoluteFill>
      )}
      {ph2 && (
        <AbsoluteFill style={{opacity: r(t, 42.1, 42.4)}}>
          <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.gold, lineHeight: 1}}>2017</div>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {[['1', 'silver', 360], ['5', 'gold', 720]].map(([l, m, x]) => {
              const fade = r(t, 45.3, 46.2);
              return (
                <g key={l} opacity={1 - fade * 0.75}>
                  <Coin id={'m' + l} x={x as number} y={620} R={130 * pop(t, l === '1' ? 43.4 : 43.8, 0.4)} metal={m as string} label={'$' + l} />
                  {t > 45.2 && <path d={`M${(x as number) - 110} 510 L${(x as number) + 110} 730 M${(x as number) + 110} 510 L${(x as number) - 110} 730`} stroke={C.red} strokeWidth={16} strokeLinecap="round" opacity={r(t, 45.2, 45.4)} />}
                </g>
              );
            })}
          </svg>
          {t > 47.3 && (
            <div style={{position: 'absolute', top: 850, left: 130, right: 130, background: C.panel, border: `3px solid ${C.gold}`, borderRadius: 24, padding: '16px 24px', transform: `scale(${pop(t, 47.35, 0.4)})`}}>
              <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 24, color: C.gold, textAlign: 'center'}}>REDONDEO EN EFECTIVO</div>
              {[['$1.995', '$1.990', '↓'], ['$1.996', '$2.000', '↑']].map(([a, b, ar]) => (
                <div key={a} style={{display: 'flex', justifyContent: 'center', gap: 20, fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.white, marginTop: 6}}>
                  <span>{a}</span><span style={{color: C.gold}}>{ar}</span><span style={{color: C.gold}}>{b}</span>
                </div>
              ))}
            </div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 7. CTA ----------
const Cta: React.FC<{t: number}> = ({t}) => {
  const btn = pop(t, 53.6, 0.5);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.white, lineHeight: 1.03, opacity: r(t, 49.95, 50.3)}}>
        ¿Todavía guardas una<br /><span style={{color: C.gold}}>moneda de $1?</span>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform={`translate(0 ${-Math.abs(Math.sin(t * 2.6)) * 60})`}><Coin id="cta" x={540} y={720} R={170 * pop(t, 50.2, 0.5)} metal="silver" label="$1" spin={Math.max(0.08, Math.abs(Math.cos(t * 5.2)))} /></g>
      </svg>
      <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted, opacity: r(t, 53.3, 53.6)}}>💬 Te leo en comentarios</div>
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1070, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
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
      <Timeline t={t} />
      <Scene t={t} span={S.hook} first><Hook t={t} /></Scene>
      <Scene t={t} span={S.colonia}><Colonia t={t} /></Scene>
      <Scene t={t} span={S.peso}><Peso t={t} /></Scene>
      <Scene t={t} span={S.escudo}><Escudo t={t} /></Scene>
      <Scene t={t} span={S.peso75}><Peso75 t={t} /></Scene>
      <Scene t={t} span={S.moderno}><Moderno t={t} /></Scene>
      <Scene t={t} span={S.cta} last><Cta t={t} /></Scene>
      <Captions t={t} data={caps} />
    </AbsoluteFill>
  );
};

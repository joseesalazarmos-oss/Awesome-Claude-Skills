import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C, Captions, Chip, FONT, INOUT, MONO, Medallion, SERIF, Scene, pop, r} from './ui';
import {Big, Calendar, Chalkboard, ChileMap, Drift, M, Person, Pin, lerpCam, rnd, scr} from './kit';
import caps from './captions1.json';

export const D1 = 55.8;
const S = {hook: [0, 5.1], origen: [5.1, 15.0], estudio: [15.0, 23.4], mistral: [23.4, 32.7], tinto: [32.7, 36.6], campana: [36.6, 46.4], teaser: [46.4, D1]};
const WINE = '#8e1b2a';

// copa de vino que se llena
const Glass: React.FC<{t: number; x: number; y: number; s?: number; fill: number}> = ({t, x, y, s = 1, fill}) => {
  const lvl = 150 - fill * 95;
  const wave = Array.from({length: 13}).map((_, i) => `${i ? 'L' : 'M'}${-80 + i * 13.3} ${lvl + Math.sin(t * 6 + i * 0.8) * 4 * fill}`).join(' ');
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><clipPath id="bowl"><path d="M-78 40 Q-82 150 0 175 Q82 150 78 40Z" /></clipPath></defs>
      <g clipPath="url(#bowl)"><path d={`${wave} L80 200 L-80 200Z`} fill={WINE} /></g>
      <path d="M-78 40 Q-82 150 0 175 Q82 150 78 40Z" fill="rgba(255,255,255,.08)" stroke="#e6e9f2" strokeWidth={5} />
      <path d="M0 175V300M-60 304h120" stroke="#e6e9f2" strokeWidth={6} strokeLinecap="round" />
      <path d="M-56 60 Q-60 120 -30 150" stroke="#fff" strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------- 1. gancho ----------
const Hook: React.FC<{t: number}> = ({t}) => {
  const fill = r(t, 0.2, 2.2, 0, 1, Easing.inOut(Easing.quad));
  const pour = t > 0.1 && t < 2.2;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 44, letterSpacing: 8, color: C.muted}}>LE DECÍAN</div>
      <div style={{position: 'absolute', top: 280, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontStyle: 'italic', fontSize: 150, color: C.white,
        transform: `scale(${1.1 - 0.1 * r(t, 0, 0.5)})`, textShadow: `0 0 40px ${WINE}`}}>«Don <span style={{color: '#e0485c'}}>Tinto</span>»</div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {pour && <path d={`M292 610 Q 330 640 ${360} ${720 - fill * 20}`} stroke={WINE} strokeWidth={10} fill="none" strokeLinecap="round" />}
        {pour && <g transform="translate(240 590) rotate(-55)"><rect x={-30} y={-110} width={60} height={150} rx={16} fill="#1d3b24" /><rect x={-12} y={-150} width={24} height={50} rx={6} fill="#1d3b24" /><rect x={-26} y={-60} width={52} height={50} fill="#e9e4d6" /></g>}
        <Glass t={t} x={360} y={640} s={1.25} fill={fill} />
      </svg>
      <Medallion x={760} y={830} R={150} initials="PAC" s={pop(t, 2.45, 0.5)} />
      <Chip t={t} at={3.1} y={1180} bg={C.gold} fg={C.bg} size={40}>DE LOS PRESIDENTES MÁS RECORDADOS</Chip>
    </AbsoluteFill>
  );
};

// ---------- 2. origen campesino ----------
const Landscape: React.FC<{t: number; dark: number}> = ({t, dark}) => {
  const px = (k: number) => -(t - 5.1) * k;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', filter: `brightness(${1 - dark * 0.45}) saturate(${1 - dark * 0.6})`}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14255a" /><stop offset=".6" stopColor="#3b4f8a" /><stop offset="1" stopColor="#e8a65a" /></linearGradient>
      </defs>
      <rect x={0} y={380} width={1080} height={900} fill="url(#sky)" />
      <circle cx={760} cy={880} r={70} fill="#ffd27a" opacity={0.9} />
      <g transform={`translate(${px(4)} 0)`}>
        <path d="M-100 1000 L80 760 L200 860 L360 680 L520 840 L660 700 L820 860 L980 720 L1200 1000Z" fill="#5a6ea8" />
        <path d="M80 760 L120 800 L140 790 L200 860 L170 820 Z M360 680 L400 730 L430 720 L470 780 Z M660 700 L700 750 L730 740 L760 790Z M980 720 L1020 770 L1050 760Z" fill="#f4f1e6" />
      </g>
      <g transform={`translate(${px(9)} 0)`}><path d="M-100 1060 Q200 940 420 1010 T900 990 T1300 1040 V1300 H-100Z" fill="#2f5a3a" /></g>
      {/* álamos */}
      {Array.from({length: 9}).map((_, i) => {
        const x = 40 + i * 120 + px(14) % 120, sw = Math.sin(t * 1.6 + i) * 3;
        return <g key={i} transform={`translate(${x} 1110) skewX(${sw})`}><rect x={-5} y={-30} width={10} height={40} fill="#4a3522" /><ellipse cx={0} cy={-120} rx={26} ry={100} fill="#3f7a46" /></g>;
      })}
      <rect x={0} y={1100} width={1080} height={180} fill="#6b5a3e" />
      {/* casa de adobe */}
      <g transform="translate(560 1170)">
        <rect x={-170} y={-120} width={340} height={120} fill="#d9b98c" />
        <path d="M-200 -120 L200 -120 L170 -175 L-170 -175Z" fill="#a8452f" />
        {Array.from({length: 13}).map((_, i) => <path key={i} d={`M${-195 + i * 30} -122 L${-168 + i * 28} -173`} stroke="#8e3825" strokeWidth={3} />)}
        <rect x={-30} y={-80} width={60} height={80} fill="#5b3d22" />
        <rect x={-130} y={-90} width={50} height={40} fill="#3a2a18" /><rect x={80} y={-90} width={50} height={40} fill="#3a2a18" />
        <rect x={-200} y={0} width={400} height={10} fill="#4a3522" />
      </g>
      <rect x={0} y={1278} width={1080} height={4} fill={C.bg} />
    </svg>
  );
};
const MiniChile: React.FC<{t: number; at: number}> = ({t, at}) => {
  const o = r(t, at, at + 0.4);
  const [px, py] = M.chile.places.pocuro;
  return (
    <svg width={210} height={760} viewBox="420 280 260 1000" style={{position: 'absolute', right: 40, top: 330, opacity: o, transform: `translateX(${(1 - o) * 60}px)`}}>
      <rect x={420} y={280} width={260} height={1000} rx={20} fill="rgba(10,20,48,.75)" />
      <path d={M.chile.countries.chile} fill="#2a4a92" stroke={C.gold} strokeWidth={3} />
      <circle cx={px} cy={py} r={16 + ((t * 0.8) % 1) * 30} fill="none" stroke={C.red} strokeWidth={4} opacity={1 - ((t * 0.8) % 1)} />
      <circle cx={px} cy={py} r={12} fill={C.red} />
    </svg>
  );
};
const Origen: React.FC<{t: number}> = ({t}) => {
  const yr = Math.round(r(t, 6.3, 7.4, 1850, 1879, Easing.out(Easing.cubic)));
  const dark = r(t, 12.3, 13.2);
  return (
    <AbsoluteFill>
      <Drift t={t} a={5.1} b={15} to={1.05} oy={1100}><Landscape t={t} dark={dark} /></Drift>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: r(t, 5.15, 5.5)}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white}}>Pedro Aguirre Cerda</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.gold, lineHeight: 1, opacity: r(t, 6.3, 6.5)}}>{yr}</div>
      </div>
      <MiniChile t={t} at={8.3} />
      <Chip t={t} at={8.4} x={300} y={460} bg={C.red} size={38}>📍 POCURO · LOS ANDES</Chip>
      <Chip t={t} at={10.9} x={300} y={540} bg={'#6b5a3e'} size={34}>FAMILIA CAMPESINA</Chip>
      {t > 12.4 && (
        <div style={{position: 'absolute', top: 1180, width: '100%', textAlign: 'center', opacity: r(t, 12.45, 12.9)}}>
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.white, background: 'rgba(10,20,48,.85)', padding: '12px 28px', borderRadius: 14}}>Huérfano de padre siendo niño</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3. profesor y abogado ----------
const Estudio: React.FC<{t: number}> = ({t}) => {
  const hands = r(t, 21.6, 22.0);
  return (
    <AbsoluteFill>
      <Drift t={t} a={15} b={23.4} to={1.05} oy={800}>
        <Chalkboard id="b1" t={t} at={15.05} lines={[['Profesor', 15.3], ['y abogado', 17.0]]} y={380} h={420} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {Array.from({length: 8}).map((_, i) => {
            const row = Math.floor(i / 4), col = i % 4;
            const x = 210 + col * 220 + row * 40, y = 1020 + row * 110;
            const p = pop(t, 19.35 + i * 0.08, 0.4);
            if (p <= 0) return null;
            const up = hands * (i % 3 !== 1 ? 1 : 0);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${p})`}>
                <Person x={0} y={0} s={1.2} c={row ? '#c9cfdf' : C.white} />
                {up > 0 && <rect x={12} y={-130 + (1 - up) * 40} width={9} height={56} rx={4} fill={row ? '#c9cfdf' : C.white} />}
                <rect x={-55} y={-6} width={110} height={18} rx={4} fill="#8b6b43" />
              </g>
            );
          })}
        </svg>
      </Drift>
      {t > 17.8 && (
        <div style={{position: 'absolute', left: 640, top: 760, width: 330, background: '#f4ecd6', borderRadius: 10, padding: '18px 20px', transform: `rotate(6deg) scale(${pop(t, 17.85, 0.45)})`,
          boxShadow: '0 16px 40px rgba(0,0,0,.5)', opacity: r(t, 19.2, 19.5, 1, 0.0)}}>
          <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: '#5b3d22', textAlign: 'center'}}>Universidad de Chile</div>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 44, color: C.bg, textAlign: 'center'}}>Título de Abogado</div>
          <div style={{width: 70, height: 70, borderRadius: 35, background: C.red, margin: '10px auto 0', border: `5px solid ${C.gold}`}} />
        </div>
      )}
      <Chip t={t} at={22.0} y={1270} bg={C.gold} fg={C.bg} size={38}>🍎 SIEMPRE PENSÓ COMO MAESTRO</Chip>
    </AbsoluteFill>
  );
};

// ---------- 4. Gabriela Mistral ----------
const MISTRAL_CAM: [number, {cx: number; cy: number; z: number}][] = [[28.9, {cx: 548, cy: 800, z: 2.2}], [30.4, {cx: 545, cy: 1120, z: 0.68}], [32.7, {cx: 545, cy: 1130, z: 0.66}]];
const Mistral: React.FC<{t: number}> = ({t}) => {
  const phB = t >= 28.9;
  if (!phB) {
    return (
      <AbsoluteFill style={{opacity: r(t, 28.6, 28.9, 1, 0)}}>
        <Big t={t} at={23.5} y={230} size={150} color={C.gold}>1918</Big>
        <Medallion x={540} y={560} R={110} initials="PAC" s={pop(t, 23.7, 0.45)} />
        <Chip t={t} at={25.3} y={720} bg={C.blue} size={36}>MINISTRO DE INSTRUCCIÓN PÚBLICA</Chip>
        {t > 27.2 && (
          <div style={{position: 'absolute', left: 170, top: 810, width: 740, background: '#f4ecd6', borderRadius: 12, padding: '26px 34px', transform: `rotate(-2deg) scale(${pop(t, 27.25, 0.45)})`,
            boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: '#8b6b43', letterSpacing: 4}}>NOMBRAMIENTO</div>
            <div style={{fontFamily: SERIF, fontSize: 44, color: C.bg, lineHeight: 1.15, marginTop: 8}}>Directora del Liceo de Niñas<br /><b>de Punta Arenas</b></div>
            <svg width={300} height={60} style={{marginTop: 8}}><path d={`M10 40 C 40 ${10 + Math.sin(t * 3) * 0} 70 50 100 25 S 160 45 190 20 S 250 40 290 30`} fill="none" stroke="#1f3b8f" strokeWidth={4}
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - r(t, 27.7, 28.5)} /></svg>
          </div>
        )}
      </AbsoluteFill>
    );
  }
  const cam = lerpCam(t, MISTRAL_CAM);
  const [sx, sy] = scr(cam, M.chile.places.santiago), [px, py] = scr(cam, M.chile.places.puntaarenas);
  const line = r(t, 29.3, 30.4, 0, 1, INOUT);
  return (
    <AbsoluteFill style={{opacity: r(t, 28.9, 29.2)}}>
      <ChileMap cam={cam}>
        <path d={`M${sx} ${sy} Q ${sx - 260} ${(sy + py) / 2} ${px} ${py}`} fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="16 12" pathLength={1}
          style={{clipPath: `inset(0 0 ${(1 - line) * 100}% 0)`}} />
        <Pin x={sx} y={sy} label="SANTIAGO" t={t} at={29.0} side="r" color={C.white} />
        <Pin x={px} y={py} label="PUNTA ARENAS" t={t} at={30.2} side="r" color={C.red} />
      </ChileMap>
      {t > 31.0 && (
        <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${pop(t, 31.05, 0.5)})`}}>
          <div style={{background: C.white, borderRadius: 24, padding: '22px 40px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 84, color: C.bg, lineHeight: 1}}>Gabriela Mistral</div>
            <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 26, color: C.red, marginTop: 10}}>FUTURA PREMIO NOBEL DE LITERATURA · 1945</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5. por qué "Don Tinto" ----------
const Tinto: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Big t={t} at={32.75} y={250} size={80}>¿Por qué <span style={{color: '#e0485c', fontFamily: SERIF, fontStyle: 'italic'}}>«Don Tinto»</span>?</Big>
    <div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40}}>
      <div style={{textAlign: 'center', transform: `scale(${pop(t, 34.15, 0.45)})`}}>
        <div style={{width: 260, height: 260, borderRadius: 130, background: 'radial-gradient(circle at 40% 35%, #b07a4f, #6e4426)', border: `6px solid ${C.gold}`, margin: '0 auto'}} />
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.white, marginTop: 20}}>PIEL MORENA</div>
      </div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 100, color: C.gold, opacity: r(t, 34.9, 35.1)}}>+</div>
      <div style={{textAlign: 'center', transform: `scale(${pop(t, 35.3, 0.45)})`}}>
        <svg width={260} height={260} viewBox="-130 -130 260 260">
          <circle r={124} fill="#1d3b24" stroke={C.gold} strokeWidth={6} />
          <path d="M0 -90 q20 -20 40 -10" stroke="#6b8f3a" strokeWidth={8} fill="none" />
          {[[0, -60], [-22, -38], [22, -38], [-44, -16], [0, -16], [44, -16], [-22, 6], [22, 6], [0, 28], [-12, 50], [12, 50]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y + Math.sin(t * 3 + i) * 1.5} r={21} fill={WINE} stroke="#5e0f1b" strokeWidth={3} />
          ))}
        </svg>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.white, marginTop: 20}}>SUS VIÑAS</div>
      </div>
    </div>
  </AbsoluteFill>
);

// ---------- 6. campaña de 1938 ----------
const Icon3: React.FC<{k: string}> = ({k}) => (
  <svg width={120} height={110} viewBox="-60 -55 120 110">
    {k === 'pan' && <g><ellipse rx={52} ry={30} fill="#d9a35b" /><path d="M-30 -10l12 20M-6 -14l12 20M18 -10l12 20" stroke="#a8703a" strokeWidth={6} strokeLinecap="round" /></g>}
    {k === 'techo' && <g><path d="M-50 -2L0 -44L50 -2" fill="none" stroke={C.red} strokeWidth={10} strokeLinejoin="round" /><rect x={-36} y={-4} width={72} height={48} fill="#e9e4d6" /><rect x={-10} y={14} width={20} height={30} fill="#6b5a3e" /></g>}
    {k === 'abrigo' && <g><path d="M-20 -44h40l30 22-10 22-14-8v52h-52v-52l-14 8-10-22z" fill={C.blue} /><path d="M0 -44v96" stroke={C.bg} strokeWidth={4} /><circle cx={6} cy={-10} r={4} fill={C.gold} /><circle cx={6} cy={10} r={4} fill={C.gold} /></g>}
  </svg>
);
const Campana: React.FC<{t: number}> = ({t}) => {
  const phB = t >= 43.3;
  const vA = Math.round(r(t, 43.6, 45.0, 0, 222720, Easing.out(Easing.cubic)));
  const vB = Math.round(r(t, 43.6, 45.0, 0, 218609, Easing.out(Easing.cubic)));
  const fmt = (n: number) => n.toLocaleString('es-CL');
  return (
    <AbsoluteFill>
      <Big t={t} at={36.65} y={230} size={150} color={C.gold}>1938</Big>
      {!phB && (
        <AbsoluteFill style={{opacity: r(t, 43.0, 43.3, 1, 0)}}>
          <Chip t={t} at={39.1} y={440} bg={C.red} size={44}>CANDIDATO DEL FRENTE POPULAR</Chip>
          <div style={{position: 'absolute', left: 150, top: 540, width: 780, height: 560, background: '#efe6cf', borderRadius: 8, transform: `rotate(-1.5deg) scale(${pop(t, 39.3, 0.5)})`,
            boxShadow: '0 20px 60px rgba(0,0,0,.5)', overflow: 'hidden'}}>
            <div style={{background: C.red, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.white}}>VOTE POR AGUIRRE CERDA</div>
            <div style={{display: 'flex', justifyContent: 'space-around', marginTop: 50}}>
              {[['pan', 'PAN', 41.35], ['techo', 'TECHO', 41.8], ['abrigo', 'ABRIGO', 42.15]].map(([k, l, at]) => (
                <div key={k as string} style={{textAlign: 'center', transform: `scale(${pop(t, at as number, 0.4)})`}}>
                  <Icon3 k={k as string} />
                  <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.bg}}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{position: 'absolute', bottom: 0, height: 40, width: '100%', background: C.blue}} />
          </div>
        </AbsoluteFill>
      )}
      {phB && (
        <AbsoluteFill style={{opacity: r(t, 43.3, 43.6)}}>
          <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 32, color: C.muted, letterSpacing: 4}}>ELECCIÓN PRESIDENCIAL · VOTOS</div>
          {[['Aguirre Cerda', vA, 222720, C.gold], ['Gustavo Ross', vB, 218609, '#8b93a8']].map(([n, v, tot, col], i) => (
            <div key={n as string} style={{position: 'absolute', left: 110, top: 560 + i * 200, width: 860}}>
              <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.white}}><span>{n}</span><span style={{color: col as string}}>{fmt(v as number)}</span></div>
              <div style={{height: 70, borderRadius: 16, background: C.line, marginTop: 12, overflow: 'hidden'}}>
                <div style={{height: '100%', width: `${((v as number) / 222720) * 96}%`, background: col as string, borderRadius: 16}} />
              </div>
            </div>
          ))}
          {t > 45.0 && (
            <div style={{position: 'absolute', top: 990, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${pop(t, 45.05, 0.45)})`}}>
              <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 52, padding: '14px 36px', borderRadius: 16}}>¡GANÓ POR ≈ 4.000 VOTOS!</div>
            </div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 7. adelanto de la parte 2 ----------
const Teaser: React.FC<{t: number}> = ({t}) => {
  const btn = pop(t, 51.95, 0.5);
  const cards: [string, string, number][] = [['🏚️', 'UN TERREMOTO', 47.7], ['🚢', 'UN BARCO DE REFUGIADOS', 48.65], ['🧊', 'LA ANTÁRTICA', 50.35]];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', opacity: r(t, 46.45, 46.8)}}>
        <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 36, color: C.muted, letterSpacing: 6}}>EN LA</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.gold, lineHeight: 1, transform: `scale(${0.85 + 0.15 * pop(t, 46.5)})`}}>PARTE 2</div>
      </div>
      {cards.map(([ic, l, at], i) => {
        const p = pop(t, at, 0.45);
        return (
          <div key={l} style={{position: 'absolute', left: 120, right: 120, top: 520 + i * 160, height: 130, borderRadius: 28, background: C.panel, border: `3px solid ${C.line}`, display: 'flex',
            alignItems: 'center', gap: 30, padding: '0 36px', opacity: p > 0 ? 1 : 0, transform: `translateX(${(1 - Math.min(1, p)) * 120}px)`}}>
            <div style={{fontSize: 74}}>{ic}</div>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white}}>{l}</div>
          </div>
        );
      })}
      {btn > 0 && (
        <div style={{position: 'absolute', top: 1040, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${btn * (1 + 0.03 * Math.sin(t * 6))})`}}>
          <div style={{background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 52, padding: '18px 50px', borderRadius: 999, boxShadow: '0 0 40px rgba(217,55,42,.55)'}}>
            SÍGUEME · PARTE 2 →
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Parte1: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Audio src={staticFile('mix1.wav')} />
      <Background t={t} />
      <Scene t={t} span={S.hook} first><Hook t={t} /></Scene>
      <Scene t={t} span={S.origen}><Origen t={t} /></Scene>
      <Scene t={t} span={S.estudio}><Estudio t={t} /></Scene>
      <Scene t={t} span={S.mistral}><Mistral t={t} /></Scene>
      <Scene t={t} span={S.tinto}><Tinto t={t} /></Scene>
      <Scene t={t} span={S.campana}><Campana t={t} /></Scene>
      <Scene t={t} span={S.teaser} last><Teaser t={t} /></Scene>
      <Captions t={t} data={caps} />
      <div style={{position: 'absolute', top: 60, right: 50, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: C.gold, border: `3px solid ${C.gold}`, borderRadius: 999, padding: '6px 18px'}}>PARTE 1/2</div>
    </AbsoluteFill>
  );
};

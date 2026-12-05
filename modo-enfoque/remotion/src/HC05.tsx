import React from 'react';
import timeline from './hc05_timeline.json';
import { C, FONT, OText, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Person, Pill, rnd } from './HC01';

/* Historias de Chile · 5: «El milagro de la Mina San José» (2010) */
const LINES = timeline.lines as Line[];
export const HC05_DURATION = shortDuration(timeline);

const CREAM = '#efe6d2';
const RED = '#C0392B';
const OCHRE = '#c9925a';
const OCHRE2 = '#a8723f';
const ROCK = '#5a4332';
const ROCK2 = '#3e2e22';
const TUNNEL = '#120d0a';
const LAMP = '#fff3b0';
const GOLD = '#f6c46a';

const T: React.FC<{ x?: number; y: number; fs: number; fill?: string; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; family?: string; italic?: boolean; rot?: number }> = ({ x = 0, y, fs, fill = C.ink, children, anchor = 'middle', family = FONT, italic, rot = 0 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={family} fontSize={fs} fill={fill} fontStyle={italic ? 'italic' : undefined} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} style={{ dominantBaseline: 'middle' }}>{children}</text>
);

/* ---------- piezas ---------- */
const Dust: React.FC<{ t: number; at: number; x?: number; y?: number }> = ({ t, at, x = 540, y = 900 }) => {
  if (t < at) return null;
  const d = t - at;
  return (
    <g opacity={Math.max(0, 1 - d / 2.5)}>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = rnd(i) * Math.PI * 2, r = (60 + rnd(i + 3) * 260) * Math.min(1, d * 1.5);
        return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.6} r={40 + rnd(i + 5) * 60} fill="#b89a78" opacity={0.6} />;
      })}
    </g>
  );
};

/** corte de la mina: superficie arriba, rampa en zigzag, refugio al fondo */
const Section: React.FC<{ t: number; block?: number; refuge?: boolean; lamps?: boolean; surfaceY?: number }> = ({ t, block = 0, refuge = true, lamps = true, surfaceY = 520 }) => (
  <g>
    <rect width={1080} height={surfaceY} fill="#e9b97a" />
    <circle cx={880} cy={surfaceY - 250} r={70} fill="#fff1c4" opacity={0.9} />
    <path d={`M 0 ${surfaceY} L 200 ${surfaceY - 60} L 380 ${surfaceY - 20} L 620 ${surfaceY - 90} L 860 ${surfaceY - 30} L 1080 ${surfaceY - 70} V ${surfaceY + 10} H 0 Z`} fill={OCHRE} stroke={C.ink} strokeWidth={7} />
    <rect y={surfaceY} width={1080} height={1920 - surfaceY} fill={ROCK} />
    {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={surfaceY + 40 + rnd(i + 4) * 1100} r={10 + rnd(i + 2) * 26} fill={ROCK2} opacity={0.7} />)}
    <line x1={0} x2={1080} y1={surfaceY} y2={surfaceY} stroke={C.ink} strokeWidth={8} />
    {/* rampa en zigzag */}
    <path d={`M 160 ${surfaceY} L 880 ${surfaceY + 140} L 200 ${surfaceY + 280} L 880 ${surfaceY + 420} L 200 ${surfaceY + 560} L 760 ${surfaceY + 680}`} stroke={TUNNEL} strokeWidth={34} fill="none" strokeLinejoin="round" />
    {refuge && (
      <g>
        <rect x={700} y={surfaceY + 650} width={210} height={90} rx={12} fill={TUNNEL} stroke={C.ink} strokeWidth={6} />
        {lamps && [740, 790, 840, 870].map((lx, i) => <circle key={i} cx={lx} cy={surfaceY + 695} r={7 + Math.sin(t * 3 + i) * 1.5} fill={LAMP} />)}
      </g>
    )}
    {block > 0 && (
      <g transform={`translate(520 ${surfaceY + 215 - (1 - Math.min(1, block)) * 300})`}>
        <path d="M -230 -90 L 210 -110 L 250 80 L -200 100 Z" fill="#7a6250" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <path d="M -120 -60 L -40 20 M 60 -70 L 120 40" stroke={ROCK2} strokeWidth={8} />
      </g>
    )}
  </g>
);

const Drill: React.FC<{ x: number; y0: number; y1: number; col?: string }> = ({ x, y0, y1, col = '#9aa3ab' }) => (
  <g>
    <line x1={x} y1={y0} x2={x} y2={y1} stroke={col} strokeWidth={12} />
    <path d={`M ${x - 14} ${y1} L ${x + 14} ${y1} L ${x} ${y1 + 30} Z`} fill="#d6d3c8" stroke={C.ink} strokeWidth={4} />
  </g>
);

const Rig: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 0 L 0 -260 L 60 0" stroke="#c0392b" strokeWidth={14} fill="none" />
    <path d="M -40 -80 L 40 -80 M -25 -160 L 25 -160" stroke="#c0392b" strokeWidth={10} />
    <rect x={-80} y={-30} width={160} height={40} rx={8} fill="#f2b631" stroke={C.ink} strokeWidth={6} />
  </g>
);

const Capsule: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-48} y={-220} width={96} height={440} rx={44} fill="#f1efe8" stroke={C.ink} strokeWidth={9} />
    <rect x={-48} y={-90} width={96} height={60} fill="#d52b1e" />
    <rect x={-48} y={-30} width={96} height={60} fill="#0039a6" />
    <rect x={-48} y={-220} width={96} height={440} rx={44} fill="none" stroke={C.ink} strokeWidth={9} />
    <line x1={0} y1={-220} x2={0} y2={-900} stroke="#444" strokeWidth={6} />
    <rect x={-20} y={150} width={40} height={50} rx={8} fill="#9aa3ab" stroke={C.ink} strokeWidth={5} />
  </g>
);

/** minero con lámpara */
const Miner: React.FC<{ x: number; y: number; s: number; t: number; v?: number; face?: 'neutral' | 'determined' | 'sad' | 'proud' | 'tear' | 'shock'; ph?: number; pose?: { la?: [number, number]; ra?: [number, number]; ll?: [number, number]; rl?: [number, number] }; front?: React.ReactNode; beam?: boolean; look?: number }> = ({ x, y, s, t, v = 0, face = 'neutral', ph = 0, pose, front, beam = true, look = 0 }) => (
  <g>
    {beam && <path d={`M ${x} ${y - 346 * s} L ${x + 260 * s} ${y + 60 * s} L ${x - 260 * s} ${y + 60 * s} Z`} fill={LAMP} opacity={0.07 + 0.02 * Math.sin(t * 3 + ph)} />}
    <Person x={x} y={y} s={s} o="minero" v={v} face={face} look={look} pose={pose ?? { la: [-14, -6], ra: [14, 6] }} front={front} />
  </g>
);

const Globe: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#2c6487" stroke={C.ink} strokeWidth={9} />
    <defs><clipPath id="gl"><circle r={r - 4} /></clipPath></defs>
    <g clipPath="url(#gl)">
      {[0, 1, 2].map((i) => {
        const cx = ((t * 40 + i * 260) % 780) - 390;
        return <path key={i} d={`M ${cx - 90} -120 Q ${cx} -180 ${cx + 80} -100 Q ${cx + 120} 0 ${cx + 40} 120 Q ${cx - 60} 160 ${cx - 100} 40 Z`} fill="#8fb36a" stroke={C.ink} strokeWidth={5} />;
      })}
    </g>
  </g>
);

/* ================= ESCENAS ================= */

/* l01 Una roca de 700.000 toneladas selló la salida de una mina en el desierto de Atacama. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const hit = wt(p, 6) - 0.1;
  const bl = tw(t, hit - 0.5, hit, 0, 1, (x) => x * x);
  const sh = t > hit && t < hit + 0.6 ? Math.sin(t * 80) * 18 * (1 - (t - hit) / 0.6) : 0;
  return (
    <Stage bg={TUNNEL} push={0.05} origin={[540, 900]} text={<Title y={280} max={120} k={a} fill={GOLD} rot={-2}>700.000 TONELADAS</Title>}>
      <g transform={`translate(${sh} ${sh * 0.5})`}>
        <Section t={t} block={bl} />
        <Dust t={t} at={hit} x={520} y={780} />
      </g>
      <rect width={1080} height={1920} fill="#fff" opacity={t > hit && t < hit + 0.12 ? 0.5 : 0} />
    </Stage>
  );
};

/* l02 Durante 17 días, el mundo entero los dio por muertos. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const day = Math.min(17, Math.max(1, Math.round(tw(t, 0.1, wt(p, 2) + 0.2, 1, 17))));
  const a = usePop(wt(p, 7) - 0.1, 9);
  return (
    <Stage bg={TUNNEL} push={0.08} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={180} k={usePop(-0.05, 9)} fill={CREAM} rot={-2}>{`DÍA ${day}`}</Title>
        <Title y={430} max={110} k={a} fill={RED} rot={2}>SIN NOTICIAS</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill={TUNNEL} />
      <path d="M 0 700 Q 540 560 1080 700 V 1500 Q 540 1600 0 1500 Z" fill="#1d1510" />
      {[300, 540, 780].map((x, i) => <Miner key={i} x={x} y={1330} s={0.8} t={t} v={i} ph={i} face={i === 1 ? 'determined' : 'sad'} />)}
    </Stage>
  );
};

/* l03 5 de agosto de 2010. Mina San José, cerca de Copiapó. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), m = usePop(wt(p, 7) - 0.1, 10), c = usePop(wt(p, 12) - 0.1, 10);
  return (
    <Stage bg="#e2c79a" push={0.07} origin={[540, 1000]} text={<Title y={280} max={120} k={a} fill={CREAM} rot={-2}>5 DE AGOSTO DE 2010</Title>}>
      <rect width={1080} height={1920} fill="#e2c79a" />
      {Array.from({ length: 13 }).map((_, i) => <path key={i} d={`M -40 ${520 + i * 80} Q 300 ${470 + i * 85} 560 ${540 + i * 76} T 1120 ${500 + i * 84}`} stroke="#c9a874" strokeWidth={4} fill="none" opacity={0.7} />)}
      <T x={540} y={560} fs={40} fill="#8a6a40" italic family="Georgia, serif">Desierto de Atacama</T>
      {c > 0 && (
        <g transform={`translate(330 1180) scale(${c})`}>
          <rect x={-18} y={-18} width={36} height={36} fill={C.ink} />
          <T x={0} y={60} fs={52}>Copiapó</T>
        </g>
      )}
      {m > 0 && (
        <g transform={`translate(680 930) scale(${m})`}>
          <circle r={70 + Math.sin(t * 5) * 10} fill={RED} opacity={0.2} />
          <path d="M 0 0 Q -46 -60 -46 -96 A 46 46 0 1 1 46 -96 Q 46 -60 0 0 Z" fill={RED} stroke={C.ink} strokeWidth={7} />
          <circle cy={-96} r={16} fill="#e2c79a" />
          <T y={64} fs={58}>MINA SAN JOSÉ</T>
        </g>
      )}
      {m > 0 && <path d="M 340 1170 Q 500 1080 660 950" stroke="#8a6a40" strokeWidth={6} fill="none" strokeDasharray="16 12" opacity={Math.min(1, c)} />}
    </Stage>
  );
};

/* l04 Un derrumbe masivo dejó atrapados a 33 mineros, a unos 700 m bajo tierra. */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const d = tw(t, wt(p, 10), wt(p, 14), 0, 700);
  return (
    <Stage bg={TUNNEL} push={0.05} origin={[800, 1300]} text={
      <g>
        <Title y={280} max={150} k={a} fill={GOLD} rot={-2}>33 MINEROS</Title>
      </g>
    }>
      <Section t={t} block={1} />
      {d > 0 && (
        <g>
          <line x1={80} x2={80} y1={520} y2={520 + (d / 700) * 650} stroke={CREAM} strokeWidth={8} />
          <path d={`M 60 ${500 + (d / 700) * 650} L 80 ${520 + (d / 700) * 650} L 100 ${500 + (d / 700) * 650}`} stroke={CREAM} strokeWidth={8} fill="none" />
          <OText x={120} y={520 + (d / 700) * 400} size={64} fill={GOLD} anchor="start">{`${Math.round(d)} m`}</OText>
        </g>
      )}
    </Stage>
  );
};

/* l05 En el refugio quedaban raciones de atún, leche y agua... para un par de días. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 10) - 0.1, 9);
  const it = [wt(p, 6), wt(p, 7), wt(p, 9)].map((w) => popLite(t, w - 0.1));
  return (
    <Stage bg={TUNNEL} push={0.06} origin={[540, 1000]} text={<Title y={290} max={120} k={a} fill={RED} rot={-2}>PARA UN PAR DE DÍAS</Title>}>
      <rect width={1080} height={1920} fill={TUNNEL} />
      <path d="M 0 640 Q 540 520 1080 640 V 1400 H 0 Z" fill="#1d1510" />
      <circle cx={540} cy={980} r={360} fill={LAMP} opacity={0.08} />
      <rect x={180} y={1100} width={720} height={26} fill="#6b4a2e" stroke={C.ink} strokeWidth={7} />
      {it[0] > 0 && <g transform={`translate(330 1100) scale(${Math.min(1, it[0])})`}>{[-50, 0, 50].map((dx) => <g key={dx}><rect x={dx - 22} y={-40} width={44} height={40} rx={6} fill="#c9ced3" stroke={C.ink} strokeWidth={5} /><rect x={dx - 22} y={-30} width={44} height={16} fill="#3a7bbf" /></g>)}<T y={-80} fs={36} fill={CREAM}>atún</T></g>}
      {it[1] > 0 && <g transform={`translate(540 1100) scale(${Math.min(1, it[1])})`}><path d="M -30 0 L -30 -90 L 0 -120 L 30 -90 L 30 0 Z" fill="#fff" stroke={C.ink} strokeWidth={6} /><rect x={-30} y={-70} width={60} height={30} fill="#3a7bbf" /><T y={-150} fs={36} fill={CREAM}>leche</T></g>}
      {it[2] > 0 && <g transform={`translate(750 1100) scale(${Math.min(1, it[2])})`}><rect x={-26} y={-110} width={52} height={110} rx={14} fill="#9fd0ee" stroke={C.ink} strokeWidth={6} opacity={0.9} /><rect x={-12} y={-130} width={24} height={22} fill="#3a7bbf" stroke={C.ink} strokeWidth={4} /><T y={-160} fs={36} fill={CREAM}>agua</T></g>}
      <Miner x={160} y={1420} s={0.75} t={t} face="sad" beam={false} look={1} />
      <Miner x={920} y={1420} s={0.75} t={t} v={2} face="neutral" beam={false} look={-1} />
    </Stage>
  );
};

/* l06 Arriba, las máquinas perforaban a ciegas, buscando un espacio del tamaño de una habitación. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const dr = [0, 1, 2, 3].map((i) => tw(t, 0.2 + i * 0.4, 3.6 + i * 0.3, 520, [980, 1110, 1040, 1090][i]));
  return (
    <Stage bg={TUNNEL} push={0.05} origin={[540, 1000]} text={<Title y={280} max={110} k={a} fill={CREAM} rot={-2}>PERFORANDO A CIEGAS</Title>}>
      <Section t={t} lamps={false} />
      {[180, 380, 600, 960].map((x, i) => <g key={i}><Drill x={x} y0={520} y1={dr[i]} /><Rig x={x} y={515} s={0.6} /></g>)}
      <circle cx={805} cy={1215} r={90 + Math.sin(t * 4) * 8} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray="14 10" />
      <T x={805} y={1330} fs={40} fill={CREAM}>¿refugio?</T>
    </Stage>
  );
};

/* l07 Abajo, los mineros racionaron la comida: un par de cucharadas de atún... cada 48 horas. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9), b = usePop(wt(p, 12) - 0.1, 9);
  const sp = Math.sin(t * 3) * 10;
  return (
    <Stage bg={TUNNEL} push={0.06} origin={[540, 1050]} text={
      <g>
        <Title y={280} max={120} k={a} fill={CREAM} rot={-2}>2 CUCHARADAS</Title>
        <Title y={410} max={110} k={b} fill={GOLD} rot={2}>CADA 48 HORAS</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill={TUNNEL} />
      <circle cx={540} cy={1000} r={420} fill={LAMP} opacity={0.08} />
      <Miner x={330} y={1380} s={0.9} t={t} face="determined" look={1} beam={false} pose={{ la: [-14, -6], ra: [50, 120] }} />
      <Miner x={760} y={1380} s={0.9} t={t} v={1} face="sad" look={-1} beam={false} pose={{ la: [-60, -130], ra: [14, 6] }} />
      {/* lata y cuchara */}
      <g transform={`translate(545 ${1100 + sp})`}>
        <rect x={-40} y={-30} width={80} height={50} rx={8} fill="#c9ced3" stroke={C.ink} strokeWidth={6} />
        <rect x={-40} y={-20} width={80} height={18} fill="#3a7bbf" />
        <g transform="rotate(-30)"><line x1={0} y1={-40} x2={0} y2={-150} stroke="#c9ced3" strokeWidth={10} strokeLinecap="round" /><ellipse cx={0} cy={-40} rx={18} ry={12} fill="#c9ced3" stroke={C.ink} strokeWidth={4} /></g>
      </g>
    </Stage>
  );
};

/* l08 Hasta que el 22 de agosto, una sonda volvió a la superficie con un papel amarrado. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const up = tw(t, wt(p, 7), wt(p, 11) + 0.3, 1160, 560);
  const pp = popLite(t, wt(p, 14) - 0.1);
  return (
    <Stage bg={TUNNEL} push={0.05} origin={[540, 700]} text={<Title y={280} max={130} k={a} fill={GOLD} rot={-2}>22 DE AGOSTO</Title>}>
      <Section t={t} />
      <line x1={540} y1={520} x2={540} y2={up + 60} stroke="#9aa3ab" strokeWidth={14} />
      <g transform={`translate(540 ${up})`}>
        <path d="M -16 60 L 16 60 L 0 100 Z" fill="#d6d3c8" stroke={C.ink} strokeWidth={4} />
        <g transform={`rotate(${Math.sin(t * 6) * 8}) scale(${Math.max(0.5, Math.min(1, pp))})`}>
          <rect x={18} y={0} width={70} height={56} fill="#fff" stroke={C.ink} strokeWidth={4} />
          <path d="M 28 16 L 76 16 M 28 30 L 70 30 M 28 44 L 60 44" stroke={RED} strokeWidth={4} />
        </g>
      </g>
      <Rig x={540} y={515} s={0.7} />
    </Stage>
  );
};

/* l09 Escrito con plumón rojo, decía: «Estamos bien en el refugio los 33». */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const w0 = wt(p, 5) - 0.05;
  const lines = ['ESTAMOS BIEN', 'EN EL REFUGIO', 'LOS 33'];
  const reveal = tw(t, w0, wt(p, 13) + 0.4, 0, 1, (x) => x);
  return (
    <Stage bg="#2a2018" push={0.07} origin={[540, 1000]} text={null}>
      <rect width={1080} height={1920} fill="#2a2018" />
      <circle cx={540} cy={980} r={520} fill={GOLD} opacity={0.08 + 0.1 * reveal} />
      <g transform="translate(540 1000) rotate(-3)">
        <rect x={-420} y={-330} width={840} height={600} fill="#fbf8ef" stroke={C.ink} strokeWidth={10} />
        {[-220, -100, 20, 140].map((y) => <line key={y} x1={-380} x2={380} y1={y} y2={y} stroke="#c8d6e6" strokeWidth={4} />)}
        <defs>
          <clipPath id="wr"><rect x={-420} y={-330} width={840 * Math.min(1, reveal * 3)} height={200} /><rect x={-420} y={-130} width={840 * Math.max(0, Math.min(1, reveal * 3 - 1))} height={140} /><rect x={-420} y={10} width={840 * Math.max(0, Math.min(1, reveal * 3 - 2))} height={260} /></clipPath>
        </defs>
        <g clipPath="url(#wr)">
          {lines.map((ln, i) => <T key={i} x={-370} y={-170 + i * 140} fs={104} fill="#d11f1f" anchor="start" rot={-2 + i}>{ln}</T>)}
        </g>
      </g>
      <T x={540} y={420} fs={52} fill={CREAM}>«ESCRITO CON PLUMÓN ROJO»</T>
    </Stage>
  );
};

/* l10 Chile entero estalló de alegría. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.15, 9);
  return (
    <Stage bg="#e9b97a" push={0.05} origin={[540, 1100]} text={<Title y={300} max={150} k={a} fill="#fff" rot={-2}>¡ESTÁN VIVOS!</Title>}>
      <rect width={1080} height={1920} fill="#e9b97a" />
      <rect y={1300} width={1080} height={620} fill={OCHRE} />
      {Array.from({ length: 50 }).map((_, i) => {
        const y = ((t * (300 + rnd(i) * 200) + rnd(i + 1) * 1900) % 1900);
        return <rect key={i} x={rnd(i + 2) * 1080} y={y} width={18} height={10} fill={['#d52b1e', '#0039a6', '#fff'][i % 3]} transform={`rotate(${t * 200 + i * 37} ${rnd(i + 2) * 1080} ${y})`} />;
      })}
      {[[180, 'obrero', 0], [420, 'campesino', 0], [660, 'minero', 1], [900, 'ingeniero', 0]].map(([x, o, v], i) => (
        <Person key={i} x={x as number} y={1360 + Math.abs(Math.sin(t * 6 + i)) * -30} s={0.72} o={o as any} v={v as number} face="proud" pose={{ la: [-160, -170], ra: [160, 170] }} />
      ))}
    </Stage>
  );
};

/* l11 Pero aún había que sacarlos. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.15, 9);
  return (
    <Stage bg={TUNNEL} push={0.08} origin={[800, 1300]} text={<Title y={290} max={130} k={a} fill={CREAM} rot={-2}>AÚN HABÍA QUE SACARLOS</Title>}>
      <Section t={t} block={1} />
      <line x1={805} y1={520} x2={805} y2={1170} stroke={GOLD} strokeWidth={6} strokeDasharray="16 14" />
      <OText x={880} y={900} size={70} fill={GOLD} anchor="start">?</OText>
    </Stage>
  );
};

/* l12 Se perforó un ducto de rescate, y bajó la cápsula Fénix 2. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9), b = usePop(wt(p, 9) - 0.1, 10);
  const dig = tw(t, 0, wt(p, 5) + 0.4, 520, 1170);
  const cap = tw(t, wt(p, 7), wt(p, 11) + 0.4, 420, 1010);
  return (
    <Stage bg={TUNNEL} push={0.04} origin={[540, 900]} text={
      <g>
        <Title y={280} max={120} k={a} fill={CREAM} rot={-2}>DUCTO DE RESCATE</Title>
        <Pill x={540} y={420} k={b} txt="CÁPSULA FÉNIX 2" fs={58} fill={GOLD} />
      </g>
    }>
      <Section t={t} block={1} />
      <rect x={512} y={520} width={56} height={dig - 520} fill={TUNNEL} stroke="#8a7a6a" strokeWidth={4} />
      {t > wt(p, 7) - 0.1 && <Capsule x={540} y={cap} s={0.42} />}
      <Rig x={540} y={515} s={0.8} />
    </Stage>
  );
};

/* l13 El 13 de octubre, después de 69 días, los 33 salieron con vida. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 6) - 0.1, 10);
  const n = Math.min(33, Math.max(0, Math.round(tw(t, wt(p, 10), wt(p, 16) + 0.3, 0, 33))));
  const out = tw(t, wt(p, 13), wt(p, 16), 0, 1);
  return (
    <Stage bg="#0f1726" push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={130} k={a} fill={CREAM} rot={-2}>13 DE OCTUBRE</Title>
        <Pill x={540} y={420} k={b} txt="69 DÍAS" fs={60} fill={GOLD} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#0f1726" />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 3) * 500 + 480} r={2 + rnd(i + 1) * 2} fill="#fff" opacity={0.6} />)}
      <path d="M 0 1250 Q 540 1200 1080 1250 V 1920 H 0 Z" fill={OCHRE2} />
      {/* focos */}
      <path d="M 120 1250 L 380 760 L 460 780 Z" fill="#fffbe0" opacity={0.1} />
      <path d="M 960 1250 L 700 760 L 620 780 Z" fill="#fffbe0" opacity={0.1} />
      <Capsule x={540} y={1080} s={0.62} />
      <Person x={540 + out * 220} y={1330} s={0.85} o="minero" face="proud" pose={{ la: [-150, -170], ra: [20, 10] }}
        front={<g><rect x={-58} y={-286} width={50} height={22} rx={8} fill="#111" /><rect x={8} y={-286} width={50} height={22} rx={8} fill="#111" /><line x1={-8} x2={8} y1={-278} y2={-278} stroke="#111" strokeWidth={5} /></g>} />
      <g transform="translate(540 1620)">
        <rect x={-170} y={-70} width={340} height={140} rx={24} fill={CREAM} stroke={C.ink} strokeWidth={9} />
        <T y={6} fs={92} fill={C.ink}>{`${n}/33`}</T>
      </g>
    </Stage>
  );
};

/* l14 Millones de personas lo vieron en vivo, en todo el mundo. */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.05, 9), b = usePop(wt(p, 6) - 0.1, 10);
  const tvs = [[200, 760], [880, 760], [150, 1260], [930, 1260], [540, 1480]];
  return (
    <Stage bg="#1d2a3c" push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={150} k={a} fill={GOLD} rot={-2}>MILLONES</Title>
        <Pill x={540} y={420} k={b} txt="EN VIVO · EN TODO EL MUNDO" fs={48} fill={CREAM} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#1d2a3c" />
      <Globe x={540} y={1020} r={300} t={t} />
      {tvs.map(([x, y], i) => {
        const k = popLite(t, 0.2 + i * 0.25);
        return k > 0 && (
          <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1, k) * 0.8})`}>
            <rect x={-110} y={-80} width={220} height={160} rx={16} fill="#2a2a2a" stroke={C.ink} strokeWidth={7} />
            <rect x={-92} y={-64} width={184} height={128} fill="#0f1726" />
            <rect x={-12} y={-50} width={24} height={90} rx={12} fill="#f1efe8" />
            <rect x={-12} y={-10} width={24} height={14} fill="#d52b1e" />
            <circle cx={70} cy={-44} r={8} fill={RED} opacity={Math.sin(t * 8) > 0 ? 1 : 0.2} />
          </g>
        );
      })}
    </Stage>
  );
};

/* l15 Fue uno de los rescates mineros más impresionantes de la historia. */
const S15: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  return (
    <Stage bg="#e9a86a" push={0.05} origin={[540, 1100]} text={<Title y={300} max={130} k={a} fill="#fff" rot={-2}>UN RESCATE HISTÓRICO</Title>}>
      <rect width={1080} height={1920} fill="#e9a86a" />
      <circle cx={540} cy={1180} r={260} fill={GOLD} />
      <path d="M 0 1220 L 220 1140 L 420 1200 L 640 1120 L 860 1190 L 1080 1150 V 1920 H 0 Z" fill={OCHRE2} stroke={C.ink} strokeWidth={7} />
      <defs><filter id="sil5"><feFlood floodColor="#2a160c" result="c" /><feComposite in="c" in2="SourceAlpha" operator="in" /></filter></defs>
      <g filter="url(#sil5)">
        {Array.from({ length: 11 }).map((_, i) => <Person key={i} x={60 + i * 96} y={1300 + (i % 2) * 14} s={0.42} o="minero" pose={i % 3 === 0 ? { la: [-160, -170], ra: [14, 6] } : { la: [-14, -6], ra: [14, 6] }} />)}
      </g>
      {Array.from({ length: 11 }).map((_, i) => <circle key={i} cx={60 + i * 96} cy={1300 + (i % 2) * 14 - 0.42 * 346} r={7} fill={LAMP} />)}
    </Stage>
  );
};

/* l16 CTA */
const S16: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1, 9);
  const cm = p.L.words.length - 1;
  const bub = usePop(wt(p, cm) - 0.05, 9);
  const tag = usePop(p.L.end - p.s0 + 0.45, 12);
  return (
    <Stage bg="#e9b97a" push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={130} k={a} fill="#fff">¿DÓNDE ESTABAS TÚ?</Title>
        {tag > 0 && (
          <g transform={`translate(540 1700) scale(${tag})`}>
            <rect x={-360} y={-66} width={720} height={132} rx={66} fill={CREAM} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={C.ink} style={{ dominantBaseline: 'middle' }}>HISTORIAS DE CHILE</text>
          </g>
        )}
      </g>
    }>
      <rect width={1080} height={1920} fill="#e9b97a" />
      <path d="M 0 1250 L 300 1170 L 620 1230 L 1080 1160 V 1920 H 0 Z" fill={OCHRE} stroke={C.ink} strokeWidth={7} />
      <Person x={420} y={1340} s={0.95} o="minero" face="proud" look={1} pose={{ la: [-14, -6], ra: [150, 165] }} />
      <Bubble x={780} y={760} k={t > wt(p, cm) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

export const HC05: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]} duration={HC05_DURATION} />;

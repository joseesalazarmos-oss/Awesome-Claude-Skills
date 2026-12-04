import React from 'react';
import timeline from './hc02_timeline.json';
import { C, FONT, OText, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Flash, Person, Pill, rnd } from './HC01';

/* Historias de Chile · 2: «El Chacal de Nahueltoro» (1960–1963) */
const LINES = timeline.lines as Line[];
export const HC02_DURATION = shortDuration(timeline);

const CREAM = '#efe6d2';
const RED = '#C0392B';
const SEPIA = '#2a2118';
const COLD = '#141b26';
const PAPER = '#e9dfc7';

/** gradación de color: «cold» (azul frío desaturado) o «sepia» (archivo) */
const Grade: React.FC<{ id: string; kind: 'cold' | 'sepia' | 'warm'; children: React.ReactNode }> = ({ id, kind, children }) => {
  const m = {
    cold: '0.30 0.40 0.10 0 0  0.28 0.45 0.12 0 0.01  0.30 0.45 0.25 0 0.05  0 0 0 1 0',
    sepia: '0.45 0.45 0.12 0 0.03  0.38 0.40 0.10 0 0.01  0.28 0.30 0.08 0 -0.01  0 0 0 1 0',
    warm: '0.75 0.25 0.05 0 0.02  0.20 0.65 0.05 0 0.01  0.15 0.20 0.45 0 0  0 0 0 1 0',
  }[kind];
  return (
    <g>
      <defs><filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={m} /></filter></defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

const T: React.FC<{ x?: number; y: number; fs: number; fill?: string; children: React.ReactNode; anchor?: 'middle' | 'start'; family?: string; italic?: boolean }> = ({ x = 0, y, fs, fill = C.ink, children, anchor = 'middle', family = FONT, italic }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={family} fontSize={fs} fill={fill} fontStyle={italic ? 'italic' : undefined} style={{ dominantBaseline: 'middle' }}>{children}</text>
);

const Stamp: React.FC<{ x: number; y: number; k: number; txt: string; rot?: number; col?: string; fs?: number }> = ({ x, y, k, txt, rot = -10, col = RED, fs = 100 }) => {
  if (k <= 0) return null;
  const sc = 1 + Math.max(0, 1 - k) * 1.5;
  const w = txt.length * fs * 0.33 + 50;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, k * 1.4) * 0.92}>
      <rect x={-w} y={-fs * 0.7} width={2 * w} height={fs * 1.4} rx={18} fill="none" stroke={col} strokeWidth={14} />
      <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} style={{ dominantBaseline: 'middle' }} letterSpacing={4}>{txt}</text>
    </g>
  );
};

/** muro de la cárcel con ventana enrejada */
const PrisonWall: React.FC<{ light?: number; window?: boolean }> = ({ light = 0, window = true }) => (
  <g>
    <rect width={1080} height={1920} fill="#3a3a3e" />
    {Array.from({ length: 30 }).map((_, r) => Array.from({ length: 8 }).map((__, c) => (
      <rect key={`${r}-${c}`} x={c * 150 - (r % 2) * 75} y={r * 70} width={146} height={66} fill="#45454a" stroke="#2a2a2e" strokeWidth={4} />
    )))}
    {window && (
      <g>
        <rect x={380} y={480} width={320} height={300} fill={light > 0 ? '#f6d48a' : '#1a2030'} stroke={C.ink} strokeWidth={10} />
        {light > 0 && <path d="M 380 780 L 700 780 L 1000 1500 L 80 1500 Z" fill="#f6d48a" opacity={0.12 * light} />}
        {[440, 500, 560, 620].map((x) => <rect key={x} x={x} y={480} width={16} height={300} fill="#222" />)}
      </g>
    )}
  </g>
);

/** radio antigua con ondas */
const Radio: React.FC<{ x: number; y: number; s?: number; t: number; on?: number }> = ({ x, y, s = 1, t, on = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 && [0, 1, 2].map((i) => {
      const ph = (t * 0.9 + i / 3) % 1;
      return <path key={i} d={`M ${-60 - ph * 200} ${-150 - ph * 60} Q 0 ${-220 - ph * 200} ${60 + ph * 200} ${-150 - ph * 60}`} stroke={CREAM} strokeWidth={8} fill="none" opacity={(1 - ph) * on} strokeLinecap="round" />;
    })}
    <rect x={-170} y={-130} width={340} height={230} rx={40} fill="#6b4a2e" stroke={C.ink} strokeWidth={10} />
    <rect x={-140} y={-100} width={180} height={170} rx={20} fill="#c9b68a" stroke={C.ink} strokeWidth={7} />
    {[-80, -50, -20, 10].map((yy) => <line key={yy} x1={-130} x2={30} y1={yy} y2={yy} stroke="#8a7656" strokeWidth={5} />)}
    <circle cx={100} cy={-40} r={34} fill="#3a2a1a" stroke={C.ink} strokeWidth={6} />
    <circle cx={100} cy={40} r={24} fill="#3a2a1a" stroke={C.ink} strokeWidth={6} />
  </g>
);

const Candle: React.FC<{ x: number; y: number; s?: number; t: number; k: number; i: number }> = ({ x, y, s = 1, t, k, i }) => {
  if (k <= 0) return null;
  const fl = Math.sin(t * 11 + i * 2) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)})`}>
      <circle cy={-130} r={90} fill="#ffcf7a" opacity={0.15} />
      <rect x={-22} y={-90} width={44} height={90} rx={6} fill="#efe6d2" stroke={C.ink} strokeWidth={6} />
      <path d={`M 0 -150 Q ${16 + fl} -110 0 -94 Q ${-16 + fl} -110 0 -150 Z`} fill="#ffc04a" stroke={C.ink} strokeWidth={4} />
    </g>
  );
};

const Newspaper: React.FC<{ x: number; y: number; k: number; rot?: number; head: string; head2?: string; date: string; s?: number }> = ({ x, y, k, rot = 0, head, head2, date, s = 1 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot + (1 - Math.min(1, k)) * 200}) scale(${s * Math.min(1.05, k)})`}>
      <rect x={-372} y={-252} width={760} height={520} fill="#000" opacity={0.35} />
      <rect x={-380} y={-260} width={760} height={520} fill={PAPER} stroke={C.ink} strokeWidth={9} />
      <T y={-212} fs={42} fill="#555" family="Georgia, serif">EL DIARIO · {date}</T>
      <line x1={-340} x2={340} y1={-180} y2={-180} stroke={C.ink} strokeWidth={6} />
      <T y={-100} fs={84} fill={C.ink}>{head}</T>
      {head2 && <T y={0} fs={84} fill={RED}>{head2}</T>}
      {[80, 120, 160, 200].map((yy) => <line key={yy} x1={-340} x2={yy === 200 ? 100 : 340} y1={yy} y2={yy} stroke="#9a937f" strokeWidth={11} strokeLinecap="round" />)}
    </g>
  );

const Rancho: React.FC<{ x: number; y: number; s?: number; light?: number }> = ({ x, y, s = 1, light = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-220} y={-260} width={440} height={260} fill="#7a6248" stroke={C.ink} strokeWidth={9} />
    {[-160, -80, 0, 80, 160].map((xx) => <line key={xx} x1={xx} x2={xx} y1={-250} y2={-10} stroke="#5d4934" strokeWidth={5} />)}
    <path d="M -270 -250 L 0 -400 L 270 -250 Z" fill="#a89060" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-150} y={-190} width={110} height={100} fill={light > 0 ? '#f6c46a' : '#141820'} stroke={C.ink} strokeWidth={7} opacity={1} />
    {light > 0 && <circle cx={-95} cy={-140} r={110} fill="#f6c46a" opacity={0.15 * light} />}
    <rect x={40} y={-170} width={110} height={170} fill="#3e2e1e" stroke={C.ink} strokeWidth={7} />
  </g>
);

/* ================= ESCENAS ================= */

/* l01 En 1963, Chile fusiló a un hombre... */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 7) - 0.05, 10);
  const dawn = tw(t, 0, 3, 0, 1);
  return (
    <Stage bg={COLD} push={0.07} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={190} k={a} fill={CREAM} rot={-2}>1963</Title>
        <Title y={430} max={120} k={b} fill={RED} rot={2}>FUSILADO</Title>
      </g>
    }>
      <Grade id="g1" kind="cold">
        <rect width={1080} height={1920} fill={COLD} />
        <rect width={1080} height={900} fill="#2a3448" opacity={0.6 + 0.3 * dawn} />
        {/* paredón */}
        <rect x={0} y={700} width={1080} height={620} fill="#5a5a5e" stroke={C.ink} strokeWidth={8} />
        {Array.from({ length: 9 }).map((_, r) => Array.from({ length: 8 }).map((__, c) => (
          <rect key={`${r}-${c}`} x={c * 150 - (r % 2) * 75} y={700 + r * 70} width={146} height={66} fill="#66666a" stroke="#45454a" strokeWidth={4} />
        )))}
        {/* poste vacío */}
        <rect x={520} y={820} width={40} height={520} fill="#4a3826" stroke={C.ink} strokeWidth={7} />
        <rect y={1320} width={1080} height={600} fill="#2a2a26" />
        <line x1={0} y1={1320} x2={1080} y2={1320} stroke={C.ink} strokeWidth={8} />
        {/* fusiles en silueta, abajo */}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${60 + i * 230} 1920) rotate(-28)`}>
            <rect x={-12} y={-560} width={24} height={600} rx={8} fill="#08090c" />
            <rect x={-30} y={-80} width={60} height={160} rx={14} fill="#08090c" />
          </g>
        ))}
      </Grade>
    </Stage>
  );
};

/* l02 que recién en la cárcel había aprendido a leer y a escribir. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), b = usePop(wt(p, 8) - 0.1, 9);
  const letters = 'ABC'.split('');
  return (
    <Stage bg={SEPIA} push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={b} fill={CREAM} rot={-2}>APRENDIÓ A LEER</Title>
        <Title y={410} max={110} k={a} fill={RED} rot={2}>EN LA CÁRCEL</Title>
      </g>
    }>
      <Grade id="g2" kind="sepia">
        <PrisonWall light={1} />
        <rect y={1300} width={1080} height={620} fill="#2a2620" />
        <Person x={430} y={1350} s={0.95} o="campesino" face="neutral" look={1} pose={{ la: [-30, 40], ra: [40, 80] }} />
        {/* mesa con cuaderno */}
        <rect x={420} y={1180} width={560} height={30} fill="#6b4a2e" stroke={C.ink} strokeWidth={8} />
        <rect x={460} y={1210} width={20} height={200} fill="#6b4a2e" stroke={C.ink} strokeWidth={6} />
        <rect x={920} y={1210} width={20} height={200} fill="#6b4a2e" stroke={C.ink} strokeWidth={6} />
        <g transform="translate(700 1160) rotate(-6)">
          <rect x={-120} y={-30} width={240} height={40} fill="#f1e8d2" stroke={C.ink} strokeWidth={6} />
          <line x1={-100} x2={60} y1={-12} y2={-12} stroke="#8a7a60" strokeWidth={5} />
        </g>
        {letters.map((L, i) => {
          const k = popLite(t, wt(p, 8) + i * 0.2);
          return k > 0 ? <OText key={i} x={600 + i * 130} y={1000 - Math.min(1, k) * 80 - Math.sin(t * 2 + i) * 10} size={110} fill={CREAM} scale={k} rot={-6 + i * 6}>{L}</OText> : null;
        })}
      </Grade>
    </Stage>
  );
};

/* l03 Agosto de 1960. Nahueltoro, cerca de San Carlos. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.05, 9), pin = usePop(wt(p, 5) - 0.1, 9), sc = usePop(wt(p, 8) - 0.1, 10);
  return (
    <Stage bg={SEPIA} push={0.08} origin={[560, 1000]} text={<Title y={280} max={140} k={a} fill={CREAM} rot={-2}>AGOSTO 1960</Title>}>
      <Grade id="g3" kind="sepia">
        <rect width={1080} height={1920} fill={PAPER} />
        {/* curvas de nivel */}
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d={`M -50 ${520 + i * 90} Q 260 ${460 + i * 90 + Math.sin(i) * 60} 540 ${540 + i * 80} T 1130 ${500 + i * 95}`} stroke="#b09a72" strokeWidth={4} fill="none" opacity={0.7} />
        ))}
        <path d="M -20 760 Q 300 860 520 820 Q 760 780 1100 900" stroke="#6f8fa8" strokeWidth={16} fill="none" />
        <T x={900} y={850} fs={36} fill="#4a5f70" family="Georgia, serif" italic>río Ñuble</T>
        <path d="M 200 1500 L 900 1500" stroke="#8a7656" strokeWidth={6} strokeDasharray="20 14" />
        <T x={540} y={1550} fs={34} fill="#6a5a40" family="Georgia, serif">REGIÓN DE ÑUBLE · CHILE</T>
        {/* San Carlos */}
        {sc > 0 && (
          <g transform={`translate(760 1180) scale(${sc})`}>
            <rect x={-18} y={-18} width={36} height={36} fill={C.ink} />
            <T x={30} y={0} fs={52} anchor="start" family="Georgia, serif">San Carlos</T>
          </g>
        )}
        {/* Nahueltoro */}
        {pin > 0 && (
          <g transform={`translate(420 1000) scale(${pin})`}>
            <circle r={70 + Math.sin(t * 5) * 10} fill={RED} opacity={0.2} />
            <path d="M 0 0 Q -46 -60 -46 -96 A 46 46 0 1 1 46 -96 Q 46 -60 0 0 Z" fill={RED} stroke={C.ink} strokeWidth={7} />
            <circle cy={-96} r={16} fill={PAPER} />
            <T y={70} fs={62}>NAHUELTORO</T>
          </g>
        )}
      </Grade>
    </Stage>
  );
};

/* l04 Jorge del Carmen Valenzuela, un campesino analfabeto, hundido en la miseria y el alcohol... */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const nm = usePop(wt(p, 0) - 0.05, 10), an = usePop(wt(p, 6) - 0.05, 12), mi = usePop(wt(p, 10) - 0.1, 9);
  const walk = Math.sin(t * 5) * 10;
  return (
    <Stage bg={SEPIA} push={0.05} origin={[540, 1000]} text={
      <g>
        <Pill x={540} y={300} k={nm} txt="JORGE DEL CARMEN VALENZUELA" fs={46} fill={CREAM} />
        <Title y={430} max={100} k={mi} fill={CREAM} rot={2}>MISERIA Y ALCOHOL</Title>
      </g>
    }>
      <Grade id="g4" kind="sepia">
        <rect width={1080} height={1920} fill="#5a5048" />
        <rect y={1300} width={1080} height={620} fill="#6a5a44" />
        <path d="M 300 1920 L 480 1300 L 600 1300 L 820 1920 Z" fill="#8a7656" />
        <line x1={0} y1={1300} x2={1080} y2={1300} stroke={C.ink} strokeWidth={8} />
        <Rancho x={840} y={1300} s={0.7} />
        {/* álamos */}
        {[80, 200].map((x, i) => <g key={i}><rect x={x - 8} y={900} width={16} height={400} fill="#3a2a1a" /><ellipse cx={x} cy={850} rx={60} ry={220} fill="#3e4a32" stroke={C.ink} strokeWidth={6} /></g>)}
        <Person x={500} y={1360} s={1.0} o="campesino" face="sad" look={-0.5} rot={Math.sin(t * 2.5) * 3}
          pose={{ la: [-20 - walk, -10], ra: [30, 40], ll: [walk, 0], rl: [-walk, 0] }}
          front={<g transform="translate(150 -60) rotate(20)"><rect x={-18} y={-80} width={36} height={90} rx={10} fill="#3e6a4a" stroke={C.ink} strokeWidth={6} /><rect x={-9} y={-112} width={18} height={36} fill="#3e6a4a" stroke={C.ink} strokeWidth={5} /></g>} />
      </Grade>
      <Stamp x={540} y={780} k={an} txt="ANALFABETO" fs={84} rot={-8} />
    </Stage>
  );
};

/* l05 asesinó a Rosa Rivas y a sus cinco hijos. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const off = wt(p, 2) - 0.1;
  const lit = t < off ? 1 : 0;
  const c = [0, 1, 2, 3, 4, 5].map((i) => popLite(t, wt(p, 2) + (i === 0 ? 0 : 0.3 + i * 0.13)));
  const lbl = usePop(wt(p, 2) - 0.05, 10), lbl2 = usePop(wt(p, 7) - 0.05, 10);
  return (
    <Stage bg="#0a0c10" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={290} max={110} k={lbl} fill={CREAM} rot={0}>ROSA RIVAS</Title>
        <Title y={410} max={100} k={lbl2} fill={CREAM} rot={0}>Y SUS CINCO HIJOS</Title>
      </g>
    }>
      <Grade id="g5" kind="cold">
        <rect width={1080} height={1920} fill="#0a0c10" />
        {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 3) * 600 + 100} r={2 + rnd(i + 1) * 2} fill="#cfd6ff" opacity={0.5} />)}
        <rect y={1000} width={1080} height={920} fill="#0d0f12" />
        <g opacity={t < off + 0.6 ? 1 : 0.25}>
          <Rancho x={540} y={1000} s={0.75} light={lit} />
        </g>
      </Grade>
      {/* velas: una por cada víctima */}
      <g transform="translate(0 0)">
        {[0, 1, 2, 3, 4, 5].map((i) => <Candle key={i} x={[540, 140, 340, 540, 740, 940][i]} y={i === 0 ? 1150 : 1320} s={i === 0 ? 1.15 : 0.8} t={t} k={c[i]} i={i} />)}
      </g>
    </Stage>
  );
};

/* l06 La prensa lo llamó: el Chacal de Nahueltoro. Y el país exigió la pena máxima. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const n1 = usePop(wt(p, 4) - 0.15, 10), n2 = usePop(wt(p, 5) + 0.25, 10);
  const pm = usePop(wt(p, 13) - 0.1, 10);
  return (
    <Stage bg={SEPIA} push={0.05} origin={[540, 950]} text={
      <g>
        <Title y={280} max={110} k={usePopSafe(t, 0)} fill={CREAM} rot={-2}>LA PRENSA</Title>
      </g>
    }>
      <Grade id="g6" kind="sepia">
        <rect width={1080} height={1920} fill="#3a3028" />
        <Radio x={540} y={1720} s={0.8} t={t} />
        <Newspaper x={500} y={760} k={n1} rot={-8} head="¡EL CHACAL" head2="DE NAHUELTORO!" date="AGOSTO 1960" s={1.0} />
        <Newspaper x={590} y={1080} k={n2} rot={6} head="EL PAÍS PIDE" head2="JUSTICIA" date="1960" s={0.82} />
      </Grade>
      <Stamp x={540} y={1250} k={pm} txt="PENA MÁXIMA" fs={92} rot={-6} />
    </Stage>
  );
};
const usePopSafe = (t: number, at: number) => popLite(t, at);

/* l07 Pero en la cárcel de Chillán, ocurrió algo inesperado. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 10), b = usePop(wt(p, 7) - 0.1, 9);
  const warm = tw(t, wt(p, 6), wt(p, 8) + 0.4, 0, 1);
  return (
    <Stage bg={COLD} push={0.06} origin={[540, 900]} text={
      <g>
        <Title y={280} max={110} k={a} fill={CREAM} rot={-2}>CÁRCEL DE CHILLÁN</Title>
        <Title y={410} max={110} k={b} fill="#f6c46a" rot={2}>ALGO INESPERADO</Title>
      </g>
    }>
      <Grade id="g7" kind="cold">
        <rect width={1080} height={1920} fill={COLD} />
        <rect x={60} y={620} width={960} height={720} fill="#4a4a50" stroke={C.ink} strokeWidth={10} />
        <rect x={60} y={560} width={960} height={70} fill="#3a3a40" stroke={C.ink} strokeWidth={8} />
        {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
          <g key={`${r}${c}`}>
            <rect x={130 + c * 230} y={700 + r * 200} width={130} height={120} fill="#141820" stroke={C.ink} strokeWidth={7} />
            {[0, 1, 2].map((b2) => <rect key={b2} x={160 + c * 230 + b2 * 35} y={700 + r * 200} width={10} height={120} fill="#222" />)}
          </g>
        )))}
        <rect y={1340} width={1080} height={580} fill="#1c1e22" />
        <line x1={0} y1={1340} x2={1080} y2={1340} stroke={C.ink} strokeWidth={8} />
      </Grade>
      {/* una ventana se ilumina */}
      {warm > 0 && (
        <g opacity={warm}>
          <rect x={590} y={900} width={130} height={120} fill="#f6c46a" />
          {[0, 1, 2].map((b2) => <rect key={b2} x={620 + b2 * 35} y={900} width={10} height={120} fill="#222" />)}
          <circle cx={655} cy={960} r={160} fill="#f6c46a" opacity={0.18} />
        </g>
      )}
    </Stage>
  );
};

/* l08 Un sacerdote le enseñó a leer y a escribir. Aprendió a fabricar guitarras. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const tB = wt(p, 9) - 0.15;
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(tB + 0.1, 9);
  const g = tw(t, tB, tB + 1.4, 0, 1);
  return (
    <Stage bg="#2a2218" push={0.05} origin={[540, 1000]} text={
      t < tB ? <Title y={280} max={110} k={a} fill={CREAM} rot={-2}>UN SACERDOTE</Title> : <Title y={280} max={110} k={b} fill="#f6c46a" rot={2}>FABRICÓ GUITARRAS</Title>
    }>
      <Grade id="g8" kind="warm">
        <PrisonWall light={1} window={false} />
        <rect y={1300} width={1080} height={620} fill="#2a2620" />
        <circle cx={540} cy={900} r={600} fill="#f6c46a" opacity={0.12} />
        {t < tB ? (
          <g>
            <Person x={300} y={1330} s={0.95} o="cura" v={1} face="proud" look={1} pose={{ la: [-14, -6], ra: [60, 100] }} />
            <Person x={720} y={1340} s={0.95} o="campesino" face="neutral" look={-1} pose={{ la: [-50, -100], ra: [50, 100] }}
              front={<g transform="translate(0 -170)"><path d="M -90 0 L 0 14 L 90 0 L 90 -110 L 0 -96 L -90 -110 Z" fill="#f1e8d2" stroke={C.ink} strokeWidth={6} /><line x1={0} y1={-96} x2={0} y2={14} stroke={C.ink} strokeWidth={5} />{[-80, -60, -40].map((yy) => <g key={yy}><line x1={-75} x2={-15} y1={yy} y2={yy + 4} stroke="#8a7a60" strokeWidth={4} /><line x1={15} x2={75} y1={yy + 4} y2={yy} stroke="#8a7a60" strokeWidth={4} /></g>)}</g>} />
            {['a', 'e', 'i', 'o', 'u'].map((L, i) => {
              const k = popLite(t, wt(p, 5) + i * 0.15);
              return k > 0 ? <OText key={i} x={380 + i * 85} y={760 - Math.sin(t * 2 + i) * 12} size={80} fill={CREAM} scale={k}>{L}</OText> : null;
            })}
          </g>
        ) : (
          <g>
            <Person x={540} y={1340} s={1.0} o="campesino" face="proud" look={0} pose={{ la: [-40, 30], ra: [40, -30] }}
              front={
                <g transform={`translate(0 -120) rotate(-30) scale(${0.5 + 0.5 * g})`}>
                  <path d="M 0 -40 Q -80 -40 -80 30 Q -80 90 -30 100 Q 0 150 40 100 Q 90 90 90 30 Q 90 -40 0 -40 Z" fill="#c98a4a" stroke={C.ink} strokeWidth={8} transform="translate(-200 0)" />
                  <circle cx={-195} cy={40} r={24} fill="#3a2a1a" />
                  <rect x={-110} y={30} width={260} height={24} fill="#5a3a22" stroke={C.ink} strokeWidth={6} />
                  <rect x={150} y={20} width={50} height={44} rx={6} fill="#5a3a22" stroke={C.ink} strokeWidth={6} />
                </g>
              } />
            {[0, 1, 2].map((i) => {
              const ph = (t * 0.6 + i / 3) % 1;
              return <OText key={i} x={760 + i * 60 + ph * 80} y={900 - ph * 300} size={70} fill="#f6c46a" opacity={1 - ph}>♪</OText>;
            })}
          </g>
        )}
      </Grade>
    </Stage>
  );
};

/* l09 Y por primera vez... comprendió lo que había hecho. */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 8);
  return (
    <Stage bg="#1a1410" push={0.1} origin={[540, 900]} text={<Title y={300} max={130} k={a} fill={CREAM} rot={-2}>COMPRENDIÓ</Title>}>
      <Grade id="g9" kind="warm">
        <rect width={1080} height={1920} fill="#1a1410" />
        <path d="M 380 0 L 700 0 L 980 1700 L 100 1700 Z" fill="#f6d48a" opacity={0.1} />
        <Person x={540} y={1780} s={1.9} o="campesino" face={t > wt(p, 4) ? 'tear' : 'sad'} look={0} pose={{ la: [-14, -6], ra: [14, 6] }} />
      </Grade>
    </Stage>
  );
};

/* l10 Intelectuales y ciudadanos pidieron el indulto. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const letters = Array.from({ length: 9 }).map((_, i) => popLite(t, 0.1 + i * 0.18));
  return (
    <Stage bg={SEPIA} push={0.05} origin={[540, 1000]} text={<Title y={290} max={110} k={a} fill={CREAM} rot={-2}>PIDIERON EL INDULTO</Title>}>
      <Grade id="g10" kind="sepia">
        <rect width={1080} height={1920} fill="#3a3028" />
        {letters.map((k, i) => {
          if (k <= 0) return null;
          const x = 200 + (i % 3) * 340 + Math.sin(i) * 30, y = 640 + Math.floor(i / 3) * 260;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${-10 + rnd(i) * 20}) scale(${Math.min(1, k) * 0.85})`}>
              <rect x={-150} y={-100} width={300} height={200} fill={PAPER} stroke={C.ink} strokeWidth={7} />
              <T y={-58} fs={34} family="Georgia, serif" italic>Señor Presidente:</T>
              {[-10, 20, 50].map((yy) => <line key={yy} x1={-120} x2={120} y1={yy} y2={yy} stroke="#9a8a70" strokeWidth={5} />)}
              <T y={80} fs={30} fill={RED}>INDULTO</T>
            </g>
          );
        })}
        <Radio x={540} y={1520} s={0.7} t={t} />
      </Grade>
    </Stage>
  );
};

/* l11 Pero el presidente Jorge Alessandri lo rechazó. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const nm = usePop(wt(p, 3) - 0.1, 10);
  const tr = wt(p, 6) - 0.05;
  const hand = tw(t, tr - 0.35, tr, -260, 0, (x) => x * x);
  const st = usePop(tr, 14);
  return (
    <Stage bg={SEPIA} push={0.04} origin={[540, 1000]} text={<Pill x={540} y={300} k={nm} txt="PRESIDENTE JORGE ALESSANDRI" fs={46} fill={CREAM} />}>
      <Grade id="g11" kind="sepia">
        <rect width={1080} height={1920} fill="#2e241a" />
        <rect y={900} width={1080} height={1020} fill="#5a3e26" stroke={C.ink} strokeWidth={8} />
        <g transform="translate(540 1150) rotate(-3)">
          <rect x={-330} y={-420} width={660} height={840} fill={PAPER} stroke={C.ink} strokeWidth={9} />
          <T y={-340} fs={44} family="Georgia, serif">SOLICITUD DE INDULTO</T>
          <T y={-280} fs={30} fill="#6a5a40" family="Georgia, serif">Jorge del Carmen Valenzuela Torres</T>
          {[-200, -150, -100, -50, 0, 50].map((yy) => <line key={yy} x1={-280} x2={280} y1={yy} y2={yy} stroke="#9a8a70" strokeWidth={6} />)}
        </g>
        {/* timbre de mano */}
        <g transform={`translate(545 ${1200 + hand})`} opacity={t < tr + 0.25 ? 1 : 0}>
          <rect x={-90} y={-70} width={180} height={60} rx={8} fill="#3a2a1a" stroke={C.ink} strokeWidth={7} />
          <rect x={-24} y={-200} width={48} height={130} rx={10} fill="#5a3a22" stroke={C.ink} strokeWidth={7} />
          <circle cy={-220} r={44} fill="#5a3a22" stroke={C.ink} strokeWidth={7} />
        </g>
      </Grade>
      <g transform="translate(540 1150) rotate(-3)"><Stamp x={0} y={40} k={st} txt="RECHAZADO" fs={100} rot={-12} /></g>
    </Stage>
  );
};

/* l12 El 30 de abril de 1963, fue fusilado en Chillán. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const c = usePop(wt(p, 1) - 0.1, 10);
  const tf = wt(p, 11);
  const fade = tw(t, tf + 0.4, tf + 1.6, 0, 0.85);
  const birds = t > tf ? t - tf : 0;
  return (
    <Stage bg={COLD} push={0.04} origin={[540, 900]} text={<Title y={280} max={110} k={c} fill={CREAM} rot={-2}>30 DE ABRIL DE 1963</Title>}>
      <Grade id="g12" kind="cold">
        <rect width={1080} height={1920} fill="#1e2636" />
        <circle cx={540} cy={1000} r={260} fill="#c9b9a0" opacity={0.35} />
        <rect x={0} y={900} width={1080} height={420} fill="#4a4a50" stroke={C.ink} strokeWidth={8} />
        <T x={540} y={960} fs={50} fill="#d8d8dc">CÁRCEL DE CHILLÁN</T>
        <rect y={1320} width={1080} height={600} fill="#1c1e22" />
        {/* álamo y pájaros que vuelan */}
        <rect x={880} y={560} width={20} height={340} fill="#1a1a1a" />
        <ellipse cx={890} cy={560} rx={70} ry={220} fill="#2a2e2a" stroke={C.ink} strokeWidth={6} />
        {Array.from({ length: 7 }).map((_, i) => {
          const bx = 860 + rnd(i) * 80 + (birds > 0 ? birds * (200 + rnd(i + 2) * 300) * (i % 2 ? 1 : -0.6) : 0);
          const by = 500 + rnd(i + 4) * 200 - birds * (300 + rnd(i + 6) * 200);
          const fl = Math.sin(t * 30 + i) * 12 * (birds > 0 ? 1 : 0.1);
          return <path key={i} d={`M ${bx - 22} ${by + fl} Q ${bx - 10} ${by - 8} ${bx} ${by} Q ${bx + 10} ${by - 8} ${bx + 22} ${by + fl}`} stroke="#0a0a0a" strokeWidth={6} fill="none" strokeLinecap="round" />;
        })}
      </Grade>
      <Flash t={t} at={tf} col="#fff" d={0.15} />
      <rect width={1080} height={1920} fill="#000" opacity={fade} />
    </Stage>
  );
};

/* l13 ¿A quién fusilaron: al hombre que cometió el crimen... o al hombre en que se había convertido? */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  const L = usePop(wt(p, 4) - 0.1, 9), R = usePop(wt(p, 11) - 0.1, 9);
  return (
    <Stage bg="#111" push={0.04} origin={[540, 1000]} text={<Title y={280} max={130} k={a} fill={CREAM} rot={-2}>¿A QUIÉN FUSILARON?</Title>}>
      <rect width={1080} height={1920} fill="#111" />
      <Grade id="g13a" kind="cold">
        <g opacity={Math.min(1, L)}>
          <rect x={0} y={480} width={535} height={1440} fill="#1a2030" />
          <Person x={270} y={1300} s={0.8} o="campesino" face="sad" look={0.5} pose={{ la: [-14, -6], ra: [30, 40] }}
            front={<g transform="translate(150 -60) rotate(20)"><rect x={-18} y={-80} width={36} height={90} rx={10} fill="#3e6a4a" stroke={C.ink} strokeWidth={6} /></g>} />
          <T x={270} y={600} fs={80} fill={CREAM}>1960</T>
        </g>
      </Grade>
      <Grade id="g13b" kind="warm">
        <g opacity={Math.min(1, R)}>
          <rect x={545} y={480} width={535} height={1440} fill="#3a2e1e" />
          <circle cx={810} cy={1000} r={300} fill="#f6c46a" opacity={0.15} />
          <Person x={810} y={1300} s={0.8} o="campesino" face="proud" look={-0.5} pose={{ la: [-50, -100], ra: [50, 100] }}
            front={<g transform="translate(0 -170)"><path d="M -90 0 L 0 14 L 90 0 L 90 -110 L 0 -96 L -90 -110 Z" fill="#f1e8d2" stroke={C.ink} strokeWidth={6} /><line x1={0} y1={-96} x2={0} y2={14} stroke={C.ink} strokeWidth={5} /></g>} />
          <T x={810} y={600} fs={80} fill="#f6c46a">1963</T>
        </g>
      </Grade>
      <rect x={535} y={480} width={10} height={1440} fill={CREAM} />
    </Stage>
  );
};

/* l14 CTA */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1, 9);
  const cm = p.L.words.length - 1;
  const bub = usePop(wt(p, cm) - 0.05, 9);
  const tEnd = p.L.end - p.s0;
  const tag = usePop(tEnd + 0.45, 12);
  return (
    <Stage bg={SEPIA} push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={150} k={a} fill={CREAM}>TÚ, ¿QUÉ PIENSAS?</Title>
        {tag > 0 && (
          <g transform={`translate(540 1700) scale(${tag})`}>
            <rect x={-360} y={-66} width={720} height={132} rx={66} fill={CREAM} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={C.ink} style={{ dominantBaseline: 'middle' }}>HISTORIAS DE CHILE</text>
          </g>
        )}
      </g>
    }>
      <Grade id="g14" kind="sepia">
        <rect width={1080} height={1920} fill="#3a3028" />
        {/* balanza */}
        <g transform={`translate(540 1150) rotate(${Math.sin(t * 1.6) * 6})`}>
          <rect x={-320} y={-12} width={640} height={24} rx={10} fill="#b8963a" stroke={C.ink} strokeWidth={7} />
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * 300} 0) rotate(${-Math.sin(t * 1.6) * 6})`}>
              <line x1={-60} y1={0} x2={-90} y2={200} stroke={C.ink} strokeWidth={5} />
              <line x1={60} y1={0} x2={90} y2={200} stroke={C.ink} strokeWidth={5} />
              <path d="M -120 200 Q 0 270 120 200 Z" fill="#b8963a" stroke={C.ink} strokeWidth={7} />
            </g>
          ))}
        </g>
        <rect x={525} y={1150} width={30} height={330} fill="#b8963a" stroke={C.ink} strokeWidth={7} />
        <path d="M 420 1480 H 660 L 620 1420 H 460 Z" fill="#b8963a" stroke={C.ink} strokeWidth={7} />
        <circle cx={540} cy={1150} r={28} fill="#b8963a" stroke={C.ink} strokeWidth={7} />
      </Grade>
      <Bubble x={800} y={700} k={t > wt(p, cm) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

export const HC02: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14]} duration={HC02_DURATION} />;

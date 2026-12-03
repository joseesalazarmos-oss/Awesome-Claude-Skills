import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import timeline from './ep8_timeline.json';
import { C, FONT, Nico, OText, Pose, handPos, tw, usePop, useT } from './lib';
import { PHONE_POSE, STAND_POWER, STAND_SAD, Stage, lerp } from './Ep1';
import { Check, Cross, GRAY, walkPose } from './Ep3';
import { Bubble, Floor } from './Ep6';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
const LINES = timeline.lines as Line[];
export const EP8_DURATION = Math.ceil((timeline.duration + 1.6) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;
const CORAL = '#FF6F91';
const STG = '#1c1a2e';
const TRUTH = '#15222f';
const BRAVE = '#2a1c33';
const IDOL = '#3FE6C8';

const popLite = (t: number, at: number) => {
  const x = Math.max(0, t - at);
  return t < at ? 0 : Math.min(1.08, 1 - Math.exp(-x * 9) * Math.cos(x * 14));
};

/* ---------- elementos ---------- */
const Spot: React.FC<{ x: number; y: number; w?: number; op?: number; col?: string }> = ({ x, y, w = 260, op = 0.12, col = '#fff' }) => (
  <g opacity={op}>
    <path d={`M ${x - 70} 0 L ${x + 70} 0 L ${x + w} ${y} L ${x - w} ${y} Z`} fill={col} />
    <ellipse cx={x} cy={y} rx={w} ry={40} fill={col} />
  </g>
);

const EyePair: React.FC<{ x: number; y: number; s?: number; look: [number, number]; mode?: 'open' | 'judge' | 'happy'; op?: number; blink?: number }> = ({ x, y, s = 1, look, mode = 'open', op = 1, blink = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    {[-1, 1].map((d) => (
      <g key={d}>
        {mode === 'happy' ? (
          <path d={`M ${d * 30 - 20} 6 Q ${d * 30} -22 ${d * 30 + 20} 6`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
        ) : (
          <g>
            <ellipse cx={d * 30} cy={0} rx={20} ry={26 * (1 - blink * 0.9)} fill="#fff" stroke={C.ink} strokeWidth={5} />
            {blink < 0.5 && <circle cx={d * 30 + look[0] * 8} cy={look[1] * 10} r={9} fill={C.ink} />}
          </g>
        )}
        {mode === 'judge' && <path d={`M ${d * 52} -38 L ${d * 10} -24`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />}
      </g>
    ))}
  </g>
);

const Thought: React.FC<{ x: number; y: number; k: number; children: React.ReactNode; rx?: number; ry?: number; dx?: number }> = ({ x, y, k, children, rx = 90, ry = 66, dx = 0 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle cx={dx * 0.3} cy={ry + 50} r={12} fill="#fff" stroke={C.ink} strokeWidth={5} />
      <circle cx={dx * 0.6} cy={ry + 84} r={8} fill="#fff" stroke={C.ink} strokeWidth={4} />
      <ellipse rx={rx} ry={ry} fill="#fff" stroke={C.ink} strokeWidth={7} />
      {children}
    </g>
  );

const Bulb: React.FC<{ x: number; y: number; s?: number; on: number }> = ({ x, y, s = 1, on }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0.5 && Array.from({ length: 8 }).map((_, i) => {
      const r = (i * Math.PI) / 4;
      return <line key={i} x1={Math.cos(r) * 82} y1={Math.sin(r) * 82 - 10} x2={Math.cos(r) * 112} y2={Math.sin(r) * 112 - 10} stroke={C.yellow} strokeWidth={9} strokeLinecap="round" opacity={on} />;
    })}
    <circle cx={0} cy={-10} r={60} fill={on > 0.5 ? C.yellow : '#7d8091'} stroke={C.ink} strokeWidth={8} />
    <path d="M -18 -6 Q 0 20 18 -6" stroke={C.ink} strokeWidth={5} fill="none" opacity={0.6} />
    <rect x={-28} y={44} width={56} height={36} rx={6} fill="#b9bccb" stroke={C.ink} strokeWidth={6} />
    <path d="M -28 56 H 28 M -28 68 H 28" stroke={C.ink} strokeWidth={4} />
  </g>
);

const Note: React.FC<{ x: number; y: number; rot?: number; s?: number; col?: string }> = ({ x, y, rot = 0, s = 1, col = '#fff' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 14 10 V -60 L 46 -48" stroke={C.ink} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 14 10 V -60 L 46 -48" stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx={0} cy={12} rx={20} ry={15} fill={col} stroke={C.ink} strokeWidth={6} transform="rotate(-20 0 12)" />
  </g>
);

const Mic: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-11} y={-10} width={22} height={90} rx={8} fill="#2a2f40" stroke={C.ink} strokeWidth={6} />
    <circle cx={0} cy={-34} r={32} fill="#b9bccb" stroke={C.ink} strokeWidth={7} />
    <path d="M -22 -44 H 22 M -26 -30 H 26" stroke={C.ink} strokeWidth={4} opacity={0.5} />
  </g>
);

/* ================== ESCENAS ================== */

/* l01 Quieres subir tu primer video. Lo grabas... y lo borras. */
const G1: React.FC<SP> = (p) => {
  const { t } = useT();
  const w6 = wt(p, 6), w9 = wt(p, 9);
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(w6 - 0.05, 9), c = usePop(w9 - 0.05, 9), tr = usePop(w9 - 0.05);
  const rec = t > w6 - 0.1 && t < w9 - 0.05;
  const del = t > w9 - 0.05;
  return (
    <Stage bg={STG} push={0.04} origin={[540, 1000]} text={
      t < w6 - 0.05 ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={120} scale={a} rot={-3} fill={CORAL}>TU PRIMER VIDEO</OText> : null)
        : t < w9 - 0.05 ? <OText x={540} y={330} size={130} scale={b} rot={-3} fill="#fff">LO GRABAS...</OText>
          : <OText x={540} y={330} size={130} scale={c} rot={-3} fill={C.red}>Y LO BORRAS</OText>
    }>
      <Floor bg={STG} />
      <path d="M 730 1120 L 650 1300 M 730 1120 L 810 1300 M 730 1120 L 730 1300" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
      <path d="M 730 1120 L 650 1300 M 730 1120 L 810 1300 M 730 1120 L 730 1300" stroke="#55596b" strokeWidth={5} strokeLinecap="round" />
      <g transform="translate(730 840)">
        <rect x={-170} y={-280} width={340} height={560} rx={44} fill="#23252e" stroke={C.ink} strokeWidth={10} />
        <rect x={-146} y={-250} width={292} height={500} rx={26} fill={del ? '#5a2430' : '#2f3550'} />
        {!del && (
          <g>
            <circle cx={0} cy={-10} r={92} fill={C.skin} stroke={C.ink} strokeWidth={7} />
            <circle cx={-32} cy={-20} r={12} fill={C.ink} />
            <circle cx={32} cy={-20} r={12} fill={C.ink} />
            <path d="M -30 30 Q 0 52 30 30" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
            <rect x={-110} y={110} width={220} height={120} rx={14} fill={C.hood} stroke={C.ink} strokeWidth={6} />
            <circle cx={0} cy={200} r={0} />
          </g>
        )}
        {rec && (
          <g>
            <circle cx={-96} cy={-206} r={16} fill={C.red} opacity={Math.sin(t * 8) > 0 ? 1 : 0.3} />
            <text x={-70} y={-204} fontFamily={FONT} fontSize={40} fill="#fff" style={{ dominantBaseline: 'middle' }}>REC</text>
          </g>
        )}
        {del && (
          <g transform={`scale(${tr})`}>
            <rect x={-70} y={-60} width={140} height={170} rx={12} fill="#fff" stroke={C.ink} strokeWidth={8} />
            <rect x={-92} y={-96} width={184} height={30} rx={8} fill="#fff" stroke={C.ink} strokeWidth={8} />
            <rect x={-26} y={-116} width={52} height={22} rx={6} fill="#fff" stroke={C.ink} strokeWidth={7} />
            <path d="M -32 -30 V 80 M 0 -30 V 80 M 32 -30 V 80" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          </g>
        )}
      </g>
      <Nico uid="g1" x={290} y={1250} s={0.68} pose={del ? STAND_SAD : { la: [-20, -10], ra: [80, 60] }}
        e={{ eyes: del ? 'sad' : 'open', mouth: del ? 'frown' : rec ? 'wobble' : 'smile', sweat: rec, brows: del ? 'sad' : 'neutral', look: [1, -0.2] }} />
    </Stage>
  );
};

/* l02 Quieres hablar en la reunión. Tienes la idea... y te la callas. */
const G2: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w8 = wt(p, 8);
  const a = usePop(wt(p, 3) - 0.05, 9), b = usePop(w5 - 0.05, 9), c = usePop(w8 - 0.05, 9), bl = usePop(w5 - 0.05), zp = usePop(w8 + 0.15, 9);
  const on = t < w8 ? 1 : 0;
  const shut = t > w8;
  return (
    <Stage bg={STG} push={0.04} origin={[700, 950]} text={
      t < w5 - 0.05 ? (t > wt(p, 3) - 0.05 ? <OText x={540} y={330} size={130} scale={a} rot={-3} fill="#fff">LA REUNIÓN</OText> : null)
        : t < w8 - 0.05 ? <OText x={540} y={330} size={120} scale={b} rot={-3} fill={C.yellow}>TIENES LA IDEA</OText>
          : <OText x={540} y={330} size={120} scale={c} rot={-3} fill={CORAL}>Y TE LA CALLAS</OText>
    }>
      <Floor bg={STG} />
      <rect x={300} y={540} width={360} height={240} rx={10} fill="#e9e6f2" stroke={C.ink} strokeWidth={8} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={340 + i * 76} y={740 - (40 + i * 38)} width={50} height={40 + i * 38} fill={[CORAL, '#7b61ff', C.turq, C.yellow][i]} stroke={C.ink} strokeWidth={5} />)}
      {[[180, '#6b7083', 'open'], [400, GRAY, 'flat']].map(([x, col, m], i) => (
        <Nico key={i} uid={`g2c${i}`} x={x as number} y={1140} s={0.55} pose={{ legs: false, body: col as string, la: [-20, -10], ra: [20, 10] }}
          e={{ eyes: 'open', mouth: (i === 0 && Math.sin(t * 12) > 0 ? 'open' : 'flat') as any, look: [i === 0 ? 1 : -1, 0] }} />
      ))}
      <Nico uid="g2" x={790} y={1140} s={0.6} flip pose={{ legs: false, la: [-20, -10], ra: [20, 10] }}
        e={{ eyes: shut ? 'sad' : t > w5 ? 'wide' : 'open', mouth: shut ? 'flat' : t > w5 ? 'smile' : 'flat', brows: shut ? 'sad' : 'up', look: [1, 0] }}
        front={shut ? (
          <g transform={`translate(0 -276) scale(${zp})`}>
            <rect x={-44} y={-12} width={88} height={24} rx={6} fill="#c9ccd8" stroke={C.ink} strokeWidth={6} />
            <path d="M -36 -12 V 12 M -20 -12 V 12 M -4 -12 V 12 M 12 -12 V 12 M 28 -12 V 12" stroke={C.ink} strokeWidth={4} />
            <rect x={36} y={4} width={18} height={34} rx={5} fill="#c9ccd8" stroke={C.ink} strokeWidth={5} />
          </g>
        ) : null} />
      <rect x={40} y={1080} width={1000} height={50} rx={10} fill="#8a6244" stroke={C.ink} strokeWidth={8} />
      <rect x={70} y={1130} width={940} height={170} fill="#6b4a33" stroke={C.ink} strokeWidth={8} />
      {t > w5 - 0.05 && <Bulb x={790} y={700} s={0.9 * bl} on={on} />}
    </Stage>
  );
};

/* l03 ¿Por qué? Por miedo a lo que van a decir. */
const G3: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2);
  const a = usePop(-0.05), b = usePop(w2 - 0.05, 9);
  const at = [w2, wt(p, 3), wt(p, 7), wt(p, 9)];
  const ks = at.map((x) => popLite(t, x - 0.05));
  const B: [number, number, string, number][] = [[260, 660, 'JAJA', -1], [820, 600, '¿Y ESO?', 1], [230, 990, 'QUÉ OSO', -1], [850, 940, '¿EN SERIO?', 1]];
  const s = tw(t, w2, wt(p, 9) + 0.3, 0.75, 0.62);
  return (
    <Stage bg={STG} push={0.05} origin={[540, 1000]} text={
      t < w2 - 0.05 ? <OText x={540} y={330} size={140} scale={a} rot={-3} fill="#fff">¿POR QUÉ?</OText>
        : <OText x={540} y={330} size={92} scale={b} rot={-3} fill={CORAL}>MIEDO AL QUÉ DIRÁN</OText>
    }>
      <Floor bg={STG} />
      <Nico uid="g3" x={540} y={1260} s={s} pose={STAND_SAD} e={{ eyes: 'sad', mouth: 'wobble', brows: 'sad', sweat: t > w2 }} />
      {B.map(([x, y, txt, tail], i) => (
        <g key={i} transform={`translate(0 ${Math.sin(t * 3 + i) * 8})`}>
          <Bubble x={x} y={y} k={ks[i] * 0.85} txt={txt} fs={52} w={170} tail={tail} col={i % 2 ? C.ink : C.red} />
        </g>
      ))}
    </Stage>
  );
};

/* l04 Te imaginas a todos mirándote. Juzgándote. Riéndose de ti. */
const G4: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w5 = wt(p, 5), w6 = wt(p, 6);
  const a = usePop(w3 - 0.05, 9), b = usePop(w5 - 0.05, 9), c = usePop(w6 - 0.05, 9);
  const E: [number, number][] = [[130, 620], [950, 640], [270, 800], [810, 820], [110, 980], [970, 1000], [250, 1160], [830, 1170], [380, 600], [700, 590], [120, 1300], [960, 1290]];
  const ha: [number, number, number][] = [[200, 720, -12], [880, 740, 10], [180, 1080, 8], [900, 1090, -8]];
  return (
    <Stage bg="#0f0e18" push={0.05} origin={[540, 1000]} text={
      t < w5 - 0.05 ? (t > w3 - 0.05 ? <OText x={540} y={330} size={120} scale={a} rot={-3} fill="#fff">TODOS TE MIRAN</OText> : null)
        : t < w6 - 0.05 ? <OText x={540} y={330} size={130} scale={b} rot={-3} fill={CORAL}>JUZGÁNDOTE</OText>
          : <OText x={540} y={330} size={140} scale={c} rot={-3} fill={C.red}>RIÉNDOSE</OText>
    }>
      <rect width={1080} height={1920} fill="#0f0e18" />
      <Spot x={540} y={1300} w={250} op={0.14} />
      {E.map(([x, y], i) => {
        const at = 0.2 + i * 0.16;
        const look: [number, number] = [x < 540 ? 1 : -1, y < 900 ? 0.5 : -0.2];
        const blink = (t * 0.7 + i * 0.37) % 1 < 0.05 ? 1 : 0;
        return <EyePair key={i} x={x} y={y} s={0.9} look={look} op={tw(t, at, at + 0.3, 0, 1)} mode={t > w5 - 0.05 ? 'judge' : 'open'} blink={blink} />;
      })}
      {t > w6 - 0.05 && ha.map(([x, y, r], i) => <OText key={i} x={x} y={y + Math.sin(t * 10 + i) * 6} size={64} rot={r} scale={popLite(t, w6 - 0.05 + i * 0.15)} fill={C.yellow}>JAJA</OText>)}
      <Nico uid="g4" x={540} y={1250} s={0.7} pose={STAND_SAD} e={{ eyes: 'wide', mouth: t > w5 ? 'wobble' : 'o', brows: 'sad', sweat: true, look: [Math.sin(t * 3), 0] }} />
    </Stage>
  );
};

/* l05 Pero aquí va la verdad incómoda: */
const G5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.05, 9);
  const open = tw(t, 0.2, wt(p, 5) + 0.3, 0, 1);
  const cw = 560 * (1 - open * 0.75);
  const folds = (x0: number, w: number) => Array.from({ length: 5 }).map((_, i) => <line key={i} x1={x0 + (i + 0.5) * w / 5} y1={500} x2={x0 + (i + 0.5) * w / 5} y2={1300} stroke={C.ink} strokeWidth={5} opacity={0.35} />);
  return (
    <Stage bg={TRUTH} push={0.04} origin={[540, 1000]} text={t > wt(p, 3) - 0.05 ? <OText x={540} y={330} size={92} scale={a} rot={-3} fill={C.yellow}>LA VERDAD INCÓMODA</OText> : null}>
      <Floor bg={TRUTH} />
      <Spot x={540} y={1300} w={260} op={0.12} col={C.yellow} />
      <Nico uid="g5" x={540} y={1250} s={0.7} pose={{ la: [-30, 160], ra: [20, 10] }} e={{ eyes: 'wide', mouth: 'o', brows: 'up', sweat: true }} />
      <rect x={0} y={500} width={cw} height={800} fill="#a3243a" stroke={C.ink} strokeWidth={9} />
      {folds(0, cw)}
      <rect x={1080 - cw} y={500} width={cw} height={800} fill="#a3243a" stroke={C.ink} strokeWidth={9} />
      {folds(1080 - cw, cw)}
      <rect x={-20} y={480} width={1120} height={70} fill="#7d1a2c" stroke={C.ink} strokeWidth={9} />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${i * 135 - 20} 550 q 67 50 135 0`} fill="#7d1a2c" stroke={C.ink} strokeWidth={7} />)}
    </Stage>
  );
};

/* l06 Nadie está pensando en ti tanto como crees. */
const G6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.05, 9);
  const ks = [0, 1, 2, 3].map((i) => popLite(t, wt(p, 1) + i * 0.25));
  const spot = tw(t, wt(p, 2), wt(p, 4), 0.16, 0.03);
  const crowd: [number, number, boolean, string][] = [[140, 1300, false, '#6b7083'], [340, 1300, true, GRAY], [740, 1300, false, GRAY], [940, 1300, true, '#6b7083']];
  const surprised = t > wt(p, 4);
  return (
    <Stage bg={TRUTH} push={0.04} origin={[540, 1000]} text={t > wt(p, 0) - 0.05 ? <OText x={540} y={330} size={100} scale={a} rot={-3} fill={C.yellow}>NADIE PIENSA EN TI</OText> : null}>
      <Floor bg={TRUTH} />
      <Spot x={540} y={1220} w={200} op={spot} col={C.yellow} />
      <rect x={430} y={1200} width={220} height={40} rx={8} fill="#3b3550" stroke={C.ink} strokeWidth={7} />
      <Nico uid="g6" x={540} y={1050} s={0.55} pose={surprised ? { la: [-40, 20], ra: [40, -20] } : STAND_POWER}
        e={{ eyes: surprised ? 'wide' : 'happy', mouth: surprised ? 'o' : 'bigsmile', brows: 'up' }} />
      {crowd.map(([x, y, fl, col], i) => (
        <g key={i}>
          <Nico uid={`g6c${i}`} x={x} y={y} s={0.48} flip={fl} pose={{ ...PHONE_POSE, body: col }} e={{ eyes: 'open', mouth: 'flat', look: [0, 0.7] }} />
          <Thought x={x} y={880} k={ks[i]} rx={78} ry={56}>
            <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={C.ink} style={{ dominantBaseline: 'middle' }}>YO</text>
          </Thought>
        </g>
      ))}
    </Stage>
  );
};

/* l07 Cada persona está ocupada en sí misma. En sus problemas. En su propio miedo al qué dirán. */
const G7: React.FC<SP> = (p) => {
  const { t } = useT();
  const w7 = wt(p, 7), w10 = wt(p, 10);
  const a = usePop(wt(p, 0) - 0.05, 9), b = usePop(w7 - 0.05, 9), c = usePop(w10 - 0.05, 9);
  const ks = [popLite(t, wt(p, 3) - 0.05), popLite(t, w7 - 0.05), popLite(t, w10 + 0.2)];
  const P: { x: number; col: string; pose: Pose; e: any; txt: string; by: number }[] = [
    { x: 200, col: '#6b7083', pose: { la: [-175, 115], ra: [20, 10] }, e: { eyes: 'open', mouth: 'o', look: [0, -0.6] }, txt: '¿Y MI PELO?', by: 800 },
    { x: 540, col: GRAY, pose: { la: [-160, 120], ra: [160, -120] }, e: { eyes: 'tired', mouth: 'wobble', brows: 'sad', sweat: true }, txt: 'MIS DEUDAS', by: 720 },
    { x: 880, col: '#7a7f93', pose: STAND_SAD, e: { eyes: 'wide', mouth: 'wobble', brows: 'sad', sweat: t > w10 }, txt: '¿QUÉ DIRÁN?', by: 800 },
  ];
  return (
    <Stage bg={TRUTH} push={0.03} origin={[540, 1000]} text={
      t < w7 - 0.05 ? <OText x={540} y={330} size={92} scale={a} rot={-3} fill="#fff">CADA UNO EN LO SUYO</OText>
        : t < w10 - 0.05 ? <OText x={540} y={330} size={120} scale={b} rot={-3} fill={C.yellow}>SUS PROBLEMAS</OText>
          : <OText x={540} y={330} size={110} scale={c} rot={-3} fill={CORAL}>SU PROPIO MIEDO</OText>
    }>
      <Floor bg={TRUTH} />
      {P.map((q, i) => (
        <g key={i}>
          <Nico uid={`g7c${i}`} x={q.x} y={1260} s={0.56} pose={{ ...q.pose, body: q.col }} e={q.e} />
          <Bubble x={q.x} y={q.by} k={ks[i]} txt={q.txt} fs={44} w={140} tail={-1} col={i === 2 ? C.red : C.ink} />
        </g>
      ))}
    </Stage>
  );
};

/* l08 Escucha esto. */
const G8: React.FC<SP> = () => {
  const k = usePop(0, 9);
  return (
    <Stage bg="#0c0d16" push={0.06} origin={[540, 1000]} text={<OText x={540} y={330} size={140} scale={k} rot={-3} fill={C.yellow}>ESCUCHA ESTO</OText>}>
      <rect width={1080} height={1920} fill="#0c0d16" />
      <path d="M 440 0 L 640 0 L 900 1320 L 180 1320 Z" fill="#fff" opacity={0.07} />
      <ellipse cx={540} cy={1310} rx={330} ry={44} fill="#fff" opacity={0.1} />
      <Nico uid="g8" x={540} y={1260} s={0.9} pose={{ la: [-14, -6], ra: [24, 4] }} e={{ eyes: 'determined', mouth: 'flat', look: [0, 0.1] }} />
    </Stage>
  );
};

/* l09 El miedo a fallar en público te frena mucho más que fallar. */
const G9: React.FC<SP> = (p) => {
  const { t } = useT();
  const w7 = wt(p, 7), w11 = wt(p, 11);
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(w11 - 0.05, 9), pb = usePop(w11 - 0.05);
  const strain = Math.sin(t * 14) * 3;
  const tug = t > w7 ? Math.sin(t * 6) * 6 : 0;
  const nx = 680 + tug, ny = 1250;
  const foot: [number, number] = [nx - 60, ny + 150];
  return (
    <Stage bg="#1d1a2b" push={0.03} origin={[540, 1000]} text={
      t < w11 - 0.05 ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={104} scale={a} rot={-3} fill={CORAL}>EL MIEDO TE FRENA</OText> : null)
        : <OText x={540} y={330} size={120} scale={b} rot={-3} fill="#fff">MÁS QUE FALLAR</OText>
    }>
      <Floor bg="#1d1a2b" />
      <path d={`M 300 1210 Q ${(300 + foot[0]) / 2} ${1300 + Math.abs(tug) * 3} ${foot[0]} ${foot[1]}`} stroke={C.ink} strokeWidth={22} fill="none" />
      <path d={`M 300 1210 Q ${(300 + foot[0]) / 2} ${1300 + Math.abs(tug) * 3} ${foot[0]} ${foot[1]}`} stroke="#9aa0ad" strokeWidth={10} fill="none" strokeDasharray="26 12" />
      <circle cx={250} cy={1140} r={160} fill="#24262f" stroke={C.ink} strokeWidth={10} />
      <path d="M 170 1060 Q 200 1020 250 1010" stroke="#fff" strokeWidth={10} opacity={0.3} fill="none" strokeLinecap="round" />
      <text x={250} y={1150} textAnchor="middle" fontFamily={FONT} fontSize={66} fill={CORAL} stroke={C.ink} strokeWidth={10} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>MIEDO</text>
      <Nico uid="g9" x={nx} y={ny + strain} s={0.68} rot={14} pose={{ ...walkPose(t * 0.6, 10, 30), la: [70, 110], ra: [100 + strain, 120] }} e={{ eyes: 'determined', mouth: 'grit', brows: 'angry', sweat: true, look: [1, 0] }} />
      {t > w11 - 0.05 && (
        <g transform={`translate(950 1262) scale(${pb})`}>
          <ellipse rx={56} ry={36} fill="#9aa0ad" stroke={C.ink} strokeWidth={7} />
          <OText x={0} y={-82} size={40} fill="#fff">FALLAR</OText>
        </g>
      )}
    </Stage>
  );
};

/* l10 Si fallas, aprendes algo. Si no lo intentas, no aprendes nada. */
const G10: React.FC<SP> = (p) => {
  const { t } = useT();
  const w0 = wt(p, 0), w2 = wt(p, 2), w4 = wt(p, 4), w8 = wt(p, 8);
  const a = usePop(w2 - 0.05, 9), b = usePop(w4 - 0.05, 9), c = usePop(w8 - 0.05, 9);
  const k1 = popLite(t, w0), k2 = popLite(t, w2 - 0.05), k3 = popLite(t, w4 - 0.05), k4 = popLite(t, w8 - 0.05);
  const Card: React.FC<{ x: number; k: number; txt: string; col: string; icon: React.ReactNode }> = ({ x, k, txt, col, icon }) =>
    k <= 0 ? null : (
      <g transform={`translate(${x} 680) scale(${k})`}>
        <rect x={-210} y={-120} width={420} height={240} rx={26} fill={C.paper} stroke={C.ink} strokeWidth={9} />
        <g transform="translate(0 -36)">{icon}</g>
        <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={col} style={{ dominantBaseline: 'middle' }}>{txt}</text>
      </g>
    );
  const Arrow: React.FC<{ x: number; k: number }> = ({ x, k }) => k <= 0 ? null : (
    <g opacity={Math.min(1, k)}>
      <path d={`M ${x} 830 V 920`} stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
      <path d={`M ${x} 830 V 920`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${x - 34} 910 L ${x} 950 L ${x + 34} 910 Z`} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
  return (
    <Stage bg={BRAVE} push={0.03} origin={[540, 1000]} text={
      t < w4 - 0.05 ? (t > w2 - 0.05 ? <OText x={540} y={330} size={92} scale={a} rot={-3} fill={C.yellow}>SI FALLAS, APRENDES</OText> : null)
        : t < w8 - 0.05 ? <OText x={540} y={330} size={104} scale={b} rot={-3} fill="#fff">SI NO LO INTENTAS</OText>
          : <OText x={540} y={330} size={130} scale={c} rot={-3} fill={C.red}>NO APRENDES</OText>
    }>
      <Floor bg={BRAVE} />
      <Card x={290} k={k1} txt="FALLAS" col={C.red} icon={<Cross x={0} y={0} s={0.8} />} />
      <Arrow x={290} k={k2} />
      {k2 > 0 && <g transform={`translate(290 1090) scale(${k2})`}><Bulb x={0} y={0} s={0.95} on={1} /><OText x={92} y={-74} size={60} fill={C.turq}>+1</OText></g>}
      <Card x={790} k={k3} txt="NO INTENTAS" col="#6b7083" icon={<text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={90} fill="#9aa0ad" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>?</text>} />
      <Arrow x={790} k={k4} />
      {k4 > 0 && <OText x={790} y={1090} size={180} scale={k4} fill="#9aa0ad">0</OText>}
      <Nico uid="g10" x={540} y={1290} s={0.42} pose={t > w8 ? STAND_SAD : { la: [-20, -10], ra: [20, 10] }} e={{ eyes: 'open', mouth: t > w8 ? 'frown' : 'smile', look: [t < w4 ? -1 : 1, -0.6] }} />
    </Stage>
  );
};

/* l11 Y la gente que se ríe de ti... casi nunca está intentando nada. */
const G11: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w8 = wt(p, 8);
  const a = usePop(w4 - 0.05, 9), b = usePop(w8 - 0.05, 9);
  const dull = tw(t, w8, w8 + 0.5, 0, 1);
  const laughing = t > w4 - 0.1 && t < w8;
  const balls = [0, 1, 2].map((i) => {
    const ph = t * 4.2 + (i * Math.PI * 2) / 3;
    return [820 + Math.cos(ph) * 110, 820 - Math.abs(Math.sin(ph)) * 170] as [number, number];
  });
  return (
    <Stage bg={BRAVE} push={0.03} origin={[540, 1000]} text={
      t < w8 - 0.05 ? (t > w4 - 0.05 ? <OText x={540} y={330} size={120} scale={a} rot={-3} fill={C.yellow}>SE RÍEN DE TI</OText> : null)
        : <OText x={540} y={330} size={82} scale={b} rot={-3} fill={CORAL}>ELLOS NO INTENTAN NADA</OText>
    }>
      <Floor bg={BRAVE} />
      {[110, 260, 410].map((x, i) => (
        <g key={i}>
          <Nico uid={`g11c${i}`} x={x} y={1120 + (laughing ? Math.abs(Math.sin(t * 12 + i)) * -10 : 0)} s={0.42} pose={{ legs: false, body: i === 1 ? GRAY : '#6b7083', la: laughing && i !== 1 ? [-60, -150] : [-20, -10], ra: laughing ? [40, 20] : [20, 10] }}
            e={{ eyes: laughing ? 'happy' : 'tired', mouth: laughing ? 'bigsmile' : 'flat', look: [1, 0] }} />
          {laughing && <OText x={x + 20} y={880 - (i % 2) * 40} size={46} rot={i % 2 ? 8 : -8} scale={popLite(t, w4 - 0.05 + i * 0.12)} fill={C.yellow}>JAJA</OText>}
        </g>
      ))}
      <path d="M 30 1150 Q 30 1080 100 1080 H 460 Q 530 1080 530 1150 V 1290 H 30 Z" fill="#5a4a7a" stroke={C.ink} strokeWidth={9} />
      <rect x={60} y={1150} width={440} height={60} rx={16} fill="#6c5a90" stroke={C.ink} strokeWidth={7} />
      <g opacity={dull}>
        <rect x={110} y={760} width={300} height={110} rx={18} fill={C.paper} stroke={C.ink} strokeWidth={8} />
        <text x={260} y={818} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={C.red} style={{ dominantBaseline: 'middle' }}>0 INTENTOS</text>
      </g>
      <Nico uid="g11" x={820} y={1250} s={0.62} pose={{ la: [-130 + Math.sin(t * 8.4) * 20, -170], ra: [130 - Math.sin(t * 8.4) * 20, 170] }} e={{ eyes: 'determined', mouth: 'grit', sweat: true, look: [0, -0.8] }} />
      {balls.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} fill={[CORAL, C.yellow, C.turq][i]} stroke={C.ink} strokeWidth={7} />)}
    </Stage>
  );
};

/* l12 Piensa en alguien que admiras. Su primer intento también fue malo. */
const G12: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w10 = wt(p, 10);
  const a = usePop(wt(p, 0) - 0.05, 9), b = usePop(w5 - 0.05, 9), c = usePop(w10 - 0.05, 9), st = usePop(w10 - 0.05, 8);
  const mv = tw(t, w5 - 0.2, w5 + 0.4, 0, 1);
  const pk = popLite(t, w5);
  const ix = lerp(540, 280, mv);
  return (
    <Stage bg={BRAVE} push={0.03} origin={[540, 1000]} text={
      t < w5 - 0.05 ? <OText x={540} y={330} size={92} scale={a} rot={-3} fill="#fff">ALGUIEN QUE ADMIRAS</OText>
        : t < w10 - 0.05 ? <OText x={540} y={330} size={104} scale={b} rot={-3} fill={C.yellow}>SU PRIMER INTENTO</OText>
          : <OText x={540} y={330} size={130} scale={c} rot={-3} fill={C.red}>FUE MALO</OText>
    }>
      <Floor bg={BRAVE} />
      <Spot x={ix} y={1260} w={220} op={0.12} col={C.yellow} />
      <rect x={ix - 150} y={1180} width={300} height={120} rx={10} fill="#d9a83a" stroke={C.ink} strokeWidth={9} />
      <path d={`M ${ix} 1205 l 14 28 l 30 4 l -22 20 l 6 30 l -28 -15 l -28 15 l 6 -30 l -22 -20 l 30 -4 Z`} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
      <Nico uid="g12" x={ix} y={1030} s={0.55} pose={t < w5 ? STAND_POWER : { la: [-20, -10], ra: [70, 40] }}
        e={{ eyes: 'happy', mouth: t > w10 ? 'wobble' : 'bigsmile', blush: t > w10 }} front={undefined} />
      <g opacity={1}>
        <path d={`M ${ix - 66} ${1030 - 338 * 0.55 - 70} L ${ix - 40} ${1030 - 338 * 0.55 - 120} L ${ix} ${1030 - 338 * 0.55 - 84} L ${ix + 40} ${1030 - 338 * 0.55 - 120} L ${ix + 66} ${1030 - 338 * 0.55 - 70} Z`} fill={C.yellow} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      </g>
      {t > w5 && (
        <g transform={`translate(760 880) rotate(5) scale(${pk})`}>
          <rect x={-190} y={-230} width={380} height={460} rx={12} fill={C.paper} stroke={C.ink} strokeWidth={9} />
          <text x={0} y={-180} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={C.ink} style={{ dominantBaseline: 'middle' }}>INTENTO #1</text>
          <path d="M -120 60 Q -80 -100 -10 -30 Q 40 30 90 -80 Q 130 20 60 110 Q -30 150 -110 90 Q -150 40 -80 10" stroke="#7b61ff" strokeWidth={10} fill="none" strokeLinecap="round" />
          <circle cx={-30} cy={-10} r={14} fill={C.ink} />
          <circle cx={50} cy={20} r={10} fill={C.ink} />
          {t > w10 - 0.05 && (
            <g transform={`rotate(-14) scale(${st})`}>
              <rect x={-120} y={110} width={240} height={90} rx={10} fill="none" stroke={C.red} strokeWidth={10} />
              <text x={0} y={158} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={C.red} style={{ dominantBaseline: 'middle' }}>2/10</text>
            </g>
          )}
        </g>
      )}
    </Stage>
  );
};

/* l13 La diferencia es que lo hizo igual. */
const G13: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w6 = wt(p, 6);
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(w4 - 0.05, 9), ck = usePop(w6 - 0.05, 8);
  const lift = tw(t, w4 - 0.3, w4 + 0.3, 0, 1);
  const pose: Pose = { la: [-30, -20], ra: [lerp(40, 150, lift), lerp(20, 170, lift)] };
  const hp = handPos(pose);
  return (
    <Stage bg={BRAVE} push={0.04} origin={[540, 1000]} text={
      t < w4 - 0.05 ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={120} scale={a} rot={-3} fill="#fff">LA DIFERENCIA</OText> : null)
        : <OText x={540} y={330} size={130} scale={b} rot={-3} fill={CORAL}>LO HIZO IGUAL</OText>
    }>
      <Floor bg={BRAVE} />
      <Spot x={480} y={1300} w={260} op={0.12} col={C.yellow} />
      {t > w6 - 0.05 && Array.from({ length: 22 }).map((_, i) => {
        const tt = t - w6;
        const x = 480 + Math.cos(i * 2.4) * (120 + tt * 420) * (0.5 + (i % 3) * 0.25);
        const y = 760 + Math.sin(i * 2.4) * 160 * tt * 2 + tt * tt * 500;
        return <rect key={i} x={x} y={y} width={22} height={12} fill={[CORAL, C.yellow, C.turq, '#7b61ff'][i % 4]} stroke={C.ink} strokeWidth={3} transform={`rotate(${i * 40 + tt * 300} ${x} ${y})`} opacity={Math.max(0, 1 - tt / 2.5)} />;
      })}
      <Nico uid="g13" x={480} y={1250} s={0.72} pose={pose} e={{ eyes: lift > 0.5 ? 'happy' : 'determined', mouth: lift > 0.5 ? 'bigsmile' : 'smile', blush: true }}
        front={
          <g transform={`translate(${hp.r[0] + 70} ${hp.r[1] - 110}) rotate(8)`}>
            <rect x={-110} y={-140} width={220} height={270} rx={10} fill={C.paper} stroke={C.ink} strokeWidth={9} />
            <path d="M -70 20 Q -40 -70 0 -20 Q 30 20 60 -50" stroke="#7b61ff" strokeWidth={9} fill="none" strokeLinecap="round" />
            {t > w6 - 0.05 && <g transform={`scale(${ck})`}><Check x={20} y={70} s={1} col={C.turq} /></g>}
          </g>
        } />
    </Stage>
  );
};

/* l14 Así que haz esto: elige una cosa que no haces por miedo al qué dirán. */
const G14: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w5 = wt(p, 5);
  const a = usePop(-0.05), b = usePop(w4 - 0.05, 9);
  const ks = [0, 1, 2].map((i) => popLite(t, 0.3 + i * 0.18));
  const pick = tw(t, w5, w5 + 0.5, 0, 1);
  const cards: [number, number, string, React.ReactNode][] = [
    [280, -12, 'BAILAR', <Note x={-6} y={14} s={1.3} col={C.yellow} />],
    [540, 0, 'PUBLICAR', <path d="M -30 -46 L 50 0 L -30 46 Z" fill={CORAL} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />],
    [800, 12, 'OPINAR', <path d="M -56 -40 H 56 V 26 H -6 L -36 52 V 26 H -56 Z" fill={C.turq} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />],
  ];
  return (
    <Stage bg={BRAVE} push={0.03} origin={[540, 1000]} text={
      t < w4 - 0.05 ? <OText x={540} y={330} size={140} scale={a} rot={-3} fill="#fff">HAZ ESTO</OText>
        : <OText x={540} y={330} size={120} scale={b} rot={-3} fill={CORAL}>ELIGE UNA COSA</OText>
    }>
      <Floor bg={BRAVE} />
      {cards.map(([x, r, txt, icon], i) => {
        const sel = i === 1;
        const k = ks[i] * (sel ? 1 + 0.15 * pick : 1 - 0.15 * pick);
        const y = 860 - (sel ? 70 * pick : 0);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r * (1 - (sel ? pick : 0))}) scale(${k})`} opacity={sel ? 1 : 1 - 0.55 * pick}>
            {sel && pick > 0 && <rect x={-140} y={-190} width={280} height={380} rx={30} fill={CORAL} opacity={0.35 * pick} transform="scale(1.12)" />}
            <rect x={-120} y={-170} width={240} height={340} rx={24} fill={C.paper} stroke={sel && pick > 0.5 ? CORAL : C.ink} strokeWidth={10} />
            <g transform="translate(0 -30)">{icon}</g>
            <text x={0} y={110} textAnchor="middle" fontFamily={FONT} fontSize={46} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{txt}</text>
          </g>
        );
      })}
      <Nico uid="g14" x={540} y={1300} s={0.42} pose={pick > 0.3 ? { la: [-20, -10], ra: [150, 170] } : { la: [-20, -10], ra: [20, 10] }} e={{ eyes: 'determined', mouth: 'smile', look: [0, -0.8] }} />
    </Stage>
  );
};

/* l15 Y hazla esta semana. Mal, pero hazla. */
const G15: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w4 = wt(p, 4), w6 = wt(p, 6);
  const a = usePop(w2 - 0.05, 9), b = usePop(w4 - 0.05, 9), ck = usePop(w6 - 0.05, 8);
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const hl = popLite(t, wt(p, 3));
  const sing = t > w4 - 0.1;
  const wob = Math.sin(t * 9);
  return (
    <Stage bg={BRAVE} push={0.03} origin={[540, 1000]} text={
      t < w4 - 0.05 ? (t > w2 - 0.05 ? <OText x={540} y={330} size={130} scale={a} rot={-3} fill="#fff">ESTA SEMANA</OText> : null)
        : <OText x={540} y={330} size={116} scale={b} rot={-3} fill={CORAL}>MAL, PERO HAZLA</OText>
    }>
      <Floor bg={BRAVE} />
      {days.map((d, i) => {
        const x = 145 + i * 132;
        const on = i === 3 && hl > 0;
        return (
          <g key={i} transform={`translate(${x} 600) scale(${on ? 1 + 0.12 * Math.min(1, hl) : 1})`}>
            <rect x={-56} y={-56} width={112} height={112} rx={16} fill={on ? CORAL : C.paper} stroke={C.ink} strokeWidth={7} />
            <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{d}</text>
          </g>
        );
      })}
      {sing && [0, 1, 2].map((i) => {
        const ph = ((t - w4) * 0.9 + i / 3) % 1;
        return <Note key={i} x={620 + ph * 260 + i * 20} y={900 - ph * 160 + Math.sin(ph * 12 + i) * 30} rot={wob * 25 + i * 20} s={1.1} col={[C.yellow, CORAL, C.turq][i]} />;
      })}
      <Nico uid="g15" x={480} y={1250 + (sing ? Math.abs(wob) * -10 : 0)} s={0.72} pose={sing ? { la: [-60 + wob * 15, -110], ra: [40, -150] } : { la: [-20, -10], ra: [40, -150] }}
        e={{ eyes: sing ? 'closed' : 'determined', mouth: sing ? 'open' : 'smile', sweat: sing, blush: sing }}
        front={<Mic x={handPos({ ra: [40, -150] }).r[0]} y={handPos({ ra: [40, -150] }).r[1] - 30} rot={-10} />} />
      {t > w6 - 0.05 && <g transform={`translate(880 1080) scale(${ck})`}><circle r={90} fill={C.turq} stroke={C.ink} strokeWidth={9} /><Check x={0} y={0} s={1.1} col="#fff" /></g>}
    </Stage>
  );
};

/* l16 En un año, nadie recordará tu error. Pero tú sí recordarás que te atreviste. */
const G16: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w7 = wt(p, 7);
  const a = usePop(wt(p, 0) - 0.05, 9), b = usePop(w3 - 0.05, 9), c = usePop(w7 - 0.05, 9), md = usePop(wt(p, 12) - 0.05, 8);
  const ph = t < w3 - 0.1 ? 0 : t < w7 - 0.1 ? 1 : 2;
  const day = Math.min(365, Math.max(1, Math.round(tw(t, 0.1, w3 - 0.3, 1, 365, (u) => u))));
  const fade = tw(t, wt(p, 5), w7 - 0.3, 1, 0);
  return (
    <Stage bg={BRAVE} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? <OText x={540} y={330} size={140} scale={a} rot={-3} fill="#fff">EN UN AÑO</OText>
        : ph === 1 ? <OText x={540} y={330} size={92} scale={b} rot={-3} fill="#fff">NADIE LO RECORDARÁ</OText>
          : <OText x={540} y={330} size={112} scale={c} rot={-3} fill={CORAL}>TÚ TE ATREVISTE</OText>
    }>
      <Floor bg={BRAVE} />
      {ph === 0 && (
        <g>
          <g transform="translate(470 850)">
            <rect x={-200} y={-220} width={400} height={440} rx={22} fill={C.paper} stroke={C.ink} strokeWidth={10} />
            <rect x={-200} y={-220} width={400} height={110} rx={22} fill={CORAL} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={-162} textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>DÍA</text>
            <text x={0} y={50} textAnchor="middle" fontFamily={FONT} fontSize={170} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{day}</text>
          </g>
          <Nico uid="g16a" x={850} y={1250} s={0.55} flip pose={{ la: [-20, -10], ra: [20, 10] }} e={{ eyes: 'open', mouth: 'o', look: [1, -0.4] }} />
        </g>
      )}
      {ph === 1 && (
        <g>
          <g transform="translate(540 760) rotate(-6)" opacity={fade}>
            <rect x={-220} y={-80} width={440} height={160} rx={18} fill={C.red} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={100} fill="#fff" stroke={C.ink} strokeWidth={10} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>ERROR</text>
          </g>
          {Array.from({ length: 14 }).map((_, i) => {
            const u = 1 - fade;
            return <circle key={i} cx={540 + Math.cos(i * 1.7) * (80 + 260 * u)} cy={760 + Math.sin(i * 1.7) * 60 - 200 * u} r={10} fill={C.red} opacity={u > 0 && u < 1 ? 1 - u : 0} />;
          })}
          {[200, 540, 880].map((x, i) => (
            <g key={i}>
              <Nico uid={`g16c${i}`} x={x} y={1270} s={0.5} pose={{ la: [-60, 60], ra: [60, -60], body: i === 1 ? GRAY : '#6b7083' }} e={{ eyes: 'open', mouth: 'flat', brows: 'up' }} />
              <OText x={x} y={1270 - 0.5 * 560} size={80} scale={popLite(t, w3 + 0.4 + i * 0.15)} fill="#fff">?</OText>
            </g>
          ))}
        </g>
      )}
      {ph === 2 && (
        <g>
          <Spot x={540} y={1300} w={260} op={0.14} col={C.yellow} />
          <Nico uid="g16" x={540} y={1250} s={0.74} pose={STAND_POWER} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }}
            front={md > 0 ? (
              <g transform={`translate(0 -120) scale(${md})`}>
                <path d="M -50 -96 L 0 -10 L 50 -96" stroke={C.ink} strokeWidth={26} fill="none" strokeLinejoin="round" />
                <path d="M -50 -96 L 0 -10 L 50 -96" stroke={CORAL} strokeWidth={14} fill="none" strokeLinejoin="round" />
                <circle cx={0} cy={30} r={52} fill={C.yellow} stroke={C.ink} strokeWidth={9} />
                <path d="M 0 2 l 9 18 l 20 3 l -14 14 l 4 20 l -19 -10 l -19 10 l 4 -20 l -14 -14 l 20 -3 Z" fill="#fff" stroke={C.ink} strokeWidth={4} />
              </g>
            ) : null} />
          <Bubble x={820} y={700} k={md} txt="¡ME ATREVÍ!" fs={46} w={140} tail={-1} col={CORAL} />
        </g>
      )}
    </Stage>
  );
};

/* l17 Su opinión no paga tus cuentas... ni cumple tus sueños. */
const G17: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w6 = wt(p, 6);
  const a = usePop(w2 - 0.05, 9), b = usePop(w6 - 0.05, 9);
  const ph = t < w6 - 0.1 ? 0 : 1;
  const bub: [number, number, string][] = [[250, 640, '¿Y ESO?'], [850, 620, 'QUÉ OSO'], [870, 1110, 'JAJA']];
  const star = popLite(t, w6 - 0.05);
  const reach = tw(t, w6, w6 + 0.6, 0, 1);
  return (
    <Stage bg={BRAVE} push={0.03} origin={[540, 1000]} text={
      t < w6 - 0.05 ? (t > w2 - 0.05 ? <OText x={540} y={330} size={92} scale={a} rot={-3} fill="#fff">NO PAGA TUS CUENTAS</OText> : null)
        : <OText x={540} y={330} size={88} scale={b} rot={-3} fill={C.yellow}>NI CUMPLE TUS SUEÑOS</OText>
    }>
      <Floor bg={BRAVE} />
      {ph === 0 && (
        <g transform="translate(620 860) rotate(4)">
          <rect x={-170} y={-210} width={340} height={420} rx={14} fill={C.paper} stroke={C.ink} strokeWidth={9} />
          <text x={0} y={-150} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={C.ink} style={{ dominantBaseline: 'middle' }}>CUENTAS</text>
          {[0, 1, 2].map((i) => <path key={i} d={`M -120 ${-70 + i * 60} H 60 M 90 ${-70 + i * 60} H 120`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={0.5} />)}
          <text x={0} y={140} textAnchor="middle" fontFamily={FONT} fontSize={84} fill={C.red} style={{ dominantBaseline: 'middle' }}>$$$</text>
        </g>
      )}
      {ph === 1 && (
        <g transform={`translate(660 800) scale(${star * 1.15}) rotate(${Math.sin(t * 2) * 5})`}>
          <circle r={250} fill={C.yellow} opacity={0.18 + 0.06 * Math.sin(t * 5)} />
          <path d="M 0 -190 l 50 108 l 118 14 l -88 80 l 24 118 l -104 -58 l -104 58 l 24 -118 l -88 -80 l 118 -14 Z" fill={C.yellow} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
          <text x={0} y={24} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={C.ink} style={{ dominantBaseline: 'middle' }}>SUEÑO</text>
        </g>
      )}
      {bub.map(([x, y, txt], i) => {
        const pop = ph === 1 ? Math.max(0, 1 - (t - w6 - i * 0.1) * 4) : popLite(t, 0.2 + i * 0.3);
        return <g key={i} transform={`translate(0 ${Math.sin(t * 3 + i) * 10})`}><Bubble x={x} y={y} k={Math.min(pop, 1) * 0.8} txt={txt} fs={46} w={130} tail={i === 0 ? 1 : -1} col="#6b7083" /></g>;
      })}
      <Nico uid="g17" x={250} y={1250} s={0.62} pose={ph === 1 ? { la: [-20, -10], ra: [lerp(30, 140, reach), lerp(20, 150, reach)] } : { la: [-60, 60], ra: [60, -60] }}
        e={{ eyes: ph === 1 ? 'determined' : 'open', mouth: ph === 1 ? 'smile' : 'smirk', brows: ph === 1 ? 'neutral' : 'up', look: [1, -0.5] }} />
    </Stage>
  );
};

/* l18 Atrévete. Que te vean intentarlo. */
const G18: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1);
  const a = usePop(-0.05), b = usePop(w1 - 0.05, 9);
  const E: [number, number][] = [[130, 640], [950, 660], [250, 830], [830, 840], [120, 1020], [960, 1030]];
  const pose: Pose = { la: [-40, 40], ra: [150, 175] };
  const hp = handPos(pose);
  return (
    <Stage bg="#140f1e" push={0.05} origin={[540, 1000]} text={
      t < w1 - 0.05 ? <OText x={540} y={330} size={170} scale={a} rot={-3} fill={CORAL}>ATRÉVETE</OText>
        : <OText x={540} y={330} size={82} scale={b} rot={-3} fill={C.yellow}>QUE TE VEAN INTENTARLO</OText>
    }>
      <rect width={1080} height={1920} fill="#140f1e" />
      <Spot x={540} y={1300} w={290} op={0.2} col={C.yellow} />
      {E.map(([x, y], i) => <EyePair key={i} x={x} y={y} s={0.9} look={[x < 540 ? 1 : -1, 0.3]} mode={t > w1 ? 'happy' : 'open'} op={0.9} />)}
      <rect x={0} y={1300} width={1080} height={620} fill="#000" opacity={0.3} />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke={C.ink} strokeWidth={8} />
      <Nico uid="g18" x={540} y={1240} s={0.76} pose={pose} e={{ eyes: 'determined', mouth: 'bigsmile', brows: 'angry' }}
        front={<Mic x={hp.l[0]} y={hp.l[1] - 30} rot={-20} />} />
      {t > w1 && [[200, 1180], [880, 1180], [330, 1240], [750, 1240]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y + Math.sin(t * 8 + i) * 8}) scale(${popLite(t, w1 + 0.1 + i * 0.12) * 0.8})`}>
          <path d="M 0 -40 l 12 26 l 28 4 l -20 19 l 5 28 l -25 -14 l -25 14 l 5 -28 l -20 -19 l 28 -4 Z" fill={C.yellow} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ))}
    </Stage>
  );
};

/* l19 ¿Qué harías si no te importara el qué dirán? Escríbelo en los comentarios. */
const G19: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  const bub = usePop(wt(p, 9) - 0.05, 9);
  const wave = Math.sin(t * 7) * 14;
  return (
    <Stage bg={BRAVE} push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={260} size={96} scale={a} fill="#fff">¿QUÉ HARÍAS SIN</OText>
        <OText x={540} y={390} size={130} scale={a} rot={-3} fill={CORAL}>EL QUÉ DIRÁN?</OText>
        {t > tEnd + 0.6 && (
          <g transform={`translate(540 1460) scale(${logo})`}>
            <rect x={-330} y={-70} width={660} height={140} rx={70} fill={CORAL} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MODO ENFOQUE</text>
          </g>
        )}
      </g>
    }>
      <Floor bg={BRAVE} />
      <Spot x={540} y={1300} w={280} op={0.14} col={C.yellow} />
      <Nico uid="g19" x={540} y={1250} s={0.7} pose={{ la: [-30, -20], ra: [140 + wave, 170 + wave] }} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      <Bubble x={820} y={680} k={t > wt(p, 9) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [G1, G2, G3, G4, G5, G6, G7, G8, G9, G10, G11, G12, G13, G14, G15, G16, G17, G18, G19];

export const Ep8: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP8_DURATION;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Sc L={LINES[i]} s0={from / 30} />
          </Sequence>
        );
      })}
      <Captions lines={LINES} hide={[]} />
    </AbsoluteFill>
  );
};

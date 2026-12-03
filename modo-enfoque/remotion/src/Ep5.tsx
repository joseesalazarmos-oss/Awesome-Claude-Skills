import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import timeline from './ep5_timeline.json';
import { C, FONT, Nico, OText, Pose, handPos, tw, usePop, useT } from './lib';
import { Book, Dumbbell, Phone, STAND_POWER, STAND_SAD, Stage, lerp, lerpPose } from './Ep1';
import { Battery, Check, Cross } from './Ep3';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
type P = [number, number];
const LINES = timeline.lines as Line[];
export const EP5_DURATION = Math.ceil((timeline.duration + 1.6) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;
const GREEN = '#7ED957';
const NIGHT = '#1d1a2e';

/* ---------- utilidades ---------- */
const toWorld = (x: number, y: number, s: number, rot: number, h: P): P => {
  const r = (rot * Math.PI) / 180;
  return [x + s * (h[0] * Math.cos(r) - h[1] * Math.sin(r)), y + s * (h[0] * Math.sin(r) + h[1] * Math.cos(r))];
};
type Key = [number, number, number, number]; // tiempo, cx, cy, zoom
const cam = (t: number, K: Key[]) => {
  let cur: number[] = K[0];
  for (let i = 1; i < K.length; i++) {
    const a = K[i - 1], b = K[i];
    if (t >= b[0]) { cur = b; continue; }
    if (t > a[0]) {
      const k = tw(t, a[0], b[0], 0, 1);
      cur = [t, lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
    }
    break;
  }
  return `translate(540 900) scale(${cur[3]}) translate(${-cur[1]} ${-cur[2]})`;
};
const Ring: React.FC<{ x: number; y: number; r: number; k: number; col?: string; t: number }> = ({ x, y, r, k, col = C.red, t }) =>
  k <= 0 ? null : <circle cx={x} cy={y} r={r * (0.9 + 0.06 * Math.sin(t * 8)) * (0.6 + 0.4 * Math.min(1, k))} fill="none" stroke={col} strokeWidth={10} opacity={Math.min(1, k)} strokeDasharray="34 16" />;

/* ---------- objetos ---------- */
const Jar: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-46} y={-52} width={92} height={110} rx={20} fill="#cfe6ff" fillOpacity={0.35} stroke={C.ink} strokeWidth={7} />
    {[[-18, 26], [16, 30], [0, 0], [-20, -22], [20, -18]].map(([cx, cy], i) => (
      <g key={i}><circle cx={cx} cy={cy} r={19} fill="#c98a4b" stroke={C.ink} strokeWidth={4} /><circle cx={cx - 6} cy={cy - 4} r={3.5} fill="#4a2c16" /><circle cx={cx + 6} cy={cy + 5} r={3.5} fill="#4a2c16" /></g>
    ))}
    <rect x={-52} y={-72} width={104} height={24} rx={8} fill={C.red} stroke={C.ink} strokeWidth={7} />
  </g>
);
const FruitBowl: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M -40 -26 Q -60 -66 -6 -60 Q 30 -56 36 -30" fill={C.yellow} stroke={C.ink} strokeWidth={6} />
    <circle cx={-22} cy={-28} r={24} fill={C.red} stroke={C.ink} strokeWidth={6} />
    <path d="M -22 -52 q 4 -12 12 -14" stroke={C.ink} strokeWidth={5} fill="none" />
    <circle cx={20} cy={-26} r={22} fill="#ff9a3d" stroke={C.ink} strokeWidth={6} />
    <path d="M -62 -16 H 62 Q 58 30 0 32 Q -58 30 -62 -16 Z" fill="#6aa3c9" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
const Sneaker: React.FC<{ x: number; y: number; s?: number; flip?: boolean; o?: number }> = ({ x, y, s = 1, flip, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
    <path d="M -44 8 Q -46 -24 -22 -26 L 2 -26 Q 12 -8 42 -2 Q 56 2 54 12 Z" fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -10 -20 L 4 -10 M -2 -24 L 12 -14" stroke={C.ink} strokeWidth={4} />
    <rect x={-46} y={8} width={102} height={12} rx={6} fill={C.red} stroke={C.ink} strokeWidth={5} />
  </g>
);
const GymBag: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M -40 -40 Q 0 -86 40 -40" stroke={C.ink} strokeWidth={10} fill="none" />
    <rect x={-74} y={-42} width={148} height={84} rx={36} fill="#3a7bd5" stroke={C.ink} strokeWidth={7} />
    <path d="M -74 0 H 74" stroke={C.ink} strokeWidth={5} />
    <rect x={-18} y={-10} width={36} height={20} rx={6} fill={GREEN} stroke={C.ink} strokeWidth={5} />
  </g>
);
const Pad: React.FC<{ x: number; y: number; s?: number; rot?: number; o?: number }> = ({ x, y, s = 1, rot = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M -66 -30 Q -88 -30 -96 0 Q -104 44 -78 48 Q -62 50 -48 24 H 48 Q 62 50 78 48 Q 104 44 96 0 Q 88 -30 66 -30 Z" fill="#3a3f55" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -64 -4 H -40 M -52 -16 V 8" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    <circle cx={44} cy={-10} r={7} fill={C.red} /><circle cx={62} cy={4} r={7} fill={C.yellow} /><circle cx={28} cy={4} r={7} fill={C.turq} />
  </g>
);
const TV: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-90} y={-60} width={180} height={120} rx={14} fill="#7b61ff" stroke={C.ink} strokeWidth={7} />
    <path d="M -14 -24 L 22 0 L -14 24 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -30 60 L -40 84 M 30 60 L 40 84" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
  </g>
);
const Envelope: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-42} y={-30} width={84} height={60} rx={6} fill="#fff" stroke={C.ink} strokeWidth={6} />
    <path d="M -42 -30 L 0 6 L 42 -30" fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 0 22 c -8 -8 -20 -2 -12 8 l 12 10 l 12 -10 c 8 -10 -4 -16 -12 -8 z" fill={C.red} transform="translate(0 -10) scale(0.8)" />
  </g>
);
const Bulb: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + t * 0.6;
        return <line key={i} x1={Math.cos(a) * 100} y1={Math.sin(a) * 100 - 10} x2={Math.cos(a) * (140 + 10 * Math.sin(t * 6 + i))} y2={Math.sin(a) * (140 + 10 * Math.sin(t * 6 + i)) - 10} stroke={C.yellow} strokeWidth={10} strokeLinecap="round" />;
      })}
      <circle cx={0} cy={-10} r={74} fill={C.yellow} stroke={C.ink} strokeWidth={9} />
      <path d="M -18 10 Q -18 -26 0 -26 Q 18 -26 18 10" fill="none" stroke="#c98527" strokeWidth={7} />
      <rect x={-34} y={58} width={68} height={22} rx={6} fill="#9aa0ad" stroke={C.ink} strokeWidth={7} />
      <rect x={-28} y={78} width={56} height={20} rx={6} fill="#9aa0ad" stroke={C.ink} strokeWidth={7} />
    </g>
  );
const Muscle = () => (
  <path d="M -60 40 Q -70 -10 -40 -30 L -20 -60 Q -6 -76 10 -62 L 4 -40 Q 30 -48 50 -26 Q 72 0 56 30 Q 40 52 0 50 Z" fill={C.skin} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
);
const Blueprint = () => (
  <g>
    <rect x={-70} y={-56} width={140} height={112} rx={8} fill="#2f6fd0" stroke={C.ink} strokeWidth={7} />
    <path d="M -50 -36 H 50 V 36 H -50 Z M -50 0 H 0 V 36 M 10 -36 V -6 H 50" fill="none" stroke="#dbe9ff" strokeWidth={5} />
    <path d="M 40 70 L 86 -10 L 100 -2 L 54 78 L 38 84 Z" fill={C.yellow} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
const Pencil: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-12} y={-80} width={24} height={130} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
    <path d="M -12 50 L 0 80 L 12 50 Z" fill={C.skin} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-12} y={-96} width={24} height={18} rx={4} fill="#f39ab0" stroke={C.ink} strokeWidth={6} />
  </g>
);

/* ---------- el cuarto (vista frontal) ---------- */
type RoomP = { b?: number; phone?: number; jar?: number; shoes?: number; book?: number; fruit?: number; gym?: number; t?: number };
const Room: React.FC<RoomP> = ({ b = 0, phone = 1, jar = 1, shoes = 1, book = 0, fruit = 0, gym = 0, t = 0 }) => (
  <g>
    <rect x={-900} y={-400} width={2880} height={1700} fill="#2a2440" />
    <rect x={-900} y={-400} width={2880} height={1700} fill="#3d5a78" opacity={b} />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 90 - 60} y={-400} width={32} height={1700} fill="#fff" opacity={0.035} />)}
    <rect x={-900} y={1300} width={2880} height={900} fill="#1a1626" />
    <rect x={-900} y={1300} width={2880} height={900} fill="#6b5340" opacity={b} />
    <line x1={-900} y1={1300} x2={1980} y2={1300} stroke={C.ink} strokeWidth={8} />
    {/* ventana */}
    <rect x={130} y={600} width={260} height={250} rx={10} fill="#0e1530" stroke={C.ink} strokeWidth={9} />
    <rect x={130} y={600} width={260} height={250} rx={10} fill="#8fd3ff" opacity={b} />
    <circle cx={310} cy={660} r={26} fill={C.paper} opacity={1 - b} />
    <circle cx={300} cy={665} r={30} fill={C.yellow} opacity={b} />
    <path d="M 260 600 V 850 M 130 725 H 390" stroke={C.ink} strokeWidth={9} />
    {/* puerta */}
    <rect x={650} y={810} width={150} height={490} rx={6} fill="#7a5236" stroke={C.ink} strokeWidth={8} />
    <rect x={672} y={840} width={106} height={170} rx={6} fill="none" stroke={C.ink} strokeWidth={5} opacity={0.6} />
    <rect x={672} y={1040} width={106} height={220} rx={6} fill="none" stroke={C.ink} strokeWidth={5} opacity={0.6} />
    <circle cx={780} cy={1070} r={10} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
    {/* cama */}
    <rect x={36} y={960} width={46} height={340} rx={12} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
    <rect x={94} y={1205} width={336} height={95} fill="#000" opacity={0.4} />
    <Sneaker x={190} y={1276} s={0.85} o={shoes} />
    <Sneaker x={300} y={1280} s={0.85} flip o={shoes} />
    <rect x={60} y={1165} width={410} height={40} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
    <rect x={70} y={1200} width={22} height={100} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
    <rect x={436} y={1200} width={22} height={100} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
    <rect x={66} y={1095} width={400} height={76} rx={22} fill="#e8e3f0" stroke={C.ink} strokeWidth={7} />
    <path d="M 200 1086 H 448 Q 476 1086 476 1114 V 1186 H 200 Z" fill="#7c5cbf" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={140} cy={1082} rx={66} ry={30} fill="#fff" stroke={C.ink} strokeWidth={7} />
    {book > 0 && <g transform={`translate(140 1052) rotate(-8) scale(${0.55 * Math.min(1, book)})`}><Book /></g>}
    {/* mesita de noche */}
    <rect x={488} y={1160} width={120} height={140} rx={8} fill="#8a6244" stroke={C.ink} strokeWidth={7} />
    <path d="M 500 1220 H 596" stroke={C.ink} strokeWidth={5} />
    <circle cx={548} cy={1196} r={7} fill={C.ink} />
    {phone > 0 && (
      <g opacity={phone}>
        <circle cx={548} cy={1110} r={70 + 6 * Math.sin(t * 5)} fill="#9fd0ff" opacity={0.22} />
        <Phone x={548} y={1116} s={0.5} rot={-8} screen />
      </g>
    )}
    {phone < 1 && (
      <g opacity={(1 - phone) * b}>
        <path d="M 530 1160 L 524 1110 H 572 L 566 1160 Z" fill="#c76b4a" stroke={C.ink} strokeWidth={6} />
        <path d="M 548 1110 Q 520 1060 530 1040 Q 548 1070 548 1110 Q 556 1060 578 1048 Q 576 1084 548 1110" fill={GREEN} stroke={C.ink} strokeWidth={5} />
      </g>
    )}
    {/* escritorio */}
    <rect x={836} y={1134} width={20} height={166} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
    <rect x={1040} y={1134} width={20} height={166} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
    <rect x={820} y={1110} width={256} height={26} rx={6} fill="#8a6244" stroke={C.ink} strokeWidth={7} />
    <Jar x={900} y={1048} o={jar} />
    {fruit > 0 && <FruitBowl x={990} y={1080} s={Math.min(1, fruit)} />}
    {/* bolso y zapatillas junto a la puerta */}
    {gym > 0 && (
      <g transform={`translate(725 1290) scale(${Math.min(1, gym)}) translate(-725 -1290)`}>
        <GymBag x={720} y={1240} s={0.8} />
        <Sneaker x={680} y={1284} s={0.75} />
        <Sneaker x={770} y={1286} s={0.75} flip />
      </g>
    )}
  </g>
);

/* ================== ESCENAS ================== */

/* l01 Crees que te falta fuerza de voluntad. */
const H1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.05), v = usePop(wt(p, 4) - 0.05, 9);
  const flex = tw(t, wt(p, 3), wt(p, 4) + 0.2, 0, 1);
  const wob = Math.sin(t * 30) * 4 * flex;
  const FLEX: Pose = { la: [-14, -40], ra: [100 + wob, 178 + wob] };
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 2) - 0.05 && <OText x={540} y={280} size={110} scale={a} fill="#fff">¿TE FALTA</OText>}
        {t > wt(p, 4) - 0.05 && <OText x={540} y={420} size={150} scale={v} rot={-3} fill={GREEN}>VOLUNTAD?</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill={NIGHT} />
      <circle cx={540} cy={1000} r={520} fill="#2c2846" />
      <ellipse cx={540} cy={1300} rx={300} ry={40} fill="#000" opacity={0.35} />
      <Nico uid="h1" x={540} y={1250} s={0.85} pose={lerpPose(STAND_SAD, FLEX, flex)} e={{ eyes: flex > 0.5 ? 'determined' : 'sad', mouth: flex > 0.5 ? 'grit' : 'frown', brows: 'sad', sweat: flex > 0.6 }} />
      {flex > 0.6 && <g transform={`translate(${540 + 0.85 * 215} ${1250 - 0.85 * 250}) scale(0.35)`}><Muscle /></g>}
    </Stage>
  );
};

/* l02 Pero mira dónde vives. */
const H2: React.FC<SP> = (p) => {
  const { t } = useT();
  const m = usePop(wt(p, 1) - 0.05);
  const K: Key[] = [[0, 725, 1060, 1.9], [wt(p, 1) - 0.1, 725, 1060, 1.9], [wt(p, 3), 540, 960, 1]];
  return (
    <Stage bg={NIGHT} push={0.02} text={t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={100} scale={m} rot={-3} fill="#fff">MIRA DÓNDE VIVES</OText> : null}>
      <g transform={cam(t, K)}>
        <Room t={t} />
        <Nico uid="h2" x={725} y={1250} s={0.62} pose={{ la: [-30, 30], ra: [30, -30] }} e={{ eyes: t > wt(p, 2) ? 'wide' : 'open', mouth: 'o', look: [-0.6, 0.2] }} />
      </g>
    </Stage>
  );
};

/* l03 El celular junto a la cama. Las galletas, a la vista. Las zapatillas, perdidas debajo de la cama. */
const H3: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w7 = wt(p, 7), w12 = wt(p, 12);
  const K: Key[] = [
    [0, 540, 960, 1], [w1 - 0.35, 540, 960, 1], [w1 + 0.25, 548, 1110, 1.9],
    [w7 - 0.35, 548, 1110, 1.9], [w7 + 0.25, 930, 1060, 1.9],
    [w12 - 0.35, 930, 1060, 1.9], [w12 + 0.25, 245, 1250, 2.1],
  ];
  const ph = t < w7 - 0.2 ? 0 : t < w12 - 0.2 ? 1 : 2;
  const k1 = usePop(w1 - 0.05), k2 = usePop(w7 - 0.05), k3 = usePop(w12 - 0.05);
  const labels: [string, string, number][] = [['A MANO', C.red, k1], ['A LA VISTA', C.red, k2], ['ESCONDIDAS', '#9fb3c8', k3]];
  return (
    <Stage bg={NIGHT} push={0} text={t > w1 - 0.05 ? <OText x={540} y={330} size={140} scale={labels[ph][2]} rot={-3} fill={labels[ph][1]}>{labels[ph][0]}</OText> : null}>
      <g transform={cam(t, K)}>
        <Room t={t} />
        <Ring x={548} y={1112} r={78} k={tw(t, w1, w1 + 0.4, 0, 1)} t={t} />
        <Ring x={900} y={1044} r={90} k={tw(t, w7, w7 + 0.4, 0, 1)} t={t} />
        <Ring x={245} y={1262} r={96} k={tw(t, w12, w12 + 0.4, 0, 1)} col="#9fb3c8" t={t} />
      </g>
    </Stage>
  );
};

/* l04 Tu cuarto está diseñado para que fracases. */
const H4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1), d = usePop(wt(p, 3) - 0.05, 9);
  const k = tw(t, wt(p, 3), wt(p, 3) + 0.4, 0, 1);
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1050]} text={
      <g>
        <OText x={540} y={270} size={84} scale={a} fill="#fff">TU CUARTO ESTÁ</OText>
        {t > wt(p, 3) - 0.05 && <OText x={540} y={400} size={86} scale={d} rot={-3} fill={C.red}>DISEÑADO PARA FALLAR</OText>}
      </g>
    }>
      <g transform="translate(540 1000) scale(0.94) translate(-540 -1000)">
        <Room t={t} />
        <Nico uid="h4" x={725} y={1250} s={0.62} pose={STAND_SAD} e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', look: [0, 0.4] }} />
        <rect x={-900} y={-400} width={2880} height={2600} fill={C.red} opacity={0.12 * k} />
        <Ring x={548} y={1112} r={78} k={k} t={t} />
        <Ring x={900} y={1044} r={90} k={k} t={t} />
        <Ring x={245} y={1262} r={96} k={k} t={t} />
      </g>
      <g opacity={0.14}>
        {Array.from({ length: 13 }).map((_, i) => <line key={i} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke="#7fb3ff" strokeWidth={3} />)}
        {Array.from({ length: 22 }).map((_, i) => <line key={'h' + i} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke="#7fb3ff" strokeWidth={3} />)}
      </g>
    </Stage>
  );
};

/* l05 Cada objeto a tu alrededor es una invitación. */
const H5: React.FC<SP> = (p) => {
  const { t } = useT();
  const items: { at: number; x: number; y: number; el: (o: number) => React.ReactNode }[] = [
    { at: wt(p, 0), x: 230, y: 760, el: () => <Phone x={0} y={0} s={1.1} rot={-10} screen /> },
    { at: wt(p, 1), x: 850, y: 760, el: () => <Jar x={0} y={0} s={1.3} /> },
    { at: wt(p, 3), x: 190, y: 1130, el: () => <Pad x={0} y={0} s={1} rot={-8} /> },
    { at: wt(p, 4), x: 890, y: 1130, el: () => <TV x={0} y={0} s={0.9} /> },
  ];
  const inv = usePop(wt(p, 6) - 0.05, 9);
  const look: P = [Math.sin(t * 2.4) * 0.8, -0.2];
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={t > wt(p, 6) - 0.05 ? <OText x={540} y={330} size={120} scale={inv} rot={-3} fill={C.yellow}>UNA INVITACIÓN</OText> : null}>
      <rect width={1080} height={1920} fill={NIGHT} />
      <circle cx={540} cy={1000} r={480} fill="#2c2846" />
      <ellipse cx={540} cy={1300} rx={260} ry={36} fill="#000" opacity={0.35} />
      <Nico uid="h5" x={540} y={1250} s={0.8} pose={{ la: [-24, -10], ra: [24, 10] }} e={{ eyes: t > wt(p, 6) ? 'wide' : 'open', mouth: t > wt(p, 6) ? 'o' : 'flat', look }} />
      {items.map((it, i) => {
        const k = usePop(it.at - 0.05);
        if (t < it.at - 0.05) return null;
        const bob = Math.sin(t * 3 + i) * 8;
        const fly = tw(t, wt(p, 7) - 0.4 + i * 0.08, wt(p, 7) + 0.3 + i * 0.08, 0, 1);
        const ex = lerp(it.x + (it.x < 540 ? 90 : -90), 540, fly), ey = lerp(it.y - 110, 940, fly) - Math.sin(fly * Math.PI) * 80;
        return (
          <g key={i}>
            <g transform={`translate(${it.x} ${it.y + bob}) scale(${k})`}>{it.el(1)}</g>
            {t > it.at + 0.25 && <Envelope x={ex} y={ey} s={0.8 * Math.min(1, (t - it.at - 0.25) * 4) * (1 - fly * 0.3)} o={1 - tw(t, wt(p, 7) + 0.3 + i * 0.08, wt(p, 7) + 0.5 + i * 0.08, 0, 1)} />}
          </g>
        );
      })}
    </Stage>
  );
};

/* l06 Y la fuerza de voluntad es como una batería: en la noche, ya no queda nada. */
const H6: React.FC<SP> = (p) => {
  const { t } = useT();
  const v = usePop(wt(p, 2) - 0.05), b = usePop(wt(p, 7) - 0.05);
  const level = tw(t, wt(p, 9), wt(p, 15) + 0.3, 1, 0.03);
  const night = 1 - level;
  const hour = Math.round(lerp(8, 23, night));
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={t > wt(p, 2) - 0.05 ? <OText x={540} y={310} size={130} scale={v} rot={-3} fill={GREEN}>TU VOLUNTAD</OText> : null}>
      <rect width={1080} height={1920} fill="#3e6a9a" />
      <rect width={1080} height={1920} fill="#141826" opacity={night} />
      <ellipse cx={540} cy={1300} rx={520} ry={50} fill="#000" opacity={0.3} />
      <g transform={`translate(800 ${560 - 40 * Math.sin(night * Math.PI)})`}>
        <circle r={56} fill={C.yellow} stroke={C.ink} strokeWidth={8} opacity={1 - night} />
        <g opacity={night}><circle r={52} fill={C.paper} stroke={C.ink} strokeWidth={8} /><circle cx={22} cy={-14} r={44} fill="#141826" /></g>
      </g>
      <OText x={800} y={690} size={74} fill="#fff">{`${hour}:00`}</OText>
      {t > wt(p, 7) - 0.05 && <Battery x={380} y={900} level={level} s={1.55 * b} />}
      <Nico uid="h6" x={800} y={1250} s={0.62} pose={{ la: [-14, -6], ra: [14, 6], headTilt: night * 14, headY: night * 10 }} e={{ eyes: level > 0.6 ? 'open' : level > 0.15 ? 'tired' : 'closed', mouth: level > 0.4 ? 'flat' : 'frown', brows: level > 0.4 ? 'neutral' : 'sad' }} />
    </Stage>
  );
};

/* l07 Por eso pierdes. No porque seas débil... sino porque peleas en desventaja. */
const H7: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w7 = wt(p, 7);
  const a = usePop(-0.1), b = usePop(w3 - 0.05), c = usePop(w7 - 0.05);
  const drag = tw(t, 0, 6.6, 0, 150);
  const nx = 220 + drag, ny = 1240, ns = 0.66, rot = -16 + Math.sin(t * 14) * 2;
  const PULL: Pose = { la: [70, 88], ra: [76, 92], ll: [-30, -20], rl: [10, 20] };
  const hp = toWorld(nx, ny, ns, rot, handPos(PULL).r);
  const ox = 840 + drag * 0.2;
  return (
    <Stage bg="#2a1a26" push={0.03} origin={[540, 1050]} text={
      <g>
        {t < w3 - 0.05 && <OText x={540} y={330} size={110} scale={a} fill="#fff">POR ESO PIERDES</OText>}
        {t >= w3 - 0.05 && t < w7 - 0.05 && <OText x={540} y={330} size={130} scale={b} rot={-3} fill={C.yellow}>NO ERES DÉBIL</OText>}
        {t >= w7 - 0.05 && <g><OText x={540} y={270} size={90} scale={c} fill="#fff">PELEAS EN</OText><OText x={540} y={400} size={140} scale={c} rot={-3} fill={C.red}>DESVENTAJA</OText></g>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a1a26" />
      <rect y={1300} width={1080} height={620} fill="#1a1018" />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke={C.ink} strokeWidth={8} />
      <path d={`M ${hp[0]} ${hp[1]} Q ${(hp[0] + ox - 60) / 2} ${hp[1] + 14 + 6 * Math.sin(t * 20)} ${ox - 60} ${960}`} stroke="#d9b98a" strokeWidth={14} fill="none" strokeLinecap="round" />
      <g transform={`translate(${ox} 960)`}>
        <Pad x={150} y={250} s={1.3} rot={10} />
        <Jar x={-40} y={240} s={1.6} />
        <Phone x={60} y={-20} s={2.6} rot={8} screen />
        <path d="M 20 -80 l 30 14 M 100 -80 l -30 14" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        <path d="M 30 50 Q 60 30 90 50" stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
      <Nico uid="h7" x={nx} y={ny} s={ns} rot={rot} pose={PULL} e={{ eyes: 'determined', mouth: 'grit', brows: 'angry', sweat: true }} />
      {[0, 1, 2].map((i) => {
        const ph = (t * 2.5 + i / 3) % 1;
        return <circle key={i} cx={nx + 60 - ph * 120} cy={1290 - ph * 40} r={12 + ph * 20} fill="#5a4050" opacity={1 - ph} />;
      })}
    </Stage>
  );
};

/* l08 Pero hay un truco. */
const H8: React.FC<SP> = (p) => {
  const { t } = useT();
  const tr = usePop(wt(p, 3) - 0.1, 9), bulb = usePop(wt(p, 3) - 0.1, 8), pe = usePop(-0.05);
  const on = t > wt(p, 3) - 0.1;
  return (
    <Stage bg="#0c0d16" push={0.04} origin={[540, 1000]} text={on ? <OText x={540} y={330} size={140} scale={tr} rot={-3} fill={C.yellow}>HAY UN TRUCO</OText> : <OText x={540} y={330} size={100} scale={pe} fill="#fff">PERO...</OText>}>
      <rect width={1080} height={1920} fill="#0c0d16" />
      <path d="M 440 0 L 640 0 L 900 1320 L 180 1320 Z" fill={on ? C.yellow : '#fff'} opacity={on ? 0.1 : 0.05} />
      <ellipse cx={540} cy={1310} rx={330} ry={44} fill={on ? C.yellow : '#fff'} opacity={on ? 0.18 : 0.08} />
      <Bulb x={540} y={650} k={bulb} t={t} />
      <Nico uid="h8" x={540} y={1260} s={0.85} pose={on ? { la: [-30, -30], ra: [140, 175] } : {}} e={{ eyes: on ? 'happy' : 'open', mouth: on ? 'bigsmile' : 'flat', look: [0, -1], brows: on ? 'up' : 'neutral' }} />
    </Stage>
  );
};

/* l09 No luches contra las tentaciones. Escóndelas. */
const H9: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5);
  const a = usePop(-0.1), e = usePop(w5 - 0.05, 9);
  const open = Math.min(tw(t, wt(p, 3), wt(p, 4), 0, 1), 1 - tw(t, w5 + 0.75, w5 + 1.05, 0, 1));
  const toss = (d: number) => tw(t, w5 - 0.35 + d, w5 + 0.35 + d, 0, 1);
  const GUARD: Pose = { la: [-35, 172], ra: [35, -172] };
  const happy = t > w5 + 1.0;
  const fv = usePop(w5 + 1.0);
  const items = [
    { x0: 380, y0: 840, s0: 1.2, d: 0, el: (s: number) => <Jar x={0} y={0} s={s} /> },
    { x0: 690, y0: 820, s0: 1.1, d: 0.15, el: (s: number) => <Pad x={0} y={0} s={s} rot={-8} /> },
  ];
  return (
    <Stage bg="#1b2526" push={0.03} origin={[540, 1050]} text={
      t < w5 - 0.05
        ? <g><OText x={540} y={330} size={130} scale={a} fill="#fff">NO LUCHES</OText>{t > 0.25 && <Cross x={940} y={330} s={1.1} />}</g>
        : <OText x={540} y={330} size={150} scale={e} rot={-3} fill={GREEN}>ESCÓNDELAS</OText>
    }>
      <rect width={1080} height={1920} fill="#1b2526" />
      <rect y={1300} width={1080} height={620} fill="#121a1b" />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke={C.ink} strokeWidth={8} />
      {/* cómoda */}
      <rect x={540} y={1040} width={380} height={260} rx={10} fill="#8a6244" stroke={C.ink} strokeWidth={8} />
      <rect x={566} y={1060} width={328} height={100} fill="#1a1010" stroke={C.ink} strokeWidth={6} />
      <rect x={566} y={1180} width={328} height={100} rx={6} fill="#a07250" stroke={C.ink} strokeWidth={6} />
      <rect x={700} y={1222} width={60} height={14} rx={7} fill={C.ink} />
      {items.map((it, i) => {
        const k = toss(it.d);
        if (k >= 1) return null;
        const x = lerp(it.x0, 730 + (i ? 60 : -60), k), y = lerp(it.y0, 1110, k) - Math.sin(k * Math.PI) * 220;
        return <g key={i} transform={`translate(${x} ${y + (k === 0 ? Math.sin(t * 3 + i) * 10 : 0)}) rotate(${k * 200})`}>{it.el(it.s0 * (1 - 0.4 * k))}</g>;
      })}
      {/* frente del cajón (se abre hacia el espectador) */}
      <g transform={`translate(0 ${open * 70})`}>
        {open > 0.02 && <path d="M 566 1060 L 550 1060 L 550 1160 L 566 1160 Z M 894 1060 L 910 1060 L 910 1160 L 894 1160 Z" fill="#6b4a33" stroke={C.ink} strokeWidth={5} />}
        <rect x={556 - open * 10} y={1060} width={348 + open * 20} height={100} rx={6} fill="#a07250" stroke={C.ink} strokeWidth={7} />
        <rect x={700} y={1102} width={60} height={14} rx={7} fill={C.ink} />
      </g>
      {happy && <OText x={730} y={980} size={56} scale={fv} fill="#fff">FUERA DE VISTA</OText>}
      <Nico uid="h9" x={210} y={1250} s={0.66} pose={happy ? { la: [-20, -10], ra: [130, 160] } : t > w5 - 0.4 ? { la: [-20, -10], ra: [100, 110] } : GUARD} e={{ eyes: happy ? 'happy' : 'determined', mouth: happy ? 'bigsmile' : 'grit', brows: happy ? 'up' : 'angry' }} />
    </Stage>
  );
};

/* l10 Y lo que quieres hacer... ponlo en tu camino. */
const bez = (u: number): P => {
  const P0: P = [210, 1300], P1: P = [700, 1300], P2: P = [260, 820], P3: P = [880, 640];
  const v = 1 - u;
  return [
    v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0],
    v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1],
  ];
};
const H10: React.FC<SP> = (p) => {
  const { t } = useT();
  const q = usePop(wt(p, 2) - 0.05), c = usePop(wt(p, 5) - 0.05, 9);
  const kb = usePop(wt(p, 3) - 0.05), kd = usePop(wt(p, 4) - 0.05);
  const glow = tw(t, wt(p, 5), wt(p, 8), 0, 1);
  const pb = bez(0.36), pd = bez(0.7);
  return (
    <Stage bg="#16261d" push={0.03} origin={[540, 1000]} text={
      t < wt(p, 5) - 0.05
        ? (t > wt(p, 2) - 0.05 ? <OText x={540} y={330} size={110} scale={q} fill="#fff">LO QUE QUIERES</OText> : null)
        : <OText x={540} y={330} size={96} scale={c} rot={-3} fill={GREEN}>PONLO EN TU CAMINO</OText>
    }>
      <rect width={1080} height={1920} fill="#16261d" />
      <path d="M 210 1300 C 700 1300 260 820 880 640" stroke="#2e4a38" strokeWidth={130} fill="none" strokeLinecap="round" />
      <path d="M 210 1300 C 700 1300 260 820 880 640" stroke={GREEN} strokeWidth={10} fill="none" strokeDasharray="30 26" strokeDashoffset={-t * 60} opacity={0.4 + 0.6 * glow} />
      <g transform="translate(880 600)">
        <path d="M 0 40 V -90" stroke={C.ink} strokeWidth={10} />
        <path d="M 4 -90 L 90 -64 L 4 -38 Z" fill={GREEN} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      </g>
      {t > wt(p, 3) - 0.05 && <g transform={`translate(${pb[0]} ${pb[1] - 20}) scale(${0.9 * kb})`}><Book /></g>}
      {t > wt(p, 4) - 0.05 && <g transform={`translate(${pd[0]} ${pd[1] - 20}) rotate(-15) scale(${0.8 * kd})`}><Dumbbell /></g>}
      <Nico uid="h10" x={170} y={1250} s={0.6} pose={t > wt(p, 5) ? { la: [-20, -10], ra: [118, 130] } : {}} e={{ eyes: 'happy', mouth: 'smile', look: [1, -0.5] }} />
    </Stage>
  );
};

/* l11 El libro, sobre la almohada. La ropa de entrenar, lista junto a la puerta. La fruta, a la vista. */
const H11: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w6 = wt(p, 6), w15 = wt(p, 15);
  const K: Key[] = [
    [0, 540, 960, 1], [w1 - 0.35, 540, 960, 1], [w1 + 0.25, 260, 1060, 1.9],
    [w6 - 0.35, 260, 1060, 1.9], [w6 + 0.25, 725, 1170, 1.7],
    [w15 - 0.35, 725, 1170, 1.7], [w15 + 0.25, 930, 1060, 1.9],
  ];
  const kb = usePop(w1 - 0.05), kg = usePop(w6 - 0.05), kf = usePop(w15 - 0.05);
  const ph = t < w6 - 0.2 ? 0 : t < w15 - 0.2 ? 1 : 2;
  const labels: [string, number, number][] = [['LIBRO EN LA ALMOHADA', kb, 80], ['ROPA LISTA', kg, 140], ['FRUTA A LA VISTA', kf, 104]];
  return (
    <Stage bg={NIGHT} push={0} text={t > w1 - 0.05 ? <OText x={540} y={330} size={labels[ph][2]} scale={labels[ph][1]} rot={-3} fill={GREEN}>{labels[ph][0]}</OText> : null}>
      <g transform={cam(t, K)}>
        <Room t={t} b={1} phone={0} jar={0} shoes={0} book={t > w1 - 0.05 ? kb : 0} gym={t > w6 - 0.05 ? kg : 0} fruit={t > w15 - 0.05 ? kf : 0} />
        {t > w1 + 0.3 && <Check x={230} y={1010} s={0.8} col={GREEN} />}
        {t > w6 + 0.3 && <Check x={820} y={1160} s={0.8} col={GREEN} />}
        {t > w15 + 0.3 && <Check x={1060} y={1010} s={0.8} col={GREEN} />}
      </g>
    </Stage>
  );
};

/* l12 Y el celular, cargando en otra habitación. */
const H12: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w4 = wt(p, 4);
  const a = usePop(w2 - 0.05), o = usePop(w4 - 0.05, 9), kp = usePop(w2 - 0.05);
  const charge = tw(t, wt(p, 3), wt(p, 6) + 0.5, 0.2, 1);
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1050]} text={
      t < w4 - 0.05
        ? (t > w2 - 0.05 ? <OText x={540} y={330} size={130} scale={a} fill="#fff">EL CELULAR</OText> : null)
        : <OText x={540} y={330} size={88} scale={o} rot={-3} fill={GREEN}>EN OTRA HABITACIÓN</OText>
    }>
      <rect width={1080} height={1920} fill="#221d36" />
      <rect x={620} width={460} height={1920} fill="#2f3a55" />
      <rect y={1300} width={1080} height={620} fill="#161226" />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke={C.ink} strokeWidth={8} />
      <rect x={580} y={560} width={40} height={740} fill="#3b3354" stroke={C.ink} strokeWidth={8} />
      {/* cama con Nico durmiendo */}
      <rect x={30} y={1000} width={44} height={300} rx={12} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
      <rect x={50} y={1200} width={480} height={40} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
      <rect x={60} y={1236} width={22} height={64} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
      <rect x={498} y={1236} width={22} height={64} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
      <rect x={56} y={1160} width={480} height={50} rx={20} fill="#e8e3f0" stroke={C.ink} strokeWidth={7} />
      <ellipse cx={140} cy={1150} rx={70} ry={28} fill="#fff" stroke={C.ink} strokeWidth={7} />
      <Nico uid="h12" x={330} y={1130} s={0.5} rot={-90} pose={{ legs: false }} e={{ eyes: 'closed', mouth: 'smile' }} />
      <path d="M 230 1070 H 500 Q 540 1070 540 1110 V 1200 H 230 Q 210 1130 230 1070 Z" fill="#7c5cbf" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.6 + i / 3) % 1;
        return <OText key={i} x={170 + ph * 90} y={1020 - ph * 200} size={40 + ph * 30} opacity={Math.sin(ph * Math.PI)} fill="#fff">z</OText>;
      })}
      {/* mesa en el pasillo con el celular cargando */}
      <rect x={720} y={1120} width={280} height={24} rx={6} fill="#8a6244" stroke={C.ink} strokeWidth={7} />
      <rect x={740} y={1144} width={20} height={156} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
      <rect x={960} y={1144} width={20} height={156} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
      <path d="M 860 1110 Q 900 1180 960 1180 Q 1010 1180 1010 1240 V 1300" stroke={C.ink} strokeWidth={8} fill="none" />
      {t > w2 - 0.05 && (
        <g transform={`translate(860 1050) scale(${kp})`}>
          <rect x={-40} y={-70} width={80} height={140} rx={14} fill="#23252e" stroke={C.ink} strokeWidth={7} />
          <rect x={-30} y={-56} width={60} height={112} rx={6} fill="#0e1018" />
          <rect x={-22} y={-40 + 80 * (1 - charge)} width={44} height={80 * charge} rx={4} fill={GREEN} />
          <path d="M 4 -30 L -12 4 H 2 L -4 30 L 14 -6 H 0 Z" fill={C.yellow} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        </g>
      )}
    </Stage>
  );
};

/* l13 Haz que lo bueno sea fácil... y lo malo, difícil. */
const H13: React.FC<SP> = (p) => {
  const { t } = useT();
  const g = usePop(wt(p, 2) - 0.05), m = usePop(wt(p, 7) - 0.05);
  const kl = usePop(wt(p, 3) - 0.05), kr = usePop(wt(p, 7) - 0.05);
  const slide = tw(t, wt(p, 5) - 0.3, wt(p, 5) + 0.9, 0, 1);
  const sx = lerp(110, 400, slide);
  const sy = 900 + (sx - 40) * (330 / 460);
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 2) - 0.05 && <OText x={540} y={280} size={90} scale={g} fill={GREEN}>LO BUENO: FÁCIL</OText>}
        {t > wt(p, 7) - 0.05 && <OText x={540} y={400} size={90} scale={m} rot={-3} fill={C.red}>LO MALO: DIFÍCIL</OText>}
      </g>
    }>
      <rect width={540} height={1920} fill="#183424" />
      <rect x={540} width={540} height={1920} fill="#3a1a22" />
      <line x1={540} y1={480} x2={540} y2={1920} stroke={C.ink} strokeWidth={10} />
      {/* izquierda: tobogán suave */}
      <g opacity={Math.min(1, kl)}>
        <path d="M 40 900 L 500 1230 L 500 1300 L 40 1300 Z" fill="#2e6a48" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <g transform="translate(440 1170) rotate(-10) scale(0.8)"><Book /></g>
        <Nico uid="h13" x={sx} y={sy - 0.42 * 210} s={0.42} pose={{ la: [-120, -150], ra: [120, 150] }} e={{ eyes: 'happy', mouth: 'bigsmile' }} />
        {slide > 0 && slide < 1 && [0, 1, 2].map((i) => <line key={i} x1={sx - 120 - i * 20} y1={sy - 160 + i * 40} x2={sx - 60 - i * 20} y2={sy - 120 + i * 40} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />)}
      </g>
      {/* derecha: escalera alta y candado */}
      {t > wt(p, 7) - 0.05 && (
        <g transform={`translate(810 1300) scale(${kr}) translate(-810 -1300)`}>
          {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={580 + i * 70} y={1300 - (i + 1) * 80} width={70} height={(i + 1) * 80} fill="#6b2f38" stroke={C.ink} strokeWidth={7} />)}
          <g transform="translate(955 740)">
            <rect x={-80} y={-60} width={160} height={120} rx={14} fill="#9aa0ad" stroke={C.ink} strokeWidth={8} />
            <Phone x={0} y={-4} s={0.55} />
            <path d="M -30 -60 V -96 Q 0 -126 30 -96 V -60" stroke={C.ink} strokeWidth={12} fill="none" />
            <path d="M -86 -64 L 86 64 M 86 -64 L -86 64" stroke="#5a5f6e" strokeWidth={10} />
          </g>
        </g>
      )}
    </Stage>
  );
};

/* l14 Cada paso extra es una barrera. Y cada barrera, una decisión que ya no tienes que tomar. */
const H14: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w5 = wt(p, 5), w8 = wt(p, 8), w10 = wt(p, 10);
  const a = usePop(-0.1), b = usePop(w5 - 0.05), d = usePop(w10 - 0.05, 9);
  const k1 = usePop(w1 - 0.05), k2 = usePop(w5 - 0.05), k3 = usePop(w8 - 0.05);
  const relief = t > w10 - 0.05;
  return (
    <Stage bg="#201d2c" push={0.03} origin={[540, 1050]} text={
      relief
        ? <OText x={540} y={330} size={96} scale={d} rot={-3} fill={GREEN}>UNA DECISIÓN MENOS</OText>
        : t < w5 - 0.05
          ? <OText x={540} y={330} size={104} scale={a} fill="#fff">CADA PASO EXTRA</OText>
          : <OText x={540} y={330} size={120} scale={b} rot={-3} fill={C.red}>= UNA BARRERA</OText>
    }>
      <rect width={1080} height={1920} fill="#201d2c" />
      <rect y={1300} width={1080} height={620} fill="#14121c" />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke={C.ink} strokeWidth={8} />
      {/* celular al fondo */}
      <g transform="translate(965 1160)" opacity={relief ? 0.45 : 1}>
        <rect x={-50} y={40} width={100} height={100} fill="#3b3354" stroke={C.ink} strokeWidth={7} />
        <Phone x={0} y={-36} s={0.8} screen />
      </g>
      {/* barreras */}
      {t > w1 - 0.05 && (
        <g transform={`translate(390 1300) scale(${k1}) translate(-390 -1300)`}>
          <rect x={330} y={880} width={120} height={420} rx={6} fill="#7a5236" stroke={C.ink} strokeWidth={8} />
          <circle cx={430} cy={1100} r={9} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
          <OText x={390} y={830} size={56} fill="#fff">1</OText>
        </g>
      )}
      {t > w5 - 0.05 && (
        <g transform={`translate(600 1300) scale(${k2}) translate(-600 -1300)`}>
          <rect x={520} y={1000} width={20} height={300} fill="#9aa0ad" stroke={C.ink} strokeWidth={6} />
          <rect x={660} y={1000} width={20} height={300} fill="#9aa0ad" stroke={C.ink} strokeWidth={6} />
          <path d="M 530 1060 Q 600 1110 670 1060 M 530 1160 Q 600 1210 670 1160" stroke="#cfd3dc" strokeWidth={10} fill="none" strokeDasharray="18 8" />
          <g transform="translate(600 1130)">
            <path d="M -20 -10 V -34 Q 0 -54 20 -34 V -10" stroke={C.ink} strokeWidth={9} fill="none" />
            <rect x={-30} y={-12} width={60} height={46} rx={8} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
          </g>
          <OText x={600} y={950} size={56} fill="#fff">2</OText>
        </g>
      )}
      {t > w8 - 0.05 && (
        <g transform={`translate(800 1300) scale(${k3}) translate(-800 -1300)`}>
          {[0, 1, 2].map((i) => <rect key={i} x={740 + i * 40} y={1300 - (i + 1) * 70} width={40} height={(i + 1) * 70} fill="#5a4a6e" stroke={C.ink} strokeWidth={6} />)}
          <OText x={800} y={1040} size={56} fill="#fff">3</OText>
        </g>
      )}
      <Nico uid="h14" x={150} y={1250} s={0.6} flip={relief} pose={relief ? { la: [-20, -10], ra: [130, 160] } : {}} e={relief ? { eyes: 'happy', mouth: 'bigsmile', blush: true } : { eyes: 'open', mouth: 'flat', look: [1, -0.2] }} />
    </Stage>
  );
};

/* l15 No necesitas más fuerza de voluntad. Necesitas un mejor diseño. */
const Card: React.FC<{ y: number; k: number; icon: React.ReactNode; txt: string; dim?: number; col: string }> = ({ y, k, icon, txt, dim = 0, col }) => (
  <g transform={`translate(540 ${y}) scale(${k})`} opacity={1 - dim * 0.45}>
    <rect x={-400} y={-130} width={800} height={260} rx={36} fill="#262b3d" stroke={C.ink} strokeWidth={10} />
    <rect x={-400} y={-130} width={800} height={260} rx={36} fill="none" stroke={col} strokeWidth={5} opacity={0.7} />
    <g transform="translate(-300 0) scale(1.1)">{icon}</g>
    <text x={90} y={4} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#fff" stroke={C.ink} strokeWidth={10} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{txt}</text>
  </g>
);
const H15: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w5 = wt(p, 5), w6 = wt(p, 6), w8 = wt(p, 8), w9 = wt(p, 9);
  const a = usePop(-0.1), n = usePop(w6 - 0.05);
  const c1 = usePop(w2 - 0.05), c2 = usePop(w8 - 0.05);
  const strike = tw(t, w5, w5 + 0.35, 0, 1);
  const ck = usePop(w9);
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={
      t < w6 - 0.05
        ? <OText x={540} y={330} size={120} scale={a} fill="#fff">NO NECESITAS</OText>
        : <OText x={540} y={330} size={130} scale={n} rot={-3} fill={GREEN}>NECESITAS</OText>
    }>
      <rect width={1080} height={1920} fill={NIGHT} />
      {t > w2 - 0.05 && <Card y={720} k={c1} icon={<Muscle />} txt="MÁS VOLUNTAD" dim={strike} col={C.red} />}
      {strike > 0 && <path d={`M 160 720 L ${160 + 760 * strike} 720`} stroke={C.red} strokeWidth={22} strokeLinecap="round" />}
      {t > w8 - 0.05 && <Card y={1090} k={c2} icon={<Blueprint />} txt="MEJOR DISEÑO" col={GREEN} />}
      {t > w9 && <Check x={900} y={980} s={1.1 * ck} col={GREEN} />}
    </Stage>
  );
};

/* l16 Tu entorno decide por ti. Así que decide tú cómo es tu entorno. */
const H16: React.FC<SP> = (p) => {
  const { t } = useT();
  const w7 = wt(p, 7);
  const a = usePop(-0.1), d = usePop(w7 - 0.05, 9);
  const free = tw(t, w7 - 0.15, w7 + 0.35, 0, 1);
  const b = tw(t, w7, w7 + 1.4, 0, 1);
  const sw = Math.sin(t * 3) * 10 * (1 - free);
  const PUP: Pose = { la: [-60 + sw, -20 + sw], ra: [60 + sw, 20 - sw], headTilt: sw };
  const pose = lerpPose(PUP, STAND_POWER, free);
  const nx = 540, ny = 1250, ns = 0.8;
  const hp = handPos(pose);
  const L = toWorld(nx, ny, ns, 0, hp.l), R = toWorld(nx, ny, ns, 0, hp.r);
  const barY = 560 - free * 700;
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={
      t < w7 - 0.05
        ? <OText x={540} y={330} size={92} scale={a} fill="#fff">TU ENTORNO DECIDE</OText>
        : <OText x={540} y={330} size={160} scale={d} rot={-3} fill={GREEN}>DECIDE TÚ</OText>
    }>
      <g transform="translate(540 1000) scale(0.94) translate(-540 -1000)">
        <Room t={t} b={b} phone={1 - b} jar={1 - b} shoes={1 - b} book={b} fruit={b} gym={b} />
      </g>
      {free < 1 && (
        <g opacity={1 - free}>
          {[[L[0], L[1]], [R[0], R[1]], [nx, ny - ns * 470]].map(([x, y], i) => (
            <line key={i} x1={440 + i * 100} y1={barY} x2={x} y2={y} stroke="#e8e3f0" strokeWidth={4} />
          ))}
          <g transform={`translate(540 ${barY}) rotate(${sw * 0.6})`}>
            <rect x={-150} y={-16} width={300} height={32} rx={10} fill="#8a6244" stroke={C.ink} strokeWidth={7} />
            <rect x={-16} y={-70} width={32} height={120} rx={10} fill="#8a6244" stroke={C.ink} strokeWidth={7} />
          </g>
        </g>
      )}
      <Nico uid="h16" x={nx} y={ny} s={ns} pose={pose} e={free > 0.5 ? { eyes: 'determined', mouth: 'smirk', brows: 'angry' } : { eyes: 'tired', mouth: 'flat', brows: 'sad' }}
        front={free > 0.5 ? <Pencil x={hp.r[0]} y={hp.r[1] - 40} rot={20} s={0.9} /> : null} />
    </Stage>
  );
};

/* l17 ¿Qué vas a cambiar hoy en tu cuarto? Escríbelo en los comentarios. */
const H17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  const bub = usePop(wt(p, 8) - 0.05, 9);
  const wave = Math.sin(t * 7) * 14;
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={260} size={84} scale={a} fill="#fff">¿QUÉ VAS A CAMBIAR</OText>
        <OText x={540} y={390} size={100} scale={a} rot={-3} fill={GREEN}>HOY EN TU CUARTO?</OText>
        {t > tEnd + 0.6 && (
          <g transform={`translate(540 1460) scale(${logo})`}>
            <rect x={-330} y={-70} width={660} height={140} rx={70} fill={GREEN} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MODO ENFOQUE</text>
          </g>
        )}
      </g>
    }>
      <g transform="translate(540 1000) scale(0.94) translate(-540 -1000)">
        <Room t={t} b={1} phone={0} jar={0} shoes={0} book={1} fruit={1} gym={1} />
      </g>
      <Nico uid="h17" x={560} y={1250} s={0.8} pose={{ la: [-30, -20], ra: [140 + wave, 170 + wave] }} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      {t > wt(p, 8) - 0.05 && (
        <g transform={`translate(830 640) scale(${0.85 * bub})`}>
          <path d="M -190 -80 H 190 Q 215 -80 215 -55 V 45 Q 215 70 190 70 H -20 L -70 120 L -60 70 H -190 Q -215 70 -215 45 V -55 Q -215 -80 -190 -80 Z" fill="#fff" stroke={C.ink} strokeWidth={9} />
          <text x={0} y={-4} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={C.ink} style={{ dominantBaseline: 'middle' }}>¡COMENTA!</text>
        </g>
      )}
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [H1, H2, H3, H4, H5, H6, H7, H8, H9, H10, H11, H12, H13, H14, H15, H16, H17];

export const Ep5: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP5_DURATION;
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

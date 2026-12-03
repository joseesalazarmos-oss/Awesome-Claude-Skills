import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import timeline from './ep10_timeline.json';
import { C, FONT, Head, Nico, OText, Pose, handPos, tw, usePop, useT } from './lib';
import { Book, Dumbbell, READ_POSE, STAND_POWER, STAND_SAD, Stage, lerp } from './Ep1';
import { Check, Cross, walkPose } from './Ep3';
import { Bubble, Floor } from './Ep6';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
const LINES = timeline.lines as Line[];
export const EP10_DURATION = Math.ceil((timeline.duration + 1.6) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;
const ID = '#5FD3FF';
const VOTE = '#7CE38B';
const PROB = '#1f1d2b';
const RUN = '#16213a';
const IDBG = '#10262b';
const VBG = '#14271d';
const SHOE = '#ff5a5f';

const popLite = (t: number, at: number) => {
  const x = Math.max(0, t - at);
  return t < at ? 0 : Math.min(1.08, 1 - Math.exp(-x * 9) * Math.cos(x * 14));
};

/* ---------- elementos ---------- */
const Shoe: React.FC<{ x: number; y: number; s?: number; col?: string; flip?: boolean }> = ({ x, y, s = 1, col = SHOE, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M -72 0 Q -84 -46 -62 -66 L -22 -66 Q -4 -34 38 -28 Q 84 -22 88 0 Z" fill={col} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-78} y={-8} width={170} height={18} rx={9} fill="#fff" stroke={C.ink} strokeWidth={6} />
    <path d="M -30 -52 L -6 -40 M -20 -60 L 4 -48 M -40 -40 L -14 -30" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
  </g>
);
const Sparkle: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = C.yellow }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 -40 Q 6 -6 40 0 Q 6 6 0 40 Q -6 6 -40 0 Q -6 -6 0 -40 Z" fill={col} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
);
const Target: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-10} y={0} width={20} height={330} fill="#a0703f" stroke={C.ink} strokeWidth={7} />
    {[110, 76, 42].map((r, i) => <circle key={i} cy={0} r={r} fill={i % 2 ? '#fff' : C.red} stroke={C.ink} strokeWidth={8} />)}
    <circle r={14} fill={C.ink} />
  </g>
);
const Sofa: React.FC = () => (
  <path d="M 520 1140 Q 520 980 590 980 H 960 Q 1030 980 1030 1140 V 1290 H 520 Z" fill="#5a4a7a" stroke={C.ink} strokeWidth={9} />
);
const SofaFront: React.FC = () => (
  <g>
    <rect x={500} y={1150} width={550} height={70} rx={20} fill="#6c5a90" stroke={C.ink} strokeWidth={8} />
    <rect x={500} y={1215} width={550} height={85} rx={10} fill="#5a4a7a" stroke={C.ink} strokeWidth={8} />
  </g>
);
const Piggy: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-50, 40].map((d) => <rect key={d} x={d} y={50} width={30} height={50} rx={8} fill="#f4a3b8" stroke={C.ink} strokeWidth={7} />)}
    <path d="M -40 -70 L -20 -110 L 0 -72" fill="#f4a3b8" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <ellipse rx={110} ry={80} fill="#f4a3b8" stroke={C.ink} strokeWidth={8} />
    <ellipse cx={110} cy={0} rx={26} ry={32} fill="#f78fa7" stroke={C.ink} strokeWidth={7} />
    <circle cx={104} cy={-8} r={5} fill={C.ink} /><circle cx={116} cy={8} r={5} fill={C.ink} />
    <circle cx={60} cy={-26} r={9} fill={C.ink} />
    <rect x={-40} y={-84} width={60} height={12} rx={6} fill={C.ink} />
  </g>
);
/** urna de votos; n = número que se ve en el frente (opcional) */
const Ballot: React.FC<{ x: number; y: number; s?: number; label: string; col?: string; fs?: number }> = ({ x, y, s = 1, label, col = VOTE, fs = 54 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -170 0 L -140 -40 H 140 L 170 0 Z" fill="#cfd6e4" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-70} y={-28} width={140} height={14} rx={7} fill={C.ink} />
    <rect x={-170} y={0} width={340} height={260} rx={12} fill="#eef2f8" stroke={C.ink} strokeWidth={9} />
    <rect x={-150} y={70} width={300} height={100} rx={14} fill={col} stroke={C.ink} strokeWidth={7} />
    <text x={0} y={124} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{label}</text>
  </g>
);
const Paper: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-60} y={-42} width={120} height={84} rx={6} fill="#fff" stroke={C.ink} strokeWidth={6} />
    <Check x={0} y={0} s={1} col={VOTE} />
  </g>
);
/** papeleta que vuela desde (x0,y0) a la ranura (x1,y1) entre ta y ta+0.5 */
const FlyVote: React.FC<{ t: number; ta: number; from: [number, number]; to: [number, number] }> = ({ t, ta, from, to }) => {
  if (t < ta || t > ta + 0.55) return null;
  const k = tw(t, ta, ta + 0.5, 0, 1);
  const x = lerp(from[0], to[0], k), y = lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * 180;
  return <Paper x={x} y={y} s={lerp(1, 0.6, k)} rot={lerp(-10, 0, k)} />;
};
const PlusOne: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  if (t < at) return null;
  const q = Math.min(1, (t - at) / 1.2);
  return <OText x={x} y={y - q * 90} size={84} fill={VOTE} opacity={q < 0.7 ? 1 : 1 - (q - 0.7) / 0.3} scale={popLite(t, at)}>+1</OText>;
};
/** credencial de identidad con la cara de Nico */
const IdCard: React.FC<{ x: number; y: number; s?: number; uid: string; l1: string; l2?: string; fs?: number }> = ({ x, y, s = 1, uid, l1, l2, fs = 54 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-230} y={-150} width={460} height={300} rx={26} fill={C.paper} stroke={C.ink} strokeWidth={10} />
    <path d="M -230 -100 V -124 Q -230 -150 -204 -150 H 204 Q 230 -150 230 -124 V -100 Z" fill={ID} stroke={C.ink} strokeWidth={8} />
    <text x={0} y={-124} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={C.ink} style={{ dominantBaseline: 'middle' }}>IDENTIDAD</text>
    <rect x={-200} y={-80} width={150} height={190} rx={14} fill="#d7e6ee" stroke={C.ink} strokeWidth={7} />
    <g transform="translate(-125 20) scale(0.5)"><Head uid={uid} e={{ eyes: 'happy', mouth: 'smile' }} /></g>
    <text x={70} y={l2 ? -10 : 15} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{l1}</text>
    {l2 && <text x={70} y={60} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{l2}</text>}
  </g>
);
const Tree: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 1300) scale(0.75)`} opacity={0.45}>
    <rect x={-20} y={-240} width={40} height={240} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
    <circle cx={0} cy={-310} r={120} fill="#3fa36b" stroke={C.ink} strokeWidth={9} />
  </g>
);
const scroll = (i: number, t: number, sp: number, gap = 600) => ((i * gap - t * sp) % 1300 + 1300) % 1300 - 110;
const Speed: React.FC<{ t: number; y?: number }> = ({ t, y = 1000 }) => (
  <g opacity={0.35}>
    {[0, 1, 2, 3].map((i) => {
      const x = ((i * 330 - t * 900) % 1320 + 1320) % 1320 - 120;
      return <line key={i} x1={x} y1={y + i * 70 - 100} x2={x + 140} y2={y + i * 70 - 100} stroke="#fff" strokeWidth={8} strokeLinecap="round" />;
    })}
  </g>
);
const RUN_FAST = (t: number) => walkPose(t, 14, 38);

/* ================== ESCENAS ================== */

/* l01 Te pones una meta: correr un maratón. Compras las zapatillas. */
const V1: React.FC<SP> = (p) => {
  const { t } = useT();
  const w7 = wt(p, 7);
  const a = usePop(-0.05, 9), b = usePop(w7 - 0.05, 9), sh = usePop(w7 + 0.1, 9), tg = usePop(wt(p, 4) - 0.1, 10);
  const ph = t < w7 - 0.05 ? 0 : 1;
  return (
    <Stage bg={RUN} push={0.05} origin={[540, 950]} text={
      ph === 0 ? <OText x={540} y={330} size={120} scale={a} rot={-3} fill="#fff">META: MARATÓN</OText>
        : <OText x={540} y={330} size={96} scale={b} rot={-3} fill={SHOE}>ZAPATILLAS NUEVAS</OText>
    }>
      <Floor bg={RUN} />
      <g transform={`translate(780 640) scale(${tg})`}>
        <path d="M -200 -40 H 200 V 70 H -200 Z" fill={C.yellow} stroke={C.ink} strokeWidth={9} />
        <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={C.ink} style={{ dominantBaseline: 'middle' }}>42 KM</text>
        <rect x={-210} y={70} width={20} height={560} fill="#cfd6e4" stroke={C.ink} strokeWidth={7} />
        <rect x={190} y={70} width={20} height={560} fill="#cfd6e4" stroke={C.ink} strokeWidth={7} />
      </g>
      <Nico uid="v1" x={330} y={1250} s={0.7} pose={ph === 0 ? { la: [-20, -10], ra: [110, 150] } : STAND_POWER}
        e={{ eyes: ph === 0 ? 'determined' : 'happy', mouth: 'bigsmile', look: [1, -0.3], blush: ph === 1 }} />
      {ph === 1 && (
        <g transform={`translate(700 1250) scale(${sh})`}>
          <Shoe x={-70} y={0} s={1.1} />
          <Shoe x={110} y={0} s={1.1} />
          <Sparkle x={-120} y={-150} s={0.8} />
          <Sparkle x={200} y={-120} s={0.6} />
        </g>
      )}
    </Stage>
  );
};

/* l02 Y a las dos semanas... ya no sales a correr. */
const V2: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w5 = wt(p, 5);
  const a = usePop(w3 - 0.05, 9), b = usePop(w5 - 0.05, 9);
  const ph = t < w5 - 0.05 ? 0 : 1;
  const day = Math.floor(tw(t, 0.2, w5, 0, 14, (x) => x));
  return (
    <Stage bg={PROB} push={0.04} origin={[540, 1000]} text={
      ph === 0 ? (t > w3 - 0.05 ? <OText x={540} y={330} size={96} scale={a} rot={-3} fill="#fff">2 SEMANAS DESPUÉS</OText> : null)
        : <OText x={540} y={330} size={130} scale={b} rot={-3} fill={C.red}>YA NO SALES</OText>
    }>
      <Floor bg={PROB} />
      <g transform="translate(110 560)">
        <rect x={0} y={0} width={420} height={260} rx={16} fill={C.paper} stroke={C.ink} strokeWidth={8} />
        <rect x={0} y={0} width={420} height={54} rx={16} fill={C.red} stroke={C.ink} strokeWidth={8} />
        {Array.from({ length: 14 }).map((_, i) => {
          const cx = 40 + (i % 7) * 57, cy = 100 + Math.floor(i / 7) * 90;
          return (
            <g key={i}>
              <rect x={cx - 22} y={cy - 26} width={44} height={52} rx={6} fill="#fff" stroke={C.ink} strokeWidth={4} />
              {i < day && (i < 4 ? <Check x={cx} y={cy} s={0.7} /> : <Cross x={cx} y={cy} s={0.55} />)}
            </g>
          );
        })}
      </g>
      <Sofa />
      <Nico uid="v2" x={770} y={1170} s={0.6} pose={{ legs: false, la: [-30, 20], ra: [30, 150] }}
        e={{ eyes: 'tired', mouth: ph === 1 ? 'smirk' : 'flat', look: [0.3, 0.6], glow: 0.4, glowColor: '#9fd0ff' }} />
      <SofaFront />
      <g opacity={0.75}>
        <Shoe x={180} y={1290} s={0.9} col="#8a7a80" />
        <Shoe x={340} y={1290} s={0.9} col="#8a7a80" />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={170 + i * 45} cy={1220 - ((t * 20 + i * 17) % 60)} r={5} fill="#cfc6b8" opacity={0.6} />)}
        <path d="M 130 1250 Q 180 1210 230 1240 M 290 1240 Q 340 1215 390 1245" stroke="#cfc6b8" strokeWidth={3} fill="none" />
      </g>
    </Stage>
  );
};

/* l03 Con el libro pasa igual. Con el gimnasio. Con el ahorro. */
const V3: React.FC<SP> = (p) => {
  const { t } = useT();
  const ws = [wt(p, 2), wt(p, 7), wt(p, 10)];
  const ph = t < ws[1] - 0.05 ? 0 : t < ws[2] - 0.05 ? 1 : 2;
  const ks = [usePop(ws[0] - 0.1, 9), usePop(ws[1] - 0.05, 9), usePop(ws[2] - 0.05, 9)];
  const T = ['EL LIBRO', 'EL GIMNASIO', 'EL AHORRO'];
  const xs = [220, 540, 860];
  return (
    <Stage bg={PROB} push={0.03} origin={[540, 1000]} text={t > ws[0] - 0.1 ? <OText x={540} y={330} size={140} scale={ks[ph]} rot={-3} fill="#fff">{T[ph]}</OText> : null}>
      <Floor bg={PROB} />
      {[0, 1, 2].map((i) => {
        const k = popLite(t, ws[i] - 0.1);
        if (k <= 0) return null;
        const dead = t > ws[i] + 0.8;
        return (
          <g key={i} transform={`translate(${xs[i]} 800) scale(${k * 1.3})`}>
            <g opacity={dead ? 0.45 : 1} transform={dead ? 'rotate(-8)' : ''}>
              {i === 0 && <g transform="scale(1.2)"><Book /></g>}
              {i === 1 && <g transform="scale(1.1)"><Dumbbell /></g>}
              {i === 2 && <g transform="scale(0.8)"><Piggy x={0} y={0} /></g>}
            </g>
            <rect x={-110} y={110} width={220} height={26} rx={13} fill="#0f1220" stroke={C.ink} strokeWidth={6} />
            <rect x={-104} y={115} width={208 * tw(t, ws[i], ws[i] + 0.7, 0, 0.3) * (dead ? 1 : 1)} height={16} rx={8} fill={dead ? C.red : VOTE} />
            {dead && <Cross x={80} y={-80} s={1.2 * popLite(t, ws[i] + 0.8)} />}
          </g>
        );
      })}
      <Nico uid="v3" x={540} y={1260} s={0.55} pose={{ la: [-60, -150], ra: [60, 150] }} e={{ eyes: 'sad', mouth: 'wobble', brows: 'sad', look: [0, -0.6] }} />
    </Stage>
  );
};

/* medidor horizontal de fuerza de voluntad */
const Meter: React.FC<{ lv: number; blink?: boolean }> = ({ lv, blink }) => (
  <g transform="translate(540 760)">
    <text x={0} y={-110} textAnchor="middle" fontFamily={FONT} fontSize={56} fill="#fff" stroke={C.ink} strokeWidth={9} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>FUERZA DE VOLUNTAD</text>
    <rect x={-380} y={-50} width={760} height={100} rx={30} fill="#0f1220" stroke={C.ink} strokeWidth={10} />
    <rect x={-364} y={-34} width={728 * lv} height={68} rx={20} fill={C.red} opacity={blink ? 0.4 : 1} />
  </g>
);

/* l04 Y piensas: me falta fuerza de voluntad. */
const V4: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w4 = wt(p, 4);
  const a = usePop(w2 - 0.05, 9), b = usePop(w4 - 0.05, 9), m = usePop(0.05, 10);
  return (
    <Stage bg={PROB} push={0.04} origin={[540, 1000]} text={
      <g>
        {t > w2 - 0.05 && <OText x={540} y={280} size={120} scale={a} fill="#fff">¿ME FALTA</OText>}
        {t > w4 - 0.05 && <OText x={540} y={410} size={88} scale={b} rot={-3} fill={C.red}>FUERZA DE VOLUNTAD?</OText>}
      </g>
    }>
      <Floor bg={PROB} />
      <g transform={`translate(540 760) scale(${m}) translate(-540 -760)`}><Meter lv={tw(t, 0.2, 1.8, 0.4, 0.08)} blink={t > 1.8 && Math.sin(t * 12) < 0} /></g>
      <Nico uid="v4" x={540} y={1260} s={0.62} pose={STAND_SAD} e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', sweat: true, look: [0, -0.7] }} />
    </Stage>
  );
};

/* l05 Pero el problema no es tu fuerza de voluntad. */
const V5: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3);
  const a = usePop(-0.05, 9), b = usePop(w3 - 0.05, 9);
  return (
    <Stage bg={IDBG} push={0.04} origin={[540, 1000]} text={
      t < w3 - 0.05 ? <OText x={540} y={330} size={150} scale={a} rot={-3} fill="#fff">PERO...</OText>
        : <OText x={540} y={330} size={96} scale={b} rot={-3} fill={ID}>NO ES TU VOLUNTAD</OText>
    }>
      <Floor bg={IDBG} />
      <Meter lv={0.08} />
      {t > w3 - 0.05 && <Cross x={540} y={770} s={3.3 * popLite(t, w3 - 0.05)} />}
      <Nico uid="v5" x={540} y={1260} s={0.62} pose={t > w3 ? { la: [-40, 20], ra: [40, -20] } : STAND_SAD}
        e={{ eyes: t > w3 ? 'wide' : 'sad', mouth: t > w3 ? 'o' : 'frown', brows: t > w3 ? 'up' : 'sad', look: [0, -0.7] }} />
    </Stage>
  );
};

/* l06 Es que persigues una meta... sin cambiar quién eres. */
const V6: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w5 = wt(p, 5), w7 = wt(p, 7);
  const ph = t < w5 - 0.05 ? 0 : 1;
  const a = usePop(w2 - 0.05, 9), b = usePop(w5 - 0.05, 9), c = usePop(w7 - 0.05, 9), q = usePop(w7 - 0.05, 9);
  const tx = ph === 0 ? 840 + Math.sin(t * 2) * 30 : 900;
  return (
    <Stage bg={RUN} push={0.04} origin={[540, 1000]} text={
      ph === 0 ? (t > w2 - 0.05 ? <OText x={540} y={330} size={92} scale={a} rot={-3} fill="#fff">PERSIGUES UNA META</OText> : null)
        : <g>
          <OText x={540} y={280} size={120} scale={b} fill="#fff">SIN CAMBIAR</OText>
          {t > w7 - 0.05 && <OText x={540} y={410} size={130} scale={c} rot={-3} fill={C.yellow}>QUIÉN ERES</OText>}
        </g>
    }>
      <Floor bg={RUN} />
      {ph === 0 && <Speed t={t} y={1000} />}
      <Target x={tx} y={760} s={0.9} />
      <Nico uid="v6" x={330} y={1250 - (ph === 0 ? Math.abs(Math.sin(t * 7)) * 14 : 0)} s={0.66}
        pose={ph === 0 ? RUN_FAST(t) : { la: [-30, 10], ra: [30, -10], headTilt: -6 }}
        e={{ eyes: ph === 0 ? 'determined' : 'tired', mouth: ph === 0 ? 'grit' : 'open', sweat: true, brows: ph === 0 ? 'angry' : 'sad', look: [1, -0.2] }} />
      {ph === 1 && t > w7 - 0.05 && <OText x={520} y={880} size={150} scale={q} rot={10} fill={ID}>?</OText>}
    </Stage>
  );
};

/* l07 Escucha esto. */
const V7: React.FC<SP> = () => {
  const k = usePop(0, 9);
  return (
    <Stage bg="#0c0d16" push={0.06} origin={[540, 1000]} text={<OText x={540} y={330} size={140} scale={k} rot={-3} fill={C.yellow}>ESCUCHA ESTO</OText>}>
      <rect width={1080} height={1920} fill="#0c0d16" />
      <path d="M 440 0 L 640 0 L 900 1320 L 180 1320 Z" fill="#fff" opacity={0.07} />
      <ellipse cx={540} cy={1310} rx={330} ry={44} fill="#fff" opacity={0.1} />
      <Nico uid="v7" x={540} y={1260} s={0.9} pose={{ la: [-14, -6], ra: [24, 4] }} e={{ eyes: 'determined', mouth: 'flat', look: [0, 0.1] }} />
    </Stage>
  );
};

/* l08 La meta dice: quiero correr un maratón. La identidad dice: soy corredor. */
const V8: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w7 = wt(p, 7), w10 = wt(p, 10);
  const ph = t < w7 - 0.05 ? 0 : t < w10 - 0.05 ? 1 : 2;
  const a = usePop(w1 - 0.05, 9), b = usePop(w7 - 0.05, 9), c = usePop(w10 - 0.05, 9);
  const mk = popLite(t, wt(p, 3) - 0.1), ik = popLite(t, w7 - 0.05);
  const shrink = tw(t, w7 - 0.05, w7 + 0.4, 1, 0.75);
  return (
    <Stage bg={IDBG} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? (t > w1 - 0.05 ? <OText x={540} y={330} size={140} scale={a} rot={-3} fill="#fff">LA META</OText> : null)
        : ph === 1 ? <OText x={540} y={330} size={120} scale={b} rot={-3} fill={ID}>LA IDENTIDAD</OText>
          : <OText x={540} y={330} size={110} scale={c} rot={-3} fill={C.yellow}>“SOY CORREDOR”</OText>
    }>
      <Floor bg={IDBG} />
      {mk > 0 && (
        <g transform={`translate(${ph === 0 ? 540 : 250} ${ph === 0 ? 760 : 640}) scale(${mk * shrink}) rotate(-4)`} opacity={ph === 0 ? 1 : 0.7}>
          <rect x={-200} y={-110} width={400} height={220} rx={10} fill="#fff7c2" stroke={C.ink} strokeWidth={8} />
          <text x={0} y={-36} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={C.ink} style={{ dominantBaseline: 'middle' }}>QUIERO</text>
          <text x={0} y={36} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={C.ink} style={{ dominantBaseline: 'middle' }}>CORRER 42 KM</text>
        </g>
      )}
      {ik > 0 && (
        <g transform={`translate(650 860) scale(${ik * 1.05})`}>
          <IdCard x={0} y={0} uid="v8c" l1={ph === 2 ? 'SOY' : '...'} l2={ph === 2 ? 'CORREDOR' : undefined} fs={ph === 2 ? 44 : 60} />
          {ph === 2 && <Sparkle x={220} y={-160} s={popLite(t, w10)} />}
        </g>
      )}
      <Nico uid="v8" x={ph === 0 ? 540 : 200} y={1280} s={0.55} pose={ph === 2 ? STAND_POWER : { la: [-20, -10], ra: [120, 160] }}
        e={{ eyes: ph === 2 ? 'happy' : 'open', mouth: ph === 2 ? 'bigsmile' : 'smile', look: [ph === 0 ? 0 : 1, -0.5] }} />
    </Stage>
  );
};

/* l09 Y un corredor no se pregunta si tiene ganas. Simplemente sale a correr. */
const V9: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w3 = wt(p, 3), w8 = wt(p, 8), w9 = wt(p, 9);
  const ph = t < w3 - 0.05 ? 0 : t < w9 - 0.05 ? 1 : 2;
  const a = usePop(w1 - 0.05, 9), b = usePop(w3 - 0.05, 9), c = usePop(w9 - 0.05, 9), bub = usePop(w3 + 0.1, 9);
  return (
    <Stage bg={RUN} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? (t > w1 - 0.05 ? <OText x={540} y={330} size={130} scale={a} rot={-3} fill="#fff">UN CORREDOR</OText> : null)
        : ph === 1 ? <OText x={540} y={330} size={120} scale={b} rot={-3} fill="#fff">NO SE PREGUNTA</OText>
          : <OText x={540} y={330} size={120} scale={c} rot={-3} fill={VOTE}>SALE A CORRER</OText>
    }>
      <Floor bg={RUN} />
      {ph < 2 ? (
        <g>
          <Nico uid="v9a" x={380} y={1250} s={0.68} pose={{ la: [-20, -10], ra: [20, 10] }} e={{ eyes: 'determined', mouth: 'smile', look: [1, -0.4] }} />
          <Shoe x={340} y={1398} s={0.55} /><Shoe x={430} y={1398} s={0.55} />
          {ph === 1 && (
            <g>
              <Bubble x={760} y={700} k={bub} txt="¿TENGO GANAS?" fs={52} w={210} />
              {t > w8 - 0.05 && <Cross x={760} y={690} s={4 * popLite(t, w8 - 0.05)} />}
            </g>
          )}
        </g>
      ) : (
        <g>
          {[0, 1].map((i) => <Tree key={i} x={scroll(i, t - w9, 420)} />)}
          <Speed t={t} y={1050} />
          <Nico uid="v9b" x={540} y={1250 - Math.abs(Math.sin(t * 7)) * 14} s={0.7} pose={RUN_FAST(t)} e={{ eyes: 'happy', mouth: 'bigsmile', look: [1, 0] }} />
        </g>
      )}
    </Stage>
  );
};

/* l10 Porque cada cosa que haces es un voto por la persona que quieres ser. */
const V10: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w7 = wt(p, 7), w10 = wt(p, 10);
  const ph = t < w7 - 0.1 ? 0 : t < w10 - 0.05 ? 1 : 2;
  const a = usePop(w1 - 0.05, 9), b = usePop(w7 - 0.1, 9), c = usePop(w10 - 0.05, 9), bx = usePop(0.1, 10);
  const pose: Pose = t < w7 - 0.1 ? { la: [-20, -10], ra: [120, 150] } : { la: [-20, -10], ra: [100, 100] };
  const hp = handPos(pose);
  const HX = 300, HY = 1250, HS = 0.66;
  return (
    <Stage bg={VBG} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? (t > w1 - 0.05 ? <OText x={540} y={330} size={88} scale={a} rot={-3} fill="#fff">CADA COSA QUE HACES</OText> : null)
        : ph === 1 ? <OText x={540} y={330} size={140} scale={b} rot={-3} fill={VOTE}>ES UN VOTO</OText>
          : <g>
            <OText x={540} y={280} size={104} scale={c} fill="#fff">POR LA PERSONA</OText>
            <OText x={540} y={410} size={104} scale={c} rot={-3} fill={VOTE}>QUE QUIERES SER</OText>
          </g>
    }>
      <Floor bg={VBG} />
      <g transform={`translate(760 1040) scale(${bx})`}><Ballot x={0} y={0} label="TU FUTURO" fs={50} /></g>
      <Nico uid="v10" x={HX} y={HY} s={HS} pose={pose} e={{ eyes: 'determined', mouth: 'smile', look: [1, 0] }}
        front={t < w7 - 0.1 ? <Paper x={hp.r[0]} y={hp.r[1] - 20} s={1.4} rot={-10} /> : null} />
      <FlyVote t={t} ta={w7 - 0.1} from={[HX + hp.r[0] * HS, HY + (hp.r[1] - 20) * HS]} to={[760, 1020]} />
      <PlusOne t={t} at={w7 + 0.4} x={760} y={900} />
      {ph === 2 && <g transform={`translate(940 880) scale(${popLite(t, w10)})`}><circle r={70} fill={VOTE} stroke={C.ink} strokeWidth={8} /><Check x={0} y={0} s={1.2} col="#fff" /></g>}
    </Stage>
  );
};

/* l11 Lees una página: un voto por un lector. Sales a caminar: un voto por alguien sano. */
const V11: React.FC<SP> = (p) => {
  const { t } = useT();
  const w0 = wt(p, 0), w3 = wt(p, 3), w8 = wt(p, 8), w11 = wt(p, 11);
  const ph = t < w3 - 0.05 ? 0 : t < w8 - 0.05 ? 1 : t < w11 - 0.05 ? 2 : 3;
  const ks = [usePop(w0 - 0.1, 9), usePop(w3 - 0.05, 9), usePop(w8 - 0.05, 9), usePop(w11 - 0.05, 9)];
  const T: [string, number, string][] = [['LEES UNA PÁGINA', 104, '#fff'], ['+1 VOTO: LECTOR', 104, VOTE], ['SALES A CAMINAR', 104, '#fff'], ['+1 VOTO: SANO', 112, VOTE]];
  const walking = ph >= 2;
  const bx = popLite(t, walking ? w8 - 0.05 : 0.05);
  return (
    <Stage bg={VBG} push={0.03} origin={[540, 1000]} text={<OText x={540} y={330} size={T[ph][1]} scale={ks[ph]} rot={-3} fill={T[ph][2]}>{T[ph][0]}</OText>}>
      <Floor bg={VBG} />
      {walking && [0, 1].map((i) => <Tree key={i} x={scroll(i, t - w8, 160, 700)} />)}
      <g transform={`translate(800 1040) scale(${bx * 0.85})`}><Ballot x={0} y={0} label={walking ? 'SANO' : 'LECTOR'} /></g>
      {!walking ? (
        <Nico uid="v11a" x={330} y={1250} s={0.68} pose={READ_POSE} e={{ eyes: 'open', mouth: 'smile', look: [0, 0.6] }}
          front={<g transform="translate(0 -150) scale(1.1)"><Book /></g>} />
      ) : (
        <Nico uid="v11b" x={330} y={1250 - Math.abs(Math.sin(t * 6)) * 10} s={0.68} pose={walkPose(t, 6, 22)} e={{ eyes: 'happy', mouth: 'smile', look: [1, 0] }} />
      )}
      <FlyVote t={t} ta={w3 - 0.3} from={[400, 1000]} to={[800, 1020]} />
      <PlusOne t={t} at={w3 + 0.2} x={800} y={900} />
      <FlyVote t={t} ta={w11 - 0.3} from={[400, 1000]} to={[800, 1020]} />
      <PlusOne t={t} at={w11 + 0.2} x={800} y={900} />
    </Stage>
  );
};

/* l12 No necesitas ganar todos los votos. Solo la mayoría. */
const V12: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w6 = wt(p, 6), w8 = wt(p, 8);
  const ph = t < w6 - 0.05 ? 0 : 1;
  const a = usePop(w1 - 0.05, 9), b = usePop(wt(p, 3) - 0.05, 9), c = usePop(w6 - 0.05, 9);
  const marks = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1];
  const bar = tw(t, w8 - 0.2, w8 + 0.6, 0, 0.7);
  return (
    <Stage bg={VBG} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? <g>
        {t > w1 - 0.05 && <OText x={540} y={280} size={110} scale={a} fill="#fff">NO NECESITAS</OText>}
        {t > wt(p, 3) - 0.05 && <OText x={540} y={410} size={104} scale={b} rot={-3} fill={C.red}>TODOS LOS VOTOS</OText>}
      </g>
        : <OText x={540} y={330} size={110} scale={c} rot={-3} fill={VOTE}>SOLO LA MAYORÍA</OText>
    }>
      <Floor bg={VBG} />
      {marks.map((m, i) => {
        const k = popLite(t, 0.2 + i * 0.28);
        const x = 200 + (i % 5) * 170, y = 640 + Math.floor(i / 5) * 180;
        return k > 0 && (
          <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
            <rect x={-65} y={-65} width={130} height={130} rx={18} fill={m ? VOTE : '#4a3a3f'} stroke={C.ink} strokeWidth={8} />
            {m ? <Check x={0} y={0} s={1.3} col="#fff" /> : <Cross x={0} y={0} s={1.1} col={C.red} />}
          </g>
        );
      })}
      {ph === 1 && (
        <g transform="translate(540 1030)">
          <rect x={-380} y={-36} width={760} height={72} rx={36} fill="#0f1220" stroke={C.ink} strokeWidth={9} />
          <rect x={-366} y={-22} width={732 * bar} height={44} rx={22} fill={VOTE} />
          <line x1={0} y1={-60} x2={0} y2={60} stroke="#fff" strokeWidth={6} strokeDasharray="10 10" />
          {bar > 0.5 && <OText x={180} y={-90} size={56} fill={VOTE} scale={popLite(t, w8 + 0.3)}>¡GANAS!</OText>}
        </g>
      )}
      <Nico uid="v12" x={540} y={1290} s={0.42} pose={ph === 1 ? STAND_POWER : { la: [-20, -10], ra: [20, 10] }}
        e={{ eyes: ph === 1 ? 'happy' : 'open', mouth: ph === 1 ? 'bigsmile' : 'smile', look: [0, -0.6] }} />
    </Stage>
  );
};

/* l13 Así que haz esto: termina esta frase. Soy una persona que... */
const V13: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w7 = wt(p, 7);
  const a = usePop(-0.05, 9), b = usePop(w4 - 0.05, 9), cd = usePop(w4 + 0.2, 9);
  const L1 = 'SOY UNA PERSONA', L2 = 'QUE...';
  const n = Math.floor(tw(t, w7 - 0.05, wt(p, 9) + 0.15, 0, L1.length + L2.length, (x) => x));
  const cur = Math.sin(t * 10) > 0 ? '|' : ' ';
  const s1 = L1.slice(0, n), s2 = n > L1.length ? L2.slice(0, n - L1.length) : '';
  return (
    <Stage bg={IDBG} push={0.03} origin={[540, 1000]} text={
      t < w4 - 0.05 ? <OText x={540} y={330} size={150} scale={a} rot={-3} fill={C.yellow}>HAZ ESTO</OText>
        : <OText x={540} y={330} size={88} scale={b} rot={-3} fill="#fff">TERMINA ESTA FRASE</OText>
    }>
      <Floor bg={IDBG} />
      {t > w4 + 0.2 && (
        <g transform={`translate(540 800) scale(${cd})`}>
          <rect x={-400} y={-170} width={800} height={340} rx={28} fill={C.paper} stroke={C.ink} strokeWidth={10} />
          <path d="M -400 -110 V -142 Q -400 -170 -372 -170 H 372 Q 400 -170 400 -142 V -110 Z" fill={ID} stroke={C.ink} strokeWidth={8} />
          <text x={0} y={-140} textAnchor="middle" fontFamily={FONT} fontSize={38} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MI IDENTIDAD</text>
          <text x={-340} y={-20} fontFamily={FONT} fontSize={74} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{s1}{n <= L1.length ? cur : ''}</text>
          <text x={-340} y={90} fontFamily={FONT} fontSize={74} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{s2}{n > L1.length ? cur : ''}</text>
        </g>
      )}
      <Nico uid="v13" x={540} y={1280} s={0.5} pose={{ la: [-20, -10], ra: [150, 175] }} e={{ eyes: 'determined', mouth: 'smile', look: [0, -0.7] }} />
    </Stage>
  );
};

/* l14 Y luego pregúntate: ¿qué haría esa persona hoy? */
const V14: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w3 = wt(p, 3);
  const a = usePop(w2 - 0.05, 9), b = usePop(w3 - 0.05, 9), c = usePop(wt(p, 5) - 0.05, 9), th = usePop(w3 - 0.05, 10);
  return (
    <Stage bg={IDBG} push={0.03} origin={[540, 1000]} text={
      t < w3 - 0.05 ? (t > w2 - 0.05 ? <OText x={540} y={330} size={140} scale={a} rot={-3} fill="#fff">PREGÚNTATE</OText> : null)
        : <g>
          <OText x={540} y={280} size={120} scale={b} fill="#fff">¿QUÉ HARÍA</OText>
          {t > wt(p, 5) - 0.05 && <OText x={540} y={410} size={100} scale={c} rot={-3} fill={ID}>ESA PERSONA HOY?</OText>}
        </g>
    }>
      <Floor bg={IDBG} />
      {t > w3 - 0.05 && (
        <g transform={`translate(700 760) scale(${th}) translate(-700 -760)`}>
          <circle cx={430} cy={1010} r={22} fill="#fff" stroke={C.ink} strokeWidth={6} />
          <circle cx={480} cy={950} r={34} fill="#fff" stroke={C.ink} strokeWidth={7} />
          <ellipse cx={720} cy={760} rx={280} ry={200} fill="#fff" stroke={C.ink} strokeWidth={9} />
          <Nico uid="v14b" x={720} y={850} s={0.36} pose={STAND_POWER} silhouette="sil" />
          <Sparkle x={560} y={680} s={0.6} />
          <Sparkle x={890} y={820} s={0.5} col={ID} />
        </g>
      )}
      <Nico uid="v14" x={290} y={1250} s={0.68} pose={{ la: [-20, -10], ra: [30, 165] }} e={{ eyes: 'open', mouth: 'flat', look: [1, -0.6], brows: 'up' }} />
    </Stage>
  );
};

/* página de calendario */
const Cal: React.FC<{ x: number; y: number; s?: number; top: string; big: string; col?: string; fs?: number }> = ({ x, y, s = 1, top, big, col = C.red, fs = 110 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-150} width={340} height={300} rx={20} fill={C.paper} stroke={C.ink} strokeWidth={9} />
    <path d="M -170 -80 V -130 Q -170 -150 -150 -150 H 150 Q 170 -150 170 -130 V -80 Z" fill={col} stroke={C.ink} strokeWidth={8} />
    <text x={0} y={-114} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#fff" stroke={C.ink} strokeWidth={6} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{top}</text>
    <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{big}</text>
  </g>
);

/* l15 No el próximo mes. Hoy. Aunque sean cinco minutos. */
const V15: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w5 = wt(p, 5), w7 = wt(p, 7);
  const ph = t < w4 - 0.05 ? 0 : t < w5 - 0.05 ? 1 : 2;
  const a = usePop(-0.05, 9), b = usePop(w4 - 0.05, 9), c = usePop(w5 - 0.05, 9), d = usePop(w7 - 0.05, 9);
  const jj = Math.sin(t * 7) > 0;
  const secs = Math.max(0, 300 - Math.floor((t - w7) * 20));
  return (
    <Stage bg={VBG} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? <OText x={540} y={330} size={96} scale={a} rot={-3} fill="#fff">NO EL PRÓXIMO MES</OText>
        : ph === 1 ? <OText x={540} y={330} size={190} scale={b} rot={-3} fill={C.yellow}>HOY</OText>
          : <g>
            <OText x={540} y={280} size={120} scale={c} fill="#fff">AUNQUE SEAN</OText>
            {t > w7 - 0.05 && <OText x={540} y={410} size={130} scale={d} rot={-3} fill={VOTE}>5 MINUTOS</OText>}
          </g>
    }>
      <Floor bg={VBG} />
      {ph === 0 && (
        <g>
          <Cal x={540} y={780} s={popLite(t, 0.05)} top="PRÓXIMO MES" big="+30" col="#8a90a2" />
          {t > wt(p, 3) - 0.05 && <Cross x={540} y={780} s={4.5 * popLite(t, wt(p, 3) - 0.05)} />}
        </g>
      )}
      {ph === 1 && <Cal x={540} y={780} s={1.25 * popLite(t, w4 - 0.05)} top="HOY" big="✓" col={C.yellow} fs={150} />}
      {ph === 2 && (
        <g>
          <g transform={`translate(800 760) scale(${popLite(t, w5)})`}>
            <circle r={150} fill={C.paper} stroke={C.ink} strokeWidth={10} />
            <rect x={-26} y={-196} width={52} height={40} rx={8} fill="#3a3f52" stroke={C.ink} strokeWidth={7} />
            <text x={0} y={8} textAnchor="middle" fontFamily={FONT} fontSize={84} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`}</text>
          </g>
          <Nico uid="v15" x={330} y={1250 - (jj ? 16 : 0)} s={0.66} pose={jj ? { la: [-150, -175], ra: [150, 175], ll: [-25, 0], rl: [25, 0] } : { la: [-40, -20], ra: [40, 20] }}
            e={{ eyes: 'determined', mouth: 'smile', sweat: true }} />
        </g>
      )}
      {ph < 2 && <Nico uid="v15a" x={540} y={1290} s={0.42} pose={ph === 1 ? STAND_POWER : { la: [-20, -10], ra: [20, 10] }} e={{ eyes: ph === 1 ? 'happy' : 'open', mouth: ph === 1 ? 'bigsmile' : 'flat', look: [0, -0.6] }} />}
    </Stage>
  );
};

/* l16 Haz eso. Y mañana, vuelve a votar. */
const V16: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w4 = wt(p, 4);
  const ph = t < w2 - 0.05 ? 0 : t < w4 - 0.05 ? 1 : 2;
  const a = usePop(-0.05, 9), b = usePop(w2 - 0.05, 9), c = usePop(w4 - 0.05, 9);
  const night = ph === 1 ? Math.sin(tw(t, w2 - 0.05, w4 - 0.05, 0, 1, (x) => x) * Math.PI) : 0;
  const HX = 300, HY = 1250, HS = 0.66;
  const pose: Pose = { la: [-20, -10], ra: [100, 100] };
  const hp = handPos(pose);
  return (
    <Stage bg={VBG} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? <OText x={540} y={330} size={150} scale={a} rot={-3} fill="#fff">HAZ ESO</OText>
        : ph === 1 ? <OText x={540} y={330} size={130} scale={b} rot={-3} fill={ID}>Y MAÑANA...</OText>
          : <OText x={540} y={330} size={120} scale={c} rot={-3} fill={VOTE}>VUELVE A VOTAR</OText>
    }>
      <Floor bg={VBG} />
      <rect width={1080} height={1300} fill="#0a0d1e" opacity={0.75 * night} />
      <g transform="translate(860 560)">
        <circle r={70} fill={C.yellow} stroke={C.ink} strokeWidth={8} opacity={1 - night} />
        <circle r={60} fill={C.paper} stroke={C.ink} strokeWidth={8} opacity={night} />
      </g>
      <Ballot x={720} y={1040} s={0.85} label={ph === 2 ? 'DÍA 2' : 'DÍA 1'} />
      <Nico uid="v16" x={HX} y={HY} s={HS} pose={pose} e={{ eyes: night > 0.5 ? 'closed' : 'determined', mouth: 'smile', look: [1, 0] }} />
      <FlyVote t={t} ta={0.15} from={[HX + hp.r[0] * HS, HY + hp.r[1] * HS]} to={[720, 1020]} />
      <PlusOne t={t} at={0.65} x={720} y={900} />
      <FlyVote t={t} ta={w4 + 0.1} from={[HX + hp.r[0] * HS, HY + hp.r[1] * HS]} to={[720, 1020]} />
      <PlusOne t={t} at={w4 + 0.6} x={720} y={900} />
    </Stage>
  );
};

/* l17 No persigas a esa persona. Conviértete en ella. */
const V17: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w5 = wt(p, 5);
  const ph = t < w5 - 0.05 ? 0 : 1;
  const a = usePop(w1 - 0.05, 9), b = usePop(w5 - 0.05, 9);
  const m = tw(t, w5 - 0.05, w5 + 0.7, 0, 1);
  const glow = ph === 1 ? popLite(t, w5 + 0.6) : 0;
  return (
    <Stage bg={IDBG} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? (t > w1 - 0.05 ? <OText x={540} y={330} size={120} scale={a} rot={-3} fill="#fff">NO LA PERSIGAS</OText> : null)
        : <OText x={540} y={330} size={84} scale={b} rot={-3} fill={ID}>CONVIÉRTETE EN ELLA</OText>
    }>
      <Floor bg={IDBG} />
      {ph === 0 && <Speed t={t} y={1050} />}
      {glow > 0 && (
        <g>
          <circle cx={540} cy={1000} r={340 * glow} fill={ID} opacity={0.16} />
          <circle cx={540} cy={1000} r={260 * glow} fill="none" stroke={ID} strokeWidth={8} opacity={0.6} />
          <Sparkle x={330} y={760} s={0.8 * glow} />
          <Sparkle x={760} y={820} s={0.6 * glow} col={ID} />
          <Sparkle x={720} y={620} s={0.5 * glow} />
        </g>
      )}
      {ph === 0 ? (
        <g>
          <Nico uid="v17s" x={800} y={1250 - Math.abs(Math.sin(t * 7 + 1)) * 14} s={0.62} pose={RUN_FAST(t + 0.2)} silhouette="sil" />
          <Nico uid="v17" x={290} y={1250 - Math.abs(Math.sin(t * 7)) * 14} s={0.62} pose={RUN_FAST(t)} e={{ eyes: 'determined', mouth: 'grit', sweat: true, look: [1, 0] }} />
        </g>
      ) : (
        <g>
          <Nico uid="v17b" x={lerp(290, 540, m)} y={1250} s={lerp(0.62, 0.72, m)} pose={m < 1 ? { la: [-30, 10], ra: [30, -10] } : STAND_POWER}
            e={{ eyes: m < 1 ? 'wide' : 'happy', mouth: m < 1 ? 'o' : 'bigsmile', blush: m >= 1 }} />
          {m < 1 && <Nico uid="v17t" x={lerp(800, 540, m)} y={1250} s={lerp(0.62, 0.72, m)} pose={STAND_POWER} silhouette="sil" opacity={1 - m} />}
        </g>
      )}
    </Stage>
  );
};

/* l18 Termina la frase en los comentarios: soy una persona que... */
const V18: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  const bub = usePop(wt(p, 5) - 0.05, 9);
  const cd = usePop(0.1, 10);
  const wave = Math.sin(t * 7) * 14;
  const cur = Math.sin(t * 10) > 0 ? '|' : ' ';
  return (
    <Stage bg={IDBG} push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={260} size={100} scale={a} fill="#fff">TERMINA LA FRASE</OText>
        <OText x={540} y={390} size={88} scale={a} rot={-3} fill={VOTE}>EN LOS COMENTARIOS</OText>
        {t > tEnd + 0.6 && (
          <g transform={`translate(540 1460) scale(${logo})`}>
            <rect x={-330} y={-70} width={660} height={140} rx={70} fill={ID} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MODO ENFOQUE</text>
          </g>
        )}
      </g>
    }>
      <Floor bg={IDBG} />
      <g transform={`translate(540 700) scale(${cd * 0.8})`}>
        <rect x={-400} y={-130} width={800} height={260} rx={28} fill={C.paper} stroke={C.ink} strokeWidth={10} />
        <text x={-340} y={-30} fontFamily={FONT} fontSize={74} fill={C.ink} style={{ dominantBaseline: 'middle' }}>SOY UNA PERSONA</text>
        <text x={-340} y={70} fontFamily={FONT} fontSize={74} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{`QUE...${cur}`}</text>
      </g>
      <circle cx={540} cy={1060} r={300} fill={ID} opacity={0.07} />
      <Nico uid="v18" x={420} y={1250} s={0.62} pose={{ la: [-30, -20], ra: [140 + wave, 170 + wave] }} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      <Bubble x={800} y={1000} k={t > wt(p, 5) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [V1, V2, V3, V4, V5, V6, V7, V8, V9, V10, V11, V12, V13, V14, V15, V16, V17, V18];

export const Ep10: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP10_DURATION;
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

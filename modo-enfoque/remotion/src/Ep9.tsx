import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import timeline from './ep9_timeline.json';
import { C, FONT, Nico, OText, Pose, handPos, tw, usePop, useT } from './lib';
import { Book, Dumbbell, STAND_POWER, STAND_SAD, Stage, lerp } from './Ep1';
import { Battery, Check, Cloud, Cross, walkPose } from './Ep3';
import { AlarmClock, Bubble, Floor } from './Ep6';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
const LINES = timeline.lines as Line[];
export const EP9_DURATION = Math.ceil((timeline.duration + 1.6) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;
const REST = '#8EA8FF';
const NIGHT = '#141a2e';
const MORN = '#2b2a36';
const CALM = '#1d2540';
const BLUE = '#9fd0ff';
const PJ = '#6f86d6';

const popLite = (t: number, at: number) => {
  const x = Math.max(0, t - at);
  return t < at ? 0 : Math.min(1.08, 1 - Math.exp(-x * 9) * Math.cos(x * 14));
};

/* ---------- elementos ---------- */
const Window: React.FC<{ x?: number; y?: number; day?: number }> = ({ x = 720, y = 540, day = 0 }) => (
  <g>
    <rect x={x} y={y} width={260} height={260} rx={10} fill={day > 0 ? '#c9d6e8' : '#0e1530'} stroke={C.ink} strokeWidth={9} />
    {day <= 0 && <circle cx={x + 190} cy={y + 70} r={30} fill={C.paper} />}
    {day <= 0 && [[40, 60], [90, 170], [150, 120]].map(([a, b], i) => <circle key={i} cx={x + a} cy={y + b} r={4} fill="#fff" opacity={0.7} />)}
    <path d={`M ${x + 130} ${y} V ${y + 260} M ${x} ${y + 130} H ${x + 260}`} stroke={C.ink} strokeWidth={9} />
  </g>
);
const Desk: React.FC<{ y?: number }> = ({ y = 1060 }) => (
  <g>
    <rect x={80} y={y} width={920} height={40} rx={8} fill="#8a6244" stroke={C.ink} strokeWidth={8} />
    <rect x={110} y={y + 40} width={30} height={1300 - y - 40} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
    <rect x={940} y={y + 40} width={30} height={1300 - y - 40} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
  </g>
);
/** portátil visto por detrás (la pantalla ilumina a Nico) */
const LaptopBack: React.FC<{ x: number; y: number; glow?: number }> = ({ x, y, glow = 1 }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={-90} rx={260} ry={150} fill={BLUE} opacity={0.12 * glow} />
    <rect x={-150} y={-140} width={300} height={140} rx={14} fill="#3a3f52" stroke={C.ink} strokeWidth={8} />
    <circle cx={0} cy={-70} r={18} fill="#5a6075" stroke={C.ink} strokeWidth={4} />
    <rect x={-170} y={-6} width={340} height={14} rx={6} fill="#2a2f40" stroke={C.ink} strokeWidth={6} />
  </g>
);
/** portátil de perfil, open: 1 abierto, 0 cerrado */
const LaptopSide: React.FC<{ x: number; y: number; open: number; s?: number }> = ({ x, y, open, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-16} width={400} height={20} rx={6} fill="#3a3f52" stroke={C.ink} strokeWidth={7} />
    <g transform={`rotate(${-100 * open} -195 -12)`}>
      <rect x={-200} y={-30} width={400} height={18} rx={6} fill={open > 0.05 ? BLUE : '#3a3f52'} stroke={C.ink} strokeWidth={7} opacity={1} />
    </g>
    {open > 0.05 && <ellipse cx={-120} cy={-200} rx={160} ry={200} fill={BLUE} opacity={0.12 * open} />}
  </g>
);
const Cup: React.FC<{ x: number; y: number; k?: number; t: number }> = ({ x, y, k = 1, t }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[0, 1].map((i) => <path key={i} d={`M ${-12 + i * 22} -70 q -12 -20 0 -40 q 12 -20 0 -40`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.3 + 0.2 * Math.sin(t * 4 + i)} strokeLinecap="round" />)}
      <path d="M -36 -60 H 36 L 30 0 H -30 Z" fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 34 -46 q 26 0 22 20 q -4 16 -24 14" stroke={C.ink} strokeWidth={7} fill="none" />
      <rect x={-30} y={-40} width={60} height={16} fill="#8a5a3a" />
    </g>
  );
const Zzz: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const q = (t * 0.5 + i / 3) % 1;
      return <OText key={i} x={x + q * 90 + Math.sin(q * 6) * 10} y={y - q * 170} size={(40 + i * 8) * s} opacity={Math.sin(q * Math.PI)} fill={REST}>z</OText>;
    })}
  </g>
);
const Bed: React.FC<{ uid: string; t: number; e?: any }> = ({ uid, t, e }) => (
  <g>
    <rect x={30} y={1000} width={44} height={300} rx={12} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
    <rect x={50} y={1200} width={560} height={40} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
    <rect x={60} y={1236} width={22} height={64} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
    <rect x={578} y={1236} width={22} height={64} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
    <rect x={56} y={1160} width={560} height={50} rx={20} fill="#e8e3f0" stroke={C.ink} strokeWidth={7} />
    <ellipse cx={140} cy={1150} rx={70} ry={28} fill="#fff" stroke={C.ink} strokeWidth={7} />
    <Nico uid={uid} x={330 + Math.sin(t * 1.6) * 2} y={1130} s={0.5} rot={-90} pose={{ legs: false, body: PJ }} e={e ?? { eyes: 'closed', mouth: 'smile' }} />
    <path d="M 230 1070 H 580 Q 625 1070 625 1110 V 1205 H 230 Q 210 1130 230 1070 Z" fill={PJ} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 300 1100 H 600" stroke={C.ink} strokeWidth={5} opacity={0.3} />
  </g>
);
const Flag: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <line x1={0} y1={0} x2={0} y2={-300} stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={-300} stroke="#a0703f" strokeWidth={8} strokeLinecap="round" />
    <path d={`M 4 -296 Q 70 ${-316 + Math.sin(t * 5) * 14} 140 -296 Q 150 ${-250 + Math.sin(t * 5 + 1) * 10} 140 -200 Q 70 ${-220 + Math.sin(t * 5 + 2) * 14} 4 -200 Z`} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
const Gear: React.FC<{ x: number; y: number; r: number; a: number; col?: string }> = ({ x, y, r, a, col = '#9aa0ad' }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={-r * 0.16} y={-r - r * 0.22} width={r * 0.32} height={r * 0.4} rx={4} fill={col} stroke={C.ink} strokeWidth={6} transform={`rotate(${i * 36})`} />)}
    <circle r={r} fill={col} stroke={C.ink} strokeWidth={8} />
    <circle r={r * 0.35} fill="#3a3f52" stroke={C.ink} strokeWidth={7} />
  </g>
);
const Brain: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 20 Q -190 -60 -120 -110 Q -100 -170 -20 -150 Q 30 -190 90 -150 Q 170 -150 160 -70 Q 210 0 150 60 Q 130 120 50 110 Q 0 150 -60 110 Q -150 120 -150 20 Z" fill="#f4a3b8" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 0 -145 Q -20 -60 10 0 Q 30 60 0 110 M -110 -60 Q -60 -40 -70 10 M 70 -100 Q 110 -60 80 -10 M 100 40 Q 70 50 60 90 M -100 50 Q -60 40 -40 80" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
  </g>
);
const Bolt: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 10 -60 L -30 6 H 0 L -12 60 L 32 -10 H 2 Z" fill={C.yellow} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
);
const Arm: React.FC<{ x: number; y: number; s?: number; bump?: number }> = ({ x, y, s = 1, bump = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 70 L -150 -10 L -20 -10 Q 20 -10 40 -60 L 60 -140 L 120 -140 L 100 -40 Q 80 70 -20 70 Z" fill={C.skin} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <ellipse cx={-60} cy={-10 - 30 * bump} rx={60 + 25 * bump} ry={30 + 40 * bump} fill={C.skin} stroke={C.ink} strokeWidth={9} />
    <circle cx={90} cy={-160} r={40} fill={C.skin} stroke={C.ink} strokeWidth={9} />
    <path d="M -150 -10 V 70" stroke={C.ink} strokeWidth={9} />
  </g>
);
const Sun: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <g>
    <rect width={1080} height={1920} fill="#2d2240" />
    <rect width={1080} height={1920} fill="#ff9a62" opacity={0.5 * k} />
    <g opacity={0.22 * k}>
      {Array.from({ length: 14 }).map((_, i) => {
        const r = i * 0.4488 + t * 0.12, cy = lerp(1400, 1080, k);
        return <path key={i} d={`M 540 ${cy} L ${540 + 1600 * Math.cos(r)} ${cy + 1600 * Math.sin(r)} L ${540 + 1600 * Math.cos(r + 0.18)} ${cy + 1600 * Math.sin(r + 0.18)} Z`} fill={C.yellow} />;
      })}
    </g>
    <circle cx={540} cy={lerp(1400, 1080, k)} r={170} fill={C.yellow} stroke={C.ink} strokeWidth={10} />
    <path d="M -40 1300 Q 300 1170 540 1200 Q 800 1220 1120 1300 V 1960 H -40 Z" fill="#3c2a4a" stroke={C.ink} strokeWidth={10} />
  </g>
);
const DeskNico: React.FC<{ uid: string; e: any; pose?: Pose; y?: number; tilt?: number }> = ({ uid, e, pose, y = 1060, tilt = 0 }) => (
  <Nico uid={uid} x={540} y={y} s={0.62} pose={{ legs: false, la: [20, 70], ra: [-20, -70], headTilt: tilt, ...pose }} e={{ glow: 0.5, glowColor: BLUE, ...e }} />
);

/* ================== ESCENAS ================== */

/* l01 Son las dos de la mañana. Y sigues trabajando. */
const R1: React.FC<SP> = (p) => {
  const { t } = useT();
  const w6 = wt(p, 6);
  const a = usePop(wt(p, 2) - 0.05), b = usePop(w6 - 0.05, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 950]} text={
      t < w6 - 0.05 ? (t > wt(p, 2) - 0.05 ? <OText x={540} y={330} size={150} scale={a} rot={-3} fill={REST}>2:00 AM</OText> : null)
        : <OText x={540} y={330} size={92} scale={b} rot={-3} fill="#fff">Y SIGUES TRABAJANDO</OText>
    }>
      <Floor bg={NIGHT} />
      <Window x={760} y={520} />
      <DeskNico uid="r1" e={{ eyes: 'tired', mouth: 'flat', look: [0, 0.5] }} />
      <Desk />
      <LaptopBack x={540} y={1060} />
      <g transform="translate(230 1060)">
        <rect x={-80} y={-70} width={160} height={70} rx={12} fill="#1a1d28" stroke={C.ink} strokeWidth={7} />
        <text x={0} y={-34} textAnchor="middle" fontFamily={FONT} fontSize={48} fill={C.red} opacity={Math.sin(t * 3) > -0.8 ? 1 : 0.4} style={{ dominantBaseline: 'middle' }}>2:00</text>
      </g>
      <Cup x={830} y={1060} t={t} />
    </Stage>
  );
};

/* l02 Café. Pantalla. Otro pendiente. Dormir es para débiles, te dices. */
const R2: React.FC<SP> = (p) => {
  const { t } = useT();
  const w0 = wt(p, 0), w1 = wt(p, 1), w2 = wt(p, 2), w4 = wt(p, 4);
  const T: [number, string, number, string][] = [[w0, 'CAFÉ', 150, '#d9a36a'], [w1, 'PANTALLA', 140, BLUE], [w2, 'OTRO PENDIENTE', 116, C.yellow], [w4, '“DORMIR ES PARA DÉBILES”', 72, C.red]];
  const ks = [usePop(w0 - 0.05, 9), usePop(w1 - 0.05, 9), usePop(w2 - 0.05, 9), usePop(w4 - 0.05, 9)];
  const ph = T.reduce((acc, x, i) => (t > x[0] - 0.05 ? i : acc), 0);
  const cups = [0, 1, 2].map((i) => popLite(t, w0 + i * 0.25));
  const notes = [0, 1, 2, 3].map((i) => popLite(t, w2 + i * 0.2));
  const flex = t > w4;
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 950]} text={<OText x={540} y={330} size={T[ph][2]} scale={ks[ph]} rot={-3} fill={T[ph][3]}>{T[ph][1]}</OText>}>
      <Floor bg={NIGHT} />
      <Window x={760} y={520} />
      {notes.map((k, i) => k > 0 && (
        <g key={i} transform={`translate(${130 + (i % 2) * 150} ${600 + Math.floor(i / 2) * 150}) rotate(${(i % 3 - 1) * 8}) scale(${k})`}>
          <rect x={-60} y={-55} width={120} height={110} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
          <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={C.red} style={{ dominantBaseline: 'middle' }}>!</text>
        </g>
      ))}
      <DeskNico uid="r2" pose={flex ? { la: [-100, -170], ra: [-20, -70] } : undefined}
        e={{ eyes: 'tired', mouth: flex ? 'smirk' : 'flat', sweat: t > w2, look: [0, flex ? 0 : 0.5], glow: t > w1 ? 0.9 : 0.5 }} />
      <Desk />
      <LaptopBack x={540} y={1060} glow={t > w1 ? 2 : 1} />
      {cups.map((k, i) => <Cup key={i} x={720 + i * 90} y={1060} k={k} t={t + i} />)}
    </Stage>
  );
};

/* l03 Y al día siguiente... no rindes nada. */
const R3: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4);
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(w4 - 0.05, 9);
  const lv = tw(t, w4, w4 + 0.8, 0.3, 0.05);
  return (
    <Stage bg={MORN} push={0.04} origin={[540, 950]} text={
      t < w4 - 0.05 ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={108} scale={a} rot={-3} fill="#fff">AL DÍA SIGUIENTE</OText> : null)
        : <OText x={540} y={330} size={120} scale={b} rot={-3} fill={C.red}>NO RINDES NADA</OText>
    }>
      <Floor bg={MORN} />
      <Window x={760} y={520} day={1} />
      <g transform="translate(330 640)">
        <rect x={-220} y={-50} width={440} height={100} rx={50} fill="#1a1d28" stroke={C.ink} strokeWidth={9} />
        <rect x={-200} y={-30} width={400 * lv} height={60} rx={30} fill={C.red} />
        <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{`ENERGÍA ${Math.round(lv * 100)}%`}</text>
      </g>
      <DeskNico uid="r3" y={1035} tilt={14 + Math.sin(t * 1.5) * 4} pose={{ la: [-10, 0], ra: [10, 0] }} e={{ eyes: 'tired', mouth: 'wobble', brows: 'sad', glow: 0 }} />
      <Desk />
      <LaptopBack x={540} y={1060} glow={0.3} />
      {[0, 1, 2, 3, 4].map((i) => <Cup key={i} x={160 + i * 70} y={1060} t={t + i} k={0.8} />)}
    </Stage>
  );
};

/* l04 Lees la misma página tres veces. Olvidas lo importante. Te enojas por todo. */
const R4: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w6 = wt(p, 6), w9 = wt(p, 9);
  const ph = t < w6 - 0.1 ? 0 : t < w9 - 0.1 ? 1 : 2;
  const k0 = usePop(wt(p, 1) - 0.05, 9), k1 = usePop(w6 - 0.1, 9), k2 = usePop(w9 - 0.1, 9);
  const T: [string, number, number, string][] = [['LA MISMA PÁGINA', k0, 116, '#fff'], ['OLVIDAS LO IMPORTANTE', k1, 86, C.yellow], ['TE ENOJAS POR TODO', k2, 96, C.red]];
  const reads = t < w4 ? 1 : Math.min(3, 1 + Math.floor((t - w4) / 0.3) + 1);
  const fly = tw(t, wt(p, 8), wt(p, 8) + 1.2, 0, 1);
  const shake = ph === 2 ? Math.sin(t * 50) * 5 : 0;
  return (
    <Stage bg={MORN} push={0.03} origin={[540, 1000]} text={ph === 0 && t < wt(p, 1) - 0.05 ? null : <OText x={540} y={330} size={T[ph][2]} scale={T[ph][1]} rot={-3} fill={T[ph][3]}>{T[ph][0]}</OText>}>
      <Floor bg={MORN} />
      {ph === 0 && (
        <g>
          <Nico uid="r4a" x={540} y={1250} s={0.72} pose={{ la: [-22, 128], ra: [22, -128] }} e={{ eyes: 'tired', mouth: 'flat', look: [0, 0.7] }}
            front={<g transform="translate(0 -110) scale(1.3)"><Book /></g>} />
          {t > w4 - 0.05 && <OText x={820} y={760} size={130} rot={8} scale={popLite(t, w4 - 0.05)} fill={C.yellow}>{`x${reads}`}</OText>}
        </g>
      )}
      {ph === 1 && (
        <g>
          <Nico uid="r4b" x={540} y={1250} s={0.72} pose={STAND_SAD} e={{ eyes: 'open', mouth: 'o', brows: 'up', look: [0.6, -0.8] }} />
          <g transform={`translate(${lerp(560, 900, fly)} ${lerp(760, 520, fly)}) rotate(${fly * 40})`} opacity={1 - fly * 0.8}>
            <rect x={-130} y={-60} width={260} height={120} fill={C.yellow} stroke={C.ink} strokeWidth={7} />
            <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={C.ink} style={{ dominantBaseline: 'middle' }}>IMPORTANTE</text>
          </g>
          <OText x={420} y={760} size={90} scale={popLite(t, wt(p, 8) + 0.4)} fill="#fff">?</OText>
        </g>
      )}
      {ph === 2 && (
        <g transform={`translate(${shake} 0)`}>
          {[0, 1, 2].map((i) => {
            const q = (t * 1.5 + i / 3) % 1;
            return <circle key={i} cx={540 + (i - 1) * 90 + Math.sin(q * 8) * 10} cy={860 - q * 200} r={30 + q * 30} fill="#fff" opacity={0.5 * (1 - q)} />;
          })}
          <Nico uid="r4c" x={540} y={1250} s={0.72} pose={{ la: [-40, 20], ra: [40, -20] }} e={{ eyes: 'determined', mouth: 'grit', brows: 'angry', blush: true }} />
        </g>
      )}
    </Stage>
  );
};

/* l05 Y aun así, sientes culpa de parar. */
const R5: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4);
  const a = usePop(w4 - 0.05, 9), cl = usePop(wt(p, 3) - 0.1, 10);
  return (
    <Stage bg={MORN} push={0.04} origin={[540, 1000]} text={t > w4 - 0.05 ? <OText x={540} y={330} size={120} scale={a} rot={-3} fill={REST}>CULPA DE PARAR</OText> : null}>
      <Floor bg={MORN} />
      <path d="M 220 1140 Q 220 980 290 980 H 790 Q 860 980 860 1140 V 1290 H 220 Z" fill="#5a4a7a" stroke={C.ink} strokeWidth={9} />
      <Nico uid="r5" x={540} y={1170} s={0.6} pose={{ legs: false, la: [-30, 20], ra: [30, -20] }} e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', look: [0, -0.5] }} />
      <rect x={200} y={1150} width={680} height={70} rx={20} fill="#6c5a90" stroke={C.ink} strokeWidth={8} />
      <rect x={200} y={1215} width={680} height={85} rx={10} fill="#5a4a7a" stroke={C.ink} strokeWidth={8} />
      {t > wt(p, 3) - 0.1 && (
        <g transform={`translate(540 700) scale(${cl}) translate(-540 -700)`}>
          <Cloud x={540} y={700} t={t} rain />
          <text x={545} y={680} textAnchor="middle" fontFamily={FONT} fontSize={56} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>CULPA</text>
        </g>
      )}
    </Stage>
  );
};

/* l06 Como si descansar fuera rendirse. */
const R6: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w4 = wt(p, 4);
  const a = usePop(w2 - 0.05, 9), b = usePop(w4 - 0.05, 9), fl = usePop(w4 - 0.05, 9);
  const pose: Pose = { la: [-20, -10], ra: [150, 180] };
  const hp = handPos(pose);
  return (
    <Stage bg={MORN} push={0.04} origin={[540, 1000]} text={
      <g>
        {t > w2 - 0.05 && <OText x={540} y={270} size={100} scale={a} fill="#fff">¿DESCANSAR</OText>}
        {t > w4 - 0.05 && <OText x={540} y={400} size={124} scale={b} rot={-3} fill={C.red}>= RENDIRSE?</OText>}
      </g>
    }>
      <Floor bg={MORN} />
      <Nico uid="r6" x={540} y={1250} s={0.72} pose={t > w4 - 0.05 ? pose : STAND_SAD} e={{ eyes: 'sad', mouth: 'wobble', brows: 'sad', tear: t > w4 ? 0.5 : 0 }}
        front={t > w4 - 0.05 ? <g transform={`translate(${hp.r[0]} ${hp.r[1] + 60}) scale(${fl})`}><Flag x={0} y={0} t={t} /></g> : null} />
    </Stage>
  );
};

/* l07 Escucha esto. */
const R7: React.FC<SP> = () => {
  const k = usePop(0, 9);
  return (
    <Stage bg="#0c0d16" push={0.06} origin={[540, 1000]} text={<OText x={540} y={330} size={140} scale={k} rot={-3} fill={C.yellow}>ESCUCHA ESTO</OText>}>
      <rect width={1080} height={1920} fill="#0c0d16" />
      <path d="M 440 0 L 640 0 L 900 1320 L 180 1320 Z" fill="#fff" opacity={0.07} />
      <ellipse cx={540} cy={1310} rx={330} ry={44} fill="#fff" opacity={0.1} />
      <Nico uid="r7" x={540} y={1260} s={0.9} pose={{ la: [-14, -6], ra: [24, 4] }} e={{ eyes: 'determined', mouth: 'flat', look: [0, 0.1] }} />
    </Stage>
  );
};

/* l08 El agotamiento no es una medalla. Es una alarma. */
const R8: React.FC<SP> = (p) => {
  const { t } = useT();
  const w6 = wt(p, 6);
  const a = usePop(wt(p, 2) - 0.05, 9), b = usePop(w6 - 0.05, 9), m = usePop(0.1, 10), al = usePop(w6 - 0.05, 9);
  const alarm = t > w6 - 0.05;
  const flash = alarm && Math.sin(t * 14) > 0;
  return (
    <Stage bg={CALM} push={0.04} origin={[540, 1000]} text={
      !alarm ? (t > wt(p, 2) - 0.05 ? <OText x={540} y={330} size={104} scale={a} rot={-3} fill={C.yellow}>NO ES UNA MEDALLA</OText> : null)
        : <OText x={540} y={330} size={124} scale={b} rot={-3} fill={C.red}>ES UNA ALARMA</OText>
    }>
      <Floor bg={CALM} />
      {flash && <rect width={1080} height={1920} fill={C.red} opacity={0.12} />}
      {!alarm ? (
        <g transform={`translate(540 780) scale(${m}) rotate(${Math.sin(t * 2) * 4})`}>
          <path d="M -90 -260 L -20 -120 M 90 -260 L 20 -120" stroke={C.ink} strokeWidth={40} strokeLinecap="round" />
          <path d="M -90 -260 L -20 -120 M 90 -260 L 20 -120" stroke={REST} strokeWidth={26} strokeLinecap="round" />
          <circle r={160} fill={C.yellow} stroke={C.ink} strokeWidth={10} />
          <circle r={125} fill="none" stroke={C.ink} strokeWidth={5} opacity={0.5} />
          <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={42} fill={C.ink} style={{ dominantBaseline: 'middle' }}>AGOTAMIENTO</text>
          {t > wt(p, 2) && <Cross x={0} y={0} s={1.8 * popLite(t, wt(p, 2))} />}
        </g>
      ) : (
        <g transform={`translate(540 820) scale(${al})`}>
          {Array.from({ length: 6 }).map((_, i) => {
            const r = t * 5 + (i * Math.PI) / 3;
            return <path key={i} d={`M 0 -40 L ${Math.cos(r) * 520} ${-40 + Math.sin(r) * 520} L ${Math.cos(r + 0.25) * 520} ${-40 + Math.sin(r + 0.25) * 520} Z`} fill={C.red} opacity={0.18} />;
          })}
          <path d="M -130 60 V -40 Q -130 -170 0 -170 Q 130 -170 130 -40 V 60 Z" fill={flash ? '#ff7a70' : C.red} stroke={C.ink} strokeWidth={10} />
          <path d="M -70 -60 Q -70 -120 -10 -130" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.6} />
          <rect x={-180} y={60} width={360} height={70} rx={14} fill="#3a3f52" stroke={C.ink} strokeWidth={10} />
        </g>
      )}
      <Nico uid="r8" x={540} y={1280} s={0.55} pose={alarm ? { la: [-40, 20], ra: [40, -20] } : STAND_SAD} e={{ eyes: alarm ? 'wide' : 'tired', mouth: alarm ? 'o' : 'flat', sweat: true, brows: 'sad' }} />
    </Stage>
  );
};

/* l09 Tu cuerpo no es una máquina. Es una batería. Y nadie llega lejos en rojo. */
const R9: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w6 = wt(p, 6), w9 = wt(p, 9);
  const ph = t < w6 - 0.1 ? 0 : t < w9 - 0.1 ? 1 : 2;
  const k0 = usePop(wt(p, 1) - 0.05, 9), k1 = usePop(w6 - 0.1, 9), k2 = usePop(w9 - 0.1, 9);
  const T: [string, number, number, string][] = [['NO ES UNA MÁQUINA', k0, 104, '#fff'], ['ES UNA BATERÍA', k1, 120, REST], ['NADIE LLEGA EN ROJO', k2, 92, C.red]];
  const lv = ph === 1 ? tw(t, w6, w9, 0.8, 0.3) : tw(t, w9, w9 + 1.5, 0.3, 0.06);
  const blink = ph === 2 && Math.sin(t * 12) < 0 ? 0.35 : 1;
  return (
    <Stage bg={CALM} push={0.03} origin={[540, 1000]} text={t < wt(p, 1) - 0.05 ? null : <OText x={540} y={330} size={T[ph][2]} scale={T[ph][1]} rot={-3} fill={T[ph][3]}>{T[ph][0]}</OText>}>
      <Floor bg={CALM} />
      {ph === 0 && (
        <g>
          <Gear x={500} y={820} r={150} a={t * 60} />
          <Gear x={730} y={640} r={90} a={-t * 100 + 18} col="#7d8091" />
          {t > w2 && <Cross x={560} y={760} s={2.6 * popLite(t, w2)} />}
        </g>
      )}
      {ph > 0 && <g opacity={blink}><Battery x={620} y={800} level={lv} s={1.5} /></g>}
      <Nico uid="r9" x={ph === 0 ? 180 : 230} y={1260} s={ph === 2 ? 0.55 : 0.6} rot={ph === 2 ? 8 : 0}
        pose={ph === 2 ? { la: [-10, 0], ra: [10, 0], headTilt: 18 } : { la: [-20, -10], ra: [100, 130] }}
        e={{ eyes: ph === 2 ? 'tired' : 'open', mouth: ph === 2 ? 'wobble' : 'flat', sweat: ph === 2, brows: ph === 2 ? 'sad' : 'neutral', look: [1, -0.4] }} />
    </Stage>
  );
};

/* l10 Los mejores atletas no entrenan todo el día. Entrenan... y luego recuperan. */
const R10: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w8 = wt(p, 8), w9 = wt(p, 9);
  const ph = t < w8 - 0.1 ? 0 : t < w9 - 0.1 ? 1 : 2;
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(w3 - 0.05, 9), c = usePop(w8 - 0.1, 9), d = usePop(w9 - 0.1, 9);
  const lift = Math.abs(Math.sin(t * 3.2));
  const pose: Pose = { la: [-100, -180 + 40 * lift], ra: [100, 180 - 40 * lift] };
  const hp = handPos(pose);
  const lifting = ph < 2;
  return (
    <Stage bg={CALM} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? (t < w3 - 0.05 ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={92} scale={a} rot={-3} fill="#fff">LOS MEJORES ATLETAS</OText> : null)
        : <OText x={540} y={330} size={120} scale={b} rot={-3} fill="#fff">NO TODO EL DÍA</OText>)
        : ph === 1 ? <OText x={540} y={330} size={130} scale={c} rot={-3} fill={C.yellow}>ENTRENAN...</OText>
          : <OText x={540} y={330} size={130} scale={d} rot={-3} fill={C.turq}>Y RECUPERAN</OText>
    }>
      <Floor bg={CALM} />
      {ph === 0 && t > w3 - 0.05 && (
        <g transform="translate(860 640)">
          <circle r={110} fill={C.paper} stroke={C.ink} strokeWidth={9} />
          <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={C.ink} style={{ dominantBaseline: 'middle' }}>24H</text>
          <Cross x={80} y={-80} s={0.9 * popLite(t, w3 + 0.2)} />
        </g>
      )}
      {lifting ? (
        <Nico uid="r10a" x={480} y={1250 + lift * 8} s={0.7} pose={pose} e={{ eyes: 'determined', mouth: 'grit', sweat: true, brows: 'angry' }}
          front={
            <g>
              <g transform={`translate(${hp.l[0]} ${hp.l[1]}) rotate(90) scale(0.7)`}><Dumbbell /></g>
              <g transform={`translate(${hp.r[0]} ${hp.r[1]}) rotate(90) scale(0.7)`}><Dumbbell /></g>
            </g>
          } />
      ) : (
        <g>
          <rect x={220} y={1250} width={640} height={50} rx={18} fill={C.turq} stroke={C.ink} strokeWidth={8} />
          <Nico uid="r10b" x={620} y={1195} s={0.55} rot={-90} pose={{ la: [-10, 0], ra: [10, 0] }} e={{ eyes: 'closed', mouth: 'smile' }} />
          <Zzz x={380} y={1050} t={t} />
          <g transform="translate(780 820)"><Battery x={0} y={0} level={tw(t, w9, w9 + 1.6, 0.2, 1)} s={0.9} /><Bolt x={0} y={0} s={1.1} /></g>
        </g>
      )}
    </Stage>
  );
};

/* l11 Porque el músculo no crece en el gimnasio. Crece mientras descansas. */
const R11: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w8 = wt(p, 8);
  const ph = t < w8 - 0.1 ? 0 : 1;
  const a = usePop(w3 - 0.05, 9), b = usePop(w8 - 0.1, 9), ar = usePop(w8 + 0.1, 9);
  const grow = tw(t, w8 + 0.3, wt(p, 10) + 0.6, 0.2, 1.2);
  return (
    <Stage bg={ph ? NIGHT : CALM} push={0.03} origin={[540, 1000]} text={
      ph === 0 ? (t > w3 - 0.05 ? <OText x={540} y={330} size={104} scale={a} rot={-3} fill="#fff">NO EN EL GIMNASIO</OText> : null)
        : <OText x={540} y={330} size={100} scale={b} rot={-3} fill={C.turq}>CRECE AL DESCANSAR</OText>
    }>
      <Floor bg={ph ? NIGHT : CALM} />
      {ph === 0 ? (
        <g>
          <g transform="translate(540 820) scale(2.2)"><Dumbbell /></g>
          {t > wt(p, 4) && <Cross x={540} y={820} s={2.4 * popLite(t, wt(p, 4))} />}
          <Nico uid="r11a" x={200} y={1250} s={0.6} pose={STAND_SAD} e={{ eyes: 'tired', mouth: 'flat', sweat: true, look: [1, -0.4] }} />
        </g>
      ) : (
        <g>
          <Window x={760} y={520} />
          <Bed uid="r11b" t={t} />
          <Zzz x={240} y={960} t={t} />
          {t > w8 + 0.1 && (
            <g transform={`translate(800 1040) scale(${ar * 0.8})`}>
              <Arm x={0} y={0} bump={grow} />
              {[0, 1, 2].map((i) => <OText key={i} x={-60 + Math.cos(i * 2.1 + t * 2) * 140} y={-120 + Math.sin(i * 2.1 + t * 2) * 80} size={50} fill={C.turq}>+</OText>)}
            </g>
          )}
        </g>
      )}
    </Stage>
  );
};

/* l12 Con tu mente pasa exactamente lo mismo. */
const R12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05, 9), br = usePop(0.1, 10);
  const lv = tw(t, 0.4, wt(p, 6) + 0.6, 0.1, 1);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1000]} text={t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={108} scale={a} rot={-3} fill={REST}>TU MENTE TAMBIÉN</OText> : null}>
      <Floor bg={NIGHT} />
      <circle cx={540} cy={760} r={280} fill={REST} opacity={0.08 + 0.05 * lv} />
      <g transform={`translate(540 760) scale(${br})`}>
        <Brain x={0} y={0} s={1.2} />
        <Bolt x={0} y={-10} s={1.3 * lv} />
      </g>
      <g transform="translate(540 1110)">
        <rect x={-230} y={-40} width={460} height={80} rx={40} fill="#1a1d28" stroke={C.ink} strokeWidth={9} />
        <rect x={-214} y={-24} width={428 * lv} height={48} rx={24} fill={lv > 0.6 ? C.turq : lv > 0.3 ? C.yellow : C.red} />
        <rect x={232} y={-18} width={20} height={36} rx={6} fill="#1a1d28" stroke={C.ink} strokeWidth={6} />
      </g>
      <OText x={540} y={1210} size={50} fill="#fff">{`${Math.round(lv * 100)}%`}</OText>
    </Stage>
  );
};

/* l13 Así que haz esto: pon una hora para apagar la pantalla. */
const R13: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w8 = wt(p, 8);
  const a = usePop(-0.05), b = usePop(w4 - 0.05, 9), ck = usePop(w4 + 0.2, 9);
  const open = tw(t, w8, w8 + 0.6, 1, 0);
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={
      t < w4 - 0.05 ? <OText x={540} y={330} size={140} scale={a} rot={-3} fill="#fff">HAZ ESTO</OText>
        : <OText x={540} y={330} size={120} scale={b} rot={-3} fill={REST}>HORA DE APAGAR</OText>
    }>
      <Floor bg={NIGHT} />
      <Window x={760} y={520} />
      {t > w4 + 0.2 && <AlarmClock x={250} y={700} s={1.1 * ck} t={t} txt="22:00" />}
      <rect x={300} y={1080} width={640} height={40} rx={8} fill="#8a6244" stroke={C.ink} strokeWidth={8} />
      <rect x={330} y={1120} width={30} height={180} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
      <rect x={880} y={1120} width={30} height={180} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
      <LaptopSide x={680} y={1076} open={open} s={0.9} />
      <Nico uid="r13" x={230} y={1250} s={0.62} pose={t > w8 - 0.2 ? { la: [-20, -10], ra: [70, 100] } : { la: [-20, -10], ra: [20, 10] }}
        e={{ eyes: open < 0.5 ? 'happy' : 'determined', mouth: 'smile', look: [1, 0.3] }} />
    </Stage>
  );
};

/* l14 Duerme siete u ocho horas. Sin negociar. */
const R14: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5);
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(w5 - 0.05, 9), x = usePop(w5 + 0.1, 9);
  const buzz = t > w5 - 0.6 ? Math.sin(t * 60) * 4 : 0;
  return (
    <Stage bg={NIGHT} push={0.04} origin={[400, 1100]} text={
      t < w5 - 0.05 ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={140} scale={a} rot={-3} fill={REST}>7 - 8 HORAS</OText> : null)
        : <OText x={540} y={330} size={130} scale={b} rot={-3} fill="#fff">SIN NEGOCIAR</OText>
    }>
      <Floor bg={NIGHT} />
      <Window x={760} y={520} />
      <rect x={720} y={1160} width={160} height={140} rx={8} fill="#8a6244" stroke={C.ink} strokeWidth={7} />
      <g transform={`translate(${800 + buzz} 1120) rotate(-90)`}>
        <rect x={-30} y={-55} width={60} height={110} rx={12} fill={t > w5 - 0.6 && t < w5 + 0.1 ? BLUE : '#23252e'} stroke={C.ink} strokeWidth={7} />
      </g>
      {t > w5 + 0.1 && <Cross x={800} y={1110} s={1.1 * x} />}
      <Bed uid="r14" t={t} />
      <Zzz x={240} y={960} t={t} />
    </Stage>
  );
};

/* l15 Y cuando sientas que no puedes más, toma una pausa corta. Respira. Camina. */
const R15: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w7 = wt(p, 7), w11 = wt(p, 11), w12 = wt(p, 12);
  const ph = t < w7 - 0.1 ? 0 : t < w11 - 0.1 ? 1 : t < w12 - 0.1 ? 2 : 3;
  const k0 = usePop(w4 - 0.05, 9), k1 = usePop(w7 - 0.1, 9), k2 = usePop(w11 - 0.1, 9), k3 = usePop(w12 - 0.1, 9);
  const T: [string, number, number, string][] = [['¿NO PUEDES MÁS?', k0, 116, '#fff'], ['PAUSA CORTA', k1, 130, REST], ['RESPIRA', k2, 150, C.turq], ['CAMINA', k3, 150, C.yellow]];
  const br = 0.5 + 0.5 * Math.sin((t - w11) * 2.6 - Math.PI / 2);
  const bgc = ph < 2 ? CALM : '#1f3a44';
  return (
    <Stage bg={bgc} push={0.02} origin={[540, 1000]} text={ph === 0 && t < w4 - 0.05 ? null : <OText x={540} y={330} size={T[ph][2]} scale={T[ph][1]} rot={-3} fill={T[ph][3]}>{T[ph][0]}</OText>}>
      <Floor bg={bgc} />
      {ph === 0 && (
        <g>
          {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={160 + i * 8} y={1030 - i * 26} width={200} height={26} fill={C.paper} stroke={C.ink} strokeWidth={5} transform={`rotate(${(i % 3 - 1) * 4} 260 ${1040 - i * 26})`} />)}
          <DeskNico uid="r15a" e={{ eyes: 'tired', mouth: 'wobble', sweat: true, brows: 'sad', glow: 0.3 }} tilt={Math.sin(t * 2) * 6} />
          <Desk />
          <LaptopBack x={600} y={1060} glow={0.6} />
          <g transform="translate(860 700)"><Battery x={0} y={0} level={0.08} s={0.7} /></g>
        </g>
      )}
      {ph === 1 && (
        <g>
          <g transform={`translate(780 760) scale(${popLite(t, w7 - 0.1)})`}>
            <circle r={150} fill={REST} stroke={C.ink} strokeWidth={10} />
            <rect x={-56} y={-70} width={36} height={140} rx={10} fill="#fff" stroke={C.ink} strokeWidth={7} />
            <rect x={20} y={-70} width={36} height={140} rx={10} fill="#fff" stroke={C.ink} strokeWidth={7} />
          </g>
          <Nico uid="r15b" x={330} y={1250} s={0.68} pose={{ la: [-150, -175], ra: [150, 175] }} e={{ eyes: 'closed', mouth: 'smile' }} />
        </g>
      )}
      {ph === 2 && (
        <g>
          <circle cx={540} cy={980} r={260 + 120 * br} fill={C.turq} opacity={0.12} />
          <circle cx={540} cy={980} r={200 + 100 * br} fill="none" stroke={C.turq} strokeWidth={8} opacity={0.6} />
          <Nico uid="r15c" x={540} y={1250} s={0.72} pose={{ la: [-30 - 20 * br, 20], ra: [30 + 20 * br, -20] }} e={{ eyes: 'closed', mouth: 'smile' }} />
        </g>
      )}
      {ph === 3 && (
        <g>
          {[0, 1].map((i) => {
            const x = ((i * 600 - (t - w12) * 260) % 1300 + 1300) % 1300 - 110;
            return (
              <g key={i} transform={`translate(${x} 1300)`}>
                <rect x={-20} y={-260} width={40} height={260} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
                <circle cx={0} cy={-330} r={130} fill="#3fa36b" stroke={C.ink} strokeWidth={9} />
              </g>
            );
          })}
          <Nico uid="r15d" x={540} y={1250 + Math.abs(Math.sin(t * 6)) * -10} s={0.7} pose={walkPose(t, 6, 22)} e={{ eyes: 'happy', mouth: 'smile', look: [1, 0] }} />
        </g>
      )}
    </Stage>
  );
};

/* l16 Parar a tiempo también es disciplina. */
const R16: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3);
  const a = usePop(-0.05), b = usePop(w3 - 0.05, 9), ck = usePop(wt(p, 5) - 0.05, 8);
  const press = tw(t, 0.4, 0.7, 0, 1) * (1 - tw(t, 0.8, 1.0, 0, 1));
  return (
    <Stage bg={CALM} push={0.04} origin={[540, 1000]} text={
      t < w3 - 0.05 ? <OText x={540} y={330} size={120} scale={a} rot={-3} fill="#fff">PARAR A TIEMPO</OText>
        : <OText x={540} y={330} size={86} scale={b} rot={-3} fill={REST}>TAMBIÉN ES DISCIPLINA</OText>
    }>
      <Floor bg={CALM} />
      <g transform="translate(700 1060)">
        <rect x={-170} y={20} width={340} height={220} rx={20} fill="#3a3f52" stroke={C.ink} strokeWidth={9} />
        <ellipse cx={0} cy={20 + 30 * press} rx={150} ry={50} fill="#7a2a2a" stroke={C.ink} strokeWidth={8} />
        <path d={`M -150 ${20 + 30 * press} V ${-30 + 30 * press} A 150 50 0 0 1 150 ${-30 + 30 * press} V ${20 + 30 * press}`} fill={REST} stroke={C.ink} strokeWidth={8} />
        <ellipse cx={0} cy={-30 + 30 * press} rx={150} ry={50} fill={REST} stroke={C.ink} strokeWidth={8} />
        <rect x={-34} y={-58 + 30 * press} width={20} height={56} rx={5} fill="#fff" stroke={C.ink} strokeWidth={5} />
        <rect x={14} y={-58 + 30 * press} width={20} height={56} rx={5} fill="#fff" stroke={C.ink} strokeWidth={5} />
      </g>
      <Nico uid="r16" x={300} y={1250} s={0.7} pose={{ la: [-20, -10], ra: [lerp(60, 80, press), lerp(80, 110, press)] }} e={{ eyes: 'determined', mouth: 'smile', look: [1, 0.3] }} />
      {t > wt(p, 5) - 0.05 && <g transform={`translate(860 700) scale(${ck})`}><circle r={100} fill={C.turq} stroke={C.ink} strokeWidth={9} /><Check x={0} y={0} s={1.2} col="#fff" /></g>}
    </Stage>
  );
};

/* l17 Descansa para volver más fuerte. No para rendirte. */
const R17: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w5 = wt(p, 5);
  const a = usePop(-0.05), b = usePop(w2 - 0.05, 9), c = usePop(w5 - 0.05, 9), x = usePop(wt(p, 7) - 0.05, 9);
  const k = tw(t, 0, 2.2, 0.3, 1);
  const ph = t < w2 - 0.05 ? 0 : t < w5 - 0.05 ? 1 : 2;
  return (
    <Stage bg="#2d2240" push={0.04} origin={[540, 1000]} text={
      ph === 0 ? <OText x={540} y={330} size={160} scale={a} rot={-3} fill={REST}>DESCANSA</OText>
        : ph === 1 ? <OText x={540} y={330} size={84} scale={b} rot={-3} fill={C.yellow}>Y VUELVE MÁS FUERTE</OText>
          : <OText x={540} y={330} size={92} scale={c} rot={-3} fill="#fff">NO PARA RENDIRTE</OText>
    }>
      <Sun k={k} t={t} />
      <Nico uid="r17" x={360} y={1110} s={0.62} pose={ph === 0 ? { la: [-160, -175], ra: [160, 175] } : STAND_POWER} e={{ eyes: ph === 0 ? 'closed' : 'happy', mouth: 'bigsmile', blush: true }} />
      {ph < 2 ? (
        <g transform="translate(800 820)"><Battery x={0} y={0} level={tw(t, 0, w2, 0.5, 1)} s={1.1} /></g>
      ) : (
        <g>
          <Flag x={760} y={1150} t={t} s={1.1} />
          {t > wt(p, 7) - 0.05 && <Cross x={840} y={920} s={2 * x} />}
        </g>
      )}
    </Stage>
  );
};

/* l18 ¿A qué hora vas a apagar la pantalla hoy? Escríbelo en los comentarios. */
const R18: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  const bub = usePop(wt(p, 9) - 0.05, 9);
  const wave = Math.sin(t * 7) * 14;
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={260} size={96} scale={a} fill="#fff">¿A QUÉ HORA APAGAS</OText>
        <OText x={540} y={390} size={112} scale={a} rot={-3} fill={REST}>LA PANTALLA HOY?</OText>
        {t > tEnd + 0.6 && (
          <g transform={`translate(540 1460) scale(${logo})`}>
            <rect x={-330} y={-70} width={660} height={140} rx={70} fill={REST} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MODO ENFOQUE</text>
          </g>
        )}
      </g>
    }>
      <Floor bg={NIGHT} />
      <Window x={90} y={560} />
      <circle cx={540} cy={980} r={330} fill={REST} opacity={0.07} />
      <Nico uid="r18" x={540} y={1250} s={0.7} pose={{ la: [-30, -20], ra: [140 + wave, 170 + wave], body: PJ }} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      <Bubble x={820} y={680} k={t > wt(p, 9) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18];

export const Ep9: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP9_DURATION;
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

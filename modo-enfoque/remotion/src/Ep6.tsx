import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import timeline from './ep6_timeline.json';
import { C, FONT, Nico, OText, Pose, handPos, tw, usePop, useT } from './lib';
import { Book, Dumbbell, PHONE_POSE, Phone, STAND_POWER, STAND_SAD, Stage, lerp } from './Ep1';
import { Check, Cloud, Cross, GRAY } from './Ep3';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
type P = [number, number];
const LINES = timeline.lines as Line[];
export const EP6_DURATION = Math.ceil((timeline.duration + 1.6) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;
const BG = '#1a1b2b';
const REDBG = '#2b1418';
const OLD = '#8a8f9c';

const toWorld = (x: number, y: number, s: number, rot: number, h: P): P => {
  const r = (rot * Math.PI) / 180;
  return [x + s * (h[0] * Math.cos(r) - h[1] * Math.sin(r)), y + s * (h[0] * Math.sin(r) + h[1] * Math.cos(r))];
};

/* ---------- objetos ---------- */
const Weight: React.FC<{ x: number; y: number; s?: number; col: string; label?: string; fs?: number }> = ({ x, y, s = 1, col, label, fs = 44 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -34 -60 Q -34 -104 0 -104 Q 34 -104 34 -60" stroke={C.ink} strokeWidth={16} fill="none" />
    <path d="M -34 -60 Q -34 -104 0 -104 Q 34 -104 34 -60" stroke="#5a5f6e" strokeWidth={7} fill="none" />
    <path d="M -60 -64 H 60 L 84 60 Q 84 70 74 70 H -74 Q -84 70 -84 60 Z" fill={col} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    {label && <text x={0} y={8} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{label}</text>}
  </g>
);
export const AlarmClock: React.FC<{ x: number; y: number; s?: number; t: number; ring?: boolean; txt?: string }> = ({ x, y, s = 1, t, ring, txt = '6:00' }) => {
  const sh = ring ? Math.sin(t * 50) * 6 : 0;
  return (
    <g transform={`translate(${x + sh} ${y}) rotate(${sh}) scale(${s})`}>
      <circle cx={-62} cy={-72} r={28} fill={C.yellow} stroke={C.ink} strokeWidth={7} />
      <circle cx={62} cy={-72} r={28} fill={C.yellow} stroke={C.ink} strokeWidth={7} />
      <path d="M -50 80 L -64 104 M 50 80 L 64 104" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <circle r={96} fill={C.red} stroke={C.ink} strokeWidth={9} />
      <circle r={74} fill={C.paper} stroke={C.ink} strokeWidth={6} />
      <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{txt}</text>
      {ring && [-1, 1].map((d) => <path key={d} d={`M ${d * 120} -110 q ${d * 20} 20 0 40 M ${d * 140} -130 q ${d * 30} 40 0 80`} stroke={C.yellow} strokeWidth={7} fill="none" strokeLinecap="round" />)}
    </g>
  );
};
const Door: React.FC<{ x: number; col: string; n: string; open?: number; glow?: number }> = ({ x, col, n, open = 0, glow = 0 }) => (
  <g>
    <rect x={x - 130} y={700} width={260} height={600} rx={10} fill="#0b0c14" stroke={C.ink} strokeWidth={9} />
    <rect x={x - 120} y={710} width={240} height={590} fill={col} opacity={0.25 + 0.6 * glow} />
    <g transform={`translate(${x - 130} 0) scale(${1 - 0.8 * open} 1) translate(${-(x - 130)} 0)`}>
      <rect x={x - 130} y={700} width={260} height={600} rx={10} fill="#3a3550" stroke={col} strokeWidth={12} />
      <circle cx={x + 90} cy={1010} r={12} fill={col} stroke={C.ink} strokeWidth={5} />
      <text x={x} y={860} textAnchor="middle" fontFamily={FONT} fontSize={150} fill={col} stroke={C.ink} strokeWidth={14} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{n}</text>
    </g>
  </g>
);
export const Floor: React.FC<{ bg: string; y?: number }> = ({ bg, y = 1300 }) => (
  <g>
    <rect width={1080} height={1920} fill={bg} />
    <rect y={y} width={1080} height={1920 - y} fill="#000" opacity={0.3} />
    <line x1={0} y1={y} x2={1080} y2={y} stroke={C.ink} strokeWidth={8} />
  </g>
);
export const Bubble: React.FC<{ x: number; y: number; k: number; txt: string; fs?: number; col?: string; w?: number; tail?: number }> = ({ x, y, k, txt, fs = 62, col = C.ink, w = 190, tail = -1 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={`M ${-w} -80 H ${w} Q ${w + 25} -80 ${w + 25} -55 V 45 Q ${w + 25} 70 ${w} 70 H ${tail < 0 ? -20 : 70} L ${tail < 0 ? -70 : 120} 120 L ${tail < 0 ? -60 : 20} 70 H ${-w} Q ${-w - 25} 70 ${-w - 25} 45 V -55 Q ${-w - 25} -80 ${-w} -80 Z`} fill="#fff" stroke={C.ink} strokeWidth={9} />
      <text x={0} y={-4} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} style={{ dominantBaseline: 'middle' }}>{txt}</text>
    </g>
  );

/* ================== ESCENAS ================== */

/* l01 Todos vamos a sufrir. Eso no lo puedes evitar. */
const D1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.05, 9), b = usePop(wt(p, 5) - 0.05);
  const rain = t > wt(p, 3) - 0.1;
  return (
    <Stage bg={BG} push={0.05} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 3) - 0.05 && <OText x={540} y={290} size={130} scale={a} fill="#fff">VAS A SUFRIR</OText>}
        {t > wt(p, 5) - 0.05 && <OText x={540} y={420} size={110} scale={b} rot={-3} fill={C.red}>SÍ O SÍ</OText>}
      </g>
    }>
      <Floor bg={BG} />
      <ellipse cx={540} cy={1300} rx={260} ry={34} fill="#000" opacity={0.35} />
      <g opacity={tw(t, 0.2, 1, 0, 1)}><Cloud x={540} y={700} t={t} rain={rain} /></g>
      <Nico uid="d1" x={540} y={1250} s={0.85} pose={STAND_SAD} e={{ eyes: rain ? 'sad' : 'open', mouth: rain ? 'frown' : 'flat', brows: 'sad', look: [0, -0.8], tear: rain ? 0.6 : 0 }} />
    </Stage>
  );
};

/* l02 Pero sí puedes elegir cuál dolor. */
const D2: React.FC<SP> = (p) => {
  const { t } = useT();
  const e = usePop(wt(p, 3) - 0.05, 9);
  const k1 = usePop(0.1), k2 = usePop(0.35);
  const look: P = t < wt(p, 3) ? [-1, 0] : t < wt(p, 4) ? [1, 0] : [Math.sin(t * 3), 0];
  return (
    <Stage bg={BG} push={0.03} origin={[540, 1000]} text={t > wt(p, 3) - 0.05 ? <OText x={540} y={330} size={120} scale={e} rot={-3} fill={C.yellow}>ELIGE TU DOLOR</OText> : null}>
      <Floor bg={BG} />
      <g transform={`translate(250 1300) scale(${k1}) translate(-250 -1300)`}><Door x={250} col={C.turq} n="1" /></g>
      <g transform={`translate(830 1300) scale(${k2}) translate(-830 -1300)`}><Door x={830} col={C.red} n="2" /></g>
      <Nico uid="d2" x={540} y={1250} s={0.7} pose={{ la: [-20, -10], ra: [40, 160] }} e={{ eyes: 'open', mouth: 'flat', look, brows: 'up' }} />
    </Stage>
  );
};

/* l03 El primero es el dolor de la disciplina. */
const D3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05, 9), d = usePop(wt(p, 7) - 0.05, 9);
  const lift = 0.5 + 0.5 * Math.sin(t * 4);
  const UP: Pose = { la: [-100, -180 + 40 * lift], ra: [100, 180 - 40 * lift] };
  const hp = handPos(UP);
  return (
    <Stage bg="#14262a" push={0.04} origin={[540, 1000]} text={
      t < wt(p, 7) - 0.05
        ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={150} scale={a} rot={-3} fill={C.turq}>DOLOR #1</OText> : null)
        : <OText x={540} y={330} size={150} scale={d} rot={-3} fill={C.turq}>DISCIPLINA</OText>
    }>
      <Floor bg="#14262a" />
      <circle cx={540} cy={950} r={420} fill={C.turq} opacity={0.08} />
      <Nico uid="d3" x={540} y={1250} s={0.85} pose={UP} e={{ eyes: 'determined', mouth: 'grit', brows: 'angry', sweat: true }}
        front={<g><g transform={`translate(${hp.l[0]} ${hp.l[1]}) scale(0.55)`}><Dumbbell /></g><g transform={`translate(${hp.r[0]} ${hp.r[1]}) scale(0.55)`}><Dumbbell /></g></g>} />
    </Stage>
  );
};

/* l04 Levantarte temprano. Entrenar cansado. Decir que no cuando todos dicen que sí. */
const D4: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w4 = wt(p, 4), w9 = wt(p, 9);
  const ph = t < w2 - 0.1 ? 0 : t < w4 - 0.1 ? 1 : 2;
  const k0 = usePop(-0.1), k1 = usePop(w2 - 0.1), k2 = usePop(w4 - 0.1), kv = usePop(w9 - 0.3), kn = usePop(wt(p, 6) - 0.05);
  const titles: [string, number, number][] = [['MADRUGAR', k0, 150], ['ENTRENAR CANSADO', k1, 100], ['DECIR QUE NO', k2, 120]];
  const curl = 0.5 + 0.5 * Math.sin(t * 5);
  const CURL: Pose = { la: [-10, -20 - 140 * curl], ra: [10, 20 + 140 * curl] };
  const hp = handPos(CURL);
  return (
    <Stage bg={BG} push={0.02} origin={[540, 1000]} text={<OText x={540} y={330} size={titles[ph][2]} scale={titles[ph][1]} rot={-3} fill={C.turq}>{titles[ph][0]}</OText>}>
      <Floor bg={BG} />
      {ph === 0 && (
        <g>
          <AlarmClock x={770} y={900} s={1.2} t={t} ring />
          <Nico uid="d4a" x={360} y={1250} s={0.78} pose={{ la: [-160, -170], ra: [160, 170] }} e={{ eyes: 'tired', mouth: 'open', brows: 'sad' }} />
        </g>
      )}
      {ph === 1 && (
        <Nico uid="d4b" x={540} y={1250} s={0.85} pose={CURL} e={{ eyes: 'tired', mouth: 'grit', sweat: true, brows: 'sad' }}
          front={<g><g transform={`translate(${hp.l[0]} ${hp.l[1]}) scale(0.55)`}><Dumbbell /></g><g transform={`translate(${hp.r[0]} ${hp.r[1]}) scale(0.55)`}><Dumbbell /></g></g>} />
      )}
      {ph === 2 && (
        <g>
          <Nico uid="d4f1" x={790} y={1250} s={0.6} flip pose={{ la: [-140, -160], ra: [20, 10], body: GRAY }} e={{ eyes: 'happy', mouth: 'bigsmile' }} />
          <Nico uid="d4f2" x={960} y={1250} s={0.6} flip pose={{ la: [-150, -170], ra: [20, 10], body: '#6b7186' }} e={{ eyes: 'happy', mouth: 'bigsmile' }} />
          <Bubble x={860} y={660} k={kv} txt="¡VAMOS!" w={150} />
          <Nico uid="d4c" x={300} y={1250} s={0.75} pose={{ la: [-20, -10], ra: [88, 92] }} e={{ eyes: 'determined', mouth: 'flat', brows: 'angry' }} />
          <Bubble x={330} y={700} k={kn} txt="NO" fs={90} col={C.red} w={110} tail={1} />
        </g>
      )}
    </Stage>
  );
};

/* l05 Duele. Pero es un dolor pequeño. Pesa gramos. */
const D5: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w6 = wt(p, 6);
  const a = usePop(-0.1), b = usePop(w3 - 0.05), c = usePop(w6 - 0.05, 9);
  const kw = usePop(wt(p, 5) - 0.2, 9);
  const HOLD: Pose = { la: [-20, -10], ra: [70, 150] };
  const hp = handPos(HOLD);
  const nx = 460, ny = 1250, ns = 0.85;
  const hw = toWorld(nx, ny, ns, 0, hp.r);
  return (
    <Stage bg="#14262a" push={0.04} origin={[540, 1000]} text={
      t < w3 - 0.05 ? <OText x={540} y={330} size={150} scale={a} rot={-3} fill={C.red}>DUELE</OText>
        : t < w6 - 0.05 ? <OText x={540} y={330} size={140} scale={b} fill="#fff">PEQUEÑO</OText>
          : <OText x={540} y={330} size={140} scale={c} rot={-3} fill={C.turq}>PESA GRAMOS</OText>
    }>
      <Floor bg="#14262a" />
      <Nico uid="d5" x={nx} y={ny} s={ns} pose={HOLD} e={t < w3 ? { eyes: 'tired', mouth: 'grit', sweat: true } : { eyes: 'happy', mouth: 'smile', look: [1, -0.6] }} />
      {t > wt(p, 5) - 0.2 && <Weight x={hw[0] + 6} y={hw[1] - 40 + Math.sin(t * 4) * 4} s={0.5 * kw} col={C.turq} label={t > w6 - 0.05 ? '50 g' : ''} fs={52} />}
    </Stage>
  );
};

/* l06 Y se paga hoy. Un poquito cada día. */
const D6: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w4 = wt(p, 4);
  const a = usePop(w2 - 0.05, 9), b = usePop(w4 - 0.05);
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  return (
    <Stage bg="#14262a" push={0.03} origin={[540, 1000]} text={
      t < w4 - 0.05 ? (t > w2 - 0.05 ? <OText x={540} y={330} size={140} scale={a} rot={-3} fill={C.turq}>SE PAGA HOY</OText> : null)
        : <OText x={540} y={330} size={110} scale={b} rot={-3} fill={C.turq}>UN POCO CADA DÍA</OText>
    }>
      <Floor bg="#14262a" />
      {days.map((d, i) => {
        const x = 120 + i * 140;
        const at = w4 + i * 0.28;
        const k = tw(t, at, at + 0.25, 0, 1);
        const today = i === 0 && t > w2 - 0.05 && t < w4;
        return (
          <g key={i}>
            <rect x={x - 58} y={640} width={116} height={140} rx={16} fill={k >= 1 || today ? '#1f5a5a' : '#2a3040'} stroke={C.ink} strokeWidth={7} />
            <text x={x} y={690} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff" stroke={C.ink} strokeWidth={7} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{d}</text>
            {k > 0 && <g transform={`translate(${x} ${lerp(560, 740, k)})`} opacity={k}><Weight x={0} y={0} s={0.28} col={C.turq} /></g>}
          </g>
        );
      })}
      <Nico uid="d6" x={540} y={1250} s={0.68} pose={t > w4 ? STAND_POWER : {}} e={{ eyes: 'happy', mouth: 'smile', look: [0, -1] }} />
    </Stage>
  );
};

/* l07 El segundo es el dolor del arrepentimiento. */
const OldNico: React.FC<{ uid: string; x: number; y: number; s: number; e?: any; pose?: Pose; rot?: number; opacity?: number; cane?: boolean }> = ({ uid, x, y, s, e = {}, pose = { la: [-14, 30], ra: [24, 4] }, rot = 8, opacity = 1, cane = true }) => {
  const h = toWorld(x, y, s, rot, handPos(pose).r);
  return (
    <g opacity={opacity}>
      <Nico uid={uid} x={x} y={y} s={s} rot={rot} pose={{ ...pose, body: OLD, headTilt: 10, headY: 12 }} e={{ brows: 'sad', ...e }} />
      {cane && <g><line x1={h[0] + 4} y1={h[1]} x2={h[0] + 30} y2={y + 216 * s + 8} stroke="#6b4a33" strokeWidth={14} strokeLinecap="round" /><path d={`M ${h[0] - 20} ${h[1] - 6} Q ${h[0] - 10} ${h[1] - 30} ${h[0] + 10} ${h[1] - 6}`} stroke="#6b4a33" strokeWidth={14} fill="none" strokeLinecap="round" /></g>}
    </g>
  );
};
const D7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05, 9), d = usePop(wt(p, 6) - 0.05, 9);
  const age = tw(t, wt(p, 3), wt(p, 6), 0, 1);
  return (
    <Stage bg={REDBG} push={0.04} origin={[540, 1000]} text={
      t < wt(p, 6) - 0.05
        ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={150} scale={a} rot={-3} fill={C.red}>DOLOR #2</OText> : null)
        : <OText x={540} y={330} size={104} scale={d} rot={-3} fill={C.red}>ARREPENTIMIENTO</OText>
    }>
      <Floor bg={REDBG} />
      <g opacity={age}><Cloud x={540} y={690} t={t} rain /></g>
      <Nico uid="d7y" x={540} y={1250} s={0.85} pose={STAND_SAD} opacity={1 - age} e={{ eyes: 'open', mouth: 'flat' }} />
      <OldNico uid="d7o" x={540} y={1250} s={0.85} opacity={age} e={{ eyes: 'sad', mouth: 'frown', tear: 0.7 }} />
    </Stage>
  );
};

/* l08 El cuerpo que no cuidaste. El sueño que dejaste para mañana. La oportunidad que dejaste pasar. */
const D8: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w11 = wt(p, 11);
  const ph = t < w5 - 0.1 ? 0 : t < w11 - 0.1 ? 1 : 2;
  const k0 = usePop(-0.1), k1 = usePop(w5 - 0.1), k2 = usePop(w11 - 0.1);
  const T: [string, string, number, number][] = [['EL CUERPO', 'QUE NO CUIDASTE', k0, 140], ['EL SUEÑO', 'QUE DEJASTE PARA MAÑANA', k1, 140], ['LA OPORTUNIDAD', 'QUE DEJASTE PASAR', k2, 110]];
  const crack = tw(t, wt(p, 9), wt(p, 10) + 0.3, 0, 1);
  const bus = tw(t, wt(p, 13), wt(p, 15) + 0.6, 0, 1);
  return (
    <Stage bg={REDBG} push={0.02} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={290} size={T[ph][3]} scale={T[ph][2]} rot={-3} fill={C.red}>{T[ph][0]}</OText>
        <OText x={540} y={420} size={62} scale={T[ph][2]} fill="#fff">{T[ph][1]}</OText>
      </g>
    }>
      <Floor bg={REDBG} />
      {ph === 0 && (
        <g>
          <OldNico uid="d8a" x={540} y={1250} s={0.85} rot={16} e={{ eyes: 'tired', mouth: 'grit', sweat: true }} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${400 - i * 26} ${960 + i * 40} l -30 -16 l 20 -14 l -34 -18`} stroke={C.red} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.5 + 0.5 * Math.sin(t * 10 + i)} />
          ))}
        </g>
      )}
      {ph === 1 && (
        <g>
          <circle cx={430} cy={880} r={16} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <circle cx={470} cy={830} r={24} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <g transform="translate(640 690)" opacity={1 - crack * 0.6}>
            <ellipse rx={230} ry={140} fill="#fff" stroke={C.ink} strokeWidth={9} />
            <path d="M -30 40 L 0 -80 L 30 40 Z M -30 40 L -50 70 M 30 40 L 50 70" fill={C.turq} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
            <circle cx={0} cy={-20} r={14} fill="#9fd0ff" stroke={C.ink} strokeWidth={5} />
            {crack > 0 && <path d={`M -150 -60 L -90 -10 L -120 30 L -40 60 M 120 -80 L 60 -20 L 110 20`} stroke={C.ink} strokeWidth={7} fill="none" strokeDasharray={600} strokeDashoffset={600 * (1 - crack)} />}
          </g>
          {t > wt(p, 10) - 0.05 && (
            <g transform={`translate(800 1020) rotate(8) scale(${usePopSafe(t, wt(p, 10) - 0.05)})`}>
              <rect x={-120} y={-80} width={240} height={160} rx={14} fill={C.paper} stroke={C.ink} strokeWidth={8} />
              <rect x={-120} y={-80} width={240} height={46} rx={14} fill={C.red} stroke={C.ink} strokeWidth={8} />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MAÑANA</text>
            </g>
          )}
          <OldNico uid="d8b" x={330} y={1250} s={0.8} e={{ eyes: 'sad', mouth: 'frown', look: [1, -1] }} />
        </g>
      )}
      {ph === 2 && (
        <g>
          <g transform={`translate(${lerp(760, 1500, bus * bus)} 1180)`}>
            <rect x={-200} y={-150} width={400} height={230} rx={30} fill={C.yellow} stroke={C.ink} strokeWidth={9} />
            {[-130, -30, 70].map((x) => <rect key={x} x={x} y={-120} width={80} height={80} rx={10} fill="#9fd0ff" stroke={C.ink} strokeWidth={6} />)}
            <rect x={-200} y={-200} width={400} height={50} rx={10} fill="#2a2f40" stroke={C.ink} strokeWidth={7} />
            <text x={0} y={-174} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={C.yellow} style={{ dominantBaseline: 'middle' }}>OPORTUNIDAD</text>
            <circle cx={-120} cy={90} r={40} fill="#2a2f40" stroke={C.ink} strokeWidth={8} />
            <circle cx={120} cy={90} r={40} fill="#2a2f40" stroke={C.ink} strokeWidth={8} />
          </g>
          {bus > 0.1 && [0, 1, 2].map((i) => <circle key={i} cx={lerp(760, 1500, bus * bus) - 240 - i * 50} cy={1250 - i * 10} r={20 + i * 10} fill="#5a4048" opacity={0.6 - i * 0.15} />)}
          <OldNico uid="d8c" x={250} y={1250} s={0.8} rot={-4} pose={{ la: [-14, 30], ra: [80, 95] }} cane={false} e={{ eyes: 'wide', mouth: 'o', look: [1, 0] }} />
        </g>
      )}
    </Stage>
  );
};
/* usePop sin hook (para elementos condicionales) */
const usePopSafe = (t: number, at: number) => {
  const x = Math.max(0, t - at);
  return Math.min(1.08, 1 - Math.exp(-x * 9) * Math.cos(x * 14));
};

/* l09 Ese dolor llega tarde... y pesa toneladas. */
const D9: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w5 = wt(p, 5);
  const a = usePop(w2 - 0.05, 9), b = usePop(w5 - 0.05, 9);
  const fall = tw(t, w5 - 0.45, w5 - 0.05, 0, 1, (x) => x * x);
  const land = t > w5 - 0.05;
  const squash = land ? Math.max(0, 1 - (t - w5) * 3) : 0;
  const by = lerp(-400, 755, fall) + squash * 20;
  const shake = land ? Math.sin(t * 60) * 10 * squash : 0;
  const pose: Pose = land ? { la: [-150, -175], ra: [150, 175], ll: [-26, 10], rl: [26, -10], body: OLD, headY: 18 } : { la: [-14, 30], ra: [14, -30], body: OLD };
  return (
    <Stage bg={REDBG} push={0.03} origin={[540, 1000]} text={
      t < w5 - 0.05 ? (t > w2 - 0.05 ? <OText x={540} y={330} size={140} scale={a} fill="#fff">LLEGA TARDE</OText> : null)
        : <OText x={540} y={330} size={120} scale={b} rot={-3} fill={C.red}>PESA TONELADAS</OText>
    }>
      <g transform={`translate(${shake} 0)`}>
        <Floor bg={REDBG} />
        <ellipse cx={540} cy={1300} rx={120 + 200 * fall} ry={20 + 20 * fall} fill="#000" opacity={0.25 + 0.3 * fall} />
        <Nico uid="d9" x={540} y={1250 + (land ? 16 : 0)} s={0.8} pose={pose} e={land ? { eyes: 'closed', mouth: 'grit', sweat: true, brows: 'sad' } : { eyes: 'wide', mouth: 'o', look: [0, -1], brows: 'sad' }} />
        {fall > 0 && (
          <g transform={`translate(540 ${by}) scale(${1 + squash * 0.06} ${1 - squash * 0.06})`}>
            <path d="M -260 60 Q -290 -100 -140 -170 Q 0 -230 150 -170 Q 290 -100 260 60 Q 200 150 0 150 Q -200 150 -260 60 Z" fill="#6e6a74" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
            <path d="M -170 -60 Q -120 -90 -70 -70 M 90 30 Q 140 10 180 40" stroke={C.ink} strokeWidth={6} fill="none" opacity={0.5} />
            <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={100} fill={C.red} stroke={C.ink} strokeWidth={12} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>1000 T</text>
          </g>
        )}
      </g>
    </Stage>
  );
};

/* l10 Y lo peor es que no tiene vuelta atrás. */
const D10: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w7 = wt(p, 7), w8 = wt(p, 8);
  const a = usePop(-0.1), b = usePop(w5 - 0.05, 9), x = usePop(w8 + 0.05, 9);
  const press = tw(t, w7 - 0.2, w7, 0, 1) * (1 - tw(t, w7 + 0.15, w7 + 0.35, 0, 1));
  const tries = t > w8 ? Math.abs(Math.sin(t * 9)) : 0;
  const PUSH: Pose = { la: [-14, 30], ra: [70 - 10 * Math.max(press, tries), 80], body: OLD };
  return (
    <Stage bg={REDBG} push={0.03} origin={[540, 1000]} text={
      t < w5 - 0.05 ? <OText x={540} y={330} size={130} scale={a} fill="#fff">Y LO PEOR...</OText>
        : <OText x={540} y={330} size={110} scale={b} rot={-3} fill={C.red}>SIN VUELTA ATRÁS</OText>
    }>
      <Floor bg={REDBG} />
      <rect x={640} y={1000} width={180} height={300} fill="#3a3550" stroke={C.ink} strokeWidth={8} />
      <g transform={`translate(730 ${930 + press * 14})`}>
        <rect x={-150} y={-90} width={300} height={160} rx={36} fill="#9aa0ad" stroke={C.ink} strokeWidth={9} />
        <path d="M 10 -40 L -50 0 L 10 40 Z M 80 -40 L 20 0 L 80 40 Z" fill={C.ink} />
      </g>
      {t > w8 + 0.05 && <Cross x={730} y={760} s={1.6 * x} />}
      <Nico uid="d10" x={380} y={1250} s={0.8} rot={6} pose={PUSH} e={t > w8 ? { eyes: 'sad', mouth: 'wobble', brows: 'sad', tear: 0.8 } : { eyes: 'determined', mouth: 'grit' }} />
    </Stage>
  );
};

/* l11 Escucha esto. */
const D11: React.FC<SP> = () => {
  const { t } = useT();
  const k = usePop(0, 9);
  return (
    <Stage bg="#0c0d16" push={0.06} origin={[540, 1000]} text={<OText x={540} y={330} size={140} scale={k} rot={-3} fill={C.yellow}>ESCUCHA ESTO</OText>}>
      <rect width={1080} height={1920} fill="#0c0d16" />
      <path d="M 440 0 L 640 0 L 900 1320 L 180 1320 Z" fill="#fff" opacity={0.07} />
      <ellipse cx={540} cy={1310} rx={330} ry={44} fill="#fff" opacity={0.1} />
      <Nico uid="d11" x={540} y={1260} s={0.9} pose={{ la: [-14, -6], ra: [24, 4] }} e={{ eyes: 'determined', mouth: 'flat', look: [0, 0.1], blink: t > 0.6 && t < 0.72 ? 1 : 0 }} />
    </Stage>
  );
};

/* l12 La disciplina duele hoy. El arrepentimiento duele para siempre. */
const D12: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w5 = wt(p, 5), w7 = wt(p, 7);
  const a = usePop(w1 - 0.05, 9), b = usePop(w5 - 0.05, 9);
  const kl = usePop(wt(p, 2) - 0.05);
  const drop = tw(t, w5 - 0.3, w5 + 0.05, 0, 1, (x) => x * x);
  const tilt = t < w5 ? -6 * kl : lerp(-6, 20, tw(t, w5, w5 + 0.6, 0, 1));
  const r = (tilt * Math.PI) / 180, L = 320, px = 540, py = 760;
  const lx = px - L * Math.cos(r), ly = py - L * Math.sin(r), rx = px + L * Math.cos(r), ry = py + L * Math.sin(r);
  const pan = (x: number, y: number, col: string) => (
    <g>
      <path d={`M ${x} ${y} L ${x - 110} ${y + 200} M ${x} ${y} L ${x + 110} ${y + 200}`} stroke="#cfd3dc" strokeWidth={5} />
      <path d={`M ${x - 140} ${y + 200} H ${x + 140} Q ${x + 120} ${y + 250} ${x} ${y + 250} Q ${x - 120} ${y + 250} ${x - 140} ${y + 200} Z`} fill={col} stroke={C.ink} strokeWidth={8} />
    </g>
  );
  return (
    <Stage bg={BG} push={0.03} origin={[540, 1000]} text={
      <g>
        {t > w1 - 0.05 && <OText x={540} y={280} size={110} scale={a} fill={C.turq}>DISCIPLINA: HOY</OText>}
        {t > w5 - 0.05 && <OText x={540} y={410} size={74} scale={b} rot={-3} fill={C.red}>ARREPENTIMIENTO: SIEMPRE</OText>}
      </g>
    }>
      <Floor bg={BG} />
      <path d="M 540 760 L 540 1290 M 430 1300 L 650 1300" stroke={C.ink} strokeWidth={30} strokeLinecap="round" />
      <path d="M 540 760 L 540 1290 M 430 1300 L 650 1300" stroke="#b5832a" strokeWidth={16} strokeLinecap="round" />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={C.ink} strokeWidth={26} strokeLinecap="round" />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#d9a74a" strokeWidth={12} strokeLinecap="round" />
      <circle cx={px} cy={py} r={22} fill={C.yellow} stroke={C.ink} strokeWidth={8} />
      {pan(lx, ly, '#2f6f6a')}
      {pan(rx, ry, '#6b2f38')}
      {t > wt(p, 2) - 0.05 && <Weight x={lx} y={ly + 130} s={0.6 * kl} col={C.turq} label="HOY" fs={46} />}
      {drop > 0 && <Weight x={rx} y={lerp(-300, ry + 70, drop)} s={1.2} col={C.red} label={t > w7 - 0.05 ? 'SIEMPRE' : ''} fs={36} />}
    </Stage>
  );
};

/* l13 Cada vez que eliges lo fácil, no te ahorras el dolor... solo lo dejas para después. Con intereses. */
const D13: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w11 = wt(p, 11), w16 = wt(p, 16);
  const a = usePop(w5 - 0.05, 9), b = usePop(w11 - 0.05), c = usePop(w16 - 0.05, 9);
  const g = tw(t, wt(p, 9), w16 + 1.2, 0, 1, (x) => x * x);
  const R = lerp(50, 270, g);
  const bx = lerp(1250, 800, tw(t, wt(p, 9), wt(p, 10) + 0.4, 0, 1));
  const SIT: Pose = { ...PHONE_POSE, ll: [80, 0], rl: [76, 4] };
  const hp = handPos(SIT);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 1000]} text={
      t < w11 - 0.05 ? (t > w5 - 0.05 ? <OText x={540} y={330} size={140} scale={a} fill="#fff">LO FÁCIL</OText> : null)
        : t < w16 - 0.05 ? <OText x={540} y={330} size={86} scale={b} fill="#fff">LO DEJAS PARA DESPUÉS</OText>
          : <OText x={540} y={330} size={130} scale={c} rot={-3} fill={C.red}>+ INTERESES</OText>
    }>
      <Floor bg={BG} />
      <rect x={40} y={1040} width={480} height={120} rx={40} fill="#5b4a8a" stroke={C.ink} strokeWidth={9} />
      <rect x={60} y={1140} width={440} height={110} rx={20} fill="#6d5aa3" stroke={C.ink} strokeWidth={9} />
      <rect x={40} y={1240} width={480} height={50} rx={16} fill="#4a3c72" stroke={C.ink} strokeWidth={8} />
      <Nico uid="d13" x={260} y={1170} s={0.62} pose={SIT} e={t < w11 ? { eyes: 'happy', mouth: 'smile', look: [0, 0.5] } : { eyes: 'wide', mouth: 'o', look: [1, 0] }}
        front={<Phone x={(hp.l[0] + hp.r[0]) / 2} y={(hp.l[1] + hp.r[1]) / 2 - 30} s={0.9} screen />} />
      {t > wt(p, 9) && (
        <g transform={`translate(${bx} ${1300 - R}) rotate(${-t * 90})`}>
          <circle r={R} fill={C.red} stroke={C.ink} strokeWidth={10} />
          <path d={`M ${-R * 0.5} ${-R * 0.3} Q 0 ${-R * 0.6} ${R * 0.4} ${-R * 0.2}`} stroke={C.ink} strokeWidth={6} fill="none" opacity={0.4} />
        </g>
      )}
      {t > wt(p, 9) && <OText x={bx} y={1300 - R} size={Math.max(30, R * 0.36)} fill="#fff">DOLOR</OText>}
      {t > w16 - 0.05 && ['+%', '+%', '+%'].map((s, i) => {
        const k = tw(t, w16 + i * 0.25, w16 + i * 0.25 + 0.3, 0, 1);
        return <OText key={i} x={[640, 980, 820][i]} y={[760, 820, 640][i] - k * 20} size={70} opacity={k} fill={C.yellow}>{s}</OText>;
      })}
    </Stage>
  );
};

/* l14 Así que elige el dolor pequeño. */
const D14: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2);
  const e = usePop(w2 - 0.05, 9);
  const walk = tw(t, w2, w2 + 1.4, 0, 1);
  const open = tw(t, w2 - 0.3, w2 + 0.2, 0, 1);
  const nx = lerp(560, 250, walk);
  const step = Math.sin(t * 14) * 22 * (walk > 0 && walk < 1 ? 1 : 0);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 1000]} text={t > w2 - 0.05 ? <OText x={540} y={330} size={110} scale={e} rot={-3} fill={C.turq}>ELIGE EL PEQUEÑO</OText> : null}>
      <Floor bg={BG} />
      <Door x={250} col={C.turq} n="1" open={open} glow={open} />
      <Door x={830} col={C.red} n="2" />
      {open > 0 && <path d="M 120 1300 L 380 1300 L 520 1420 L -20 1420 Z" fill={C.turq} opacity={0.15 * open} />}
      <Nico uid="d14" x={nx} y={1250} s={0.7 * lerp(1, 0.85, walk)} flip pose={walk > 0 ? { la: [-20 + step, -10 + step], ra: [20 - step, 10 - step], ll: [-step * 0.6, -step * 0.3], rl: [step * 0.6, step * 0.3] } : STAND_POWER} e={{ eyes: 'determined', mouth: 'smile' }} />
    </Stage>
  );
};

/* l15 Una alarma. Una repetición más. Una página más. */
const D15: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w3 = wt(p, 3), w6 = wt(p, 6);
  const k1 = usePop(w1 - 0.1), k2 = usePop(w3 - 0.1), k3 = usePop(w6 - 0.1);
  const ph = t < w3 - 0.1 ? 0 : t < w6 - 0.1 ? 1 : 2;
  const T: [string, number, number][] = [['UNA ALARMA', k1, 140], ['+1 REPETICIÓN', k2, 120], ['+1 PÁGINA', k3, 140]];
  const card = (x: number, k: number, icon: React.ReactNode, on: boolean) => (
    <g transform={`translate(${x} 780) scale(${k})`}>
      <rect x={-140} y={-150} width={280} height={300} rx={30} fill={on ? '#1f5a5a' : '#262b3d'} stroke={C.ink} strokeWidth={9} />
      {icon}
    </g>
  );
  return (
    <Stage bg="#14262a" push={0.03} origin={[540, 1000]} text={t > w1 - 0.1 ? <OText x={540} y={330} size={T[ph][2]} scale={T[ph][1]} rot={-3} fill={C.turq}>{T[ph][0]}</OText> : null}>
      <Floor bg="#14262a" />
      {t > w1 - 0.1 && card(210, k1, <AlarmClock x={0} y={10} s={0.85} t={t} ring={ph === 0} />, ph === 0)}
      {t > w3 - 0.1 && card(540, k2, <g transform="scale(1.3)"><Dumbbell /></g>, ph === 1)}
      {t > w6 - 0.1 && card(870, k3, <g transform="scale(1.2)"><Book /></g>, ph === 2)}
      {[w1, w3, w6].map((w, i) => t > w + 0.35 ? <Check key={i} x={[210, 540, 870][i] + 100} y={650} s={0.7} /> : null)}
      <Nico uid="d15" x={540} y={1250} s={0.7} pose={ph === 2 ? STAND_POWER : { la: [-20, -10], ra: [20, 10] }} e={{ eyes: 'determined', mouth: 'smile', look: [[-1, 0, 1][ph], -1] }} />
    </Stage>
  );
};

/* l16 Tu yo del futuro te lo va a agradecer. */
const D16: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w8 = wt(p, 8);
  const a = usePop(w1 - 0.05, 9), f = usePop(w1 - 0.05), g = usePop(w8 - 0.1, 9);
  const hf = tw(t, w8 - 0.3, w8 + 0.1, 0, 1);
  const HF: Pose = { la: [-14, -4], ra: [140, 170] };
  const pose: Pose = { la: [-14, -4], ra: [lerp(14, 140, hf), lerp(4, 170, hf)] };
  return (
    <Stage bg="#14262a" push={0.03} origin={[540, 1000]} text={t > w1 - 0.05 ? <OText x={540} y={330} size={110} scale={a} rot={-3} fill={C.turq}>TU YO DEL FUTURO</OText> : null}>
      <Floor bg="#14262a" />
      <g opacity={0.18}>
        {Array.from({ length: 12 }).map((_, i) => {
          const r = i * 0.5236 + t * 0.15;
          return <path key={i} d={`M 760 900 L ${760 + 1500 * Math.cos(r)} ${900 + 1500 * Math.sin(r)} L ${760 + 1500 * Math.cos(r + 0.2)} ${900 + 1500 * Math.sin(r + 0.2)} Z`} fill={C.turq} />;
        })}
      </g>
      <Nico uid="d16a" x={lerp(330, 400, hf)} y={1250} s={0.75} pose={pose} e={{ eyes: 'happy', mouth: 'bigsmile', look: [1, -0.3] }} />
      {t > w1 - 0.05 && (
        <g opacity={Math.min(1, f)}>
          <circle cx={760} cy={1000} r={260} fill={C.turq} opacity={0.12} />
          <Nico uid="d16b" x={lerp(780, 700, hf)} y={1250} s={0.85} flip pose={{ ...(hf > 0 ? HF : STAND_POWER), body: C.turq }} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
        </g>
      )}
      {hf >= 1 && t < w8 + 0.5 && <circle cx={550} cy={1250 - 0.8 * 400} r={60 + (t - w8) * 400} fill="none" stroke={C.yellow} strokeWidth={Math.max(0, 14 - (t - w8) * 30)} />}
      <Bubble x={780} y={640} k={t > w8 - 0.1 ? g : 0} txt="¡GRACIAS!" w={170} />
    </Stage>
  );
};

/* l17 ¿Qué dolor eliges hoy? Escríbelo en los comentarios. */
const D17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  const bub = usePop(wt(p, 4) - 0.05, 9);
  const kw = usePop(0.3);
  const wave = Math.sin(t * 7) * 14;
  return (
    <Stage bg={BG} push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={260} size={110} scale={a} fill="#fff">¿QUÉ DOLOR</OText>
        <OText x={540} y={390} size={130} scale={a} rot={-3} fill={C.turq}>ELIGES HOY?</OText>
        {t > tEnd + 0.6 && (
          <g transform={`translate(540 1460) scale(${logo})`}>
            <rect x={-330} y={-70} width={660} height={140} rx={70} fill={C.turq} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MODO ENFOQUE</text>
          </g>
        )}
      </g>
    }>
      <Floor bg={BG} />
      <Weight x={190} y={1180 + Math.sin(t * 3) * 6} s={0.6 * kw} col={C.turq} label="g" fs={70} />
      <Weight x={880} y={1150 + Math.sin(t * 3 + 1) * 6} s={1.1 * kw} col={C.red} label="T" fs={70} />
      <Nico uid="d17" x={540} y={1250} s={0.8} pose={{ la: [-30, -20], ra: [140 + wave, 170 + wave] }} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      <Bubble x={780} y={660} k={t > wt(p, 4) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17];

export const Ep6: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP6_DURATION;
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

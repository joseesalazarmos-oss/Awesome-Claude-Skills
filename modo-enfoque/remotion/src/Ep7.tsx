import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import timeline from './ep7_timeline.json';
import { C, FONT, Nico, OText, Pose, handPos, tw, usePop, useT } from './lib';
import { PHONE_POSE, Phone, STAND_POWER, STAND_SAD, Stage, lerp } from './Ep1';
import { Check, Cross, Flame, GRAY, walkPose } from './Ep3';
import { AlarmClock, Bubble, Floor } from './Ep6';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
type P = [number, number];
const LINES = timeline.lines as Line[];
export const EP7_DURATION = Math.ceil((timeline.duration + 1.6) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;
const SUN = '#FFB347';
const NIGHT = '#161a2c';
const DAWN = '#2d2240';
const BLUE = '#9fd0ff';

/* ---------- elementos ---------- */
const Bed: React.FC<{ messy?: number }> = ({ messy = 0 }) => {
  const m = messy;
  return (
    <g>
      <rect x={30} y={1000} width={44} height={300} rx={12} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
      <rect x={50} y={1200} width={480} height={40} fill="#6b4a33" stroke={C.ink} strokeWidth={7} />
      <rect x={60} y={1236} width={22} height={64} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
      <rect x={498} y={1236} width={22} height={64} fill="#6b4a33" stroke={C.ink} strokeWidth={6} />
      <rect x={56} y={1160} width={480} height={50} rx={20} fill="#e8e3f0" stroke={C.ink} strokeWidth={7} />
      <ellipse cx={140} cy={1150} rx={70} ry={28} fill="#fff" stroke={C.ink} strokeWidth={7} />
      <path d={`M 230 ${1110 - 30 * m} Q 300 ${1070 - 60 * m} 360 ${1110 - 10 * m} Q 420 ${1060 - 50 * m} 500 ${1100 - 30 * m} Q 545 ${1105 - 20 * m} 545 1140 V 1205 H 230 Q 210 1150 230 ${1110 - 30 * m} Z`} fill="#7c5cbf" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
};
const Gift: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-50} width={140} height={110} rx={10} fill={SUN} stroke={C.ink} strokeWidth={8} />
    <rect x={-80} y={-72} width={160} height={34} rx={8} fill={SUN} stroke={C.ink} strokeWidth={8} />
    <rect x={-12} y={-72} width={24} height={132} fill={C.red} stroke={C.ink} strokeWidth={6} />
    <path d="M 0 -72 Q -50 -120 -40 -80 Z M 0 -72 Q 50 -120 40 -80 Z" fill={C.red} stroke={C.ink} strokeWidth={6} />
    <circle cx={-40} cy={10} r={16} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
  </g>
);
const Sunrise: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <g>
    <rect width={1080} height={1920} fill={DAWN} />
    <rect width={1080} height={1920} fill="#ff9a62" opacity={0.55 * k} />
    <g opacity={0.25 * k}>
      {Array.from({ length: 14 }).map((_, i) => {
        const r = i * 0.4488 + t * 0.12;
        const cy = lerp(1400, 1060, k);
        return <path key={i} d={`M 540 ${cy} L ${540 + 1600 * Math.cos(r)} ${cy + 1600 * Math.sin(r)} L ${540 + 1600 * Math.cos(r + 0.18)} ${cy + 1600 * Math.sin(r + 0.18)} Z`} fill={C.yellow} />;
      })}
    </g>
    <circle cx={540} cy={lerp(1400, 1060, k)} r={180} fill={C.yellow} stroke={C.ink} strokeWidth={10} />
    <path d="M -40 1300 Q 300 1150 540 1180 Q 800 1200 1120 1300 V 1960 H -40 Z" fill="#3c2a4a" stroke={C.ink} strokeWidth={10} />
  </g>
);
const NotifCard: React.FC<{ y: number; k: number; col: string; txt: string; icon: React.ReactNode }> = ({ y, k, col, txt, icon }) =>
  k <= 0 ? null : (
    <g transform={`translate(540 ${y}) scale(${k})`}>
      <rect x={-260} y={-70} width={520} height={140} rx={26} fill="#fff" stroke={C.ink} strokeWidth={7} />
      <circle cx={-190} cy={0} r={44} fill={col} stroke={C.ink} strokeWidth={6} />
      <g transform="translate(-190 0)">{icon}</g>
      <text x={-120} y={4} fontFamily={FONT} fontSize={54} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{txt}</text>
      <circle cx={230} cy={-56} r={22} fill={C.red} stroke={C.ink} strokeWidth={5} />
    </g>
  );

/* ================== ESCENAS ================== */

/* l01 Suena la alarma. Y antes de abrir bien los ojos... ya tienes el celular en la mano. */
const F1: React.FC<SP> = (p) => {
  const { t } = useT();
  const w10 = wt(p, 10);
  const r = usePop(-0.05), c = usePop(w10 - 0.05, 9);
  const up = t > w10 - 0.2;
  const hp = handPos(PHONE_POSE);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[400, 1100]} text={
      !up ? <OText x={540} y={330} size={150} scale={r} rot={-3} fill={C.yellow}>¡RIIING!</OText>
        : <OText x={540} y={330} size={110} scale={c} rot={-3} fill={BLUE}>CELULAR EN MANO</OText>
    }>
      <Floor bg={NIGHT} />
      <rect x={720} y={560} width={260} height={260} rx={10} fill="#0e1530" stroke={C.ink} strokeWidth={9} />
      <path d="M 850 560 V 820 M 720 690 H 980" stroke={C.ink} strokeWidth={9} />
      <circle cx={920} cy={620} r={22} fill={C.paper} />
      <rect x={580} y={1160} width={140} height={140} rx={8} fill="#8a6244" stroke={C.ink} strokeWidth={7} />
      <AlarmClock x={650} y={1088} s={0.55} t={t} ring={!up} txt="6:30" />
      <Bed />
      {!up ? (
        <g>
          <Nico uid="f1a" x={330} y={1130} s={0.5} rot={-90} pose={{ legs: false }} e={{ eyes: t > wt(p, 2) ? 'tired' : 'closed', mouth: 'flat' }} />
          <path d="M 230 1070 H 500 Q 545 1070 545 1110 V 1205 H 230 Q 210 1130 230 1070 Z" fill="#7c5cbf" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        </g>
      ) : (
        <g>
          <circle cx={300} cy={960} r={150} fill={BLUE} opacity={0.18 + 0.05 * Math.sin(t * 9)} />
          <Nico uid="f1b" x={300} y={1180} s={0.62} pose={{ ...PHONE_POSE, legs: false }} e={{ eyes: 'tired', mouth: 'flat', look: [0, 0.6] }}
            front={<Phone x={(hp.l[0] + hp.r[0]) / 2} y={(hp.l[1] + hp.r[1]) / 2 - 30} s={0.9} screen />} />
          <path d="M 150 1150 H 500 Q 545 1150 545 1170 V 1205 H 150 Z" fill="#7c5cbf" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        </g>
      )}
    </Stage>
  );
};

/* l02 Mensajes. Noticias. Videos. Problemas de otros. */
const F2: React.FC<SP> = (p) => {
  const { t } = useT();
  const ks = [usePop(wt(p, 0) - 0.05), usePop(wt(p, 1) - 0.05), usePop(wt(p, 2) - 0.05), usePop(wt(p, 3) - 0.05)];
  const pr = usePop(wt(p, 3) - 0.05, 9);
  const shake = t > wt(p, 3) ? Math.sin(t * 40) * 4 : 0;
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 950]} text={t > wt(p, 3) - 0.05 ? <OText x={540} y={330} size={92} scale={pr} rot={-3} fill={C.red}>PROBLEMAS DE OTROS</OText> : null}>
      <rect width={1080} height={1920} fill={NIGHT} />
      <circle cx={540} cy={940} r={520} fill={BLUE} opacity={0.08} />
      <g transform={`translate(${shake} 0)`}>
        <rect x={210} y={500} width={660} height={900} rx={70} fill="#23252e" stroke={C.ink} strokeWidth={12} />
        <rect x={240} y={540} width={600} height={830} rx={44} fill="#2f3550" />
        <rect x={470} y={556} width={140} height={22} rx={11} fill="#11131a" />
        <NotifCard y={680} k={ks[0]} col={C.turq} txt="MENSAJES" icon={<path d="M -22 -14 H 22 V 12 H -4 L -16 22 V 12 H -22 Z" fill="#fff" stroke={C.ink} strokeWidth={4} />} />
        <NotifCard y={860} k={ks[1]} col={GRAY} txt="NOTICIAS" icon={<g><rect x={-20} y={-18} width={40} height={36} rx={4} fill="#fff" stroke={C.ink} strokeWidth={4} /><path d="M -12 -6 H 12 M -12 4 H 12" stroke={C.ink} strokeWidth={4} /></g>} />
        <NotifCard y={1040} k={ks[2]} col="#7b61ff" txt="VIDEOS" icon={<path d="M -10 -16 L 18 0 L -10 16 Z" fill="#fff" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />} />
        <NotifCard y={1220} k={ks[3]} col={C.red} txt="DRAMA" icon={<text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff" style={{ dominantBaseline: 'middle' }}>!</text>} />
      </g>
    </Stage>
  );
};

/* l03 Y en cinco minutos, tu mente ya no es tuya. */
const F3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.05, 9), b = usePop(wt(p, 6) - 0.05, 9);
  const fill = tw(t, 0, wt(p, 9), 0.2, 1);
  const n = Math.round(18 * fill);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1000]} text={
      t < wt(p, 6) - 0.05 ? (t > wt(p, 2) - 0.05 ? <OText x={540} y={330} size={140} scale={a} rot={-3} fill="#fff">5 MINUTOS</OText> : null)
        : <OText x={540} y={330} size={84} scale={b} rot={-3} fill={C.red}>TU MENTE YA NO ES TUYA</OText>
    }>
      <rect width={1080} height={1920} fill={NIGHT} />
      <g transform="translate(540 760)">
        <ellipse rx={380} ry={230} fill="#fff" stroke={C.ink} strokeWidth={10} />
        {Array.from({ length: n }).map((_, i) => {
          const a2 = i * 2.399 + t * (0.8 + (i % 3) * 0.4) * (i % 2 ? 1 : -1);
          const rr = 60 + (i * 37) % 230;
          const x = Math.cos(a2) * rr * 1.25, y = Math.sin(a2) * rr * 0.62;
          const kind = i % 4;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(0.8)`}>
              {kind === 0 && <path d="M -22 -14 H 22 V 12 H -4 L -16 22 V 12 H -22 Z" fill={C.turq} stroke={C.ink} strokeWidth={4} />}
              {kind === 1 && <circle r={18} fill={C.red} stroke={C.ink} strokeWidth={4} />}
              {kind === 2 && <path d="M -14 -18 L 20 0 L -14 18 Z" fill="#7b61ff" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />}
              {kind === 3 && <text x={0} y={2} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={C.red} stroke={C.ink} strokeWidth={6} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>!</text>}
            </g>
          );
        })}
      </g>
      <circle cx={600} cy={1040} r={22} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <circle cx={570} cy={1100} r={14} fill="#fff" stroke={C.ink} strokeWidth={5} />
      <Nico uid="f3" x={540} y={1560} s={1.1} pose={PHONE_POSE} e={{ eyes: fill > 0.7 ? 'closed' : 'tired', mouth: 'wobble', sweat: fill > 0.6, brows: 'sad' }} />
    </Stage>
  );
};

/* l04 Le regalaste tu mañana a gente que ni siquiera conoces. */
const F4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05, 9), q = usePop(wt(p, 7) - 0.05);
  const fly = tw(t, wt(p, 1), wt(p, 3) + 0.2, 0, 1);
  const gx = lerp(420, 830, fly), gy = lerp(1000, 900, fly) - Math.sin(fly * Math.PI) * 220;
  const crowd: [number, number, number][] = [[740, 1250, 0.5], [880, 1250, 0.55], [1010, 1250, 0.5], [810, 1170, 0.42], [950, 1170, 0.42]];
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={94} scale={a} rot={-3} fill={SUN}>REGALASTE TU MAÑANA</OText> : null}>
      <Floor bg={NIGHT} />
      {crowd.slice(3).concat(crowd.slice(0, 3)).map(([x, y, s], i) => (
        <g key={i}>
          <Nico uid={`f4c${i}`} x={x} y={y} s={s} flip pose={{ body: i < 2 ? '#5b6072' : GRAY }} e={{ eyes: 'closed', mouth: 'flat', brows: 'none' }} />
          {t > wt(p, 7) - 0.05 && <OText x={x} y={y - s * 560} size={60} scale={q} fill="#fff">?</OText>}
        </g>
      ))}
      <Nico uid="f4" x={260} y={1250} s={0.75} pose={fly > 0 ? { la: [-20, -10], ra: [80, 100] } : { la: [40, 100], ra: [-40, -100] }} e={{ eyes: fly > 0.8 ? 'sad' : 'open', mouth: fly > 0.8 ? 'frown' : 'flat', look: [1, 0] }} />
      <Gift x={fly > 0 ? gx : 270} y={fly > 0 ? gy : 1000} s={0.8} rot={fly * 40} />
    </Stage>
  );
};

/* l05 Y así empieza tu día: reaccionando. Apagando incendios. */
const F5: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w6 = wt(p, 6);
  const a = usePop(w5 - 0.05, 9), b = usePop(w6 - 0.05, 9);
  const fires: [number, number, number][] = [[w5 - 0.2, 180, 1290], [w5 + 0.3, 900, 1290], [w6 - 0.1, 760, 820], [w6 + 0.4, 300, 820]];
  const target = fires.filter((f) => t > f[0]).slice(-1)[0];
  const dir = target ? (target[1] < 540 ? -1 : 1) : 1;
  const spray = target && t > target[0] + 0.25;
  const pose: Pose = { la: [-20, -10], ra: [70 + (target && target[2] < 1000 ? 50 : 0), 80 + (target && target[2] < 1000 ? 50 : 0)] };
  const hp = handPos(pose);
  const hx = 540 + dir * hp.r[0] * 0.75, hy = 1250 + hp.r[1] * 0.75;
  return (
    <Stage bg="#2a1a1a" push={0.03} origin={[540, 1000]} text={
      t < w6 - 0.05 ? (t > w5 - 0.05 ? <OText x={540} y={330} size={130} scale={a} rot={-3} fill="#fff">REACCIONANDO</OText> : null)
        : <OText x={540} y={330} size={92} scale={b} rot={-3} fill={C.red}>APAGANDO INCENDIOS</OText>
    }>
      <Floor bg="#2a1a1a" />
      {fires.map(([at, x, y], i) => <Flame key={i} x={x} y={y} s={0.55 * tw(t, at, at + 0.3, 0, 1) * (target === fires[i] && spray ? 0.75 : 1)} t={t + i} />)}
      <Nico uid="f5" x={540} y={1250} s={0.75} flip={dir < 0} pose={pose} e={{ eyes: 'wide', mouth: 'grit', sweat: true, brows: 'sad' }}
        front={<g transform={`translate(${hp.r[0]} ${hp.r[1]})`}><rect x={-24} y={-20} width={48} height={110} rx={18} fill={C.red} stroke={C.ink} strokeWidth={6} /><path d="M 0 -20 L 30 -40" stroke={C.ink} strokeWidth={10} strokeLinecap="round" /></g>} />
      {spray && Array.from({ length: 8 }).map((_, i) => {
        const ph = (t * 3 + i / 8) % 1;
        return <circle key={i} cx={lerp(hx, target![1], ph)} cy={lerp(hy - 30, target![2] - 60, ph)} r={10 + ph * 30} fill="#fff" opacity={0.7 * (1 - ph)} />;
      })}
    </Stage>
  );
};

/* l06 Corriendo detrás del reloj. */
const F6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05, 9);
  const legs = Math.sin(t * 16);
  return (
    <Stage bg="#2a1a1a" push={0.03} origin={[540, 1000]} text={t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={120} scale={a} rot={-3} fill={C.red}>DETRÁS DEL RELOJ</OText> : null}>
      <Floor bg="#2a1a1a" />
      {Array.from({ length: 8 }).map((_, i) => {
        const x = ((i * 170 - t * 900) % 1360 + 1360) % 1360 - 140;
        return <line key={i} x1={x} y1={1340} x2={x + 80} y2={1340} stroke="#fff" strokeWidth={6} opacity={0.3} />;
      })}
      <g transform={`translate(780 ${1010 + Math.abs(Math.sin(t * 8)) * -20})`}>
        <path d={`M -50 150 L ${-50 + legs * 40} 280 M 50 150 L ${50 - legs * 40} 280`} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <circle r={170} fill={C.red} stroke={C.ink} strokeWidth={10} />
        <circle r={140} fill={C.paper} stroke={C.ink} strokeWidth={7} />
        <line x1={0} y1={0} x2={Math.cos(t * 6) * 100} y2={Math.sin(t * 6) * 100} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Math.cos(t * 0.8 - 1.5) * 70} y2={Math.sin(t * 0.8 - 1.5) * 70} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        <circle r={12} fill={C.ink} />
      </g>
      <Nico uid="f6" x={300} y={1240 + Math.abs(Math.sin(t * 8)) * -16} s={0.72} rot={10} pose={{ ...walkPose(t, 16, 40), la: [100, 150], ra: [60 + legs * 20, 100] }} e={{ eyes: 'wide', mouth: 'open', sweat: true, look: [1, 0] }} />
    </Stage>
  );
};

/* l07 Escucha esto. */
const F7: React.FC<SP> = () => {
  const k = usePop(0, 9);
  return (
    <Stage bg="#0c0d16" push={0.06} origin={[540, 1000]} text={<OText x={540} y={330} size={140} scale={k} rot={-3} fill={C.yellow}>ESCUCHA ESTO</OText>}>
      <rect width={1080} height={1920} fill="#0c0d16" />
      <path d="M 440 0 L 640 0 L 900 1320 L 180 1320 Z" fill="#fff" opacity={0.07} />
      <ellipse cx={540} cy={1310} rx={330} ry={44} fill="#fff" opacity={0.1} />
      <Nico uid="f7" x={540} y={1260} s={0.9} pose={{ la: [-14, -6], ra: [24, 4] }} e={{ eyes: 'determined', mouth: 'flat', look: [0, 0.1] }} />
    </Stage>
  );
};

/* l08 La primera hora del día marca el ritmo de todas las demás. */
const F8: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1), w5 = wt(p, 5);
  const a = usePop(w1 - 0.05, 9), b = usePop(w5 - 0.05, 9);
  const push = tw(t, w5 - 0.4, w5, 0, 1);
  const labels = ['1ª', '8', '9', '10', '11', '12', '13', '14'];
  return (
    <Stage bg={DAWN} push={0.03} origin={[540, 1000]} text={
      t < w5 - 0.05 ? (t > w1 - 0.05 ? <OText x={540} y={330} size={120} scale={a} fill={SUN}>LA PRIMERA HORA</OText> : null)
        : <OText x={540} y={330} size={130} scale={b} rot={-3} fill={SUN}>MARCA EL RITMO</OText>
    }>
      <Floor bg={DAWN} />
      {labels.map((lb, i) => {
        const w = 46 + i * 5, h = 170 + i * 26, x = 250 + i * 104;
        const a0 = w5 + i * 0.2;
        const ang = tw(t, a0, a0 + 0.3, 0, i === labels.length - 1 ? 84 : 58, (u) => u * u);
        return (
          <g key={i} transform={`rotate(${ang} ${x + w / 2} 1300)`}>
            <rect x={x - w / 2} y={1300 - h} width={w} height={h} rx={8} fill={i === 0 ? SUN : C.paper} stroke={C.ink} strokeWidth={7} />
            <text x={x} y={1300 - h + 34} textAnchor="middle" fontFamily={FONT} fontSize={i === 0 ? 34 : 30} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{lb}</text>
            {[0.45, 0.7].map((f, j) => <circle key={j} cx={x} cy={1300 - h * (1 - f)} r={7} fill={C.ink} />)}
          </g>
        );
      })}
      <Nico uid="f8" x={110} y={1250} s={0.55} pose={{ la: [-20, -10], ra: [lerp(30, 85, push), lerp(20, 92, push)] }} e={{ eyes: 'determined', mouth: 'smile', look: [1, 0] }} />
    </Stage>
  );
};

/* l09 Si la ganas... ganas el día. */
const F9: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05), b = usePop(wt(p, 3) - 0.05, 9);
  const k = tw(t, 0, wt(p, 5) + 0.4, 0, 1);
  return (
    <Stage bg={DAWN} push={0.03} origin={[540, 1000]} text={
      t < wt(p, 3) - 0.05 ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={120} scale={a} fill="#fff">SI LA GANAS...</OText> : null)
        : <OText x={540} y={330} size={140} scale={b} rot={-3} fill={C.yellow}>GANAS EL DÍA</OText>
    }>
      <Sunrise k={k} t={t} />
      <Nico uid="f9" x={540} y={1045} s={0.62} pose={t > wt(p, 3) - 0.1 ? STAND_POWER : {}} e={{ eyes: t > wt(p, 3) ? 'happy' : 'determined', mouth: t > wt(p, 3) ? 'bigsmile' : 'smile' }} />
    </Stage>
  );
};

/* l09b No necesitas despertarte a las cinco. Solo necesitas que tu primera hora sea tuya. */
const F9b: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w6 = wt(p, 6), w13 = wt(p, 13);
  const a = usePop(wt(p, 3) - 0.05), b = usePop(w6 - 0.05, 9), x = usePop(w5);
  const sweep = tw(t, wt(p, 9), w13, 0, 1);
  const ang = sweep * Math.PI * 2;
  const R = 220, cx = 470, cy = 840;
  const ex = cx + R * Math.sin(ang), ey = cy - R * Math.cos(ang);
  const alarmOut = tw(t, w6 - 0.1, w6 + 0.3, 0, 1);
  return (
    <Stage bg={DAWN} push={0.03} origin={[540, 1000]} text={
      t < w6 - 0.05 ? (t > wt(p, 3) - 0.05 ? <OText x={540} y={330} size={130} scale={a} fill="#fff">¿A LAS 5:00?</OText> : null)
        : <OText x={540} y={330} size={104} scale={b} rot={-3} fill={SUN}>SOLO QUE SEA TUYA</OText>
    }>
      <Floor bg={DAWN} />
      {alarmOut < 1 && (
        <g opacity={1 - alarmOut}>
          <AlarmClock x={470} y={840} s={1.5} t={t} ring={t < w5} txt="5:00" />
          {t > w5 && <Cross x={470} y={840} s={2.2 * x} />}
        </g>
      )}
      {t > w6 - 0.1 && (
        <g opacity={alarmOut}>
          <circle cx={cx} cy={cy} r={R + 20} fill={C.paper} stroke={C.ink} strokeWidth={10} />
          {sweep > 0 && <path d={`M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 ${sweep > 0.5 ? 1 : 0} 1 ${ex} ${ey} Z`} fill={SUN} stroke={C.ink} strokeWidth={6} />}
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={cx + Math.sin(i * 0.5236) * (R + 4)} y1={cy - Math.cos(i * 0.5236) * (R + 4)} x2={cx + Math.sin(i * 0.5236) * (R - 20)} y2={cy - Math.cos(i * 0.5236) * (R - 20)} stroke={C.ink} strokeWidth={6} />)}
          <circle cx={cx} cy={cy} r={14} fill={C.ink} />
          {t > w13 - 0.05 && <OText x={cx} y={cy + 20} size={96} scale={usePopLite(t, w13 - 0.05)} fill="#fff">TUYA</OText>}
        </g>
      )}
      <Nico uid="f9b" x={860} y={1250} s={0.62} pose={t > w13 ? STAND_POWER : { la: [-20, -10], ra: [20, 10] }} flip e={{ eyes: t > w13 ? 'happy' : 'open', mouth: t > w13 ? 'bigsmile' : 'flat', look: [-1, -0.5] }} />
    </Stage>
  );
};
const usePopLite = (t: number, at: number) => {
  const x = Math.max(0, t - at);
  return Math.min(1.08, 1 - Math.exp(-x * 9) * Math.cos(x * 14));
};

/* l10 Prueba esto: la primera hora, sin celular. */
const F10: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5);
  const a = usePop(-0.05), b = usePop(wt(p, 2) - 0.05, 9), no = usePop(w5 - 0.05, 9);
  const left = Math.max(0, 60 - Math.floor(Math.max(0, t - w5) * 3));
  return (
    <Stage bg={DAWN} push={0.03} origin={[540, 1000]} text={
      t < wt(p, 2) - 0.05 ? <OText x={540} y={330} size={130} scale={a} fill="#fff">PRUEBA ESTO</OText>
        : <OText x={540} y={330} size={96} scale={b} rot={-3} fill={SUN}>1 HORA SIN CELULAR</OText>
    }>
      <Floor bg={DAWN} />
      <Phone x={640} y={860} s={2.2} rot={6} screen />
      {t > w5 - 0.05 && (
        <g transform={`translate(640 860) scale(${no})`}>
          <circle r={230} fill="none" stroke={C.ink} strokeWidth={46} />
          <circle r={230} fill="none" stroke={C.red} strokeWidth={30} />
          <line x1={-162} y1={-162} x2={162} y2={162} stroke={C.ink} strokeWidth={46} />
          <line x1={-162} y1={-162} x2={162} y2={162} stroke={C.red} strokeWidth={30} />
        </g>
      )}
      {t > w5 && <OText x={640} y={1180} size={80} fill="#fff">{`${left}:00`}</OText>}
      <Nico uid="f10" x={200} y={1250} s={0.6} pose={{ la: [-20, -10], ra: [100, 130] }} e={{ eyes: 'determined', mouth: 'smile', look: [1, -0.4] }} />
    </Stage>
  );
};

/* l11 Tiende la cama. Toma un vaso de agua. Muévete diez minutos. */
const F11: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w8 = wt(p, 8);
  const ph = t < w3 - 0.1 ? 0 : t < w8 - 0.1 ? 1 : 2;
  const k0 = usePop(-0.05), k1 = usePop(w3 - 0.1), k2 = usePop(w8 - 0.1);
  const T: [string, number, number][] = [['TIENDE LA CAMA', k0, 116], ['UN VASO DE AGUA', k1, 108], ['MUÉVETE 10 MIN', k2, 116]];
  const tidy = tw(t, 0.2, wt(p, 2), 0, 1);
  const water = tw(t, w3, wt(p, 7) + 0.3, 0, 1);
  const jj = Math.abs(Math.sin(t * 7));
  return (
    <Stage bg={DAWN} push={0.02} origin={[540, 1000]} text={<OText x={540} y={330} size={T[ph][2]} scale={T[ph][1]} rot={-3} fill={SUN}>{T[ph][0]}</OText>}>
      <rect width={1080} height={1920} fill={DAWN} />
      <rect width={1080} height={1920} fill="#ff9a62" opacity={0.08 + 0.12 * ph} />
      <Floor bg="transparent" />
      {ph === 0 && (
        <g>
          <Bed messy={1 - tidy} />
          <Nico uid="f11a" x={760} y={1250} s={0.72} flip pose={{ la: [-90 + 20 * Math.sin(t * 6), -100], ra: [30, 10] }} e={{ eyes: 'determined', mouth: 'smile', look: [-1, 0.3] }} />
          {tidy >= 1 && <Check x={380} y={1020} s={1} col={SUN} />}
        </g>
      )}
      {ph === 1 && (
        <g>
          <g transform="translate(700 960)">
            <path d="M -90 -150 L 90 -150 L 70 150 L -70 150 Z" fill="#cfe6ff" fillOpacity={0.3} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
            <path d={`M ${-70 - 20 * (1 - water)} ${150 - 280 * water} L ${70 + 20 * (1 - water)} ${150 - 280 * water} L 70 150 L -70 150 Z`} fill="#5ab8ff" opacity={0.85} />
            <path d="M -60 -120 L -50 120" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
          </g>
          <Nico uid="f11b" x={330} y={1250} s={0.72} pose={{ la: [-20, -10], ra: [100, 130] }} e={{ eyes: 'happy', mouth: 'smile', look: [1, 0] }} />
          {water >= 1 && <Check x={820} y={760} s={1} col={SUN} />}
        </g>
      )}
      {ph === 2 && (
        <g>
          <Nico uid="f11c" x={540} y={1250 - jj * 30} s={0.8} pose={{ la: [-30 - 130 * jj, -30 - 140 * jj], ra: [30 + 130 * jj, 30 + 140 * jj], ll: [-8 - 18 * jj, 0], rl: [8 + 18 * jj, 0] }} e={{ eyes: 'happy', mouth: 'bigsmile', sweat: true }} />
          <OText x={880} y={760} size={80} fill="#fff">{`${10 - Math.min(9, Math.floor(Math.max(0, t - w8) * 3))}:00`}</OText>
        </g>
      )}
    </Stage>
  );
};

/* l12 Escribe las tres cosas más importantes de hoy. */
const F12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.05, 9);
  const items = [wt(p, 2), wt(p, 4), wt(p, 6)];
  const pen = items.map((w) => tw(t, w, w + 0.7, 0, 1));
  const cur = pen.findIndex((v) => v < 1);
  const py = 760 + (cur < 0 ? 2 : cur) * 170;
  const px = 300 + 360 * (cur < 0 ? 1 : pen[cur]);
  return (
    <Stage bg={DAWN} push={0.03} origin={[540, 1000]} text={t > wt(p, 2) - 0.05 ? <OText x={540} y={330} size={110} scale={a} rot={-3} fill={SUN}>TUS 3 PRIORIDADES</OText> : null}>
      <rect width={1080} height={1920} fill={DAWN} />
      <g transform="rotate(-3 470 960)">
        <rect x={150} y={560} width={640} height={720} rx={18} fill={C.paper} stroke={C.ink} strokeWidth={10} />
        <line x1={230} y1={560} x2={230} y2={1280} stroke={C.red} strokeWidth={5} opacity={0.6} />
        <text x={470} y={640} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={C.ink} style={{ dominantBaseline: 'middle' }}>HOY</text>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <text x={250} y={760 + i * 170} fontFamily={FONT} fontSize={64} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{i + 1}.</text>
            <path d={`M 310 ${760 + i * 170} q 30 -26 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0`} stroke="#2f6fd0" strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - pen[i])} />
          </g>
        ))}
        {t > items[0] - 0.3 && (
          <g transform={`translate(${px} ${py - 60}) rotate(30)`}>
            <rect x={-12} y={-80} width={24} height={130} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
            <path d="M -12 50 L 0 80 L 12 50 Z" fill={C.skin} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          </g>
        )}
      </g>
      <Nico uid="f12" x={920} y={1260} s={0.55} flip pose={{ la: [-20, -10], ra: [20, 10] }} e={{ eyes: 'determined', mouth: 'smile', look: [-1, -0.2] }} />
    </Stage>
  );
};

/* l13 Y haz la primera... antes de que el mundo despierte. */
const F13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(wt(p, 4) - 0.05, 9), ck = usePop(wt(p, 3));
  const bld: [number, number, number][] = [[0, 180, 820], [170, 200, 700], [620, 190, 760], [800, 280, 900]];
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1000]} text={
      t < wt(p, 4) - 0.05 ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={130} scale={a} rot={-3} fill={SUN}>HAZ LA PRIMERA</OText> : null)
        : <OText x={540} y={330} size={92} scale={b} rot={-3} fill={SUN}>ANTES QUE EL MUNDO</OText>
    }>
      <rect width={1080} height={1920} fill="#1a1f3a" />
      <rect y={900} width={1080} height={500} fill="#ff9a62" opacity={0.18} />
      {bld.map(([x, w, top], i) => (
        <g key={i}>
          <rect x={x} y={top} width={w} height={1400 - top} fill="#232842" stroke={C.ink} strokeWidth={8} />
          {Array.from({ length: 12 }).map((_, j) => <rect key={j} x={x + 26 + (j % 3) * (w - 60) / 2.4} y={top + 40 + Math.floor(j / 3) * 110} width={34} height={50} fill="#11142a" stroke={C.ink} strokeWidth={4} />)}
          <OText x={x + w / 2 + Math.sin(t * 2 + i) * 6} y={top - 50 - ((t * 30 + i * 20) % 40)} size={44} fill="#fff" opacity={0.7}>z</OText>
        </g>
      ))}
      <rect x={390} y={620} width={220} height={780} fill="#2d3354" stroke={C.ink} strokeWidth={8} />
      <rect x={420} y={760} width={160} height={200} fill={C.yellow} stroke={C.ink} strokeWidth={7} />
      <rect x={420} y={760} width={160} height={200} fill="#fff" opacity={0.25 + 0.1 * Math.sin(t * 4)} />
      <Nico uid="f13" x={500} y={950} s={0.3} pose={{ la: [-30, 60], ra: [40, 90] }} e={{ eyes: 'determined', mouth: 'smile' }} />
      <rect x={430} y={915} width={140} height={14} fill="#6b4a33" stroke={C.ink} strokeWidth={4} />
      {t > wt(p, 3) && (
        <g transform={`translate(760 640) scale(${ck})`}>
          <rect x={-120} y={-60} width={240} height={120} rx={20} fill={C.paper} stroke={C.ink} strokeWidth={8} />
          <text x={-40} y={4} textAnchor="middle" fontFamily={FONT} fontSize={60} fill={C.ink} style={{ dominantBaseline: 'middle' }}>1.</text>
          <Check x={40} y={0} s={0.9} col={SUN} />
        </g>
      )}
    </Stage>
  );
};

/* l14 No es magia. Es dirección. */
const F14: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3);
  const a = usePop(-0.05), b = usePop(w3 - 0.05, 9), x = usePop(wt(p, 2));
  const lock = tw(t, w3 - 0.2, w3 + 0.6, 0, 1);
  const spin = t * 400 * (1 - lock) + lerp(0, 45, lock);
  return (
    <Stage bg={DAWN} push={0.03} origin={[540, 1000]} text={
      t < w3 - 0.05 ? <OText x={540} y={330} size={130} scale={a} fill="#fff">NO ES MAGIA</OText>
        : <OText x={540} y={330} size={130} scale={b} rot={-3} fill={SUN}>ES DIRECCIÓN</OText>
    }>
      <Floor bg={DAWN} />
      {t < w3 + 0.3 && (
        <g opacity={1 - tw(t, w3, w3 + 0.3, 0, 1)}>
          <g transform="translate(250 760) rotate(-30)">
            <rect x={-14} y={-120} width={28} height={240} rx={8} fill="#2a2f40" stroke={C.ink} strokeWidth={7} />
            <rect x={-14} y={-120} width={28} height={50} rx={8} fill="#fff" stroke={C.ink} strokeWidth={7} />
            <path d="M 0 -170 l 10 24 l 26 2 l -20 16 l 6 26 l -22 -14 l -22 14 l 6 -26 l -20 -16 l 26 -2 Z" fill={C.yellow} stroke={C.ink} strokeWidth={5} />
          </g>
          {t > wt(p, 2) && <Cross x={250} y={760} s={1.8 * x} />}
        </g>
      )}
      <g transform="translate(640 880)">
        <circle r={230} fill={C.paper} stroke={C.ink} strokeWidth={12} />
        <circle r={200} fill="none" stroke={C.ink} strokeWidth={4} opacity={0.4} />
        {['N', 'E', 'S', 'O'].map((d, i) => <text key={d} x={Math.sin(i * Math.PI / 2) * 160} y={-Math.cos(i * Math.PI / 2) * 160} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{d}</text>)}
        <g transform={`rotate(${spin})`}>
          <path d="M 0 -150 L 26 0 L -26 0 Z" fill={SUN} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 0 150 L 26 0 L -26 0 Z" fill="#9aa0ad" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <circle r={16} fill={C.ink} />
      </g>
      <Nico uid="f14" x={240} y={1250} s={0.6} pose={lock > 0.5 ? { la: [-20, -10], ra: [110, 120] } : STAND_SAD} e={{ eyes: lock > 0.5 ? 'determined' : 'open', mouth: lock > 0.5 ? 'smile' : 'flat', look: [1, -0.4] }} />
    </Stage>
  );
};

/* l15 Tú decides hacia dónde va tu día... antes de que el día decida por ti. */
const F15: React.FC<SP> = (p) => {
  const { t } = useT();
  const w7 = wt(p, 7);
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(w7 - 0.05, 9);
  const turn = Math.sin(t * 1.6) * 30;
  return (
    <Stage bg={DAWN} push={0.03} origin={[540, 1000]} text={
      t < w7 - 0.05 ? (t > wt(p, 1) - 0.05 ? <OText x={540} y={330} size={150} scale={a} rot={-3} fill={SUN}>TÚ DECIDES</OText> : null)
        : <OText x={540} y={330} size={84} scale={b} rot={-3} fill="#fff">ANTES QUE EL DÍA DECIDA</OText>
    }>
      <Sunrise k={0.6} t={t} />
      <path d="M 540 1300 L 470 1960 M 540 1300 L 610 1960" stroke="#fff" strokeWidth={8} opacity={0.3} />
      <Nico uid="f15" x={540} y={1230} s={0.8} pose={{ la: [-60, -110], ra: [60, 110] }} e={{ eyes: 'determined', mouth: 'smile', brows: 'angry' }} />
      <g transform={`translate(540 1215) scale(0.8) rotate(${turn})`}>
        {Array.from({ length: 8 }).map((_, i) => {
          const r = (i * Math.PI) / 4;
          return <g key={i}><line x1={0} y1={0} x2={Math.cos(r) * 230} y2={Math.sin(r) * 230} stroke={C.ink} strokeWidth={20} strokeLinecap="round" /><line x1={0} y1={0} x2={Math.cos(r) * 230} y2={Math.sin(r) * 230} stroke="#a0703f" strokeWidth={10} strokeLinecap="round" /></g>;
        })}
        <circle r={170} fill="none" stroke={C.ink} strokeWidth={36} />
        <circle r={170} fill="none" stroke="#a0703f" strokeWidth={22} />
        <circle r={40} fill="#a0703f" stroke={C.ink} strokeWidth={8} />
      </g>
    </Stage>
  );
};

/* l16 Mañana, gana tu primera hora. */
const F16: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05), b = usePop(wt(p, 3) - 0.05, 9);
  const k = tw(t, 0, 2.2, 0.3, 1);
  return (
    <Stage bg={DAWN} push={0.04} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 1) - 0.05 && <OText x={540} y={270} size={100} scale={a} fill="#fff">GANA TU</OText>}
        {t > wt(p, 3) - 0.05 && <OText x={540} y={400} size={140} scale={b} rot={-3} fill={C.yellow}>PRIMERA HORA</OText>}
      </g>
    }>
      <Sunrise k={k} t={t} />
      <Nico uid="f16" x={540} y={1045} s={0.62} pose={STAND_POWER} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
    </Stage>
  );
};

/* l17 ¿Qué vas a hacer en tu primera hora? Escríbelo en los comentarios. */
const F17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  const bub = usePop(wt(p, 8) - 0.05, 9);
  const wave = Math.sin(t * 7) * 14;
  return (
    <Stage bg={DAWN} push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={260} size={96} scale={a} fill="#fff">¿QUÉ HARÁS EN TU</OText>
        <OText x={540} y={390} size={130} scale={a} rot={-3} fill={SUN}>PRIMERA HORA?</OText>
        {t > tEnd + 0.6 && (
          <g transform={`translate(540 1460) scale(${logo})`}>
            <rect x={-330} y={-70} width={660} height={140} rx={70} fill={SUN} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MODO ENFOQUE</text>
          </g>
        )}
      </g>
    }>
      <Sunrise k={1} t={t} />
      <Nico uid="f17" x={540} y={1045} s={0.62} pose={{ la: [-30, -20], ra: [140 + wave, 170 + wave] }} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      <Bubble x={800} y={560} k={t > wt(p, 8) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [F1, F2, F3, F4, F5, F6, F7, F8, F9, F9b, F10, F11, F12, F13, F14, F15, F16, F17];

export const Ep7: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP7_DURATION;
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

import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import timeline from './ep3_timeline.json';
import { C, FONT, Head, Nico, OText, Pose, easeIn, tw, usePop, useT } from './lib';
import { HIPS_POSE, NicoPlank, PHONE_POSE, Phone, STAND_POWER, STAND_SAD, Stage, lerp, lerpPose } from './Ep1';
import { LivingRoom, SofaBack, SofaFront } from './Ep2';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
const LINES = timeline.lines as Line[];
export const EP3_DURATION = Math.ceil((timeline.duration + 1.6) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;
export const ORANGE = '#FF8A3D';
export const GRAY = '#8a90a2';

/* ---------- piezas ---------- */
export const Battery: React.FC<{ x: number; y: number; level: number; s?: number }> = ({ x, y, level, s = 1 }) => {
  const lv = Math.max(0, Math.min(1, level));
  const col = lv > 0.6 ? C.turq : lv > 0.3 ? C.yellow : C.red;
  const H = 230;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-34} y={-H / 2 - 30} width={68} height={34} rx={10} fill="#2a2f40" stroke={C.ink} strokeWidth={8} />
      <rect x={-75} y={-H / 2} width={150} height={H} rx={24} fill="#0f1220" stroke={C.ink} strokeWidth={10} />
      <rect x={-60} y={H / 2 - 15 - (H - 30) * lv} width={120} height={(H - 30) * lv} rx={12} fill={col} />
      <text x={0} y={H / 2 + 52} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{`${Math.round(lv * 100)}%`}</text>
    </g>
  );
};

export const Flame: React.FC<{ x: number; y: number; s: number; t: number; color?: string }> = ({ x, y, s, t, color = ORANGE }) => {
  if (s <= 0.01) return null;
  const w = Math.sin(t * 13) * 6, w2 = Math.cos(t * 17) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-60} r={170} fill={color} opacity={0.16} />
      <path d={`M 0 -${200 + w} C ${70 + w2} -120 90 -40 60 0 Q 0 40 -60 0 C -90 -40 ${-60 + w} -110 0 -${200 + w}`} fill={color} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M 0 -${120 + w2} C 35 -70 45 -25 28 -5 Q 0 12 -28 -5 C -45 -25 -30 -70 0 -${120 + w2}`} fill={C.yellow} />
    </g>
  );
};

const Ember: React.FC<{ x: number; y: number; s?: number; t: number; glow?: number }> = ({ x, y, s = 1, t, glow = 1 }) => {
  const pulse = 0.75 + 0.25 * Math.sin(t * 3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={-20} rx={260} ry={170} fill={ORANGE} opacity={0.14 * glow * pulse} />
      <ellipse cx={0} cy={-10} rx={150} ry={90} fill={ORANGE} opacity={0.16 * glow * pulse} />
      {[[-60, 0, 62, 40], [55, 2, 58, 38], [0, -32, 60, 40]].map(([cx, cy, rx, ry], i) => (
        <g key={i}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#2b2230" stroke={C.ink} strokeWidth={8} />
          <path d={`M ${cx - rx * 0.6} ${cy - 4} q ${rx * 0.3} -14 ${rx * 0.55} 2 t ${rx * 0.55} -6`} stroke={ORANGE} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * pulse * glow} />
        </g>
      ))}
    </g>
  );
};

export const Cloud: React.FC<{ x: number; y: number; t: number; rain?: boolean }> = ({ x, y, t, rain = true }) => (
  <g transform={`translate(${x} ${y})`}>
    {rain && Array.from({ length: 9 }).map((_, i) => {
      const q = (t * 1.6 + i * 0.37) % 1;
      return <line key={i} x1={-110 + i * 28} y1={40 + q * 260} x2={-116 + i * 28} y2={70 + q * 260} stroke="#7fa7d8" strokeWidth={7} strokeLinecap="round" opacity={1 - q} />;
    })}
    <path d="M -150 40 Q -190 -10 -130 -40 Q -110 -110 -30 -90 Q 20 -140 90 -90 Q 170 -90 160 -20 Q 200 30 140 40 Z" fill="#5a6378" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
  </g>
);

export const walkPose = (t: number, sp = 9, amp = 26): Pose => {
  const sw = Math.sin(t * sp);
  return { la: [-10 - sw * 18, -4], ra: [10 + sw * 18, 4], ll: [-4 + sw * amp, sw > 0 ? 0 : -sw * 20], rl: [4 - sw * amp, sw < 0 ? 0 : sw * 20] };
};

export const Check: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = C.turq }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M -26 2 L -8 20 L 28 -22" stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
export const Cross: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = C.red }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" />
);

/* gráfico de progreso: x 150..930, y 1250 (base) .. 560 (tope) */
const GX0 = 150, GX1 = 930, GY0 = 1250, GY1 = 560;
const Axes: React.FC<{ labels?: [number, string][] }> = ({ labels = [] }) => (
  <g>
    <path d={`M ${GX0} ${GY1 - 30} V ${GY0} H ${GX1 + 30}`} stroke="#d9dde8" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M ${GX1 + 30} ${GY0} l -22 -16 M ${GX1 + 30} ${GY0} l -22 16 M ${GX0} ${GY1 - 30} l -16 22 M ${GX0} ${GY1 - 30} l 16 22`} stroke="#d9dde8" strokeWidth={10} strokeLinecap="round" />
    {labels.map(([x, s], i) => (
      <g key={i}>
        <line x1={x} y1={GY0 - 14} x2={x} y2={GY0 + 14} stroke="#d9dde8" strokeWidth={8} />
        <text x={x} y={GY0 + 60} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#d9dde8" style={{ dominantBaseline: 'middle' }}>{s}</text>
      </g>
    ))}
  </g>
);
const curvePath = (f: (u: number) => number, u1: number, n = 60) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const u = (u1 * i) / n;
    d += `${i ? 'L' : 'M'} ${lerp(GX0, GX1, u).toFixed(1)} ${lerp(GY0, GY1, f(u)).toFixed(1)} `;
  }
  return d;
};

/* ---------- escenas ---------- */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.3), b = usePop(-0.15);
  const lv = tw(t, 0.2, 2.3, 1, 0.1, easeIn);
  const k = tw(t, 0.6, 2.3, 0, 1);
  return (
    <Stage bg="#1d2033" push={0.05} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={290} size={110} rot={-3} scale={a} fill="#fff">LA MOTIVACIÓN</OText>
        <OText x={540} y={430} size={150} rot={-3} scale={b} fill={C.yellow}>SE ACABA.</OText>
      </g>
    }>
      <rect width={1080} height={1920} fill="#1d2033" />
      <rect y={1460} width={1080} height={460} fill="#15182a" />
      <Nico uid="s1" x={430} y={1240} s={1.0} pose={lerpPose(STAND_POWER, STAND_SAD, k)}
        e={lv > 0.45 ? { eyes: 'determined', mouth: 'bigsmile', brows: 'angry' } : { eyes: 'tired', mouth: 'frown', brows: 'sad', look: [0.5, 0.6] }} />
      <Battery x={820} y={900} level={lv} />
    </Stage>
  );
};

const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const b = [wt(p, 1), wt(p, 6), wt(p, 12)];
  const i = t >= b[2] - 0.1 ? 2 : t >= b[1] - 0.1 ? 1 : 0;
  const pop = usePop(b[i] - 0.1);
  const day = ['LUNES', 'MIÉRCOLES', 'VIERNES'][i];
  const col = [C.turq, C.yellow, C.red][i];
  const lv = [1, 0.5, 0.06][i];
  const hop = i === 0 ? Math.abs(Math.sin(t * 7)) * 30 : 0;
  return (
    <Stage bg="#251f3a" push={0.02} origin={[540, 1000]} text={
      <OText x={540} y={330} size={150} rot={-3} scale={pop} fill={col}>{day}</OText>
    }>
      {i < 2 ? (
        <g>
          <rect width={1080} height={1920} fill={i === 0 ? '#1f3340' : '#2a2a3a'} />
          <rect y={1460} width={1080} height={460} fill="rgba(0,0,0,0.25)" />
          <Nico uid={`s2${i}`} x={430} y={1240 - hop} s={1.0} pose={i === 0 ? STAND_POWER : STAND_SAD}
            e={i === 0 ? { eyes: 'happy', mouth: 'bigsmile', blush: true } : { eyes: 'tired', mouth: 'flat', look: [0.4, 0.3] }} />
        </g>
      ) : (
        <g>
          <LivingRoom />
          <SofaBack />
          <Nico uid="s22" x={460} y={1300} s={1.0} pose={{ ...PHONE_POSE, legs: false }}
            e={{ eyes: 'tired', mouth: 'flat', look: [0, 0.9], glow: 0.7 }} hold={<Phone x={0} y={-168} />} />
          <SofaFront />
        </g>
      )}
      <Battery x={850} y={880} level={lv} s={0.9} />
    </Stage>
  );
};

const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const q = usePop(wt(p, 4) - 0.05);
  return (
    <Stage bg="#1b1e2b" push={0.06} origin={[540, 1000]} text={
      t > wt(p, 4) - 0.05 ? (
        <g transform={`translate(540 330) scale(${q})`}>
          <path d="M -380 -110 H 380 Q 420 -110 420 -70 V 70 Q 420 110 380 110 H -380 Q -420 110 -420 70 V -70 Q -420 -110 -380 -110 Z" fill="#fff" stroke={C.ink} strokeWidth={10} />
          <circle cx={-60} cy={150} r={26} fill="#fff" stroke={C.ink} strokeWidth={8} />
          <circle cx={-30} cy={205} r={15} fill="#fff" stroke={C.ink} strokeWidth={7} />
          <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={C.ink} style={{ dominantBaseline: 'middle' }}>¿EL PROBLEMA SOY YO?</text>
        </g>
      ) : null
    }>
      <rect width={1080} height={1920} fill="#1b1e2b" />
      <rect y={1460} width={1080} height={460} fill="#141622" />
      <Cloud x={540} y={640} t={t} />
      <Nico uid="s3" x={540} y={1250} s={1.0} pose={STAND_SAD} e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', look: [0, 0.8], tear: tw(t, 1.2, 2.2, 0, 1) }} />
    </Stage>
  );
};

const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const f1 = usePop(wt(p, 5) - 0.05), f2 = usePop(wt(p, 7) - 0.05);
  const runners = [
    { x0: 1250, v: -430, y: 1140, s: 0.7, ph: 0 },
    { x0: 1650, v: -470, y: 1180, s: 0.75, ph: 1.3 },
  ];
  return (
    <Stage bg="#22263a" push={0.03} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 5) - 0.05 && t < wt(p, 7) - 0.05 && <OText x={540} y={330} size={92} scale={f1} rot={-3} fill={C.yellow}>A ELLOS LES SALE FÁCIL</OText>}
        {t >= wt(p, 7) - 0.05 && (
          <g>
            <OText x={540} y={290} size={100} scale={f2} fill="#fff">"NO NACÍ</OText>
            <OText x={540} y={410} size={110} scale={f2} rot={-3} fill={GRAY}>DISCIPLINADO"</OText>
          </g>
        )}
      </g>
    }>
      <rect width={1080} height={1920} fill="#22263a" />
      <rect y={1300} width={1080} height={620} fill="#1a1d2e" />
      {runners.map((r, i) => {
        const x = r.x0 + r.v * t;
        return (
          <Nico key={i} uid={`s4r${i}`} x={x} y={r.y} s={r.s} flip pose={{ ...walkPose(t + r.ph, 11, 30), body: GRAY }}
            e={{ eyes: 'happy', mouth: 'bigsmile' }} />
        );
      })}
      <Nico uid="s4" x={250} y={1300} s={1.0} pose={STAND_SAD} e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', look: [1, 0.1] }} />
    </Stage>
  );
};

const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05), b = usePop(wt(p, 3) - 0.05, 9);
  const wob = Math.sin(t * 6) * 8;
  const x = 380 + Math.min(1, t / 2.2) * 260;
  const sw = Math.sin(t * 6);
  return (
    <Stage bg="#1f3340" push={0.04} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 1) - 0.05 && <OText x={540} y={290} size={120} scale={a} fill="#fff">NADIE NACE</OText>}
        {t > wt(p, 3) - 0.05 && <OText x={540} y={430} size={130} scale={b} rot={-3} fill={C.turq}>DISCIPLINADO.</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#1f3340" />
      <rect y={1300} width={1080} height={620} fill="#18293a" />
      {/* primeros pasos: un Nico bebé tambaleándose */}
      <Nico uid="s5" x={x} y={1290} s={0.62} rot={wob}
        pose={{ la: [-120, -110], ra: [120, 110], ll: [-10 + sw * 14, 0], rl: [10 - sw * 14, 0] }}
        e={{ eyes: 'wide', mouth: 'o', brows: 'up', blush: true }} />
      {[0, 1, 2].map((k) => <ellipse key={k} cx={300 + k * 90} cy={1300} rx={22} ry={8} fill="#fff" opacity={0.15} />)}
      <OText x={560} y={860} size={60} fill={C.yellow} opacity={tw(t, 1.2, 1.5, 0, 1)}>SE ENTRENA</OText>
    </Stage>
  );
};

const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const ign = wt(p, 6), dies = wt(p, 10);
  const big = tw(t, ign - 0.15, ign + 0.15, 0, 1.6, easeIn);
  const s = t < dies - 0.6 ? big : tw(t, dies - 0.6, dies + 0.4, 1.6, 0);
  const ch = usePop(wt(p, 5) - 0.05);
  return (
    <Stage bg="#14121f" push={0.05} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 5) - 0.05 && <OText x={540} y={330} size={160} scale={ch} rot={-3} fill={C.yellow}>CHISPA</OText>}
        <OText x={540} y={1300} size={62} fill={C.yellow} opacity={tw(t, 0.2, 0.5, 0, 1)}>= MOTIVACIÓN</OText>
      </g>
    }>
      <rect width={1080} height={1920} fill="#14121f" />
      {/* cerilla */}
      <g transform="translate(540 1120) rotate(-8)">
        <rect x={-14} y={-10} width={28} height={190} rx={10} fill="#d9b07a" stroke={C.ink} strokeWidth={7} />
        <ellipse cx={0} cy={-14} rx={24} ry={30} fill={s > 0.05 ? '#5a2a20' : '#3b2f2f'} stroke={C.ink} strokeWidth={7} />
      </g>
      {t > ign - 0.15 && t < ign + 0.3 && Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2, r = 60 + (t - ign + 0.15) * 900;
        return <circle key={i} cx={540 + Math.cos(a) * r} cy={1080 + Math.sin(a) * r} r={10} fill={C.yellow} />;
      })}
      <Flame x={535} y={1100} s={s} t={t} />
      {t > dies - 0.2 && [0, 1, 2].map((k) => {
        const q = Math.max(0, Math.min(1, (t - dies + 0.2 - k * 0.25) / 1.6));
        return <circle key={k} cx={540 + Math.sin(q * 6 + k) * 30} cy={1080 - q * 380} r={22 + q * 40} fill="#8a8f9f" opacity={0.45 * (1 - q)} />;
      })}
    </Stage>
  );
};

const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const br = usePop(wt(p, 5) - 0.05);
  const warm = tw(t, 0, 1.2, 0, 1);
  return (
    <Stage bg="#1c1420" push={0.04} origin={[540, 1100]} text={
      <g>
        {t > wt(p, 5) - 0.05 && <OText x={540} y={330} size={160} scale={br} rot={-3} fill={ORANGE}>BRASA</OText>}
        <OText x={540} y={470} size={62} fill={ORANGE} opacity={tw(t, 0.2, 0.5, 0, 1)}>= DISCIPLINA</OText>
      </g>
    }>
      <rect width={1080} height={1920} fill="#1c1420" />
      <rect y={1300} width={1080} height={620} fill="#150f18" />
      <ellipse cx={420} cy={1260} rx={520} ry={260} fill={ORANGE} opacity={0.08 * warm} />
      <Ember x={400} y={1270} s={1.35} t={t} glow={warm} />
      <Nico uid="s7" x={800} y={1290} s={0.95} flip pose={{ la: [-60, -70], ra: [60, 70] }}
        e={{ eyes: 'happy', mouth: 'smile', blush: true, glow: 0.4 * warm, glowColor: ORANGE }} />
    </Stage>
  );
};

const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const q = usePop(wt(p, 3) - 0.1, 12);
  const lean = tw(t, 0, 0.6, 0, 1);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1080} height={1920}>
        <g transform={`translate(${lerp(1300, 620, lean)} 980) scale(2.2) rotate(${-10 + 10 * lean})`}>
          <Head uid="s8" e={{ eyes: 'determined', mouth: 'smirk', brows: 'up', look: [-0.6, 0] }} />
        </g>
        {t > wt(p, 3) - 0.1 && (
          <g>
            <OText x={540} y={300} size={96} scale={q} fill="#fff">LO QUE NADIE</OText>
            <OText x={540} y={420} size={120} scale={q} rot={-3} fill={C.turq}>TE CUENTA</OText>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const pc = usePop(wt(p, 2) - 0.05, 9);
  const no = usePop(wt(p, 7) - 0.05);
  return (
    <Stage bg="#1d2238" push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={320} size={190} scale={pc} rot={-4} fill={C.yellow}>+1%</OText>
        {t > wt(p, 7) - 0.05 && <OText x={540} y={540} size={84} scale={no} rot={3} fill={C.red}>NO SE NOTA</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#1d2238" />
      <rect y={1300} width={1080} height={620} fill="#161a2c" />
      <Nico uid="s9a" x={300} y={1250} s={0.85} pose={HIPS_POSE} e={{ eyes: 'open', mouth: 'flat' }} />
      <Nico uid="s9b" x={780} y={1250} s={0.86} pose={HIPS_POSE} e={{ eyes: 'open', mouth: 'flat', blink: t > 2.0 && t < 2.12 ? 1 : 0 }} />
      <OText x={540} y={1000} size={110} fill="#d9dde8">=</OText>
      <OText x={300} y={720} size={56} fill="#d9dde8">DÍA 1</OText>
      <OText x={780} y={720} size={56} fill={C.yellow}>DÍA 2</OText>
    </Stage>
  );
};

const growth = (u: number) => (Math.pow(1.01, u * 365) - 1) / 36.8;

const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const sem = usePop(wt(p, 3) - 0.05), mes = usePop(wt(p, 7) - 0.05);
  const u = tw(t, 0, p.L.end - p.s0, 0.0, 0.09) + (t > wt(p, 7) - 0.1 ? tw(t, wt(p, 7) - 0.1, wt(p, 7) + 0.3, 0, 0.0) : 0);
  // escala lineal donde un mes = 0.083 del año; el eje muestra 4 meses para que se vea "plano"
  const fx = (v: number) => growth(v) * 0.6;
  const U = Math.min(1, u * 3);
  const xW = lerp(GX0, GX1, (7 / 365) * 3), xM = lerp(GX0, GX1, (30 / 365) * 3);
  return (
    <Stage bg="#1d2238" push={0.02} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 3) - 0.05 && <OText x={340} y={1120} size={54} scale={sem} fill="#fff">1 SEMANA</OText>}
        {t > wt(p, 7) - 0.05 && <OText x={430} y={1000} size={60} scale={mes} fill="#fff">1 MES</OText>}
        <OText x={540} y={330} size={110} rot={-3} fill={GRAY} opacity={tw(t, 0.1, 0.4, 0, 1)}>...NADA</OText>
      </g>
    }>
      <rect width={1080} height={1920} fill="#1d2238" />
      <Axes />
      <path d={curvePath((v) => fx(v / 3), U)} stroke={C.turq} strokeWidth={14} fill="none" strokeLinecap="round" />
      {t > wt(p, 3) - 0.05 && <circle cx={xW} cy={lerp(GY0, GY1, fx(7 / 365))} r={16} fill="#fff" stroke={C.ink} strokeWidth={6} />}
      {t > wt(p, 7) - 0.05 && <circle cx={xM} cy={lerp(GY0, GY1, fx(30 / 365))} r={16} fill="#fff" stroke={C.ink} strokeWidth={6} />}
      <Nico uid="s10" x={830} y={1250} s={0.55} pose={HIPS_POSE} e={{ eyes: 'tired', mouth: 'flat', look: [-0.8, 0.3] }} />
    </Stage>
  );
};

const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const xq = 0.62;
  const rin = usePop(wt(p, 5) - 0.05);
  const fun = tw(t, wt(p, 10) - 0.1, p.L.end - p.s0 + 0.5, xq, 0.8);
  const crowd = tw(t, wt(p, 5), wt(p, 5) + 1.4, 0, 1);
  const f = (u: number) => growth(u) * 0.9;
  const X = lerp(GX0, GX1, xq), Y = lerp(GY0, GY1, f(xq));
  return (
    <Stage bg="#1d2238" push={0.03} origin={[540, 1000]} text={
      t > wt(p, 5) - 0.05 ? (
        <g>
          <OText x={540} y={320} size={110} scale={rin} rot={-3} fill={C.red}>AQUÍ SE RINDEN</OText>
          <path d={`M ${X} 420 L ${X} ${Y - 90}`} stroke={C.red} strokeWidth={14} strokeLinecap="round" opacity={rin} />
          <path d={`M ${X - 26} ${Y - 120} L ${X} ${Y - 86} L ${X + 26} ${Y - 120}`} stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={rin} />
        </g>
      ) : null
    }>
      <rect width={1080} height={1920} fill="#1d2238" />
      <Axes labels={[[lerp(GX0, GX1, 0.25), '3 m'], [lerp(GX0, GX1, 0.5), '6 m'], [lerp(GX0, GX1, 0.75), '9 m']]} />
      <path d={curvePath(f, xq)} stroke={C.turq} strokeWidth={14} fill="none" strokeLinecap="round" />
      {fun > xq && <path d={curvePath(f, fun)} stroke={C.turq} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="4 30" opacity={0.7} />}
      <Cross x={X} y={Y} s={1.3} />
      {[0, 1, 2, 3].map((k) => (
        <Nico key={k} uid={`s11c${k}`} x={X - 60 - k * 80 - crowd * (220 + k * 40)} y={1240} s={0.4} pose={{ ...walkPose(t + k, 9, 20), body: GRAY }}
          e={{ eyes: 'sad', mouth: 'frown' }} opacity={1 - crowd * 0.8} />
      ))}
    </Stage>
  );
};

const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const u = tw(t, wt(p, 3), wt(p, 12), 0.05, 1, (x: number) => x * x * (3 - 2 * x));
  const val = Math.pow(1.01, u * 365);
  const top = usePop(wt(p, 12));
  const f = (v: number) => growth(v);
  const X = lerp(GX0, GX1, u), Y = lerp(GY0, GY1, f(u));
  return (
    <Stage bg="#1d2238" push={0.03} origin={[540, 900]} text={
      <g>
        <OText x={540} y={320} size={t > wt(p, 12) ? 200 : 150} rot={-4} scale={t > wt(p, 12) ? 0.9 + 0.1 * top : 1} fill={C.yellow}>{`x${val < 10 ? val.toFixed(2) : val.toFixed(1)}`}</OText>
      </g>
    }>
      <rect width={1080} height={1920} fill="#1d2238" />
      {t > wt(p, 12) && <circle cx={X} cy={Y} r={300 * top} fill={C.turq} opacity={0.1} />}
      <Axes labels={[[GX1, '1 AÑO']]} />
      <path d={curvePath(f, u)} stroke={C.turq} strokeWidth={16} fill="none" strokeLinecap="round" />
      <Nico uid="s12" x={X - 10} y={Y - 6} s={0.5} pose={u > 0.85 ? STAND_POWER : walkPose(t, 10, 22)}
        e={u > 0.85 ? { eyes: 'happy', mouth: 'bigsmile', blush: true } : { eyes: 'determined', mouth: 'smile' }} />
    </Stage>
  );
};

const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const tH = wt(p, 8);
  const sg = usePop(wt(p, 5) - 0.05), hz = usePop(tH - 0.05), vm = usePop(wt(p, 13) - 0.05);
  const down = t > tH + 0.2 ? (1 - Math.cos((t - tH - 0.2) * 2.6)) / 2 : 0;
  return (
    <Stage bg="#232838" push={0.03} origin={[540, 1000]} text={
      <g>
        {t < tH - 0.05 && t > wt(p, 5) - 0.05 && <OText x={540} y={330} size={140} scale={sg} rot={-3} fill={GRAY}>SIN GANAS</OText>}
        {t >= tH - 0.05 && (
          <g>
            <OText x={540} y={290} size={130} scale={hz} rot={-3} fill={C.yellow}>HAZLO IGUAL</OText>
            {t > wt(p, 13) - 0.05 && <OText x={540} y={430} size={66} scale={vm} fill="#fff">VERSIÓN MÍNIMA: 1 FLEXIÓN</OText>}
          </g>
        )}
      </g>
    }>
      <rect width={1080} height={1920} fill="#232838" />
      <rect y={1300} width={1080} height={620} fill="#1a1e2c" />
      <Cloud x={540} y={640} t={t} />
      {t < tH - 0.05 ? (
        <Nico uid="s13" x={540} y={1260} s={1.0} pose={STAND_SAD} e={{ eyes: 'tired', mouth: 'frown', brows: 'sad', look: [0, 0.7] }} />
      ) : (
        <NicoPlank uid="s13p" down={down} e={{ eyes: 'determined', mouth: 'grit', brows: 'angry', sweat: true }} />
      )}
    </Stage>
  );
};

const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const tF = wt(p, 4), tOk = wt(p, 6), t2 = wt(p, 11);
  const marks = (i: number) => {
    if (i < 3) return { at: 0.2 + i * 0.35, kind: 'ok' };
    if (i === 3) return { at: tF - 0.05, kind: 'miss' };
    return { at: tOk - 0.05 + (i - 4) * 0.25, kind: 'ok' };
  };
  const nv = usePop(t2 - 0.05, 9);
  const ok = usePop(tOk - 0.05);
  const BX = 120, BW = 120;
  return (
    <Stage bg="#1d2238" push={0.02} origin={[540, 1000]} text={
      <g>
        {t > tOk - 0.05 && t < t2 - 0.05 && <OText x={540} y={330} size={110} scale={ok} rot={-3} fill={C.yellow}>NO PASA NADA</OText>}
        {t >= t2 - 0.05 && <OText x={540} y={330} size={110} scale={nv} rot={-3} fill={C.red}>NUNCA 2 SEGUIDOS</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#1d2238" />
      <g transform="translate(0 0)">
        <rect x={80} y={560} width={920} height={250} rx={30} fill="#262c46" stroke={C.ink} strokeWidth={10} />
        {days.map((d, i) => {
          const m = marks(i);
          const x = BX + i * (BW + 6) + BW / 2;
          const shown = t > m.at;
          const sc = shown ? Math.min(1, (t - m.at) * 6) : 0;
          return (
            <g key={i}>
              <text x={x} y={612} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#d9dde8" style={{ dominantBaseline: 'middle' }}>{d}</text>
              <rect x={x - 50} y={650} width={100} height={110} rx={18} fill="#1a1f33" stroke={m.kind === 'miss' && shown ? C.yellow : '#3a4160'} strokeWidth={6} />
              {shown && (m.kind === 'ok' ? <Check x={x} y={705} s={sc * 1.3} /> : <Cross x={x} y={705} s={sc * 1.1} col={C.yellow} />)}
            </g>
          );
        })}
        {/* fila prohibida: dos X seguidas */}
        {t > t2 - 0.05 && (
          <g transform={`translate(540 960) scale(${nv})`}>
            <rect x={-170} y={-75} width={150} height={150} rx={22} fill="#1a1f33" stroke={C.red} strokeWidth={8} />
            <rect x={20} y={-75} width={150} height={150} rx={22} fill="#1a1f33" stroke={C.red} strokeWidth={8} />
            <Cross x={-95} y={0} s={1.6} /><Cross x={95} y={0} s={1.6} />
            <circle r={230} fill="none" stroke={C.red} strokeWidth={22} />
            <line x1={-163} y1={163} x2={163} y2={-163} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
          </g>
        )}
      </g>
      <Nico uid="s14" x={t > t2 - 0.05 ? 910 : 540} y={1290} s={t > t2 - 0.05 ? 0.6 : 0.75} pose={HIPS_POSE}
        e={t > t2 - 0.05 ? { eyes: 'determined', mouth: 'flat', brows: 'angry' } : t > tF - 0.05 && t < tOk ? { eyes: 'sad', mouth: 'wobble', brows: 'sad' } : { eyes: 'open', mouth: 'smile' }} />
    </Stage>
  );
};

const S15: React.FC<SP> = (p) => {
  const { t } = useT();
  const strike = tw(t, wt(p, 4), wt(p, 4) + 0.3, 0, 1);
  const cons = usePop(wt(p, 8) - 0.05, 9);
  const off = (t * 260) % 200;
  return (
    <Stage bg="#1b2a36" push={0.02} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={300} size={120} fill="#fff" opacity={tw(t, 0.1, 0.4, 0, 1)}>PERFECTO</OText>
        {strike > 0 && <line x1={250} y1={300} x2={250 + 580 * strike} y2={290} stroke={C.red} strokeWidth={18} strokeLinecap="round" />}
        {t > wt(p, 8) - 0.05 && <OText x={540} y={460} size={150} scale={cons} rot={-3} fill={C.turq}>CONSTANTE</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#1b2a36" />
      <rect y={1300} width={1080} height={620} fill="#142029" />
      {Array.from({ length: 8 }).map((_, i) => {
        const x = i * 200 - off - 100;
        return (
          <g key={i}>
            <rect x={x + 10} y={1500} width={180} height={70} rx={14} fill="#1f3442" stroke={C.ink} strokeWidth={7} />
            <Check x={x + 100} y={1535} s={0.9} />
          </g>
        );
      })}
      <Nico uid="s15" x={480} y={1280 - Math.abs(Math.sin(t * 9)) * 8} s={1.0} pose={walkPose(t, 9, 24)} e={{ eyes: 'determined', mouth: 'smile', look: [0.6, 0] }} />
    </Stage>
  );
};

const S16: React.FC<SP> = (p) => {
  const { t } = useT();
  const l1 = usePop(wt(p, 0) - 0.05), l2 = usePop(wt(p, 5) - 0.05);
  const climb = tw(t, 0.3, wt(p, 9), 0, 1, (x: number) => x);
  const path = (u: number): [number, number] => [lerp(180, 760, u), lerp(1380, 900, u) + Math.sin(u * Math.PI * 3) * 20];
  const [px, py] = path(climb);
  const arrived = t > wt(p, 9) - 0.05;
  const torch = tw(t, wt(p, 5) - 0.1, wt(p, 5) + 0.4, 0.45, 0.8);
  const hp = { r: [88 + 60, -188 - 100] };
  return (
    <Stage bg="#121628" push={0.04} origin={[600, 1000]} text={
      <g>
        <OText x={540} y={280} size={74} scale={l1} fill="#fff">LA CHISPA TE HACE EMPEZAR.</OText>
        {t > wt(p, 5) - 0.05 && <OText x={540} y={410} size={80} scale={l2} rot={-3} fill={ORANGE}>LA BRASA TE HACE LLEGAR.</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#121628" />
      {Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={(i * 197) % 1080} cy={520 + ((i * 131) % 380)} r={3 + (i % 3)} fill="#fff" opacity={0.25 + 0.25 * Math.sin(t * 2 + i)} />)}
      <path d="M -50 1500 L 300 1250 L 520 1120 L 780 880 L 1130 1300 L 1130 1920 L -50 1920 Z" fill="#232a44" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
      <path d={(() => { let d = ''; for (let i = 0; i <= 30; i++) { const [x, y] = path(i / 30); d += `${i ? 'L' : 'M'} ${x} ${y + 6} `; } return d; })()} stroke="#3a4468" strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray="2 34" />
      {/* bandera de la meta */}
      <g transform="translate(800 880)">
        <line x1={0} y1={0} x2={0} y2={-220} stroke={C.ink} strokeWidth={12} />
        <path d={`M 0 -220 L ${120 + Math.sin(t * 6) * 8} -190 L 0 -160 Z`} fill={arrived ? C.turq : '#5a6378'} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      </g>
      <Nico uid="s16" x={px - 40} y={py} s={0.7} pose={arrived ? STAND_POWER : { ...walkPose(t, 10, 22), ra: [150, 160] }}
        e={arrived ? { eyes: 'happy', mouth: 'bigsmile', blush: true, glow: 0.4, glowColor: ORANGE } : { eyes: 'determined', mouth: 'smile', glow: 0.3, glowColor: ORANGE }}
        front={<g transform={`translate(${hp.r[0] - 10} ${hp.r[1] - (arrived ? 60 : 0)})`}><rect x={-10} y={-10} width={20} height={90} rx={8} fill="#8a5a3a" stroke={C.ink} strokeWidth={6} /><Flame x={0} y={-6} s={torch * 0.55} t={t} /></g>} />
    </Stage>
  );
};

const S17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const wave = Math.sin(t * 7);
  const n = Math.min(12, 1 + Math.floor(Math.max(0, t - 0.3) * 4));
  const bub = usePop(wt(p, 4) - 0.05, 9);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  return (
    <Stage bg="#1b1f33" push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={260} size={104} scale={a} fill="#fff">¿CUÁNTOS DÍAS</OText>
        <OText x={540} y={390} size={116} scale={a} rot={-3} fill={C.yellow}>SEGUIDOS LLEVAS?</OText>
        {t > tEnd + 0.6 && (
          <g transform={`translate(540 1460) scale(${logo})`}>
            <rect x={-330} y={-70} width={660} height={140} rx={70} fill={C.turq} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MODO ENFOQUE</text>
          </g>
        )}
      </g>
    }>
      <rect width={1080} height={1920} fill="#1b1f33" />
      <g opacity={0.16}>
        {Array.from({ length: 12 }).map((_, i) => {
          const r = i * 0.5236 + t * 0.15;
          return <path key={i} d={`M 540 950 L ${540 + 1500 * Math.cos(r)} ${950 + 1500 * Math.sin(r)} L ${540 + 1500 * Math.cos(r + 0.22)} ${950 + 1500 * Math.sin(r + 0.22)} Z`} fill={ORANGE} />;
        })}
      </g>
      <Nico uid="s17" x={380} y={1240} s={1.0} pose={{ ...HIPS_POSE, ra: [140 + wave * 8, 168 + wave * 22] }} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      <g transform="translate(790 900)">
        <Flame x={0} y={40} s={0.6} t={t} />
        <OText x={0} y={110} size={64} fill="#fff">{`DÍA ${n}`}</OText>
      </g>
      {t > wt(p, 4) - 0.05 && (
        <g transform={`translate(780 640) scale(${0.85 * bub})`}>
          <path d="M -170 -80 H 170 Q 195 -80 195 -55 V 45 Q 195 70 170 70 H -20 L -70 120 L -60 70 H -170 Q -195 70 -195 45 V -55 Q -195 -80 -170 -80 Z" fill="#fff" stroke={C.ink} strokeWidth={9} />
          <text x={0} y={-4} textAnchor="middle" fontFamily={FONT} fontSize={68} fill={C.ink} style={{ dominantBaseline: 'middle' }}>VOY EN 12</text>
        </g>
      )}
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17];

export const Ep3: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP3_DURATION;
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

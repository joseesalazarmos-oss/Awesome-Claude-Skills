import React from 'react';
import { AbsoluteFill, Sequence, interpolate } from 'remotion';
import timeline from './ep1_timeline.json';
import {
  Boil, C, Finish, FONT, Head, Limb, Nico, OText, Pose, SilFilter, clamp, ease, easeIn, step, tw, usePop, useT,
} from './lib';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
const LINES = timeline.lines as Line[];
export const EP1_DURATION = Math.ceil((timeline.duration + 0.35) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpPose = (a: Pose, b: Pose, k: number): Pose => {
  const out: Pose = { ...b };
  (['la', 'ra', 'll', 'rl'] as const).forEach((key) => {
    const A = a[key], B = b[key];
    if (A && B) out[key] = [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
  });
  return out;
};

/** lienzo de cada escena: svg con filtros, empuje de cámara y "pop" de corte */
const Stage: React.FC<{ bg: string; children: React.ReactNode; push?: number; origin?: [number, number]; text?: React.ReactNode; vignette?: number }> = ({
  bg, children, push = 0.05, origin = [540, 900], text, vignette,
}) => {
  const { t, f } = useT();
  const cut = interpolate(f, [0, 7], [1.045, 1], { ...clamp, easing: ease });
  const z = (1 + push * Math.min(1, t / 5)) * cut;
  return (
    <AbsoluteFill style={{ background: bg }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <Boil />
          <SilFilter />
        </defs>
        <g transform={`translate(${origin[0]} ${origin[1]}) scale(${z}) translate(${-origin[0]} ${-origin[1]})`}>
          <g filter="url(#boil)">{children}</g>
        </g>
        {text}
      </svg>
      <Finish vignette={vignette} />
    </AbsoluteFill>
  );
};

/* ---------- fondos y objetos ---------- */
const Bedroom: React.FC<{ bed?: boolean; dawn?: number }> = ({ bed = true }) => (
  <g>
    <rect width={1080} height={1920} fill="#1a2034" />
    <rect y={1440} width={1080} height={480} fill="#141828" />
    <line x1={0} y1={1440} x2={1080} y2={1440} stroke={C.ink} strokeWidth={8} />
    {/* ventana con luna */}
    <g transform="translate(70 560)">
      <rect width={250} height={330} rx={10} fill="#0d1226" stroke={C.ink} strokeWidth={9} />
      <circle cx={170} cy={90} r={42} fill="#f3efd9" stroke={C.ink} strokeWidth={6} />
      <circle cx={188} cy={78} r={36} fill="#0d1226" />
      {[[50, 60], [90, 200], [200, 250], [40, 280], [140, 150]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#cfd6ff" />)}
      <path d="M 125 0 V 330 M 0 165 H 250" stroke={C.ink} strokeWidth={8} />
    </g>
    {bed && (
      <>
        <rect x={180} y={800} width={720} height={420} rx={40} fill="#3a2a40" stroke={C.ink} strokeWidth={9} />
        <path d="M 230 860 H 850" stroke="#2b1f30" strokeWidth={12} strokeLinecap="round" />
        <ellipse cx={540} cy={960} rx={250} ry={80} fill="#d9dbe8" stroke={C.ink} strokeWidth={8} />
      </>
    )}
  </g>
);
const Blanket: React.FC = () => (
  <g>
    <path d="M 110 1150 Q 540 1080 970 1150 L 1000 1450 Q 540 1480 80 1450 Z" fill="#4a5c96" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 150 1250 Q 540 1200 930 1250 M 130 1350 Q 540 1310 950 1350" stroke="#3a4a7e" strokeWidth={14} fill="none" />
    <rect x={60} y={1440} width={960} height={70} rx={20} fill="#3a2a40" stroke={C.ink} strokeWidth={9} />
  </g>
);
const Phone: React.FC<{ x: number; y: number; s?: number; rot?: number; screen?: boolean }> = ({ x, y, s = 1, rot = 0, screen }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-44} y={-78} width={88} height={156} rx={16} fill={screen ? '#9fd0ff' : '#23252e'} stroke={C.ink} strokeWidth={7} />
    {!screen && <circle cx={-20} cy={-52} r={9} fill="#11131a" stroke="#3a3d48" strokeWidth={3} />}
  </g>
);
const PHONE_POSE: Pose = { la: [-22, 128], ra: [22, -128] };

/* ---------- escenas ---------- */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.3), b = usePop(-0.15);
  const blink = t > 1.6 && t < 1.75 ? 1 : 0;
  return (
    <Stage bg="#1a2034" push={0.06} origin={[540, 860]} text={
      <>
        <OText x={540} y={300} size={150} rot={-4} scale={a} fill="#fff">MAÑANA</OText>
        <OText x={555} y={455} size={150} rot={-4} scale={b} fill={C.yellow}>EMPIEZO.</OText>
      </>
    }>
      <Bedroom />
      {/* cono de luz del celular */}
      <Nico uid="s1" x={540} y={1240} s={1.1} pose={{ ...PHONE_POSE, legs: false }}
        e={{ eyes: 'tired', mouth: 'flat', brows: 'neutral', look: [0, 0.9], glow: 0.75, reflect: true, blink }}
        hold={<Phone x={0} y={-168} />} />
      <Blanket />
    </Stage>
  );
};

const WEEK = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO', 'DOMINGO'];
const CalPage: React.FC<{ day: string; num: number | string; note?: string; x?: number; cross?: number }> = ({ day, num, note, cross = 0 }) => (
  <g>
    <rect x={-300} y={-330} width={600} height={700} rx={26} fill={C.paper} stroke={C.ink} strokeWidth={10} />
    <path d="M -300 -304 Q -300 -330 -274 -330 H 274 Q 300 -330 300 -304 V -170 H -300 Z" fill={C.red} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    <text x={0} y={-238} textAnchor="middle" fontFamily={FONT} fontSize={day.length > 7 ? 92 : 108} fill="#fff" style={{ dominantBaseline: 'middle' }}>{day}</text>
    <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontSize={240} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{num}</text>
    {note && (
      <g>
        <rect x={-250} y={186} width={66} height={66} rx={10} fill="none" stroke={C.ink} strokeWidth={8} />
        <text x={-160} y={222} fontFamily={FONT} fontSize={80} fill="#2f5bd3" style={{ dominantBaseline: 'middle' }}>{note}</text>
      </g>
    )}
    {cross > 0 && (
      <path d="M -240 160 L 250 300 M 240 150 L -230 310" stroke={C.red} strokeWidth={22} strokeLinecap="round" fill="none"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cross} />
    )}
    {[-180, -60, 60, 180].map((x) => <rect key={x} x={x - 12} y={-360} width={24} height={60} rx={12} fill="#9aa0ad" stroke={C.ink} strokeWidth={6} />)}
  </g>
);

const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const cross = tw(t, wt(p, 3), wt(p, 3) + 0.45, 0, 1);
  return (
    <Stage bg="#232a40" push={0.04}>
      <rect width={1080} height={1920} fill="#232a40" />
      <g transform="translate(870 1250)">
        <g transform="scale(0.85)"><Head uid="s2" e={{ eyes: 'sad', mouth: 'wobble', brows: 'sad', look: [-0.8, -0.7] }} /></g>
      </g>
      <g transform="translate(540 860) rotate(-2)"><CalPage day="LUNES" num={1} note="Ir al gym" cross={cross} /></g>
    </Stage>
  );
};

const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const fly = tw(t, 0.0, 0.45, 0, 1, easeIn);
  const cross = tw(t, wt(p, 3), wt(p, 3) + 0.45, 0, 1);
  return (
    <Stage bg="#232a40" push={0.04}>
      <rect width={1080} height={1920} fill="#232a40" />
      <g transform="translate(870 1250)">
        <g transform="scale(0.85)"><Head uid="s3" e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', look: [-0.8, -0.7], blink: t > 1.0 && t < 1.12 ? 1 : 0 }} /></g>
      </g>
      <g transform="translate(540 860) rotate(-2)"><CalPage day="MARTES" num={2} note="Leer 10 pág." cross={cross} /></g>
      <g transform={`translate(${540 + fly * 300} ${860 - fly * 900}) rotate(${-2 + fly * 40})`} opacity={1 - fly * 0.3}>
        <CalPage day="LUNES" num={1} note="Ir al gym" cross={1} />
      </g>
    </Stage>
  );
};

const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const tA = wt(p, 5); // "año"
  // páginas cada vez más rápido hasta llegar al año
  const prog = tw(t, 0, tA, 0, 1, (x) => x * x);
  const day = Math.max(3, Math.round(3 + prog * 362));
  const flying = [];
  for (let k = 0; k < 26; k++) {
    const st = tA * Math.sqrt(k / 26);
    const age = t - st;
    if (age < 0 || age > 0.7) continue;
    const dir = k % 2 ? 1 : -1;
    const q = age / 0.7;
    flying.push(
      <g key={k} transform={`translate(${540 + dir * q * (300 + (k * 37) % 200)} ${860 - q * 1100}) rotate(${dir * q * (40 + (k * 13) % 50)}) scale(${1 - q * 0.3})`}>
        <CalPage day={WEEK[(k + 2) % 7]} num={3 + Math.round((k / 26) ** 2 * 362)} />
      </g>,
    );
  }
  const stamp = usePop(tA, 9);
  return (
    <Stage bg="#232a40" push={0.08} text={
      t > tA ? (
        <g opacity={Math.min(1, stamp * 2)}>
          <rect x={150} y={1180} width={780} height={170} rx={20} fill="none" stroke={C.red} strokeWidth={14} transform={`rotate(-8 540 1265) translate(540 1265) scale(${2.2 - stamp * 1.2}) translate(-540 -1265)`} />
          <OText x={540} y={1265} size={104} rot={-8} scale={2.2 - stamp * 1.2} fill={C.red} stroke={12}>1 AÑO DESPUÉS</OText>
        </g>
      ) : null
    }>
      <rect width={1080} height={1920} fill="#232a40" />
      <g transform="translate(540 860) rotate(-2)"><CalPage day={WEEK[day % 7]} num={day} /></g>
      {flying}
    </Stage>
  );
};

const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const blink = (t > 1.3 && t < 1.42) ? 1 : 0;
  const breathe = Math.sin(t * 2.2) * 6;
  return (
    <Stage bg="#0c0f1a" push={0.07} origin={[540, 880]}>
      <rect width={1080} height={1920} fill="#0c0f1a" />
      <ellipse cx={540} cy={1500} rx={620} ry={700} fill="#1b3150" opacity={0.6} />
      <Nico uid="s5" x={540} y={1880 + breathe} s={2.85} pose={{ la: [-8, -2], ra: [8, 2], legs: false }}
        e={{ eyes: 'tired', mouth: 'flat', brows: 'neutral', look: [0, 1], glow: 0.95, reflect: true, blink }} />
    </Stage>
  );
};

const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const b1 = wt(p, 3), b2 = wt(p, 6);
  const beat = t >= b2 ? 2 : t >= b1 ? 1 : 0;
  const st = [0, b1, b2][beat];
  const pop = usePop(st - 0.05);
  const lt = t - st;
  const bg = ['#2a1b4d', '#46141f', '#12284a'][beat];
  const label = ['+1 VIDEO', '+1 PARTIDA', '+5 MIN'][beat];
  let art: React.ReactNode;
  if (beat === 0) {
    const scroll = (lt * 1100) % 300;
    art = (
      <g transform={`translate(540 900) scale(${0.9 + pop * 0.1})`}>
        <rect x={-250} y={-450} width={500} height={900} rx={60} fill="#111" stroke={C.ink} strokeWidth={12} />
        <clipPath id="scr"><rect x={-222} y={-420} width={444} height={840} rx={36} /></clipPath>
        <g clipPath="url(#scr)">
          <rect x={-222} y={-420} width={444} height={840} fill="#20203a" />
          {[-2, -1, 0, 1, 2, 3].map((k) => {
            const y = k * 300 - scroll;
            const col = ['#ff6b6b', '#ffd23f', '#3fe6c8', '#8e7dff'][(k + 8 + Math.floor(lt * 3.6)) % 4];
            return (
              <g key={k} transform={`translate(0 ${y})`}>
                <rect x={-200} y={-130} width={400} height={240} rx={22} fill={col} stroke={C.ink} strokeWidth={6} />
                <path d="M -26 -44 L 40 -4 L -26 36 Z" fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
              </g>
            );
          })}
        </g>
        <circle cx={150 + Math.sin(lt * 9) * 10} cy={230 - ((lt * 3.6) % 1) * 260} r={44} fill={C.skin} stroke={C.ink} strokeWidth={8} />
      </g>
    );
  } else if (beat === 1) {
    const blinkOn = Math.floor(lt * 4) % 2 === 0;
    art = (
      <g transform={`translate(540 860) scale(${0.9 + pop * 0.1})`}>
        <rect x={-420} y={-360} width={840} height={600} rx={40} fill="#0c0c14" stroke={C.ink} strokeWidth={12} />
        <rect x={-380} y={-320} width={760} height={520} rx={20} fill="#1a1030" />
        <text x={0} y={-150} textAnchor="middle" fontFamily="DejaVu Sans Mono, monospace" fontWeight={700} fontSize={110} fill={C.red} style={{ dominantBaseline: 'middle' }}>GAME OVER</text>
        <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#fff" style={{ dominantBaseline: 'middle' }}>¿OTRA PARTIDA?</text>
        <rect x={-210} y={60} width={180} height={90} rx={16} fill={blinkOn ? C.yellow : '#3b3060'} stroke={C.ink} strokeWidth={6} />
        <text x={-120} y={106} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={C.ink} style={{ dominantBaseline: 'middle' }}>SÍ</text>
        <rect x={30} y={60} width={180} height={90} rx={16} fill="#3b3060" stroke={C.ink} strokeWidth={6} />
        <text x={120} y={106} textAnchor="middle" fontFamily={FONT} fontSize={58} fill="#8a80b0" style={{ dominantBaseline: 'middle' }}>NO</text>
        <g transform="translate(0 470)">
          <path d="M -260 -40 Q -300 120 -200 150 Q -140 160 -90 80 H 90 Q 140 160 200 150 Q 300 120 260 -40 Q 230 -100 160 -100 H -160 Q -230 -100 -260 -40 Z" fill="#4b4f60" stroke={C.ink} strokeWidth={10} />
          <path d="M -170 -20 V 40 M -200 10 H -140" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
          <circle cx={150} cy={-10} r={20} fill={C.red} stroke={C.ink} strokeWidth={6} />
          <circle cx={200} cy={30} r={20} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
        </g>
      </g>
    );
  } else {
    const slam = tw(lt, 0.55, 0.7, 0, 1, easeIn);
    const shake = slam < 1 ? Math.sin(lt * 70) * 5 : 0;
    art = (
      <g transform={`translate(540 880) scale(${0.9 + pop * 0.1})`}>
        <g transform={`rotate(${shake})`}>
          <circle cx={-170} cy={-260} r={80} fill="#c9ccd6" stroke={C.ink} strokeWidth={10} />
          <circle cx={170} cy={-260} r={80} fill="#c9ccd6" stroke={C.ink} strokeWidth={10} />
          <circle r={290} fill={C.red} stroke={C.ink} strokeWidth={12} />
          <circle r={235} fill={C.paper} stroke={C.ink} strokeWidth={8} />
          {Array.from({ length: 12 }).map((_, i) => {
            const [x, y] = step([0, 0], i * 30, 200);
            return <circle key={i} cx={x} cy={y} r={9} fill={C.ink} />;
          })}
          <path d="M 0 0 L 0 -150 M 0 0 L 95 55" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
          <circle r={18} fill={C.ink} />
          <path d="M -120 290 L -170 360 M 120 290 L 170 360" stroke={C.ink} strokeWidth={18} strokeLinecap="round" />
        </g>
        {/* mano que golpea el botón */}
        <g transform={`translate(0 ${-1150 + slam * 770})`}>
          <rect x={-60} y={-400} width={120} height={300} fill={C.hood} stroke={C.ink} strokeWidth={10} />
          <circle r={95} cy={-60} fill={C.skin} stroke={C.ink} strokeWidth={10} />
        </g>
        {slam >= 1 && (
          <g opacity={tw(lt, 0.7, 1.2, 1, 0.6)}>
            <OText x={300} y={-380} size={90} rot={12} fill="#cfe2ff">Z</OText>
            <OText x={380} y={-480} size={70} rot={18} fill="#cfe2ff">z</OText>
          </g>
        )}
      </g>
    );
  }
  return (
    <Stage bg={bg} push={0.03} text={<OText x={540} y={290} size={140} rot={-3} scale={pop} fill={C.yellow}>{label}</OText>}>
      <rect width={1080} height={1920} fill={bg} />
      <g opacity={0.25}>
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d={`M 540 900 L ${540 + 1400 * Math.cos(i * 0.628 + lt * 0.3)} ${900 + 1400 * Math.sin(i * 0.628 + lt * 0.3)} L ${540 + 1400 * Math.cos(i * 0.628 + 0.25 + lt * 0.3)} ${900 + 1400 * Math.sin(i * 0.628 + 0.25 + lt * 0.3)} Z`} fill="#000" />
        ))}
      </g>
      {art}
    </Stage>
  );
};

/* pasillo con el "yo futuro" al fondo */
const Hallway: React.FC<{ door: number; light: number }> = ({ door, light }) => {
  const dw = 230 * door;
  return (
    <g>
      <rect width={1080} height={1920} fill="#0e1020" />
      <polygon points="0,0 1080,0 650,560 430,560" fill="#121528" />
      <polygon points="0,0 430,560 430,1000 0,1920" fill="#181c33" stroke={C.ink} strokeWidth={6} />
      <polygon points="1080,0 650,560 650,1000 1080,1920" fill="#151930" stroke={C.ink} strokeWidth={6} />
      <polygon points="0,1920 430,1000 650,1000 1080,1920" fill="#1d2340" stroke={C.ink} strokeWidth={6} />
      {[0.25, 0.5, 0.75].map((k) => (
        <g key={k} stroke="#0b0d1a" strokeWidth={5}>
          <line x1={430 * k} y1={560 * k} x2={430 * k} y2={1920 - 920 * k} />
          <line x1={1080 - 430 * k} y1={560 * k} x2={1080 - 430 * k} y2={1920 - 920 * k} />
        </g>
      ))}
      <rect x={430} y={560} width={220} height={440} fill="#05060c" stroke={C.ink} strokeWidth={8} />
      <defs>
        <linearGradient id="doorg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9fff7" />
          <stop offset="1" stopColor={C.turq} />
        </linearGradient>
      </defs>
      <rect x={540 - dw / 2} y={565} width={dw} height={430} fill="url(#doorg)" opacity={light} />
      <polygon points={`${540 - dw / 2},1000 ${540 + dw / 2},1000 ${540 + dw * 1.6},1920 ${540 - dw * 1.6},1920`} fill={C.turq} opacity={0.13 * light} />
    </g>
  );
};
const Couch: React.FC = () => (
  <path d="M -20 1430 Q 300 1380 640 1420 Q 760 1440 760 1520 L 760 1940 L -20 1940 Z" fill="#0a0b12" stroke={C.ink} strokeWidth={8} />
);

const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const wave = t > wt(p, 8) ? Math.sin((t - wt(p, 8)) * 9) : 0;
  const waveK = tw(t, wt(p, 8) - 0.2, wt(p, 8) + 0.1, 0, 1);
  const pose: Pose = lerpPose({ la: [-10, -4], ra: [10, 4] }, { la: [-10, -4], ra: [140 + wave * 10, 165 + wave * 25] }, waveK);
  return (
    <Stage bg="#0e1020" push={0.09} origin={[540, 780]}>
      <Hallway door={1} light={tw(t, 0, 1.2, 0.5, 1)} />
      <Nico uid="s7f" x={540} y={898} s={0.44} pose={pose} e={{}} silhouette="sil" />
      <Nico uid="s7" x={300} y={1520} s={1.0} pose={{ ...PHONE_POSE, legs: false }}
        e={{ eyes: 'tired', mouth: 'flat', look: [0.2, 1], glow: 0.7, reflect: true, side: 0.4 }}
        hold={<Phone x={0} y={-168} />} />
      <Couch />
    </Stage>
  );
};

const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const tm = wt(p, 4); // "mañana"
  const back = tw(t, tm, tm + 1.6, 0, 1);
  const look = tw(t, 0.2, 0.6, 0, 1);
  const s = lerp(0.44, 0.17, back);
  return (
    <Stage bg="#0e1020" push={0.04} origin={[540, 780]} text={
      <g>
        {[0, 1, 2].map((k) => {
          const st = tm + k * 0.35;
          const o = tw(t, st, st + 0.3, 0, 1) * tw(t, st + 0.6, st + 2.2, 0.75, 0);
          return <OText key={k} x={[300, 760, 520][k]} y={[330, 450, 230][k]} size={[96, 76, 60][k]} rot={[-6, 5, -2][k]} fill="#9aa6c9" opacity={o}>mañana…</OText>;
        })}
      </g>
    }>
      <Hallway door={lerp(1, 0.45, back)} light={lerp(1, 0.35, back)} />
      <Nico uid="s8f" x={540} y={1000 - 232 * s} s={s} pose={{ la: [-10, -4], ra: [10, 4] }} e={{}} silhouette="sil" opacity={lerp(1, 0.55, back)} />
      <Nico uid="s8" x={300} y={1520} s={1.0} pose={{ ...PHONE_POSE, legs: false }}
        e={{ eyes: 'open', mouth: 'wobble', brows: lerp(0, 1, look) > 0.5 ? 'sad' : 'neutral', look: [lerp(0.2, 0.6, look), lerp(1, -0.7, look)], glow: 0.45, side: 0.4, tear: tw(t, tm + 0.8, tm + 1.6, 0, 0.6) }}
        hold={<Phone x={0} y={-168} />} />
      <Couch />
    </Stage>
  );
};

const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0), 9), b = usePop(wt(p, 1), 9);
  const sh = (k: number) => (t - wt(p, 1) < 0.25 && t > wt(p, 1) ? Math.sin(t * 90 + k) * 8 : 0);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1080} height={1920}>
        <OText x={540 + sh(0)} y={780} size={150} scale={a} fill="#fff">PERO</OText>
        <OText x={540 + sh(1)} y={960 + sh(2)} size={128} scale={b} fill={C.turq}>ESCUCHA</OText>
        <OText x={540 - sh(1)} y={1110} size={128} scale={b} fill={C.turq}>ESTO.</OText>
      </svg>
    </AbsoluteFill>
  );
};

const STAND_SAD: Pose = { la: [-14, 40], ra: [14, -40] };
const STAND_POWER: Pose = { la: [-45, 40], ra: [122, 165] };
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const tMot = wt(p, 2), tNec = wt(p, 3), tEmp = wt(p, 4), tPeq = wt(p, 6);
  const k = tw(t, tNec - 0.1, tNec + 0.35, 0, 1);
  const toss = tw(t, tNec - 0.15, tNec + 0.3, 0, 1, easeIn);
  const strike = tw(t, tMot + 0.15, tMot + 0.55, 0, 1);
  const mot = usePop(tMot - 0.05), emp = usePop(tEmp - 0.05), peq = usePop(tPeq - 0.05, 8);
  const hp = { l: step(step([-86, -188], STAND_SAD.la![0], 96), STAND_SAD.la![1], 90), r: step(step([86, -188], STAND_SAD.ra![0], 96), STAND_SAD.ra![1], 90) };
  const phoneHome: [number, number] = [(hp.l[0] + hp.r[0]) / 2, (hp.l[1] + hp.r[1]) / 2];
  const e = k < 0.5
    ? { eyes: 'sad' as const, mouth: 'frown' as const, brows: 'sad' as const, look: [0, 1] as [number, number], glow: 0.5 }
    : { eyes: 'determined' as const, mouth: (t > tEmp ? 'smirk' : 'grit') as 'smirk' | 'grit', brows: 'angry' as const, look: [0, 0] as [number, number] };
  return (
    <Stage bg="#1a2034" push={0.04} origin={[540, 1000]} text={
      <g>
        {t < tEmp - 0.05 ? (
          <g>
            <OText x={540} y={330} size={120} scale={mot} fill="#fff">MOTIVACIÓN</OText>
            {strike > 0 && <line x1={170} y1={330} x2={170 + 740 * strike} y2={330} stroke={C.red} strokeWidth={24} strokeLinecap="round" />}
          </g>
        ) : (
          <g>
            <OText x={540} y={300} size={150} scale={emp} rot={-3} fill={C.yellow}>EMPEZAR</OText>
            <g opacity={t > tPeq - 0.05 ? 1 : 0} transform={`translate(540 450) scale(${peq})`}>
              <circle r={120} fill="rgba(255,255,255,0.12)" stroke={C.ink} strokeWidth={16} />
              <circle r={120} fill="none" stroke="#cfd6e6" strokeWidth={8} />
              <path d="M 85 85 L 170 170" stroke={C.ink} strokeWidth={34} strokeLinecap="round" />
              <path d="M 85 85 L 170 170" stroke="#7a5a3a" strokeWidth={20} strokeLinecap="round" />
              <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#fff" style={{ dominantBaseline: 'middle' }}>ridículamente</text>
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#fff" style={{ dominantBaseline: 'middle' }}>pequeño</text>
            </g>
          </g>
        )}
      </g>
    }>
      <Bedroom bed={false} />
      <Nico uid="s10" x={540} y={1210} s={1.0} pose={lerpPose(STAND_SAD, STAND_POWER, k)} e={e}
        hold={toss < 1 ? (
          <Phone x={lerp(phoneHome[0], 900, toss)} y={lerp(phoneHome[1], -900, toss) + (toss > 0 ? -Math.sin(toss * Math.PI) * 200 : 0)} rot={toss * 540} />
        ) : null} />
    </Stage>
  );
};

/* iconos de las tarjetas */
const Book = () => (
  <g>
    <path d="M -80 -50 Q -40 -70 0 -45 Q 40 -70 80 -50 V 55 Q 40 35 0 60 Q -40 35 -80 55 Z" fill="#fff" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 0 -45 V 60 M -60 -20 Q -35 -32 -15 -20 M -60 5 Q -35 -7 -15 5 M 15 -20 Q 35 -32 60 -20 M 15 5 Q 35 -7 60 5" stroke={C.ink} strokeWidth={5} fill="none" />
  </g>
);
const Dumbbell = () => (
  <g>
    <rect x={-70} y={-8} width={140} height={16} rx={8} fill="#9aa0ad" stroke={C.ink} strokeWidth={6} />
    {[-1, 1].map((d) => <g key={d}><rect x={d * 60 - 16} y={-50} width={32} height={100} rx={10} fill="#3b4252" stroke={C.ink} strokeWidth={7} /><rect x={d * 88 - 12} y={-34} width={24} height={68} rx={8} fill="#3b4252" stroke={C.ink} strokeWidth={7} /></g>)}
  </g>
);
const Stopwatch: React.FC<{ a: number }> = ({ a }) => (
  <g>
    <rect x={-16} y={-92} width={32} height={22} rx={6} fill="#9aa0ad" stroke={C.ink} strokeWidth={6} />
    <circle r={68} fill="#fff" stroke={C.ink} strokeWidth={8} />
    <path d={`M 0 0 L ${50 * Math.sin(a)} ${-50 * Math.cos(a)}`} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
    <circle r={8} fill={C.ink} />
  </g>
);
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const items = [
    { at: wt(p, 0), icon: <Book />, txt: '1 PÁGINA', col: '#ffe8a3' },
    { at: wt(p, 2), icon: <Dumbbell />, txt: '1 FLEXIÓN', col: '#b8f5e9' },
    { at: wt(p, 4), icon: <Stopwatch a={t * 3} />, txt: '1 MINUTO', col: '#ffc9c4' },
  ];
  return (
    <Stage bg="#1d2a3d" push={0.03}>
      <rect width={1080} height={1920} fill="#1d2a3d" />
      {items.map((it, i) => <Card key={i} {...it} y={470 + i * 330} />)}
    </Stage>
  );
};
const Card: React.FC<{ at: number; icon: React.ReactNode; txt: string; col: string; y: number }> = ({ at, icon, txt, col, y }) => {
  const s = usePop(at - 0.05);
  const { t } = useT();
  if (t < at - 0.05) return null;
  return (
    <g transform={`translate(540 ${y}) scale(${s}) rotate(${(1 - s) * -6})`}>
      <rect x={-400} y={-130} width={800} height={260} rx={36} fill={col} stroke={C.ink} strokeWidth={10} />
      <circle cx={-270} cy={0} r={100} fill="#fff" stroke={C.ink} strokeWidth={8} />
      <g transform="translate(-270 0)">{icon}</g>
      <text x={-130} y={6} fontFamily={FONT} fontSize={100} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{txt}</text>
    </g>
  );
};

/* Nico haciendo flexión, de perfil. down: 0 arriba, 1 abajo */
const NicoPlank: React.FC<{ uid: string; down: number; shake?: number; e?: any; x?: number; y?: number; s?: number }> = ({ uid, down, shake = 0, e = {}, x = 0, y = 0, s = 1 }) => {
  const floor = 1300;
  const F: [number, number] = [190, floor - 30];
  const S: [number, number] = [730 + shake, floor - lerp(300, 160, down)];
  const H: [number, number] = [F[0] + (S[0] - F[0]) * 0.47, F[1] + (S[1] - F[1]) * 0.47];
  const hand: [number, number] = [S[0] + 20, floor - 22];
  // codo por IK (dobla hacia atrás)
  const L1 = 96, L2 = 90;
  const dx = hand[0] - S[0], dy = hand[1] - S[1], d = Math.min(L1 + L2 - 1, Math.hypot(dx, dy));
  const a = Math.atan2(dy, dx), cosA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
  const ang = a + Math.acos(Math.max(-1, Math.min(1, cosA)));
  const elbow: [number, number] = [S[0] + L1 * Math.cos(ang), S[1] + L1 * Math.sin(ang)];
  const ux = (S[0] - H[0]), uy = (S[1] - H[1]), ul = Math.hypot(ux, uy);
  const head: [number, number] = [S[0] + (ux / ul) * 120, S[1] + (uy / ul) * 120 - 70];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={110} y={1290} width={860} height={34} rx={14} fill="#2f6f8f" stroke={C.ink} strokeWidth={8} />
      <Limb pts={[H, F]} w={60} color={C.pants} />
      <ellipse cx={F[0] - 10} cy={F[1] + 14} rx={26} ry={40} fill={C.shoe} stroke={C.ink} strokeWidth={7} transform={`rotate(-20 ${F[0] - 10} ${F[1] + 14})`} />
      <Limb pts={[H, S]} w={150} color={C.hood} />
      <g transform={`translate(${head[0]} ${head[1]}) scale(0.95)`}><Head uid={uid} e={{ side: 1, look: [1, 0.4], ...e }} /></g>
      <Limb pts={[S, elbow, hand]} w={48} color={C.hood} hand />
    </g>
  );
};

const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const down = t < 0.3 ? 0 : t < 1.1 ? tw(t, 0.3, 1.1, 0, 1) : tw(t, 1.3, 2.4, 1, 0, (x) => x * x * (3 - 2 * x));
  const shake = t > 1.3 && t < 2.4 ? Math.sin(t * 60) * 4 : 0;
  const done = t > 2.4;
  const pop = usePop(2.4, 8);
  return (
    <Stage bg="#1d2a3d" push={0.03} origin={[540, 1100]} text={
      <g>
        <OText x={540} y={250} size={70} fill="#cfd6e6">FLEXIONES</OText>
        <OText x={540} y={440} size={260} scale={done ? 0.6 + pop * 0.4 : 1} fill={done ? C.turq : '#fff'} stroke={30}>{done ? '1' : '0'}</OText>
      </g>
    }>
      <rect width={1080} height={1920} fill="#1d2a3d" />
      <rect y={1300} width={1080} height={620} fill="#16202f" />
      <NicoPlank uid="s12" down={down} shake={shake} e={{ eyes: 'determined', mouth: down > 0.5 || shake ? 'grit' : 'flat', brows: 'angry', sweat: t > 1.2 }} />
      {done && Array.from({ length: 8 }).map((_, i) => {
        const q = tw(t, 2.4, 3.2, 0, 1);
        const [x, y] = step([540, 440], i * 45, 160 + q * 120);
        return <path key={i} d={`M ${x} ${y - 18} L ${x + 6} ${y} L ${x} ${y + 18} L ${x - 6} ${y} Z`} fill={C.yellow} opacity={1 - q} stroke={C.ink} strokeWidth={3} />;
      })}
    </Stage>
  );
};

const READ_POSE: Pose = { la: [-22, 128], ra: [22, -128] };
const HIPS_POSE: Pose = { la: [-48, 40], ra: [48, -40] };
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const b = [wt(p, 0), wt(p, 2), wt(p, 4)];
  const i = t >= b[2] ? 2 : t >= b[1] ? 1 : 0;
  const pop = usePop(b[i] - 0.05);
  const days = [1, 7, 30][i];
  const prev = [0, 1, 7][i];
  const fill = tw(t, b[i], b[i] + 0.5, prev / 30, days / 30);
  const bg = ['#16213a', '#1b3048', '#21455c'][i];
  const silS = [0.26, 0.55, 0.97][i], silX = [330, 770, 590][i], silY = [1010, 1300, 1416][i] - 232 * [0.26, 0.55, 0.97][i];
  const silO = [0.65, 0.8, 0.9][i];
  return (
    <Stage bg={bg} push={0.02} text={
      <g>
        <OText x={540} y={250} size={150} scale={pop} fill={i === 2 ? C.turq : '#fff'}>{`DÍA ${days}`}</OText>
        <rect x={190} y={370} width={700} height={44} rx={22} fill="#0b1220" stroke={C.ink} strokeWidth={8} />
        <rect x={196} y={376} width={688 * fill} height={32} rx={16} fill={C.turq} />
      </g>
    }>
      <rect width={1080} height={1920} fill={bg} />
      <rect y={1300} width={1080} height={620} fill="rgba(0,0,0,0.25)" />
      <Nico uid={`s13f${i}`} x={silX} y={silY} s={silS} pose={{}} e={{}} silhouette="sil" opacity={silO} />
      {i === 0 && <NicoPlank uid="s13p" down={0.5 + 0.5 * Math.sin(t * 5)} e={{ eyes: 'determined', mouth: 'grit', brows: 'angry', sweat: true }} x={60} y={60} s={0.9} />}
      {i === 1 && (
        <Nico uid="s13r" x={480} y={1200} s={0.95} pose={READ_POSE} e={{ eyes: 'open', mouth: 'smile', look: [0, 1] }}
          hold={<g transform="translate(0 -170) scale(0.95)"><Book /></g>} />
      )}
      {i === 2 && (
        <Nico uid="s13s" x={480} y={1200} s={1.0} pose={HIPS_POSE} e={{ eyes: 'determined', mouth: 'bigsmile', brows: 'up', look: [0.3, 0] }} />
      )}
    </Stage>
  );
};

const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const tNo = wt(p, 3), tSolo = wt(p, 5);
  const sun = tw(t, 0, 4, 0, 1);
  const merge = tw(t, tSolo - 0.6, tSolo + 0.3, 0, 1);
  const strike = tw(t, tNo, tNo + 0.4, 0, 1);
  const a = usePop(wt(p, 0) - 0.05), b = usePop(tSolo - 0.05, 9);
  return (
    <Stage bg="#2a1c3a" push={0.05} origin={[540, 1000]} text={
      <g>
        {t < tSolo - 0.05 ? (
          <g>
            <OText x={540} y={300} size={96} scale={a} fill="#fff">EL MAÑANA</OText>
            <OText x={540} y={410} size={96} scale={a} fill="#fff">PERFECTO</OText>
            <line x1={190} y1={355} x2={190 + 700 * strike} y2={355} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <OText x={540} y={290} size={130} scale={b} fill="#fff">SOLO EXISTE</OText>
            <OText x={540} y={440} size={170} scale={b} rot={-3} fill={C.yellow}>HOY.</OText>
          </g>
        )}
      </g>
    }>
      <defs>
        <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sun > 0.5 ? '#ff9a5a' : '#6a3e6e'} />
          <stop offset="1" stopColor="#ffd58a" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="#3a2a4a" />
      <rect y={1440} width={1080} height={480} fill="#2a1f36" />
      <g>
        <rect x={190} y={560} width={700} height={640} rx={14} fill="url(#dawn)" stroke={C.ink} strokeWidth={12} />
        <clipPath id="win"><rect x={196} y={566} width={688} height={628} /></clipPath>
        <g clipPath="url(#win)">
          <circle cx={540} cy={lerp(1250, 900, sun)} r={150} fill="#fff1b8" stroke={C.ink} strokeWidth={8} />
          <path d="M 190 1200 V 1060 H 280 V 990 H 360 V 1090 H 450 V 1020 H 560 V 1100 H 640 V 970 H 740 V 1060 H 890 V 1200 Z" fill="#4a2f4f" stroke={C.ink} strokeWidth={6} />
        </g>
        <path d="M 540 560 V 1200 M 190 880 H 890" stroke={C.ink} strokeWidth={12} />
      </g>
      <polygon points="190,1200 890,1200 1080,1920 0,1920" fill="#ffcf86" opacity={0.18 * sun} />
      <Nico uid="s14f" x={540 + lerp(140, 0, merge)} y={1250} s={lerp(1.02, 1, merge)} pose={HIPS_POSE} e={{}} silhouette="sil" opacity={lerp(0.85, 0, merge)} />
      <Nico uid="s14" x={540} y={1250} s={1.0} pose={lerpPose({ la: [-12, -4], ra: [12, 4] }, HIPS_POSE, merge)}
        e={merge > 0.5 ? { eyes: 'happy', mouth: 'smile', blush: true } : { eyes: 'open', mouth: 'o', look: [0.8, -0.2], brows: 'up' }} />
      {merge > 0 && merge < 1 && <circle cx={540} cy={1000} r={600 * merge} fill="none" stroke={C.turq} strokeWidth={30 * (1 - merge)} opacity={1 - merge} />}
    </Stage>
  );
};

const S15: React.FC<SP & { end: number }> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.05);
  const wave = Math.sin(t * 7);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  return (
    <Stage bg="#1b1f33" push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={270} size={110} scale={a} fill="#fff">¿QUÉ VAS A</OText>
        <OText x={540} y={400} size={128} scale={a} rot={-3} fill={C.yellow}>EMPEZAR HOY?</OText>
        {t > tEnd + 0.6 && (
          <g transform={`translate(540 1460) scale(${logo})`}>
            <rect x={-330} y={-70} width={660} height={140} rx={70} fill={C.turq} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MODO ENFOQUE</text>
          </g>
        )}
      </g>
    }>
      <rect width={1080} height={1920} fill="#1b1f33" />
      <g opacity={0.18}>
        {Array.from({ length: 12 }).map((_, i) => {
          const r = i * 0.5236 + t * 0.15;
          return <path key={i} d={`M 540 950 L ${540 + 1500 * Math.cos(r)} ${950 + 1500 * Math.sin(r)} L ${540 + 1500 * Math.cos(r + 0.22)} ${950 + 1500 * Math.sin(r + 0.22)} Z`} fill={C.turq} />;
        })}
      </g>
      <Nico uid="s15" x={540} y={1230} s={1.0} pose={{ la: [-48, 40], ra: [140 + wave * 8, 168 + wave * 22] }}
        e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      <g transform="translate(830 840)">
        <path d="M -90 -70 H 90 Q 110 -70 110 -50 V 30 Q 110 50 90 50 H -20 L -60 90 L -50 50 H -90 Q -110 50 -110 30 V -50 Q -110 -70 -90 -70 Z" fill="#fff" stroke={C.ink} strokeWidth={8} />
        <circle cx={-45} cy={-10} r={11} fill={C.ink} /><circle cx={0} cy={-10} r={11} fill={C.ink} /><circle cx={45} cy={-10} r={11} fill={C.ink} />
      </g>
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15];

export const Ep1: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP1_DURATION;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Sc L={LINES[i]} s0={from / 30} />
          </Sequence>
        );
      })}
      <Captions lines={LINES} hide={['l01', 'l09', 'l13', 'l14']} />
    </AbsoluteFill>
  );
};

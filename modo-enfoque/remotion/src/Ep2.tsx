import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import timeline from './ep2_timeline.json';
import { C, FONT, Head, Nico, OText, Pose, clamp, easeIn, handPos, step, tw, usePop, useT } from './lib';
import { Book, Dumbbell, HIPS_POSE, PHONE_POSE, Phone, READ_POSE, STAND_POWER, Stage, lerp, lerpPose } from './Ep1';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
const LINES = timeline.lines as Line[];
export const EP2_DURATION = Math.ceil((timeline.duration + 1.6) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;
void clamp;

/* ---------- decorado e iconos ---------- */
export const LivingRoom: React.FC<{ warm?: number }> = ({ warm = 0 }) => (
  <g>
    <rect width={1080} height={1920} fill={warm ? '#4a3328' : '#251f3a'} />
    <rect y={1460} width={1080} height={460} fill={warm ? '#3a271f' : '#1b162c'} />
    <line x1={0} y1={1460} x2={1080} y2={1460} stroke={C.ink} strokeWidth={8} />
    {/* cuadro en la pared */}
    <g transform="translate(160 640) rotate(-3)">
      <rect x={-80} y={-100} width={160} height={200} rx={8} fill={warm ? '#c98a4b' : '#3a3358'} stroke={C.ink} strokeWidth={8} />
      <path d="M -60 60 L -20 0 L 10 40 L 30 15 L 60 60 Z" fill={warm ? '#e7b277' : '#4a4270'} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    </g>
    {/* lámpara */}
    <g transform="translate(930 760)">
      <path d="M -70 0 L 70 0 L 40 -110 L -40 -110 Z" fill={warm ? '#ffd58a' : '#4b4466'} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 0 0 V 690" stroke={C.ink} strokeWidth={12} />
      <ellipse cx={0} cy={695} rx={60} ry={14} fill="#2a2338" stroke={C.ink} strokeWidth={6} />
      {warm > 0 && <ellipse cx={0} cy={250} rx={300} ry={420} fill="#ffcf86" opacity={0.12 * warm} />}
    </g>
  </g>
);
export const SofaBack: React.FC = () => (
  <g>
    <rect x={130} y={980} width={820} height={320} rx={70} fill="#7a3b4e" stroke={C.ink} strokeWidth={9} />
    <path d="M 540 1000 V 1260" stroke="#5e2c3c" strokeWidth={10} />
  </g>
);
export const SofaFront: React.FC = () => (
  <g>
    <rect x={100} y={1240} width={880} height={220} rx={40} fill="#8e475c" stroke={C.ink} strokeWidth={9} />
    <rect x={60} y={1120} width={150} height={340} rx={60} fill="#7a3b4e" stroke={C.ink} strokeWidth={9} />
    <rect x={870} y={1120} width={150} height={340} rx={60} fill="#7a3b4e" stroke={C.ink} strokeWidth={9} />
    <rect x={150} y={1450} width={30} height={40} fill={C.ink} /><rect x={900} y={1450} width={30} height={40} fill={C.ink} />
  </g>
);
const Bell = () => (
  <g>
    <path d="M -56 34 Q -58 -62 0 -64 Q 58 -62 56 34 L 74 56 H -74 Z" fill={C.yellow} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <circle cy={70} r={15} fill={C.yellow} stroke={C.ink} strokeWidth={7} />
    <circle cx={52} cy={-52} r={24} fill={C.red} stroke={C.ink} strokeWidth={6} />
  </g>
);
const Heart = () => (
  <path d="M 0 56 C -90 0 -78 -66 -34 -66 C -12 -66 0 -50 0 -38 C 0 -50 12 -66 34 -66 C 78 -66 90 0 0 56 Z" fill={C.red} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
);
const Play = () => (
  <g>
    <rect x={-60} y={-60} width={120} height={120} rx={30} fill="#9b6bff" stroke={C.ink} strokeWidth={8} />
    <path d="M -18 -24 L 26 0 L -18 24 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const Chat = () => (
  <g>
    <path d="M -70 -50 H 70 Q 86 -50 86 -34 V 24 Q 86 40 70 40 H -10 L -44 70 L -38 40 H -70 Q -86 40 -86 24 V -34 Q -86 -50 -70 -50 Z" fill="#7fd1ff" stroke={C.ink} strokeWidth={8} />
    <circle cx={-34} cy={-6} r={9} fill={C.ink} /><circle cx={0} cy={-6} r={9} fill={C.ink} /><circle cx={34} cy={-6} r={9} fill={C.ink} />
  </g>
);
const ICONS = [<Bell key="b" />, <Heart key="h" />, <Play key="p" />, <Chat key="c" />];

const DopaMeter: React.FC<{ x: number; y: number; level: number; label?: string; calm?: boolean }> = ({ x, y, level, label = 'DOPAMINA', calm }) => {
  const H = 560, lv = Math.max(0, Math.min(1, level));
  const col = calm ? C.turq : lv > 0.75 ? C.red : lv > 0.45 ? C.yellow : C.turq;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-60} y={-H} width={120} height={H} rx={60} fill="#0b1220" stroke={C.ink} strokeWidth={10} />
      <clipPath id={`dm-${x}`}><rect x={-52} y={-H + 8} width={104} height={H - 16} rx={52} /></clipPath>
      <g clipPath={`url(#dm-${x})`}>
        <rect x={-52} y={-8 - (H - 16) * lv} width={104} height={(H - 16) * lv + 10} fill={col} />
        <rect x={-40} y={-H + 20} width={18} height={H - 40} rx={9} fill="#fff" opacity={0.18} />
      </g>
      <text x={0} y={50} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{label}</text>
    </g>
  );
};

/* ---------- escenas ---------- */
const E1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.3), b = usePop(-0.15);
  const n = Math.round(tw(t, 0, 2.2, 61, 87));
  const tap = Math.abs(Math.sin(t * 9)) * 8;
  return (
    <Stage bg="#251f3a" push={0.05} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={290} size={90} rot={-3} scale={a} fill="#fff">¿POR QUÉ NO PUEDES</OText>
        <OText x={540} y={430} size={150} rot={-3} scale={b} fill={C.yellow}>SOLTARLO?</OText>
      </g>
    }>
      <LivingRoom />
      <g transform="translate(790 620) rotate(4)">
        <rect x={-150} y={-62} width={300} height={124} rx={20} fill="#0f0c1c" stroke={C.ink} strokeWidth={8} />
        <text x={0} y={-22} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#9aa6c9" style={{ dominantBaseline: 'middle' }}>DESBLOQUEOS HOY</text>
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={C.red} style={{ dominantBaseline: 'middle' }}>{n}</text>
      </g>
      <SofaBack />
      <Nico uid="e1" x={540} y={1300} s={1.0} pose={{ ...PHONE_POSE, legs: false }}
        e={{ eyes: 'tired', mouth: 'flat', look: [0, 0.9], glow: 0.8, reflect: true, blink: t > 1.4 && t < 1.52 ? 1 : 0 }}
        hold={<Phone x={0} y={-168 + tap * 0.3} />} />
      <SofaFront />
    </Stage>
  );
};

const E2: React.FC<SP> = (p) => {
  const { t } = useT();
  const at = [wt(p, 1), wt(p, 3), wt(p, 5)];
  const pos: [number, number][] = [[250, 640], [540, 520], [830, 640]];
  const labels = ['+1', '+1', '+1'];
  const hp = handPos(PHONE_POSE);
  const hit = at.some((x) => t > x && t < x + 0.45);
  return (
    <Stage bg="#3a1d4a" push={0.04} origin={[540, 1000]}>
      <rect width={1080} height={1920} fill="#3a1d4a" />
      <rect y={1460} width={1080} height={460} fill="#2b1438" />
      <Nico uid="e2" x={540} y={1240} s={1.0} pose={PHONE_POSE}
        e={hit ? { eyes: 'wide', mouth: 'smile', brows: 'up', look: [0, -0.8], glow: 0.6 } : { eyes: 'open', mouth: 'flat', look: [0, 0.9], glow: 0.6 }}
        hold={<Phone x={0} y={-168} />} />
      {at.map((st, i) => {
        if (t < st - 0.05) return null;
        const q = tw(t, st - 0.05, st + 0.3, 0, 1);
        const from: [number, number] = [540 + (hp.l[0] + hp.r[0]) / 2, 1240 - 168];
        const x = lerp(from[0], pos[i][0], q), y = lerp(from[1], pos[i][1], q);
        const sc = 0.4 + 0.75 * q + (q >= 1 ? Math.sin((t - st) * 4) * 0.03 : 0);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={110} fill="#fff" opacity={0.12} />
            {ICONS[i]}
            <OText x={95} y={-80} size={56} fill={C.yellow} opacity={q}>{labels[i]}</OText>
          </g>
        );
      })}
    </Stage>
  );
};

const E3: React.FC<SP> = (p) => {
  const { t } = useT();
  const tCh = wt(p, 5), tDop = wt(p, 8);
  const level = t < tCh - 0.1 ? 0.25 + 0.05 * Math.sin(t * 6) : t < tDop + 0.4 ? tw(t, tCh - 0.1, tCh + 0.25, 0.25, 0.97) : tw(t, tDop + 0.4, tDop + 1.6, 0.97, 0.45);
  const spark = t > tCh - 0.1 && t < tDop + 0.8;
  const dop = usePop(tDop - 0.05, 9);
  return (
    <Stage bg="#1a1336" push={0.05} origin={[480, 900]} text={
      t > tDop - 0.05 ? <OText x={540} y={300} size={150} rot={-3} scale={dop} fill={C.yellow}>DOPAMINA</OText> : null
    }>
      <rect width={1080} height={1920} fill="#1a1336" />
      {spark && Array.from({ length: 8 }).map((_, i) => {
        const a = i * 45 + 22;
        const [x1, y1] = step([450, 930], a, 330 + (Math.floor(t * 12) % 2) * 20);
        const [x2, y2] = step([450, 930], a + 6, 420);
        const [x3, y3] = step([450, 930], a - 4, 480);
        return <path key={i} d={`M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3}`} stroke={C.yellow} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
      })}
      <g transform="translate(450 930) scale(2.1)">
        <Head uid="e3" e={spark ? { eyes: 'happy', mouth: 'bigsmile', blush: true } : { eyes: 'open', mouth: 'flat', look: [0, 0.6] }} />
      </g>
      <DopaMeter x={920} y={1240} level={level} />
    </Stage>
  );
};

const E4: React.FC<SP> = (p) => {
  const { t } = useT();
  const q1 = usePop(wt(p, 4) - 0.05), dedo = usePop(wt(p, 13) - 0.05, 9);
  const tap = Math.max(0, Math.sin(t * 7)) * 40;
  return (
    <Stage bg="#22203a" push={0.04} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 4) - 0.05 && (
          <g>
            <OText x={540} y={290} size={110} scale={q1} fill="#fff">¿PARA QUÉ</OText>
            <OText x={540} y={420} size={130} scale={q1} rot={-3} fill={C.yellow}>ESFORZARTE?</OText>
          </g>
        )}
        {t > wt(p, 13) - 0.05 && <OText x={770} y={920} size={84} scale={dedo} rot={4} fill={C.turq}>A 1 DEDO</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#22203a" />
      <rect x={0} y={1200} width={1080} height={70} fill="#6b4a3a" stroke={C.ink} strokeWidth={9} />
      <rect x={0} y={1270} width={1080} height={650} fill="#1a1830" />
      {/* libro olvidado, con polvo y telaraña */}
      <g transform="translate(260 1120) scale(1.1)">
        <rect x={-120} y={-40} width={240} height={80} rx={10} fill="#4a6fa5" stroke={C.ink} strokeWidth={8} />
        <rect x={-110} y={-30} width={220} height={20} fill="#e9e2d2" stroke={C.ink} strokeWidth={4} />
        <path d="M -130 -60 Q -60 -150 20 -200 M -130 -60 L -40 -200 M -130 -60 L -110 -210 M -110 -165 Q -70 -170 -55 -140 M -95 -120 Q -60 -115 -50 -95" stroke="#cfd6e6" strokeWidth={3} fill="none" opacity={0.8} />
        {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={-100 + i * 22} cy={-50 - ((t * 20 + i * 13) % 60)} r={3} fill="#cfd6e6" opacity={0.5} />)}
      </g>
      <OText x={260} y={1360} size={54} fill="#9aa6c9">ESFUERZO</OText>
      {/* celular brillando y el dedo */}
      <ellipse cx={770} cy={1190} rx={190} ry={60} fill="#8ec5ff" opacity={0.22 + 0.1 * Math.sin(t * 6)} />
      <path d="M 650 1200 L 690 1150 L 900 1150 L 880 1200 Z" fill="#23252e" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 668 1190 L 698 1158 L 884 1158 L 866 1190 Z" fill="#9fd0ff" />
      <g transform={`translate(800 ${1080 - tap})`}>
        <path d="M 0 0 Q 160 -120 420 -240" stroke={C.ink} strokeWidth={104} fill="none" strokeLinecap="round" />
        <path d="M 0 0 Q 160 -120 420 -240" stroke={C.hood} strokeWidth={88} fill="none" strokeLinecap="round" />
        <circle cx={0} cy={0} r={52} fill={C.skin} stroke={C.ink} strokeWidth={9} />
        <rect x={-58} y={-6} width={30} height={76} rx={15} fill={C.skin} stroke={C.ink} strokeWidth={8} transform="rotate(20 -43 -6)" />
      </g>
      <OText x={770} y={1360} size={54} fill={C.turq}>PLACER</OText>
    </Stage>
  );
};

const E5: React.FC<SP> = (p) => {
  const { t } = useT();
  const b = [wt(p, 2), wt(p, 5), wt(p, 8)];
  const i = t >= b[2] - 0.1 ? 2 : t >= b[1] - 0.1 ? 1 : 0;
  const pop = usePop(b[i] - 0.1);
  const word = ['ABURRE', 'PESA', 'CANSA'][i];
  const bg = ['#24304a', '#3a2430', '#202a3a'][i];
  const LIFT: Pose = { la: [-20, 160], ra: [20, -160] };
  const lh = handPos(LIFT);
  const curl = Math.sin(t * 5) * 6;
  const shake = i === 1 ? Math.sin(t * 50) * 3 : 0;
  return (
    <Stage bg={bg} push={0.02} origin={[540, 1000]} text={
      <OText x={540} y={330} size={160} rot={-3} scale={pop} fill={[C.turq, C.red, C.yellow][i]}>{word}</OText>
    }>
      <rect width={1080} height={1920} fill={bg} />
      <rect y={1460} width={1080} height={460} fill="rgba(0,0,0,0.25)" />
      {i === 0 && (
        <Nico uid="e5a" x={540} y={1240} s={1.0} pose={READ_POSE}
          e={{ eyes: t % 2 < 1 ? 'tired' : 'closed', mouth: 'open', look: [0, 1] }}
          hold={<g transform="translate(0 -170) scale(0.95)"><Book /></g>} />
      )}
      {i === 1 && (
        <Nico uid="e5b" x={540 + shake} y={1240} s={1.0} pose={LIFT}
          e={{ eyes: 'determined', mouth: 'grit', brows: 'angry', sweat: true }}
          front={<g>{[lh.l, lh.r].map((h, k) => <g key={k} transform={`translate(${h[0]} ${h[1] + curl}) scale(0.6)`}><Dumbbell /></g>)}</g>} />
      )}
      {i === 2 && (
        <g>
          <Nico uid="e5c" x={540} y={1240} s={1.0} pose={READ_POSE} e={{ eyes: 'closed', mouth: 'o', headTilt: 0 } as any}
            front={<g transform="translate(0 -150) rotate(-6)"><rect x={-110} y={-75} width={220} height={150} rx={12} fill="#e8d7b0" stroke={C.ink} strokeWidth={8} /><path d="M -80 -35 H 80 M -80 0 H 60 M -80 35 H 70" stroke="#8b7a5a" strokeWidth={6} /><text x={0} y={-50} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MATE</text></g>} />
          {[0, 1, 2].map((k) => {
            const q = ((t * 0.8 + k / 3) % 1);
            return <OText key={k} x={700 + q * 120} y={700 - q * 260} size={60 + k * 10} fill="#cfe2ff" opacity={1 - q}>Z</OText>;
          })}
        </g>
      )}
    </Stage>
  );
};

const E6: React.FC<SP> = (p) => {
  const { t } = useT();
  const tS = wt(p, 8);
  const speed = tw(t, 0, tS, 1.2, 5, easeIn);
  const ang = t * speed;
  const sob = usePop(tS - 0.05, 8);
  const sh = t > tS ? Math.sin(t * 60) * 6 : 0;
  return (
    <Stage bg="#2a1630" push={0.06} origin={[540, 920]} text={
      <g>
        {t < tS - 0.05 && <OText x={540} y={300} size={110} fill="#fff" opacity={tw(t, wt(p, 0), wt(p, 0) + 0.2, 0, 1)}>NO ERES DÉBIL</OText>}
        {t >= tS - 0.05 && <OText x={540 + sh} y={310} size={104} rot={-2} scale={sob} fill={C.red}>SOBREESTIMULADO</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a1630" />
      {t > tS && <rect width={1080} height={1920} fill={C.red} opacity={0.12 + 0.08 * Math.sin(t * 20)} />}
      <g transform={`translate(${540 + sh} 920) scale(2.0)`}>
        <Head uid="e6" e={t > tS - 0.2 ? { eyes: 'wide', mouth: 'wobble', brows: 'sad', sweat: true, look: [Math.sin(t * 9), Math.cos(t * 9)] } : { eyes: 'open', mouth: 'flat', look: [Math.sin(ang), Math.cos(ang) * 0.5] }} />
      </g>
      {Array.from({ length: 8 }).map((_, k) => {
        const a = ang + (k * Math.PI) / 4;
        const r = 380 + 30 * Math.sin(t * 3 + k);
        return <g key={k} transform={`translate(${540 + Math.cos(a) * r} ${920 + Math.sin(a) * r * 0.75}) scale(0.75)`}>{ICONS[k % 4]}</g>;
      })}
    </Stage>
  );
};

const E7: React.FC<SP> = (p) => {
  const { t } = useT();
  const slide = tw(t, wt(p, 1), wt(p, 3), 0, 1);
  const off = t > wt(p, 3) + 0.05;
  const spin = usePop(wt(p, 5) - 0.1, 10);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1080} height={1920}>
        <g transform="translate(540 900)">
          <rect x={-250} y={-450} width={500} height={900} rx={60} fill="#111" stroke="#2a2a33" strokeWidth={12} />
          {!off ? (
            <g>
              <rect x={-222} y={-420} width={444} height={840} rx={36} fill="#1d2233" />
              <rect x={-180} y={-60} width={360} height={110} rx={55} fill="#2f364d" />
              <text x={30} y={-4} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#9aa6c9" style={{ dominantBaseline: 'middle' }}>apagar</text>
              <circle cx={-125 + 250 * slide} cy={-5} r={46} fill="#fff" />
              <path d={`M ${-140 + 250 * slide} -22 L ${-140 + 250 * slide} 12 M ${-125 + 250 * slide} -30 V -2`} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
            </g>
          ) : (
            <g transform={`scale(${spin}) rotate(${t * 220})`}>
              <path d="M 0 -150 A 150 150 0 1 1 -130 -75" stroke={C.turq} strokeWidth={36} fill="none" strokeLinecap="round" />
              <path d="M -170 -150 L -120 -50 L -60 -130 Z" fill={C.turq} />
            </g>
          )}
        </g>
        {off && <OText x={540} y={300} size={130} scale={spin} fill={C.turq}>REINICIAR</OText>}
      </svg>
    </AbsoluteFill>
  );
};

const Box: React.FC<{ x: number; y: number; lid: number; label?: string }> = ({ x, y, lid, label }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`translate(120 -110) rotate(${115 * (1 - lid)})`}>
      <rect x={-240} y={-14} width={240} height={26} rx={8} fill="#c99a62" stroke={C.ink} strokeWidth={8} />
    </g>
    <rect x={-120} y={-110} width={240} height={150} rx={10} fill="#b98a55" stroke={C.ink} strokeWidth={9} />
    <path d="M -120 -60 H 120" stroke="#8d6538" strokeWidth={6} />
    {label && <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{label}</text>}
  </g>
);
const E8: React.FC<SP> = (p) => {
  const { t } = useT();
  const tH = wt(p, 5);
  const t0 = tH - 0.75, t1 = tH - 0.15;
  const fly = tw(t, t0, t1, 0, 1, (x: number) => x);
  const lid = tw(t, t1 + 0.05, t1 + 0.35, 0, 1);
  const timer = usePop(wt(p, 6) - 0.05);
  const secs = Math.max(0, 3600 - Math.floor(Math.max(0, t - (wt(p, 6) - 0.05)) * 7));
  const mm = String(Math.floor(secs / 60) % 60).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
  const NX = 360, NY = 1260, S = 1.05;
  const TOSS: Pose = { la: [-22, 128], ra: [70, 100] };
  const pose: Pose = lerpPose(PHONE_POSE, TOSS, tw(t, t0 - 0.2, t0 + 0.05, 0, 1));
  const start: [number, number] = [NX, NY - 168 * S];
  const end: [number, number] = [800, 1300];
  const px = lerp(start[0], end[0], fly), py = lerp(start[1], end[1], fly) - Math.sin(fly * Math.PI) * 300;
  const bump = t > t1 + 0.3 && t < t1 + 0.5 ? Math.sin((t - t1 - 0.3) * 30) * 6 : 0;
  return (
    <Stage bg="#251f3a" push={0.03} origin={[540, 1000]} text={
      t > wt(p, 6) - 0.05 ? (
        <g transform={`translate(540 330) scale(${timer})`}>
          <rect x={-260} y={-90} width={520} height={180} rx={30} fill="#0f0c1c" stroke={C.ink} strokeWidth={10} />
          <text x={0} y={6} textAnchor="middle" fontFamily="DejaVu Sans Mono, monospace" fontWeight={700} fontSize={110} fill={C.turq} style={{ dominantBaseline: 'middle' }}>{secs >= 3600 ? '1:00:00' : `0:${mm}:${ss}`}</text>
        </g>
      ) : null
    }>
      <LivingRoom />
      <Nico uid="e8" x={NX} y={NY} s={S} pose={pose}
        e={fly > 0 ? { eyes: 'determined', mouth: 'smirk', brows: 'angry', look: [1, 0.3] } : { eyes: 'determined', mouth: 'flat', brows: 'angry', look: [0, 0.9], glow: 0.5 }}
        hold={fly <= 0 ? <Phone x={0} y={-168} /> : undefined} />
      {fly > 0 && lid < 0.6 && (
        <g>
          <circle cx={px} cy={py} r={80} fill="#8ec5ff" opacity={0.18} />
          <Phone x={px} y={py} s={1.2} rot={fly * 300} />
        </g>
      )}
      <g transform={`translate(0 ${bump})`}><Box x={800} y={1400} lid={lid} label={lid >= 1 ? 'FUERA' : undefined} /></g>
    </Stage>
  );
};

const E9: React.FC<SP> = (p) => {
  const { t } = useT();
  const fid = Math.sin(t * 14);
  const bounce = Math.abs(Math.sin(t * 16)) * 8;
  const secs = 3600 - 12 - Math.floor(t * 3);
  const mm = String(Math.floor(secs / 60) % 60).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
  const calm = t > wt(p, 6) - 0.1;
  const pose: Pose = { la: [-30 + fid * 10, 120 + fid * 20], ra: [30 - fid * 10, -120 - fid * 20], legs: false };
  return (
    <Stage bg="#251f3a" push={0.04} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={300} size={120} fill="#fff">{`0:${mm}:${ss}`}</OText>
        {!calm && [0, 1].map((k) => {
          const q = (t * 1.3 + k * 0.5) % 1;
          return <OText key={k} x={250 - k * 60} y={1080 - q * 120} size={56} rot={-10} fill="#9aa6c9" opacity={1 - q}>¿bzz?</OText>;
        })}
      </g>
    }>
      <LivingRoom />
      <SofaBack />
      <Nico uid="e9" x={540} y={1300 - bounce * (calm ? 0 : 1)} s={1.0} pose={pose}
        e={calm ? { eyes: 'open', mouth: 'smile', look: [0, 0] } : { eyes: 'wide', mouth: 'wobble', brows: 'sad', sweat: true, look: [1, 0.5] }} />
      <SofaFront />
    </Stage>
  );
};

const E10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.05), b = usePop(wt(p, 6) - 0.05);
  const steam = (k: number) => `M ${300 + k * 20} ${1180 - ((t * 60 + k * 30) % 90)} q 15 -20 0 -40 q -15 -20 0 -40`;
  return (
    <Stage bg="#4a3328" push={0.05} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={290} size={120} scale={a} fill="#fff">LO SIMPLE</OText>
        <OText x={540} y={430} size={110} scale={b} rot={-3} fill={C.yellow}>SE SIENTE BIEN</OText>
      </g>
    }>
      <LivingRoom warm={1} />
      <SofaBack />
      <Nico uid="e10" x={540} y={1300} s={1.0} pose={{ ...READ_POSE, legs: false }}
        e={{ eyes: 'open', mouth: 'smile', look: [0, 1], blush: true, blink: t > 1.8 && t < 1.92 ? 1 : 0 }}
        hold={<g transform="translate(0 -170) scale(0.95)"><Book /></g>} />
      <SofaFront />
      <g transform="translate(300 1230)">
        <rect x={-40} y={-50} width={80} height={90} rx={12} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <path d="M 40 -30 q 30 0 30 25 q 0 25 -30 25" stroke={C.ink} strokeWidth={7} fill="none" />
      </g>
      {[0, 1].map((k) => <path key={k} d={steam(k)} stroke="#fff" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" transform="translate(-300 0) translate(290 0)" />)}
    </Stage>
  );
};

const E11: React.FC<SP> = (p) => {
  const { t } = useT();
  const tEsc = wt(p, 3), tDec = wt(p, 7);
  const snap = tw(t, tDec - 0.1, tDec + 0.2, 0, 1);
  const k = tw(t, tDec - 0.1, tDec + 0.35, 0, 1);
  const esc = usePop(tEsc - 0.05), dec = usePop(tDec - 0.05, 9);
  const base: Pose = { la: [-20, -10], ra: [14, 4] };
  const pose = lerpPose(base, STAND_POWER, k);
  const hp = handPos(base);
  const wrist: [number, number] = [380 + hp.r[0], 1240 + hp.r[1]];
  const ph: [number, number] = [840, 1330];
  const links = 9;
  return (
    <Stage bg="#1e2238" push={0.03} origin={[540, 1000]} text={
      <g>
        {t < tDec - 0.05 && t > tEsc - 0.05 && <OText x={540} y={320} size={140} scale={esc} rot={-3} fill={C.red}>¿ESCLAVO?</OText>}
        {t >= tDec - 0.05 && <OText x={540} y={320} size={140} scale={dec} rot={-3} fill={C.turq}>TÚ DECIDES.</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#1e2238" />
      <rect y={1460} width={1080} height={460} fill="#161a2c" />
      {/* celular gigante como bola de presidiario */}
      <g transform={`translate(${ph[0]} ${ph[1]}) rotate(-8) scale(${lerp(1, 0.75, k)})`}>
        <rect x={-110} y={-190} width={220} height={380} rx={34} fill="#23252e" stroke={C.ink} strokeWidth={10} />
        <rect x={-90} y={-165} width={180} height={320} rx={22} fill={k > 0.5 ? '#1d2233' : '#9fd0ff'} />
      </g>
      {Array.from({ length: links }).map((_, i) => {
        const q = (i + 0.5) / links;
        let x = lerp(wrist[0], ph[0] - 60, q), y = lerp(wrist[1], ph[1] - 150, q) + Math.sin(q * Math.PI) * 60;
        let rot = i % 2 ? 90 : 0;
        if (snap > 0) {
          const dir = i < links / 2 ? -1 : 1;
          x += dir * snap * (80 + i * 18); y += snap * snap * 400 - snap * 150 * (1 + (i % 3)); rot += snap * 300 * dir;
        }
        return <ellipse key={i} cx={x} cy={y} rx={24} ry={14} fill="none" stroke="#9aa0ad" strokeWidth={9} transform={`rotate(${rot} ${x} ${y})`} opacity={1 - snap * 0.6} />;
      })}
      <Nico uid="e11" x={380} y={1240} s={1.0} pose={pose}
        e={k > 0.5 ? { eyes: 'determined', mouth: 'smirk', brows: 'angry', look: [0.3, 0] } : { eyes: 'sad', mouth: 'frown', brows: 'sad', look: [1, 0.6] }} />
      {snap > 0 && snap < 1 && <circle cx={wrist[0] + 60} cy={wrist[1]} r={140 * snap} fill="none" stroke={C.yellow} strokeWidth={16 * (1 - snap)} />}
    </Stage>
  );
};

const E12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const wave = Math.sin(t * 7);
  const yo = usePop(wt(p, 11) - 0.05, 9);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  return (
    <Stage bg="#1b1f33" push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={260} size={100} scale={a} fill="#fff">RETO:</OText>
        <OText x={540} y={390} size={94} scale={a} rot={-3} fill={C.yellow}>1 HORA SIN CELULAR</OText>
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
      <Nico uid="e12" x={480} y={1230} s={1.0} pose={{ ...HIPS_POSE, ra: [140 + wave * 8, 168 + wave * 22] }}
        e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      <g transform={`translate(820 820) scale(${t > wt(p, 11) - 0.05 ? 0.8 + yo * 0.2 : 0.8})`}>
        <path d="M -150 -80 H 150 Q 175 -80 175 -55 V 45 Q 175 70 150 70 H -20 L -70 120 L -60 70 H -150 Q -175 70 -175 45 V -55 Q -175 -80 -150 -80 Z" fill="#fff" stroke={C.ink} strokeWidth={9} />
        {t > wt(p, 11) - 0.05 ? (
          <text x={0} y={-4} textAnchor="middle" fontFamily={FONT} fontSize={74} fill={C.ink} style={{ dominantBaseline: 'middle' }}>YO PUEDO</text>
        ) : (
          <g><circle cx={-50} cy={-6} r={13} fill={C.ink} /><circle cx={0} cy={-6} r={13} fill={C.ink} /><circle cx={50} cy={-6} r={13} fill={C.ink} /></g>
        )}
      </g>
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [E1, E2, E3, E4, E5, E6, E7, E8, E9, E10, E11, E12];

export const Ep2: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP2_DURATION;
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

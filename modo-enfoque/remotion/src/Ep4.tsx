import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import timeline from './ep4_timeline.json';
import { C, FONT, Head, Nico, OText, Pose, tw, usePop, useT } from './lib';
import { Book, HIPS_POSE, PHONE_POSE, Phone, READ_POSE, STAND_POWER, STAND_SAD, Stage, lerp, lerpPose } from './Ep1';
import { Battery, Cross, GRAY, walkPose } from './Ep3';
import { Captions } from './Captions';

type Word = { w: string; t: number; e: number };
type Line = { id: string; text: string; start: number; end: number; words: Word[] };
type SP = { L: Line; s0: number };
const LINES = timeline.lines as Line[];
export const EP4_DURATION = Math.ceil((timeline.duration + 1.6) * 30);
const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;
const SEA = '#16324a';

/* ---------- iconos ---------- */
const Trophy = () => (
  <g>
    <path d="M -44 -50 H 44 V -10 Q 44 30 0 34 Q -44 30 -44 -10 Z" fill={C.yellow} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -44 -36 Q -74 -36 -70 -10 Q -66 10 -40 8 M 44 -36 Q 74 -36 70 -10 Q 66 10 40 8" stroke={C.ink} strokeWidth={7} fill="none" />
    <rect x={-10} y={32} width={20} height={18} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
    <rect x={-34} y={48} width={68} height={16} rx={4} fill="#b5832a" stroke={C.ink} strokeWidth={6} />
  </g>
);
const Muscle = () => (
  <path d="M -60 40 Q -70 -10 -40 -30 L -20 -60 Q -6 -76 10 -62 L 4 -40 Q 30 -48 50 -26 Q 72 0 56 30 Q 40 52 0 50 Z" fill={C.skin} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
);
const Sun = () => (
  <g>
    <rect x={-70} y={-60} width={140} height={120} rx={14} fill="#ff9a62" stroke={C.ink} strokeWidth={6} />
    <circle cx={0} cy={6} r={30} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
    <rect x={-70} y={20} width={140} height={40} fill="#3fa7d6" stroke={C.ink} strokeWidth={5} />
  </g>
);
const ChartUp = () => (
  <g>
    <rect x={-70} y={-60} width={140} height={120} rx={14} fill="#1d2a3a" stroke={C.ink} strokeWidth={6} />
    <path d="M -50 36 L -14 4 L 10 20 L 50 -36" stroke={C.turq} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 26 -36 H 50 V -12" stroke={C.turq} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const ICONS = [<Trophy key="t" />, <Muscle key="m" />, <Sun key="s" />, <ChartUp key="c" />];

const Post: React.FC<{ x: number; y: number; s?: number; rot?: number; icon: React.ReactNode; label?: string; likes?: string }> = ({ x, y, s = 1, rot = 0, icon, label, likes = '12.4K' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-150} y={-150} width={300} height={320} rx={24} fill="#fff" stroke={C.ink} strokeWidth={9} />
    <circle cx={-110} cy={-112} r={20} fill={GRAY} stroke={C.ink} strokeWidth={5} />
    <rect x={-80} y={-122} width={110} height={18} rx={9} fill="#d8dbe4" />
    <rect x={-130} y={-80} width={260} height={170} rx={14} fill="#eef0f5" />
    <g transform="translate(0 6) scale(1.1)">{icon}</g>
    <path d="M -122 132 c -10 -12 -26 -2 -14 12 l 14 14 l 14 -14 c 12 -14 -4 -24 -14 -12 z" fill={C.red} />
    <text x={-92} y={142} fontFamily={FONT} fontSize={30} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{likes}</text>
    {label && <text x={0} y={-196} textAnchor="middle" fontFamily={FONT} fontSize={46} fill="#fff" stroke={C.ink} strokeWidth={9} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{label}</text>}
  </g>
);

const Stamp: React.FC<{ x: number; y: number; k: number; txt?: string; col?: string }> = ({ x, y, k, txt = '¡GANASTE!', col = C.yellow }) => (
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(-10) scale(${1 + (1 - Math.min(1, k)) * 1.2})`} opacity={Math.min(1, k * 2)}>
      <rect x={-260} y={-80} width={520} height={160} rx={24} fill="none" stroke={col} strokeWidth={14} />
      <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={100} fill={col} stroke={C.ink} strokeWidth={10} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{txt}</text>
    </g>
  )
);

const Floor: React.FC<{ bg: string; floor?: string; y?: number }> = ({ bg, floor = 'rgba(0,0,0,0.25)', y = 1300 }) => (
  <g><rect width={1080} height={1920} fill={bg} /><rect y={y} width={1080} height={1920 - y} fill={floor} /></g>
);

/* pista de carreras con carriles horizontales */
const Lanes: React.FC<{ n: number; y0: number; h: number; hi?: number; off?: number }> = ({ n, y0, h, hi = -1, off = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <g key={i}>
        <rect x={0} y={y0 + i * h} width={1080} height={h} fill={i === hi ? '#1f5a5a' : i % 2 ? '#7a3434' : '#8a3c3c'} />
        <line x1={0} y1={y0 + i * h} x2={1080} y2={y0 + i * h} stroke="#f2e8dc" strokeWidth={6} />
        {Array.from({ length: 7 }).map((_, k) => <line key={k} x1={((k * 200 - off) % 1400 + 1400) % 1400 - 160} y1={y0 + i * h + h / 2} x2={((k * 200 - off) % 1400 + 1400) % 1400 - 100} y2={y0 + i * h + h / 2} stroke="#f2e8dc" strokeWidth={4} opacity={0.35} />)}
      </g>
    ))}
    <line x1={0} y1={y0 + n * h} x2={1080} y2={y0 + n * h} stroke="#f2e8dc" strokeWidth={6} />
  </g>
);

const Ghost: React.FC<{ uid: string; x: number; y: number; s?: number; pose?: Pose; e?: any; flip?: boolean; op?: number }> = ({ uid, x, y, s = 1, pose = {}, e = {}, flip, op = 0.5 }) => (
  <Nico uid={uid} x={x} y={y} s={s} flip={flip} pose={{ ...pose, body: '#9fb3c8' }} e={e} opacity={op} />
);

/* ---------- escenas ---------- */
const G1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.3), b = usePop(-0.15);
  const scroll = t * 230;
  return (
    <Stage bg="#1c1a30" push={0.04} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={280} size={120} rot={-3} scale={a} fill="#fff">TODOS VAN</OText>
        <OText x={540} y={420} size={132} rot={-3} scale={b} fill={C.yellow}>MEJOR QUE TÚ</OText>
      </g>
    }>
      <Floor bg="#1c1a30" y={1330} />
      <g transform="translate(640 880)">
        <rect x={-230} y={-360} width={460} height={720} rx={50} fill="#23252e" stroke={C.ink} strokeWidth={12} />
        <clipPath id="g1clip"><rect x={-205} y={-330} width={410} height={660} rx={30} /></clipPath>
        <rect x={-205} y={-330} width={410} height={660} rx={30} fill="#e3e6ee" />
        <g clipPath="url(#g1clip)">
          {Array.from({ length: 8 }).map((_, i) => {
            const y = ((i * 360 - scroll) % 2880 + 2880) % 2880 - 520;
            return <Post key={i} x={0} y={y} s={1.15} icon={ICONS[i % 4]} likes={['24.1K', '8.9K', '51K', '12.4K'][i % 4]} />;
          })}
        </g>
      </g>
      <Nico uid="g1" x={230} y={1330} s={0.75} pose={PHONE_POSE} e={{ eyes: 'tired', mouth: 'frown', brows: 'sad', look: [1, -0.4], glow: 0.5 }}
        hold={<Phone x={0} y={-168} />} />
    </Stage>
  );
};

const G2: React.FC<SP> = (p) => {
  const { t } = useT();
  const at = [wt(p, 3), wt(p, 8), wt(p, 11)];
  const P: [number, number, number][] = [[225, 620, -6], [830, 600, 5], [540, 900, -2]];
  const labels = ['CUERPO', 'NEGOCIO', 'VIDA PERFECTA'];
  const icons = [<Muscle key="m" />, <ChartUp key="c" />, <Sun key="s" />];
  const n = at.filter((x) => t > x - 0.1).length;
  return (
    <Stage bg="#24203a" push={0.03} origin={[540, 1000]}>
      <Floor bg="#24203a" y={1330} />
      {at.map((st, i) => {
        if (t < st - 0.1) return null;
        const q = Math.min(1, (t - st + 0.1) * 4);
        const sc = 0.92 * (0.6 + 0.4 * q) + (q < 1 ? Math.sin(q * Math.PI) * 0.15 : 0);
        return <Post key={i} x={P[i][0]} y={P[i][1]} rot={P[i][2]} s={sc} icon={icons[i]} label={labels[i]} likes={['32K', '18K', '99K'][i]} />;
      })}
      <Nico uid="g2" x={540} y={1380} s={0.6} pose={STAND_SAD}
        e={n >= 3 ? { eyes: 'sad', mouth: 'wobble', brows: 'sad', look: [0, -1] } : { eyes: 'wide', mouth: 'o', brows: 'up', look: [n === 1 ? 1 : -1, -1] }} />
    </Stage>
  );
};

const G3: React.FC<SP> = (p) => {
  const { t } = useT();
  const at = usePop(wt(p, 4) - 0.05);
  return (
    <Stage bg="#1f2a3a" push={0.02} origin={[540, 1000]} text={
      t > wt(p, 4) - 0.05 ? <OText x={540} y={330} size={160} scale={at} rot={-3} fill={C.red}>ATRASADO</OText> : null
    }>
      <rect width={1080} height={1920} fill="#1f2a3a" />
      <Lanes n={3} y0={800} h={200} off={t * 120} />
      {[0, 1].map((k) => (
        <Nico key={k} uid={`g3r${k}`} x={760 + k * 170 + t * 40} y={880 + k * 200} s={0.5} pose={{ ...walkPose(t + k, 13, 34), body: GRAY }} e={{ eyes: 'happy', mouth: 'bigsmile' }} />
      ))}
      <Nico uid="g3" x={170} y={1280} s={0.5} pose={walkPose(t, 6, 18)} e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', sweat: true, look: [1, 0] }} />
    </Stage>
  );
};

const Iceberg: React.FC<{ t: number; reveal: number }> = ({ t, reveal }) => {
  const bob = Math.sin(t * 1.5) * 6;
  return (
    <g transform={`translate(0 ${bob})`}>
      <path d="M 120 1000 L 300 1500 L 560 1720 L 840 1560 L 980 1080 Z" fill="#9fd3e6" opacity={0.25 + 0.55 * reveal} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M 420 820 L 500 680 L 560 720 L 640 820 Z" fill="#e8f6fb" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <g transform="translate(530 650) scale(0.8)"><Trophy /></g>
    </g>
  );
};
const G4: React.FC<SP> = (p) => {
  const { t } = useT();
  const v = usePop(wt(p, 6) - 0.05), pr = usePop(wt(p, 10) - 0.05, 9);
  const reveal = tw(t, wt(p, 9), wt(p, 10) + 0.4, 0, 1);
  return (
    <Stage bg="#0f2236" push={0.03} origin={[540, 1100]} text={
      <g>
        {t > wt(p, 6) - 0.05 && <OText x={540} y={330} size={100} scale={v} rot={-3} fill={C.yellow}>SU MEJOR MOMENTO</OText>}
        {t > wt(p, 10) - 0.05 && <OText x={560} y={1220} size={96} scale={pr} fill="#fff">SU PROCESO</OText>}
      </g>
    }>
      <rect width={1080} height={820} fill="#0f2236" />
      <rect y={820} width={1080} height={1100} fill={SEA} />
      <Iceberg t={t} reveal={reveal} />
      <path d={`M 0 820 ${Array.from({ length: 12 }).map((_, i) => `Q ${i * 90 + 45} ${820 + Math.sin(t * 3 + i) * 10} ${(i + 1) * 90} 820`).join(' ')}`} stroke="#8ec5ff" strokeWidth={6} fill="none" />
    </Stage>
  );
};

const G5: React.FC<SP> = (p) => {
  const { t } = useT();
  const items = [
    { at: wt(p, 3), y: 860, txt: 'SIN GANAS', icon: (
      <g><circle r={52} fill="#fff" stroke={C.ink} strokeWidth={7} /><path d="M 0 0 V -32 M 0 0 L 22 10" stroke={C.ink} strokeWidth={7} strokeLinecap="round" /><text x={60} y={-46} fontFamily={FONT} fontSize={40} fill="#cfe2ff">z z</text></g>
    ) },
    { at: wt(p, 7), y: 1040, txt: 'FALLÓ x12', icon: <g><Cross x={-36} y={0} s={0.9} /><Cross x={0} y={0} s={0.9} /><Cross x={36} y={0} s={0.9} /></g> },
    { at: wt(p, 10), y: 1220, txt: '0 APLAUSOS', icon: (
      <g>{[-44, 0, 44].map((x) => <g key={x}><rect x={x - 18} y={-10} width={36} height={40} rx={6} fill="#5a6378" stroke={C.ink} strokeWidth={5} /><rect x={x - 18} y={-36} width={36} height={28} rx={6} fill="#5a6378" stroke={C.ink} strokeWidth={5} /></g>)}</g>
    ) },
  ];
  const head = usePop(0);
  return (
    <Stage bg={SEA} push={0.02} origin={[540, 1200]} text={
      <OText x={540} y={330} size={130} scale={head} rot={-3} fill="#9fd3e6">LO QUE NO VES</OText>
    }>
      <rect width={1080} height={1920} fill={SEA} />
      <path d="M 60 560 L 280 1700 L 560 1880 L 860 1720 L 1030 560 Z" fill="#9fd3e6" opacity={0.3} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={100 + ((i * 113) % 900)} cy={1800 - ((t * 60 + i * 170) % 1200)} r={6 + (i % 3) * 3} fill="#cfe9f5" opacity={0.35} />)}
      {items.map((it, i) => {
        if (t < it.at - 0.1) return null;
        const q = Math.min(1, (t - it.at + 0.1) * 5);
        return (
          <g key={i} transform={`translate(0 ${(1 - q) * 40})`} opacity={q}>
            <g transform={`translate(330 ${it.y - 130})`}>{it.icon}</g>
            <text x={420} y={it.y - 130} fontFamily={FONT} fontSize={70} fill="#fff" stroke={C.ink} strokeWidth={10} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{it.txt}</text>
          </g>
        );
      })}
    </Stage>
  );
};

const G5b: React.FC<SP> = (p) => {
  const { t } = useT();
  const n = Math.round(tw(t, wt(p, 5), wt(p, 7) + 0.4, 1, 100));
  const cien = usePop(wt(p, 6) - 0.05);
  return (
    <Stage bg="#1d1f2e" push={0.04} origin={[540, 900]} text={
      t > wt(p, 6) - 0.05 ? (
        <g>
          <OText x={540} y={290} size={130} scale={cien} rot={-3} fill={C.yellow}>{`${n} DÍAS`}</OText>
          <OText x={540} y={420} size={90} scale={cien} fill="#fff">QUE NADIE GRABÓ</OText>
        </g>
      ) : null
    }>
      <rect width={1080} height={1920} fill="#1d1f2e" />
      {Array.from({ length: 9 }).map((_, i) => {
        const show = t > wt(p, 5) + i * 0.12;
        if (!show) return null;
        const a = -24 + i * 6;
        return (
          <g key={i} transform={`translate(540 1000) rotate(${a}) translate(0 -40)`}>
            <rect x={-170} y={-200} width={340} height={400} rx={16} fill="#3a3f55" stroke={C.ink} strokeWidth={7} />
            <text x={0} y={-150} textAnchor="middle" fontFamily={FONT} fontSize={36} fill="#9aa6c9" style={{ dominantBaseline: 'middle' }}>{`DÍA ${i * 11 + 3}`}</text>
          </g>
        );
      })}
      <g transform="translate(540 1000) rotate(2)">
        <rect x={-200} y={-240} width={400} height={470} rx={10} fill="#fff" stroke={C.ink} strokeWidth={9} />
        <g transform="translate(0 -40) scale(2.2)"><Sun /></g>
        <g transform="translate(0 -40)"><Trophy /></g>
        <text x={0} y={190} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={C.ink} style={{ dominantBaseline: 'middle' }}>1 FOTO</text>
      </g>
    </Stage>
  );
};

const BookStack: React.FC<{ x: number; y: number; pages: number; label: string; col: string; k: number }> = ({ x, y, pages, label, col, k }) => {
  if (k <= 0) return null;
  const h = 30 + pages * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-150} y={-h} width={300} height={h} rx={14} fill={col} stroke={C.ink} strokeWidth={9} />
      <rect x={130} y={-h + 10} width={14} height={h - 20} fill="#f4eedf" />
      {Array.from({ length: Math.floor(pages / 3) }).map((_, i) => <line key={i} x1={-130} y1={-h + 30 + i * 40} x2={110} y2={-h + 30 + i * 40} stroke={C.ink} strokeWidth={3} opacity={0.25} />)}
      <text x={0} y={-h / 2} textAnchor="middle" fontFamily={FONT} fontSize={pages > 10 ? 64 : 44} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{label}</text>
    </g>
  );
};
const G6: React.FC<SP> = (p) => {
  const k1 = usePop(wt(p, 3) - 0.05), k2 = usePop(wt(p, 7) - 0.05);
  const { t } = useT();
  return (
    <Stage bg="#221f35" push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={330} y={1150} size={70} fill={C.turq} opacity={k1}>TÚ</OText>
        <OText x={780} y={460} size={70} fill={GRAY} opacity={k2}>ELLOS</OText>
      </g>
    }>
      <Floor bg="#221f35" y={1300} />
      <BookStack x={330} y={1300} pages={4} label="CAP. 1" col="#2f7d73" k={k1} />
      <BookStack x={780} y={1300} pages={40} label="CAP. 20" col="#5a6378" k={k2} />
      <Nico uid="g6" x={110} y={1300} s={0.5} pose={HIPS_POSE} e={{ eyes: t > wt(p, 7) ? 'wide' : 'open', mouth: t > wt(p, 7) ? 'o' : 'flat', look: [1, -0.5] }} opacity={k1} />
    </Stage>
  );
};

const G7: React.FC<SP> = (p) => {
  const { t } = useT();
  const ne = usePop(0), j = usePop(wt(p, 4) - 0.05);
  return (
    <Stage bg="#2a1a2a" push={0.04} origin={[540, 1000]} text={
      t > wt(p, 4) - 0.05 ? <OText x={540} y={330} size={130} scale={j} rot={-3} fill="#fff">NO ES JUSTO</OText> : null
    }>
      <Floor bg="#2a1a2a" />
      <OText x={250} y={800} size={220} fill={C.turq}>1</OText>
      <g transform={`translate(540 760) scale(${ne})`}>
        <path d="M -90 -30 H 90 M -90 40 H 90 M 50 -110 L -50 120" stroke={C.red} strokeWidth={30} strokeLinecap="round" />
      </g>
      <OText x={830} y={800} size={220} fill={GRAY}>20</OText>
      <Nico uid="g7" x={540} y={1260} s={0.85} pose={{ la: [-60, -150], ra: [60, 150] }} e={{ eyes: 'sad', mouth: 'flat', brows: 'up', blink: t > 1.2 && t < 1.32 ? 1 : 0 }} />
    </Stage>
  );
};

const G7b: React.FC<SP> = (p) => {
  const { t } = useT();
  const hits = [wt(p, 1), wt(p, 5), wt(p, 9)];
  const n = hits.filter((x) => t > x).length;
  const lv = 0.95 - n * 0.27;
  const g = usePop(wt(p, 10) - 0.05);
  const pos: [number, number][] = [[200, 620], [880, 700], [220, 900]];
  return (
    <Stage bg="#1d1f33" push={0.04} origin={[540, 1000]} text={
      t > wt(p, 10) - 0.05 ? <OText x={540} y={330} size={110} scale={g} rot={-3} fill={C.red}>-GANAS</OText> : null
    }>
      <Floor bg="#1d1f33" />
      {hits.map((h, i) => (t > h - 0.05 ? <g key={i} transform={`translate(${pos[i][0]} ${pos[i][1]}) rotate(${i % 2 ? 6 : -6}) scale(${0.55 * Math.min(1, (t - h + 0.05) * 5)})`}><Post x={0} y={0} icon={ICONS[i]} /></g> : null))}
      <Nico uid="g7b" x={480} y={1260} s={1.0} pose={PHONE_POSE}
        e={n === 0 ? { eyes: 'open', mouth: 'flat', look: [0, 0.9], glow: 0.6 } : { eyes: 'sad', mouth: 'frown', brows: 'sad', look: [0, 0.9], glow: 0.6, tear: n >= 3 ? tw(t, hits[2], hits[2] + 1, 0, 1) : 0 }}
        hold={<Phone x={0} y={-168} />} />
      <Battery x={850} y={1000} level={lv} s={0.9} />
      <OText x={850} y={820} size={48} fill="#fff">GANAS</OText>
    </Stage>
  );
};

const G8: React.FC<SP> = (p) => {
  const { t } = useT();
  const q = usePop(0.1, 12);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1080} height={1920}>
        <g transform={`translate(540 ${1000 + (1 - q) * 80}) scale(${2.4 * (0.9 + 0.1 * q)})`}>
          <Head uid="g8" e={{ eyes: 'determined', mouth: 'flat', brows: 'angry' }} />
        </g>
        <OText x={540} y={360} size={140} scale={q} fill="#fff">ESCUCHA ESTO.</OText>
      </svg>
    </AbsoluteFill>
  );
};

const Ring: React.FC = () => (
  <g>
    <rect y={1260} width={1080} height={660} fill="#2c2440" />
    {[0, 1, 2].map((i) => <line key={i} x1={0} y1={1000 + i * 70} x2={1080} y2={1000 + i * 70} stroke={C.red} strokeWidth={10} opacity={0.8} />)}
    <rect x={30} y={960} width={30} height={320} fill="#ddd" stroke={C.ink} strokeWidth={6} />
    <rect x={1020} y={960} width={30} height={320} fill="#ddd" stroke={C.ink} strokeWidth={6} />
  </g>
);
const FIGHT: Pose = { la: [-40, 160], ra: [40, -160] };
const G9: React.FC<SP> = (p) => {
  const { t } = useT();
  const s1 = usePop(wt(p, 3) - 0.05);
  const bob = Math.sin(t * 6) * 8;
  return (
    <Stage bg="#1b1830" push={0.03} origin={[540, 1100]} text={
      t > wt(p, 3) - 0.05 ? <OText x={540} y={330} size={140} scale={s1} rot={-3} fill={C.yellow}>SOLO 1 RIVAL</OText> : null
    }>
      <rect width={1080} height={1920} fill="#1b1830" />
      <ellipse cx={540} cy={700} rx={500} ry={200} fill="#fff" opacity={0.05} />
      <Ring />
      <Nico uid="g9" x={300} y={1270 + bob} s={0.9} pose={FIGHT} e={{ eyes: 'determined', mouth: 'grit', brows: 'angry', look: [1, 0] }} />
      <Nico uid="g9o" x={780} y={1270 - bob} s={0.9} flip pose={FIGHT} e={{ eyes: 'closed', mouth: 'flat', brows: 'none' }} silhouette="sil" />
      <OText x={780} y={850} size={170} fill="#fff" opacity={0.9}>?</OText>
    </Stage>
  );
};

const G10: React.FC<SP> = (p) => {
  const { t } = useT();
  const k = tw(t, 0, wt(p, 1), 0, 1);
  const l = usePop(wt(p, 1) - 0.05, 9);
  const bob = Math.sin(t * 6) * 8;
  return (
    <Stage bg="#1b1830" push={0.05} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={290} size={110} scale={l} fill="#fff">TU YO</OText>
        <OText x={540} y={420} size={140} scale={l} rot={-3} fill={C.turq}>DE AYER</OText>
      </g>
    }>
      <rect width={1080} height={1920} fill="#1b1830" />
      <Ring />
      <Nico uid="g10" x={300} y={1270 + bob} s={0.9} pose={lerpPose(FIGHT, HIPS_POSE, k)} e={{ eyes: 'wide', mouth: 'smirk', brows: 'up', look: [1, 0] }} />
      <g opacity={1 - k}><Nico uid="g10s" x={780} y={1270 - bob} s={0.9} flip pose={FIGHT} e={{ eyes: 'closed', mouth: 'flat', brows: 'none' }} silhouette="sil" /></g>
      <Ghost uid="g10g" x={780} y={1270 - bob} s={0.9} flip pose={lerpPose(FIGHT, HIPS_POSE, k)} e={{ eyes: 'determined', mouth: 'smirk', brows: 'up', look: [-1, 0] }} op={0.55 * k} />
      <OText x={780} y={1500} size={50} fill="#9fb3c8" opacity={k}>AYER</OText>
      <OText x={300} y={1500} size={50} fill={C.yellow} opacity={k}>HOY</OText>
    </Stage>
  );
};

const Bars: React.FC<{ a: number; b: number; la: string; lb: string; k: number; unit: string }> = ({ a, b, la, lb, k, unit }) => {
  const H = (v: number) => v * 50;
  return (
    <g>
      <rect x={220} y={1250 - H(a)} width={220} height={H(a)} rx={14} fill="#5a6378" stroke={C.ink} strokeWidth={9} />
      <rect x={640} y={1250 - H(a) - (H(b) - H(a)) * k} width={220} height={H(a) + (H(b) - H(a)) * k} rx={14} fill={C.turq} stroke={C.ink} strokeWidth={9} />
      <OText x={330} y={1250 - H(a) - 50} size={64} fill="#fff">{`${a} ${unit}`}</OText>
      <OText x={750} y={1250 - H(a) - (H(b) - H(a)) * k - 50} size={64} fill="#fff">{`${k >= 1 ? b : a} ${unit}`}</OText>
      <OText x={330} y={1310} size={56} fill="#9fb3c8">{la}</OText>
      <OText x={750} y={1310} size={56} fill={C.yellow}>{lb}</OText>
    </g>
  );
};
const G11: React.FC<SP> = (p) => {
  const { t } = useT();
  const k = tw(t, wt(p, 4) - 0.1, wt(p, 5) + 0.2, 0, 1);
  const st = tw(t, wt(p, 8) - 0.1, wt(p, 8) + 0.15, 0, 1);
  return (
    <Stage bg="#1d2238" push={0.03} origin={[540, 1000]} text={<Stamp x={540} y={420} k={st} />}>
      <Floor bg="#1d2238" y={1250} />
      <g transform="translate(540 560) scale(1.1)"><Book /></g>
      <Bars a={10} b={11} la="AYER" lb="HOY" k={k} unit="PÁG." />
    </Stage>
  );
};

const Clock: React.FC<{ x: number; y: number; txt: string; col: string; s?: number }> = ({ x, y, txt, col, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-190} y={-110} width={380} height={220} rx={40} fill="#0f1220" stroke={C.ink} strokeWidth={10} />
    <rect x={-150} y={110} width={30} height={30} fill={C.ink} /><rect x={120} y={110} width={30} height={30} fill={C.ink} />
    <text x={0} y={8} textAnchor="middle" fontFamily="DejaVu Sans Mono, monospace" fontWeight={700} fontSize={110} fill={col} style={{ dominantBaseline: 'middle' }}>{txt}</text>
  </g>
);
const G12: React.FC<SP> = (p) => {
  const { t } = useT();
  const today = usePop(wt(p, 4) - 0.1);
  const st = tw(t, wt(p, 7) - 0.1, wt(p, 7) + 0.15, 0, 1);
  const stretch = tw(t, wt(p, 3), wt(p, 3) + 0.5, 0, 1);
  return (
    <Stage bg="#2b2240" push={0.03} origin={[540, 1000]} text={<Stamp x={540} y={360} k={st} />}>
      <Floor bg="#2b2240" />
      <Clock x={290} y={700} txt="7:00" col="#9fb3c8" s={0.9} />
      <OText x={290} y={870} size={52} fill="#9fb3c8">AYER</OText>
      {t > wt(p, 4) - 0.1 && <g><Clock x={790} y={700} txt="6:55" col={C.turq} s={0.9 * today} /><OText x={790} y={870} size={52} fill={C.yellow} opacity={today}>HOY</OText></g>}
      <Nico uid="g12" x={540} y={1260} s={0.9} pose={lerpPose(STAND_SAD, { la: [-160, -175], ra: [160, 175] }, stretch)}
        e={stretch > 0.5 ? { eyes: 'happy', mouth: 'bigsmile', blush: true } : { eyes: 'tired', mouth: 'o' }} />
    </Stage>
  );
};

const G12b: React.FC<SP> = (p) => {
  const { t } = useT();
  const labels = [[wt(p, 1), 'PEQUEÑAS'], [wt(p, 4), 'TUYAS'], [wt(p, 7), 'SE ACUMULAN']] as [number, string][];
  const cur = labels.filter(([a]) => t > a - 0.1).pop();
  const pop = usePop((cur ? cur[0] : 0) - 0.1);
  const n = Math.min(24, Math.floor(Math.max(0, t - 0.2) / 0.22));
  return (
    <Stage bg="#1e2a2a" push={0.03} origin={[540, 1100]} text={cur ? <OText x={540} y={330} size={130} scale={pop} rot={-3} fill={C.yellow}>{cur[1]}</OText> : null}>
      <Floor bg="#1e2a2a" y={1360} />
      {/* frasco */}
      <g transform="translate(540 1360)">
        <path d="M -200 0 Q -220 -20 -220 -60 V -520 Q -220 -560 -180 -570 H 180 Q 220 -560 220 -520 V -60 Q 220 -20 200 0 Z" fill="#cfe9f5" opacity={0.18} stroke="#e8f6fb" strokeWidth={10} />
        {Array.from({ length: n }).map((_, i) => {
          const row = Math.floor(i / 6), col = i % 6;
          const tLand = 0.2 + (i + 1) * 0.22;
          const fall = Math.min(1, (t - tLand + 0.22) / 0.22);
          const y = -40 - row * 64, x = -160 + col * 64 + (row % 2) * 30;
          return (
            <g key={i} transform={`translate(${x} ${lerp(-700, y, fall)})`}>
              <path d="M 0 -30 L 9 -9 L 31 -9 L 13 5 L 20 27 L 0 14 L -20 27 L -13 5 L -31 -9 L -9 -9 Z" fill={C.yellow} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            </g>
          );
        })}
        <rect x={-190} y={-610} width={380} height={50} rx={14} fill="#b98a55" stroke={C.ink} strokeWidth={8} />
      </g>
      <OText x={540} y={1450} size={50} fill="#9fd3e6">{`VICTORIAS: ${n}`}</OText>
    </Stage>
  );
};

const LANE_Y0 = 760, LANE_H = 150;
const G13: React.FC<SP> = (p) => {
  const { t } = useT();
  const pp = usePop(wt(p, 4) - 0.05), cr = usePop(wt(p, 11) - 0.05);
  const starts = [520, 300, 680, 160];
  return (
    <Stage bg="#1f2a3a" push={0.02} origin={[540, 1000]} text={
      <g>
        {t > wt(p, 4) - 0.05 && t < wt(p, 11) - 0.05 && <OText x={540} y={330} size={100} scale={pp} rot={-3} fill={C.yellow}>TU PUNTO DE PARTIDA</OText>}
        {t >= wt(p, 11) - 0.05 && <OText x={540} y={330} size={140} scale={cr} rot={-3} fill={C.turq}>TU CARRERA</OText>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#1f2a3a" />
      <Lanes n={4} y0={LANE_Y0} h={LANE_H} hi={t > wt(p, 9) - 0.1 ? 3 : -1} />
      {starts.map((x, i) => <rect key={i} x={x - 6} y={LANE_Y0 + i * LANE_H + 6} width={12} height={LANE_H - 12} fill={i === 3 ? C.turq : '#f2e8dc'} />)}
      {starts.map((x, i) => (i === 3
        ? <Nico key={i} uid="g13" x={x + 70} y={LANE_Y0 + i * LANE_H + LANE_H - 18} s={0.42} pose={HIPS_POSE} e={{ eyes: 'determined', mouth: 'smile' }} />
        : <Nico key={i} uid={`g13o${i}`} x={x + 70} y={LANE_Y0 + i * LANE_H + LANE_H - 18} s={0.42} pose={{ ...HIPS_POSE, body: GRAY }} e={{ eyes: 'open', mouth: 'flat' }} />
      ))}
    </Stage>
  );
};

const G13b: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.05), b = usePop(wt(p, 5) - 0.05), m = usePop(wt(p, 7) - 0.05, 9);
  const power = tw(t, wt(p, 7) - 0.2, wt(p, 7) + 0.3, 0, 1);
  return (
    <Stage bg="#1f2a3a" push={0.03} origin={[540, 1000]} text={
      t > wt(p, 7) - 0.05 ? (
        <g><OText x={540} y={290} size={110} scale={m} fill="#fff">ESO NO TE</OText><OText x={540} y={420} size={140} scale={m} rot={-3} fill={C.turq}>HACE MENOS</OText></g>
      ) : null
    }>
      <rect width={1080} height={1920} fill="#1f2a3a" />
      <g opacity={1 - power * 0.6}>
        <Lanes n={2} y0={560} h={150} />
        <Nico uid="g13ba" x={820} y={692} s={0.42} pose={{ ...walkPose(t, 12, 30), body: GRAY }} e={{ eyes: 'open', mouth: 'smile' }} />
        <Nico uid="g13bb" x={620} y={842} s={0.42} pose={{ ...walkPose(t + 1, 12, 30), body: GRAY }} e={{ eyes: 'open', mouth: 'smile' }} />
        <Nico uid="g13bh" x={520} y={842} s={0.42} pose={{ la: [60, 80], ra: [80, 90], body: '#6b7280' }} e={{ eyes: 'happy', mouth: 'smile' }} />
        {t > wt(p, 1) - 0.05 && <OText x={420} y={640} size={50} scale={a} fill={C.yellow}>EMPEZÓ ANTES</OText>}
        {t > wt(p, 5) - 0.05 && <OText x={250} y={790} size={50} scale={b} fill={C.yellow}>MÁS AYUDA</OText>}
      </g>
      <rect y={1300} width={1080} height={620} fill="#18222f" />
      <Nico uid="g13b" x={540} y={1290} s={lerp(0.6, 1.0, power)} pose={lerpPose(STAND_SAD, STAND_POWER, power)}
        e={power > 0.5 ? { eyes: 'determined', mouth: 'smirk', brows: 'angry' } : { eyes: 'open', mouth: 'flat', look: [0.6, -0.8] }} />
    </Stage>
  );
};

const G14: React.FC<SP> = (p) => {
  const { t } = useT();
  const look = t > wt(p, 4) - 0.1 && t < wt(p, 9);
  const x = tw(t, wt(p, 6), wt(p, 6) + 0.3, 0, 1);
  const nm = usePop(wt(p, 6) - 0.05);
  return (
    <Stage bg="#1f2a3a" push={0.03} origin={[540, 1000]} text={
      t > wt(p, 6) - 0.05 ? <OText x={540} y={330} size={120} scale={nm} rot={-3} fill={C.red}>NO MIRES AL LADO</OText> : null
    }>
      <rect width={1080} height={1920} fill="#1f2a3a" />
      <Lanes n={2} y0={720} h={300} hi={1} off={t * 600} />
      <Nico uid="g14o" x={560} y={990} s={0.62} pose={{ ...walkPose(t, 14, 34), body: GRAY }} e={{ eyes: 'open', mouth: 'smile', look: [1, 0] }} />
      {x > 0 && (
        <g opacity={x}>
          <rect x={20} y={730} width={1040} height={280} rx={20} fill={C.red} opacity={0.18} />
          <Cross x={880} y={860} s={2.6} />
        </g>
      )}
      <Nico uid="g14" x={540} y={1290} s={0.62} pose={walkPose(t, 14, 34)}
        e={look && x < 0.5 ? { eyes: 'wide', mouth: 'o', look: [0.2, -1] } : { eyes: 'determined', mouth: 'smile', look: [1, 0] }} />
    </Stage>
  );
};

const G15: React.FC<SP> = (p) => {
  const { t } = useT();
  const sp = usePop(wt(p, 6) - 0.05);
  const steps = Math.floor(Math.max(0, t - wt(p, 3)) / 0.45);
  const walk = tw(t, wt(p, 3), p.L.end - p.s0 + 0.8, 0, 1);
  const sun = tw(t, 0, 3, 0, 1);
  return (
    <Stage bg="#1d1d38" push={0.05} origin={[540, 900]} text={
      t > wt(p, 6) - 0.05 ? (
        <g><OText x={540} y={290} size={110} scale={sp} fill="#fff">TU SIGUIENTE</OText><OText x={540} y={420} size={150} scale={sp} rot={-3} fill={C.yellow}>PASO</OText></g>
      ) : null
    }>
      <rect width={1080} height={1920} fill="#1d1d38" />
      <circle cx={540} cy={860 - sun * 80} r={170} fill="#ffb35c" opacity={0.35 + sun * 0.4} />
      <circle cx={540} cy={860 - sun * 80} r={110} fill={C.yellow} opacity={0.5 + sun * 0.5} />
      <rect y={880} width={1080} height={1040} fill="#2b2a4a" />
      <path d="M 470 880 L 610 880 L 900 1920 L 180 1920 Z" fill="#3a3860" />
      {Array.from({ length: Math.min(6, steps) }).map((_, i) => {
        const y = 1400 - i * 70, s = 1 - i * 0.12;
        return <ellipse key={i} cx={540 + (i % 2 ? 26 : -26) * s} cy={y} rx={22 * s} ry={12 * s} fill="#fff" opacity={0.35} />;
      })}
      <Nico uid="g15" x={540} y={lerp(1290, 1080, walk)} s={lerp(0.9, 0.55, walk)} pose={walk > 0 ? walkPose(t, 8, 22) : HIPS_POSE}
        e={{ eyes: 'determined', mouth: 'smile', look: [0, -0.6] }} />
    </Stage>
  );
};

const G16: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const tEnd = p.L.end - p.s0;
  const logo = usePop(tEnd + 0.62, 12);
  const bub = usePop(wt(p, 10) - 0.05, 9);
  const hf = tw(t, 0.6, 1.0, 0, 1);
  const HF: Pose = { la: [-14, -4], ra: [140, 170] };
  return (
    <Stage bg="#1b1f33" push={0.03} origin={[540, 1000]} text={
      <g>
        <OText x={540} y={260} size={80} scale={a} fill="#fff">¿EN QUÉ LE GANASTE HOY</OText>
        <OText x={540} y={390} size={116} scale={a} rot={-3} fill={C.turq}>A TU YO DE AYER?</OText>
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
          return <path key={i} d={`M 540 950 L ${540 + 1500 * Math.cos(r)} ${950 + 1500 * Math.sin(r)} L ${540 + 1500 * Math.cos(r + 0.22)} ${950 + 1500 * Math.sin(r + 0.22)} Z`} fill={C.turq} />;
        })}
      </g>
      <Ghost uid="g16g" x={lerp(780, 700, hf)} y={1240} s={0.9} flip pose={lerpPose({}, HF, hf)} e={{ eyes: 'happy', mouth: 'bigsmile' }} op={0.55} />
      <Nico uid="g16" x={lerp(300, 380, hf)} y={1240} s={0.9} pose={lerpPose({}, HF, hf)} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      {hf >= 1 && t < 1.4 && <circle cx={540} cy={1240 - 0.9 * 360} r={60 + (t - 1) * 300} fill="none" stroke={C.yellow} strokeWidth={Math.max(0, 14 - (t - 1) * 30)} />}
      {t > wt(p, 10) - 0.05 && (
        <g transform={`translate(800 640) scale(${0.85 * bub})`}>
          <path d="M -190 -80 H 190 Q 215 -80 215 -55 V 45 Q 215 70 190 70 H -20 L -70 120 L -60 70 H -190 Q -215 70 -215 45 V -55 Q -215 -80 -190 -80 Z" fill="#fff" stroke={C.ink} strokeWidth={9} />
          <text x={0} y={-4} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={C.ink} style={{ dominantBaseline: 'middle' }}>+1 PÁGINA</text>
        </g>
      )}
    </Stage>
  );
};

const SCENES: React.FC<any>[] = [G1, G2, G3, G4, G5, G5b, G6, G7, G7b, G8, G9, G10, G11, G12, G12b, G13, G13b, G14, G15, G16];
void READ_POSE;

export const Ep4: React.FC = () => {
  const starts = LINES.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : EP4_DURATION;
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

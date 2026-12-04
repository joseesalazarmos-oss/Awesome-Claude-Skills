import React from 'react';
import timeline from './hc03_timeline.json';
import { C, FONT, OText, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Person, Pill, rnd } from './HC01';

/* Historias de Chile · 3: «El Riñihuazo» (1960) */
const LINES = timeline.lines as Line[];
export const HC03_DURATION = shortDuration(timeline);

const CREAM = '#efe6d2';
const RED = '#C0392B';
const STORM = '#1b2430';
const WATER = '#3d6f8f';
const WATER2 = '#2c5670';
const MUD = '#6b5236';
const MUD2 = '#4e3b27';
const HOPE = '#f6c46a';

const T: React.FC<{ x?: number; y: number; fs: number; fill?: string; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; family?: string; italic?: boolean; op?: number }> = ({ x = 0, y, fs, fill = C.ink, children, anchor = 'middle', family = FONT, italic, op = 1 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={family} fontSize={fs} fill={fill} opacity={op} fontStyle={italic ? 'italic' : undefined} style={{ dominantBaseline: 'middle' }}>{children}</text>
);

/* ---------- piezas ---------- */
const Rain: React.FC<{ t: number; n?: number; op?: number; slant?: number }> = ({ t, n = 90, op = 0.45, slant = 0.25 }) => (
  <g opacity={op}>
    {Array.from({ length: n }).map((_, i) => {
      const x0 = rnd(i) * 1300 - 150, sp = 1700 + rnd(i + 9) * 900;
      const y = ((t * sp + rnd(i + 3) * 1920) % 2100) - 120;
      return <line key={i} x1={x0 + y * slant} y1={y} x2={x0 + (y + 70) * slant} y2={y + 70} stroke="#b9cbe0" strokeWidth={3} strokeLinecap="round" />;
    })}
  </g>
);

const House: React.FC<{ x: number; y: number; s?: number; col?: string; roof?: string; rot?: number }> = ({ x, y, s = 1, col = '#c9b48e', roof = '#8a3a2a', rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-90} y={-150} width={180} height={150} fill={col} stroke={C.ink} strokeWidth={8} />
    <path d="M -115 -146 L 0 -230 L 115 -146 Z" fill={roof} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-60} y={-110} width={44} height={44} fill="#2a3240" stroke={C.ink} strokeWidth={5} />
    <rect x={16} y={-90} width={44} height={90} fill="#5a4030" stroke={C.ink} strokeWidth={5} />
  </g>
);

const Bulldozer: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean }> = ({ x, y, s = 1, t, flip }) => {
  const b = Math.sin(t * 9) * 2;
  return (
    <g transform={`translate(${x} ${y + b}) scale(${flip ? -s : s} ${s})`}>
      <rect x={-150} y={-60} width={300} height={60} rx={30} fill="#2b2b2b" stroke={C.ink} strokeWidth={7} />
      {[-110, -55, 0, 55, 110].map((cx) => <circle key={cx} cx={cx} cy={-30} r={18} fill="#555" stroke={C.ink} strokeWidth={4} />)}
      <rect x={-130} y={-150} width={230} height={90} rx={10} fill="#f2b631" stroke={C.ink} strokeWidth={7} />
      <rect x={-110} y={-240} width={110} height={90} fill="#f2b631" stroke={C.ink} strokeWidth={7} />
      <rect x={-96} y={-226} width={82} height={56} fill="#9fc0d6" stroke={C.ink} strokeWidth={5} />
      <rect x={40} y={-200} width={18} height={56} fill="#3a3a3a" stroke={C.ink} strokeWidth={4} />
      <path d="M 150 -150 L 190 -150 L 200 -10 L 150 -10 Z" fill="#d99a1c" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <line x1={100} y1={-100} x2={155} y2={-80} stroke={C.ink} strokeWidth={10} />
    </g>
  );
};

/** obrero con pala, cavando */
const Digger: React.FC<{ x: number; y: number; s?: number; t: number; ph?: number; v?: number; flip?: boolean }> = ({ x, y, s = 1, t, ph = 0, v = 0, flip }) => {
  const d = (Math.sin(t * 6 + ph) + 1) / 2;
  return (
    <Person x={x} y={y} s={s} o="obrero" v={v} face="determined" flip={flip} rot={8 * d} look={1}
      pose={{ la: [40 + d * 20, 70], ra: [60 + d * 25, 90], ll: [-10, 0], rl: [14, 0] }}
      front={<g transform={`rotate(${-30 + d * 25} 40 -100)`}><line x1={-20} y1={-190} x2={200} y2={40} stroke="#7a5a3a" strokeWidth={14} strokeLinecap="round" /><path d="M 180 20 L 250 40 L 230 110 L 170 80 Z" fill="#9aa3ab" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" /></g>} />
  );
};

const Seismo: React.FC<{ t: number; y: number; amp: number; col?: string }> = ({ t, y, amp, col = RED }) => {
  const pts = Array.from({ length: 120 }).map((_, i) => {
    const x = i * 9.2;
    const a = amp * (0.3 + 0.7 * Math.abs(Math.sin(i * 0.13 + t * 2)));
    return `${x},${y + Math.sin(i * 1.7 + t * 25) * a * rnd(i + Math.floor(t * 12))}`;
  });
  return (
    <g>
      <rect x={0} y={y - 150} width={1080} height={300} fill="#f1ead8" stroke={C.ink} strokeWidth={8} />
      {[-100, -50, 0, 50, 100].map((d) => <line key={d} x1={0} x2={1080} y1={y + d} y2={y + d} stroke="#d4c7a8" strokeWidth={3} />)}
      <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** corte transversal: lago | tapón | río. lvl y dam en metros; canal = profundidad del canal (m) */
const XSec: React.FC<{ t: number; lvl: number; dam?: number; canal?: number; burst?: number; marker?: number; workers?: number }> = ({ t, lvl, dam = 24, canal = 0, burst = 0, marker = 0, workers = 0 }) => {
  const G = 1320, S = 20;
  const top = G - dam * S, ly = G - lvl * S;
  const xs = (y: number) => 480 + ((G - y) / (dam * S)) * 130;
  const ct = top + canal * S;
  return (
    <g>
      <rect y={G} width={1080} height={600} fill={MUD2} />
      <rect x={0} y={G} width={500} height={160} fill={WATER2} />
      <rect x={0} y={ly} width={xs(ly) + 4} height={G - ly + 2} fill={WATER} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${20 + i * 150} ${ly + 30 + i * 40} q 30 -12 60 0`} stroke="#8fb6cf" strokeWidth={5} fill="none" opacity={0.7} />)}
      <line x1={0} x2={xs(ly)} y1={ly} y2={ly} stroke="#9ed0ee" strokeWidth={6} />
      {/* tapón */}
      <path d={`M 480 ${G} L 610 ${top} L ${690} ${top} L ${690} ${ct} L ${730} ${ct} L ${730} ${top} L 810 ${top} L 960 ${G} Z`} fill={MUD} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={540 + rnd(i) * 360} cy={top + 40 + rnd(i + 5) * (G - top - 60)} r={8 + rnd(i + 2) * 14} fill="#5a4430" opacity={0.8} />)}
      {/* río aguas abajo */}
      <rect x={950} y={G - 14} width={130} height={14 + burst * 60} fill={WATER} />
      {burst > 0 && (
        <g>
          <path d={`M 690 ${ct} L 730 ${ct} Q 830 ${(ct + G) / 2} 1080 ${G - 10 - burst * 40} L 1080 ${G + 40} Q 820 ${(ct + G) / 2 + 60} 690 ${ct + 30} Z`} fill={WATER} opacity={0.9} />
          {Array.from({ length: 8 }).map((_, i) => {
            const ph = (t * 1.2 + i / 8) % 1;
            return <circle key={i} cx={720 + ph * 360} cy={ct + 20 + ph * (G - ct - 30)} r={10 + ph * 12} fill="#d8ecf7" opacity={(1 - ph) * 0.8} />;
          })}
        </g>
      )}
      {marker > 0 && (
        <g opacity={Math.min(1, marker)}>
          <line x1={1000} x2={1000} y1={G} y2={top} stroke={CREAM} strokeWidth={6} />
          <path d={`M 980 ${top + 24} L 1000 ${top} L 1020 ${top + 24}`} stroke={CREAM} strokeWidth={6} fill="none" />
          <OText x={990} y={(G + top) / 2} size={64} fill={HOPE} scale={Math.min(1, marker)} anchor="end">{`${Math.round(dam * Math.min(1, marker))} m`}</OText>
        </g>
      )}
      {workers > 0 && (
        <g>
          <Digger x={650} y={top + 2} s={0.34} t={t} />
          <Digger x={770} y={top + 2} s={0.34} t={t} ph={2} v={1} flip />
        </g>
      )}
    </g>
  );
};

/** mapa de la cuenca, vista cenital */
const Basin: React.FC<{ t: number; flood?: number; gates?: number; labels?: number; lakes?: number; slides?: number[] }> = ({ t, flood = 0, gates = 0, labels = 1, lakes = 0, slides = [] }) => (
  <g>
    <rect width={1080} height={1920} fill="#cdbf9c" />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M -40 ${520 + i * 80} Q 300 ${470 + i * 85} 560 ${540 + i * 76} T 1120 ${500 + i * 84}`} stroke="#b0a07a" strokeWidth={4} fill="none" opacity={0.6} />)}
    {/* lagos aguas arriba */}
    {lakes > 0 && (
      <g opacity={Math.min(1, lakes)}>
        <ellipse cx={930} cy={560} rx={110} ry={40} fill={WATER} stroke={C.ink} strokeWidth={6} transform="rotate(-15 930 560)" />
        <T x={930} y={500} fs={34}>Calafquén</T>
        <ellipse cx={940} cy={760} rx={120} ry={46} fill={WATER} stroke={C.ink} strokeWidth={6} transform="rotate(20 940 760)" />
        <T x={960} y={680} fs={34}>Panguipulli</T>
        <path d="M 900 600 Q 960 680 930 720" stroke={WATER} strokeWidth={14} fill="none" />
        <path d="M 860 790 Q 790 830 760 880" stroke={WATER} strokeWidth={14} fill="none" />
        {gates > 0 && [[915, 660], [810, 830]].map(([gx, gy], i) => (
          <g key={i} transform={`translate(${gx} ${gy}) scale(${Math.min(1, popLite(t, 0) * 0 + gates)})`}>
            <circle r={36} fill={RED} stroke={C.ink} strokeWidth={6} />
            <path d="M -16 -16 L 16 16 M 16 -16 L -16 16" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          </g>
        ))}
      </g>
    )}
    {/* lago Riñihue y río San Pedro hasta Valdivia */}
    <ellipse cx={680} cy={900} rx={190} ry={70} fill={WATER} stroke={C.ink} strokeWidth={7} transform="rotate(-25 680 900)" />
    <path d="M 520 980 Q 430 1040 460 1110 Q 500 1180 380 1220 Q 260 1250 200 1300" stroke={WATER} strokeWidth={18} fill="none" strokeLinecap="round" />
    {flood > 0 && <path d="M 520 980 Q 430 1040 460 1110 Q 500 1180 380 1220 Q 260 1250 200 1300" stroke={RED} strokeWidth={40 + 20 * Math.sin(t * 8)} fill="none" strokeLinecap="round" opacity={0.6} strokeDasharray={`${flood * 700} 2000`} />}
    {slides.map((k, i) => k > 0 && (
      <g key={i} transform={`translate(${[505, 470, 470][i]} ${[995, 1060, 1135][i]}) scale(${Math.min(1.1, k)})`}>
        <path d="M -50 -30 Q 0 -60 50 -30 Q 60 10 30 30 Q -10 44 -46 26 Q -66 0 -50 -30 Z" fill={MUD} stroke={C.ink} strokeWidth={6} />
      </g>
    ))}
    {/* Valdivia */}
    <g transform="translate(170 1310)">
      <rect x={-50} y={-34} width={36} height={34} fill={C.ink} /><rect x={-8} y={-50} width={30} height={50} fill={C.ink} /><rect x={28} y={-28} width={28} height={28} fill={C.ink} />
      {flood > 0 && <circle r={90 + Math.sin(t * 8) * 12} fill={RED} opacity={0.25} />}
    </g>
    {labels > 0 && (
      <g opacity={Math.min(1, labels)}>
        <T x={760} y={790} fs={44} fill={C.ink}>LAGO RIÑIHUE</T>
        <T x={300} y={1120} fs={34} italic family="Georgia, serif" fill="#2c4a5e">río San Pedro</T>
        <T x={170} y={1250} fs={44}>VALDIVIA</T>
      </g>
    )}
  </g>
);

/* ================= ESCENAS ================= */

/* l01 En 1960, Chile sufrió el terremoto más poderoso jamás registrado. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 8) - 0.1, 10);
  const sh = Math.sin(t * 47) * 14 * (0.5 + 0.5 * Math.abs(Math.sin(t * 1.3)));
  return (
    <Stage bg={STORM} push={0.06} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={190} k={a} fill={CREAM} rot={-2}>1960</Title>
        <Title y={430} max={110} k={b} fill={RED} rot={2}>EL MÁS PODEROSO</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill={STORM} />
      <g transform={`translate(${sh} ${sh * 0.4})`}>
        <Seismo t={t} y={760} amp={20 + Math.min(1, t / 2.5) * 110} />
        {[[150, -3], [400, 4], [660, -5], [920, 3]].map(([hx, r], i) => <House key={i} x={hx} y={1300} s={0.95} rot={r * Math.sin(t * 9 + i)} col={['#c9b48e', '#b9c4cc', '#d6b58e', '#c4c09a'][i]} />)}
        <rect y={1300} width={1080} height={620} fill="#2a2620" />
        <path d={`M 300 1300 L 340 1380 L 310 1450 L 360 1560`} stroke={C.ink} strokeWidth={8} fill="none" opacity={Math.min(1, t / 2)} />
        <path d={`M 780 1300 L 740 1400 L 790 1470`} stroke={C.ink} strokeWidth={8} fill="none" opacity={Math.min(1, t / 3)} />
      </g>
    </Stage>
  );
};

/* l02 Pero la verdadera bomba de tiempo... comenzó después. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const hand = t * 40;
  return (
    <Stage bg="#141c26" push={0.08} origin={[540, 950]} text={<Title y={300} max={130} k={a} fill={HOPE} rot={-2}>BOMBA DE TIEMPO</Title>}>
      <rect width={1080} height={1920} fill="#141c26" />
      <path d="M 0 1100 L 220 700 L 380 900 L 540 640 L 720 920 L 880 720 L 1080 1050 V 1920 H 0 Z" fill="#26313f" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <ellipse cx={540} cy={1180} rx={460} ry={90} fill={WATER} stroke={C.ink} strokeWidth={8} />
      <rect y={1260} width={1080} height={660} fill="#1c1e22" />
      {/* reloj */}
      <g transform={`translate(540 860) scale(${0.9 + 0.04 * Math.sin(t * 12)})`}>
        <circle r={170} fill={CREAM} stroke={C.ink} strokeWidth={12} />
        <rect x={-30} y={-215} width={60} height={40} rx={8} fill="#666" stroke={C.ink} strokeWidth={8} />
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-140} x2={0} y2={-120} stroke={C.ink} strokeWidth={8} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-110} stroke={RED} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hand})`} />
        <line x1={0} y1={0} x2={0} y2={-70} stroke={C.ink} strokeWidth={12} strokeLinecap="round" transform={`rotate(${hand / 12})`} />
        <circle r={14} fill={C.ink} />
      </g>
      <Rain t={t} op={0.25} />
    </Stage>
  );
};

/* l03 Veintidós de mayo. Un sismo de magnitud 9,5 sacude Valdivia durante minutos interminables. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), m = usePop(wt(p, 6) - 0.1, 10), v = usePop(wt(p, 11) - 0.1, 10);
  const on = t > wt(p, 4);
  const sh = on ? Math.sin(t * 51) * 20 : 0;
  return (
    <Stage bg={STORM} push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} fill={CREAM} rot={-2}>22 DE MAYO DE 1960</Title>
        <Pill x={540} y={1210} k={v} txt="VALDIVIA" fs={60} fill={CREAM} />
      </g>
    }>
      <rect width={1080} height={1920} fill={STORM} />
      <g transform={`translate(${sh} 0)`}>
        {/* sismógrafo grande */}
        <rect x={140} y={460} width={800} height={600} rx={30} fill="#3a3f48" stroke={C.ink} strokeWidth={10} />
        <rect x={180} y={500} width={720} height={420} fill="#f1ead8" stroke={C.ink} strokeWidth={6} />
        <polyline fill="none" stroke={RED} strokeWidth={6} strokeLinejoin="round"
          points={Array.from({ length: 80 }).map((_, i) => `${190 + i * 8.9},${710 + (on ? Math.sin(i * 2.1 + t * 30) * 190 * rnd(i + Math.floor(t * 14)) * Math.min(1, (t - wt(p, 4)) / 1.2) : Math.sin(i) * 4)}`).join(' ')} />
        <OText x={540} y={990} size={110} fill={HOPE} scale={m}>9,5</OText>
        {[130, 950].map((hx, i) => <House key={i} x={hx} y={1330} s={0.7} rot={on ? Math.sin(t * 9 + i * 2) * 6 : 0} />)}
        <rect y={1330} width={1080} height={590} fill="#2a2620" />
      </g>
    </Stage>
  );
};

/* l04 La tierra se hunde, los ríos cambian de curso, y un tsunami cruza el Pacífico hasta Hawái y Japón. */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const tB = wt(p, 9) - 0.05;
  const a = usePop(wt(p, 1) - 0.1, 9), r = usePop(wt(p, 5) - 0.1, 9), ts = usePop(wt(p, 11) - 0.1, 9);
  const sink = tw(t, 0.2, 1.6, 0, 160);
  const bend = tw(t, wt(p, 5), wt(p, 8), 0, 1);
  const R = Math.max(0, (t - wt(p, 11)) * 450);
  const hw = popLite(t, wt(p, 16) - 0.1), jp = popLite(t, wt(p, 18) - 0.1);
  return (
    <Stage bg={STORM} push={0.05} origin={[540, 950]} text={
      t < tB ? (
        <g>
          <Title y={280} max={120} k={a} fill={CREAM} rot={-2}>LA TIERRA SE HUNDE</Title>
          <Title y={410} max={110} k={r} fill="#9ed0ee" rot={2}>RÍOS CAMBIAN DE CURSO</Title>
        </g>
      ) : <Title y={290} max={150} k={ts} fill="#9ed0ee" rot={-2}>TSUNAMI</Title>
    }>
      {t < tB ? (
        <g>
          <rect width={1080} height={1920} fill={STORM} />
          <rect y={1000} width={1080} height={920} fill="#2a2620" />
          <path d={`M 0 1000 L 300 1000 L 340 ${1000 + sink} L 760 ${1000 + sink} L 800 1000 L 1080 1000 V 1920 H 0 Z`} fill="#3a3428" stroke={C.ink} strokeWidth={8} />
          <rect x={340} y={1000 + sink - 4} width={420} height={sink > 20 ? sink * 0.6 : 0} fill={WATER} opacity={0.85} />
          <House x={430} y={1000 + sink} s={0.6} rot={-6} />
          <House x={660} y={1000 + sink} s={0.6} rot={5} col="#b9c4cc" />
          <House x={150} y={1000} s={0.6} />
          {/* río que cambia de curso */}
          <path d={`M 540 1920 Q ${540 + bend * 260} 1600 ${540 - bend * 120} 1300`} stroke={WATER} strokeWidth={50} fill="none" strokeLinecap="round" opacity={0.95} />
          <path d={`M 540 1920 Q 540 1600 540 1300`} stroke="#9ed0ee" strokeWidth={8} fill="none" strokeDasharray="20 20" opacity={1 - bend} />
        </g>
      ) : (
        <g>
          <rect width={1080} height={1920} fill="#1d4560" />
          <defs><clipPath id="pac"><rect x={0} y={480} width={1080} height={900} /></clipPath></defs>
          <g clipPath="url(#pac)">
            <rect x={0} y={480} width={1080} height={900} fill="#2c6487" />
            {[0, 1, 2].map((i) => R - i * 90 > 0 && <circle key={i} cx={990} cy={1180} r={R - i * 90} fill="none" stroke="#d8ecf7" strokeWidth={10 - i * 3} opacity={0.8 - i * 0.2} />)}
            <path d="M 990 860 Q 1010 1000 985 1150 Q 1000 1260 990 1380 L 1080 1380 L 1080 860 Z" fill="#a89060" stroke={C.ink} strokeWidth={6} />
            <path d="M 40 480 Q 120 560 90 640 Q 140 700 110 780 L 0 780 L 0 480 Z" fill="#a89060" stroke={C.ink} strokeWidth={6} />
            {[[400, 850], [420, 870], [445, 885]].map(([ix, iy], i) => <circle key={i} cx={ix} cy={iy} r={9 - i * 2} fill="#a89060" stroke={C.ink} strokeWidth={3} />)}
          </g>
          <rect x={0} y={480} width={1080} height={900} fill="none" stroke={C.ink} strokeWidth={8} />
          <T x={1000} y={1350} fs={40} fill={CREAM} anchor="end">CHILE</T>
          {hw > 0 && <OText x={420} y={940} size={54} fill={HOPE} scale={hw}>HAWÁI</OText>}
          {jp > 0 && <OText x={170} y={720} size={54} fill={HOPE} scale={jp}>JAPÓN</OText>}
        </g>
      )}
    </Stage>
  );
};

/* l05 Pero en la cordillera, tres enormes derrumbes taparon el río San Pedro, el único desagüe del lago Riñihue. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  const sl = [0, 1, 2].map((i) => popLite(t, wt(p, 5) + i * 0.3));
  const shk = sl.reduce((acc, _, i) => acc + (t > wt(p, 5) + i * 0.3 && t < wt(p, 5) + i * 0.3 + 0.3 ? Math.sin(t * 80) * 8 : 0), 0);
  return (
    <Stage bg="#cdbf9c" push={0.08} origin={[480, 1050]} text={<Title y={290} max={130} k={a} fill={CREAM} rot={-2}>3 DERRUMBES</Title>}>
      <g transform={`translate(${shk} 0)`}>
        <Basin t={t} labels={Math.min(1, t / 0.6)} slides={sl} />
      </g>
    </Stage>
  );
};

/* l06 Se formó un dique de tierra y barro de unos 24 metros de alto. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const mk = tw(t, wt(p, 10) - 0.3, wt(p, 11) + 0.2, 0, 1);
  return (
    <Stage bg={STORM} push={0.05} origin={[700, 1100]} text={<Title y={290} max={130} k={a} fill={CREAM} rot={-2}>UN DIQUE NATURAL</Title>}>
      <rect width={1080} height={1920} fill={STORM} />
      <XSec t={t} lvl={3} marker={mk} />
      <T x={230} y={1240} fs={40} fill={CREAM}>LAGO</T>
      <T x={1010} y={1380} fs={34} fill={CREAM} anchor="end">RÍO</T>
      <Rain t={t} op={0.3} />
    </Stage>
  );
};

/* l07 Y el lago empezó a subir... día tras día. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const lv = tw(t, 0.2, 2.6, 3, 16);
  const day = Math.max(1, Math.round(tw(t, 0.2, 2.6, 1, 30)));
  return (
    <Stage bg={STORM} push={0.05} origin={[500, 1100]} text={
      <g>
        <Title y={290} max={130} k={a} fill="#9ed0ee" rot={-2}>EL LAGO SUBE</Title>
        <Pill x={540} y={420} k={usePop(0.1, 10)} txt={`DÍA ${day}`} fs={56} fill={CREAM} />
      </g>
    }>
      <rect width={1080} height={1920} fill={STORM} />
      <XSec t={t} lvl={lv} />
      <g transform="translate(120 0)">
        <line x1={0} x2={0} y1={1320} y2={860} stroke={CREAM} strokeWidth={5} />
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} x2={i % 2 ? 18 : 34} y1={1320 - i * 40} y2={1320 - i * 40} stroke={CREAM} strokeWidth={4} />)}
      </g>
      <Rain t={t} op={0.35} />
    </Stage>
  );
};

/* l08 Si el tapón cedía de golpe, millones de m³ de agua borrarían del mapa a Valdivia y a los pueblos del valle. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9), b = usePop(wt(p, 16) - 0.1, 10);
  const fl = tw(t, wt(p, 4), wt(p, 15), 0, 1);
  return (
    <Stage bg="#cdbf9c" push={0.06} origin={[300, 1200]} text={
      <g>
        <Title y={280} max={120} k={a} fill={CREAM} rot={-2}>MILLONES DE M³</Title>
        <Title y={410} max={110} k={b} fill={RED} rot={2}>VALDIVIA EN PELIGRO</Title>
      </g>
    }>
      <Basin t={t} flood={fl} slides={[1, 1, 1]} />
      <rect width={1080} height={1920} fill={RED} opacity={0.08 + 0.06 * Math.sin(t * 6)} />
    </Stage>
  );
};

/* l09 El ingeniero Raúl Sáez tomó el mando. */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const nm = usePop(wt(p, 1) - 0.1, 10), a = usePop(wt(p, 4) - 0.1, 9);
  return (
    <Stage bg={STORM} push={0.06} origin={[540, 1000]} text={
      <g>
        <Pill x={540} y={300} k={nm} txt="INGENIERO RAÚL SÁEZ" fs={54} fill={CREAM} />
        <Title y={430} max={110} k={a} fill={HOPE} rot={2}>AL MANDO</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill={STORM} />
      <rect y={1320} width={1080} height={600} fill={MUD2} />
      <path d="M 0 1320 L 250 900 L 500 1320 Z M 600 1320 L 850 950 L 1080 1200 V 1320 Z" fill="#26313f" />
      {/* mesa con planos */}
      <rect x={560} y={1150} width={440} height={26} fill="#6b4a2e" stroke={C.ink} strokeWidth={7} />
      <rect x={590} y={1176} width={18} height={150} fill="#6b4a2e" stroke={C.ink} strokeWidth={5} />
      <rect x={950} y={1176} width={18} height={150} fill="#6b4a2e" stroke={C.ink} strokeWidth={5} />
      <g transform="translate(780 1140) rotate(-4)">
        <rect x={-190} y={-26} width={380} height={30} fill="#cfe0ee" stroke={C.ink} strokeWidth={5} />
        <path d="M -160 -12 L -60 -12 L -20 -4 L 120 -14" stroke="#2c5670" strokeWidth={4} fill="none" />
      </g>
      <Person x={400} y={1360} s={1.05} o="ingeniero" face="determined" look={1} pose={{ la: [-14, -6], ra: [70 + Math.sin(t * 3) * 10, 100] }} />
      <Rain t={t} op={0.3} />
    </Stage>
  );
};

/* l10 Cientos de trabajadores, soldados y operadores... día y noche, bajo lluvia torrencial y réplicas constantes. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 9) - 0.1, 9), c = usePop(wt(p, 13) - 0.1, 9);
  const night = tw(t, wt(p, 9), wt(p, 11) + 0.3, 0, 1);
  const sh = t > wt(p, 16) - 0.05 ? Math.sin(t * 60) * 10 * Math.max(0, 1 - (t - wt(p, 16)) / 1.2) : 0;
  return (
    <Stage bg={STORM} push={0.04} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={110} k={t < wt(p, 9) - 0.1 ? a : 0} fill={CREAM} rot={-2}>CIENTOS DE TRABAJADORES</Title>
        <Title y={280} max={120} k={b} fill={HOPE} rot={-2}>DÍA Y NOCHE</Title>
        <Title y={410} max={110} k={c} fill="#9ed0ee" rot={2}>BAJO LA LLUVIA</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill={STORM} />
      <rect width={1080} height={1920} fill="#05070c" opacity={night * 0.55} />
      <g transform={`translate(${sh} 0)`}>
        <path d="M 0 1000 Q 300 900 540 960 Q 800 1020 1080 930 V 1320 H 0 Z" fill={MUD} stroke={C.ink} strokeWidth={8} />
        <rect y={1300} width={1080} height={620} fill={MUD2} />
        <Bulldozer x={780 + Math.sin(t * 0.8) * 40} y={1080} s={0.8} t={t} flip />
        {night > 0 && <path d={`M 640 970 L 300 1100 L 300 1220 Z`} fill="#fff6c8" opacity={0.25 * night} />}
        <Digger x={150} y={1320} s={0.72} t={t} v={0} />
        <Digger x={360} y={1340} s={0.72} t={t} ph={1.5} v={1} />
        <Digger x={560} y={1330} s={0.72} t={t} ph={3} v={2} />
        <Digger x={900} y={1335} s={0.72} t={t} ph={4.2} v={1} flip />
      </g>
      <Rain t={t} op={0.6} n={130} />
    </Stage>
  );
};

/* l11 Cavaron canales de alivio a pala y con tractores, para rebajar el tapón metro a metro. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  const cn = tw(t, wt(p, 10), wt(p, 15) + 0.3, 0, 6);
  return (
    <Stage bg={STORM} push={0.05} origin={[720, 1000]} text={
      <g>
        <Title y={290} max={120} k={a} fill={CREAM} rot={-2}>CANALES DE ALIVIO</Title>
        {cn > 0.2 && <Pill x={540} y={420} k={1} txt={`−${Math.round(cn)} METROS`} fs={52} fill={HOPE} />}
      </g>
    }>
      <rect width={1080} height={1920} fill={STORM} />
      <XSec t={t} lvl={17} canal={cn} workers={1} />
      <Rain t={t} op={0.4} />
    </Stage>
  );
};

/* l12 Y cerraron los desagües de otros lagos, como Panguipulli y Calafquén, para ganar tiempo. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 11) - 0.1, 9);
  const lk = popLite(t, 0.1);
  const g = popLite(t, wt(p, 8) - 0.1);
  return (
    <Stage bg="#cdbf9c" push={0.06} origin={[800, 800]} text={<Title y={290} max={130} k={a} fill={CREAM} rot={-2}>GANAR TIEMPO</Title>}>
      <Basin t={t} lakes={lk} gates={g} slides={[1, 1, 1]} />
    </Stage>
  );
};

/* l13 Fueron dos meses contra el reloj. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.15, 9);
  const months = ['MAYO', 'JUNIO', 'JULIO'];
  const mi = Math.min(2, Math.floor(tw(t, 0.1, 1.5, 0, 2.99)));
  return (
    <Stage bg="#141c26" push={0.08} origin={[540, 950]} text={<Title y={300} max={150} k={a} fill={HOPE} rot={-2}>2 MESES</Title>}>
      <rect width={1080} height={1920} fill="#141c26" />
      <g transform="translate(540 960)">
        <rect x={-260} y={-220} width={520} height={440} rx={24} fill={CREAM} stroke={C.ink} strokeWidth={12} />
        <rect x={-260} y={-220} width={520} height={120} rx={24} fill={RED} stroke={C.ink} strokeWidth={12} />
        <T y={-160} fs={74} fill="#fff">{months[mi]}</T>
        <T y={50} fs={180} fill={C.ink}>1960</T>
      </g>
      <Rain t={t} op={0.25} />
    </Stage>
  );
};

/* l14 El 24 de julio, el agua por fin rompió por los canales... de forma controlada. */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 13) - 0.1, 9);
  const bu = tw(t, wt(p, 8) - 0.1, wt(p, 11), 0, 1);
  return (
    <Stage bg={STORM} push={0.05} origin={[760, 1100]} text={
      <g>
        <Title y={280} max={130} k={a} fill={CREAM} rot={-2}>24 DE JULIO</Title>
        <Title y={410} max={110} k={b} fill="#9ed0ee" rot={2}>DESAGÜE CONTROLADO</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill={STORM} />
      <XSec t={t} lvl={tw(t, wt(p, 9), wt(p, 14) + 0.5, 19, 15)} canal={6} burst={bu} />
    </Stage>
  );
};

/* l15 El lago bajó, y Valdivia se salvó. */
const S15: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  const dawn = tw(t, 0, 1.6, 0, 1);
  return (
    <Stage bg="#2a3448" push={0.05} origin={[540, 1100]} text={<Title y={300} max={140} k={a} fill={HOPE} rot={-2}>¡VALDIVIA SE SALVÓ!</Title>}>
      <rect width={1080} height={1920} fill="#2a3448" />
      <rect width={1080} height={1920} fill="#f2b880" opacity={dawn * 0.35} />
      <circle cx={540} cy={1000} r={180} fill={HOPE} opacity={0.4 + 0.4 * dawn} />
      <rect y={1000} width={1080} height={920} fill="#2a3a2e" />
      <path d="M 0 1180 Q 540 1120 1080 1200 L 1080 1260 Q 540 1180 0 1240 Z" fill={WATER} />
      {[[140, 0.7], [330, 0.8], [760, 0.75], [950, 0.7]].map(([hx, s], i) => <House key={i} x={hx} y={1120} s={s} col={['#c9b48e', '#b9c4cc', '#d6b58e', '#c4c09a'][i]} />)}
      <Person x={380} y={1480} s={0.8} o="obrero" face="proud" pose={{ la: [-160, -170], ra: [160, 170] }} />
      <Person x={700} y={1490} s={0.8} o="obrero" v={1} face="proud" pose={{ la: [-150, -160], ra: [150, 175] }} />
    </Stage>
  );
};

/* l16 Hoy, el Riñihuazo es recordado como una de las mayores hazañas de la ingeniería chilena. */
const S16: React.FC<SP> = (p) => {
  const { t } = useT();
  const nm = usePop(wt(p, 2) - 0.1, 10), a = usePop(wt(p, 10) - 0.1, 9);
  return (
    <Stage bg="#3a2a24" push={0.05} origin={[540, 1100]} text={
      <g>
        <Pill x={540} y={300} k={nm} txt="EL RIÑIHUAZO" fs={62} fill={CREAM} />
        <Title y={440} max={110} k={a} fill={HOPE} rot={2}>HAZAÑA DE INGENIERÍA</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#3a2a24" />
      <circle cx={540} cy={1080} r={300} fill="#f2a65a" opacity={0.6} />
      <circle cx={540} cy={1080} r={200} fill={HOPE} />
      <defs><filter id="sil3"><feFlood floodColor="#140c08" result="c" /><feComposite in="c" in2="SourceAlpha" operator="in" /></filter></defs>
      <path d="M 0 1300 L 300 1160 L 780 1160 L 1080 1300 V 1920 H 0 Z" fill="#140c08" />
      <g filter="url(#sil3)">
        <Person x={260} y={1170} s={0.7} o="obrero" pose={{ la: [-20, -10], ra: [160, 170] }} />
        <Person x={440} y={1170} s={0.75} o="ingeniero" pose={{ la: [-14, -6], ra: [14, 6] }} />
        <Person x={620} y={1170} s={0.72} o="obrero" v={1} pose={{ la: [-170, -175], ra: [20, 10] }} />
        <Person x={800} y={1170} s={0.7} o="obrero" v={2} pose={{ la: [-14, -6], ra: [14, 6] }} />
      </g>
    </Stage>
  );
};

/* l17 CTA */
const S17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1, 9);
  const cm = p.L.words.length - 1;
  const bub = usePop(wt(p, cm) - 0.05, 9);
  const tag = usePop(p.L.end - p.s0 + 0.45, 12);
  return (
    <Stage bg={STORM} push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={130} k={a} fill={CREAM}>¿CONOCÍAS ESTA HISTORIA?</Title>
        {tag > 0 && (
          <g transform={`translate(540 1700) scale(${tag})`}>
            <rect x={-360} y={-66} width={720} height={132} rx={66} fill={CREAM} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={C.ink} style={{ dominantBaseline: 'middle' }}>HISTORIAS DE CHILE</text>
          </g>
        )}
      </g>
    }>
      <rect width={1080} height={1920} fill={STORM} />
      <XSec t={t} lvl={6} dam={10} canal={4} burst={0.3} />
      <Person x={300} y={1100} s={0.8} o="obrero" face="proud" look={1} pose={{ la: [-14, -6], ra: [140, 160] }} />
      <Bubble x={720} y={720} k={t > wt(p, cm) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

export const HC03: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]} duration={HC03_DURATION} />;

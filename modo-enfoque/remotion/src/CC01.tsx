import React from 'react';
import timeline from './cc01_timeline.json';
import { C, FONT, Limb, OText, step, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, Check2, popLite, shortDuration, wt } from './cortos';

/* Colo-Colo · Historia 1: «Campeones en la quiebra» (Clausura 2002) */
const LINES = timeline.lines as Line[];
export const CC01_DURATION = shortDuration(timeline);

const NIGHT = '#0f1220';
const GOLD = '#F5C542';
const WHITE = '#F7F7F2';
const BLACK = '#1d1d22';
const GRASS = '#2f8f4e';
const SKINS = ['#F1D2B0', '#D9A87E', '#B9825A', '#E8BE95'];
const HAIRS = ['#2a1d16', '#111111', '#5a3b22', '#1c1410'];

type P = [number, number];
type Face = 'happy' | 'determined' | 'sad' | 'shock' | 'neutral';

/* ---------------- personajes ---------------- */
const PHead: React.FC<{ skin: string; hair: string; face: Face; style?: number; look?: number }> = ({ skin, hair, face, style = 0, look = 0 }) => (
  <g>
    <circle r={78} fill={skin} stroke={C.ink} strokeWidth={8} />
    {/* pelo */}
    {style === 0 && <path d="M -76 -14 Q -80 -86 0 -88 Q 80 -86 76 -14 Q 50 -52 0 -50 Q -40 -52 -76 -14 Z" fill={hair} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />}
    {style === 1 && <path d="M -78 -4 Q -92 -96 0 -92 Q 92 -96 78 -4 L 60 -40 L 30 -54 L 0 -44 L -30 -56 L -60 -40 Z" fill={hair} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />}
    {style === 2 && <path d="M -70 -36 Q -60 -84 0 -84 Q 60 -84 70 -36 Q 0 -66 -70 -36 Z" fill={hair} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />}
    {style === 3 && <path d="M -78 -10 Q -84 -90 -10 -92 Q 70 -96 80 -20 Q 70 -40 40 -46 Q 10 -70 -30 -50 Q -60 -40 -78 -10 Z" fill={hair} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />}
    {/* ojos */}
    {face === 'happy' ? (
      <g stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round">
        <path d="M -44 0 Q -28 -22 -12 0" /><path d="M 12 0 Q 28 -22 44 0" />
      </g>
    ) : (
      <g>
        <ellipse cx={-28 + look * 6} cy={-2} rx={face === 'shock' ? 15 : 12} ry={face === 'shock' ? 19 : 16} fill="#fff" stroke={C.ink} strokeWidth={5} />
        <ellipse cx={28 + look * 6} cy={-2} rx={face === 'shock' ? 15 : 12} ry={face === 'shock' ? 19 : 16} fill="#fff" stroke={C.ink} strokeWidth={5} />
        <circle cx={-28 + look * 10} cy={0} r={6.5} fill={C.ink} />
        <circle cx={28 + look * 10} cy={0} r={6.5} fill={C.ink} />
        {face === 'determined' && <path d="M -46 -26 L -12 -16 M 46 -26 L 12 -16" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />}
        {face === 'sad' && <path d="M -44 -16 L -14 -26 M 44 -16 L 14 -26" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
      </g>
    )}
    {/* boca */}
    {face === 'happy' && <path d="M -30 26 Q 0 66 30 26 Z" fill="#7a2a2a" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />}
    {face === 'determined' && <path d="M -18 36 L 18 34" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
    {face === 'sad' && <path d="M -20 42 Q 0 28 20 42" stroke={C.ink} strokeWidth={7} strokeLinecap="round" fill="none" />}
    {face === 'shock' && <ellipse cx={0} cy={38} rx={12} ry={16} fill="#6a2323" stroke={C.ink} strokeWidth={6} />}
    {face === 'neutral' && <path d="M -16 34 Q 0 42 16 34" stroke={C.ink} strokeWidth={7} strokeLinecap="round" fill="none" />}
  </g>
);

type PPose = { la?: [number, number]; ra?: [number, number]; ll?: [number, number]; rl?: [number, number] };
/** jugador albo: camiseta blanca, short negro. Origen = cadera. */
const Player: React.FC<{
  x: number; y: number; s?: number; v?: number; num?: number; pose?: PPose; face?: Face; rot?: number; flip?: boolean;
  shirt?: string; shorts?: string; hold?: React.ReactNode; look?: number; coach?: boolean;
}> = ({ x, y, s = 1, v = 0, num, pose = {}, face = 'neutral', rot = 0, flip, shirt = WHITE, shorts = BLACK, hold, look = 0, coach }) => {
  const skin = SKINS[v % SKINS.length], hair = HAIRS[v % HAIRS.length];
  const la = pose.la ?? [-14, -6], ra = pose.ra ?? [14, 6], ll = pose.ll ?? [-4, 0], rl = pose.rl ?? [4, 0];
  const LS: P = [-70, -170], RS: P = [70, -170];
  const le = step(LS, la[0], 80), lh = step(le, la[1], 76);
  const re = step(RS, ra[0], 80), rh = step(re, ra[1], 76);
  const LH: P = [-36, -10], RH: P = [36, -10];
  const lk = step(LH, ll[0], 92), lf = step(lk, ll[1], 88);
  const rk = step(RH, rl[0], 92), rf = step(rk, rl[1], 88);
  const sock = coach ? shorts : WHITE;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <Limb pts={[LH, lk, lf]} w={42} color={coach ? shorts : skin} foot footDir={-1} />
      <Limb pts={[RH, rk, rf]} w={42} color={coach ? shorts : skin} foot footDir={1} />
      {!coach && (
        <g>
          <path d={`M ${lk[0] - 24} ${lk[1] + 18} L ${lf[0] - 24} ${lf[1] - 6} L ${lf[0] + 24} ${lf[1] - 6} L ${lk[0] + 24} ${lk[1] + 18} Z`} fill={sock} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M ${rk[0] - 24} ${rk[1] + 18} L ${rf[0] - 24} ${rf[1] - 6} L ${rf[0] + 24} ${rf[1] - 6} L ${rk[0] + 24} ${rk[1] + 18} Z`} fill={sock} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        </g>
      )}
      {/* short */}
      <path d="M -74 -40 L 74 -40 L 82 30 L 8 30 L 0 6 L -8 30 L -82 30 Z" fill={shorts} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {/* camiseta */}
      <path d="M -78 -176 Q 0 -196 78 -176 Q 88 -100 78 -26 Q 0 -14 -78 -26 Q -88 -100 -78 -176 Z" fill={shirt} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -30 -186 Q 0 -150 30 -186" fill="none" stroke={coach ? WHITE : BLACK} strokeWidth={12} strokeLinecap="round" />
      {coach && <path d="M 0 -160 V -30" stroke={WHITE} strokeWidth={6} opacity={0.7} />}
      {num !== undefined && (
        <text x={0} y={-92} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={BLACK} style={{ dominantBaseline: 'middle' }}>{num}</text>
      )}
      <g transform="translate(0 -262)"><PHead skin={skin} hair={hair} face={face} style={v % 4} look={look} /></g>
      {hold}
      <Limb pts={[LS, le, lh]} w={40} color={shirt} />
      <Limb pts={[RS, re, rh]} w={40} color={shirt} />
      <circle cx={lh[0]} cy={lh[1]} r={21} fill={skin} stroke={C.ink} strokeWidth={6} />
      <circle cx={rh[0]} cy={rh[1]} r={21} fill={skin} stroke={C.ink} strokeWidth={6} />
    </g>
  );
};

/* ---------------- objetos ---------------- */
const Trophy: React.FC<{ x: number; y: number; s?: number; rot?: number; glow?: number }> = ({ x, y, s = 1, rot = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {glow > 0 && <circle cy={-130} r={210} fill={GOLD} opacity={0.18 * glow} />}
    <path d="M -96 -250 Q -170 -250 -160 -190 Q -150 -140 -84 -128" fill="none" stroke={C.ink} strokeWidth={34} strokeLinecap="round" />
    <path d="M 96 -250 Q 170 -250 160 -190 Q 150 -140 84 -128" fill="none" stroke={C.ink} strokeWidth={34} strokeLinecap="round" />
    <path d="M -96 -250 Q -170 -250 -160 -190 Q -150 -140 -84 -128" fill="none" stroke={GOLD} strokeWidth={18} strokeLinecap="round" />
    <path d="M 96 -250 Q 170 -250 160 -190 Q 150 -140 84 -128" fill="none" stroke={GOLD} strokeWidth={18} strokeLinecap="round" />
    <path d="M -110 -270 H 110 Q 110 -110 20 -80 V -40 H -20 V -80 Q -110 -110 -110 -270 Z" fill={GOLD} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -70 -240 Q -66 -150 -24 -118" stroke="#fff6c9" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.8} />
    <rect x={-70} y={-44} width={140} height={22} rx={6} fill={GOLD} stroke={C.ink} strokeWidth={8} />
    <rect x={-96} y={-24} width={192} height={44} rx={8} fill={BLACK} stroke={C.ink} strokeWidth={8} />
    <rect x={-60} y={-12} width={120} height={18} rx={4} fill={GOLD} opacity={0.8} />
  </g>
);

const Jersey: React.FC<{ x: number; y: number; s?: number; rot?: number; num?: number }> = ({ x, y, s = 1, rot = 0, num = 10 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -60 -230 Q 0 -250 60 -230 L 0 -290" stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 0 -290 Q 0 -320 22 -318" stroke="#8a8a8a" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M -95 -235 L -200 -170 L -160 -80 L -110 -110 L -112 120 L 112 120 L 110 -110 L 160 -80 L 200 -170 L 95 -235 Q 0 -200 -95 -235 Z" fill={WHITE} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -52 -226 Q 0 -170 52 -226" fill="none" stroke={BLACK} strokeWidth={16} strokeLinecap="round" />
    <path d="M -186 -162 L -150 -86" stroke={BLACK} strokeWidth={12} /><path d="M 186 -162 L 150 -86" stroke={BLACK} strokeWidth={12} />
    <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontSize={170} fill={BLACK} style={{ dominantBaseline: 'middle' }}>{num}</text>
  </g>
);

const Stamp: React.FC<{ x: number; y: number; k: number; txt: string; rot?: number; col?: string; fs?: number }> = ({ x, y, k, txt, rot = -12, col = C.red, fs = 120 }) => {
  if (k <= 0) return null;
  const sc = 1 + Math.max(0, 1 - k) * 1.6;
  const w = txt.length * fs * 0.33 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, k * 1.4)}>
      <rect x={-w} y={-fs * 0.72} width={2 * w} height={fs * 1.44} rx={22} fill="none" stroke={col} strokeWidth={18} />
      <rect x={-w + 18} y={-fs * 0.72 + 18} width={2 * w - 36} height={fs * 1.44 - 36} rx={12} fill="none" stroke={col} strokeWidth={6} />
      <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} style={{ dominantBaseline: 'middle' }} letterSpacing={4}>{txt}</text>
    </g>
  );
};

/** estadio de noche: cielo, focos, galería con hinchas y cancha */
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Stadium: React.FC<{ t: number; crowd?: number; flags?: boolean; lights?: number; horizon?: number }> = ({ t, crowd = 1, flags = true, lights = 1, horizon = 1160 }) => {
  const top = horizon - 520;
  return (
    <g>
      <rect width={1080} height={1920} fill={NIGHT} />
      <rect width={1080} height={top + 100} fill="#141a30" />
      {/* focos */}
      {[[90, top - 200], [990, top - 200]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M ${x} ${y} L ${i ? x - 700 : x + 700} ${horizon} L ${i ? x - 360 : x + 360} ${horizon} Z`} fill="#fff8d8" opacity={0.05 * lights} />
          <rect x={x - 6} y={y} width={12} height={top + 120 - y} fill="#2a3150" />
          <rect x={x - 60} y={y - 50} width={120} height={64} rx={8} fill="#2a3150" stroke={C.ink} strokeWidth={6} />
          {[0, 1, 2].map((c) => [0, 1].map((r) => <circle key={`${c}${r}`} cx={x - 36 + c * 36} cy={y - 32 + r * 28} r={11} fill="#fffbe6" opacity={0.6 + 0.4 * lights} />))}
          <circle cx={x} cy={y - 18} r={110} fill="#fff6c0" opacity={0.12 * lights} />
        </g>
      ))}
      {/* galerías */}
      <path d={`M 0 ${top + 60} Q 540 ${top - 40} 1080 ${top + 60} V ${horizon} H 0 Z`} fill="#20263f" stroke={C.ink} strokeWidth={8} />
      {Array.from({ length: 9 }).map((_, r) => {
        const yy = top + 70 + r * 50;
        return Array.from({ length: 26 }).map((__, c) => {
          const i = r * 26 + c;
          if (rnd(i) > crowd) return null;
          const xx = c * 42 + (r % 2) * 21 + 4;
          const bob = Math.sin(t * 9 + i) * 4 * crowd;
          const col = rnd(i + 7) > 0.5 ? WHITE : rnd(i + 3) > 0.5 ? '#3a3a44' : '#cfd3e0';
          return <circle key={i} cx={xx} cy={yy + bob} r={13} fill={col} opacity={0.85} />;
        });
      })}
      {flags && [130, 330, 560, 780, 960].map((fx, i) => {
        const w = Math.sin(t * 6 + i * 1.7);
        const fy = top + 120 + (i % 2) * 120;
        return (
          <g key={i}>
            <line x1={fx} y1={fy + 90} x2={fx} y2={fy - 30} stroke="#9aa" strokeWidth={6} />
            <path d={`M ${fx} ${fy - 30} Q ${fx + 50} ${fy - 50 + w * 14} ${fx + 100} ${fy - 30 + w * 10} L ${fx + 100} ${fy + 24 + w * 10} Q ${fx + 50} ${fy + 4 + w * 14} ${fx} ${fy + 24} Z`} fill={i % 2 ? WHITE : BLACK} stroke={C.ink} strokeWidth={5} />
          </g>
        );
      })}
      {/* cancha */}
      <rect y={horizon} width={1080} height={1920 - horizon} fill={GRASS} />
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} y={horizon + i * 130} width={1080} height={65} fill="#000" opacity={0.07} />)}
      <line x1={0} y1={horizon} x2={1080} y2={horizon} stroke={C.ink} strokeWidth={8} />
    </g>
  );
};

/** confeti blanco, negro y dorado que cae desde `at` */
const Confetti: React.FC<{ t: number; at: number; n?: number; y0?: number }> = ({ t, at, n = 70, y0 = 700 }) => {
  if (t < at) return null;
  const x = t - at;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = rnd(i) * Math.PI * 2, sp = 500 + rnd(i + 1) * 900;
        const px = 540 + Math.cos(a) * sp * Math.min(x, 0.6) + Math.sin(x * 3 + i) * 30;
        const py = y0 + Math.sin(a) * sp * Math.min(x, 0.6) * 0.8 + 420 * Math.max(0, x - 0.2) ** 1.4;
        const col = [WHITE, BLACK, GOLD, WHITE][i % 4];
        return <rect key={i} x={px} y={py} width={22} height={12} fill={col} stroke={C.ink} strokeWidth={2} transform={`rotate(${x * 400 + i * 37} ${px + 11} ${py + 6})`} />;
      })}
    </g>
  );
};

const Card: React.FC<{ x: number; y: number; k: number; w?: number; h?: number; rot?: number; children: React.ReactNode; fill?: string }> = ({ x, y, k, w = 520, h = 300, rot = 0, children, fill = C.paper }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <rect x={-w / 2 + 12} y={-h / 2 + 14} width={w} height={h} rx={26} fill="#000" opacity={0.35} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={fill} stroke={C.ink} strokeWidth={10} />
      {children}
    </g>
  );

const T: React.FC<{ x?: number; y: number; fs: number; fill?: string; children: React.ReactNode; anchor?: 'middle' | 'start' }> = ({ x = 0, y, fs, fill = C.ink, children, anchor = 'middle' }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontSize={fs} fill={fill} style={{ dominantBaseline: 'middle' }}>{children}</text>
);

/* ================== ESCENAS ================== */

/* l01 Estaban en quiebra... y salieron campeones. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const tq = wt(p, 2), tc = wt(p, 5);
  const st = usePop(tq - 0.05, 12), a = usePop(tq - 0.1, 9), b = usePop(tc - 0.08, 9), tr = usePop(tc - 0.1, 10);
  const off = tw(t, tc - 0.1, tc + 0.35, 0, 1);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={270} max={120} k={a} rot={-3}>EN QUIEBRA…</Title>
        <Title y={410} max={130} k={b} fill={GOLD} rot={2}>¡Y CAMPEONES!</Title>
      </g>
    }>
      <Stadium t={t} crowd={0.25 + 0.75 * off} lights={0.4 + 0.6 * off} />
      <g transform={`translate(0 ${off * 900}) rotate(${off * 20} 540 900)`} opacity={1 - off * 0.6}>
        <Jersey x={540} y={1050} s={1.25} rot={Math.sin(t * 2) * 2} num={10} />
      </g>
      {tr > 0 && <Trophy x={540} y={tw(t, tc - 0.1, tc + 0.3, 1900, 1240)} s={1.35} glow={tr} rot={Math.sin(t * 3) * 2} />}
      <g transform={`translate(${off * 700} ${-off * 400}) rotate(${off * 40} 540 900)`}>
        <Stamp x={540} y={900} k={st} txt="QUIEBRA" fs={130} />
      </g>
      <Confetti t={t} at={tc} y0={900} />
    </Stage>
  );
};

/* l02 Enero del 2002. Colo-Colo, el club más popular de Chile, es declarado en quiebra. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const cal = usePop(wt(p, 0) - 0.05, 10), pop = usePop(wt(p, 8) - 0.1, 9), ttl = usePop(wt(p, 0), 9);
  const tn = wt(p, 12) - 0.25;
  const np = tw(t, tn, tn + 0.45, 0, 1);
  const pop2 = usePop(wt(p, 5) - 0.1, 10);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 900]} text={
      <g>
        <Title y={280} max={120} k={ttl} rot={-2}>ENERO 2002</Title>
        {t < tn + 0.2 && <Title y={410} max={96} k={pop} fill={GOLD} rot={2}>EL CLUB MÁS POPULAR</Title>}
      </g>
    }>
      <Stadium t={t} crowd={1} />
      <Card x={540} y={760} k={cal} w={420} h={400} rot={-4}>
        <rect x={-210} y={-200} width={420} height={110} rx={26} fill={C.red} stroke={C.ink} strokeWidth={10} />
        {[-130, -40, 50, 140].map((x) => <circle key={x} cx={x} cy={-200} r={14} fill={C.ink} />)}
        <T y={-142} fs={64} fill="#fff">ENERO</T>
        <T y={10} fs={190}>23</T>
        <T y={140} fs={60}>2002</T>
      </Card>
      {/* hinchas con banderas al frente */}
      {pop2 > 0 && [180, 380, 700, 900].map((x, i) => (
        <g key={i} transform={`translate(0 ${(1 - Math.min(1, pop2)) * 300})`}>
          <Player x={x} y={1880} s={0.7} v={i + 1} face="happy" pose={{ la: [-20, -10], ra: [160 + Math.sin(t * 8 + i) * 12, 175] }} shirt={i % 2 ? WHITE : '#3a3a44'} />
        </g>
      ))}
      {/* diario */}
      {np > 0 && (
        <g transform={`translate(540 ${880}) rotate(${(1 - np) * 540 - 6}) scale(${0.1 + np * 0.95})`}>
          <rect x={-372} y={-262} width={760} height={540} fill="#000" opacity={0.35} />
          <rect x={-380} y={-270} width={760} height={540} fill="#efe8d6" stroke={C.ink} strokeWidth={10} />
          <T y={-220} fs={44} fill="#555">DIARIO DEPORTIVO · 23 DE ENERO DE 2002</T>
          <line x1={-340} x2={340} y1={-185} y2={-185} stroke={C.ink} strokeWidth={6} />
          <T y={-110} fs={104} fill={C.ink}>¡COLO-COLO</T>
          <T y={10} fs={104} fill={C.red}>EN QUIEBRA!</T>
          {[90, 130, 170, 210].map((y) => <line key={y} x1={-340} x2={y === 210 ? 120 : 340} y1={y} y2={y} stroke="#9a937f" strokeWidth={12} strokeLinecap="round" />)}
        </g>
      )}
    </Stage>
  );
};

/* l03 Deuda de más de 30 millones de dólares. Venden la sede. Muchas figuras se van. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const tB = wt(p, 9) - 0.15, tC = wt(p, 12) - 0.15;
  const ph = t < tB ? 0 : t < tC ? 1 : 2;
  const d = usePop(wt(p, 1) - 0.1, 10), sign = usePop(wt(p, 11) - 0.1, 8), go = usePop(tC + 0.1, 9);
  const cnt = Math.round(tw(t, wt(p, 3), wt(p, 8) + 0.2, 0, 30) * 1) ;
  const money = `US$ ${cnt.toString().padStart(2, '0')}.000.000`;
  const shake = ph === 0 && t > wt(p, 8) ? Math.sin(t * 60) * 4 * Math.max(0, 1 - (t - wt(p, 8)) * 2) : 0;
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 950]} text={
      <g>
        {ph === 0 && <Title y={300} max={130} k={d} fill={C.red}>DEUDA</Title>}
        {ph === 1 && <Title y={300} max={120} k={usePopFix(t, tB + 0.1)} rot={-2}>VENDEN LA SEDE</Title>}
        {ph === 2 && <Title y={300} max={110} k={go} rot={2}>LAS FIGURAS SE VAN</Title>}
      </g>
    }>
      <rect width={1080} height={1920} fill={NIGHT} />
      <rect y={1300} width={1080} height={620} fill="#000" opacity={0.3} />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke={C.ink} strokeWidth={8} />
      {ph === 0 && (
        <g transform={`translate(${shake} 0)`}>
          {/* billetes que vuelan */}
          {Array.from({ length: 16 }).map((_, i) => {
            const x = (t * 0.9 + rnd(i)) % 1;
            return (
              <g key={i} transform={`translate(${80 + rnd(i + 2) * 920} ${520 + x * 820}) rotate(${Math.sin(t * 4 + i) * 30})`} opacity={0.85}>
                <rect x={-60} y={-30} width={120} height={60} rx={6} fill="#7fbf7a" stroke={C.ink} strokeWidth={5} />
                <circle r={16} fill="#5a9a55" stroke={C.ink} strokeWidth={4} />
              </g>
            );
          })}
          <Card x={540} y={820} k={d} w={940} h={260}>
            <T y={-60} fs={56} fill="#777">DEUDA DEL CLUB</T>
            <T y={40} fs={110} fill={C.red}>{money}</T>
          </Card>
          {t > wt(p, 3) && <OText x={890} y={1020} size={90} fill={GOLD} rot={-8} scale={popLite(t, wt(p, 3))}>+ DE</OText>}
        </g>
      )}
      {ph === 1 && (
        <g>
          {/* edificio de la sede */}
          <rect x={250} y={640} width={580} height={660} fill="#cfc7b6" stroke={C.ink} strokeWidth={10} />
          <path d="M 220 650 L 540 500 L 860 650 Z" fill="#8a7f6c" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={300 + c * 170} y={700 + r * 160} width={120} height={110} rx={6} fill="#2a3150" stroke={C.ink} strokeWidth={7} />))}
          <rect x={470} y={1170} width={140} height={130} fill="#5b4632" stroke={C.ink} strokeWidth={8} />
          <T x={540} y={605} fs={50}>SEDE</T>
          {/* letrero */}
          <g transform={`translate(540 ${430 + 560}) rotate(${Math.sin(t * 5) * 6 * Math.max(0, 1 - (t - tB) * 0.5)})`}>
            {sign > 0 && (
              <g transform={`scale(${sign})`}>
                <line x1={-150} y1={-170} x2={-150} y2={-80} stroke={C.ink} strokeWidth={8} />
                <line x1={150} y1={-170} x2={150} y2={-80} stroke={C.ink} strokeWidth={8} />
                <rect x={-260} y={-80} width={520} height={170} rx={16} fill={C.red} stroke={C.ink} strokeWidth={10} />
                <T y={6} fs={100} fill="#fff">SE VENDE</T>
              </g>
            )}
          </g>
        </g>
      )}
      {ph === 2 && [0, 1, 2].map((i) => {
        const tt = t - tC - i * 0.18;
        const x = 170 + i * 250 + Math.max(0, tt) * 230;
        const walk = tt > 0 ? Math.sin(tt * 12) * 18 : 0;
        return (
          <Player key={i} x={x} y={1240} s={0.8} v={i} num={[9, 10, 7][i]} face="neutral" look={1}
            pose={{ la: [-20 - walk, -10], ra: [10, 4], ll: [-walk, 0], rl: [walk, 0] }}
            hold={<g transform="translate(130 -40)"><rect x={-20} y={0} width={110} height={130} rx={14} fill="#8a5a2b" stroke={C.ink} strokeWidth={7} /><rect x={10} y={-26} width={50} height={30} rx={8} fill="none" stroke={C.ink} strokeWidth={7} /></g>} />
        );
      })}
    </Stage>
  );
};
/** pop sin hook (para fases condicionales) */
const usePopFix = (t: number, at: number) => popLite(t, at);

/* l04 Sueldos atrasados. Viajes en bus, de punta a punta del país. */
const CHILE = 'M 560 430 L 590 440 L 600 520 L 585 600 L 596 700 L 580 800 L 588 900 L 570 1000 L 576 1100 L 556 1180 L 560 1260 L 530 1300 L 500 1290 L 520 1200 L 512 1100 L 528 1000 L 520 900 L 536 800 L 530 700 L 546 600 L 540 500 Z';
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const tB = wt(p, 2) - 0.15;
  const env = usePop(wt(p, 0) - 0.05, 10), st = usePop(wt(p, 1) + 0.05, 12);
  const a = usePop(tB + 0.1, 9), b = usePop(wt(p, 5) - 0.05, 9);
  const prog = tw(t, tB + 0.2, wt(p, 10) + 0.3, 0, 1, (x) => x);
  const by = 470 + prog * 780;
  const bx = 560 + Math.sin(prog * 18) * 14;
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 900]} text={
      t < tB ? <Title y={300} max={110} k={env} rot={-2}>SUELDOS ATRASADOS</Title> : (
        <g>
          <Title y={260} max={130} k={a} rot={-3}>EN BUS</Title>
          <Title y={390} max={110} k={b} fill={GOLD} rot={2}>DE PUNTA A PUNTA</Title>
        </g>
      )
    }>
      <rect width={1080} height={1920} fill={NIGHT} />
      {t < tB ? (
        <g>
          <Card x={540} y={850} k={env} w={680} h={420} fill="#efe6cf">
            <path d="M -340 -210 L 0 30 L 340 -210" fill="none" stroke={C.ink} strokeWidth={9} />
            <T y={140} fs={80}>SUELDO</T>
          </Card>
          <Stamp x={540} y={790} k={st} txt="ATRASADO" fs={96} rot={-10} />
        </g>
      ) : (
        <g>
          {/* mar y mapa */}
          <rect x={0} y={420} width={1080} height={900} fill="#16365a" opacity={0.6} />
          <path d="M 600 420 L 1080 420 L 1080 1320 L 560 1320 Z" fill="#6b5a44" opacity={0.55} />
          <path d={CHILE} fill="#d9c79a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M 560 470 L ${bx} ${by}`} stroke={C.red} strokeWidth={10} strokeDasharray="22 18" strokeLinecap="round" />
          <T x={700} y={470} fs={44} fill="#fff" anchor="start">ARICA</T>
          <T x={700} y={850} fs={44} fill="#fff" anchor="start">SANTIAGO</T>
          <circle cx={570} cy={850} r={14} fill={GOLD} stroke={C.ink} strokeWidth={5} />
          <T x={680} y={1260} fs={44} fill="#fff" anchor="start">PUNTA ARENAS</T>
          <OText x={260} y={1120} size={54} fill="#cfe3ff" rot={-6}>MILES DE KM</OText>
          {/* bus */}
          <g transform={`translate(${bx} ${by}) scale(0.62) rotate(${Math.sin(t * 20) * 1.5})`}>
            <rect x={-190} y={-120} width={380} height={190} rx={30} fill={WHITE} stroke={C.ink} strokeWidth={10} />
            <rect x={-190} y={10} width={380} height={34} fill={BLACK} />
            {[-140, -60, 20, 100].map((x) => <rect key={x} x={x} y={-90} width={62} height={60} rx={8} fill="#9fd0ff" stroke={C.ink} strokeWidth={6} />)}
            <circle cx={-110} cy={80} r={36} fill={C.ink} /><circle cx={-110} cy={80} r={14} fill="#999" />
            <circle cx={110} cy={80} r={36} fill={C.ink} /><circle cx={110} cy={80} r={14} fill="#999" />
          </g>
        </g>
      )}
    </Stage>
  );
};

/* l05 En la banca, Jaime Pizarro, campeón de América del 91, apuesta por los cabros de la casa. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const n = usePop(wt(p, 3) - 0.05, 10), badge = usePop(wt(p, 5) - 0.05, 9), k = usePop(wt(p, 14) - 0.1, 9);
  const kids = [0, 1, 2].map((i) => popLite(t, wt(p, 12) + i * 0.15));
  const point = tw(t, wt(p, 12) - 0.2, wt(p, 12) + 0.2, 0, 1);
  const a0 = usePop(0, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1000]} text={
      <g>
        {t < wt(p, 14) - 0.1 ? <Title y={280} max={110} k={a0} rot={-2}>EN LA BANCA</Title> : <Title y={280} max={110} k={k} rot={-2}>LOS CABROS DE LA CASA</Title>}
      </g>
    }>
      <Stadium t={t} crowd={0.6} flags={false} lights={0.7} />
      {/* banca */}
      <rect x={20} y={1110} width={460} height={30} rx={10} fill="#3a4466" stroke={C.ink} strokeWidth={7} />
      <Player x={250} y={1250} s={0.95} v={1} coach shirt="#2b2f3d" shorts="#2b2f3d" face="determined" look={1}
        pose={{ la: [-30, 40], ra: [20 + point * 60, 30 + point * 70] }}
        hold={<g transform="translate(-60 -150) rotate(-12)"><rect x={-50} y={-70} width={110} height={150} rx={10} fill="#d8c9a0" stroke={C.ink} strokeWidth={7} /><path d="M -25 -30 H 35 M -25 0 H 35 M -25 30 H 20" stroke={C.ink} strokeWidth={6} /></g>} />
      {n > 0 && (
        <g transform={`translate(560 540) scale(${n})`}>
          <rect x={-250} y={-50} width={500} height={100} rx={50} fill={WHITE} stroke={C.ink} strokeWidth={9} />
          <T y={4} fs={58}>JAIME PIZARRO</T>
        </g>
      )}
      {badge > 0 && (
        <g transform={`translate(560 665) scale(${badge}) rotate(-3)`}>
          <rect x={-330} y={-46} width={660} height={92} rx={18} fill={GOLD} stroke={C.ink} strokeWidth={8} />
          <T y={4} fs={46}>CAMPEÓN DE AMÉRICA '91</T>
        </g>
      )}
      {kids.map((k2, i) => k2 > 0 && (
        <g key={i} transform={`translate(${640 + i * 160} ${1260 + (1 - Math.min(1, k2)) * 200})`}>
          <Player x={0} y={0} s={0.72} v={i + 2} num={[18, 21, 25][i]} face="determined" look={-1} pose={{ la: [-10, -4], ra: [10, 4] }} />
        </g>
      ))}
    </Stage>
  );
};

/* l06 Nadie daba ni un peso por ellos. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const tp = wt(p, 4);
  const a = usePop(wt(p, 2) - 0.05, 9);
  const ct = Math.max(0, t - wt(p, 2));
  const cy = 480 + Math.min(1, ct / 0.6) ** 2 * 860 - (ct > 0.6 ? Math.abs(Math.sin((ct - 0.6) * 6)) * 160 * Math.exp(-(ct - 0.6) * 3) : 0);
  const cx = 540 + Math.max(0, ct - 0.6) * 260;
  return (
    <Stage bg={NIGHT} push={0.06} origin={[540, 1100]} text={<Title y={300} max={130} k={a} fill={GOLD} rot={-3}>NI UN PESO</Title>}>
      <rect width={1080} height={1920} fill={NIGHT} />
      <path d="M 400 0 L 680 0 L 960 1300 L 120 1300 Z" fill="#fff" opacity={0.06} />
      <rect y={1300} width={1080} height={620} fill="#000" opacity={0.3} />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke={C.ink} strokeWidth={8} />
      {[0, 1, 2].map((i) => (
        <Player key={i} x={290 + i * 250} y={1240} s={0.78} v={i + 2} num={[18, 21, 25][i]} face={t > tp + 0.3 ? 'determined' : 'sad'} look={i === 1 ? 0 : i === 0 ? 1 : -1}
          pose={{ la: [-12, -6], ra: [12, 6] }} />
      ))}
      {t > wt(p, 2) - 0.1 && (
        <g transform={`translate(${cx} ${cy})`}>
          <ellipse rx={95 * Math.abs(Math.cos(t * 9))} ry={95} fill="#c9c9c9" stroke={C.ink} strokeWidth={8} />
          {Math.abs(Math.cos(t * 9)) > 0.4 && <T y={4} fs={92} fill="#666">$1</T>}
        </g>
      )}
    </Stage>
  );
};

/* l07 Pero partido a partido... llegaron a la final. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const steps = [0, 1, 2, 3];
  const fin = usePop(wt(p, 7) - 0.1, 8);
  const a0 = usePop(0, 9);
  const climb = tw(t, 0.15, wt(p, 7) - 0.1, 0, 3, (x) => x);
  const i0 = Math.min(3, Math.floor(climb)), fr = climb - i0;
  const sx = (i: number) => 170 + i * 230, sy = (i: number) => 1330 - i * 125;
  const px = sx(i0) + (i0 < 3 ? fr * 230 : 0), py = sy(i0) - (i0 < 3 ? Math.sin(fr * Math.PI) * 90 + fr * 125 : 0) - 150 - 124;
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={270} max={110} k={a0} rot={-2}>PARTIDO A PARTIDO</Title>
        <Title y={400} max={140} k={fin} fill={GOLD} rot={2}>¡LA FINAL!</Title>
      </g>
    }>
      <Stadium t={t} crowd={0.8} lights={0.8} />
      {steps.map((i) => (
        <g key={i}>
          <rect x={sx(i) - 110} y={sy(i) - 150} width={220} height={1920} fill={i === 3 ? GOLD : '#e8e8e2'} stroke={C.ink} strokeWidth={9} />
          {i < 3 ? <Check2 x={sx(i)} y={sy(i) - 60} k={popLite(t, wt(p, 1) + i * 0.32)} col={GRASS} r={48} /> : <T x={sx(i)} y={sy(i) - 50} fs={60}>FINAL</T>}
        </g>
      ))}
      <Player x={px} y={py} s={0.62} v={2} num={18} face="determined" look={1}
        pose={{ la: [-60, -100], ra: [60 + Math.sin(t * 14) * 30, 100], ll: [-30 + Math.sin(t * 14) * 30, 10], rl: [30 - Math.sin(t * 14) * 30, -10] }} />
      {fin > 0 && <Trophy x={950} y={sy(3) - 150} s={0.38 * fin} glow={fin} />}
    </Stage>
  );
};

/* l08 22 de diciembre. Contra la Católica. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const c = usePop(wt(p, 0) - 0.05, 10), sb = usePop(wt(p, 3) - 0.1, 10);
  const flash = t > wt(p, 3) ? Math.max(0, Math.sin(t * 11)) ** 8 : 0;
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 900]} text={
      <Title y={280} max={120} k={c} rot={-2}>22 DE DICIEMBRE</Title>
    }>
      <Stadium t={t} crowd={1} lights={1} />
      <rect width={1080} height={1920} fill="#fff" opacity={flash * 0.12} />
      <Card x={540} y={sb > 0 ? 560 : 760} k={c} w={360} h={300} rot={-3}>
        <rect x={-180} y={-150} width={360} height={84} rx={26} fill={C.red} stroke={C.ink} strokeWidth={10} />
        <T y={-106} fs={46} fill="#fff">DICIEMBRE</T>
        <T y={10} fs={130}>22</T>
        <T y={110} fs={46}>2002</T>
      </Card>
      {sb > 0 && (
        <g transform={`translate(540 960) scale(${sb})`}>
          <rect x={-460} y={-150} width={920} height={300} rx={26} fill="#11131c" stroke={C.ink} strokeWidth={12} />
          <rect x={-440} y={-130} width={880} height={70} rx={12} fill={GOLD} />
          <T y={-94} fs={50}>FINAL · CLAUSURA 2002</T>
          <T x={-220} y={30} fs={66} fill={WHITE}>COLO-COLO</T>
          <T y={30} fs={54} fill={GOLD}>VS</T>
          <T x={220} y={30} fs={66} fill="#7fb8ff">U. CATÓLICA</T>
          <T y={110} fs={40} fill="#aab">— : —</T>
        </g>
      )}
    </Stage>
  );
};

/* l09 Y Colo-Colo... ¡campeón en la quiebra! */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const tc = wt(p, 2);
  const a = usePop(tc - 0.08, 8), b = usePop(wt(p, 5) - 0.05, 9);
  const lift = tw(t, tc - 0.15, tc + 0.35, 0, 1);
  const jump = (i: number) => (t > tc ? Math.abs(Math.sin((t - tc) * 7 + i)) * 70 : 0);
  return (
    <Stage bg={NIGHT} push={0.06} origin={[540, 1000]} text={
      <g>
        <Title y={270} max={140} k={a} fill={GOLD} rot={-3}>¡CAMPEONES!</Title>
        <Title y={410} max={110} k={b} rot={2}>EN LA QUIEBRA</Title>
      </g>
    }>
      <Stadium t={t} crowd={1} lights={1} />
      {t > tc && [[200, 640], [880, 600], [540, 520]].map(([x, y], i) => {
        const k = ((t - tc) * 1.2 + i * 0.33) % 1;
        return <circle key={i} cx={x} cy={y} r={40 + k * 160} fill="none" stroke={[GOLD, WHITE, GOLD][i]} strokeWidth={10 * (1 - k)} opacity={1 - k} />;
      })}
      {[0, 1, 3, 4].map((i) => (
        <Player key={i} x={[150, 330, 750, 930][i < 2 ? i : i - 1]} y={1270 - jump(i)} s={0.68} v={i} num={[4, 18, 21, 9][i < 2 ? i : i - 1]}
          face={t > tc - 0.1 ? 'happy' : 'determined'} pose={t > tc ? { la: [-150, -170], ra: [150, 170] } : { la: [-14, -6], ra: [14, 6] }} />
      ))}
      {/* capitán levanta la copa */}
      <Player x={540} y={1290} s={0.82} v={2} num={10} face={t > tc - 0.1 ? 'happy' : 'determined'}
        pose={{ la: [-30 - lift * 125, -20 - lift * 150], ra: [30 + lift * 125, 20 + lift * 150] }} />
      <Trophy x={540} y={tw(t, tc - 0.15, tc + 0.35, 1180, 840)} s={0.62} glow={lift} rot={Math.sin(t * 6) * 3 * lift} />
      <Confetti t={t} at={tc} n={90} y0={760} />
    </Stage>
  );
};

/* l10 CTA */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1, 9);
  const cm = p.L.words.length - 1;
  const bub = usePop(wt(p, cm) - 0.05, 9);
  const tEnd = p.L.end - p.s0;
  const tag = usePop(tEnd + 0.45, 12);
  const wave = Math.sin(t * 7) * 14;
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={260} max={96} k={a} rot={0}>¿QUÉ OTRA HAZAÑA</Title>
        <Title y={385} max={110} k={a} fill={GOLD}>QUIERES VER?</Title>
        {tag > 0 && (
          <g transform={`translate(540 1700) scale(${tag})`}>
            <rect x={-330} y={-66} width={660} height={132} rx={66} fill={WHITE} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={BLACK} style={{ dominantBaseline: 'middle' }}>HISTORIAS ALBAS</text>
          </g>
        )}
      </g>
    }>
      <Stadium t={t} crowd={1} lights={0.8} />
      <Trophy x={330} y={1190} s={0.5} glow={0.6} />
      <Player x={560} y={1260} s={0.85} v={2} num={10} face="happy" pose={{ la: [-30, -20], ra: [140 + wave, 170 + wave] }} />
      <Bubble x={800} y={640} k={t > wt(p, cm) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

export const CC01: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10]} duration={CC01_DURATION} />;

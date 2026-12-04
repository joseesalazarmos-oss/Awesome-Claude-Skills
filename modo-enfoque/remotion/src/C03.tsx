import React from 'react';
import timeline from './c03_timeline.json';
import { C, FONT, Nico, OText, tw, usePop, useT } from './lib';
import { STAND_SAD, Stage, lerp } from './Ep1';
import { GRAY } from './Ep3';
import { Bubble, Floor } from './Ep6';
import { Check2, Cta, Escucha, Line, SP, Shell, Spot, Title, popLite, shortDuration, wt } from './cortos';

/* Corto 3 · «Sí a todo» (aprender a decir que no) */
const LINES = timeline.lines as Line[];
export const C03_DURATION = shortDuration(timeline);
export const ACC = '#FF9F43';
export const BG = '#1b1f30';
export const GREEN = '#59D27A';

/* ---------- piezas ---------- */
export const Box: React.FC<{ x: number; y: number; w?: number; h?: number; label?: string; rot?: number }> = ({ x, y, w = 160, h = 110, label = 'FAVOR', rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill="#c8915a" stroke={C.ink} strokeWidth={7} />
    <path d={`M ${-w / 2} ${-h + 26} H ${w / 2}`} stroke={C.ink} strokeWidth={5} opacity={0.5} />
    <text x={0} y={-h / 2 + 10} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{label}</text>
  </g>
);

export const Stamp: React.FC<{ x: number; y: number; k: number; txt: string; col: string; s?: number; rot?: number }> = ({ x, y, k, txt, col, s = 1, rot = -12 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + Math.max(0, 1 - k) * 1.5)})`} opacity={Math.min(1, k * 1.5)}>
      <rect x={-Math.max(110, txt.length * 30 + 30)} y={-62} width={2 * Math.max(110, txt.length * 30 + 30)} height={124} rx={16} fill="none" stroke={col} strokeWidth={12} />
      <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={90} fill={col} style={{ dominantBaseline: 'middle' }}>{txt}</text>
    </g>
  );

/** agenda del día: columna x 540..1010, filas desde y 520 */
export const ROW = 78, AX = 540, AW = 470, AY = 500;
const HOURS = ['8:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
export const Agenda: React.FC<{ blocks: { r0: number; r1: number; label: string; col: string; k: number }[]; mine?: { r0: number; r1: number; k: number; glow?: number } }> = ({ blocks, mine }) => (
  <g>
    <rect x={AX - 20} y={AY - 90} width={AW + 40} height={ROW * 8 + 110} rx={24} fill={C.paper} stroke={C.ink} strokeWidth={10} />
    <rect x={AX - 20} y={AY - 90} width={AW + 40} height={80} rx={22} fill={ACC} stroke={C.ink} strokeWidth={10} />
    <text x={AX + AW / 2} y={AY - 48} textAnchor="middle" fontFamily={FONT} fontSize={46} fill={C.ink} style={{ dominantBaseline: 'middle' }}>TU SÁBADO</text>
    {HOURS.map((h, i) => (
      <g key={i}>
        <line x1={AX} x2={AX + AW} y1={AY + i * ROW + 10} y2={AY + i * ROW + 10} stroke={C.ink} strokeWidth={3} opacity={0.2} />
        <text x={AX + 8} y={AY + i * ROW + 46} fontFamily={FONT} fontSize={28} fill="#8a8fa0" style={{ dominantBaseline: 'middle' }}>{h}</text>
      </g>
    ))}
    {mine && mine.k > 0 && (
      <g transform={`translate(${AX + 110 + (AW - 120) / 2} ${AY + ((mine.r0 + mine.r1) / 2) * ROW + 10}) scale(${mine.k})`}>
        {(mine.glow ?? 0) > 0 && <rect x={-(AW - 120) / 2 - 16} y={-((mine.r1 - mine.r0) * ROW) / 2 - 16} width={AW - 88} height={(mine.r1 - mine.r0) * ROW + 32} rx={22} fill={C.turq} opacity={0.35 * (mine.glow ?? 0)} />}
        <rect x={-(AW - 120) / 2} y={-((mine.r1 - mine.r0) * ROW) / 2 + 4} width={AW - 120} height={(mine.r1 - mine.r0) * ROW - 8} rx={14} fill={C.turq} stroke={C.ink} strokeWidth={7} />
        <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={48} fill={C.ink} style={{ dominantBaseline: 'middle' }}>PARA TI</text>
      </g>
    )}
    {blocks.map((b, i) => b.k > 0 && (
      <g key={i} transform={`translate(${AX + 110 + (AW - 120) / 2} ${AY + ((b.r0 + b.r1) / 2) * ROW + 10}) scale(${b.k})`}>
        <rect x={-(AW - 120) / 2} y={-((b.r1 - b.r0) * ROW) / 2 + 4} width={AW - 120} height={(b.r1 - b.r0) * ROW - 8} rx={14} fill={b.col} stroke={C.ink} strokeWidth={7} />
        <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>{b.label}</text>
      </g>
    ))}
  </g>
);
export const B_JEFE = { r0: 0, r1: 3, label: 'JEFE', col: '#6b7aa8' };
export const B_AMIGO = { r0: 3, r1: 5, label: 'AMIGO', col: '#b0698f' };
export const B_GRUPO = { r0: 5, r1: 8, label: 'GRUPO', col: '#7c6bb0' };

export const Book: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -50 Q -60 -70 -110 -50 V 50 Q -60 30 0 50 Z" fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 0 -50 Q 60 -70 110 -50 V 50 Q 60 30 0 50 Z" fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -90 -20 H -20 M -90 0 H -20 M 20 -20 H 90 M 20 0 H 90" stroke={C.ink} strokeWidth={4} opacity={0.4} />
  </g>
);

/* ================== ESCENAS ================== */

/* l01 Te piden un favor. Y dices que sí... otra vez. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w7 = wt(p, 7), w8 = wt(p, 8);
  const a = usePop(wt(p, 0) - 0.08, 9), b = usePop(w4 - 0.05, 9);
  const req = popLite(t, wt(p, 0));
  const yes = popLite(t, w7 - 0.05);
  const drop = tw(t, w7 + 0.05, w7 + 0.4, 0, 1, (x) => x * x);
  const nx = 330, ny = 1250, s = 0.72;
  const n = drop >= 1 ? 5 : 4;
  return (
    <Stage bg={BG} push={0.05} origin={[540, 1000]} text={
      t < w4 - 0.05 ? <Title k={a} fill="#fff">TE PIDEN UN FAVOR</Title> : <Title k={b} fill={ACC}>SÍ... OTRA VEZ</Title>
    }>
      <Floor bg={BG} />
      {/* quien pide */}
      <Nico uid="s1o" x={860} y={1250} s={0.6} pose={{ la: [-14, -6], ra: [130, 160], body: GRAY }} e={{ eyes: 'happy', mouth: 'smile' }} />
      <Bubble x={830} y={620} k={req} txt="¿ME AYUDAS?" fs={52} w={190} tail={1} col={C.ink} />
      {/* Nico con la torre de favores */}
      <g transform={`rotate(${Math.sin(t * 4) * (1 + n * 0.4)} ${nx} ${ny})`}>
        <Nico uid="s1" x={nx} y={ny} s={s} pose={{ la: [-14, -6], ra: [20, -10] }}
          e={t > w7 - 0.1 ? { eyes: 'happy', mouth: 'bigsmile', sweat: true } : { eyes: 'tired', mouth: 'wobble', brows: 'sad', sweat: true, look: [1, -0.3] }}
          front={<g>
            {Array.from({ length: 4 }).map((_, i) => <Box key={i} x={195 + Math.sin(i * 2.1) * 8} y={-10 - i * 110} rot={Math.sin(i * 1.3) * 3} />)}
            {drop > 0 && <Box x={195} y={-10 - 4 * 110 - (1 - drop) * 500} rot={(1 - drop) * 20} />}
          </g>} />
      </g>
      <g transform={`translate(${-200} 0)`}><Bubble x={560} y={700} k={yes} txt="¡SÍ, CLARO!" fs={52} w={180} tail={-1} col={C.ink} /></g>
      <Stamp x={600} y={930} k={tw(t, w8 - 0.05, w8 + 0.15, 0, 1)} txt="SÍ #47" col={GREEN} s={0.8} />
    </Stage>
  );
};

/* l02 Sí al jefe. Sí al amigo. Sí al grupo. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const w0 = wt(p, 0), w3 = wt(p, 3), w6 = wt(p, 6);
  const a = usePop(w0 - 0.08, 9), b = usePop(w3 - 0.05, 9), c = usePop(w6 - 0.05, 9);
  const st = t < w3 - 0.05 ? 0 : t < w6 - 0.05 ? 1 : 2;
  const tired = st;
  return (
    <Stage bg={BG} push={0.04} origin={[540, 1000]} text={
      st === 0 ? <Title k={a} fill="#fff">SÍ AL JEFE</Title> : st === 1 ? <Title k={b} fill="#fff">SÍ AL AMIGO</Title> : <Title k={c} fill="#fff">SÍ AL GRUPO</Title>
    }>
      <Floor bg={BG} />
      <Agenda blocks={[
        { ...B_JEFE, k: popLite(t, w0) },
        { ...B_AMIGO, k: popLite(t, w3) },
        { ...B_GRUPO, k: popLite(t, w6) },
      ]} mine={{ r0: 6, r1: 8, k: t < w6 - 0.05 ? 1 : 0 }} />
      <Stamp x={AX + AW - 40} y={AY + 1.5 * ROW} k={tw(t, w0 + 0.1, w0 + 0.3, 0, 1)} txt="SÍ" col={GREEN} s={0.4} />
      <Stamp x={AX + AW - 40} y={AY + 4 * ROW} k={tw(t, w3 + 0.1, w3 + 0.3, 0, 1)} txt="SÍ" col={GREEN} s={0.4} />
      <Stamp x={AX + AW - 40} y={AY + 6.5 * ROW} k={tw(t, w6 + 0.1, w6 + 0.3, 0, 1)} txt="SÍ" col={GREEN} s={0.4} />
      <Nico uid="s2" x={250} y={1250} s={0.66} pose={tired === 2 ? STAND_SAD : { la: [-14, -6], ra: [100, 150] }}
        e={tired === 0 ? { eyes: 'open', mouth: 'smile', look: [1, -0.3] } : tired === 1 ? { eyes: 'tired', mouth: 'flat', sweat: true, look: [1, -0.3] } : { eyes: 'tired', mouth: 'wobble', brows: 'sad', sweat: true }} />
    </Stage>
  );
};

/* l03 Y el tiempo para ti... desaparece. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w5 = wt(p, 5);
  const a = usePop(w2 - 0.05, 9), b = usePop(w5 - 0.05, 9);
  const shrink = tw(t, w5 - 0.1, w5 + 0.2, 1, 0);
  const u = tw(t, w5, w5 + 0.8, 0, 1);
  const cx = AX + 110 + (AW - 120) / 2, cy = AY + 7 * ROW + 10;
  return (
    <Stage bg="#14172a" push={0.05} origin={[700, 1000]} text={
      t < w5 - 0.05 ? <Title k={a} fill={C.turq}>EL TIEMPO PARA TI</Title> : <Title k={b} fill={C.red} max={140}>DESAPARECE</Title>
    }>
      <Floor bg="#14172a" />
      <Agenda blocks={[{ ...B_JEFE, k: 1 }, { ...B_AMIGO, k: 1 }, { ...B_GRUPO, r1: 6, k: 1 }]} mine={{ r0: 6, r1: 8, k: shrink, glow: t < w5 ? 0.6 + 0.4 * Math.sin(t * 8) : 0 }} />
      {u > 0 && u < 1 && Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={cx + Math.cos(i * 0.52) * 220 * u} cy={cy + Math.sin(i * 0.52) * 120 * u} r={14 * (1 - u)} fill={C.turq} stroke={C.ink} strokeWidth={4} />
      ))}
      {/* el grupo invade su espacio */}
      {t > w5 && (
        <g transform={`translate(${cx} ${AY + 7 * ROW + 10}) scale(${tw(t, w5, w5 + 0.3, 0, 1)})`}>
          <rect x={-(AW - 120) / 2} y={-ROW + 4} width={AW - 120} height={2 * ROW - 8} rx={14} fill="#7c6bb0" stroke={C.ink} strokeWidth={7} />
          <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>+ FAVORES</text>
        </g>
      )}
      <Nico uid="s3" x={250} y={1250} s={0.66} pose={STAND_SAD}
        e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', tear: t > w5 ? tw(t, w5, w5 + 0.8, 0, 1) : 0, look: [1, 0.2] }} />
    </Stage>
  );
};

/* l05 Cada vez que le dices sí a todo, te dices que no a ti. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w8 = wt(p, 8), w11 = wt(p, 11);
  const a = usePop(w5 - 0.05, 9), b = usePop(w8 - 0.05, 9);
  const turn = t > w8 - 0.1;
  return (
    <Stage bg="#15222f" push={0.04} origin={[540, 1000]} text={
      !turn ? <Title k={a} fill={GREEN} max={140}>SÍ A TODOS</Title> : <Title k={b} fill={C.red} max={140}>= NO A TI</Title>
    }>
      <Floor bg="#15222f" />
      {/* espejo con su reflejo */}
      <g transform="translate(250 760)">
        <rect x={-150} y={-200} width={300} height={400} rx={150} fill="#9fb8d8" stroke={C.ink} strokeWidth={12} />
        <g clipPath="url(#mirr)">
          <clipPath id="mirr"><rect x={-140} y={-190} width={280} height={380} rx={140} /></clipPath>
          <Nico uid="s5m" x={0} y={340} s={0.75} pose={{ la: [-14, -6], ra: [14, 6] }} e={{ eyes: turn ? 'sad' : 'open', mouth: turn ? 'frown' : 'flat', brows: turn ? 'sad' : 'neutral' }} />
        </g>
        <path d="M -90 -120 L -40 -170 M -100 -60 L -10 -150" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
      </g>
      <Stamp x={250} y={760} k={tw(t, w11 - 0.1, w11 + 0.1, 0, 1)} txt="NO" col={C.red} s={1.1} />
      {/* gente que pide */}
      {[700, 850, 1000].map((x, i) => (
        <Nico key={i} uid={`s5g${i}`} x={x} y={1260} s={0.46} pose={{ la: [-14, -6], ra: [140, 170], body: GRAY }} e={{ eyes: 'happy', mouth: 'smile' }} />
      ))}
      <Nico uid="s5" x={470} y={1250} s={0.62} pose={{ la: [-14, -6], ra: [120, 150] }}
        e={turn ? { eyes: 'sad', mouth: 'wobble', brows: 'sad', side: -0.6, look: [-1, -0.3] } : { eyes: 'happy', mouth: 'bigsmile' }}
        front={<g transform="translate(250 -470)">
          <rect x={-14} y={0} width={28} height={150} fill="#8a6a4a" stroke={C.ink} strokeWidth={6} />
          <rect x={-100} y={-90} width={200} height={110} rx={14} fill={GREEN} stroke={C.ink} strokeWidth={8} />
          <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontSize={70} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>SÍ</text>
        </g>} />
    </Stage>
  );
};

/* l06 Antes de responder, di: déjame ver y te aviso. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w4 = wt(p, 4);
  const a = usePop(-0.05, 9), b = usePop(w4 - 0.05, 9);
  const pause = popLite(t, w3 - 0.05);
  const ans = popLite(t, w4 - 0.05);
  return (
    <Stage bg={BG} push={0.04} origin={[540, 1000]} text={
      t < w4 - 0.05 ? <Title k={a} fill="#fff">ANTES DE RESPONDER</Title> : <Title k={b} fill={ACC}>«DÉJAME VER»</Title>
    }>
      <Floor bg={BG} />
      <Nico uid="s6o" x={850} y={1250} s={0.6} pose={{ la: [-14, -6], ra: [130, 160], body: GRAY }} e={{ eyes: 'open', mouth: 'smile' }} />
      <Bubble x={790} y={560} k={popLite(t, 0.05)} txt="¿EL SÁBADO?" fs={50} w={175} tail={1} col={C.ink} />
      {/* pausa */}
      {pause > 0 && t < w4 + 0.3 && (
        <g transform={`translate(300 680) scale(${pause})`}>
          <circle r={80} fill={C.yellow} stroke={C.ink} strokeWidth={9} />
          <rect x={-32} y={-36} width={22} height={72} rx={6} fill={C.ink} />
          <rect x={10} y={-36} width={22} height={72} rx={6} fill={C.ink} />
        </g>
      )}
      <Nico uid="s6" x={330} y={1250} s={0.68} pose={{ la: [-14, -6], ra: [-30, -150] }}
        e={t < w4 ? { eyes: 'determined', mouth: 'flat', look: [1, 0] } : { eyes: 'open', mouth: 'smile', look: [1, 0] }} />
      {ans > 0 && (
        <g transform={`translate(300 760) scale(${ans})`}>
          <rect x={-250} y={-90} width={500} height={170} rx={30} fill="#fff" stroke={C.ink} strokeWidth={9} />
          <path d="M 40 78 L 10 140 L 90 78" fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
          <rect x={30} y={70} width={70} height={14} fill="#fff" />
          <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={C.ink} style={{ dominantBaseline: 'middle' }}>DÉJAME VER</text>
          <text x={0} y={32} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={ACC} stroke={C.ink} strokeWidth={6} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>Y TE AVISO</text>
        </g>
      )}
    </Stage>
  );
};

/* l07 Un no a tiempo es un sí para ti. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w6 = wt(p, 6);
  const a = usePop(-0.05, 9), b = usePop(w4 - 0.05, 9);
  const back = popLite(t, w6 - 0.05);
  const bg = '#3a2c2a';
  return (
    <Stage bg={bg} push={0.04} origin={[540, 1000]} text={
      t < w4 - 0.05 ? <Title k={a} fill="#fff">UN NO A TIEMPO</Title> : <Title k={b} fill={C.yellow}>ES UN SÍ PARA TI</Title>
    }>
      <Floor bg={bg} />
      <Spot x={260} y={1300} w={260} op={0.16} col={C.yellow} />
      <Agenda blocks={[{ ...B_JEFE, k: 1 }, { ...B_AMIGO, r1: 4, k: 1 }]} mine={{ r0: 4, r1: 8, k: back, glow: back > 0.9 ? 0.6 + 0.4 * Math.sin(t * 6) : 0 }} />
      <Stamp x={AX + AW / 2 + 60} y={AY + 6 * ROW} k={tw(t, wt(p, 1), wt(p, 1) + 0.2, 0, 1) * (back > 0.5 ? 0 : 1)} txt="NO" col={C.red} s={0.55} />
      <Check2 x={AX + AW - 10} y={AY + 4 * ROW} k={popLite(t, w6 + 0.2)} r={50} />
      <Nico uid="s7" x={250} y={1250} s={0.68} pose={{ la: [-40, 120], ra: [40, -120] }}
        e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }}
        front={<Book x={0} y={-250} s={0.9} />} />
    </Stage>
  );
};

const S4: React.FC<SP> = (p) => <Escucha {...p} uid="s4" />;
const S8: React.FC<SP> = (p) => <Cta {...p} uid="s8" bg="#2b2433" accent={ACC} q1="¿A QUÉ DEBERÍAS" q2="DECIRLE QUE NO?" />;

export const C03: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8]} duration={C03_DURATION} />;

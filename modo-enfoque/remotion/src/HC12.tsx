import React from 'react';
import timeline from './hc12_timeline.json';
import { FONT, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Pill, rnd } from './HC01';
import { Tag, Clock } from './AR';
import { PAPER, GOLD, RED, BLUE, INK, Card, Lbl } from './RG';

/* Chile Contado · Actualidad: la salida de Iván Poduje del Ministerio de Vivienda (4 dic 2026).
   Sin rostros reales: se usan escritorios, sillas, gráficos y figuras genéricas. */
const LINES = timeline.lines as Line[];
export const HC12_DURATION = shortDuration(timeline);

const BG = '#203752';
const GREEN = '#5fae6e';

/* ---------- fondo: sala de prensa con rejilla suave ---------- */
const Room: React.FC<{ t: number; night?: boolean }> = ({ t, night }) => (
  <g>
    <rect width={1080} height={1920} fill={night ? '#141f33' : BG} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={i * 100 - 10} y1={0} x2={i * 100 - 10} y2={1920} stroke="#fff" strokeOpacity={0.04} strokeWidth={3} />)}
    {Array.from({ length: 20 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 100} x2={1080} y2={i * 100} stroke="#fff" strokeOpacity={0.04} strokeWidth={3} />)}
    {Array.from({ length: 14 }).map((_, i) => (
      <circle key={`p${i}`} cx={(rnd(i) * 1080 + t * 10 * (0.5 + rnd(i + 9))) % 1080} cy={150 + rnd(i + 4) * 1200} r={4 + rnd(i + 2) * 6} fill="#fff" opacity={0.06} />
    ))}
  </g>
);

/* ---------- escritorio ministerial con silla y placa ---------- */
const Desk: React.FC<{ x?: number; y?: number; s?: number; plate?: string; chairOut?: number; box?: number; jacket?: number }> = ({ x = 540, y = 1050, s = 1, plate = 'MINISTRO DE VIVIENDA', chairOut = 0, box = 0, jacket = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* silla (se aleja con chairOut) */}
    <g transform={`translate(${chairOut * 520} ${-chairOut * 30}) rotate(${chairOut * 14})`} opacity={1 - Math.max(0, chairOut - 0.7) / 0.3}>
      <rect x={-110} y={-330} width={220} height={250} rx={40} fill="#5a2f2a" stroke={INK} strokeWidth={9} />
      <rect x={-80} y={-300} width={160} height={190} rx={28} fill="#6e3a33" />
      {jacket > 0 && (
        <g opacity={jacket}>
          <path d="M -95 -320 L -40 -320 L 0 -250 L 40 -320 L 95 -320 L 100 -150 L -100 -150 Z" fill="#2c3440" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M -40 -320 L 0 -250 L 40 -320" fill="#f3ead6" stroke={INK} strokeWidth={5} />
          <path d="M 0 -250 L -10 -215 L 0 -180 L 10 -215 Z" fill={RED} stroke={INK} strokeWidth={4} />
        </g>
      )}
      <rect x={-20} y={-80} width={40} height={60} fill="#333" stroke={INK} strokeWidth={6} />
    </g>
    {/* mesa */}
    <rect x={-420} y={-60} width={840} height={60} rx={14} fill="#8a5a36" stroke={INK} strokeWidth={10} />
    <rect x={-390} y={0} width={60} height={250} fill="#6e4528" stroke={INK} strokeWidth={9} />
    <rect x={330} y={0} width={60} height={250} fill="#6e4528" stroke={INK} strokeWidth={9} />
    <rect x={-330} y={0} width={660} height={120} fill="#7a4d2e" stroke={INK} strokeWidth={9} />
    {/* bandera de escritorio */}
    <g transform="translate(-300 -60)">
      <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={8} />
      <rect x={0} y={-150} width={90} height={60} fill="#fff" stroke={INK} strokeWidth={5} />
      <rect x={0} y={-120} width={90} height={30} fill="#d52b1e" />
      <rect x={0} y={-150} width={34} height={30} fill="#0039a6" />
      <path d="M 17 -142 l 3 7 7 0 -6 4 2 7 -6 -4 -6 4 2 -7 -6 -4 7 0 Z" fill="#fff" />
      <rect x={0} y={-150} width={90} height={60} fill="none" stroke={INK} strokeWidth={5} />
    </g>
    {/* placa */}
    <g transform="translate(60 -60)">
      <path d="M -230 0 L -205 -80 L 205 -80 L 230 0 Z" fill={GOLD} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <text x={0} y={-26} textAnchor="middle" fontFamily={FONT} fontSize={plate.length > 18 ? 34 : 42} fill={INK}>{plate}</text>
    </g>
    {/* caja de cartón con objetos */}
    {box > 0 && (
      <g transform={`translate(260 ${-60 - 120 * Math.min(1, box)}) scale(${Math.min(1, box)})`}>
        <rect x={-10} y={-60} width={50} height={70} fill="#5fae6e" stroke={INK} strokeWidth={5} />
        <rect x={40} y={-80} width={18} height={90} fill="#f3ead6" stroke={INK} strokeWidth={5} />
        <rect x={-90} y={-10} width={180} height={130} fill="#c9985a" stroke={INK} strokeWidth={8} />
        <path d="M -90 -10 L -120 -50 L 60 -50 L 90 -10" fill="#b5844a" stroke={INK} strokeWidth={6} />
      </g>
    )}
  </g>
);

/* ---------- fachada genérica de palacio de gobierno ---------- */
const Palace: React.FC<{ x?: number; y?: number; s?: number; night?: boolean }> = ({ x = 540, y = 1000, s = 1, night }) => {
  const wall = night ? '#8f8a80' : '#e9e1cf';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-460} y={-220} width={920} height={300} fill={wall} stroke={INK} strokeWidth={9} />
      <rect x={-470} y={-240} width={940} height={30} fill={wall} stroke={INK} strokeWidth={8} />
      <path d="M -170 -240 L 0 -330 L 170 -240 Z" fill={wall} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[-130, -65, 0, 65, 130].map((cx) => <rect key={cx} x={cx - 14} y={-210} width={28} height={280} fill="#fff" fillOpacity={night ? 0.25 : 0.7} stroke={INK} strokeWidth={5} />)}
      {[-400, -330, -260, 260, 330, 400].map((wx) => (
        <g key={wx}>
          <rect x={wx - 24} y={-180} width={48} height={70} fill={night ? '#ffd76a' : '#5d7fa3'} stroke={INK} strokeWidth={5} />
          <rect x={wx - 24} y={-60} width={48} height={70} fill={night ? '#ffd76a' : '#5d7fa3'} stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <path d="M -40 80 L -40 -10 Q 0 -50 40 -10 L 40 80 Z" fill="#5a3b28" stroke={INK} strokeWidth={6} />
      <line x1={0} y1={-330} x2={0} y2={-470} stroke={INK} strokeWidth={7} />
      <g transform="translate(0 -470)">
        <rect x={0} y={0} width={120} height={80} fill="#fff" stroke={INK} strokeWidth={5} />
        <rect x={0} y={40} width={120} height={40} fill="#d52b1e" />
        <rect x={0} y={0} width={44} height={40} fill="#0039a6" />
        <rect x={0} y={0} width={120} height={80} fill="none" stroke={INK} strokeWidth={5} />
      </g>
      <rect x={-520} y={80} width={1040} height={24} fill="#b9b0a0" stroke={INK} strokeWidth={6} />
    </g>
  );
};

/* ---------- barra de porcentaje ---------- */
const Bar: React.FC<{ x: number; y: number; w?: number; v: number; k: number; col: string; label: string; fs?: number }> = ({ x, y, w = 760, v, k, col, label, fs = 44 }) => (
  <g transform={`translate(${x} ${y})`}>
    <Lbl x={0} y={-30} fs={fs} anchor="start">{label}</Lbl>
    <rect x={0} y={0} width={w} height={110} rx={24} fill="#ffffff22" stroke={INK} strokeWidth={8} />
    {k > 0.01 && <rect x={6} y={6} width={Math.max(0, (w - 12) * (v / 100) * k)} height={98} rx={18} fill={col} />}
    <text x={Math.max(80, (w - 12) * (v / 100) * k) + 24} y={76} fontFamily={FONT} fontSize={62} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">
      {(v * k).toFixed(1).replace('.', ',')}%
    </text>
  </g>
);

/* ---------- figura genérica sin rostro ---------- */
const Figure: React.FC<{ x: number; y: number; s?: number; tie?: string; k?: number }> = ({ x, y, s = 1, tie = RED, k = 1 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)})`}>
      <path d="M -130 260 Q -130 60 0 60 Q 130 60 130 260 Z" fill="#2c3440" stroke={INK} strokeWidth={9} />
      <path d="M -40 62 L 0 140 L 40 62" fill="#f3ead6" stroke={INK} strokeWidth={6} />
      <path d="M 0 140 L -14 175 L 0 240 L 14 175 Z" fill={tie} stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-20} r={72} fill="#9aa4b1" stroke={INK} strokeWidth={9} />
    </g>
  );

/* ---------- tarjeta de cita ---------- */
const Quote: React.FC<{ x: number; y: number; k: number; lines: string[]; w?: number; fs?: number; rot?: number }> = ({ x, y, k, lines, w = 860, fs = 58, rot = -2 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${rot})`}>
      <rect x={-w / 2 + 10} y={-lines.length * fs * 0.62 - 40 + 12} width={w} height={lines.length * fs * 1.24 + 80} rx={28} fill="#00000040" />
      <rect x={-w / 2} y={-lines.length * fs * 0.62 - 40} width={w} height={lines.length * fs * 1.24 + 80} rx={28} fill={PAPER} stroke={INK} strokeWidth={9} />
      <text x={-w / 2 + 30} y={-lines.length * fs * 0.62 + 46} fontFamily="Georgia, serif" fontSize={120} fill={GOLD}>“</text>
      {lines.map((l, i) => (
        <text key={i} x={0} y={-lines.length * fs * 0.62 + fs * 0.95 + i * fs * 1.24} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={INK}>{l}</text>
      ))}
    </g>
  );

const Stamp: React.FC<{ x: number; y: number; k: number; txt: string; col?: string; rot?: number; fs?: number }> = ({ x, y, k, txt, col = RED, rot = -12, fs = 110 }) => {
  if (k <= 0) return null;
  const sc = 1 + 1.4 * Math.max(0, 1 - k);
  const w = txt.length * fs * 0.6 + 80;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, k * 1.5)}>
      <rect x={-w / 2} y={-fs * 0.8} width={w} height={fs * 1.6} rx={20} fill="#ffffffd0" stroke={col} strokeWidth={14} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col}>{txt}</text>
    </g>
  );
};

/* calendario de mesa */
const Cal: React.FC<{ x: number; y: number; k: number; top: string; day: string; s?: number }> = ({ x, y, k, top, day, s = 1 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k * s}) rotate(-4)`}>
      <rect x={-140} y={-150} width={280} height={300} rx={26} fill={PAPER} stroke={INK} strokeWidth={9} />
      <path d="M -140 -70 V -124 Q -140 -150 -114 -150 H 114 Q 140 -150 140 -124 V -70 Z" fill={RED} stroke={INK} strokeWidth={9} />
      <text x={0} y={-92} textAnchor="middle" fontFamily={FONT} fontSize={52} fill="#fff">{top}</text>
      <text x={0} y={90} textAnchor="middle" fontFamily={FONT} fontSize={150} fill={INK}>{day}</text>
    </g>
  );

/* tarjeta amarilla (llamado al orden) */
const YCard: React.FC<{ x: number; y: number; k: number; n?: number }> = ({ x, y, k, n = 0 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${8 + n * 6})`}>
      <rect x={-130} y={-190} width={260} height={380} rx={22} fill="#00000040" transform="translate(10 12)" />
      <rect x={-130} y={-190} width={260} height={380} rx={22} fill="#f4c430" stroke={INK} strokeWidth={10} />
    </g>
  );

/* ---------------- escenas ---------------- */

/* l01 Era el ministro mejor evaluado del gobierno. Y en veinticinco minutos... quedó fuera. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), b = usePop(wt(p, 8) - 0.1, 9), st = usePop(wt(p, 11) - 0.05, 12);
  const out = tw(t, wt(p, 11), wt(p, 12) + 0.5, 0, 1);
  const min = tw(t, wt(p, 8), wt(p, 10) + 0.3, 0, 25);
  return (
    <Stage bg={BG} push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={110} k={a} fill={GOLD} rot={-2}>{t < wt(p, 7) - 0.1 ? 'EL MEJOR EVALUADO' : '25 MINUTOS'}</Title>
        {t < wt(p, 7) - 0.1 && (
          <g transform={`translate(540 480) scale(${1.7 * Math.min(1, a)})`}>
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d="M 0 -34 L 10 -10 36 -10 15 6 23 32 0 16 -23 32 -15 6 -36 -10 -10 -10 Z" transform={`translate(${(i - 2) * 86} 0)`} fill={GOLD} stroke={INK} strokeWidth={6} />)}
          </g>
        )}
        {b > 0 && <g transform={`translate(830 560) scale(${0.75 * Math.min(1, b)})`}><Clock x={0} y={0} min={min} /></g>}
        <Stamp x={540} y={760} k={st} txt="¡FUERA!" fs={130} />
      </g>
    }>
      <Room t={t} />
      <Desk y={1180} s={1.12} chairOut={out} jacket={1} />
    </Stage>
  );
};

/* l02 Esto es Chile Contado. Hoy: la salida de Iván Poduje del Ministerio de Vivienda. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), b = usePop(wt(p, 6) - 0.1, 9), c = usePop(wt(p, 11) - 0.1, 9);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={120} k={a} fill={PAPER} rot={-2}>CHILE CONTADO</Title>
        <Pill x={540} y={450} k={b} txt="LA SALIDA DE IVÁN PODUJE" fs={50} fill={GOLD} />
        <Pill x={540} y={575} k={c} txt="MINISTERIO DE VIVIENDA" fs={44} />
      </g>
    }>
      <Room t={t} />
      <Desk y={1160} s={0.9} chairOut={1} jacket={0} box={tw(t, 1.2, 1.8, 0, 1)} />
    </Stage>
  );
};

/* l03 Viernes 4 de diciembre... reunión de 25 minutos en La Moneda... Kast le pide la renuncia. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), b = usePop(wt(p, 6) - 0.1, 9), c = usePop(wt(p, 12) - 0.1, 9), d = usePop(wt(p, 15) - 0.1, 9);
  const min = tw(t, wt(p, 6), wt(p, 11), 0, 25);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 1000]} text={
      <g>
        <Cal x={230} y={420} k={a} top="VIERNES" day="4" s={0.85} />
        <Lbl x={230} y={600} fs={44}>DICIEMBRE</Lbl>
        {b > 0 && <g transform={`translate(820 430) scale(${0.85 * Math.min(1, b)})`}><Clock x={0} y={0} min={min} /></g>}
        {b > 0 && <Lbl x={820} y={640} fs={50} op={Math.min(1, b)}>~25 MIN</Lbl>}
        <Pill x={540} y={1310} k={d} txt="KAST PIDE LA RENUNCIA" fs={56} fill={GOLD} />
      </g>
    }>
      <Room t={t} />
      {c > 0 && <g opacity={Math.min(1, c)}><Palace y={1040} s={0.95} /></g>}
      {c > 0 && <Lbl x={540} y={1210} fs={46} op={Math.min(1, c)}>LA MONEDA</Lbl>}
    </Stage>
  );
};

/* l04 El detonante: una entrevista en El Mercurio. */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), b = usePop(wt(p, 3) - 0.15, 9);
  return (
    <Stage bg={BG} push={0.05} origin={[540, 900]} text={<Title y={300} max={120} k={a} fill={GOLD} rot={-2}>EL DETONANTE</Title>}>
      <Room t={t} />
      {b > 0 && (
        <g transform={`translate(540 880) scale(${Math.min(1.05, b)}) rotate(${-6 + 4 * (1 - Math.min(1, b))})`}>
          <rect x={-330} y={-400} width={660} height={800} fill="#00000040" transform="translate(14 16)" />
          <rect x={-330} y={-400} width={660} height={800} fill="#f2eee4" stroke={INK} strokeWidth={9} />
          <text x={0} y={-310} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={64} fill={INK}>EL DIARIO</text>
          <line x1={-290} y1={-280} x2={290} y2={-280} stroke={INK} strokeWidth={6} />
          <text x={0} y={-190} textAnchor="middle" fontFamily={FONT} fontSize={92} fill={RED}>ENTREVISTA</text>
          <text x={0} y={-110} textAnchor="middle" fontFamily={FONT} fontSize={48} fill={INK}>«ESOS DATOS</text>
          <text x={0} y={-55} textAnchor="middle" fontFamily={FONT} fontSize={48} fill={INK}>ESTÁN MALOS»</text>
          <rect x={-290} y={-10} width={260} height={220} fill="#c9d3dc" stroke={INK} strokeWidth={5} />
          <path d="M -250 180 L -160 80 L -100 140 L -60 100 L -40 180 Z" fill="#7d93a8" />
          {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={i < 5 ? 0 : -290} y={-10 + (i < 5 ? i : i - 5 + 6.2) * 38} width={i < 5 ? 290 : 580} height={16} rx={6} fill="#b8b2a4" />)}
        </g>
      )}
    </Stage>
  );
};

/* l05 La Dipres había informado que Vivienda ejecutó solo el 47,5 % de su inversión hasta octubre. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), b = usePop(wt(p, 9) - 0.1, 9), a0 = usePop(0.05, 9);
  const v = tw(t, wt(p, 12), wt(p, 19), 0, 1);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={120} k={Math.max(a, a0)} fill={PAPER} rot={-2}>{t < wt(p, 4) - 0.1 ? 'PRESUPUESTOS' : 'DIPRES'}</Title>
        <Pill x={540} y={440} k={b} txt="INVERSIÓN DE VIVIENDA" fs={46} fill={GOLD} />
        {b > 0 && <Bar x={160} y={820} v={47.5} k={v} col={RED} label="EJECUTADO A OCTUBRE" />}
        {v > 0.9 && <Lbl x={540} y={1120} fs={52} op={tw(t, wt(p, 19), wt(p, 19) + 0.3, 0, 1)}>SEGÚN LA DIPRES</Lbl>}
      </g>
    }>
      <Room t={t} />
    </Stage>
  );
};

/* l06 Poduje respondió que esos datos estaban malos: según él, la cifra real era 67,3 %. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), bub = usePop(wt(p, 3) - 0.1, 9), b = usePop(wt(p, 7) - 0.1, 9);
  const v = tw(t, wt(p, 12), wt(p, 19), 0, 1);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={120} k={a} fill={GOLD} rot={-2}>¿CUÁL ES LA CIFRA?</Title>
        <Bar x={160} y={640} v={47.5} k={1} col={RED} label="DIPRES" />
        {b > 0 && <Bar x={160} y={960} v={67.3} k={v} col={GREEN} label="SEGÚN PODUJE" />}
        <Bubble x={640} y={1240} k={bub} txt="¡DATOS MALOS!" w={300} fs={58} tail={1} />
      </g>
    }>
      <Room t={t} />
    </Stage>
  );
};

/* l07 Y criticó con dureza al director de Presupuestos, José Pablo Gómez. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), b = usePop(wt(p, 4) - 0.1, 9), c = usePop(wt(p, 8) - 0.1, 9);
  const shake = t > wt(p, 1) && t < wt(p, 3) + 0.4 ? Math.sin(t * 60) * 6 : 0;
  return (
    <Stage bg={BG} push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={120} k={a} fill={RED} rot={-2}>CRÍTICA DIRECTA</Title>
        <Pill x={540} y={1300} k={c} txt="DIRECTOR DE PRESUPUESTOS · J. P. GÓMEZ" fs={38} fill={GOLD} />
      </g>
    }>
      <Room t={t} />
      <g transform={`translate(${shake} 0)`}>
        <Figure x={540} y={860} s={1.3} k={b} tie={BLUE} />
        {b > 0 && (
          <g opacity={Math.min(1, b)}>
            {[[-300, -80], [300, -60], [-260, 140], [280, 160]].map(([dx, dy], i) => (
              <path key={i} d="M 0 -40 L 20 -5 5 0 25 40 -10 5 5 0 Z" transform={`translate(${540 + dx} ${860 + dy}) scale(1.6) rotate(${i * 30 - 30})`} fill={GOLD} stroke={INK} strokeWidth={4} />
            ))}
          </g>
        )}
      </g>
    </Stage>
  );
};

/* l08 Desde el gobierno respondieron que la cifra se mide igual para todos los ministerios. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9);
  const ks = [0, 1, 2, 3, 4, 5].map((i) => popLite(t, wt(p, 9) - 0.2 + i * 0.12));
  return (
    <Stage bg={BG} push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={120} k={a} fill={PAPER} rot={-2}>LA RESPUESTA</Title>
        <Pill x={540} y={440} k={popLite(t, wt(p, 7) - 0.1)} txt="MISMO CRITERIO PARA TODOS" fs={46} fill={GOLD} />
      </g>
    }>
      <Room t={t} />
      {ks.map((k, i) => {
        const x = 240 + (i % 3) * 300, y = 750 + Math.floor(i / 3) * 340;
        return k <= 0 ? null : (
          <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1.05, k)})`}>
            <rect x={-110} y={-120} width={220} height={220} rx={16} fill={PAPER} stroke={INK} strokeWidth={8} />
            <path d="M -80 -60 L 0 -105 L 80 -60 Z" fill="#d9cfb8" stroke={INK} strokeWidth={6} />
            {[-50, -17, 17, 50].map((cx) => <rect key={cx} x={cx - 8} y={-55} width={16} height={100} fill="#d9cfb8" stroke={INK} strokeWidth={4} />)}
            <rect x={-90} y={45} width={180} height={18} fill="#d9cfb8" stroke={INK} strokeWidth={4} />
            <circle cx={80} cy={-90} r={36} fill={GREEN} stroke={INK} strokeWidth={6} />
            <path d="M 64 -90 L 76 -76 L 98 -104" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </Stage>
  );
};

/* l09 Pero el choque no era nuevo. */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.15, 9);
  const m = tw(t, 0.1, wt(p, 2), 0, 1);
  const hit = t > wt(p, 2) ? Math.max(0, 1 - (t - wt(p, 2)) * 2) : 0;
  return (
    <Stage bg={BG} push={0.06} origin={[540, 900]} text={<Title y={330} max={130} k={a} fill={GOLD} rot={-3}>NO ERA NUEVO</Title>}>
      <Room t={t} />
      <g transform={`translate(${-340 + 230 * m} ${Math.sin(t * 40) * 8 * hit})`}>
        <g transform="translate(540 900) rotate(-6)"><rect x={-210} y={-70} width={420} height={140} rx={20} fill={GOLD} stroke={INK} strokeWidth={9} /><text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontSize={60} fill={INK}>VIVIENDA</text></g>
      </g>
      <g transform={`translate(${340 - 230 * m} ${-Math.sin(t * 40) * 8 * hit})`}>
        <g transform="translate(540 1070) rotate(5)"><rect x={-210} y={-70} width={420} height={140} rx={20} fill="#9fc0e0" stroke={INK} strokeWidth={9} /><text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontSize={60} fill={INK}>HACIENDA</text></g>
      </g>
      {hit > 0 && <g transform={`translate(540 985) scale(${1 + (1 - hit)})`} opacity={hit}>
        {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.63) * 180} y2={Math.sin(i * 0.63) * 180} stroke={GOLD} strokeWidth={12} strokeLinecap="round" />)}
      </g>}
    </Stage>
  );
};

/* línea de tiempo común a l10–l11 */
const TL_M = ['ABR', 'JUN', 'OCT', 'DIC'];
const Timeline: React.FC<{ on: number; k: number }> = ({ on, k }) => (
  <g transform={`translate(540 520) scale(${Math.min(1, k)})`}>
    <line x1={-380} y1={0} x2={380} y2={0} stroke={PAPER} strokeWidth={10} strokeLinecap="round" />
    {TL_M.map((m, i) => {
      const x = -380 + i * 253;
      const act = i === on;
      return (
        <g key={m} transform={`translate(${x} 0)`}>
          <circle r={act ? 38 : 26} fill={act ? GOLD : i < on ? PAPER : '#55708f'} stroke={INK} strokeWidth={8} />
          <text y={act ? 100 : 84} textAnchor="middle" fontFamily={FONT} fontSize={act ? 58 : 46} fill={act ? GOLD : PAPER} stroke={INK} strokeWidth={10} paintOrder="stroke">{m}</text>
        </g>
      );
    })}
  </g>
);

/* l10 En abril, frente a los recortes de Quiroz, Poduje dijo que Quiroz era «un ministro más». */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), b = usePop(wt(p, 5) - 0.1, 9), c = usePop(wt(p, 10) - 0.1, 9), q = usePop(wt(p, 17) - 0.1, 9);
  const cutk = tw(t, wt(p, 5), wt(p, 5) + 0.8, 0, 1);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={120} k={a} fill={PAPER} rot={-2}>2026</Title>
        <Timeline on={0} k={a} />
        <Pill x={540} y={1300} k={c} txt="JORGE QUIROZ · HACIENDA" fs={46} fill="#9fc0e0" />
        <Quote x={540} y={1050} k={q} lines={['«UN MINISTRO MÁS»']} w={760} fs={70} />
      </g>
    }>
      <Room t={t} />
      {b > 0 && q <= 0.05 && (
        <g transform={`translate(540 900) scale(${Math.min(1, b)})`}>
          <rect x={-260} y={-60} width={520} height={120} rx={14} fill={PAPER} stroke={INK} strokeWidth={8} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={INK}>PRESUPUESTO</text>
          <line x1={-300 + 600 * cutk} y1={-90} x2={-300 + 600 * cutk} y2={90} stroke={RED} strokeWidth={10} strokeDasharray="18 12" />
          <g transform={`translate(${-300 + 600 * cutk} -110) rotate(90)`}>
            <circle cx={-20} cy={-26} r={20} fill="none" stroke={INK} strokeWidth={8} />
            <circle cx={-20} cy={26} r={20} fill="none" stroke={INK} strokeWidth={8} />
            <path d="M 0 -14 L 60 12 M 0 14 L 60 -12" stroke="#ccc" strokeWidth={10} />
          </g>
          <Lbl x={0} y={170} fs={48}>RECORTES</Lbl>
        </g>
      )}
    </Stage>
  );
};

/* l11 En junio lo volvió a criticar en público. Y en octubre tuvo que pedir disculpas por llamar «loco» a Milei. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const oct = t > wt(p, 9) - 0.1;
  const a = usePop(wt(p, 1) - 0.15, 9), b = usePop(wt(p, 9) - 0.1, 9), lo = usePop(wt(p, 17) - 0.15, 9), dis = usePop(wt(p, 14) - 0.1, 12), mi = usePop(wt(p, 19) - 0.1, 9);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={120} k={1} fill={PAPER} rot={-2}>2026</Title>
        <Timeline on={oct ? 2 : 1} k={1} />
        {!oct && <Bubble x={540} y={940} k={a} txt="CRÍTICAS EN PÚBLICO" w={360} fs={56} />}
        {oct && <Bubble x={540} y={880} k={Math.max(lo, b * 0.001)} txt="«LOCO»" w={200} fs={80} />}
        {oct && <Stamp x={540} y={1110} k={dis} txt="DISCULPAS" col={BLUE} rot={-6} fs={86} />}
        {oct && <Pill x={540} y={1300} k={mi} txt="JAVIER MILEI · ARGENTINA" fs={44} fill="#a9d0f0" />}
      </g>
    }>
      <Room t={t} />
    </Stage>
  );
};

/* l12 La Moneda ya lo había llamado al orden. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), c1 = usePop(wt(p, 5) - 0.2, 10), c2 = usePop(wt(p, 7) - 0.1, 10);
  return (
    <Stage bg={BG} push={0.05} origin={[540, 900]} text={<Title y={300} max={110} k={a} fill={GOLD} rot={-2}>LLAMADO AL ORDEN</Title>}>
      <Room t={t} />
      <Palace y={1200} s={0.75} />
      <YCard x={430} y={760} k={c1} n={-2} />
      <YCard x={650} y={740} k={c2} n={1} />
    </Stage>
  );
};

/* l13 Esa noche, el vocero Gonzalo Arenas: las diferencias se deben trabajar internamente. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9), q = usePop(wt(p, 9) - 0.1, 9);
  return (
    <Stage bg="#141f33" push={0.03} origin={[540, 900]} text={
      <g>
        <Pill x={540} y={300} k={a} txt="VOCERO · GONZALO ARENAS" fs={48} fill={GOLD} />
        <Quote x={540} y={620} k={q} lines={['LAS DIFERENCIAS', 'SE DEBEN TRABAJAR', 'INTERNAMENTE']} w={820} fs={60} />
      </g>
    }>
      <Room t={t} night />
      <circle cx={880} cy={430} r={70} fill="#f3ead6" opacity={0.9} />
      <circle cx={850} cy={410} r={70} fill="#141f33" />
      <Palace y={1250} s={0.85} night />
      <g transform="translate(540 1270)">
        <rect x={-120} y={-60} width={240} height={160} rx={10} fill="#4a5a70" stroke={INK} strokeWidth={8} />
        <line x1={-30} y1={-60} x2={-60} y2={-150} stroke={INK} strokeWidth={8} />
        <line x1={30} y1={-60} x2={60} y2={-150} stroke={INK} strokeWidth={8} />
        <rect x={-76} y={-182} width={30} height={46} rx={14} fill="#333" stroke={INK} strokeWidth={5} />
        <rect x={46} y={-182} width={30} height={46} rx={14} fill="#333" stroke={INK} strokeWidth={5} />
      </g>
    </Stage>
  );
};

/* l14 La paradoja: según Cadem, 51 % de aprobación. Uno de los ministros mejor evaluados. */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), b = usePop(wt(p, 3) - 0.1, 9), st = usePop(wt(p, 17) - 0.1, 10);
  const v = tw(t, wt(p, 7), wt(p, 12), 0, 1);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={120} k={a} fill={GOLD} rot={-2}>LA PARADOJA</Title>
        {b > 0 && <Bar x={160} y={760} v={51} k={v} col={GREEN} label="APROBACIÓN · CADEM" />}
        {st > 0 && (
          <g transform={`translate(540 1110) scale(${Math.min(1.05, st)})`}>
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d="M 0 -34 L 10 -10 36 -10 15 6 23 32 0 16 -23 32 -15 6 -36 -10 -10 -10 Z" transform={`translate(${(i - 2) * 86} 0)`} fill={GOLD} stroke={INK} strokeWidth={6} />)}
            <Lbl x={0} y={110} fs={52}>DE LOS MEJOR EVALUADOS</Lbl>
          </g>
        )}
      </g>
    }>
      <Room t={t} />
    </Stage>
  );
};

/* l15 La oposición criticó la decisión y apuntó contra Hacienda. */
const S15: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), b1 = usePop(wt(p, 2) - 0.1, 9), b2 = usePop(wt(p, 4) - 0.1, 9), h = usePop(wt(p, 6) - 0.1, 9);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={120} k={a} fill={PAPER} rot={-2}>LA OPOSICIÓN</Title>
        <Bubble x={300} y={560} k={b1} txt="¿POR QUÉ?" w={220} fs={60} />
        <Bubble x={780} y={640} k={b2} txt="¿Y HACIENDA?" w={250} fs={60} tail={1} />
      </g>
    }>
      <Room t={t} />
      <Figure x={230} y={900} s={0.9} k={b1} tie={GOLD} />
      <Figure x={850} y={950} s={0.9} k={b2} tie={GREEN} />
      {h > 0 && (
        <g transform={`translate(540 1180) scale(${Math.min(1, h)})`}>
          <rect x={-230} y={-70} width={460} height={140} rx={20} fill="#9fc0e0" stroke={INK} strokeWidth={9} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={66} fill={INK}>HACIENDA</text>
          <path d="M -330 -170 L -250 -90 M -250 -90 l 0 -50 M -250 -90 l -50 0" stroke={RED} strokeWidth={14} strokeLinecap="round" fill="none" />
          <path d="M 330 -170 L 250 -90 M 250 -90 l 0 -50 M 250 -90 l 50 0" stroke={RED} strokeWidth={14} strokeLinecap="round" fill="none" />
        </g>
      )}
    </Stage>
  );
};

/* l16 Cuarto ministro que sale desde marzo. Subrogante: subsecretaria Natalia Aguilar. */
const S16: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), sub = usePop(wt(p, 17) - 0.1, 9);
  const names = ['VOCERÍA', 'SEGURIDAD', 'DEPORTES', 'VIVIENDA'];
  const ks = names.map((_, i) => popLite(t, 0.1 + i * 0.3));
  const late = t > wt(p, 10) - 0.1;
  return (
    <Stage bg={BG} push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={130} k={Math.max(a, 0.001)} fill={GOLD} rot={-2}>4.º EN SALIR</Title>
        <Lbl x={540} y={430} fs={46} op={tw(t, wt(p, 8) - 0.2, wt(p, 8) + 0.2, 0, 1)}>DESDE MARZO DE 2026</Lbl>
        <Pill x={540} y={1300} k={sub} txt="SUBROGANTE: NATALIA AGUILAR" fs={44} fill={GOLD} />
      </g>
    }>
      <Room t={t} />
      {names.map((n, i) => {
        const x = 175 + i * 243, k = ks[i];
        const hi = i === 3;
        return k <= 0 ? null : (
          <g key={n} transform={`translate(${x} ${late && !hi ? 920 : 900}) scale(${Math.min(1.05, k) * (late && hi ? 1.25 : 1.05)})`} opacity={late && !hi ? 0.45 : 1}>
            <rect x={-80} y={-200} width={160} height={180} rx={30} fill={hi ? '#6e3a33' : '#4b5566'} stroke={INK} strokeWidth={8} />
            <rect x={-95} y={-30} width={190} height={40} rx={12} fill={hi ? '#5a2f2a' : '#3d4655'} stroke={INK} strokeWidth={8} />
            <rect x={-14} y={10} width={28} height={70} fill="#333" stroke={INK} strokeWidth={5} />
            <path d="M -70 80 L 70 80" stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <text y={150} textAnchor="middle" fontFamily={FONT} fontSize={n.length > 8 ? 34 : 38} fill={hi ? GOLD : PAPER} stroke={INK} strokeWidth={8} paintOrder="stroke">{n}</text>
          </g>
        );
      })}
      {late && <Figure x={904} y={690} s={0.5} k={sub} tie={GOLD} />}
    </Stage>
  );
};

/* l17 ¿Fue la decisión correcta, o el gobierno perdió a su ministro más popular? Déjalo en los comentarios... */
const S17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9), y = usePop(wt(p, 2) - 0.1, 9), n = usePop(wt(p, 7) - 0.1, 9);
  const bub = usePop(wt(p, 13) - 0.1, 9), tag = usePop(wt(p, 18) - 0.1, 12);
  return (
    <Stage bg={BG} push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={110} k={a} fill={GOLD} rot={-2}>¿Y TÚ QUÉ OPINAS?</Title>
        <Card x={300} y={720} k={y} w={380} h={330} label="DECISIÓN CORRECTA">
          <circle cx={0} cy={-40} r={80} fill={GREEN} stroke={INK} strokeWidth={8} />
          <path d="M -36 -40 L -8 -10 L 40 -74" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" />
        </Card>
        <Card x={780} y={740} k={n} w={380} h={330} label="UN ERROR">
          <circle cx={0} cy={-40} r={80} fill={RED} stroke={INK} strokeWidth={8} />
          <path d="M -34 -74 L 34 -6 M 34 -74 L -34 -6" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
        </Card>
        <Bubble x={540} y={1060} k={bub} txt="¡COMENTA!" w={250} fs={64} />
        <Tag k={tag} y={1260} />
      </g>
    }>
      <Room t={t} />
    </Stage>
  );
};

export const HC12: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]} duration={HC12_DURATION} />;

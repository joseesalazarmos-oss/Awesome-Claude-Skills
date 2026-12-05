import React from 'react';
import timeline from './hc04_timeline.json';
import { C, FONT, OText, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Person, Pill, rnd } from './HC01';

/* Historias de Chile · 4: «La tragedia de Antuco» (2005) */
const LINES = timeline.lines as Line[];
export const HC04_DURATION = shortDuration(timeline);

const CREAM = '#efe6d2';
const ICE = '#cfe3f2';
const RED = '#C0392B';
const NIGHT = '#16202c';
const SKY = '#5a7086';
const SNOW = '#eef3f7';
const GOLDW = '#f6c46a';

const T: React.FC<{ x?: number; y: number; fs: number; fill?: string; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; family?: string; italic?: boolean }> = ({ x = 0, y, fs, fill = C.ink, children, anchor = 'middle', family = FONT, italic }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={family} fontSize={fs} fill={fill} fontStyle={italic ? 'italic' : undefined} style={{ dominantBaseline: 'middle' }}>{children}</text>
);

/* ---------- piezas ---------- */
const Snow: React.FC<{ t: number; n?: number; wind?: number; op?: number; size?: number }> = ({ t, n = 80, wind = 0, op = 0.8, size = 1 }) => (
  <g opacity={op}>
    {Array.from({ length: n }).map((_, i) => {
      const sp = 120 + rnd(i) * 160 + wind * 300;
      const y = ((t * sp + rnd(i + 2) * 2000) % 2000) - 40;
      const x = ((rnd(i + 5) * 1300 - t * wind * (900 + rnd(i) * 600) + Math.sin(t * 2 + i) * 20) % 1300 + 1300) % 1300 - 110;
      return wind > 0.5
        ? <line key={i} x1={x} y1={y} x2={x + 60 * wind} y2={y + 6} stroke="#fff" strokeWidth={4 * size} strokeLinecap="round" />
        : <circle key={i} cx={x} cy={y} r={(3 + rnd(i + 7) * 5) * size} fill="#fff" />;
    })}
  </g>
);

const Mountain: React.FC<{ dark?: number }> = ({ dark = 0 }) => (
  <g>
    <path d="M 0 1250 L 160 980 L 300 1100 L 540 560 L 780 1080 L 920 900 L 1080 1150 V 1920 H 0 Z" fill="#8a9cae" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 540 560 L 640 790 Q 600 760 570 800 Q 540 760 510 800 Q 470 770 445 780 Z" fill={SNOW} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 0 1250 Q 300 1150 540 1210 Q 800 1270 1080 1150 V 1920 H 0 Z" fill={SNOW} stroke={C.ink} strokeWidth={8} />
    {dark > 0 && <rect width={1080} height={1920} fill="#0a0f18" opacity={dark} />}
  </g>
);

/** conscripto caminando, con mochila */
const Walker: React.FC<{ x: number; y: number; s: number; t: number; ph?: number; v?: number; face?: 'neutral' | 'determined' | 'sad' | 'shock'; lean?: number; look?: number }> = ({ x, y, s, t, ph = 0, v = 0, face = 'determined', lean = 0, look = 1 }) => {
  const w = Math.sin(t * 5 + ph) * 18;
  return (
    <Person x={x} y={y} s={s} o="conscripto" v={v} face={face} look={look} rot={lean}
      pose={{ la: [-10 - w, -4], ra: [10 + w, 4], ll: [w, -w * 0.3], rl: [-w, w * 0.3] }}
      hold={<g><rect x={-118} y={-180} width={60} height={130} rx={14} fill="#3e4a2e" stroke={C.ink} strokeWidth={6} /></g>} />
  );
};

const Flag: React.FC<{ x: number; y: number; t: number; h: number }> = ({ x, y, t, h }) => {
  const wv = (k: number) => Math.sin(t * 3 + k) * 8;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-8} y={-700} width={16} height={700} fill="#9aa3ab" stroke={C.ink} strokeWidth={5} />
      <circle cy={-706} r={16} fill={GOLDW} stroke={C.ink} strokeWidth={5} />
      <g transform={`translate(8 ${-680 + h})`}>
        <path d={`M 0 0 Q 90 ${wv(0)} 180 0 Q 270 ${wv(1)} 330 0 L 330 100 Q 270 ${100 + wv(1)} 180 100 Q 90 ${100 + wv(0)} 0 100 Z`} fill="#fff" stroke={C.ink} strokeWidth={5} />
        <path d={`M 0 100 Q 90 ${100 + wv(0)} 180 100 Q 270 ${100 + wv(1)} 330 100 L 330 200 Q 270 ${200 + wv(1)} 180 200 Q 90 ${200 + wv(0)} 0 200 Z`} fill="#d52b1e" stroke={C.ink} strokeWidth={5} />
        <rect x={0} y={0} width={110} height={100} fill="#0039a6" stroke={C.ink} strokeWidth={5} />
        <path d="M 55 22 L 63 44 L 86 44 L 68 58 L 74 80 L 55 67 L 36 80 L 42 58 L 24 44 L 47 44 Z" fill="#fff" />
      </g>
    </g>
  );
};

const Candle: React.FC<{ x: number; y: number; s?: number; t: number; k: number; i: number }> = ({ x, y, s = 1, t, k, i }) => {
  if (k <= 0) return null;
  const fl = Math.sin(t * 11 + i * 2) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)})`}>
      <circle cy={-120} r={70} fill="#ffcf7a" opacity={0.14} />
      <rect x={-18} y={-80} width={36} height={80} rx={5} fill="#efe6d2" stroke={C.ink} strokeWidth={5} />
      <path d={`M 0 -136 Q ${14 + fl} -100 0 -84 Q ${-14 + fl} -100 0 -136 Z`} fill="#ffc04a" stroke={C.ink} strokeWidth={4} />
    </g>
  );
};

/* ================= ESCENAS ================= */

/* l01 Salieron a marchar por la cordillera con ropa ligera y sin equipo de montaña. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 7) - 0.1, 9), b = usePop(wt(p, 10) - 0.1, 9);
  return (
    <Stage bg={SKY} push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={130} k={a} fill={CREAM} rot={-2}>ROPA LIGERA</Title>
        <Title y={410} max={100} k={b} fill={ICE} rot={2}>SIN EQUIPO DE MONTAÑA</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill={SKY} />
      <Mountain />
      {Array.from({ length: 7 }).map((_, i) => {
        const x = ((i * 170 + t * 60) % 1300) - 120;
        return <Walker key={i} x={x} y={1290 - (x - 540) * 0.05} s={0.5} t={t} ph={i * 0.8} v={i % 3} />;
      })}
      <Snow t={t} n={40} op={0.5} />
    </Stage>
  );
};

/* l02 En pocas horas, el clima desató una de las peores tragedias militares de Chile en tiempos de paz. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 9) - 0.1, 9), b = usePop(wt(p, 14) - 0.1, 10);
  const storm = tw(t, 0.3, 3.2, 0, 1);
  return (
    <Stage bg={SKY} push={0.07} origin={[540, 900]} text={
      <g>
        <Title y={280} max={110} k={a} fill={CREAM} rot={-2}>UNA TRAGEDIA MILITAR</Title>
        <Title y={410} max={110} k={b} fill={ICE} rot={2}>EN TIEMPOS DE PAZ</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill={SKY} />
      <Mountain dark={storm * 0.45} />
      {/* nubes de tormenta que avanzan */}
      {Array.from({ length: 7 }).map((_, i) => (
        <ellipse key={i} cx={1300 - storm * 1100 + i * 170} cy={560 + (i % 3) * 70} rx={240} ry={110} fill="#3d4756" stroke={C.ink} strokeWidth={6} opacity={0.95} />
      ))}
      <Snow t={t} n={70} wind={storm * 0.8} op={0.4 + storm * 0.4} />
    </Stage>
  );
};

/* l03 18 de mayo de 2005. Volcán Antuco, Región del Biobío. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), v = usePop(wt(p, 7) - 0.1, 10), r = usePop(wt(p, 9) - 0.1, 10);
  return (
    <Stage bg="#d9d0bc" push={0.07} origin={[620, 1000]} text={<Title y={280} max={120} k={a} fill={CREAM} rot={-2}>18 DE MAYO DE 2005</Title>}>
      <rect width={1080} height={1920} fill="#d9d0bc" />
      {Array.from({ length: 13 }).map((_, i) => <path key={i} d={`M -40 ${500 + i * 80} Q 300 ${450 + i * 85} 560 ${520 + i * 76} T 1120 ${480 + i * 84}`} stroke="#b8ab8c" strokeWidth={4} fill="none" opacity={0.7} />)}
      {/* Chile esquemático */}
      <path d="M 300 480 Q 320 700 300 900 Q 290 1100 320 1300 Q 300 1360 330 1420 L 380 1420 Q 360 1300 370 1100 Q 380 900 360 700 Q 360 560 340 480 Z" fill="#b59a6a" stroke={C.ink} strokeWidth={6} />
      <T x={250} y={1000} fs={34} fill="#5a4a30" italic family="Georgia, serif">Chile</T>
      {r > 0 && (
        <g transform={`translate(600 1080) scale(${r})`}>
          <path d="M -200 -60 L 200 -60 L 220 80 L -180 90 Z" fill="none" stroke={RED} strokeWidth={6} strokeDasharray="16 10" />
          <T x={0} y={130} fs={46} fill={C.ink}>REGIÓN DEL BIOBÍO</T>
        </g>
      )}
      {v > 0 && (
        <g transform={`translate(660 1040) scale(${v})`}>
          <circle r={70 + Math.sin(t * 5) * 10} fill={RED} opacity={0.18} />
          <path d="M -70 30 L -14 -60 Q 0 -72 14 -60 L 70 30 Z" fill="#7a8a9a" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -14 -60 Q 0 -72 14 -60 L 26 -40 Q 0 -34 -26 -40 Z" fill={SNOW} stroke={C.ink} strokeWidth={4} />
          <T y={-110} fs={56}>VOLCÁN ANTUCO</T>
        </g>
      )}
    </Stage>
  );
};

/* l04 Cerca de 500 conscriptos, la mayoría de apenas 18 años... */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 8) - 0.1, 10);
  return (
    <Stage bg={SKY} push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={120} k={a} fill={CREAM} rot={-2}>~500 CONSCRIPTOS</Title>
        <Pill x={540} y={420} k={b} txt="LA MAYORÍA DE 18 AÑOS" fs={56} fill={ICE} />
      </g>
    }>
      <rect width={1080} height={1920} fill={SKY} />
      <rect y={1250} width={1080} height={670} fill={SNOW} />
      {/* filas al fondo */}
      {Array.from({ length: 3 }).map((_, r) => Array.from({ length: 9 }).map((__, c) => (
        <g key={`${r}${c}`} transform={`translate(${70 + c * 118 + (r % 2) * 50} ${760 + r * 80})`} opacity={0.55}>
          <circle cy={-50} r={22} fill="#4f5a3a" /><rect x={-24} y={-30} width={48} height={60} rx={10} fill="#5a6644" />
        </g>
      )))}
      {[[250, 0, -1], [540, 1, 0], [830, 2, 1]].map(([x, v, lk], i) => (
        <Person key={i} x={x} y={1330} s={0.95} o="conscripto" v={v} face={i === 1 ? 'neutral' : 'determined'} look={lk} pose={{ la: [-10, -4], ra: [10, 4] }} rot={Math.sin(t * 2 + i) * 1.5} />
      ))}
      <Snow t={t} n={40} op={0.5} />
    </Stage>
  );
};

/* l05 recibieron la orden de marchar unos 28 km por los faldeos del volcán, pese al pronóstico de mal tiempo. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const route = tw(t, wt(p, 4), wt(p, 12), 0, 1);
  const st = usePop(wt(p, 15) - 0.05, 14);
  const km = Math.round(route * 28);
  return (
    <Stage bg="#d9d0bc" push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={150} k={a} fill={CREAM} rot={-2}>{`${km || 28} KM`}</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#d9d0bc" />
      {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={560} cy={930} rx={90 + i * 60} ry={60 + i * 40} fill="none" stroke="#b8ab8c" strokeWidth={4} />)}
      <path d="M 500 930 L 545 860 Q 560 848 575 860 L 620 930 Z" fill="#7a8a9a" stroke={C.ink} strokeWidth={6} />
      <T x={560} y={980} fs={36} fill="#4a4030">Antuco</T>
      <path id="rt" d="M 170 1280 Q 160 980 330 780 Q 520 600 800 700 Q 960 780 930 1040" stroke="#7a6a50" strokeWidth={8} fill="none" strokeDasharray="4 18" strokeLinecap="round" />
      <path d="M 170 1280 Q 160 980 330 780 Q 520 600 800 700 Q 960 780 930 1040" stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${route} 1`} />
      <g transform="translate(170 1280)"><circle r={18} fill={C.ink} /><T x={0} y={50} fs={38}>Los Barros</T></g>
      <g transform="translate(930 1040)"><circle r={18} fill={C.ink} /><T x={0} y={50} fs={38}>La Cortina</T></g>
      {/* pronóstico */}
      {st > 0 && (
        <g transform={`translate(560 1180) rotate(-6) scale(${1 + Math.max(0, 1 - st) * 1.4})`} opacity={Math.min(1, st * 1.4)}>
          <rect x={-300} y={-70} width={600} height={140} rx={18} fill="#fff" stroke={RED} strokeWidth={12} opacity={0.92} />
          <path d="M -250 10 a 30 30 0 0 1 40 -40 a 40 40 0 0 1 70 10 a 26 26 0 0 1 0 52 h -100 a 26 26 0 0 1 -10 -22 Z" fill="#7a8898" stroke={C.ink} strokeWidth={5} />
          <T x={50} y={4} fs={58} fill={RED}>MAL TIEMPO</T>
        </g>
      )}
    </Stage>
  );
};

/* l06 A mitad de camino... cayó de golpe el viento blanco. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const hit = wt(p, 4) - 0.05;
  const a = usePop(wt(p, 8) - 0.1, 10);
  const wall = tw(t, hit - 0.2, hit + 0.9, -1300, 0, (x) => x * x);
  const wf = tw(t, hit, hit + 1.2, 0, 1);
  return (
    <Stage bg={SKY} push={0.05} origin={[540, 1100]} text={<Title y={300} max={160} k={a} fill="#fff" rot={-2}>VIENTO BLANCO</Title>}>
      <rect width={1080} height={1920} fill={SKY} />
      <Mountain />
      {Array.from({ length: 5 }).map((_, i) => {
        const x = 140 + i * 200 + (t < hit ? t * 30 : hit * 30);
        return <Walker key={i} x={x} y={1290 - (x - 540) * 0.05} s={0.55} t={t < hit ? t : hit} ph={i} v={i % 3} face={t > hit + 0.3 ? 'shock' : 'determined'} lean={t > hit ? -8 : 0} />;
      })}
      {/* muro blanco que entra desde la derecha */}
      <g transform={`translate(${-wall} 0)`}>
        <rect x={1080} y={0} width={1400} height={1920} fill="#f4f8fb" opacity={0.92} />
        {Array.from({ length: 12 }).map((_, i) => <ellipse key={i} cx={1080 + rnd(i) * 80} cy={i * 170} rx={140} ry={110} fill="#f4f8fb" opacity={0.92} />)}
      </g>
      <Snow t={t} n={120} wind={1 + wf} op={0.4 + 0.5 * wf} size={1.3} />
    </Stage>
  );
};

/* l07 Ráfagas de más de 100 km/h. Temperaturas bajo cero. Visibilidad... casi nula. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 10), b = usePop(wt(p, 9) - 0.1, 10), c = usePop(wt(p, 11) - 0.1, 9);
  const vis = tw(t, wt(p, 11), wt(p, 13) + 0.4, 0, 0.85);
  return (
    <Stage bg="#c9d6e0" push={0.05} origin={[540, 1000]} text={
      <g>
        {t < wt(p, 11) - 0.1 ? (
          <g>
            <OText x={540} y={700} size={140} fill={RED} scale={a}>+100 KM/H</OText>
            <OText x={540} y={950} size={140} fill="#4aa3df" scale={b}>BAJO 0 °C</OText>
          </g>
        ) : <Title y={300} max={130} k={c} fill="#4aa3df" rot={-2}>VISIBILIDAD CASI NULA</Title>}
      </g>
    }>
      <rect width={1080} height={1920} fill="#c9d6e0" />
      <Mountain />
      <Snow t={t} n={160} wind={2} op={0.85} size={1.4} />
      <rect width={1080} height={1920} fill="#f4f8fb" opacity={0.35 + vis * 0.55} />
      {/* termómetro */}
      {b > 0 && t < wt(p, 11) - 0.1 && (
        <g transform={`translate(900 1250) scale(${Math.min(1, b)})`}>
          <rect x={-22} y={-240} width={44} height={260} rx={22} fill="#fff" stroke={C.ink} strokeWidth={7} />
          <circle cy={40} r={44} fill="#4aa3df" stroke={C.ink} strokeWidth={7} />
          <rect x={-10} y={-40} width={20} height={70} fill="#4aa3df" />
        </g>
      )}
    </Stage>
  );
};

/* l08 Desorientados y sin ropa térmica, los jóvenes quedaron atrapados en la nieve. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.05, 9), b = usePop(wt(p, 8) - 0.1, 9);
  return (
    <Stage bg="#d6e1ea" push={0.06} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={120} k={a} fill="#4aa3df" rot={-2}>DESORIENTADOS</Title>
        <Title y={410} max={120} k={b} fill={RED} rot={2}>ATRAPADOS</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#d6e1ea" />
      <rect y={1240} width={1080} height={680} fill={SNOW} />
      {[[220, -1, 0], [540, 1, 1], [850, -0.6, 2]].map(([x, lk, v], i) => (
        <g key={i} opacity={i === 1 ? 1 : 0.6}>
          <Person x={x} y={1330 + (i === 1 ? 0 : -60)} s={i === 1 ? 0.95 : 0.6} o="conscripto" v={v} face="shock" look={Math.sin(t * 1.6 + i * 2) * 1.2 || lk} rot={-6} pose={{ la: [-30, -60], ra: [30, 60], ll: [-6, 0], rl: [6, 0] }} />
        </g>
      ))}
      <rect y={1300} width={1080} height={620} fill={SNOW} opacity={0.75} />
      <Snow t={t} n={160} wind={1.8} op={0.85} size={1.3} />
      <rect width={1080} height={1920} fill="#f4f8fb" opacity={0.35} />
    </Stage>
  );
};

/* l09 Muchos murieron de hipotermia... tratando de proteger a sus compañeros más débiles. */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  return (
    <Stage bg="#2a3a4c" push={0.07} origin={[540, 1150]} text={<Title y={300} max={100} k={a} fill={CREAM} rot={-2}>PROTEGIENDO A SUS COMPAÑEROS</Title>}>
      <rect width={1080} height={1920} fill="#2a3a4c" />
      <rect y={1300} width={1080} height={620} fill="#c7d4de" />
      <circle cx={540} cy={1050} r={420} fill="#9fc0d8" opacity={0.15} />
      {/* uno cubre al otro con su chaqueta */}
      <Person x={460} y={1360} s={1.0} o="conscripto" v={1} face="sad" look={0.6} rot={4} pose={{ la: [-30, 20], ra: [60, 110], ll: [-40, 60], rl: [-20, 70] }} />
      <Person x={660} y={1380} s={0.92} o="conscripto" v={2} face="sad" look={-0.6} rot={-8} pose={{ la: [-60, -100], ra: [20, -20], ll: [30, 70], rl: [50, 80] }}
        front={<path d="M -150 -210 Q -60 -260 60 -230 L 90 -90 Q -40 -70 -170 -110 Z" fill="#5a6644" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={0.95} />} />
      <Snow t={t} n={70} wind={0.6} op={0.7} />
    </Stage>
  );
};

/* l10 Cuarenta y cuatro conscriptos y un sargento perdieron la vida. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.1, 9), b = usePop(wt(p, 4) - 0.1, 9);
  const t0 = wt(p, 0);
  return (
    <Stage bg="#0c1018" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={130} k={a} fill={CREAM} rot={0}>44 CONSCRIPTOS</Title>
        <Title y={410} max={110} k={b} fill={CREAM} rot={0}>Y UN SARGENTO</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#0c1018" />
      {Array.from({ length: 45 }).map((_, i) => {
        const r = Math.floor(i / 9), c = i % 9;
        const k = popLite(t, t0 + 0.04 * i);
        return <Candle key={i} x={95 + c * 111} y={700 + r * 140} s={i === 44 ? 0.75 : 0.62} t={t} k={k} i={i} />;
      })}
    </Stage>
  );
};

/* l11 Chile entero quedó de luto. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.15, 9);
  const h = tw(t, 0.1, 1.3, 0, 260);
  return (
    <Stage bg="#3a4656" push={0.05} origin={[540, 1000]} text={<Title y={300} max={115} k={a} fill={CREAM} rot={0}>DUELO NACIONAL</Title>}>
      <rect width={1080} height={1920} fill="#3a4656" />
      <rect y={1300} width={1080} height={620} fill="#c7d4de" />
      <Flag x={380} y={1310} t={t} h={h} />
      <Snow t={t} n={50} op={0.6} />
    </Stage>
  );
};

/* l12 La tragedia cambió para siempre los protocolos del servicio militar y la seguridad en la alta montaña. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const items = ['ROPA TÉRMICA', 'PRONÓSTICO DEL TIEMPO', 'EQUIPO DE MONTAÑA', 'RADIOS Y RESCATE'];
  return (
    <Stage bg={SKY} push={0.05} origin={[540, 1000]} text={<Title y={290} max={130} k={a} fill={CREAM} rot={-2}>NUEVOS PROTOCOLOS</Title>}>
      <rect width={1080} height={1920} fill={SKY} />
      <g transform="translate(540 960) rotate(-2)">
        <rect x={-380} y={-400} width={760} height={760} rx={20} fill={CREAM} stroke={C.ink} strokeWidth={10} />
        <rect x={-110} y={-430} width={220} height={60} rx={14} fill="#9aa3ab" stroke={C.ink} strokeWidth={7} />
        {items.map((it, i) => {
          const k = popLite(t, wt(p, 8) + i * 0.4);
          return (
            <g key={i} transform={`translate(-320 ${-250 + i * 160})`}>
              <rect x={0} y={-40} width={80} height={80} rx={12} fill="#fff" stroke={C.ink} strokeWidth={7} />
              {k > 0 && <path d="M 14 0 L 34 24 L 72 -30" stroke="#2e8b57" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`scale(${Math.min(1, k)})`} />}
              <T x={110} y={4} fs={50} anchor="start">{it}</T>
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

/* l13 Hoy, cada 18 de mayo, el Día del Soldado Conscripto los recuerda. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 6) - 0.1, 10);
  return (
    <Stage bg="#2a3448" push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={130} k={a} fill={CREAM} rot={-2}>CADA 18 DE MAYO</Title>
        <Pill x={540} y={420} k={b} txt="DÍA DEL SOLDADO CONSCRIPTO" fs={50} fill={ICE} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a3448" />
      <rect width={1080} height={1920} fill="#f2b880" opacity={0.18} />
      <Mountain />
      {/* memorial: cruz blanca y flores en la nieve */}
      <g transform="translate(540 1310)">
        <rect x={-18} y={-330} width={36} height={330} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <rect x={-110} y={-260} width={220} height={36} fill="#fff" stroke={C.ink} strokeWidth={7} />
        {[-80, -40, 40, 80].map((fx, i) => (
          <g key={i} transform={`translate(${fx} -10)`}>
            <line x1={0} y1={0} x2={0} y2={-60} stroke="#2e6b3a" strokeWidth={6} />
            <circle cy={-66} r={18} fill={['#C0392B', '#f6c46a', '#fff', '#C0392B'][i]} stroke={C.ink} strokeWidth={5} />
          </g>
        ))}
      </g>
      <Snow t={t} n={40} op={0.5} />
    </Stage>
  );
};

/* l14 CTA */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1, 9);
  const cm = p.L.words.length - 1;
  const bub = usePop(wt(p, cm) - 0.05, 9);
  const tag = usePop(p.L.end - p.s0 + 0.45, 12);
  return (
    <Stage bg={SKY} push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={130} k={a} fill={CREAM}>¿SE PUDO EVITAR?</Title>
        {tag > 0 && (
          <g transform={`translate(540 1700) scale(${tag})`}>
            <rect x={-360} y={-66} width={720} height={132} rx={66} fill={CREAM} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={C.ink} style={{ dominantBaseline: 'middle' }}>HISTORIAS DE CHILE</text>
          </g>
        )}
      </g>
    }>
      <rect width={1080} height={1920} fill={SKY} />
      <Mountain />
      <Person x={540} y={1330} s={0.95} o="conscripto" face="neutral" look={0} pose={{ la: [-10, -4], ra: [10, 4] }} />
      <Bubble x={800} y={760} k={t > wt(p, cm) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
      <Snow t={t} n={40} op={0.5} />
    </Stage>
  );
};

export const HC04: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14]} duration={HC04_DURATION} />;

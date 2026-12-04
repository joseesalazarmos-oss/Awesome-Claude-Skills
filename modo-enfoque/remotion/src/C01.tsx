import React from 'react';
import timeline from './c01_timeline.json';
import { C, FONT, Nico, OText, Pose, tw, usePop, useT } from './lib';
import { STAND_POWER, Stage, lerp } from './Ep1';
import { Floor } from './Ep6';
import { Check2, Cta, Spot, Escucha, Line, SP, Shell, Title, XMark, popLite, shortDuration, wt } from './cortos';

/* Corto 1 · «Lo lavo después» (regla de los dos minutos) */
const LINES = timeline.lines as Line[];
export const C01_DURATION = shortDuration(timeline);
const ACC = '#4FC3F7';
const KIT = '#1b2335';
const DARK = '#11151f';
const TOP = 1150; // altura de la encimera
const SX = 720; // centro del lavaplatos

/* ---------- piezas ---------- */
/** acerca la cocina (el suelo queda en y=1300) */
const Zoom: React.FC<{ children: React.ReactNode; z?: number }> = ({ children, z = 1.25 }) => (
  <g transform={`translate(500 1300) scale(${z}) translate(-500 -1300)`}>{children}</g>
);
const Kitchen: React.FC<{ bg: string; sink?: boolean }> = ({ bg, sink = true }) => (
  <g>
    <rect width={1080} height={1920} fill={bg} />
    {/* azulejos */}
    {Array.from({ length: 9 }).map((_, i) => <line key={`h${i}`} x1={520} x2={1080} y1={620 + i * 60} y2={620 + i * 60} stroke="#000" strokeWidth={3} opacity={0.18} />)}
    {Array.from({ length: 10 }).map((_, i) => <line key={`v${i}`} x1={520 + i * 62} x2={520 + i * 62} y1={620} y2={TOP} stroke="#000" strokeWidth={3} opacity={0.18} />)}
    <rect y={1300} width={1080} height={620} fill="#000" opacity={0.3} />
    <line x1={0} y1={1300} x2={1080} y2={1300} stroke={C.ink} strokeWidth={8} />
    {sink && (
      <g>
        {/* grifo */}
        <path d={`M ${SX + 190} ${TOP} V ${TOP - 150} Q ${SX + 190} ${TOP - 200} ${SX + 140} ${TOP - 200} H ${SX + 90} V ${TOP - 170}`} stroke={C.ink} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${SX + 190} ${TOP} V ${TOP - 150} Q ${SX + 190} ${TOP - 200} ${SX + 140} ${TOP - 200} H ${SX + 90} V ${TOP - 170}`} stroke="#b9c2d6" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    )}
  </g>
);
/** encimera (va delante de los platos) */
const Counter: React.FC = () => (
  <g>
    <rect x={500} y={TOP} width={620} height={150} fill="#4a556e" stroke={C.ink} strokeWidth={9} />
    <rect x={480} y={TOP - 14} width={640} height={30} rx={8} fill="#d8dce6" stroke={C.ink} strokeWidth={8} />
    <path d={`M ${SX - 170} ${TOP + 2} H ${SX + 170}`} stroke="#8b93a8" strokeWidth={10} strokeLinecap="round" />
    <rect x={560} y={TOP + 50} width={120} height={70} rx={8} fill="none" stroke={C.ink} strokeWidth={6} opacity={0.6} />
    <rect x={760} y={TOP + 50} width={120} height={70} rx={8} fill="none" stroke={C.ink} strokeWidth={6} opacity={0.6} />
  </g>
);

const RIMS = [ACC, '#F0A35E', '#9FD86B', '#E57AA8'];
const Plate: React.FC<{ x: number; y: number; rot?: number; s?: number; dirty?: boolean; i?: number; shine?: number }> = ({ x, y, rot = 0, s = 1, dirty = true, i = 0, shine = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={120} ry={24} fill={C.paper} stroke={C.ink} strokeWidth={7} />
    <ellipse cy={-3} rx={84} ry={12} fill="none" stroke={RIMS[i % RIMS.length]} strokeWidth={6} />
    {dirty && (
      <g fill="#8a5a2b" stroke={C.ink} strokeWidth={3}>
        <ellipse cx={-30 + (i % 3) * 20} cy={-4} rx={22} ry={6} />
        <circle cx={40 - (i % 2) * 50} cy={0} r={6} />
      </g>
    )}
    {shine > 0 && (
      <g opacity={shine}>
        <path d="M -60 -6 L -30 -10" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </g>
    )}
  </g>
);

const Fly: React.FC<{ cx: number; cy: number; r: number; t: number; seed: number }> = ({ cx, cy, r, t, seed }) => {
  const a = t * (3 + (seed % 3)) + seed * 2.1;
  const x = cx + Math.cos(a) * r, y = cy + Math.sin(a * 1.3) * r * 0.6;
  const fl = Math.sin(t * 60 + seed) > 0 ? 1 : 0.6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={-7} cy={-9} rx={9} ry={6 * fl} fill="#dfe8ff" stroke={C.ink} strokeWidth={3} opacity={0.9} />
      <ellipse cx={7} cy={-9} rx={9} ry={6 * fl} fill="#dfe8ff" stroke={C.ink} strokeWidth={3} opacity={0.9} />
      <circle r={8} fill={C.ink} />
    </g>
  );
};

const Stink: React.FC<{ x: number; y: number; t: number; n?: number; op?: number }> = ({ x, y, t, n = 3, op = 0.8 }) => (
  <g opacity={op}>
    {Array.from({ length: n }).map((_, i) => {
      const dy = ((t * 60 + i * 50) % 150);
      const xx = x + (i - (n - 1) / 2) * 60;
      return (
        <path key={i} d={`M ${xx} ${y - dy} q 18 -25 0 -50 q -18 -25 0 -50`} stroke="#8fd16a" strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - dy / 150} />
      );
    })}
  </g>
);

/** torre de platos sucios en el lavaplatos */
const Tower: React.FC<{ n: number; t: number; x?: number; base?: number; wob?: number; ghost?: boolean }> = ({ n, t, x = SX, base = TOP - 6, wob = 0, ghost }) => {
  const k = Math.floor(n), frac = n - k;
  return (
    <g transform={`rotate(${Math.sin(t * 3.2) * wob} ${x} ${base})`} opacity={ghost ? 0.35 : 1}>
      {Array.from({ length: k + (frac > 0 ? 1 : 0) }).map((_, i) => {
        const drop = i === k ? (1 - frac) * 160 : 0;
        return <Plate key={i} i={i} x={x + Math.sin(i * 2.3) * 16} y={base - i * 26 - drop} rot={Math.sin(i * 1.7) * 4} dirty={!ghost} />;
      })}
    </g>
  );
};

export const Stopwatch: React.FC<{ x: number; y: number; k: number; prog: number; label: string; col?: string; s?: number }> = ({ x, y, k, prog, label, col = C.turq, s = 1 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <rect x={-22} y={-150} width={44} height={36} rx={8} fill="#2a2f40" stroke={C.ink} strokeWidth={7} />
      <circle r={120} fill="#fff" stroke={C.ink} strokeWidth={10} />
      <path d={`M 0 0 L 0 -100 A 100 100 0 ${prog > 0.5 ? 1 : 0} 1 ${Math.sin(prog * Math.PI * 2) * 100} ${-Math.cos(prog * Math.PI * 2) * 100} Z`} fill={col} opacity={0.85} />
      <line x1={0} y1={0} x2={Math.sin(prog * Math.PI * 2) * 92} y2={-Math.cos(prog * Math.PI * 2) * 92} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <circle r={12} fill={C.ink} />
      <OText x={0} y={175} size={64} fill={col}>{label}</OText>
    </g>
  );

/* ================== ESCENAS ================== */

/* l01 Un plato sucio. «Lo lavo después». */
const K1: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3);
  const a = usePop(wt(p, 0) - 0.08, 9), b = usePop(w3 - 0.05, 9);
  const nx = 300, ny = 1250, s = 0.68;
  const hold: Pose = { la: [-14, -6], ra: [78, 88] };
  const shrug: Pose = { la: [-62, 40], ra: [62, -40] };
  // la mano derecha sostiene el plato (calculado de la pose)
  const hand: [number, number] = [nx + 270 * s, ny - 160 * s];
  const T0 = 1.15, T1 = 1.6;
  const u = tw(t, T0, T1, 0, 1, (x) => x);
  const px = lerp(hand[0], SX, u), py = lerp(hand[1], TOP - 6, u) - Math.sin(u * Math.PI) * 220;
  const inSink = t >= T1;
  const pose = t < T0 ? hold : t < w3 - 0.1 ? { la: [-14, -6], ra: [lerp(78, 120, tw(t, T0 - 0.1, T0 + 0.15, 0, 1)), 140] } as Pose : shrug;
  return (
    <Stage bg={KIT} push={0.05} origin={[620, 1050]} text={
      t < w3 - 0.05 ? <Title k={a} fill="#fff">UN PLATO SUCIO</Title> : <Title k={b} fill={ACC}>«LO LAVO DESPUÉS»</Title>
    }>
      <Zoom>
      <Kitchen bg={KIT} />
      {inSink && <Plate x={SX} y={TOP - 24} i={0} />}
      <Counter />
      {!inSink && <Plate x={px} y={py} rot={u * 360} i={0} s={0.9} />}
      <Stink x={inSink ? SX : px} y={(inSink ? TOP - 40 : py - 30)} t={t} n={2} />
      {[0, 1].map((i) => <Fly key={i} cx={inSink ? SX : px} cy={(inSink ? TOP - 90 : py - 70)} r={70} t={t} seed={i * 3 + 1} />)}
      <Nico uid="k1" x={nx} y={ny} s={s} pose={pose}
        e={t < w3 - 0.1 ? { eyes: 'open', mouth: 'wobble', brows: 'sad', look: [1, 0.2], sweat: t < T0 } : { eyes: 'tired', mouth: 'smirk', brows: 'up', look: [-0.3, 0] }} />
      </Zoom>
    </Stage>
  );
};

/* l02 Tres días después... es una montaña. */
const K2: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w5 = wt(p, 5);
  const a = usePop(-0.1, 9), b = usePop(w5 - 0.05, 9);
  const n = 1 + tw(t, 0.15, w5, 0, 15, (x) => x * (2 - x));
  const day = t < 0.6 ? 1 : t < 1.2 ? 2 : 3;
  const shock = t > w5 - 0.1;
  const fall = tw(t, w5 + 0.15, w5 + 0.55, 0, 1, (x) => x * x);
  const topY = TOP - 6 - 15 * 26;
  return (
    <Stage bg={KIT} push={0.06} origin={[700, 900]} text={
      t < w5 - 0.05 ? <Title k={a} fill="#fff">3 DÍAS DESPUÉS...</Title> : <Title k={b} fill={C.red} max={140}>¡UNA MONTAÑA!</Title>
    }>
      <Zoom>
      <Kitchen bg={KIT} />
      {/* calendario */}
      <g transform="translate(170 760) rotate(-4)">
        <rect x={-110} y={-110} width={220} height={230} rx={16} fill={C.paper} stroke={C.ink} strokeWidth={9} />
        <rect x={-110} y={-110} width={220} height={60} rx={14} fill={C.red} stroke={C.ink} strokeWidth={9} />
        <text x={0} y={-78} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#fff" style={{ dominantBaseline: 'middle' }}>DÍA</text>
        <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontSize={130} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{day}</text>
      </g>
      <Tower n={Math.min(n, fall > 0 ? 15 : 16)} t={t} wob={shock ? 2.5 : 0.8} />
      {fall > 0 && fall < 1 && <Plate x={SX + fall * 260} y={lerp(topY - 26, 1290, fall)} rot={fall * 220} i={15} />}
      {fall >= 1 && t < w5 + 1.4 && (
        <g>{Array.from({ length: 7 }).map((_, i) => {
          const u = tw(t, w5 + 0.55, w5 + 1.2, 0, 1);
          return <path key={i} d={`M ${SX + 260 + Math.cos(i) * 40 * (1 + u * 3)} ${1290 - Math.abs(Math.sin(i * 1.7)) * 120 * u + 140 * u * u} l 18 -10 l 8 20 z`} fill={C.paper} stroke={C.ink} strokeWidth={4} opacity={1 - u} />;
        })}</g>
      )}
      <Counter />
      <Stink x={SX} y={TOP - 30 - Math.min(n, 15) * 26} t={t} n={3} />
      {Array.from({ length: 2 + Math.floor(Math.min(n, 15) / 4) }).map((_, i) => (
        <Fly key={i} cx={SX + (i % 2 ? 60 : -60)} cy={TOP - 80 - (i * 70) % Math.max(80, Math.min(n, 15) * 26)} r={80} t={t} seed={i * 5 + 2} />
      ))}
      <Nico uid="k2" x={220} y={1250} s={0.62} pose={shock ? { la: [-150, -170], ra: [150, 170] } : { la: [-14, -6], ra: [14, 6] }}
        e={shock ? { eyes: 'wide', mouth: 'open', brows: 'up', look: [1, -0.6], sweat: true } : { eyes: 'open', mouth: 'flat', look: [1, -0.4] }} />
      {t > w3 && t < w5 && <OText x={SX} y={560} size={60} scale={popLite(t, w3)} fill={C.yellow}>+1 +1 +1</OText>}
      </Zoom>
    </Stage>
  );
};

/* l03 Y ahora te da tanta flojera, que ni la miras. */
const K3: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w6 = wt(p, 6);
  const a = usePop(w4 - 0.05, 9), b = usePop(w6 - 0.05, 9);
  const away = t > w6 - 0.1;
  const walk = away ? Math.sin(t * 9) : 0;
  const nx = away ? 330 - (t - w6) * 60 : 330;
  return (
    <Stage bg={DARK} push={0.04} origin={[540, 1000]} text={
      t < w6 - 0.05 ? <Title k={a} fill="#9aa6c4">TANTA FLOJERA</Title> : <Title k={b} fill={C.red}>QUE NI LA MIRAS</Title>
    }>
      <Zoom>
      <Kitchen bg={DARK} />
      <Tower n={15} t={t} wob={1.2} />
      <Counter />
      <Stink x={SX} y={TOP - 420} t={t} n={3} />
      {Array.from({ length: 5 }).map((_, i) => <Fly key={i} cx={SX + (i % 2 ? 70 : -70)} cy={TOP - 120 - i * 60} r={80} t={t} seed={i * 7 + 3} />)}
      <Nico uid="k3" x={nx} y={1250} s={0.68}
        pose={away ? { la: [-12 - walk * 15, -4], ra: [150, -150], ll: [-4 + walk * 22, 0], rl: [4 - walk * 22, 0], headTilt: -8 } : { la: [-10, 10], ra: [10, -10], headTilt: 6, headY: 14 }}
        e={away ? { eyes: 'closed', mouth: 'frown', brows: 'sad', side: -1 } : { eyes: 'tired', mouth: 'wobble', brows: 'sad', look: [1, -0.5] }} />
      {!away && t > w4 && <OText x={200} y={720} size={90} scale={popLite(t, w4)} fill="#9aa6c4" rot={-8}>UFF...</OText>}
      </Zoom>
    </Stage>
  );
};

/* l05 Lo que tardaba dos minutos, si lo dejas, se convierte en una montaña. */
const K5: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w5 = wt(p, 5), w8 = wt(p, 8);
  const a = usePop(w3 - 0.05, 9), b = usePop(w8 - 0.05, 9);
  const sw = usePop(w3 - 0.05, 10);
  const arrow = tw(t, w5, w8, 0, 1);
  const grow = tw(t, w8, w8 + 1.0, 1, 15, (x) => x * (2 - x));
  return (
    <Stage bg="#15222f" push={0.03} origin={[540, 1000]} text={
      t < w8 - 0.05 ? <Title k={a} fill={C.turq}>2 MINUTOS</Title> : <Title k={b} fill={C.red}>SE VUELVE MONTAÑA</Title>
    }>
      <Floor bg="#15222f" y={1250} />
      {/* izquierda: un plato + cronómetro */}
      <Stopwatch x={250} y={760} k={sw} prog={tw(t, w3, w3 + 1, 0, 0.33)} label="2 MIN" s={0.85} />
      <Plate x={250} y={1180} i={0} />
      {/* flecha */}
      {arrow > 0 && (
        <g>
          <path d={`M 400 1000 L ${400 + 200 * arrow} 1000`} stroke={C.ink} strokeWidth={34} strokeLinecap="round" />
          <path d={`M 400 1000 L ${400 + 200 * arrow} 1000`} stroke="#fff" strokeWidth={18} strokeLinecap="round" />
          {arrow > 0.95 && <path d="M 580 960 L 630 1000 L 580 1040" stroke="#fff" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          <OText x={500} y={920} size={46} fill="#9aa6c4" opacity={arrow}>DÍAS...</OText>
        </g>
      )}
      {/* derecha: torre */}
      {t > w8 - 0.1 ? <Tower n={grow} t={t} x={820} base={1180} wob={1.5} /> : <Tower n={1} t={t} x={820} base={1180} ghost />}
      {t > w8 + 0.6 && <Stink x={820} y={1180 - grow * 26 - 20} t={t} n={2} />}
    </Stage>
  );
};

/* l06 Si toma menos de dos minutos... hazlo ahora. */
const K6: React.FC<SP> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w6 = wt(p, 6), w7 = wt(p, 7);
  const a = usePop(w2 - 0.05, 9), b = usePop(w6 - 0.05, 9);
  const done = t > w7;
  const scrub = done ? 0 : Math.sin(t * 16) * 9;
  const nx = 420, ny = 1250, s = 0.7;
  const pose: Pose = done ? { la: [-30, -20], ra: [140, 168] } : { la: [62, 96 + scrub], ra: [72, 100 - scrub] };
  const ck = usePop(w7, 9);
  return (
    <Stage bg={KIT} push={0.04} origin={[600, 1050]} text={
      t < w6 - 0.05 ? <Title k={a} fill={C.turq}>MENOS DE 2 MIN</Title> : <Title k={b} fill={C.yellow} max={140}>¡HAZLO AHORA!</Title>
    }>
      <Zoom>
      <Kitchen bg={KIT} />
      {/* agua */}
      {!done && <path d={`M ${SX + 90} ${TOP - 165} V ${TOP - 20}`} stroke="#8fd3ff" strokeWidth={16} strokeDasharray="30 12" strokeDashoffset={-t * 300} opacity={0.9} />}
      {!done && <Plate x={nx + 160 + scrub} y={TOP - 30} i={0} dirty={t < 1.2} />}
      <Counter />
      {/* burbujas de jabón */}
      {!done && Array.from({ length: 6 }).map((_, i) => {
        const u = ((t * 0.9 + i / 6) % 1);
        return <circle key={i} cx={nx + 140 + Math.sin(i * 3 + t * 2) * 90} cy={TOP - 40 - u * 180} r={10 + (i % 3) * 6} fill="#fff" fillOpacity={0.3} stroke="#fff" strokeWidth={4} opacity={1 - u} />;
      })}
      <Nico uid="k6" x={nx} y={ny} s={s} pose={pose}
        e={done ? { eyes: 'happy', mouth: 'bigsmile', blush: true } : { eyes: 'determined', mouth: 'smile', look: [1, 0.4] }}
        front={done ? (
          <g transform="translate(167 -400)">
            <Plate x={0} y={0} dirty={false} shine={1} i={0} />
            {[0, 1, 2].map((i) => <path key={i} transform={`translate(${-120 + i * 110} ${-70 - (i % 2) * 40}) scale(${popLite(t, w7 + i * 0.1)})`} d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill={C.yellow} stroke={C.ink} strokeWidth={4} />)}
          </g>
        ) : null} />
      <Check2 x={900} y={720} k={ck} />
      </Zoom>
    </Stage>
  );
};

/* l07 No esperes la montaña. Lava el plato. */
const K7: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w4 = wt(p, 4);
  const a = usePop(-0.05, 9), b = usePop(w4 - 0.05, 9), x = usePop(w3 - 0.05, 9);
  const ph = t < w4 - 0.1 ? 0 : 1;
  const bg = ph === 0 ? '#1e2233' : '#3a2c2a';
  return (
    <Stage bg={bg} push={0.04} origin={[540, 1000]} text={
      ph === 0 ? <Title k={a} fill="#fff">NO ESPERES LA MONTAÑA</Title> : <Title k={b} fill={C.yellow} max={140}>LAVA EL PLATO</Title>
    }>
      <Floor bg={bg} />
      {ph === 0 && (
        <g>
          <Tower n={15} t={t} x={540} base={1240} ghost />
          <XMark x={540} y={950} k={x} s={1.4} />
        </g>
      )}
      {ph === 1 && (
        <g>
          <Spot x={360} y={1300} w={260} op={0.16} col={C.yellow} />
          {/* escurridor con platos limpios */}
          <g transform="translate(800 1200)">
            <rect x={-170} y={-20} width={340} height={40} rx={10} fill="#b9c2d6" stroke={C.ink} strokeWidth={8} />
            {[-110, -40, 30, 100].map((dx, i) => (
              <g key={i} transform={`translate(${dx} -100) scale(${popLite(t, w4 + 0.1 + i * 0.12)})`}>
                <ellipse rx={26} ry={92} fill={C.paper} stroke={C.ink} strokeWidth={7} />
                <ellipse rx={13} ry={62} fill="none" stroke={RIMS[i]} strokeWidth={5} />
              </g>
            ))}
          </g>
          <Nico uid="k7" x={360} y={1250} s={0.72} pose={STAND_POWER} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
        </g>
      )}
    </Stage>
  );
};

const K4: React.FC<SP> = (p) => <Escucha {...p} uid="k4" />;
const K8: React.FC<SP> = (p) => (
  <Cta {...p} uid="k8" bg="#2b2433" accent={ACC} q1="¿QUÉ TIENES PENDIENTE" q2="HACE DÍAS?" />
);

export const C01: React.FC = () => <Shell lines={LINES} scenes={[K1, K2, K3, K4, K5, K6, K7, K8]} duration={C01_DURATION} />;

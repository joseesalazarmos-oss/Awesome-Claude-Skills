import React from 'react';
import timeline from './c02_timeline.json';
import { C, FONT, Nico, OText, Pose, handPos, tw, usePop, useT } from './lib';
import { PHONE_POSE, Stage, lerp } from './Ep1';
import { GRAY } from './Ep3';
import { Floor } from './Ep6';
import { Check2, Cta, Escucha, Line, SP, Shell, Spot, Title, popLite, shortDuration, wt } from './cortos';

/* Corto 2 · «Visto» (dejar de armarse películas) */
const LINES = timeline.lines as Line[];
export const C02_DURATION = shortDuration(timeline);
const ACC = '#B48CFF';
const NIGHT = '#171a2c';
const MIND = '#1a1426';
const SENT = '#3FE6C8';

/* ---------- piezas ---------- */
export type Msg = { lines: string[]; mine: boolean; k: number; seen?: number };
export const ChatBubble: React.FC<{ m: Msg; y: number }> = ({ m, y }) => {
  if (m.k <= 0) return null;
  const fs = 54, w = Math.min(420, Math.max(...m.lines.map((l) => l.length)) * fs * 0.62 + 60), h = m.lines.length * 62 + 40;
  const x = m.mine ? 420 - w : 20;
  const blue = (m.seen ?? 0) > 0;
  return (
    <g transform={`translate(${x + (m.mine ? w : 0)} ${y}) scale(${m.k}) translate(${-(m.mine ? w : 0)} 0)`}>
      <rect width={w} height={h} rx={26} fill={m.mine ? SENT : '#e9e7f2'} stroke={C.ink} strokeWidth={6} />
      {m.lines.map((l, i) => (
        <text key={i} x={30} y={52 + i * 62} fontFamily={FONT} fontSize={fs} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{l}</text>
      ))}
      {m.mine && (
        <g transform={`translate(${w - 70} ${h + 26})`}>
          <path d="M 0 0 l 10 10 l 20 -20 M 18 0 l 10 10 l 20 -20" stroke={blue ? '#3fa2ff' : '#9aa0ad'} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {m.mine && blue && (
        <text x={w - 90} y={h + 28} textAnchor="end" fontFamily={FONT} fontSize={34} fill="#3fa2ff" opacity={m.seen} style={{ dominantBaseline: 'middle' }}>VISTO 21:04</text>
      )}
    </g>
  );
};

/** celular grande con chat; la pantalla mide 440×760 */
export const PhoneBig: React.FC<{ x: number; y: number; s?: number; shake?: number; msgs: Msg[]; typing?: boolean }> = ({ x, y, s = 1, shake = 0, msgs, typing }) => {
  const { t } = useT();
  let yy = 150;
  return (
    <g transform={`translate(${x + Math.sin(t * 80) * shake} ${y}) scale(${s}) rotate(${Math.sin(t * 90) * shake * 0.3})`}>
      <rect x={-250} y={-430} width={500} height={860} rx={60} fill="#23252e" stroke={C.ink} strokeWidth={12} />
      <g transform="translate(-220 -380)">
        <rect width={440} height={760} rx={30} fill="#f6f4fb" />
        <rect width={440} height={110} rx={30} fill="#2f3550" />
        <rect y={70} width={440} height={40} fill="#2f3550" />
        <circle cx={70} cy={55} r={34} fill={GRAY} stroke={C.ink} strokeWidth={5} />
        <text x={124} y={58} fontFamily={FONT} fontSize={46} fill="#fff" style={{ dominantBaseline: 'middle' }}>ALE</text>
        {msgs.map((m, i) => {
          const el = <ChatBubble key={i} m={m} y={yy} />;
          if (m.k > 0) yy += (m.lines.length * 62 + 40) + 80;
          return el;
        })}
        {typing && [0, 1, 2].map((i) => <circle key={i} cx={60 + i * 34} cy={yy + 30 + Math.sin(t * 10 + i) * 6} r={11} fill="#9aa0ad" />)}
      </g>
    </g>
  );
};

export const Thought: React.FC<{ x: number; y: number; k: number; children: React.ReactNode; rx?: number; ry?: number; dx?: number }> = ({ x, y, k, children, rx = 90, ry = 66, dx = 0 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle cx={dx * 0.35} cy={ry + 40} r={16} fill="#fff" stroke={C.ink} strokeWidth={5} />
      <circle cx={dx * 0.7} cy={ry + 80} r={10} fill="#fff" stroke={C.ink} strokeWidth={4} />
      <ellipse rx={rx} ry={ry} fill="#fff" stroke={C.ink} strokeWidth={7} />
      {children}
    </g>
  );
export const TT: React.FC<{ s?: number; col?: string; children: string; y?: number }> = ({ s = 46, col = C.ink, children, y = 0 }) => (
  <text x={0} y={y} textAnchor="middle" fontFamily={FONT} fontSize={s} fill={col} style={{ dominantBaseline: 'middle' }}>{children}</text>
);

const Cloud: React.FC<{ x: number; y: number; s: number; col: string; storm?: boolean; t: number }> = ({ x, y, s, col, storm, t }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {storm && Math.sin(t * 7) > 0.6 && <path d="M -20 80 L -60 190 L 0 170 L -30 290" stroke={C.yellow} strokeWidth={16} fill="none" strokeLinejoin="round" />}
      {storm && Array.from({ length: 6 }).map((_, i) => {
        const u = (t * 1.4 + i / 6) % 1;
        return <line key={i} x1={-150 + i * 60} y1={90 + u * 160} x2={-160 + i * 60} y2={120 + u * 160} stroke="#8fd3ff" strokeWidth={8} strokeLinecap="round" opacity={1 - u} />;
      })}
      <path d="M -190 70 Q -240 70 -230 20 Q -240 -50 -160 -50 Q -150 -130 -60 -120 Q -10 -180 60 -130 Q 150 -150 170 -60 Q 250 -50 230 20 Q 240 70 190 70 Z" fill={col} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    </g>
  );

const Zoom: React.FC<{ children: React.ReactNode; z?: number; cx?: number }> = ({ children, z = 1.2, cx = 540 }) => (
  <g transform={`translate(${cx} 1300) scale(${z}) translate(${-cx} -1300)`}>{children}</g>
);

/* ================== ESCENAS ================== */

/* l01 Le escribiste... y te dejó en visto. */
const V1: React.FC<SP> = (p) => {
  const { t } = useT();
  const w6 = wt(p, 6);
  const a = usePop(wt(p, 0) - 0.08, 9), b = usePop(w6 - 0.05, 9);
  const seen = tw(t, w6 - 0.05, w6 + 0.2, 0, 1);
  const shock = t > w6 - 0.05;
  return (
    <Stage bg={NIGHT} push={0.06} origin={[620, 820]} text={
      !shock ? <Title k={a} fill="#fff">LE ESCRIBISTE...</Title> : <Title k={b} fill={C.red} max={150}>EN VISTO</Title>
    }>
      <Floor bg={NIGHT} />
      <PhoneBig x={660} y={860} s={0.95} msgs={[{ lines: ['¿VAMOS', 'AL CINE', 'MAÑANA?'], mine: true, k: popLite(t, wt(p, 0)), seen }]} />
      <Nico uid="v1" x={220} y={1250} s={0.66} pose={{ la: [-14, -6], ra: [70, 120] }}
        e={shock ? { eyes: 'wide', mouth: 'o', brows: 'up', look: [1, -0.3], sweat: true } : { eyes: 'happy', mouth: 'smile', blush: true }} />
      {shock && <OText x={260} y={760} size={110} scale={popLite(t, w6)} fill={C.yellow} rot={-10}>!</OText>}
    </Stage>
  );
};

/* l02 Y tu cabeza empieza: ¿está enojado? ¿Dije algo malo? */
const V2: React.FC<SP> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w6 = wt(p, 6);
  const a = usePop(wt(p, 2) - 0.05, 9);
  const k1 = popLite(t, w4 - 0.05), k2 = popLite(t, w6 - 0.05);
  const bg = '#1d1a30';
  const pose: Pose = PHONE_POSE;
  const hp = handPos(pose);
  return (
    <Stage bg={bg} push={0.05} origin={[540, 1000]} text={<Title k={a} fill={ACC}>TU CABEZA EMPIEZA</Title>}>
      <Floor bg={bg} />
      {[0, 1, 2, 3].map((i) => {
        const k = popLite(t, 0.5 + i * 0.3) * 0.7;
        const xy: [number, number][] = [[150, 1050], [930, 1080], [120, 560], [960, 560]];
        return <g key={i} transform={`translate(0 ${Math.sin(t * 3 + i) * 10})`}><Thought x={xy[i][0]} y={xy[i][1]} k={k} rx={60} ry={50}><TT s={60}>?</TT></Thought></g>;
      })}
      <g transform={`translate(0 ${Math.sin(t * 2.6) * 8})`}>
        <Thought x={330} y={640} k={k1} rx={265} ry={85} dx={120}><TT s={52}>¿ESTÁ ENOJADO?</TT></Thought>
      </g>
      <g transform={`translate(0 ${Math.sin(t * 2.2 + 1) * 8})`}>
        <Thought x={770} y={860} k={k2} rx={285} ry={85} dx={-160}><TT s={50} col={C.red}>¿DIJE ALGO MALO?</TT></Thought>
      </g>
      <Nico uid="v2" x={540} y={1250} s={0.72} pose={pose}
        e={{ eyes: t > w6 ? 'wide' : 'open', mouth: t > w6 ? 'wobble' : 'flat', brows: 'sad', look: [0, 1], sweat: t > w4, reflect: true, glow: 0.5 }}
        front={<g transform={`translate(${(hp.l[0] + hp.r[0]) / 2} ${(hp.l[1] + hp.r[1]) / 2 - 20})`}>
          <rect x={-40} y={-70} width={80} height={140} rx={14} fill="#9fd0ff" stroke={C.ink} strokeWidth={7} />
        </g>} />
    </Stage>
  );
};

/* l03 Dos horas después, ya armaste una película entera. */
const V3: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w7 = wt(p, 7);
  const a = usePop(-0.1, 9), b = usePop(w5 - 0.05, 9);
  const film = t > w5 - 0.1;
  const flick = 0.85 + 0.15 * Math.sin(t * 40) * Math.sin(t * 13);
  const fin = popLite(t, w7);
  return (
    <Stage bg="#0f0d18" push={0.05} origin={[540, 800]} text={
      !film ? <Title k={a} fill="#fff">2 HORAS DESPUÉS</Title> : <Title k={b} fill={ACC}>UNA PELÍCULA ENTERA</Title>
    }>
      <rect width={1080} height={1920} fill="#0f0d18" />
      {/* reloj */}
      {!film && (
        <g transform="translate(540 760)">
          <circle r={150} fill="#fff" stroke={C.ink} strokeWidth={10} />
          <line x1={0} y1={0} x2={Math.sin(t * 9) * 110} y2={-Math.cos(t * 9) * 110} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
          <line x1={0} y1={0} x2={Math.sin(t * 0.8) * 70} y2={-Math.cos(t * 0.8) * 70} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
          <circle r={14} fill={C.ink} />
        </g>
      )}
      {film && (
        <g>
          {/* haz del proyector */}
          <path d="M 540 1700 L 130 470 L 950 470 Z" fill="#fff" opacity={0.05 * flick} />
          {/* pantalla */}
          <rect x={110} y={460} width={860} height={520} rx={12} fill="#2b2f45" stroke={C.ink} strokeWidth={12} />
          <g opacity={flick}>
            <rect x={130} y={480} width={820} height={480} fill="#3a3550" />
            {Array.from({ length: 14 }).map((_, i) => {
              const u = (t * 1.6 + i / 14) % 1;
              return <line key={i} x1={150 + i * 58} y1={490 + u * 440} x2={140 + i * 58} y2={520 + u * 440} stroke="#8fd3ff" strokeWidth={6} opacity={0.7} />;
            })}
            {/* la «película»: Ale se va, Nico solo bajo la lluvia */}
            <Nico uid="v3a" x={330} y={880} s={0.3} pose={{ la: [-10, 30], ra: [10, -30] }} e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', tear: 1 }} />
            <Nico uid="v3b" x={720 + tw(t, w5, w5 + 2, 0, 120)} y={880} s={0.3} pose={{ la: [-40, 80], ra: [40, -80], body: GRAY }} e={{ eyes: 'closed', mouth: 'flat', brows: 'angry', side: 1 }} />
            {fin > 0 && <OText x={540} y={560} size={70} scale={fin} fill={C.red}>¡ME ODIA!</OText>}
          </g>
          {/* butacas */}
          <Nico uid="v3" x={540} y={1340} s={0.78} pose={{ la: [-30, 60], ra: [30, -60], legs: false }}
            e={{ eyes: 'wide', mouth: 'wobble', brows: 'sad', look: [0, -0.7], tear: fin > 0 ? tw(t, w7, w7 + 0.8, 0, 1) : 0, glow: 0.4 * flick, glowColor: '#c9b8ff' }}
            front={<g transform="translate(0 -60)">
              <path d="M -70 -60 L 70 -60 L 54 60 L -54 60 Z" fill="#fff" stroke={C.ink} strokeWidth={7} />
              <path d="M -50 -60 V 60 M 0 -60 V 60 M 50 -60 V 60" stroke={C.red} strokeWidth={14} />
              {[-46, -14, 18, 46].map((x, i) => <circle key={i} cx={x} cy={-70 - (i % 2) * 10} r={22} fill="#fff6cf" stroke={C.ink} strokeWidth={5} />)}
            </g>} />
          {[-1, 0, 1].map((i) => (
            <rect key={i} x={540 + i * 380 - 190} y={1290} width={380} height={160} rx={30} fill="#5b2236" stroke={C.ink} strokeWidth={10} />
          ))}
        </g>
      )}
    </Stage>
  );
};

/* l05 Sufres más por lo que imaginas... que por lo que pasa. */
const V5: React.FC<SP> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w6 = wt(p, 6), w10 = wt(p, 10);
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(w6 - 0.05, 9);
  const big = tw(t, 0.2, w5 + 0.5, 0.25, 1.2);
  const small = popLite(t, w10 - 0.05) * 0.32;
  return (
    <Stage bg="#15222f" push={0.03} origin={[540, 1000]} text={
      t < w6 - 0.05 ? <Title k={a} fill={C.red}>SUFRES MÁS</Title> : <Title k={b} fill="#fff">QUE POR LO QUE PASA</Title>
    }>
      <Floor bg="#15222f" />
      <Cloud x={320} y={690} s={big} col="#4a4860" storm t={t} />
      {big > 0.6 && <OText x={320} y={960} size={54} fill="#c9c5dd" opacity={tw(t, w5 + 0.3, w5 + 0.6, 0, 1)}>LO QUE IMAGINAS</OText>}
      <Cloud x={880} y={960} s={small} col="#fff" t={t} />
      {small > 0 && <OText x={880} y={1070} size={50} fill={C.turq} scale={popLite(t, w10)}>LO QUE PASA</OText>}
      <Nico uid="v5" x={600} y={1250} s={0.55} pose={{ la: [-14, -6], ra: [14, 6] }}
        e={{ eyes: t > w10 ? 'open' : 'wide', mouth: t > w10 ? 'smirk' : 'wobble', brows: t > w10 ? 'up' : 'sad', look: t > w10 ? [1, -0.3] : [-1, -0.8], sweat: t < w10 }} />
    </Stage>
  );
};

/* l06 Si te importa, pregunta. Si no, suelta el celular. */
const V6: React.FC<SP> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w4 = wt(p, 4), w6 = wt(p, 6);
  const a = usePop(wt(p, 0) - 0.05, 9), b = usePop(w3 - 0.05, 9), c = usePop(w4 - 0.05, 9);
  const ph = t < w4 - 0.1 ? 0 : 1;
  const drop = tw(t, w6 - 0.1, w6 + 0.35, 0, 1);
  const stretch = tw(t, w6 + 0.3, w6 + 0.8, 0, 1);
  const bg = ph === 0 ? '#1d2236' : '#2c2a3a';
  const hp = handPos(PHONE_POSE);
  const phoneAt: [number, number] = [540 + ((hp.l[0] + hp.r[0]) / 2) * 0.72, 1250 + ((hp.l[1] + hp.r[1]) / 2 - 20) * 0.72];
  return (
    <Stage bg={bg} push={0.04} origin={[540, 1000]} text={
      ph === 0 ? (t < w3 - 0.05 ? <Title k={a} fill="#fff">SI TE IMPORTA...</Title> : <Title k={b} fill={C.turq} max={150}>PREGUNTA</Title>)
        : <Title k={c} fill={C.yellow}>SI NO, SUELTA EL CELULAR</Title>
    }>
      <Floor bg={bg} />
      {ph === 0 && (
        <g>
          <PhoneBig x={770} y={790} s={0.72} msgs={[
            { lines: ['¿VAMOS', 'AL CINE', 'MAÑANA?'], mine: true, k: 1, seen: 1 },
            { lines: ['¿TODO', 'BIEN? :)'], mine: true, k: popLite(t, w3) },
          ]} />
          <Nico uid="v6" x={300} y={1250} s={0.72} pose={PHONE_POSE} e={{ eyes: 'determined', mouth: 'smile', look: [0, 1] }}
            front={<g transform={`translate(${(hp.l[0] + hp.r[0]) / 2} ${(hp.l[1] + hp.r[1]) / 2 - 20})`}><rect x={-40} y={-70} width={80} height={140} rx={14} fill="#9fd0ff" stroke={C.ink} strokeWidth={7} /></g>} />
          <Check2 x={960} y={1180} k={popLite(t, w3 + 0.2)} r={60} />
        </g>
      )}
      {ph === 1 && (
        <g>
          <Spot x={540} y={1300} w={300} op={0.12} col={C.yellow} />
          {/* mesita */}
          <rect x={790} y={1120} width={230} height={26} rx={8} fill="#8a6a4a" stroke={C.ink} strokeWidth={8} />
          <path d="M 820 1146 V 1300 M 990 1146 V 1300" stroke={C.ink} strokeWidth={14} />
          <Nico uid="v6b" x={540} y={1250} s={0.72}
            pose={drop < 1 ? { la: [-22, lerp(128, -10, drop)], ra: [lerp(22, 70, drop), lerp(-128, 60, drop)] } : { la: [lerp(-40, -160, stretch), lerp(40, -175, stretch)], ra: [lerp(40, 160, stretch), lerp(-40, 175, stretch)] }}
            e={stretch > 0.5 ? { eyes: 'happy', mouth: 'bigsmile', blush: true } : { eyes: 'open', mouth: 'smile', look: [1, 0.3] }} />
          <g transform={`translate(${lerp(phoneAt[0], 905, drop)} ${lerp(phoneAt[1], 1104, drop) - Math.sin(drop * Math.PI) * 120}) rotate(${drop * 90}) scale(0.72)`}>
            <rect x={-40} y={-70} width={80} height={140} rx={14} fill="#23252e" stroke={C.ink} strokeWidth={7} />
          </g>
        </g>
      )}
    </Stage>
  );
};

/* l07 Spoiler: estaba manejando. */
const V7: React.FC<SP> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1);
  const a = usePop(-0.1, 9), b = usePop(w1 - 0.05, 9);
  const shake = t < 0.5 ? 6 : 0;
  const rel = t > w1 + 0.2;
  return (
    <Stage bg="#2c2438" push={0.05} origin={[600, 900]} text={
      t < w1 - 0.05 ? <Title k={a} fill={ACC} max={150}>SPOILER:</Title> : <Title k={b} fill={C.yellow}>ESTABA MANEJANDO</Title>
    }>
      <Floor bg="#2c2438" />
      <PhoneBig x={690} y={830} s={0.85} shake={shake} msgs={[
        { lines: ['¿TODO', 'BIEN? :)'], mine: true, k: 1, seen: 1 },
        { lines: ['¡PERDÓN!', 'ESTABA', 'MANEJANDO', '¡SÍ, VAMOS!'], mine: false, k: popLite(t, w1 - 0.1) },
      ]} />
      {/* autito */}
      <g transform={`translate(${lerp(-200, 260, tw(t, w1, w1 + 0.8, 0, 1))} 1230) scale(0.9)`}>
        <rect x={-110} y={-70} width={220} height={80} rx={26} fill={C.red} stroke={C.ink} strokeWidth={8} />
        <path d="M -70 -70 Q -50 -130 0 -130 Q 50 -130 70 -70 Z" fill="#9fd0ff" stroke={C.ink} strokeWidth={8} />
        <circle cx={-60} cy={14} r={32} fill={C.ink} /><circle cx={60} cy={14} r={32} fill={C.ink} />
      </g>
      <Nico uid="v7" x={230} y={1250} s={0.64} pose={rel ? { la: [150, 175], ra: [40, -60] } : { la: [-14, -6], ra: [60, 100] }}
        e={rel ? { eyes: 'happy', mouth: 'bigsmile', blush: true, side: -0.3 } : { eyes: 'wide', mouth: 'o', look: [1, -0.4] }} />
    </Stage>
  );
};

const V4: React.FC<SP> = (p) => <Escucha {...p} uid="v4" />;
const V8: React.FC<SP> = (p) => <Cta {...p} uid="v8" bg="#251f35" accent={ACC} q1="¿CUÁNTAS PELÍCULAS" q2="TE HAS ARMADO?" />;

export const C02: React.FC = () => <Shell lines={LINES} scenes={[V1, V2, V3, V4, V5, V6, V7, V8]} duration={C02_DURATION} />;

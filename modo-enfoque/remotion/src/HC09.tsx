import React from 'react';
import timeline from './hc09_timeline.json';
import { C, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Person, Pill, rnd } from './HC01';
import { Sil } from './HP';
import {
  SAND, SAND2, PAPER, RED, GOLD, NIGHT, SMOKE, T, Soldier, Sky, Waves, Flag, Puff, Flash, Boom, Cannon, Fort, Morro, MapArica, MapFort,
  Arrow, ArrowDefs, Mine, Scroll, Candle, Tag, Clock, Monitor,
} from './AR';

/* Chile Contado · El asalto al Morro de Arica · Parte 2: «Cincuenta y cinco minutos de fuego y acero» */
const LINES = timeline.lines as Line[];
export const HC09_DURATION = shortDuration(timeline);

/* cronómetro de esquina: minutos ilustrativos del asalto (0 → 55) */
const Chrono: React.FC<{ a: number; b: number; t: number; d?: number }> = ({ a, b, t, d = 3 }) => {
  const m = Math.round(tw(t, 0.1, d, a, b));
  return (
    <g transform="translate(880 150)">
      <rect x={-170} y={-58} width={340} height={116} rx={58} fill={NIGHT} stroke={GOLD} strokeWidth={6} opacity={0.92} />
      <g transform="translate(-105 0)">
        <circle r={34} fill="#f6efdc" stroke={GOLD} strokeWidth={6} />
        <path d={`M 0 0 L ${Math.sin((m * 6 * Math.PI) / 180) * 26} ${-Math.cos((m * 6 * Math.PI) / 180) * 26}`} stroke={RED} strokeWidth={5} strokeLinecap="round" />
        <circle r={5} fill={C.ink} />
      </g>
      <T x={35} y={20} fs={58} fill={PAPER}>{`MIN ${String(m).padStart(2, '0')}`}</T>
    </g>
  );
};

const Desert: React.FC<{ t: number; kind?: 'night' | 'dawn' | 'day' | 'dusk'; h?: number }> = ({ t, kind = 'dawn', h = 1250 }) => (
  <g>
    <Sky kind={kind} t={t} />
    <path d={`M 0 ${h - 120} L 220 ${h - 200} L 420 ${h - 150} L 700 ${h - 230} L 1080 ${h - 140} V ${h} H 0 Z`} fill={kind === 'night' ? '#2a2a3a' : '#c9a066'} opacity={0.7} />
    <rect y={h} width={1080} height={1920 - h} fill={kind === 'night' ? '#2b2a2e' : SAND} />
    {Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={rnd(i) * 1080} cy={h + 30 + rnd(i + 4) * 500} rx={40 + rnd(i + 1) * 60} ry={8} fill={kind === 'night' ? '#222126' : SAND2} opacity={0.6} />)}
  </g>
);

/* humo que cubre la escena (sin violencia explícita) */
const SmokeBank: React.FC<{ t: number; y?: number; op?: number }> = ({ t, y = 1150, op = 0.75 }) => (
  <g opacity={op}>
    {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={((rnd(i) * 1300 + t * (20 + i * 6)) % 1400) - 160} cy={y + rnd(i + 3) * 160} rx={180 + rnd(i + 1) * 120} ry={70 + rnd(i + 2) * 40} fill={SMOKE} />)}
  </g>
);

/* trinchera / parapeto de sacos */
const Bags: React.FC<{ x: number; y: number; n?: number }> = ({ x, y, n = 8 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => <rect key={i} x={x + i * 46} y={y} width={44} height={32} rx={12} fill="#cbb07a" stroke={C.ink} strokeWidth={5} />)}
    {Array.from({ length: n - 1 }).map((_, i) => <rect key={i} x={x + 23 + i * 46} y={y - 30} width={44} height={32} rx={12} fill="#cbb07a" stroke={C.ink} strokeWidth={5} />)}
  </g>
);

/* kepí caído (símbolo, sin cuerpos) */
const Kepi: React.FC<{ x: number; y: number; s?: number; col?: string; band?: string }> = ({ x, y, s = 1, col = '#2d3a5c', band = GOLD }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-12)`}>
    <path d="M -70 0 L -60 -90 Q 0 -110 60 -90 L 70 0 Z" fill={col} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-70} y={-24} width={140} height={20} fill={band} stroke={C.ink} strokeWidth={5} />
    <path d="M -74 0 Q 0 30 90 6 L 84 -4 Q 0 14 -70 -4 Z" fill="#111" stroke={C.ink} strokeWidth={5} />
  </g>
);

/* jinete estilizado (leyenda) */
const Rider: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={-80} rx={110} ry={46} fill="#2a2018" />
    <path d="M 90 -100 L 160 -170 L 190 -150 L 130 -80 Z" fill="#2a2018" />
    <path d="M -80 -50 L -110 30 M -40 -50 L -40 30 M 50 -50 L 90 20 M 80 -60 L 140 0" stroke="#2a2018" strokeWidth={18} strokeLinecap="round" />
    <path d="M -110 -90 Q -170 -80 -190 -20" stroke="#2a2018" strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M -10 -110 L 30 -110 L 20 -210 L -10 -210 Z" fill="#2a2018" />
    <circle cx={8} cy={-235} r={26} fill="#2a2018" />
    <path d="M 20 -190 L 40 -330" stroke="#2a2018" strokeWidth={8} />
    <path d="M 40 -330 L 130 -310 L 130 -260 L 40 -280 Z" fill="#6a4a38" />
  </g>
);

/* l01 Cinco y media de la mañana. Siete de junio de 1880. Todavía está oscuro. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 6) - 0.1, 9), c = usePop(wt(p, 13) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.06} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={150} k={a} fill={PAPER} rot={-2}>5:30 AM</Title>
        <Pill x={540} y={450} k={b} txt="7 DE JUNIO DE 1880" fs={58} fill={GOLD} />
        <Pill x={540} y={1300} k={c} txt="TODAVÍA ESTÁ OSCURO" fs={46} fill={NIGHT} col={PAPER} />
      </g>
    }>
      <Sky kind="night" t={t} />
      <Morro t={t} flag="pe" top={880} dark={0.5} />
      <Clock x={800} y={700} s={0.9} min={30} />
    </Stage>
  );
};

/* l02 Y en el desierto, frente al Morro de Arica, miles de soldados esperan la señal. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 12) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1200]} text={<Title y={300} max={120} k={a} fill={GOLD} rot={-2}>ESPERAN LA SEÑAL</Title>}>
      <Desert t={t} kind="night" h={1150} />
      <g transform="translate(0 -60)"><path d="M 0 1100 L 120 1000 Q 160 960 240 960 L 380 980 L 460 1090 Z" fill="#1a1a26" /></g>
      <Sil id="b2" col="#06080e">
        {Array.from({ length: 6 }).map((_, i) => <Soldier key={i} x={120 + i * 170} y={1360 + (i % 2) * 40} s={0.5} side="cl" pose="stand" v={i} flip />)}
      </Sil>
      {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={120 + i * 170 - 30} cy={1360 + (i % 2) * 40 - 255} r={4} fill="#cfe0f2" opacity={0.4 + 0.4 * Math.sin(t * 3 + i)} />)}
    </Stage>
  );
};

/* l03 Esto es Chile Contado. El asalto al Morro de Arica, segunda parte. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 5) - 0.1, 9), c = usePop(wt(p, 10) - 0.1, 10);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 900]} text={
      <g>
        <Title y={360} max={130} k={a} fill={PAPER} rot={-2}>CHILE CONTADO</Title>
        <Title y={520} max={92} k={b} fill={GOLD} rot={1}>EL MORRO DE ARICA</Title>
        <Pill x={540} y={660} k={c} txt="PARTE 2" fs={64} fill={RED} col="#fff" />
      </g>
    }>
      <Sky kind="dawn" t={t} />
      <Morro t={t} flag="pe" top={900} dark={0.4} />
    </Stage>
  );
};

/* l04 Recapitulemos: Bolognesi se negó a rendirse. Y Pedro Lagos preparó un asalto por sorpresa. */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 1) - 0.1, 9), c = usePop(wt(p, 9) - 0.1, 9);
  return (
    <Stage bg="#2a3157" push={0.03} origin={[540, 1000]} text={<Title y={280} max={110} k={a} fill={PAPER} rot={-2}>RECAPITULEMOS</Title>}>
      <rect width={1080} height={1920} fill="#e9dbb8" />
      <rect y={0} width={1080} height={380} fill="#2a3157" />
      {b > 0 && (
        <g transform={`translate(285 880) scale(${b})`}>
          <rect x={-230} y={-470} width={460} height={720} rx={20} fill={PAPER} stroke={C.ink} strokeWidth={8} />
          <Soldier x={0} y={20} s={0.62} side="pe" pose="stand" face="determined" rifle={false} />
          <T y={200} fs={50}>BOLOGNESI</T>
          <g transform="translate(110 -400) rotate(12)"><rect x={-90} y={-36} width={180} height={72} rx={10} fill="none" stroke={RED} strokeWidth={7} /><T y={18} fs={40} fill={RED}>NO SE RINDE</T></g>
        </g>
      )}
      {c > 0 && (
        <g transform={`translate(795 1080) scale(${c})`}>
          <rect x={-230} y={-470} width={460} height={720} rx={20} fill={PAPER} stroke={C.ink} strokeWidth={8} />
          <Soldier x={0} y={20} s={0.62} side="cl" pose="stand" face="determined" rifle={false} />
          <T y={200} fs={50}>PEDRO LAGOS</T>
          <g transform="translate(-110 -400) rotate(-10)"><rect x={-90} y={-36} width={180} height={72} rx={10} fill="none" stroke="#1f3a8a" strokeWidth={7} /><T y={18} fs={40} fill="#1f3a8a">SORPRESA</T></g>
        </g>
      )}
    </Stage>
  );
};

const AsaltoMap: React.FC<{ t: number; k4: number; k3: number; kl: number; kb: number; fall?: number; north?: number }> = ({ t, k4, k3, kl, kb, fall = 0, north = 0 }) => (
  <g transform="translate(0 -230)">
    <MapArica t={t} tacna={false}>
      <ArrowDefs col="#1f3a8a" />
      <MapFort x={700} y={1180} label="FUERTE ESTE" col={fall > 0.5 ? '#1f3a8a' : '#7a2a22'} />
      <MapFort x={600} y={1330} label="CIUDADELA" ly={-50} col={fall > 0.5 ? '#1f3a8a' : '#7a2a22'} />
      <MapFort x={330} y={560} label="SAN JOSÉ" col={north > 0.33 ? '#2a6a3a' : '#7a2a22'} />
      <MapFort x={320} y={700} label="SANTA ROSA" col={north > 0.66 ? '#2a6a3a' : '#7a2a22'} />
      <MapFort x={330} y={840} label="DOS DE MAYO" col={north > 0.95 ? '#2a6a3a' : '#7a2a22'} />
      <Arrow d="M 1040 1150 L 760 1180" k={k4} len={320} />
      <Arrow d="M 1040 1380 L 660 1340" k={k3} len={420} />
      <Arrow d="M 420 300 Q 420 420 380 540" k={kl} len={300} col="#2a6a3a" />
      <Arrow d="M 640 1250 Q 520 1210 440 1280" k={kb} len={260} col="#1f3a8a" />
      {k4 > 0 && <T x={940} y={1110} fs={34} fill="#1f3a8a">4.º DE LÍNEA</T>}
      {k3 > 0 && <T x={920} y={1440} fs={34} fill="#1f3a8a">3.º DE LÍNEA</T>}
      {kl > 0 && <T x={600} y={330} fs={34} fill="#2a6a3a">LAUTARO</T>}
    </MapArica>
  </g>
);

/* l05 El Cuarto de Línea avanza hacia el fuerte Este. El Tercero, hacia el fuerte Ciudadela. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  return (
    <Stage bg="#e9dbb8" push={0.03} origin={[700, 1000]} text={<Chrono a={0} b={2} t={t} />}>
      <AsaltoMap t={t} k4={tw(t, wt(p, 1), wt(p, 8), 0, 1)} k3={tw(t, wt(p, 9), wt(p, 14), 0, 1)} kl={0} kb={0} />
    </Stage>
  );
};

/* l06 Los defensores los descubren. Comienzan los disparos... y estallan dos minas. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 8) - 0.1, 9);
  const m1 = wt(p, 8) - 0.05, m2 = wt(p, 9);
  const shots = [wt(p, 4), wt(p, 5), wt(p, 6), wt(p, 6) + 0.3, wt(p, 7)];
  return (
    <Stage bg="#3a3157" push={0.05} origin={[540, 1100]} text={<g><Title y={300} max={130} k={a} fill={RED} rot={-2}>¡DOS MINAS!</Title><Chrono a={2} b={3} t={t} /></g>}>
      <Desert t={t} kind="dawn" h={1100} />
      <Fort x={540} y={1000} s={1.1} t={t} flag="pe" />
      {shots.map((s, i) => <Flash key={i} x={300 + i * 110} y={830} t={t} at={s} s={0.5} />)}
      <Boom x={260} y={1300} t={t} at={m1} s={1} />
      <Boom x={820} y={1260} t={t} at={m2} s={1} />
    </Stage>
  );
};

/* l07 Pero las explosiones causan pocos daños. Y los chilenos no se detienen. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), b = usePop(wt(p, 9) - 0.1, 9);
  const dx = (t * 70) % 200;
  return (
    <Stage bg="#3a3157" push={0.05} origin={[540, 1200]} text={
      <g>
        <Title y={300} max={120} k={a} fill={PAPER} rot={-2}>POCOS DAÑOS</Title>
        <Pill x={540} y={440} k={b} txt="NO SE DETIENEN" fs={56} fill={GOLD} />
        <Chrono a={3} b={5} t={t} />
      </g>
    }>
      <Desert t={t} kind="dawn" h={1100} />
      <Puff x={300} y={1100} t={t} at={-1.5} s={1.4} life={6} col="#8a7a68" />
      {Array.from({ length: 5 }).map((_, i) => <Soldier key={i} x={-80 + i * 240 + dx} y={1330 + (i % 2) * 40} s={0.5} side="cl" pose="march" v={i} walk={Math.sin(t * 7 + i)} />)}
    </Stage>
  );
};

/* l08 Sin detenerse a responder el fuego, cargan a la bayoneta. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const go = tw(t, wt(p, 6) - 0.2, wt(p, 9) + 0.6, 0, 1);
  return (
    <Stage bg="#c98a5a" push={0.07} origin={[700, 1200]} text={<g><Title y={300} max={120} k={a} fill={PAPER} rot={-2}>¡A LA BAYONETA!</Title><Chrono a={5} b={8} t={t} /></g>}>
      <Desert t={t} kind="dawn" h={1100} />
      <Bags x={620} y={1080} n={9} />
      {Array.from({ length: 4 }).map((_, i) => <Soldier key={i} x={80 + i * 150 + go * 160} y={1360 + (i % 2) * 50} s={0.62} side="cl" pose="charge" v={i} walk={Math.sin(t * 9 + i) * 0.8} />)}
      <SmokeBank t={t} y={1000} op={0.35} />
    </Stage>
  );
};

/* l09 Saltan las trincheras, entran a los fuertes... y la lucha se vuelve cuerpo a cuerpo. */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 12) - 0.1, 9);
  const j = tw(t, wt(p, 0) - 0.1, wt(p, 2) + 0.3, 0, 1);
  const smoke = tw(t, wt(p, 7), wt(p, 10), 0.2, 0.9);
  return (
    <Stage bg="#c98a5a" push={0.06} origin={[540, 1100]} text={<g><Title y={300} max={120} k={a} fill={RED} rot={-2}>CUERPO A CUERPO</Title><Chrono a={8} b={12} t={t} /></g>}>
      <Desert t={t} kind="dawn" h={1100} />
      <Fort x={600} y={1150} s={1.2} t={t} flag="pe" />
      <Sil id="b9" col="#1a1418">
        <Soldier x={260 + j * 120} y={1300 - Math.sin(j * Math.PI) * 160} s={0.6} side="cl" pose="charge" />
        <Soldier x={120 + j * 120} y={1340 - Math.sin(Math.max(0, j - 0.2) * Math.PI) * 120} s={0.6} side="cl" pose="charge" v={1} />
        <Soldier x={860} y={1060} s={0.55} side="pe" pose="aim" flip />
      </Sil>
      <SmokeBank t={t} y={950} op={smoke} />
    </Stage>
  );
};

/* l10 Uno a uno, los fuertes exteriores caen en manos chilenas. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const u1 = tw(t, wt(p, 0), wt(p, 0) + 0.8, 0, 1), u2 = tw(t, wt(p, 2), wt(p, 2) + 0.8, 0, 1);
  return (
    <Stage bg="#8fc3e6" push={0.04} origin={[540, 1100]} text={<g><Title y={300} max={110} k={a} fill={PAPER} rot={-2}>CAEN LOS FUERTES</Title><Chrono a={12} b={18} t={t} /></g>}>
      <Desert t={t} kind="day" h={1050} />
      <Fort x={300} y={1080} s={0.8} t={t} flag={u1 > 0.5 ? 'cl' : 'pe'} flagUp={u1 > 0.5 ? (u1 - 0.5) * 2 : 1 - u1 * 2} label="ESTE" />
      <Fort x={780} y={1260} s={0.8} t={t} flag={u2 > 0.5 ? 'cl' : 'pe'} flagUp={u2 > 0.5 ? (u2 - 0.5) * 2 : 1 - u2 * 2} label="CIUDADELA" />
    </Stage>
  );
};

/* l11 Al norte, junto al mar, el Lautaro avanza sobre San José, Santa Rosa y Dos de Mayo. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  return (
    <Stage bg="#e9dbb8" push={0.03} origin={[400, 600]} text={<Chrono a={18} b={22} t={t} />}>
      <AsaltoMap t={t} k4={1} k3={1} kl={tw(t, wt(p, 5), wt(p, 8), 0, 1)} kb={0} fall={1} north={tw(t, wt(p, 11), wt(p, 18) + 0.3, 0, 1)} />
    </Stage>
  );
};

/* l12 El plan de Lagos era esperar al Buin antes de subir al Morro. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9), b = usePop(wt(p, 7) - 0.1, 9);
  return (
    <Stage bg="#e9dbb8" push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={130} k={a} fill={RED} rot={-2}>ESPERAR</Title>
        <Pill x={540} y={440} k={b} txt="AL BUIN" fs={60} fill={GOLD} />
        <Chrono a={22} b={26} t={t} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#e9dbb8" />
      <Scroll x={540} y={980} w={900} h={640} rot={-2}>
        <T y={-200} fs={50} family="Georgia, serif" weight={700}>PLAN DE ASALTO</T>
        {['1. TOMAR FUERTES ESTE Y CIUDADELA', '2. ESPERAR AL BUIN', '3. SUBIR AL MORRO'].map((s, i) => <T key={i} x={-320} y={-90 + i * 110} fs={38} anchor="start" family="Georgia, serif" fill={i === 1 ? RED : C.ink}>{s}</T>)}
        <path d="M -390 -110 l 20 24 l 40 -50" stroke="#2a6a3a" strokeWidth={10} fill="none" strokeLinecap="round" />
      </Scroll>
    </Stage>
  );
};

/* l13 Pero los soldados, en plena carrera, no quisieron detenerse. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const dx = (t * 160) % 260;
  return (
    <Stage bg="#c98a5a" push={0.07} origin={[540, 1200]} text={<g><Title y={300} max={110} k={a} fill={PAPER} rot={-2}>NO SE DETIENEN</Title><Chrono a={26} b={28} t={t} /></g>}>
      <Desert t={t} kind="dawn" h={1100} />
      {Array.from({ length: 6 }).map((_, i) => <Soldier key={i} x={-160 + i * 260 + dx} y={1340 + (i % 2) * 40} s={0.56} side="cl" pose="charge" v={i} walk={Math.sin(t * 10 + i) * 0.8} />)}
      {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={-220 + i * 260 + dx} cy={1350 + (i % 2) * 40} rx={60} ry={14} fill={SAND2} opacity={0.6} />)}
    </Stage>
  );
};

/* l14 Y según la tradición, alguien gritó: «¡Al Morro, muchachos!». */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 12) - 0.1, 12), b = usePop(wt(p, 1) - 0.1, 9);
  const shake = t > wt(p, 12) ? Math.sin(t * 60) * 4 * Math.max(0, 1 - (t - wt(p, 12)) * 1.5) : 0;
  return (
    <Stage bg="#b8452f" push={0.08} origin={[540, 900]} text={
      <g transform={`translate(${shake} 0)`}>
        <Pill x={540} y={300} k={b} txt="SEGÚN LA TRADICIÓN" fs={50} fill={PAPER} />
        <Title y={520} max={140} k={a} fill={GOLD} rot={-3}>¡AL MORRO,</Title>
        <Title y={680} max={140} k={a} fill={GOLD} rot={-3}>MUCHACHOS!</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#b8452f" />
      {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M 540 1000 L ${540 + Math.cos(i * 0.39) * 1400} ${1000 + Math.sin(i * 0.39) * 1400} L ${540 + Math.cos(i * 0.39 + 0.18) * 1400} ${1000 + Math.sin(i * 0.39 + 0.18) * 1400} Z`} fill="#c95a3a" />)}
      <Soldier x={540} y={1360} s={0.85} side="cl" pose="cheer" face="proud" />
    </Stage>
  );
};

/* l15 Cientos de hombres comenzaron a trepar la ladera, bajo el fuego de cañones y fusiles. */
const S15: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9);
  const c = tw(t, 0, 4.5, 0, 1);
  return (
    <Stage bg="#c98a5a" push={0.05} origin={[700, 900]} text={<g><Title y={300} max={110} k={a} fill={PAPER} rot={-2}>A TREPAR</Title><Chrono a={30} b={33} t={t} /></g>}>
      <Sky kind="dawn" t={t} />
      <Morro t={t} flag="pe" top={700} />
      {[wt(p, 10), wt(p, 12), wt(p, 13), wt(p, 14)].map((s, i) => <Flash key={i} x={380 + i * 70} y={680} t={t} at={s} s={0.45} />)}
      {Array.from({ length: 6 }).map((_, i) => {
        const k = Math.min(1, c + i * 0.05);
        const x = 1040 - i * 50 - k * 150, y = 1320 - i * 20 - k * 120;
        return <Soldier key={i} x={x} y={y} s={0.36} side="cl" pose="charge" flip v={i} rot={-14} walk={Math.sin(t * 8 + i) * 0.6} />;
      })}
      <SmokeBank t={t} y={700} op={0.35} />
    </Stage>
  );
};

/* l16 Venían de marchar toda la noche. Subían agotados, con la bayoneta calada. */
const S16: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 7) - 0.1, 9), b = usePop(wt(p, 10) - 0.1, 9);
  return (
    <Stage bg="#c98a5a" push={0.08} origin={[540, 1100]} text={
      <g>
        <Title y={300} max={130} k={a} fill={PAPER} rot={-2}>AGOTADOS</Title>
        <Pill x={540} y={440} k={b} txt="BAYONETA CALADA" fs={56} fill={GOLD} />
        <Chrono a={33} b={37} t={t} />
      </g>
    }>
      <Sky kind="dawn" t={t} />
      <path d="M 0 1500 L 1080 900 L 1080 1920 L 0 1920 Z" fill="#7a5a3e" stroke={C.ink} strokeWidth={9} />
      <Soldier x={480} y={1290 + Math.sin(t * 3) * 6} s={0.95} side="cl" pose="charge" flip rot={-18} face="pain" walk={Math.sin(t * 3) * 0.5} />
      {[0, 1, 2].map((i) => <circle key={i} cx={430 - i * 30} cy={760 + ((t * 40 + i * 30) % 90)} r={7} fill="#bfe3ff" opacity={0.7} />)}
    </Stage>
  );
};

/* l17 En la cima, Bolognesi intentó hacer estallar las últimas minas... pero no funcionaron. */
const S17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 11) - 0.1, 9), b = usePop(wt(p, 3) - 0.1, 9);
  const press = tw(t, wt(p, 5), wt(p, 6), 0, 1);
  const fail = t > wt(p, 10);
  return (
    <Stage bg="#2a2328" push={0.05} origin={[540, 1100]} text={
      <g>
        <Pill x={540} y={300} k={b} txt="ÚLTIMAS MINAS" fs={58} fill={GOLD} />
        <Title y={460} max={130} k={a} fill={RED} rot={-2}>NO FUNCIONARON</Title>
        <Chrono a={37} b={41} t={t} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a2328" />
      <rect y={1150} width={1080} height={770} fill="#4a3a2e" />
      <g transform="translate(300 1150)">
        <rect x={-120} y={-160} width={240} height={160} rx={14} fill="#6a4a2a" stroke={C.ink} strokeWidth={8} />
        <rect x={-14} y={-260 + press * 80} width={28} height={110} fill="#8a8f96" stroke={C.ink} strokeWidth={6} />
        <rect x={-90} y={-280 + press * 80} width={180} height={30} rx={10} fill="#8a8f96" stroke={C.ink} strokeWidth={6} />
      </g>
      <path d="M 420 1100 Q 600 1060 640 1200 T 860 1260" stroke="#c9752a" strokeWidth={6} fill="none" strokeDasharray="14 10" />
      <Mine x={880} y={1280} s={1.2} wire={0} />
      {fail && <g transform="translate(880 1100)" opacity={Math.min(1, (t - wt(p, 10)) * 3)}><circle r={70} fill="none" stroke={RED} strokeWidth={12} /><path d="M -50 -50 L 50 50" stroke={RED} strokeWidth={12} /></g>}
      {t > wt(p, 10) && t < wt(p, 10) + 0.8 && <T x={880} y={980} fs={60} fill={PAPER}>...</T>}
    </Stage>
  );
};

/* l18 Sobre la meseta del Morro se libró el combate final, alrededor de los cañones. */
const S18: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 8) - 0.1, 9);
  return (
    <Stage bg="#3a2a2a" push={0.06} origin={[540, 1000]} text={<g><Title y={300} max={120} k={a} fill={PAPER} rot={-2}>COMBATE FINAL</Title><Chrono a={41} b={45} t={t} /></g>}>
      <Sky kind="dawn" t={t} />
      <rect y={1050} width={1080} height={870} fill="#7a5a3e" />
      <Bags x={150} y={1010} n={17} />
      <Cannon x={540} y={1020} s={1.3} dir={1} />
      <Sil id="b18" col="#160f12">
        <Soldier x={250} y={1300} s={0.6} side="cl" pose="charge" />
        <Soldier x={830} y={1290} s={0.6} side="pe" pose="charge" flip />
        <Soldier x={120} y={1360} s={0.55} side="cl" pose="charge" v={1} />
        <Soldier x={960} y={1350} s={0.55} side="pe" pose="aim" flip />
      </Sil>
      {[wt(p, 0), wt(p, 4), wt(p, 9), wt(p, 12)].map((s, i) => <Flash key={i} x={300 + i * 160} y={1050} t={t} at={s} s={0.6} />)}
      <SmokeBank t={t} y={1080} op={0.8} />
    </Stage>
  );
};

/* l19 Bolognesi murió combatiendo, junto a varios oficiales, entre ellos Juan Guillermo Moore. */
const S19: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.1, 9), b = usePop(wt(p, 13) - 0.1, 9);
  return (
    <Stage bg="#1e1a20" push={0.04} origin={[540, 1100]} text={
      <g>
        <Title y={300} max={110} k={a} fill={PAPER} rot={-2}>FRANCISCO BOLOGNESI</Title>
        <Pill x={540} y={440} k={b} txt="Y EL COMANDANTE JUAN G. MOORE" fs={42} fill={GOLD} />
        <Chrono a={45} b={49} t={t} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#1e1a20" />
      <rect y={1150} width={1080} height={770} fill="#3a2e28" />
      <SmokeBank t={t} y={1050} op={0.25} />
      <Kepi x={540} y={1190} s={1.4} />
      <Candle x={330} y={1260} s={1} t={t} />
      <Candle x={750} y={1260} s={1} t={t} i={2} />
    </Stage>
  );
};

/* l20 Una leyenda peruana cuenta que Alfonso Ugarte se lanzó a caballo desde el Morro... */
const S20: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 7) - 0.1, 9);
  const r = tw(t, wt(p, 10), wt(p, 15), 0, 1);
  return (
    <Stage bg="#6b5640" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={140} k={a} fill={PAPER} rot={-2}>LEYENDA</Title>
        <Pill x={540} y={420} k={b} txt="CORONEL ALFONSO UGARTE" fs={46} fill={GOLD} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#6b5640" />
      <rect x={90} y={520} width={900} height={840} fill="#e6d4ac" stroke="#3a2a1a" strokeWidth={14} />
      <g opacity={0.55}>
        <path d="M 90 1360 L 90 960 Q 300 940 480 980 L 520 1360 Z" fill="#8a6a48" />
        <path d="M 520 1360 L 480 980 L 990 1000 L 990 1360 Z" fill="#b3c9d4" />
        <Rider x={330 + r * 90} y={975 + r * r * 200} s={1.15} rot={r * 25} />
      </g>
      {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={90 + rnd(i) * 900} cy={520 + rnd(i + 9) * 840} r={2 + rnd(i + 3) * 4} fill="#3a2a1a" opacity={0.25} />)}
    </Stage>
  );
};

/* l21 Los historiadores aún discuten si eso ocurrió realmente. */
const S21: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const q = usePop(wt(p, 6) - 0.1, 9);
  return (
    <Stage bg="#6b5640" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={110} k={a} fill={PAPER} rot={-2}>¿OCURRIÓ REALMENTE?</Title>
        <Bubble x={760} y={700} k={q} txt="?" w={110} fs={90} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#6b5640" />
      {Array.from({ length: 3 }).map((_, i) => (
        <g key={i} transform={`translate(${240 + i * 300} 1100) rotate(${(i - 1) * 6})`}>
          <rect x={-110} y={-150} width={220} height={290} fill="#efe3c8" stroke={C.ink} strokeWidth={6} />
          {Array.from({ length: 6 }).map((_, k) => <rect key={k} x={-80} y={-110 + k * 38} width={120 + rnd(i * 7 + k) * 40} height={12} fill="#a8987a" />)}
        </g>
      ))}
      <g transform={`translate(540 ${1000 + Math.sin(t * 2) * 6})`}>
        <circle r={90} fill="#cfe3f0" fillOpacity={0.35} stroke={C.ink} strokeWidth={12} />
        <path d="M 64 64 L 160 160" stroke={C.ink} strokeWidth={26} strokeLinecap="round" />
      </g>
    </Stage>
  );
};

/* l22 Pero se convirtió en uno de los grandes símbolos del heroísmo peruano. */
const S22: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 8) - 0.1, 9);
  return (
    <Stage bg="#5a1a1e" push={0.04} origin={[540, 1000]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>SÍMBOLO DE HEROÍSMO</Title>}>
      <rect width={1080} height={1920} fill="#5a1a1e" />
      <circle cx={540} cy={900} r={380} fill="#7a2a2e" />
      <Flag x={420} y={1250} s={1.3} t={t} kind="pe" pole={520} />
    </Stage>
  );
};

/* l23 Finalmente, la bandera chilena flameó en lo alto del Morro, frente al mar. */
const S23: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  const up = tw(t, wt(p, 1), wt(p, 4) + 0.4, 0, 1);
  return (
    <Stage bg="#8fc3e6" push={0.05} origin={[470, 800]} text={<g><Title y={280} max={110} k={a} fill={PAPER} rot={-2}>LA BANDERA CHILENA</Title><Chrono a={50} b={55} t={t} d={2} /></g>}>
      <Sky kind="day" t={t} />
      <Morro t={t} flag="cl" flagUp={up} top={820} />
      <SmokeBank t={t} y={760} op={0.3} />
    </Stage>
  );
};

/* l24 En la bahía, la tripulación del monitor Manco Cápac hundió su propio buque. */
const S24: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 8) - 0.1, 9), b = usePop(wt(p, 10) - 0.1, 9);
  const sink = tw(t, wt(p, 10), wt(p, 20) + 0.5, 0, 1);
  return (
    <Stage bg="#8fc3e6" push={0.04} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>MANCO CÁPAC</Title>
        <Pill x={540} y={420} k={b} txt="HUNDIDO POR SU TRIPULACIÓN" fs={44} fill={GOLD} />
      </g>
    }>
      <Sky kind="day" t={t} />
      <path d="M 700 1000 Q 820 760 1080 740 L 1080 1100 L 700 1100 Z" fill="#7a5a3e" stroke={C.ink} strokeWidth={8} />
      <rect y={1050} width={1080} height={870} fill="#2d5c7c" />
      <Monitor x={440} y={1050} s={1.1} sink={sink} t={t} />
      <rect y={1060} width={1080} height={860} fill="#2d5c7c" opacity={0.85} />
      <Waves y={1050} t={t} />
      {[0, 1].map((i) => <path key={i} d={`M ${200 + i * 160} ${1150 + i * 30} q 30 -20 60 0`} stroke="#5a4030" strokeWidth={10} fill="none" opacity={sink > 0.4 ? 1 : 0} />)}
    </Stage>
  );
};

/* l25 La fase final del asalto había durado apenas cincuenta y cinco minutos. */
const S25: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 8) - 0.1, 12);
  const m = tw(t, 0.1, wt(p, 10) + 0.2, 0, 55);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 900]} text={<g><Title y={1240} max={140} k={a} fill={GOLD} rot={-2}>55 MINUTOS</Title><Pill x={540} y={300} k={1} txt="FASE FINAL DEL ASALTO" fs={50} fill={PAPER} /></g>}>
      <rect width={1080} height={1920} fill={NIGHT} />
      <Clock x={540} y={820} s={2.4} min={m} />
    </Stage>
  );
};

/* l26 Pero el precio fue enorme. */
const S26: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9);
  return (
    <Stage bg="#1a1618" push={0.06} origin={[540, 1100]} text={<Title y={300} max={130} k={a} fill={PAPER} rot={-2}>EL PRECIO</Title>}>
      <rect width={1080} height={1920} fill="#1a1618" />
      <Sky kind="dusk" t={t} stars={false} />
      <rect width={1080} height={1920} fill="#1a1618" opacity={0.55} />
      <rect y={1200} width={1080} height={720} fill="#2a2224" />
      <SmokeBank t={t} y={1050} op={0.3} />
      {Array.from({ length: 7 }).map((_, i) => <Candle key={i} x={140 + i * 135} y={1320 + (i % 2) * 30} s={0.6} t={t} i={i} />)}
    </Stage>
  );
};

/* l27 Chile tuvo unos ciento veinte muertos y más de trescientos heridos. */
const S27: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9);
  const n1 = Math.round(tw(t, wt(p, 3) - 0.1, wt(p, 5), 0, 120)), n2 = Math.round(tw(t, wt(p, 9) - 0.1, wt(p, 10), 0, 300));
  return (
    <Stage bg="#1a1618" push={0.03} origin={[540, 900]} text={<Title y={300} max={130} k={a} fill={PAPER} rot={-2}>CHILE</Title>}>
      <rect width={1080} height={1920} fill="#1a1618" />
      <Flag x={420} y={760} s={0.6} t={t} kind="cl" pole={300} />
      <T x={540} y={980} fs={150} fill={PAPER}>{`~${n1}`}</T>
      <T x={540} y={1050} fs={50} fill={GOLD}>MUERTOS</T>
      <T x={540} y={1240} fs={120} fill={PAPER} op={n2 > 0 ? 1 : 0}>{`+${n2}`}</T>
      <T x={540} y={1310} fs={50} fill={GOLD} op={n2 > 0 ? 1 : 0}>HERIDOS</T>
    </Stage>
  );
};

/* l28 Del lado peruano, las cifras varían: entre setecientos y mil muertos, y más de mil prisioneros. */
const S28: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 4) - 0.1, 9);
  const k1 = popLite(t, wt(p, 10) - 0.1), k2 = popLite(t, wt(p, 17) - 0.1);
  return (
    <Stage bg="#1a1618" push={0.03} origin={[540, 900]} text={
      <g>
        <Title y={300} max={130} k={a} fill={PAPER} rot={-2}>PERÚ</Title>
        <Pill x={540} y={440} k={b} txt="LAS CIFRAS VARÍAN" fs={50} fill={RED} col="#fff" />
      </g>
    }>
      <rect width={1080} height={1920} fill="#1a1618" />
      <Flag x={420} y={800} s={0.6} t={t} kind="pe" pole={300} />
      <g opacity={Math.min(1, k1)}><T x={540} y={1010} fs={130} fill={PAPER}>700 – 1.000</T><T x={540} y={1080} fs={50} fill={GOLD}>MUERTOS</T></g>
      <g opacity={Math.min(1, k2)}><T x={540} y={1250} fs={120} fill={PAPER}>+1.000</T><T x={540} y={1320} fs={50} fill={GOLD}>PRISIONEROS</T></g>
    </Stage>
  );
};

/* l29 Con Arica en su poder, Chile aseguró un puerto clave en el norte... y la guerra cambió de rumbo. */
const S29: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 8) - 0.1, 9), b = usePop(wt(p, 15) - 0.1, 9);
  return (
    <Stage bg="#e9dbb8" push={0.04} origin={[400, 900]} text={
      <g>
        <Title y={280} max={120} k={a} fill={C.ink} rot={-2}>PUERTO CLAVE</Title>
        <Pill x={540} y={420} k={b} txt="LA GUERRA CAMBIA DE RUMBO" fs={46} fill={GOLD} />
      </g>
    }>
      <g transform="translate(0 -120)">
        <MapArica t={t} tacna>
          <circle cx={430} cy={1060} r={130 + Math.sin(t * 4) * 10} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="18 12" />
          <Flag x={470} y={1000} s={0.4} t={t} kind="cl" pole={260} />
        </MapArica>
      </g>
    </Stage>
  );
};

/* l30 Para los aliados, fue un golpe durísimo. */
const S30: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 12);
  const sh = t > wt(p, 5) ? Math.sin(t * 50) * 10 * Math.max(0, 1 - (t - wt(p, 5)) * 2) : 0;
  return (
    <Stage bg="#2a1a1e" push={0.06} origin={[540, 1000]} text={<g transform={`translate(${sh} 0)`}><Title y={340} max={120} k={a} fill={RED} rot={-3}>GOLPE DURÍSIMO</Title></g>}>
      <rect width={1080} height={1920} fill="#2a1a1e" />
      <g transform={`translate(${sh} 0)`}>
        <Flag x={300} y={1300} s={1} t={t} kind="pe" pole={500} up={1 - tw(t, wt(p, 5), wt(p, 6) + 0.6, 0, 0.7)} />
        <g transform="translate(640 1300)">
          <rect x={-6} y={-510} width={12} height={510} fill="#5a4030" stroke={C.ink} strokeWidth={4} />
          {(() => { const y0 = -500 + tw(t, wt(p, 5), wt(p, 6) + 0.6, 0, 0.7) * 370; return (
            <g>
              <rect x={0} y={y0} width={240} height={50} fill="#d52b1e" stroke={C.ink} strokeWidth={4} />
              <rect x={0} y={y0 + 50} width={240} height={50} fill="#f9e300" stroke={C.ink} strokeWidth={4} />
              <rect x={0} y={y0 + 100} width={240} height={50} fill="#007934" stroke={C.ink} strokeWidth={4} />
            </g>
          ); })()}
        </g>
      </g>
    </Stage>
  );
};

/* l31 Hoy, cada siete de junio, dos países recuerdan esta batalla. */
const S31: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 5) - 0.1, 9);
  return (
    <Stage bg="#2a3157" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={130} k={a} fill={PAPER} rot={-2}>7 DE JUNIO</Title>
        <Pill x={540} y={440} k={b} txt="DOS PAÍSES · UNA FECHA" fs={52} fill={GOLD} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a3157" />
      <g transform="translate(540 960)">
        <rect x={-260} y={-280} width={520} height={560} rx={30} fill={PAPER} stroke={C.ink} strokeWidth={10} />
        <rect x={-260} y={-280} width={520} height={150} rx={30} fill={RED} stroke={C.ink} strokeWidth={10} />
        <T y={-180} fs={70} fill="#fff">JUNIO</T>
        <T y={150} fs={300} fill={C.ink}>7</T>
      </g>
    </Stage>
  );
};

/* l32 En Chile, el Día de la Infantería. En el Perú, el Día de la Bandera, en honor a Bolognesi y sus hombres. */
const S32: React.FC<SP> = (p) => {
  const { t } = useT();
  const k1 = usePop(wt(p, 1) - 0.1, 9), k2 = usePop(wt(p, 8) - 0.1, 9);
  return (
    <Stage bg="#e9dbb8" push={0.03} origin={[540, 1000]} text={
      <g>
        <Pill x={540} y={300} k={k1} txt="CHILE · DÍA DE LA INFANTERÍA" fs={46} fill="#1f3a8a" col="#fff" />
        <Pill x={540} y={410} k={k2} txt="PERÚ · DÍA DE LA BANDERA" fs={46} fill={RED} col="#fff" />
      </g>
    }>
      <rect width={1080} height={1920} fill="#e9dbb8" />
      {k1 > 0 && <g transform={`translate(260 1250) scale(${k1})`}><Flag x={0} y={0} t={t} kind="cl" pole={600} /><Soldier x={-90} y={60} s={0.5} side="cl" pose="stand" /></g>}
      {k2 > 0 && <g transform={`translate(640 1250) scale(${k2})`}><Flag x={0} y={0} t={t} kind="pe" pole={600} /><Soldier x={330} y={60} s={0.5} side="pe" pose="stand" flip /></g>}
    </Stage>
  );
};

/* l33 Una misma roca... dos memorias. Y miles de soldados que no volvieron a casa. */
const S33: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 3) - 0.1, 9);
  const c = tw(t, wt(p, 5), wt(p, 13), 0, 1);
  return (
    <Stage bg="#2a2440" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>UNA MISMA ROCA</Title>
        <Title y={420} max={110} k={b} fill={GOLD} rot={1}>DOS MEMORIAS</Title>
      </g>
    }>
      <Sky kind="dusk" t={t} stars={false} />
      <Morro t={t} flag={null} top={860} forts={false} />
      <g opacity={c}>{Array.from({ length: 9 }).map((_, i) => <Candle key={i} x={340 + i * 60} y={850} s={0.3} t={t} i={i} />)}</g>
      <rect width={1080} height={1920} fill={NIGHT} opacity={c * 0.25} />
    </Stage>
  );
};

/* l34 ¿Qué otra batalla de la Guerra del Pacífico quieres que contemos? Déjalo en los comentarios y síguenos. */
const S34: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9);
  const bub = usePop(wt(p, 11) - 0.1, 9);
  const tag = usePop(wt(p, 16) - 0.1, 12);
  return (
    <Stage bg="#2a3157" push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={110} k={a} fill={PAPER} rot={-2}>¿QUÉ OTRA BATALLA?</Title>
        <Bubble x={700} y={1180} k={bub} txt="¡COMENTA!" w={250} fs={56} />
        <Tag k={tag} />
      </g>
    }>
      <Sky kind="dawn" t={t} />
      <Morro t={t} flag="cl" top={880} dark={0.25} />
    </Stage>
  );
};

export const HC09: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34]} duration={HC09_DURATION} />;

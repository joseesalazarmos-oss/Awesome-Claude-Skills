import React from 'react';
import timeline from './hc08_timeline.json';
import { C, OText, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Person, Pill, rnd } from './HC01';
import { Sil } from './HP';
import {
  SAND, SAND2, ROCK, SEA, PAPER, RED, GOLD, NIGHT, T, Soldier, Sky, Waves, Flag, Puff, Boom, Cannon, Fort, Morro, MapArica, MapFort,
  Arrow, ArrowDefs, Mine, Scroll, Fire, Tag, Clock,
} from './AR';

/* Chile Contado · El asalto al Morro de Arica · Parte 1: «La fortaleza imposible» */
const LINES = timeline.lines as Line[];
export const HC08_DURATION = shortDuration(timeline);

const Desert: React.FC<{ t: number; kind?: 'night' | 'dawn' | 'day' | 'dusk'; h?: number }> = ({ t, kind = 'day', h = 1250 }) => (
  <g>
    <Sky kind={kind} t={t} />
    <path d={`M 0 ${h - 120} L 220 ${h - 200} L 420 ${h - 150} L 700 ${h - 230} L 1080 ${h - 140} V ${h} H 0 Z`} fill={kind === 'night' ? '#2a2a3a' : '#c9a066'} opacity={0.7} />
    <rect y={h} width={1080} height={1920 - h} fill={kind === 'night' ? '#2b2a2e' : SAND} />
    {Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={rnd(i) * 1080} cy={h + 30 + rnd(i + 4) * 500} rx={40 + rnd(i + 1) * 60} ry={8} fill={kind === 'night' ? '#222126' : SAND2} opacity={0.6} />)}
  </g>
);

/* l01 Un peñón de casi 140 metros, cortado a pique sobre el océano Pacífico. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  const h = tw(t, wt(p, 3), wt(p, 6) + 0.3, 0, 1);
  return (
    <Stage bg="#2a3157" push={0.06} origin={[300, 1000]} text={<Title y={300} max={130} k={a} fill={PAPER} rot={-2}>~140 METROS</Title>}>
      <Sky kind="dawn" t={t} />
      <Morro t={t} flag={null} forts={false} />
      <line x1={110} x2={110} y1={1390} y2={1390 - 630 * h} stroke={PAPER} strokeWidth={8} />
      <path d={`M 90 ${1410 - 630 * h} L 110 ${1390 - 630 * h} L 130 ${1410 - 630 * h}`} stroke={PAPER} strokeWidth={8} fill="none" />
    </Stage>
  );
};

/* l02 Minas, cañones, y cerca de dos mil defensores dispuestos a morir. Parecía imposible de tomar. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const it = [wt(p, 0), wt(p, 1), wt(p, 5)].map((w) => popLite(t, w - 0.1));
  const a = usePop(wt(p, 12) - 0.1, 9);
  return (
    <Stage bg="#2a3157" push={0.05} origin={[540, 1000]} text={<Title y={300} max={120} k={a} fill={RED} rot={-2}>¿IMPOSIBLE?</Title>}>
      <Sky kind="dawn" t={t} />
      <Morro t={t} flag="pe" dark={0.25} />
      {it[0] > 0 && <g transform={`translate(840 1250) scale(${Math.min(1, it[0])})`}><Mine x={0} y={0} s={1.2} /><T y={-80} fs={46} fill={PAPER}>MINAS</T></g>}
      {it[1] > 0 && <g transform={`translate(800 700) scale(${Math.min(1, it[1])})`}><Cannon x={0} y={0} s={0.9} /><T x={40} y={-120} fs={46} fill={PAPER}>CAÑONES</T></g>}
      {it[2] > 0 && <Pill x={540} y={440} k={Math.min(1, it[2])} txt="~2.000 DEFENSORES" fs={52} fill={GOLD} />}
    </Stage>
  );
};

/* l03 Esto es Chile Contado. Hoy: el asalto y toma del Morro de Arica. Primera parte. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 6) - 0.1, 9), c = usePop(wt(p, 13) - 0.1, 10);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 900]} text={
      <g>
        <Title y={360} max={130} k={a} fill={PAPER} rot={-2}>CHILE CONTADO</Title>
        <Title y={520} max={92} k={b} fill={GOLD} rot={1}>EL MORRO DE ARICA</Title>
        <Pill x={540} y={660} k={c} txt="PARTE 1" fs={64} fill={RED} col="#fff" />
      </g>
    }>
      <Sky kind="dusk" t={t} />
      <Morro t={t} flag={null} top={900} dark={0.45} />
    </Stage>
  );
};

/* l04 1880. Chile está en guerra con el Perú y Bolivia: la Guerra del Pacífico. */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 13) - 0.1, 9);
  const f = [wt(p, 3), wt(p, 9), wt(p, 11)].map((w) => popLite(t, w - 0.1));
  return (
    <Stage bg="#e9dbb8" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={150} k={a} fill={PAPER} rot={-2}>1880</Title>
        <Pill x={540} y={440} k={b} txt="GUERRA DEL PACÍFICO" fs={58} fill={GOLD} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#e9dbb8" />
      {f[0] > 0 && <g transform={`translate(270 1180) scale(${Math.min(1, f[0])})`}><Flag x={0} y={0} t={t} kind="cl" pole={420} /><T x={110} y={60} fs={50}>CHILE</T></g>}
      <T x={540} y={980} fs={90} fill={RED}>VS</T>
      {f[1] > 0 && <g transform={`translate(640 1000) scale(${Math.min(1, f[1]) * 0.8})`}><Flag x={0} y={0} t={t} kind="pe" pole={300} /><T x={110} y={60} fs={56}>PERÚ</T></g>}
      {f[2] > 0 && (
        <g transform={`translate(640 1290) scale(${Math.min(1, f[2]) * 0.8})`}>
          <rect x={-6} y={-310} width={12} height={310} fill="#5a4030" stroke={C.ink} strokeWidth={4} />
          <rect x={0} y={-300} width={240} height={50} fill="#d52b1e" stroke={C.ink} strokeWidth={4} />
          <rect x={0} y={-250} width={240} height={50} fill="#f9e300" stroke={C.ink} strokeWidth={4} />
          <rect x={0} y={-200} width={240} height={50} fill="#007934" stroke={C.ink} strokeWidth={4} />
          <T x={110} y={60} fs={56}>BOLIVIA</T>
        </g>
      )}
    </Stage>
  );
};

/* l05 El 26 de mayo, el ejército chileno derrota a los aliados cerca de Tacna, en la batalla del Alto de la Alianza. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 16) - 0.1, 9);
  return (
    <Stage bg={SAND} push={0.05} origin={[540, 1200]} text={
      <g>
        <Title y={280} max={130} k={a} fill={PAPER} rot={-2}>26 DE MAYO</Title>
        <Pill x={540} y={420} k={b} txt="ALTO DE LA ALIANZA" fs={56} fill={GOLD} />
      </g>
    }>
      <Desert t={t} kind="day" />
      {Array.from({ length: 6 }).map((_, i) => <Puff key={i} x={160 + i * 160} y={1000} t={(t + i * 0.6) % 3} at={0} s={1.4} />)}
      {[0, 1, 2, 3].map((i) => <Soldier key={i} x={200 + i * 210} y={1460 - (i % 2) * 40} s={0.62} side="cl" pose={i === 1 ? 'cheer' : 'march'} v={i} walk={Math.sin(t * 7 + i)} />)}
      <Flag x={420} y={1150} t={t} kind="cl" s={0.9} pole={360} />
    </Stage>
  );
};

/* l06 Pero para seguir avanzando, necesitaba un puerto. Y el más cercano era Arica. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9), b = usePop(wt(p, 12) - 0.1, 9);
  const ar = tw(t, wt(p, 7), wt(p, 12), 0, 1);
  return (
    <Stage bg="#e9dbb8" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={120} k={a} fill={PAPER} rot={-2}>UN PUERTO</Title>
        <Pill x={540} y={440} k={b} txt="ARICA" fs={70} fill={GOLD} />
      </g>
    }>
      <MapArica t={t}>
        <ArrowDefs col={RED} />
        <Arrow d="M 960 560 Q 760 760 480 1020" k={ar} col={RED} len={800} />
      </MapArica>
    </Stage>
  );
};

/* l07 Un puerto profundo, conectado por tren con Tacna... y protegido por un gigante de roca: el Morro. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 14) - 0.1, 9);
  const tx = tw(t, 0, wt(p, 7) + 0.5, 1300, 640);
  return (
    <Stage bg="#8fc3e6" push={0.05} origin={[300, 1000]} text={<Title y={300} max={130} k={a} fill={PAPER} rot={-2}>EL MORRO</Title>}>
      <Sky kind="day" t={t} />
      <Morro t={t} flag={null} forts={false} top={900} />
      <rect x={560} y={1290} width={520} height={14} fill="#4a3624" />
      <g transform={`translate(${tx} 1290)`}>
        <rect x={0} y={-90} width={130} height={80} rx={10} fill="#2c2f33" stroke={C.ink} strokeWidth={6} />
        <rect x={20} y={-150} width={30} height={60} fill="#2c2f33" stroke={C.ink} strokeWidth={5} />
        <circle cx={30} cy={-4} r={18} fill="#555" stroke={C.ink} strokeWidth={4} /><circle cx={100} cy={-4} r={18} fill="#555" stroke={C.ink} strokeWidth={4} />
        <rect x={140} y={-70} width={120} height={60} fill="#7a4a2a" stroke={C.ink} strokeWidth={5} />
        <Puff x={35} y={-170} t={(t % 2)} at={0} s={0.7} />
      </g>
      <g transform="translate(100 1500)"><path d="M -60 0 L 80 0 L 60 40 L -50 40 Z" fill="#5a4030" stroke={C.ink} strokeWidth={5} /><rect x={0} y={-120} width={8} height={120} fill="#5a4030" /></g>
    </Stage>
  );
};

/* l08 Por el oeste, el Morro cae vertical al mar. Por el este y el norte, lo rodeaban fuertes, trincheras y baterías de cañones. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 10) - 0.1, 9);
  const f = [wt(p, 17), wt(p, 18), wt(p, 20)].map((w) => popLite(t, w - 0.1));
  return (
    <Stage bg="#8fc3e6" push={0.04} origin={[540, 1000]} text={
      <g>
        <Pill x={300} y={300} k={a} txt="← OESTE: MAR" fs={50} fill={PAPER} />
        <Pill x={740} y={430} k={b} txt="ESTE Y NORTE →" fs={50} fill={GOLD} />
      </g>
    }>
      <Sky kind="day" t={t} />
      <Morro t={t} flag="pe" top={820} />
      {f[0] > 0 && <Fort x={900} y={1180} s={0.55 * Math.min(1, f[0])} t={t} flag="pe" />}
      {f[1] > 0 && <path d={`M 700 1300 q 60 -30 120 0 t 120 0 t 120 0`} stroke="#6b4a2a" strokeWidth={22} fill="none" opacity={Math.min(1, f[1])} />}
      {f[2] > 0 && <g transform={`translate(760 1080) scale(${Math.min(1, f[2]) * 0.7})`}><Cannon x={0} y={0} dir={1} /></g>}
    </Stage>
  );
};

/* l09 En la cima mandaba el coronel peruano Francisco Bolognesi, un veterano de 63 años. */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 7) - 0.1, 9), b = usePop(wt(p, 12) - 0.1, 9);
  return (
    <Stage bg="#d77a4a" push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={84} k={a} fill={PAPER} rot={-2}>FRANCISCO BOLOGNESI</Title>
        <Pill x={540} y={420} k={b} txt="CORONEL · 63 AÑOS" fs={54} fill={GOLD} />
      </g>
    }>
      <Sky kind="dusk" t={t} />
      <rect y={1300} width={1080} height={620} fill={ROCK} />
      <Flag x={820} y={1300} t={t} kind="pe" pole={520} />
      <Soldier x={480} y={1440} s={1.05} side="pe" pose="stand" v={2} rifle={false} face="determined" look={-1} />
    </Stage>
  );
};

/* l10 Un militar de larga trayectoria, respetado por sus hombres. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9);
  return (
    <Stage bg="#d77a4a" push={0.05} origin={[540, 1100]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>RESPETADO</Title>}>
      <Sky kind="dusk" t={t} />
      <rect y={1300} width={1080} height={620} fill={ROCK} />
      <Soldier x={540} y={1400} s={0.85} side="pe" pose="stand" v={2} rifle={false} face="proud" />
      {[160, 330, 750, 920].map((x, i) => <Soldier key={i} x={x} y={1460} s={0.6} side="pe" pose="stand" v={i} flip={i >= 2} face="determined" />)}
    </Stage>
  );
};

/* l11 Junto a él, cerca de dos mil hombres... y un arma oculta. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9), b = usePop(wt(p, 10) - 0.1, 9);
  return (
    <Stage bg="#2a3157" push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>~2.000 HOMBRES</Title>
        <Pill x={540} y={420} k={b} txt="¿UN ARMA OCULTA?" fs={56} fill={RED} col="#fff" />
      </g>
    }>
      <Sky kind="dusk" t={t} />
      <rect y={1100} width={1080} height={820} fill={ROCK} />
      {Array.from({ length: 3 }).map((_, r) => Array.from({ length: 6 }).map((_, i) => (
        <Soldier key={`${r}${i}`} x={110 + i * 172 + (r % 2) * 80} y={1160 + r * 120} s={0.36 + r * 0.06} side="pe" pose="stand" v={i + r} face="neutral" />
      )))}
    </Stage>
  );
};

/* l12 El ingeniero Teodoro Elmore había sembrado los accesos con minas, conectadas a cables eléctricos para detonarlas a distancia. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 12) - 0.1, 9);
  const w = tw(t, wt(p, 10), wt(p, 16), 0, 1);
  return (
    <Stage bg={SAND} push={0.04} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={110} k={a} fill={PAPER} rot={-2}>TEODORO ELMORE</Title>
        <Pill x={540} y={420} k={b} txt="MINAS ELÉCTRICAS" fs={58} fill={GOLD} />
      </g>
    }>
      <Sky kind="day" t={t} />
      <rect y={900} width={1080} height={1020} fill={SAND2} />
      <rect y={880} width={1080} height={30} fill={SAND} />
      {[180, 440, 700].map((x, i) => popLite(t, wt(p, 9) - 0.1 + i * 0.25) > 0 && <Mine key={i} x={x} y={1120 + (i % 2) * 120} s={1.1} wire={0} />)}
      <path d={`M 220 1120 L 220 1040 L 1000 1040`} stroke="#c9752a" strokeWidth={8} fill="none" strokeDasharray={`${1200 * w} 1200`} />
      <path d={`M 480 1240 L 480 1040 M 740 1120 L 740 1040`} stroke="#c9752a" strokeWidth={8} fill="none" opacity={w} />
      <g transform="translate(1000 1040)" opacity={w}><rect x={-40} y={-40} width={80} height={80} rx={10} fill="#5a4030" stroke={C.ink} strokeWidth={6} /><path d="M -14 -24 L 6 -2 L -8 2 L 14 24" stroke={GOLD} strokeWidth={8} fill="none" /></g>
      <Person x={800} y={880} s={0.62} o="civil" v={1} face="determined" look={-1} pose={{ la: [40, 100], ra: [40, 110] }} />
    </Stage>
  );
};

/* l13 Cualquier ataque de frente podía terminar volando por los aires. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const hit = wt(p, 6) - 0.2;
  const a = usePop(hit + 0.2, 9);
  const sh = t > hit && t < hit + 0.5 ? Math.sin(t * 80) * 14 : 0;
  return (
    <Stage bg={SAND} push={0.05} origin={[540, 1100]} text={<Title y={300} max={130} k={a} fill={RED} rot={-2}>¡PELIGRO!</Title>}>
      <g transform={`translate(${sh} 0)`}>
        <Desert t={t} kind="day" h={1150} />
        <Boom x={620} y={1260} t={t} at={hit} s={1.4} />
        <Soldier x={240} y={1500} s={0.65} side="cl" pose={t > hit ? 'stand' : 'charge'} face={t > hit ? 'shock' : 'determined'} />
      </g>
    </Stage>
  );
};

/* l14 Pero a comienzos de junio, una patrulla chilena captura a Elmore. Y con él, información clave sobre las minas. */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 8) - 0.1, 9), b = usePop(wt(p, 14) - 0.1, 9);
  const pl = popLite(t, wt(p, 16) - 0.1);
  return (
    <Stage bg={SAND} push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>CAPTURADO</Title>
        <Pill x={540} y={420} k={b} txt="INFORMACIÓN CLAVE" fs={56} fill={GOLD} />
      </g>
    }>
      <Desert t={t} kind="day" h={1150} />
      <Soldier x={250} y={1480} s={0.7} side="cl" pose="stand" v={1} />
      <Person x={540} y={1480} s={0.7} o="civil" v={1} face="sad" pose={{ la: [-14, -6], ra: [14, 6] }} />
      <Soldier x={830} y={1480} s={0.7} side="cl" pose="stand" v={2} flip />
      {pl > 0 && (
        <g transform={`translate(540 800) rotate(-4) scale(${Math.min(1, pl)})`}>
          <rect x={-200} y={-140} width={400} height={280} fill={PAPER} stroke={C.ink} strokeWidth={6} />
          {[[-110, -40], [0, 30], [100, -60], [-40, 80]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={16} fill={RED} /><path d={`M ${x - 12} ${y - 12} L ${x + 12} ${y + 12} M ${x + 12} ${y - 12} L ${x - 12} ${y + 12}`} stroke="#fff" strokeWidth={4} /></g>)}
          <path d="M -110 -40 L 0 30 L 100 -60 M 0 30 L -40 80" stroke="#c9752a" strokeWidth={4} fill="none" strokeDasharray="10 8" />
        </g>
      )}
    </Stage>
  );
};

/* l15 El 5 de junio, el general Manuel Baquedano envía un parlamentario: el mayor Juan de la Cruz Salvo. */
const S15: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 10) - 0.1, 9);
  const wx = tw(t, 0.2, 5.4, 1000, 640, (x) => x);
  return (
    <Stage bg="#8fc3e6" push={0.04} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={130} k={a} fill={PAPER} rot={-2}>5 DE JUNIO</Title>
        <Pill x={540} y={420} k={b} txt="UN PARLAMENTARIO" fs={56} fill={GOLD} />
      </g>
    }>
      <Sky kind="day" t={t} />
      <Morro t={t} flag="pe" top={820} />
      <g>
        <Soldier x={wx} y={1370} s={0.6} side="cl" pose="march" rifle={false} flip walk={Math.sin(t * 6)} face="neutral" />
        <g transform={`translate(${wx - 70} 1240)`}>
          <rect x={-4} y={-250} width={8} height={250} fill="#5a4030" />
          <path d={`M 0 -250 Q -60 ${-240 + Math.sin(t * 5) * 8} -120 -250 L -120 -170 Q -60 ${-160 + Math.sin(t * 5 + 1) * 8} 0 -170 Z`} fill="#fff" stroke={C.ink} strokeWidth={5} />
        </g>
      </g>
    </Stage>
  );
};

/* l16 Su mensaje era claro: rendir la plaza y evitar un derramamiento de sangre inútil. */
const S16: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), b = usePop(wt(p, 8) - 0.1, 9);
  return (
    <Stage bg="#3a2c22" push={0.05} origin={[540, 1000]} text={null}>
      <rect width={1080} height={1920} fill="#3a2c22" />
      <Scroll x={540} y={1000} w={820} h={700}>
        <T y={-240} fs={40} fill="#6b5636" family="Georgia, serif" italic>Al jefe de la plaza de Arica:</T>
        <g transform={`scale(${Math.min(1, a)})`}><T y={-60} fs={82} fill={C.ink}>RENDIR LA PLAZA</T></g>
        <g transform={`translate(0 120) scale(${Math.min(1, b)})`}><T y={0} fs={52} fill={RED}>EVITAR MÁS SANGRE</T></g>
        <T y={260} fs={34} fill="#6b5636" family="Georgia, serif" italic>— Cuartel General chileno</T>
      </Scroll>
    </Stage>
  );
};

/* l17 Bolognesi reunió a sus oficiales. Todos estuvieron de acuerdo. */
const S17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9);
  const agree = t > wt(p, 5) - 0.1;
  return (
    <Stage bg="#2a1f18" push={0.05} origin={[540, 1100]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>TODOS DE ACUERDO</Title>}>
      <rect width={1080} height={1920} fill="#2a1f18" />
      <circle cx={540} cy={1000} r={480} fill="#ffe7a8" opacity={0.08} />
      {[[200, 0], [380, 1], [700, 2], [880, 0]].map(([x, v], i) => <Soldier key={i} x={x} y={1330} s={0.62} side="pe" pose={agree ? 'cheer' : 'stand'} rifle={false} v={v} flip={i >= 2} face={agree ? 'determined' : 'neutral'} />)}
      <Soldier x={540} y={1340} s={0.75} side="pe" pose="stand" rifle={false} v={2} face="determined" />
      <rect x={180} y={1280} width={720} height={40} fill="#6b4a2a" stroke={C.ink} strokeWidth={6} />
      <rect x={220} y={1320} width={20} height={160} fill="#6b4a2a" /><rect x={840} y={1320} width={20} height={160} fill="#6b4a2a" />
      <Scroll x={540} y={1260} w={180} h={60} rot={3} />
    </Stage>
  );
};

/* l18 Y entonces respondió con una frase que hoy es leyenda en el Perú: */
const S18: React.FC<SP> = (p) => {
  const { t } = useT();
  return (
    <Stage bg="#140f0c" push={0.1} origin={[540, 900]} text={null}>
      <rect width={1080} height={1920} fill="#140f0c" />
      <circle cx={540} cy={900} r={420} fill="#ffe7a8" opacity={0.08} />
      <Soldier x={540} y={1500} s={1.35} side="pe" pose="stand" rifle={false} v={2} face="determined" />
    </Stage>
  );
};

/* l19 «Tengo deberes sagrados que cumplir... y los cumpliré hasta quemar el último cartucho». */
const S19: React.FC<SP> = (p) => {
  const { t } = useT();
  const ls = [['TENGO DEBERES', 0], ['SAGRADOS QUE CUMPLIR...', 2], ['Y LOS CUMPLIRÉ', 5], ['HASTA QUEMAR', 8], ['EL ÚLTIMO CARTUCHO', 10]] as const;
  return (
    <Stage bg="#2a1f18" push={0.04} origin={[540, 1000]} text={null}>
      <rect width={1080} height={1920} fill="#2a1f18" />
      <Scroll x={540} y={980} w={900} h={860}>
        {ls.map(([s, w], i) => <g key={i} opacity={Math.min(1, tw(t, wt(p, w) - 0.1, wt(p, w) + 0.3, 0, 1))}><T y={-300 + i * 120} fs={i === 4 ? 70 : 60} fill={i >= 3 ? RED : C.ink} family="Georgia, serif" weight={700}>{s}</T></g>)}
        <g transform="translate(0 340)" opacity={Math.min(1, tw(t, wt(p, 12) - 0.1, wt(p, 12) + 0.4, 0, 1))}>
          <rect x={-22} y={-60} width={44} height={90} rx={6} fill="#c9a24a" stroke={C.ink} strokeWidth={5} />
          <path d="M -22 -60 Q 0 -110 22 -60 Z" fill="#8a8f96" stroke={C.ink} strokeWidth={5} />
        </g>
      </Scroll>
      <T x={540} y={480} fs={40} fill={PAPER} family="Georgia, serif" italic>— Francisco Bolognesi, 5 de junio de 1880</T>
    </Stage>
  );
};

/* l20 Al día siguiente, los chilenos lo intentan otra vez, enviando al propio Elmore con un nuevo pedido de rendición. */
const S20: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 15) - 0.1, 9);
  const wx = tw(t, 0.2, 5.8, 1000, 620, (x) => x);
  return (
    <Stage bg="#d77a4a" push={0.04} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={130} k={a} fill={PAPER} rot={-2}>6 DE JUNIO</Title>
        <Pill x={540} y={420} k={b} txt="NUEVO PEDIDO DE RENDICIÓN" fs={46} fill={GOLD} />
      </g>
    }>
      <Sky kind="dusk" t={t} />
      <Morro t={t} flag="pe" top={820} />
      <Person x={wx} y={1370} s={0.6} o="civil" v={1} flip face="neutral" pose={{ la: [-14, -6], ra: [-150, -170], ll: [Math.sin(t * 6) * 18, 0], rl: [-Math.sin(t * 6) * 18, 0] }} />
      <g transform={`translate(${wx - 70} 1100)`}>
        <rect x={-4} y={-6} width={8} height={130} fill="#5a4030" />
        <path d={`M 0 0 Q -50 ${10 + Math.sin(t * 5) * 8} -100 0 L -100 70 Q -50 ${80 + Math.sin(t * 5 + 1) * 8} 0 70 Z`} fill="#fff" stroke={C.ink} strokeWidth={5} />
      </g>
    </Stage>
  );
};

/* l21 La respuesta fue la misma: resistirían hasta el final. */
const S21: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9);
  return (
    <Stage bg="#3a2c4a" push={0.05} origin={[470, 900]} text={<Title y={300} max={110} k={a} fill={RED} rot={-2}>RESISTIRÍAN</Title>}>
      <Sky kind="dusk" t={t} />
      <Morro t={t} flag="pe" top={860} dark={0.2} />
    </Stage>
  );
};

/* l22 Baquedano encarga el asalto al coronel Pedro Lagos, un jefe experimentado y decidido. */
const S22: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9), b = usePop(wt(p, 10) - 0.1, 9);
  return (
    <Stage bg={SAND} push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>PEDRO LAGOS</Title>
        <Pill x={540} y={420} k={b} txt="CORONEL · AL MANDO DEL ASALTO" fs={44} fill={GOLD} />
      </g>
    }>
      <Desert t={t} kind="day" h={1200} />
      <g transform="translate(760 1300)"><path d="M -200 0 L 0 -300 L 200 0 Z" fill="#e6dcc4" stroke={C.ink} strokeWidth={8} /><path d="M -30 0 L 0 -150 L 30 0 Z" fill="#5a4030" /></g>
      <Flag x={960} y={1300} t={t} kind="cl" s={0.6} pole={380} />
      <Soldier x={400} y={1500} s={1.05} side="cl" pose="stand" rifle={false} v={0} face="determined" look={1} />
    </Stage>
  );
};

/* l23 El plan era atacar al amanecer, y por sorpresa. */
const S23: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), b = usePop(wt(p, 7) - 0.1, 9);
  const sun = tw(t, 0, 2.7, 0, 1);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={300} max={120} k={a} fill={PAPER} rot={-2}>AL AMANECER</Title>
        <Pill x={540} y={440} k={b} txt="POR SORPRESA" fs={62} fill={RED} col="#fff" />
      </g>
    }>
      <Sky kind="night" t={t} />
      <circle cx={540} cy={1250 - sun * 120} r={130} fill="#f4b060" opacity={sun * 0.9} />
      <rect y={1200} width={1080} height={720} fill="#2b2a2e" />
      <path d="M 0 1210 L 1080 1210" stroke="#e8955a" strokeWidth={10} opacity={sun} />
    </Stage>
  );
};

const Plan: React.FC<{ t: number; k4: number; k3: number; kb: number; kl: number }> = ({ t, k4, k3, kb, kl }) => (
  <g transform="translate(0 -230)"><MapArica t={t} tacna={false}>
    <ArrowDefs col="#1f3a8a" />
    <MapFort x={700} y={1180} label="FUERTE ESTE" />
    <MapFort x={600} y={1330} label="CIUDADELA" ly={-50} />
    <MapFort x={330} y={560} label="SAN JOSÉ" />
    <MapFort x={320} y={700} label="SANTA ROSA" />
    <MapFort x={330} y={840} label="DOS DE MAYO" />
    <Arrow d="M 1040 1150 L 760 1180" k={k4} len={320} />
    <Arrow d="M 1040 1380 L 660 1340" k={k3} len={420} />
    <Arrow d="M 1000 1550 Q 700 1600 470 1340" k={kb} len={700} col="#7a2a22" />
    <Arrow d="M 420 300 Q 420 420 380 540" k={kl} len={300} col="#2a6a3a" />
    {k4 > 0 && <T x={940} y={1110} fs={34} fill="#1f3a8a">4.º DE LÍNEA</T>}
    {k3 > 0 && <T x={920} y={1440} fs={34} fill="#1f3a8a">3.º DE LÍNEA</T>}
    {kb > 0 && <T x={860} y={1500} fs={34} fill="#7a2a22">BUIN (DESPUÉS)</T>}
    {kl > 0 && <T x={600} y={330} fs={34} fill="#2a6a3a">LAUTARO</T>}
  </MapArica></g>
);

/* l24 El Cuarto de Línea iría contra el fuerte Este. El Tercero, contra el fuerte Ciudadela. Y el Buin subiría después al Morro. */
const S24: React.FC<SP> = (p) => {
  const { t } = useT();
  return (
    <Stage bg="#e9dbb8" push={0.03} origin={[700, 1300]} text={null}>
      <Plan t={t} k4={tw(t, wt(p, 1), wt(p, 8), 0, 1)} k3={tw(t, wt(p, 9), wt(p, 14), 0, 1)} kb={tw(t, wt(p, 17), wt(p, 21), 0, 1)} kl={0} />
    </Stage>
  );
};

/* l25 Mientras tanto, el regimiento Lautaro atacaría los fuertes del norte, junto al mar. */
const S25: React.FC<SP> = (p) => {
  const { t } = useT();
  return (
    <Stage bg="#e9dbb8" push={0.03} origin={[400, 700]} text={null}>
      <Plan t={t} k4={1} k3={1} kb={1} kl={tw(t, wt(p, 4), wt(p, 9), 0, 1)} />
    </Stage>
  );
};

/* l26 Y para engañar al enemigo, los chilenos dejaron encendidas las fogatas de su campamento. */
const S26: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1200]} text={<Title y={300} max={130} k={a} fill={GOLD} rot={-2}>UN ENGAÑO</Title>}>
      <Desert t={t} kind="night" h={1150} />
      {[[200, 1300], [520, 1260], [840, 1320], [360, 1480], [700, 1500]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M ${x - 120} ${y - 10} L ${x} ${y - 190} L ${x + 120} ${y - 10} Z`} fill="#c9b98f" stroke={C.ink} strokeWidth={6} opacity={0.75} />
          <Fire x={x + 150} y={y} s={0.7} t={t} i={i} />
        </g>
      ))}
    </Stage>
  );
};

/* l27 Desde lejos, el campamento parecía dormir. */
const S27: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.08} origin={[540, 1300]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>PARECÍA DORMIR</Title>}>
      <Desert t={t} kind="night" h={1250} />
      {Array.from({ length: 9 }).map((_, i) => <Fire key={i} x={100 + i * 110} y={1300 + (i % 2) * 30} s={0.25} t={t} i={i} />)}
      <Sil id="a27" col="#0a0c12"><Soldier x={880} y={1680} s={0.8} side="pe" pose="stand" flip /></Sil>
    </Stage>
  );
};

/* l28 La noche del 6 de junio, unos cuatro mil soldados chilenos comenzaron a avanzar en silencio por la oscuridad. */
const S28: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 7) - 0.1, 9);
  const dx = (t * 60) % 220;
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1200]} text={
      <g>
        <Title y={280} max={110} k={a} fill={PAPER} rot={-2}>NOCHE DEL 6 DE JUNIO</Title>
        <Pill x={540} y={420} k={b} txt="~4.000 SOLDADOS" fs={58} fill={GOLD} />
      </g>
    }>
      <Desert t={t} kind="night" h={1200} />
      <Sil id="a28" col="#06080e">
        {Array.from({ length: 7 }).map((_, i) => <Soldier key={i} x={-120 + i * 220 + dx} y={1420 + (i % 2) * 30} s={0.55} side="cl" pose="march" v={i} walk={Math.sin(t * 6 + i)} />)}
      </Sil>
      {Array.from({ length: 7 }).map((_, i) => <circle key={i} cx={-145 + i * 220 + dx} cy={1420 + (i % 2) * 30 - 0.55 * 500} r={4} fill="#cfe0f2" opacity={0.6} />)}
    </Stage>
  );
};

/* l29 Sabían que bajo la arena podía haber minas. */
const S29: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.06} origin={[540, 1100]} text={<Title y={300} max={130} k={a} fill={RED} rot={-2}>MINAS</Title>}>
      <rect width={1080} height={1920} fill={NIGHT} />
      <rect y={1000} width={1080} height={920} fill="#3a3530" />
      <rect y={990} width={1080} height={20} fill="#4a443c" />
      <Sil id="a29" col="#06080e"><Soldier x={540} y={1000} s={0.8} side="cl" pose="march" walk={Math.sin(t * 4)} /></Sil>
      <Mine x={600} y={1200} s={1.4} />
      <circle cx={600} cy={1200} r={130 + Math.sin(t * 5) * 10} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
    </Stage>
  );
};

/* l30 Sabían que, arriba, los esperaban cañones y fusiles. */
const S30: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.06} origin={[540, 800]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>CAÑONES Y FUSILES</Title>}>
      <Sky kind="night" t={t} />
      <Morro t={t} flag="pe" top={720} dark={0.35} />
      <Sil id="a30" col="#05070c">{[340, 450, 600].map((x, i) => <Soldier key={i} x={x} y={720} s={0.32} side="pe" pose="aim" flip={i === 2} />)}</Sil>
    </Stage>
  );
};

/* l31 Y sabían que, al amanecer, ya no habría vuelta atrás. */
const S31: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 7) - 0.1, 9);
  const sun = tw(t, 0, 3.5, 0, 1);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1200]} text={<Title y={300} max={110} k={a} fill={GOLD} rot={-2}>SIN VUELTA ATRÁS</Title>}>
      <Sky kind="night" t={t} />
      <rect width={1080} height={1920} fill="#e8955a" opacity={sun * 0.35} />
      <rect y={1250} width={1080} height={670} fill="#2b2a2e" />
      <Sil id="a31" col="#06080e">{Array.from({ length: 5 }).map((_, i) => <Soldier key={i} x={160 + i * 190} y={1460} s={0.6} side="cl" pose="charge" v={i} />)}</Sil>
    </Stage>
  );
};

/* l32 ¿Cómo se tomó la fortaleza en solo 55 minutos? Te lo cuento en la segunda parte... ¿conocías esta historia? */
const S32: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1, 9), b = usePop(wt(p, 16) - 0.1, 9);
  const cm = wt(p, 21) - 0.1;
  const bub = usePop(cm, 9);
  const tag = usePop(wt(p, 18) - 0.1, 12);
  const m = tw(t, wt(p, 6), wt(p, 10) + 0.3, 0, 55);
  return (
    <Stage bg="#2a3157" push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>¿55 MINUTOS?</Title>
        <Pill x={540} y={420} k={b} txt="PARTE 2 · MUY PRONTO" fs={54} fill={RED} col="#fff" />
        <Bubble x={700} y={1250} k={t > cm ? bub : 0} txt="¿LA CONOCÍAS?" w={240} fs={54} />
        <Tag k={tag} />
      </g>
    }>
      <Sky kind="dawn" t={t} />
      <Morro t={t} flag="pe" top={900} dark={0.3} />
      <Clock x={540} y={850} s={1.2} min={m} />
    </Stage>
  );
};

export const HC08: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32]} duration={HC08_DURATION} />;

import React from 'react';
import timeline from './hc07_timeline.json';
import { C, OText, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Pill, rnd } from './HC01';
import {
  NIGHT, NAVY, SLATE, PAPER, RED, TAPE, COLD, LAMP, T, Sil, Fig, Skyline, Car, MapSur, Paper, Print, Cupid,
  Stamp, Card, DateCard, Garita, Shop, Bag, Thermo, Flake, Dna, Candle, Tag,
} from './HP';

/* Chile Contado · Caso Hans Pozo · Parte 2: «La pista y el desenlace» */
const LINES = timeline.lines as Line[];
export const HC07_DURATION = shortDuration(timeline);

const Room: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#1d1a17" />
    <rect y={1300} width={1080} height={620} fill="#14110e" />
    <circle cx={540} cy={980} r={460} fill={LAMP} opacity={0.07} />
  </g>
);

/* l01 Cuatro testigos. Un mismo apellido. Y una pista que terminaría... en una heladería del sur de Santiago. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 2) - 0.1, 9);
  const shop = t > wt(p, 11) - 0.2;
  const hk = usePop(wt(p, 12) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1100]} text={
      shop ? <Pill x={540} y={330} k={hk} txt="UNA HELADERÍA" fs={70} fill={TAPE} /> : (
        <g>
          <Title y={280} max={110} k={a} fill={PAPER} rot={-2}>4 TESTIGOS</Title>
          <Title y={420} max={100} k={b} fill={RED} rot={2}>UN APELLIDO</Title>
        </g>
      )
    }>
      {!shop ? (
        <g>
          <rect width={1080} height={1920} fill="#141b28" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={135 + i * 270 - 125} y={720} width={250} height={700} fill="#1b2333" stroke="#3c4a5e" strokeWidth={6} />
              <Sil id={`a1${i}`}><Fig x={135 + i * 270} y={1350} s={0.62} v={i} flip={i % 2 === 1} /></Sil>
            </g>
          ))}
        </g>
      ) : (
        <g>
          <Skyline t={t} horizon={1360} />
          <Shop x={540} y={1360} s={1.05} t={t} />
        </g>
      )}
    </Stage>
  );
};

/* l02 Esto es Chile Contado. Caso Hans Pozo, segunda parte. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 4) - 0.1, 9), c = usePop(wt(p, 7) - 0.1, 10);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 900]} text={
      <g>
        <Title y={420} max={130} k={a} fill={PAPER} rot={-2}>CHILE CONTADO</Title>
        <Title y={900} max={110} k={b} fill={TAPE} rot={1}>CASO HANS POZO</Title>
        <Pill x={540} y={1080} k={c} txt="PARTE 2" fs={64} fill={RED} col="#fff" />
      </g>
    }>
      <Skyline t={t} horizon={1360} />
      <rect width={1080} height={1920} fill={NIGHT} opacity={0.35} />
    </Stage>
  );
};

/* l03 Recapitulemos. Marzo de 2006: aparecen restos humanos en Puente Alto y San Bernardo. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  return (
    <Stage bg="#1a2536" push={0.04} origin={[540, 1000]} text={<Title y={300} max={120} k={a} fill={PAPER} rot={-2}>MARZO DE 2006</Title>}>
      <MapSur t={t} hl={t > wt(p, 13) - 0.1 ? ['PUENTE ALTO', 'SAN BERNARDO'] : ['PUENTE ALTO']} pins={[
        { at: wt(p, 10) - 0.1, x: 760, y: 940 }, { at: wt(p, 10), x: 900, y: 1080 }, { at: wt(p, 13) - 0.1, x: 250, y: 1020 },
      ]} />
    </Stage>
  );
};

/* l04 La víctima es Hans Pozo, un joven de 20 años en situación de calle, identificado por un tatuaje y sus huellas. */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9), b = usePop(wt(p, 8) - 0.1, 9);
  const tat = popLite(t, wt(p, 17) - 0.1), hu = popLite(t, wt(p, 20) - 0.1);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>HANS POZO</Title>
        <Pill x={540} y={420} k={b} txt="20 AÑOS · SITUACIÓN DE CALLE" fs={44} fill={TAPE} />
      </g>
    }>
      <rect width={1080} height={1920} fill={NIGHT} />
      <circle cx={540} cy={900} r={340} fill={LAMP} opacity={0.06} />
      <Sil id="b4" col="#2a3a52"><Fig x={540} y={1180} s={1} v={0} /></Sil>
      {tat > 0 && <g transform={`translate(250 1180) scale(${Math.min(1, tat)})`}><circle r={120} fill="#cdb79c" stroke={C.ink} strokeWidth={6} /><Cupid x={0} y={0} s={0.5} col="#2c4a72" /></g>}
      {hu > 0 && <g transform={`translate(830 1180) scale(${Math.min(1, hu)})`}><circle r={120} fill="#1f2f48" stroke={COLD} strokeWidth={6} /><Print x={0} y={0} r={80} col="#bfe0ff" /></g>}
    </Stage>
  );
};

/* l05 Y cuatro hombres que lo conocían apuntan a alguien llamado Martínez. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 10) - 0.1, 9);
  const pt = tw(t, wt(p, 6) - 0.2, wt(p, 6) + 0.3, 0, 1);
  return (
    <Stage bg="#141b28" push={0.05} origin={[540, 1100]} text={<Title y={300} max={140} k={a} fill={RED} rot={-2}>MARTÍNEZ</Title>}>
      <rect width={1080} height={1920} fill="#141b28" />
      {[0, 1, 2, 3].map((i) => (
        <Sil key={i} id={`b5${i}`}><Fig x={160 + i * 140} y={1360} s={0.62} v={i} pose={{ la: [-14, -6], ra: [14 + pt * 70, 6 + pt * 84] }} /></Sil>
      ))}
      <Sil id="b5m" col="#3a1a1a"><Fig x={880} y={1360} s={0.8} v={2} flip /></Sil>
      <T x={880} y={1030} fs={110} fill={RED}>?</T>
    </Stage>
  );
};

/* l06 Mientras tanto, los peritos notan algo extraño: el cuerpo había estado refrigerado... posiblemente en un congelador industrial. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 11) - 0.1, 9), b = usePop(wt(p, 15) - 0.1, 9);
  const v = tw(t, 0.3, wt(p, 11), 0.75, 0.12);
  return (
    <Stage bg="#14243a" push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} fill={COLD} rot={-2}>REFRIGERADO</Title>
        <Pill x={540} y={420} k={b} txt="¿CONGELADOR INDUSTRIAL?" fs={48} fill={PAPER} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#14243a" />
      {Array.from({ length: 14 }).map((_, i) => <Flake key={i} x={rnd(i) * 1080} y={((t * 40 + rnd(i + 2) * 1300) % 1300) + 500} r={18 + rnd(i + 4) * 26} rot={t * 30 + i * 20} op={0.5} />)}
      <Thermo x={330} y={1100} s={1.1} v={v} />
      <g transform="translate(730 1000)">
        <rect x={-190} y={-300} width={380} height={600} rx={20} fill="#cfd9e3" stroke={C.ink} strokeWidth={9} />
        <line x1={-190} x2={190} y1={-90} y2={-90} stroke={C.ink} strokeWidth={7} />
        <rect x={140} y={-250} width={22} height={110} rx={10} fill="#8a96a3" />
        <rect x={140} y={-40} width={22} height={140} rx={10} fill="#8a96a3" />
        <Flake x={0} y={100} r={70} rot={t * 20} op={0.9} />
      </g>
    </Stage>
  );
};

/* l07 Las bolsas de basura también llamaban la atención: tenían doble costura. No eran bolsas comunes de una casa. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 9) - 0.1, 9);
  const seam = tw(t, wt(p, 8), wt(p, 10) + 0.2, 0, 1);
  return (
    <Stage bg="#1b1b22" push={0.06} origin={[540, 1050]} text={<Title y={290} max={120} k={a} fill={TAPE} rot={-2}>DOBLE COSTURA</Title>}>
      <rect width={1080} height={1920} fill="#1b1b22" />
      <circle cx={540} cy={1050} r={420} fill={LAMP} opacity={0.08} />
      <Bag x={540} y={1050} s={1.6} seam={seam} />
      <Stamp x={540} y={1330} k={popLite(t, wt(p, 13) - 0.1)} txt="NO ES DE USO DOMÉSTICO" fs={44} col={TAPE} rot={-3} />
    </Stage>
  );
};

/* l08 Carabineros, que investigaba en paralelo, ubica al vendedor de esas bolsas. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9), b = usePop(wt(p, 7) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1200]} text={
      <g>
        <Title y={280} max={110} k={a} fill={PAPER} rot={-2}>EN PARALELO</Title>
        <Pill x={540} y={420} k={b} txt="EL VENDEDOR DE BOLSAS" fs={50} fill={TAPE} />
      </g>
    }>
      <Skyline t={t} horizon={1360} />
      <g transform="translate(330 1360)">
        <rect x={-230} y={-360} width={460} height={360} fill="#3a3530" stroke={C.ink} strokeWidth={8} />
        <rect x={-250} y={-410} width={500} height={70} fill="#5a4c3c" stroke={C.ink} strokeWidth={7} />
        <T y={-374} fs={40} fill={PAPER}>BOLSAS · ENVASES</T>
        <rect x={-190} y={-300} width={380} height={230} fill={LAMP} opacity={0.6} />
        {[-120, -40, 40, 120].map((x) => <rect key={x} x={x - 30} y={-190} width={60} height={120} rx={10} fill="#1b1f26" />)}
      </g>
      <Car x={800} y={1500} s={0.85} t={t} flip />
    </Stage>
  );
};

/* l09 Y el vendedor recuerda a uno de sus clientes: un fabricante de helados. */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const say = wt(p, 9) - 0.1;
  const b = usePop(say, 10);
  return (
    <Stage bg="#1d1a17" push={0.05} origin={[540, 1100]} text={<Bubble x={560} y={560} k={t > say ? b : 0} txt="UN HELADERO" w={230} fs={60} />}>
      <Room />
      <Sil id="b9a"><Fig x={300} y={1400} s={0.95} v={1} pose={{ la: [-14, -6], ra: [80, 120] }} /></Sil>
      <Sil id="b9b" col="#0a0e16"><Fig x={800} y={1400} s={0.95} v={2} flip /></Sil>
      {t > say && (
        <g transform={`translate(540 ${900 + Math.sin(t * 3) * 8}) scale(${Math.min(1, popLite(t, say + 0.2))})`}>
          <path d="M -50 10 L 0 150 L 50 10 Z" fill="#d8a45a" stroke={C.ink} strokeWidth={7} />
          <circle cy={-22} r={56} fill="#f4b7c5" stroke={C.ink} strokeWidth={7} />
        </g>
      )}
    </Stage>
  );
};

/* l10 Las pistas convergen en un nombre: Jorge Martínez Arévalo. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const nm = popLite(t, wt(p, 6) - 0.1);
  const lines = tw(t, 0.2, wt(p, 5), 0, 1);
  const clues: [number, number, string][] = [[200, 700, 'MARTÍNEZ'], [880, 700, 'FRÍO'], [200, 1300, 'BOLSAS'], [880, 1300, 'HELADOS']];
  return (
    <Stage bg="#2b2620" push={0.05} origin={[540, 1000]} text={
      nm > 0 ? (
        <g transform={`translate(540 1000) scale(${Math.min(1, nm)})`}>
          <rect x={-420} y={-120} width={840} height={240} rx={18} fill={PAPER} stroke={C.ink} strokeWidth={10} />
          <OText x={0} y={-30} size={78} fill={RED}>JORGE</OText>
          <OText x={0} y={64} size={70} fill="#4aa3df">MARTÍNEZ ARÉVALO</OText>
        </g>
      ) : null
    }>
      <rect width={1080} height={1920} fill="#2b2620" />
      <rect x={60} y={560} width={960} height={900} fill="#6b5236" stroke={C.ink} strokeWidth={8} />
      {clues.map(([x, y, l], i) => (
        <g key={i}>
          <line x1={x} y1={y} x2={x + (540 - x) * lines} y2={y + (1000 - y) * lines} stroke={RED} strokeWidth={6} />
          <rect x={x - 130} y={y - 60} width={260} height={120} fill={PAPER} stroke={C.ink} strokeWidth={5} transform={`rotate(${i % 2 ? 4 : -4} ${x} ${y})`} />
          <T x={x} y={y + 4} fs={42} fill={C.ink}>{l}</T>
          <circle cx={x} cy={y - 54} r={12} fill={RED} />
        </g>
      ))}
    </Stage>
  );
};

/* l11 41 años. Funcionario de la Municipalidad de La Pintana... y dueño de una heladería, junto a su casa, en el paradero 30. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9);
  const shop = t > wt(p, 11) - 0.2;
  const pk = usePop(wt(p, 22) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>41 AÑOS</Title>
        {shop && <Pill x={540} y={420} k={pk} txt="PARADERO 30" fs={56} fill={TAPE} />}
      </g>
    }>
      {!shop ? (
        <g>
          <rect width={1080} height={1920} fill={NIGHT} />
          <Card x={540} y={1000} s={1.1} rot={-2} title="FICHA" rows={['FUNCIONARIO', 'MUNICIPAL', 'LA PINTANA']} />
        </g>
      ) : (
        <g>
          <Skyline t={t} horizon={1360} />
          <Shop x={420} y={1360} s={0.9} t={t} />
          <g transform="translate(870 1360)">
            <rect x={-130} y={-300} width={260} height={300} fill="#3a4658" stroke={C.ink} strokeWidth={7} />
            <path d="M -160 -296 L 0 -420 L 160 -296 Z" fill="#4c5b72" stroke={C.ink} strokeWidth={7} />
            <rect x={-80} y={-220} width={70} height={60} fill={LAMP} opacity={0.6} />
          </g>
        </g>
      )}
    </Stage>
  );
};

/* l12 Casado y con una hija. Para sus vecinos, un hombre común y trabajador. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 9) - 0.1, 9);
  return (
    <Stage bg="#2a3346" push={0.04} origin={[540, 1100]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>UN HOMBRE COMÚN</Title>}>
      <rect width={1080} height={1920} fill="#5b7396" />
      <rect y={1300} width={1080} height={620} fill="#3a4658" />
      <Shop x={540} y={1300} s={0.85} t={t} />
      {[[150, 0], [940, 2]].map(([x, v], i) => <Sil key={i} id={`b12${i}`} col="#1b2333"><Fig x={x} y={1440} s={0.6} v={v} flip={i === 1} pose={{ la: [-14, -6], ra: [14 + Math.max(0, Math.sin(t * 2 + i)) * 100, 6 + Math.max(0, Math.sin(t * 2 + i)) * 130] }} /></Sil>)}
    </Stage>
  );
};

/* l13 Pero, según la investigación, mantenía una relación reservada con Hans Pozo. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const half = tw(t, 0.2, 1.6, 0, 1);
  return (
    <Stage bg="#0d1420" push={0.05} origin={[540, 1100]} text={<Title y={300} max={110} k={a} fill={TAPE} rot={-2}>DOBLE VIDA</Title>}>
      <rect width={1080} height={1920} fill="#5b7396" />
      <rect x={540} width={540 * half} height={1920} fill={NIGHT} />
      <line x1={540} x2={540} y1={0} y2={1920} stroke={C.ink} strokeWidth={8} />
      <Sil id="b13" col="#1b2333"><Fig x={540} y={1380} s={1.1} v={2} /></Sil>
      <T x={270} y={760} fs={44} fill={C.ink}>LO PÚBLICO</T>
      <g opacity={half}><T x={810} y={760} fs={44} fill={PAPER}>LO OCULTO</T></g>
    </Stage>
  );
};

/* l14 Ocho de abril. Dos días después de la identificación, Carabineros llega a la heladería para entrevistarlo. */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const d = usePop(-0.05, 10);
  const arrive = t > wt(p, 9) - 0.3;
  const ek = usePop(wt(p, 14) - 0.1, 9);
  const cx = tw(t, wt(p, 9) - 0.3, wt(p, 12), 1400, 820);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1200]} text={arrive ? <Pill x={540} y={330} k={ek} txt="PARA ENTREVISTARLO" fs={56} fill={TAPE} /> : null}>
      {!arrive ? (
        <g>
          <rect width={1080} height={1920} fill={NIGHT} />
          <DateCard y={1000} k={d} day="8" month="ABRIL" year="2006" />
        </g>
      ) : (
        <g>
          <rect width={1080} height={1920} fill="#d48a5a" />
          <rect width={1080} height={700} fill="#e8b07a" />
          <rect y={1360} width={1080} height={560} fill="#3a3530" />
          <Shop x={380} y={1360} s={0.9} t={t} />
          <Car x={cx} y={1520} s={0.85} t={t} flip />
        </g>
      )}
    </Stage>
  );
};

/* l15 Según la versión policial, Martínez se encierra... y se quita la vida. */
const S15: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  const dim = tw(t, wt(p, 7), wt(p, 11) + 0.4, 0, 0.75);
  return (
    <Stage bg="#1b1712" push={0.03} origin={[540, 1000]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>VERSIÓN POLICIAL</Title>}>
      <rect width={1080} height={1920} fill="#1b1712" />
      <g transform="translate(540 1360)">
        <rect x={-220} y={-700} width={440} height={700} fill="#5a4a3a" stroke={C.ink} strokeWidth={10} />
        <rect x={-180} y={-660} width={360} height={290} fill="none" stroke="#4a3c2e" strokeWidth={8} />
        <rect x={-180} y={-330} width={360} height={290} fill="none" stroke="#4a3c2e" strokeWidth={8} />
        <circle cx={160} cy={-350} r={16} fill="#d6c08a" />
        <rect x={-260} y={-10} width={520} height={20} fill="#2a2018" />
      </g>
      <rect y={1350} width={1080} height={8} fill={LAMP} opacity={0.4 * (1 - dim)} />
      <rect width={1080} height={1920} fill="#000" opacity={dim} />
    </Stage>
  );
};

/* l16 Su familia acusó a los uniformados de haberle disparado. Pero la justicia militar concluyó que fue un suicidio. */
const S16: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 11) - 0.1, 9);
  const tilt = tw(t, wt(p, 9), wt(p, 16), 0, -1);
  return (
    <Stage bg={NAVY} push={0.04} origin={[540, 1000]} text={
      <g>
        <Pill x={540} y={300} k={a} txt="LA FAMILIA ACUSÓ" fs={56} fill={PAPER} />
        <Pill x={540} y={440} k={b} txt="JUSTICIA MILITAR: SUICIDIO" fs={46} fill={TAPE} />
      </g>
    }>
      <rect width={1080} height={1920} fill={NAVY} />
      {/* balanza */}
      <g transform="translate(540 1000)">
        <rect x={-14} y={-300} width={28} height={520} fill="#c9a24a" stroke={C.ink} strokeWidth={6} />
        <rect x={-150} y={200} width={300} height={40} rx={10} fill="#c9a24a" stroke={C.ink} strokeWidth={6} />
        <g transform={`rotate(${tilt * 10} 0 -280)`}>
          <rect x={-330} y={-292} width={660} height={24} rx={10} fill="#c9a24a" stroke={C.ink} strokeWidth={6} />
          {[-300, 300].map((x, i) => (
            <g key={i} transform={`translate(${x} -280) rotate(${-tilt * 10})`}>
              <path d="M 0 0 L -90 180 M 0 0 L 90 180" stroke="#c9a24a" strokeWidth={5} />
              <path d="M -120 180 Q 0 250 120 180 Z" fill="#c9a24a" stroke={C.ink} strokeWidth={6} />
              <T y={150} fs={34} fill={PAPER}>{i === 0 ? 'FAMILIA' : 'TRIBUNAL'}</T>
            </g>
          ))}
        </g>
      </g>
    </Stage>
  );
};

/* l17 Con su muerte, el principal sospechoso se llevó muchas respuestas. */
const S17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 8) - 0.1, 9);
  return (
    <Stage bg="#0b0f17" push={0.07} origin={[540, 1000]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>SIN RESPUESTAS</Title>}>
      <rect width={1080} height={1920} fill="#0b0f17" />
      {Array.from({ length: 9 }).map((_, i) => {
        const y = 1300 - ((t * 120 + i * 140) % 800);
        return <g key={i} opacity={Math.max(0, (y - 500) / 800)}><T x={180 + (i % 3) * 360 + Math.sin(t + i) * 30} y={y} fs={110} fill="#5d7391">?</T></g>;
      })}
    </Stage>
  );
};

/* l18 Pero su viuda encontró una carta de veinte páginas. */
const S18: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 7) - 0.1, 9);
  return (
    <Stage bg="#1d1a17" push={0.06} origin={[540, 1050]} text={<Title y={300} max={120} k={a} fill={PAPER} rot={-2}>20 PÁGINAS</Title>}>
      <Room />
      {Array.from({ length: 6 }).map((_, i) => {
        const k = popLite(t, 0.2 + i * 0.18);
        return k > 0 && (
          <g key={i} transform={`translate(${540 + (i - 2.5) * 14} ${1040 - i * 10}) rotate(${(i - 2.5) * 3}) scale(${Math.min(1, k)})`}>
            <rect x={-280} y={-370} width={560} height={740} fill="#f4efe2" stroke={C.ink} strokeWidth={6} />
            {i === 5 && Array.from({ length: 13 }).map((_, j) => <path key={j} d={`M -220 ${-300 + j * 50} q 60 -10 120 0 t 120 0 t ${j % 4 === 3 ? 60 : 200} 0`} stroke="#3a4a6a" strokeWidth={5} fill="none" />)}
          </g>
        );
      })}
    </Stage>
  );
};

/* l19 En ella, Martínez aseguraba que Hans lo extorsionaba: le exigía dinero... amenazando con decir que era su hijo biológico. */
const S19: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 7) - 0.1, 9), b = usePop(wt(p, 17) - 0.1, 9);
  const coins = tw(t, wt(p, 9), wt(p, 10) + 0.6, 0, 1);
  return (
    <Stage bg="#1d1a17" push={0.05} origin={[540, 1050]} text={
      <g>
        <Title y={280} max={120} k={a} fill={RED} rot={-2}>EXTORSIÓN</Title>
        <Pill x={540} y={420} k={b} txt="«SOY TU HIJO»" fs={60} fill={TAPE} />
      </g>
    }>
      <Room />
      <g transform="translate(540 1000) rotate(-3)">
        <rect x={-300} y={-320} width={600} height={640} fill="#f4efe2" stroke={C.ink} strokeWidth={7} />
        <T y={-250} fs={34} fill="#3a4a6a" family="Georgia, serif" italic>(según su carta)</T>
        {Array.from({ length: 9 }).map((_, j) => <path key={j} d={`M -230 ${-180 + j * 52} q 60 -10 120 0 t 120 0 t ${j % 3 === 2 ? 80 : 200} 0`} stroke="#3a4a6a" strokeWidth={5} fill="none" />)}
      </g>
      {Array.from({ length: 6 }).map((_, i) => {
        const y = 700 + coins * (500 + i * 40) - (1 - coins) * 200;
        return coins > 0 && <g key={i} transform={`translate(${250 + i * 110} ${Math.min(1340, y)})`}><ellipse rx={44} ry={16} fill="#c9a24a" stroke={C.ink} strokeWidth={5} /><T y={2} fs={24} fill={C.ink}>$</T></g>;
      })}
    </Stage>
  );
};

/* l20 Martínez decía haberle creído, por una relación breve que tuvo en 1984. */
const S20: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 11) - 0.1, 9);
  return (
    <Stage bg="#3a3022" push={0.05} origin={[540, 1000]} text={<Title y={300} max={150} k={a} fill={PAPER} rot={-2}>1984</Title>}>
      <rect width={1080} height={1920} fill="#3a3022" />
      <g transform="translate(540 1000) rotate(3)">
        <rect x={-300} y={-330} width={600} height={620} fill="#f1e6cc" stroke={C.ink} strokeWidth={8} />
        <rect x={-260} y={-290} width={520} height={460} fill="#b49a72" />
        <Sil id="b20a" col="#6b5236"><Fig x={-90} y={150} s={0.6} v={1} /></Sil>
        <Sil id="b20b" col="#6b5236"><Fig x={90} y={150} s={0.6} v={2} flip /></Sil>
      </g>
      <rect width={1080} height={1920} fill="#c9a24a" opacity={0.08} />
    </Stage>
  );
};

/* l21 Pero un examen de ADN, hecho después, descartó la paternidad. Hans no era su hijo. */
const S21: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  return (
    <Stage bg={NAVY} push={0.05} origin={[540, 1000]} text={<Title y={290} max={140} k={a} fill={COLD} rot={-2}>ADN</Title>}>
      <rect width={1080} height={1920} fill={NAVY} />
      <Dna x={540} y={1000} t={t} h={720} />
      <Stamp x={540} y={1030} k={popLite(t, wt(p, 7) - 0.1)} txt="PATERNIDAD DESCARTADA" fs={52} />
      <Pill x={540} y={1300} k={popLite(t, wt(p, 11) - 0.1)} txt="NO ERA SU HIJO" fs={56} fill={PAPER} />
    </Stage>
  );
};

/* l22 En 2007, la Fiscalía concluyó que Martínez era el autor del crimen. */
const S22: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1000]} text={<Title y={290} max={140} k={a} fill={PAPER} rot={-2}>2007</Title>}>
      <rect width={1080} height={1920} fill={NIGHT} />
      <Card x={540} y={1000} s={1.1} rot={-2} photo={false} title="FISCALÍA · CONCLUSIÓN" rows={['CASO: HANS POZO', 'AUTOR: J. MARTÍNEZ A.', 'ESTADO: FALLECIDO']}>
        <Stamp x={120} y={170} k={popLite(t, wt(p, 11) - 0.1)} txt="AUTOR" fs={64} />
      </Card>
    </Stage>
  );
};

/* l23 Aun así, quedó una duda: ¿actuó solo? Nunca se probó la participación de otras personas. */
const S23: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9), b = usePop(wt(p, 9) - 0.1, 9);
  return (
    <Stage bg="#141b28" push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={130} k={a} fill={TAPE} rot={-2}>¿ACTUÓ SOLO?</Title>
        <Pill x={540} y={420} k={b} txt="NUNCA SE PROBÓ OTRA COSA" fs={46} fill={PAPER} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#141b28" />
      <Sil id="b23" col="#3a1a1a"><Fig x={540} y={1380} s={1} v={2} /></Sil>
      {[260, 820].map((x, i) => (
        <g key={i} opacity={0.25 + 0.15 * Math.sin(t * 2 + i)}>
          <Sil id={`b23${i}`} col="#2a3a52"><Fig x={x} y={1380} s={0.8} v={i} flip={i === 1} /></Sil>
          <T x={x} y={1000} fs={100} fill={COLD}>?</T>
        </g>
      ))}
    </Stage>
  );
};

/* l24 En abril de 2013, siete años después, la justicia cerró definitivamente el caso. */
const S24: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  const close = tw(t, wt(p, 10), wt(p, 12), 0, 1);
  return (
    <Stage bg="#1d1a17" push={0.04} origin={[540, 1000]} text={<Title y={290} max={120} k={a} fill={PAPER} rot={-2}>ABRIL DE 2013</Title>}>
      <Room />
      <g transform="translate(540 1050)">
        <rect x={-340} y={-200} width={680} height={420} rx={10} fill="#c9a24a" stroke={C.ink} strokeWidth={8} />
        <path d="M -340 -200 L -340 -250 L -120 -250 L -90 -200 Z" fill="#c9a24a" stroke={C.ink} strokeWidth={8} />
        <g transform={`translate(0 -200) scale(1 ${1 - close * 0.9})`}><rect x={-320} y={-260} width={640} height={260} fill="#f4efe2" stroke={C.ink} strokeWidth={6} /></g>
        <T y={-90} fs={48} fill={C.ink}>CASO HANS POZO</T>
        <T y={-30} fs={36} fill="#5a4a30">2006 – 2013</T>
      </g>
      <Stamp x={540} y={1170} k={popLite(t, wt(p, 12) - 0.1)} txt="CASO CERRADO" fs={78} />
    </Stage>
  );
};

/* l25 No hubo juicio. El único sospechoso estaba muerto. */
const S25: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  return (
    <Stage bg={NAVY} push={0.05} origin={[540, 1000]} text={<Title y={300} max={130} k={a} fill={PAPER} rot={-2}>SIN JUICIO</Title>}>
      <rect width={1080} height={1920} fill={NAVY} />
      <g transform="translate(540 1050)" opacity={0.85}>
        <rect x={-380} y={-40} width={760} height={60} fill="#5a4a3a" stroke={C.ink} strokeWidth={7} />
        <rect x={-340} y={20} width={680} height={300} fill="#4a3c2e" stroke={C.ink} strokeWidth={7} />
        <g transform={`rotate(${-20 + Math.sin(t) * 2} -60 -60)`}>
          <rect x={-200} y={-120} width={180} height={80} rx={14} fill="#6b5236" stroke={C.ink} strokeWidth={6} />
          <rect x={-120} y={-44} width={24} height={140} fill="#6b5236" stroke={C.ink} strokeWidth={5} transform="rotate(-90 -108 -44)" />
        </g>
        <T y={170} fs={44} fill="#8a7a62">SALA VACÍA</T>
      </g>
    </Stage>
  );
};

/* l26 El caso dejó una lección dura: un joven pudo desaparecer sin que nadie lo buscara. */
const S26: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const fade = tw(t, wt(p, 9), wt(p, 14), 1, 0.12);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1200]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>UNA LECCIÓN DURA</Title>}>
      <Skyline t={t} horizon={1360} />
      <g opacity={fade}><Sil id="b26" col="#2a3a52"><Fig x={540} y={1420} s={0.9} v={0} /></Sil></g>
    </Stage>
  );
};

/* l27 Y obligó a la policía a identificar a una víctima sin nombre, sin denuncia y sin familia que preguntara por él. */
const S27: React.FC<SP> = (p) => {
  const { t } = useT();
  const items = [[wt(p, 11), 'SIN NOMBRE'], [wt(p, 13), 'SIN DENUNCIA'], [wt(p, 16), 'SIN FAMILIA QUE PREGUNTARA']] as const;
  return (
    <Stage bg={NAVY} push={0.04} origin={[540, 1000]} text={null}>
      <rect width={1080} height={1920} fill={NAVY} />
      <Print x={540} y={760} r={200} col="#2f4466" sw={8} />
      {items.map(([w, l], i) => (
        <Pill key={i} x={540} y={1000 + i * 150} k={Math.min(1, popLite(t, w - 0.1))} txt={l} fs={i === 2 ? 44 : 56} fill={i === 2 ? TAPE : PAPER} />
      ))}
    </Stage>
  );
};

/* l28 En 2022, una placa en el Memorial por la Diversidad del Cementerio General recordó a Hans Pozo. */
const S28: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  const pl = popLite(t, wt(p, 5) - 0.1);
  return (
    <Stage bg="#2a3346" push={0.05} origin={[540, 1100]} text={<Title y={290} max={140} k={a} fill={PAPER} rot={-2}>2022</Title>}>
      <rect width={1080} height={1920} fill="#7d93b0" />
      <rect y={1250} width={1080} height={670} fill="#5a6b52" />
      {[140, 940].map((x) => <g key={x}><rect x={x - 16} y={700} width={32} height={560} fill="#4a3c2e" /><circle cx={x} cy={680} r={120} fill="#4c6a46" /></g>)}
      {pl > 0 && (
        <g transform={`translate(540 1060) scale(${Math.min(1, pl)})`}>
          <rect x={-300} y={-220} width={600} height={400} rx={14} fill="#8a8f96" stroke={C.ink} strokeWidth={9} />
          <rect x={-270} y={-190} width={540} height={340} rx={8} fill="#a7adb5" />
          <T y={-110} fs={36} fill="#2f343b">MEMORIAL POR LA DIVERSIDAD</T>
          <T y={-20} fs={72} fill="#2f343b">HANS POZO</T>
          <T y={70} fs={40} fill="#2f343b">1985 – 2006</T>
        </g>
      )}
      {[-1, 1].map((d, i) => (
        <g key={i} transform={`translate(${540 + d * 200} 1290)`}>
          {[0, 1, 2, 3].map((j) => <circle key={j} cx={(j - 1.5) * 26} cy={-20 - (j % 2) * 18} r={20} fill={['#e8423a', '#f4b7c5', '#f2c230', '#fff'][j]} stroke={C.ink} strokeWidth={4} />)}
          <path d="M -40 0 L 0 -10 L 40 0" stroke="#3c6a36" strokeWidth={6} fill="none" />
        </g>
      ))}
      <Candle x={540} y={1330} s={0.7} t={t} />
    </Stage>
  );
};

/* l29 Tenía veinte años. Y su nombre merece ser recordado como algo más que un titular. */
const S29: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  const burn = tw(t, wt(p, 8), wt(p, 14) + 0.3, 0, 1);
  return (
    <Stage bg="#0b0f17" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={300} max={130} k={a} fill={PAPER} rot={-2}>20 AÑOS</Title>
        <OText x={540} y={1050} size={110} fill={LAMP} opacity={burn}>HANS POZO</OText>
      </g>
    }>
      <rect width={1080} height={1920} fill="#0b0f17" />
      <g opacity={1 - burn}><Paper x={540} y={1020} s={1.05} rot={-3} head="EL DESCUARTIZADO" sub="DE PUENTE ALTO" fs={74} /></g>
      {[260, 400, 680, 820].map((x, i) => <Candle key={i} x={x} y={1330} s={0.6} t={t} i={i} />)}
    </Stage>
  );
};

/* l30 Y tú, ¿crees que actuó solo? Te leo en los comentarios. Síguenos para más historias de Chile Contado. */
const S30: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1, 9);
  const cm = wt(p, 6) - 0.1;
  const bub = usePop(cm, 9);
  const tag = usePop(wt(p, 11) - 0.1, 12);
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} fill={TAPE} rot={-2}>¿ACTUÓ SOLO?</Title>
        <Bubble x={700} y={760} k={t > cm ? bub : 0} txt="¡COMENTA!" w={200} fs={60} />
        <Tag k={tag} />
      </g>
    }>
      <Skyline t={t} horizon={1360} />
      <Sil id="b30" col="#05080e"><Fig x={330} y={1420} s={1.1} v={1} /></Sil>
    </Stage>
  );
};

export const HC07: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30]} duration={HC07_DURATION} />;

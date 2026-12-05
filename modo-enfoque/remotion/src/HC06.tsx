import React from 'react';
import timeline from './hc06_timeline.json';
import { C, OText, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Pill, rnd } from './HC01';
import {
  NIGHT, NAVY, SLATE, PAPER, RED, TAPE, COLD, LAMP, T, Sil, Fig, Skyline, Lot, Dog, Tape, Car, MapSur, Paper, Print, Cupid,
  Stamp, Card, DateCard, Garita, Dna, Bars, Tag, Loupe,
} from './HP';

/* Chile Contado · Caso Hans Pozo · Parte 1: «El hallazgo que paralizó a Santiago» */
const LINES = timeline.lines as Line[];
export const HC06_DURATION = shortDuration(timeline);

/* l01 Marzo de 2006. Un perro deambula por un sitio eriazo de Puente Alto... con algo que nadie esperaba. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 15) - 0.1, 9);
  const dx = tw(t, 0, 6.5, -180, 620, (x) => x);
  return (
    <Stage bg={NIGHT} push={0.06} origin={[540, 1200]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>MARZO DE 2006</Title>
        <Pill x={540} y={420} k={b} txt="ALGO QUE NADIE ESPERABA" fs={48} fill={TAPE} />
      </g>
    }>
      <Lot t={t} />
      <Dog x={dx} y={1300} s={0.9} t={t} carry />
    </Stage>
  );
};

/* l02 Era un pie humano. Y era solo el comienzo de uno de los casos más estremecedores... */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 8) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} fill="#fff" rot={-2}>RESTOS HUMANOS</Title>
        <Title y={420} max={84} k={b} fill={RED} rot={2}>SOLO EL COMIENZO</Title>
      </g>
    }>
      <Lot t={t} lamp={false} />
      <Tape y={900} rot={-8} k={tw(t, 0.2, 1.2, 0, 1)} />
      <Tape y={1060} rot={6} k={tw(t, 0.8, 1.8, 0, 1)} />
      <Car x={760} y={1380} s={0.9} t={t} />
    </Stage>
  );
};

/* l03 Esto es Chile Contado. Hoy: el caso Hans Pozo. Primera parte. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 6) - 0.1, 9), c = usePop(wt(p, 9) - 0.1, 10);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 900]} text={
      <g>
        <Title y={420} max={130} k={a} fill={PAPER} rot={-2}>CHILE CONTADO</Title>
        <Title y={900} max={110} k={b} fill={TAPE} rot={1}>CASO HANS POZO</Title>
        <Pill x={540} y={1080} k={c} txt="PARTE 1" fs={64} fill={RED} col="#fff" />
      </g>
    }>
      <Skyline t={t} horizon={1360} />
      <rect width={1080} height={1920} fill={NIGHT} opacity={0.35} />
    </Stage>
  );
};

/* l04 27 de marzo de 2006. Cerca de la población Marta Brunet, en Puente Alto, al sur de Santiago. */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const d = usePop(-0.05, 10);
  const m = t > wt(p, 7) - 0.2;
  const mk = usePop(wt(p, 10) - 0.1, 9);
  return (
    <Stage bg="#1a2536" push={0.05} origin={[830, 1000]} text={m ? <Title y={300} max={96} k={mk} fill={PAPER} rot={-2}>POBL. MARTA BRUNET</Title> : null}>
      {!m ? (
        <g>
          <rect width={1080} height={1920} fill={NIGHT} />
          <DateCard y={950} k={d} day="27" month="MARZO" year="2006" />
        </g>
      ) : (
        <MapSur t={t} hl={['PUENTE ALTO']} pins={[{ at: wt(p, 14) - 0.1, x: 800, y: 960 }]} />
      )}
    </Stage>
  );
};

/* l05 Un vecino ve al perro con algo extraño entre los dientes. Se acerca... y llama de inmediato a la policía. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const call = wt(p, 14) - 0.1;
  const walk = tw(t, wt(p, 11), wt(p, 13), 0, 1);
  const b = usePop(call, 10);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1200]} text={<Bubble x={380} y={560} k={t > call ? b : 0} txt="¡ALÓ, POLICÍA!" w={250} fs={56} />}>
      <Lot t={t} />
      <Dog x={760} y={1320} s={0.8} t={t} walk={false} flip carry />
      <Sil id="s6v"><Fig x={240 + walk * 120} y={1340} s={0.85} v={1} pose={t > call ? { la: [-14, -6], ra: [130, 150] } : { la: [-14, -6], ra: [14, 6], ll: [Math.sin(t * 8) * 10 * walk, 0], rl: [-Math.sin(t * 8) * 10 * walk, 0] }} /></Sil>
      {t > call && <rect x={300 + walk * 120} y={1000} width={26} height={44} rx={6} fill={LAMP} opacity={0.9} />}
    </Stage>
  );
};

/* l06 Al día siguiente, la PDI encuentra más restos en el mismo sector. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 8) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1200]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>AL DÍA SIGUIENTE</Title>
        <Pill x={540} y={420} k={b} txt="MÁS HALLAZGOS" fs={56} fill={TAPE} />
      </g>
    }>
      <Lot t={t} lamp={false} />
      <Tape y={1060} rot={-4} />
      {[[300, 0.2], [620, 0.9], [860, 1.6]].map(([x, d], i) => (
        <g key={i}>
          <path d={`M ${(x as number) - 120} 1380 L ${x} 760 L ${(x as number) + 120} 1380 Z`} fill={LAMP} opacity={0.08 + 0.04 * Math.sin(t * 3 + i)} />
          <Sil id={`s6d${i}`}><Fig x={x as number} y={1400} s={0.7} v={i} flip={i === 2} pose={{ la: [-14, -6], ra: [70, 95] }} /></Sil>
          {t > (d as number) && <circle cx={(x as number) + 70} cy={1160} r={14} fill={LAMP} />}
        </g>
      ))}
    </Stage>
  );
};

/* l07 Y durante una semana, los hallazgos se repiten: en distintos puntos de Puente Alto... y luego en San Bernardo. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9);
  const pa = wt(p, 12) - 0.1, sb = wt(p, 17) - 0.1;
  return (
    <Stage bg="#1a2536" push={0.04} origin={[540, 1000]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>UNA SEMANA</Title>}>
      <MapSur t={t} hl={t > sb ? ['PUENTE ALTO', 'SAN BERNARDO'] : ['PUENTE ALTO']} pins={[
        { at: pa, x: 760, y: 950 }, { at: pa + 0.3, x: 880, y: 1080 }, { at: pa + 0.6, x: 720, y: 1090 },
        { at: sb, x: 250, y: 1020 },
      ]} />
    </Stage>
  );
};

/* l08 Los exámenes de ADN confirman lo peor: todos los restos pertenecen a una sola persona. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9), b = usePop(wt(p, 12) - 0.1, 9);
  return (
    <Stage bg={NAVY} push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={150} k={a} fill={COLD} rot={-2}>ADN</Title>
        <Title y={430} max={100} k={b} fill={PAPER} rot={2}>UNA SOLA PERSONA</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill={NAVY} />
      <Dna x={540} y={1000} t={t} h={760} />
      <Stamp x={540} y={1240} k={popLite(t, wt(p, 13) - 0.1)} txt="COINCIDENCIA" fs={70} />
    </Stage>
  );
};

/* l09 La prensa lo bautiza: «El descuartizado de Puente Alto». */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const k = popLite(t, wt(p, 1) - 0.1), k2 = popLite(t, wt(p, 11) - 0.1);
  return (
    <Stage bg="#1b1b22" push={0.06} origin={[540, 1000]} text={null}>
      <rect width={1080} height={1920} fill="#1b1b22" />
      {k > 0 && <Paper x={540 - 80} y={820} s={Math.min(1, k) * 0.85} rot={-10} head="¿QUIÉN ES?" sub="Misterio en el sur de Santiago" fs={80} name="EL VESPERTINO" />}
      {k2 > 0 && <Paper x={540} y={1040} s={Math.min(1.08, k2) * 1.12} rot={-3} head="EL DESCUARTIZADO" sub="DE PUENTE ALTO" fs={74} />}
    </Stage>
  );
};

/* l10 Pero había un problema enorme. Nadie sabía quién era la víctima. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.06} origin={[540, 1000]} text={<Title y={300} max={120} k={a} fill={PAPER} rot={-2}>¿QUIÉN ERA?</Title>}>
      <rect width={1080} height={1920} fill={NIGHT} />
      <Card x={540} y={1000} s={1.1} rot={-2} title="VÍCTIMA N.N." rows={['NOMBRE: ???', 'EDAD: ???', 'DOMICILIO: ???', 'DENUNCIA: NO']} />
      <Stamp x={600} y={1250} k={popLite(t, wt(p, 9) - 0.1)} txt="SIN IDENTIFICAR" fs={58} />
    </Stage>
  );
};

/* l11 El asesino había intentado borrar su identidad: le quitó las huellas de los dedos... y los tatuajes. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  const er1 = tw(t, wt(p, 9), wt(p, 13), 1, 0);
  const er2 = tw(t, wt(p, 15), wt(p, 19), 1, 0);
  return (
    <Stage bg={NAVY} push={0.04} origin={[540, 1000]} text={<Title y={300} max={110} k={a} fill={RED} rot={-2}>IDENTIDAD BORRADA</Title>}>
      <rect width={1080} height={1920} fill={NAVY} />
      <g opacity={0.25 + 0.75 * er1}><Print x={320} y={960} r={150} col={COLD} /></g>
      <T x={320} y={1210} fs={44} fill={PAPER}>HUELLAS</T>
      <g opacity={0.25 + 0.75 * er2}><Cupid x={770} y={960} s={0.85} col={COLD} /></g>
      <T x={770} y={1210} fs={44} fill={PAPER}>TATUAJES</T>
      {er1 < 0.6 && <path d="M 200 840 L 440 1080 M 440 840 L 200 1080" stroke={RED} strokeWidth={14} strokeLinecap="round" />}
      {er2 < 0.6 && <path d="M 650 840 L 890 1080 M 890 840 L 650 1080" stroke={RED} strokeWidth={14} strokeLinecap="round" />}
    </Stage>
  );
};

/* l12 Y nadie había denunciado su desaparición. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1000]} text={<Title y={300} max={100} k={a} fill={PAPER} rot={-2}>NADIE LO BUSCABA</Title>}>
      <rect width={1080} height={1920} fill={NIGHT} />
      <g transform="translate(540 1000)">
        <rect x={-300} y={-300} width={600} height={560} fill="#d9cfb8" stroke={C.ink} strokeWidth={8} />
        <T y={-240} fs={48} fill={C.ink}>DENUNCIAS</T>
        <T y={-190} fs={34} fill="#555">PRESUNTA DESGRACIA</T>
        {[-110, -30, 50, 130].map((y) => <line key={y} x1={-250} x2={250} y1={y} y2={y} stroke="#a89f8a" strokeWidth={4} />)}
        <T y={10} fs={110} fill="#a89f8a">0</T>
      </g>
    </Stage>
  );
};

/* l13 El 30 de marzo, la Fiscalía publica un retrato hablado, elaborado por el Servicio Médico Legal. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), b = usePop(wt(p, 8) - 0.1, 9);
  const dr = tw(t, wt(p, 8), wt(p, 15), 0, 1, (x) => x);
  return (
    <Stage bg="#22201c" push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>30 DE MARZO</Title>
        <Pill x={540} y={420} k={b} txt="RETRATO HABLADO" fs={56} fill={TAPE} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#22201c" />
      <g transform="translate(540 1000) rotate(-2)">
        <rect x={-320} y={-400} width={640} height={800} fill="#f4f0e6" stroke={C.ink} strokeWidth={8} />
        <g stroke="#555" strokeWidth={6} fill="none" strokeLinecap="round">
          <path d="M -150 -40 Q -160 -260 0 -270 Q 160 -260 150 -40 Q 140 140 0 190 Q -140 140 -150 -40 Z" strokeDasharray={`${1500 * dr} 1500`} />
          {dr > 0.5 && <path d="M -150 -120 Q -120 -230 0 -240 Q 120 -230 150 -120" opacity={(dr - 0.5) * 2} />}
          {dr > 0.7 && <path d="M -90 310 Q 0 260 90 310 M -150 360 L -230 400 M 150 360 L 230 400" opacity={(dr - 0.7) * 3} />}
        </g>
        <T y={-20} fs={170} fill="#999" family="Georgia, serif">{dr > 0.4 ? '?' : ''}</T>
        <T y={360} fs={34} fill="#555">SE BUSCA IDENTIFICAR</T>
      </g>
    </Stage>
  );
};

/* l14 Se toman muestras de ADN a trece posibles familiares. Todas... negativas. */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const neg = wt(p, 10) - 0.1;
  return (
    <Stage bg={NAVY} push={0.05} origin={[540, 1000]} text={<Title y={290} max={110} k={a} fill={PAPER} rot={-2}>13 MUESTRAS</Title>}>
      <rect width={1080} height={1920} fill={NAVY} />
      {Array.from({ length: 13 }).map((_, i) => {
        const x = 170 + (i % 5) * 185, y = 640 + Math.floor(i / 5) * 270;
        const k = popLite(t, 0.15 + i * 0.18);
        return k > 0 && (
          <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`}>
            <rect x={-30} y={-90} width={60} height={170} rx={28} fill="#dfe9f3" stroke={C.ink} strokeWidth={6} />
            <rect x={-30} y={-30} width={60} height={110} rx={28} fill={COLD} opacity={0.7} />
            <rect x={-36} y={-110} width={72} height={30} rx={8} fill={SLATE} stroke={C.ink} strokeWidth={5} />
            {t > neg + i * 0.04 && <path d="M -40 -40 L 40 60 M 40 -40 L -40 60" stroke={RED} strokeWidth={12} strokeLinecap="round" />}
          </g>
        );
      })}
      <Stamp x={540} y={1300} k={popLite(t, neg + 0.4)} txt="NEGATIVO" fs={80} />
    </Stage>
  );
};

/* l15 Pero los peritos no se rinden. Con pequeños restos de piel, reconstruyen las diez huellas, una por una. */
const S15: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 11) - 0.1, 9);
  const pr = tw(t, wt(p, 6), wt(p, 18) + 0.3, 0, 1, (x) => x);
  return (
    <Stage bg={NAVY} push={0.04} origin={[540, 1000]} text={<Title y={290} max={110} k={a} fill={COLD} rot={-2}>10 HUELLAS</Title>}>
      <rect width={1080} height={1920} fill={NAVY} />
      {Array.from({ length: 10 }).map((_, i) => {
        const x = 150 + (i % 5) * 195, y = 720 + Math.floor(i / 5) * 360;
        const pi = Math.max(0, Math.min(1, pr * 10 - i));
        return (
          <g key={i}>
            <rect x={x - 80} y={y - 120} width={160} height={220} rx={16} fill="#1f2f48" stroke="#3c5476" strokeWidth={5} />
            <Print x={x} y={y - 10} r={62} prog={pi} sw={5} col={pi >= 1 ? '#bfe0ff' : COLD} />
            <T x={x} y={y + 80} fs={30} fill="#8aa6c6">{`${i + 1}`}</T>
          </g>
        );
      })}
      <Loupe x={150 + (Math.min(9, Math.floor(pr * 10)) % 5) * 195 + 40} y={720 + Math.floor(Math.min(9, Math.floor(pr * 10)) / 5) * 360 + 20} s={0.8} />
    </Stage>
  );
};

/* l16 Y aparece un detalle que el asesino pasó por alto: un tatuaje de Cupido, en una pierna. */
const S16: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 11) - 0.1, 9);
  const dr = tw(t, wt(p, 10), wt(p, 13) + 0.8, 0, 1, (x) => x);
  return (
    <Stage bg="#1b1b22" push={0.07} origin={[540, 1000]} text={<Title y={290} max={110} k={a} fill={TAPE} rot={-2}>UN CUPIDO</Title>}>
      <rect width={1080} height={1920} fill="#1b1b22" />
      <circle cx={540} cy={980} r={430} fill={LAMP} opacity={0.08} />
      <g transform="translate(540 1000) rotate(-4)">
        <rect x={-340} y={-300} width={680} height={600} fill="#eae4d6" stroke={C.ink} strokeWidth={8} />
        <rect x={-310} y={-270} width={620} height={500} fill="#cdb79c" />
        <Cupid x={0} y={-10} s={1.1} prog={dr} col="#2c4a72" />
        <T y={262} fs={32} fill="#444" family="'DejaVu Sans Mono', monospace">FOTO PERICIAL · TATUAJE</T>
      </g>
      <Loupe x={720} y={820} s={1.3} />
    </Stage>
  );
};

/* l17 Era un tatuaje hecho a mano, del tipo que se hace en la cárcel. */
const S17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9), b = usePop(wt(p, 12) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>HECHO A MANO</Title>
        <Pill x={540} y={420} k={b} txt="ESTILO CARCELARIO" fs={54} fill={TAPE} />
      </g>
    }>
      <rect width={1080} height={1920} fill={NIGHT} />
      <Cupid x={540} y={980} s={1.4} col="#5f86b8" />
      {/* aguja artesanal */}
      <g transform={`translate(${700 + Math.sin(t * 6) * 30} ${880 + Math.cos(t * 6) * 20}) rotate(35)`}>
        <rect x={-10} y={-180} width={20} height={170} rx={8} fill="#9aa3ab" stroke={C.ink} strokeWidth={5} />
        <line x1={0} y1={-10} x2={0} y2={40} stroke="#ccd" strokeWidth={5} />
      </g>
      <Bars op={tw(t, 0, wt(p, 12), 0, 0.85)} />
    </Stage>
  );
};

/* l18 Los detectives muestran la foto en los recintos penales... hasta que un interno lo reconoce. */
const S18: React.FC<SP> = (p) => {
  const { t } = useT();
  const rec = wt(p, 14) - 0.1;
  const b = usePop(rec, 10), c = usePop(wt(p, 18) - 0.1, 9);
  return (
    <Stage bg="#1b222e" push={0.05} origin={[540, 1100]} text={
      <g>
        <Bubble x={720} y={600} k={t > rec ? b : 0} txt="¡YO LO CONOZCO!" w={270} fs={54} />
        <Pill x={540} y={300} k={c} txt="EXCOMPAÑERO DE CELDA" fs={48} fill={TAPE} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#1b222e" />
      <rect y={1350} width={1080} height={570} fill="#11161f" />
      <Sil id="s18a"><Fig x={260} y={1380} s={0.95} v={0} pose={{ la: [-14, -6], ra: [80, 100] }} /></Sil>
      <g transform="translate(420 1050) rotate(-6)">
        <rect x={-70} y={-60} width={140} height={120} fill="#cdb79c" stroke={C.ink} strokeWidth={5} />
        <Cupid x={0} y={0} s={0.3} col="#2c4a72" />
      </g>
      <Sil id="s18b" col="#0a0e16"><Fig x={820} y={1380} s={0.95} v={2} flip pose={t > rec ? { la: [-14, -6], ra: [-110, -140] } : { la: [-14, -6], ra: [14, 6] }} /></Sil>
      <Bars op={0.9} />
    </Stage>
  );
};

/* l19 Con esa pista, las huellas se cruzan con los registros de Gendarmería. Y hay coincidencia. */
const S19: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 9) - 0.1, 9);
  const scan = tw(t, wt(p, 4), wt(p, 12), 0, 1);
  const hit = popLite(t, wt(p, 13) - 0.1);
  return (
    <Stage bg={NAVY} push={0.04} origin={[540, 1000]} text={<Title y={290} max={100} k={a} fill={PAPER} rot={-2}>REGISTRO PENITENCIARIO</Title>}>
      <rect width={1080} height={1920} fill={NAVY} />
      <g transform="translate(300 1000)">
        <rect x={-180} y={-240} width={360} height={480} rx={20} fill="#1f2f48" stroke={COLD} strokeWidth={6} />
        <Print x={0} y={-20} r={130} col="#bfe0ff" />
        <T y={200} fs={34} fill={COLD}>MUESTRA</T>
      </g>
      <g transform="translate(780 1000)">
        <rect x={-180} y={-240} width={360} height={480} rx={20} fill="#1f2f48" stroke={COLD} strokeWidth={6} />
        {scan < 1 ? <g opacity={0.6}><Print x={0} y={-20} r={130} col="#6b819e" prog={0.3 + 0.7 * ((t * 3) % 1)} /></g> : <Print x={0} y={-20} r={130} col="#bfe0ff" />}
        <T y={200} fs={34} fill={COLD}>REGISTRO</T>
        <line x1={-170} x2={170} y1={-230 + scan * 460} y2={-230 + scan * 460} stroke="#7fe0a0" strokeWidth={6} opacity={scan < 1 ? 0.9 : 0} />
      </g>
      <Stamp x={540} y={1320} k={hit} txt="COINCIDENCIA" fs={74} col="#2ecc71" rot={-4} />
    </Stage>
  );
};

/* l20 6 de abril de 2006. La PDI confirma su nombre: Hans Hernán Pozo Vergara. Veinte años. */
const S20: React.FC<SP> = (p) => {
  const { t } = useT();
  const d = usePop(-0.05, 10);
  const nm = t > wt(p, 13) - 0.2;
  const b = usePop(wt(p, 18) - 0.1, 10);
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1000]} text={nm ? <Pill x={540} y={1260} k={b} txt="20 AÑOS" fs={70} fill={TAPE} /> : null}>
      <rect width={1080} height={1920} fill={NIGHT} />
      {!nm ? <DateCard y={1000} k={d} day="6" month="ABRIL" year="2006" /> : (
        <g>
          <circle cx={540} cy={900} r={380} fill={LAMP} opacity={0.07} />
          <Sil id="s20" col="#2a3a52"><Fig x={540} y={1120} s={1.15} v={0} /></Sil>
          <OText x={540} y={460} size={88} fill={PAPER} scale={Math.min(1, popLite(t, wt(p, 14) - 0.1))} rot={-2}>HANS HERNÁN</OText>
          <OText x={540} y={570} size={88} fill={PAPER} scale={Math.min(1, popLite(t, wt(p, 16) - 0.1))} rot={-2}>POZO VERGARA</OText>
        </g>
      )}
    </Stage>
  );
};

/* l21 Su historia era tan dura como su final. */
const S21: React.FC<SP> = (p) => {
  const { t } = useT();
  return (
    <Stage bg="#0b0f17" push={0.08} origin={[540, 1100]} text={null}>
      <rect width={1080} height={1920} fill="#0b0f17" />
      <path d="M 560 520 L 760 520 L 1000 1420 L 320 1420 Z" fill={LAMP} opacity={0.08 + 0.01 * Math.sin(t * 9)} />
      <rect x={640} y={480} width={14} height={940} fill="#222c3a" />
      <rect y={1400} width={1080} height={520} fill="#0a0d14" />
      <Sil id="s21" col="#1a2536"><Fig x={640} y={1420} s={0.9} v={0} /></Sil>
    </Stage>
  );
};

/* l22 Su madre lo abandonó cuando tenía cuatro años. Creció entre hogares de acogida y la casa de un tío. */
const S22: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const homes = [wt(p, 10), wt(p, 11) + 0.2, wt(p, 15)].map((w) => popLite(t, w - 0.1));
  const kid = tw(t, wt(p, 9), wt(p, 18), 160, 900);
  return (
    <Stage bg="#1b2333" push={0.04} origin={[540, 1000]} text={<Title y={290} max={130} k={a} fill={PAPER} rot={-2}>4 AÑOS</Title>}>
      <rect width={1080} height={1920} fill="#1b2333" />
      <rect y={1250} width={1080} height={670} fill="#121826" />
      {[[220, 'HOGAR'], [520, 'HOGAR'], [830, 'TÍO']].map(([x, l], i) => homes[i] > 0 && (
        <g key={i} transform={`translate(${x} 1250) scale(${Math.min(1, homes[i])})`}>
          <rect x={-110} y={-200} width={220} height={200} fill="#2f3f58" stroke={C.ink} strokeWidth={6} />
          <path d="M -140 -196 L 0 -320 L 140 -196 Z" fill="#40557a" stroke={C.ink} strokeWidth={6} />
          <rect x={-30} y={-90} width={60} height={90} fill="#1b2333" />
          <rect x={-90} y={-170} width={50} height={46} fill={LAMP} opacity={0.6} />
          <T y={-380} fs={40} fill={PAPER}>{l as string}</T>
        </g>
      ))}
      <Sil id="s22" col="#0a0e16"><Fig x={kid} y={1400} s={0.5} v={1} pose={{ la: [-14, -6], ra: [14, 6], ll: [Math.sin(t * 7) * 12, 0], rl: [-Math.sin(t * 7) * 12, 0] }} /></Sil>
    </Stage>
  );
};

/* l23 A los dieciséis, cayó en la pasta base. Vinieron la calle, los robos, la cárcel... y la ruptura con su familia. */
const S23: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9);
  const items = [[wt(p, 6), 'PASTA BASE'], [wt(p, 10), 'LA CALLE'], [wt(p, 12), 'ROBOS'], [wt(p, 14), 'LA CÁRCEL'], [wt(p, 17), 'SIN FAMILIA']] as const;
  return (
    <Stage bg={NIGHT} push={0.04} origin={[540, 1000]} text={<Title y={290} max={120} k={a} fill={PAPER} rot={-2}>A LOS 16</Title>}>
      <rect width={1080} height={1920} fill={NIGHT} />
      <line x1={540} x2={540} y1={540} y2={1340} stroke="#3c4a5e" strokeWidth={8} />
      {items.map(([w, l], i) => {
        const k = popLite(t, w - 0.1);
        return k > 0 && (
          <g key={i} transform={`translate(540 ${580 + i * 185}) scale(${Math.min(1, k)})`}>
            <circle r={22} fill={i === 4 ? RED : COLD} stroke={C.ink} strokeWidth={5} />
            <rect x={i % 2 ? -440 : 50} y={-44} width={390} height={88} rx={44} fill={i === 4 ? RED : SLATE} stroke={C.ink} strokeWidth={6} />
            <T x={i % 2 ? -245 : 245} y={4} fs={46} fill={PAPER}>{l}</T>
          </g>
        );
      })}
    </Stage>
  );
};

/* l24 Tenía una hija pequeña. Y en sus últimos meses, vivía en situación de calle. */
const S24: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 11) - 0.1, 9);
  const street = t > wt(p, 4) - 0.2;
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={110} k={street ? 0 : a} fill={PAPER} rot={-2}>UNA HIJA PEQUEÑA</Title>
        <Title y={280} max={90} k={b} fill={TAPE} rot={-2}>SITUACIÓN DE CALLE</Title>
      </g>
    }>
      {!street ? (
        <g>
          <rect width={1080} height={1920} fill="#1b2333" />
          <circle cx={540} cy={1000} r={300} fill={LAMP} opacity={0.08} />
          <path d="M 540 1080 C 360 940 400 760 540 860 C 680 760 720 940 540 1080 Z" fill="none" stroke={RED} strokeWidth={14} opacity={0.6} />
          <Sil id="s24k" col="#2a3a52"><Fig x={540} y={1320} s={0.45} v={2} /></Sil>
        </g>
      ) : (
        <g>
          <Skyline t={t} horizon={1250} />
          <rect x={160} y={1250} width={760} height={30} fill="#3c4a5e" />
          <g transform="translate(480 1290)">
            <rect x={-160} y={-40} width={320} height={50} rx={10} fill="#6b5a44" stroke={C.ink} strokeWidth={5} />
            <rect x={-150} y={-90} width={160} height={60} rx={12} fill="#4a5a70" stroke={C.ink} strokeWidth={5} />
          </g>
          <Sil id="s24" col="#05080e"><Fig x={760} y={1420} s={0.75} v={0} pose={{ la: [-40, -20], ra: [40, 20] }} /></Sil>
        </g>
      )}
    </Stage>
  );
};

/* l25 Por eso nadie lo buscó. */
const S25: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.15, 9);
  return (
    <Stage bg="#090c12" push={0.06} origin={[540, 1000]} text={<Title y={940} max={110} k={a} fill={PAPER} rot={0}>NADIE LO BUSCÓ</Title>}>
      <rect width={1080} height={1920} fill="#090c12" />
      {Array.from({ length: 30 }).map((_, i) => <line key={i} x1={rnd(i) * 1080} x2={rnd(i) * 1080 - 20} y1={((t * 900 + rnd(i + 3) * 1900) % 1900)} y2={((t * 900 + rnd(i + 3) * 1900) % 1900) + 60} stroke="#3c4a5e" strokeWidth={3} />)}
    </Stage>
  );
};

/* l26 Ahora la pregunta era otra: ¿quién lo hizo? ¿Y por qué? */
const S26: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9), b = usePop(wt(p, 8) - 0.1, 9);
  return (
    <Stage bg={NAVY} push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={600} max={130} k={a} fill={PAPER} rot={-3}>¿QUIÉN?</Title>
        <Title y={1220} max={130} k={b} fill={RED} rot={3}>¿POR QUÉ?</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#2b2620" />
      {/* pizarra de investigación */}
      <rect x={90} y={720} width={900} height={400} fill="#6b5236" stroke={C.ink} strokeWidth={8} />
      {[[250, 820], [540, 900], [830, 810], [400, 1040], [720, 1050]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 70} y={y - 50} width={140} height={100} fill={i === 1 ? '#cdb79c' : PAPER} stroke={C.ink} strokeWidth={4} transform={`rotate(${(i % 2 ? 4 : -4)} ${x} ${y})`} />
          <circle cx={x} cy={y - 44} r={10} fill={RED} />
        </g>
      ))}
      <path d="M 250 776 L 540 856 L 830 766 M 540 856 L 400 996 M 540 856 L 720 1006" stroke={RED} strokeWidth={4} fill="none" />
      <Cupid x={540} y={900} s={0.22} col="#2c4a72" />
    </Stage>
  );
};

/* l27 Días antes del crimen, Hans pasaba las noches en una garita del paradero 30 de avenida Santa Rosa. */
const S27: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 12) - 0.1, 9), b = usePop(wt(p, 15) - 0.1, 9);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1200]} text={
      <g>
        <Title y={280} max={120} k={a} fill={PAPER} rot={-2}>PARADERO 30</Title>
        <Pill x={540} y={420} k={b} txt="AV. SANTA ROSA" fs={54} fill={TAPE} />
      </g>
    }>
      <Skyline t={t} horizon={1360} />
      <Garita x={500} y={1380} s={1.05} />
      <Sil id="s27"><Fig x={420} y={1330} s={0.6} v={0} pose={{ la: [-40, -20], ra: [40, 20] }} /></Sil>
      {[0, 1].map((i) => {
        const x = ((t * 260 + i * 700) % 1500) - 300;
        return <g key={i}><rect x={x} y={1460} width={240} height={90} rx={20} fill="#1c2636" /><rect x={x + 220} y={1480} width={20} height={14} fill={LAMP} /></g>;
      })}
    </Stage>
  );
};

/* l28 Los detectives ubican a cuatro hombres que estuvieron con él. Los interrogan por separado... */
const S28: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  const sep = tw(t, wt(p, 11), wt(p, 13) + 0.3, 0, 1);
  return (
    <Stage bg="#141b28" push={0.04} origin={[540, 1100]} text={<Title y={290} max={110} k={a} fill={PAPER} rot={-2}>4 TESTIGOS</Title>}>
      <rect width={1080} height={1920} fill="#141b28" />
      {[0, 1, 2, 3].map((i) => {
        const x0 = 330 + i * 140, x1 = 135 + i * 270;
        const x = x0 + (x1 - x0) * sep;
        return (
          <g key={i}>
            {sep > 0.5 && <rect x={x1 - 125} y={720} width={250} height={700} fill="#1b2333" stroke="#3c4a5e" strokeWidth={6} opacity={(sep - 0.5) * 2} />}
            {sep > 0.5 && <path d={`M ${x1 - 60} 720 L ${x1 + 60} 720 L ${x1 + 110} 1400 L ${x1 - 110} 1400 Z`} fill={LAMP} opacity={0.07 * (sep - 0.5) * 2} />}
            <Sil id={`s28${i}`}><Fig x={x} y={1350} s={0.62} v={i} flip={i % 2 === 1} /></Sil>
          </g>
        );
      })}
    </Stage>
  );
};

/* l29 Y los cuatro repiten el mismo apellido: Martínez. */
const S29: React.FC<SP> = (p) => {
  const { t } = useT();
  const say = wt(p, 7) - 0.15;
  const a = usePop(say + 0.25, 9);
  return (
    <Stage bg="#141b28" push={0.06} origin={[540, 1000]} text={
      <g>
        {[0, 1, 2, 3].map((i) => <Bubble key={i} x={135 + i * 270} y={640 + (i % 2) * 120} k={t > say + i * 0.12 ? Math.min(1, popLite(t, say + i * 0.12)) * 0.62 : 0} txt="MARTÍNEZ" w={190} fs={56} />)}
        <Title y={330} max={140} k={a} fill={RED} rot={-2}>MARTÍNEZ</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#141b28" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={135 + i * 270 - 125} y={720} width={250} height={700} fill="#1b2333" stroke="#3c4a5e" strokeWidth={6} />
          <Sil id={`s29${i}`}><Fig x={135 + i * 270} y={1350} s={0.62} v={i} flip={i % 2 === 1} /></Sil>
        </g>
      ))}
    </Stage>
  );
};

/* l30 ¿Quién era Martínez? Lo sabrás en la segunda parte. Síguenos... ¿recordabas este caso? */
const S30: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1, 9), b = usePop(wt(p, 7) - 0.1, 9);
  const cm = wt(p, 15) - 0.1;
  const bub = usePop(cm, 9);
  const tag = usePop(wt(p, 9) - 0.1, 12);
  return (
    <Stage bg={NIGHT} push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={110} k={a} fill={PAPER} rot={-2}>¿QUIÉN ERA MARTÍNEZ?</Title>
        <Pill x={540} y={420} k={b} txt="PARTE 2 · MUY PRONTO" fs={54} fill={RED} col="#fff" />
        <Bubble x={700} y={820} k={t > cm ? bub : 0} txt="¿LO RECORDABAS?" w={260} fs={52} />
        <Tag k={tag} />
      </g>
    }>
      <Skyline t={t} horizon={1360} />
      <Sil id="s30" col="#05080e"><Fig x={330} y={1420} s={1.1} v={1} /></Sil>
      <T x={330} y={900} fs={120} fill={RED}>?</T>
    </Stage>
  );
};

export const HC06: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30]} duration={HC06_DURATION} />;

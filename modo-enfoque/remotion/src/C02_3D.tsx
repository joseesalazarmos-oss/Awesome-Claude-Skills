import React from 'react';
import timeline from './c02_timeline.json';
import { C, Nico, OText, tw, usePop, useT } from './lib';
import { GRAY } from './Ep3';
import { Check2, Line, Title, popLite, shortDuration, wt } from './cortos';
import { Cta3D, Escucha3D, SP3, Shell3D, Stage3D } from './cortos3d';
import { PhoneBig, TT, Thought } from './C02';

/* Corto 2 · «Visto» — versión 3D */
const LINES = timeline.lines as Line[];
export const C02_3D_DURATION = shortDuration(timeline);
const ACC = '#B48CFF';
const S = (sid: string) => ({ code: 'c02', sid });

const V1: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w6 = wt(p, 6);
  const a = usePop(wt(p, 0) - 0.08, 9), b = usePop(w6 - 0.05, 9);
  const seen = tw(t, w6 - 0.05, w6 + 0.2, 0, 1);
  const shock = t > w6 - 0.05;
  return (
    <Stage3D {...S('V1')} n={p.n} push={0.06} origin={[620, 820]} text={
      !shock ? <Title k={a} fill="#fff">LE ESCRIBISTE...</Title> : <Title k={b} fill={C.red} max={150}>EN VISTO</Title>}>
      <PhoneBig x={730} y={900} s={0.8} msgs={[{ lines: ['¿VAMOS', 'AL CINE', 'MAÑANA?'], mine: true, k: popLite(t, wt(p, 0)), seen }]} />
      {shock && <OText x={250} y={560} size={110} scale={popLite(t, w6)} fill={C.yellow} rot={-10}>!</OText>}
    </Stage3D>
  );
};

const V2: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w6 = wt(p, 6);
  const a = usePop(wt(p, 2) - 0.05, 9);
  const k1 = popLite(t, w4 - 0.05), k2 = popLite(t, w6 - 0.05);
  return (
    <Stage3D {...S('V2')} n={p.n} push={0.05} origin={[540, 1000]} text={<Title k={a} fill={ACC}>TU CABEZA EMPIEZA</Title>}>
      {[0, 1, 2, 3].map((i) => {
        const k = popLite(t, 0.5 + i * 0.3) * 0.7;
        const xy: [number, number][] = [[150, 1120], [930, 1150], [130, 880], [950, 920]];
        return <g key={i} transform={`translate(0 ${Math.sin(t * 3 + i) * 10})`}><Thought x={xy[i][0]} y={xy[i][1]} k={k} rx={60} ry={50}><TT s={60}>?</TT></Thought></g>;
      })}
      <g transform={`translate(0 ${Math.sin(t * 2.6) * 8})`}>
        <Thought x={320} y={540} k={k1} rx={265} ry={85} dx={120}><TT s={52}>¿ESTÁ ENOJADO?</TT></Thought>
      </g>
      <g transform={`translate(0 ${Math.sin(t * 2.2 + 1) * 8})`}>
        <Thought x={770} y={700} k={k2} rx={285} ry={85} dx={-160}><TT s={50} col={C.red}>¿DIJE ALGO MALO?</TT></Thought>
      </g>
    </Stage3D>
  );
};

const V3: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w7 = wt(p, 7);
  const a = usePop(-0.1, 9), b = usePop(w5 - 0.05, 9);
  const film = t > w5 - 0.1;
  const flick = 0.85 + 0.15 * Math.sin(t * 40) * Math.sin(t * 13);
  const fin = popLite(t, w7);
  return (
    <Stage3D {...S('V3')} n={p.n} push={0.05} origin={[540, 800]} text={
      !film ? <Title k={a} fill="#fff">2 HORAS DESPUÉS</Title> : <Title k={b} fill={ACC}>UNA PELÍCULA ENTERA</Title>}>
      {film && (
        <g>
          <defs><clipPath id="pantalla3d"><polygon points="168,536 914,536 920,986 160,986" /></clipPath></defs>
          <g clipPath="url(#pantalla3d)" opacity={0.92 * flick}>
            <g transform="translate(166 536) scale(0.915 0.94) translate(-130 -480)">
              {Array.from({ length: 14 }).map((_, i) => {
                const u = (t * 1.6 + i / 14) % 1;
                return <line key={i} x1={150 + i * 58} y1={490 + u * 440} x2={140 + i * 58} y2={520 + u * 440} stroke="#8fd3ff" strokeWidth={6} opacity={0.7} />;
              })}
              <Nico uid="v3a" x={330} y={880} s={0.3} pose={{ la: [-10, 30], ra: [10, -30] }} e={{ eyes: 'sad', mouth: 'frown', brows: 'sad', tear: 1 }} />
              <Nico uid="v3b" x={720 + tw(t, w5, w5 + 2, 0, 120)} y={880} s={0.3} pose={{ la: [-40, 80], ra: [40, -80], body: GRAY }} e={{ eyes: 'closed', mouth: 'flat', brows: 'angry', side: 1 }} />
              {fin > 0 && <OText x={540} y={560} size={70} scale={fin} fill={C.red}>¡ME ODIA!</OText>}
            </g>
          </g>
        </g>
      )}
    </Stage3D>
  );
};

const V5: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w6 = wt(p, 6), w10 = wt(p, 10);
  const a = usePop(wt(p, 1) - 0.05, 9), b = usePop(w6 - 0.05, 9);
  const big = tw(t, 0.2, w5 + 0.5, 0.25, 1.2);
  return (
    <Stage3D {...S('V5')} n={p.n} push={0.03} origin={[540, 1000]} text={
      t < w6 - 0.05 ? <Title k={a} fill={C.red}>SUFRES MÁS</Title> : <Title k={b} fill="#fff">QUE POR LO QUE PASA</Title>}>
      {big > 0.6 && <OText x={290} y={1020} size={54} fill="#c9c5dd" opacity={tw(t, w5 + 0.3, w5 + 0.6, 0, 1)}>LO QUE IMAGINAS</OText>}
      {t > w10 && <OText x={890} y={1170} size={48} fill={C.turq} scale={popLite(t, w10)}>LO QUE PASA</OText>}
    </Stage3D>
  );
};

const V6: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w4 = wt(p, 4);
  const a = usePop(wt(p, 0) - 0.05, 9), b = usePop(w3 - 0.05, 9), c = usePop(w4 - 0.05, 9);
  const ph = t < w4 - 0.1 ? 0 : 1;
  return (
    <Stage3D {...S('V6')} n={p.n} push={0.04} origin={[540, 1000]} text={
      ph === 0 ? (t < w3 - 0.05 ? <Title k={a} fill="#fff">SI TE IMPORTA...</Title> : <Title k={b} fill={C.turq} max={150}>PREGUNTA</Title>)
        : <Title k={c} fill={C.yellow}>SI NO, SUELTA EL CELULAR</Title>}>
      {ph === 0 && (
        <g>
          <PhoneBig x={790} y={860} s={0.68} msgs={[
            { lines: ['¿VAMOS', 'AL CINE', 'MAÑANA?'], mine: true, k: 1, seen: 1 },
            { lines: ['¿TODO', 'BIEN? :)'], mine: true, k: popLite(t, w3) },
          ]} />
          <Check2 x={980} y={1200} k={popLite(t, w3 + 0.2)} r={56} />
        </g>
      )}
    </Stage3D>
  );
};

const V7: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w1 = wt(p, 1);
  const a = usePop(-0.1, 9), b = usePop(w1 - 0.05, 9);
  const shake = t < 0.5 ? 6 : 0;
  return (
    <Stage3D {...S('V7')} n={p.n} push={0.05} origin={[600, 900]} text={
      t < w1 - 0.05 ? <Title k={a} fill={ACC} max={150}>SPOILER:</Title> : <Title k={b} fill={C.yellow}>ESTABA MANEJANDO</Title>}>
      <PhoneBig x={730} y={830} s={0.78} shake={shake} msgs={[
        { lines: ['¿TODO', 'BIEN? :)'], mine: true, k: 1, seen: 1 },
        { lines: ['¡PERDÓN!', 'ESTABA', 'MANEJANDO', '¡SÍ, VAMOS!'], mine: false, k: popLite(t, w1 - 0.1) },
      ]} />
    </Stage3D>
  );
};

const V4: React.FC<SP3> = (p) => <Escucha3D {...p} {...S('V4')} />;
const V8: React.FC<SP3> = (p) => <Cta3D {...p} {...S('V8')} accent={ACC} q1="¿CUÁNTAS PELÍCULAS" q2="TE HAS ARMADO?" />;

export const C02_3D: React.FC = () => <Shell3D lines={LINES} scenes={[V1, V2, V3, V4, V5, V6, V7, V8]} duration={C02_3D_DURATION} />;

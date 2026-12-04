import React from 'react';
import timeline from './c01_timeline.json';
import { C, OText, tw, usePop, useT } from './lib';
import { Check2, Line, Title, XMark, popLite, shortDuration, wt } from './cortos';
import { Cta3D, Escucha3D, SP3, Shell3D, Stage3D } from './cortos3d';
import { Stopwatch } from './C01';

/* Corto 1 · «Lo lavo después» — versión 3D */
const LINES = timeline.lines as Line[];
export const C01_3D_DURATION = shortDuration(timeline);
const ACC = '#4FC3F7';
const S = (sid: string) => ({ code: 'c01', sid });

const K1: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3);
  const a = usePop(wt(p, 0) - 0.08, 9), b = usePop(w3 - 0.05, 9);
  return <Stage3D {...S('K1')} n={p.n} push={0.05} origin={[620, 1000]} text={
    t < w3 - 0.05 ? <Title k={a} fill="#fff">UN PLATO SUCIO</Title> : <Title k={b} fill={ACC}>«LO LAVO DESPUÉS»</Title>} />;
};

const K2: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w5 = wt(p, 5);
  const a = usePop(-0.1, 9), b = usePop(w5 - 0.05, 9);
  return (
    <Stage3D {...S('K2')} n={p.n} push={0.06} origin={[700, 900]} text={
      t < w5 - 0.05 ? <Title k={a} fill="#fff">3 DÍAS DESPUÉS...</Title> : <Title k={b} fill={C.red} max={140}>¡UNA MONTAÑA!</Title>}>
      {t > w3 && t < w5 && <OText x={790} y={540} size={60} scale={popLite(t, w3)} fill={C.yellow}>+1 +1 +1</OText>}
    </Stage3D>
  );
};

const K3: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w6 = wt(p, 6);
  const a = usePop(w4 - 0.05, 9), b = usePop(w6 - 0.05, 9);
  const away = t > w6 - 0.1;
  return (
    <Stage3D {...S('K3')} n={p.n} push={0.04} origin={[540, 1000]} text={
      t < w6 - 0.05 ? <Title k={a} fill="#9aa6c4">TANTA FLOJERA</Title> : <Title k={b} fill={C.red}>QUE NI LA MIRAS</Title>}>
      {!away && t > w4 && <OText x={250} y={560} size={90} scale={popLite(t, w4)} fill="#9aa6c4" rot={-8}>UFF...</OText>}
    </Stage3D>
  );
};

const K5: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w5 = wt(p, 5), w8 = wt(p, 8);
  const a = usePop(w3 - 0.05, 9), b = usePop(w8 - 0.05, 9);
  const sw = usePop(w3 - 0.05, 10);
  const arrow = tw(t, w5, w8, 0, 1);
  return (
    <Stage3D {...S('K5')} n={p.n} push={0.03} origin={[540, 1000]} text={
      t < w8 - 0.05 ? <Title k={a} fill={C.turq}>2 MINUTOS</Title> : <Title k={b} fill={C.red}>SE VUELVE MONTAÑA</Title>}>
      <Stopwatch x={268} y={880} k={sw} prog={tw(t, w3, w3 + 1, 0, 0.33)} label="2 MIN" s={0.8} />
      {arrow > 0 && (
        <g transform="translate(0 150)">
          <path d={`M 430 1000 L ${430 + 190 * arrow} 1000`} stroke={C.ink} strokeWidth={34} strokeLinecap="round" />
          <path d={`M 430 1000 L ${430 + 190 * arrow} 1000`} stroke="#fff" strokeWidth={18} strokeLinecap="round" />
          {arrow > 0.95 && <path d="M 600 960 L 650 1000 L 600 1040" stroke="#fff" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          <OText x={540} y={920} size={46} fill="#9aa6c4" opacity={arrow}>DÍAS...</OText>
        </g>
      )}
    </Stage3D>
  );
};

const K6: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w6 = wt(p, 6), w7 = wt(p, 7);
  const a = usePop(w2 - 0.05, 9), b = usePop(w6 - 0.05, 9);
  const ck = usePop(w7, 9);
  return (
    <Stage3D {...S('K6')} n={p.n} push={0.04} origin={[600, 1000]} text={
      t < w6 - 0.05 ? <Title k={a} fill={C.turq}>MENOS DE 2 MIN</Title> : <Title k={b} fill={C.yellow} max={140}>¡HAZLO AHORA!</Title>}>
      <Check2 x={900} y={640} k={ck} />
    </Stage3D>
  );
};

const K7: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w4 = wt(p, 4);
  const a = usePop(-0.05, 9), b = usePop(w4 - 0.05, 9), x = usePop(w3 - 0.05, 9);
  const ph = t < w4 - 0.1 ? 0 : 1;
  return (
    <Stage3D {...S('K7')} n={p.n} push={0.04} origin={[540, 1000]} text={
      ph === 0 ? <Title k={a} fill="#fff">NO ESPERES LA MONTAÑA</Title> : <Title k={b} fill={C.yellow} max={140}>LAVA EL PLATO</Title>}>
      {ph === 0 && <XMark x={540} y={1130} k={x} s={1.3} />}
    </Stage3D>
  );
};

const K4: React.FC<SP3> = (p) => <Escucha3D {...p} {...S('K4')} />;
const K8: React.FC<SP3> = (p) => <Cta3D {...p} {...S('K8')} accent={ACC} q1="¿QUÉ TIENES PENDIENTE" q2="HACE DÍAS?" />;

export const C01_3D: React.FC = () => <Shell3D lines={LINES} scenes={[K1, K2, K3, K4, K5, K6, K7, K8]} duration={C01_3D_DURATION} />;

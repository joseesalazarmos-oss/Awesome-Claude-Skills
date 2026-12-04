import React from 'react';
import timeline from './c03_timeline.json';
import { C, FONT, tw, usePop, useT } from './lib';
import { Bubble } from './Ep6';
import { Check2, Line, Title, popLite, shortDuration, wt } from './cortos';
import { Cta3D, Escucha3D, SP3, Shell3D, Stage3D } from './cortos3d';
import { ACC, AW, AX, AY, Agenda, B_AMIGO, B_GRUPO, B_JEFE, ROW, Stamp } from './C03';

/* Corto 3 · «Sí a todo» — versión 3D */
const LINES = timeline.lines as Line[];
export const C03_3D_DURATION = shortDuration(timeline);
const GREEN = '#59D27A';
const S = (sid: string) => ({ code: 'c03', sid });

const S1: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w7 = wt(p, 7), w8 = wt(p, 8);
  const a = usePop(wt(p, 0) - 0.08, 9), b = usePop(w4 - 0.05, 9);
  return (
    <Stage3D {...S('S1')} n={p.n} push={0.05} origin={[540, 1000]} text={
      t < w4 - 0.05 ? <Title k={a} fill="#fff">TE PIDEN UN FAVOR</Title> : <Title k={b} fill={ACC}>SÍ... OTRA VEZ</Title>}>
      <Bubble x={830} y={560} k={popLite(t, wt(p, 0))} txt="¿ME AYUDAS?" fs={52} w={190} tail={1} col={C.ink} />
      <Bubble x={250} y={600} k={popLite(t, w7 - 0.05)} txt="¡SÍ, CLARO!" fs={52} w={180} tail={-1} col={C.ink} />
      <Stamp x={640} y={1000} k={tw(t, w8 - 0.05, w8 + 0.15, 0, 1)} txt="SÍ #47" col={GREEN} s={0.8} />
    </Stage3D>
  );
};

const S2: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w0 = wt(p, 0), w3 = wt(p, 3), w6 = wt(p, 6);
  const a = usePop(w0 - 0.08, 9), b = usePop(w3 - 0.05, 9), c = usePop(w6 - 0.05, 9);
  const st = t < w3 - 0.05 ? 0 : t < w6 - 0.05 ? 1 : 2;
  return (
    <Stage3D {...S('S2')} n={p.n} push={0.04} origin={[540, 1000]} text={
      st === 0 ? <Title k={a} fill="#fff">SÍ AL JEFE</Title> : st === 1 ? <Title k={b} fill="#fff">SÍ AL AMIGO</Title> : <Title k={c} fill="#fff">SÍ AL GRUPO</Title>}>
      <Agenda blocks={[{ ...B_JEFE, k: popLite(t, w0) }, { ...B_AMIGO, k: popLite(t, w3) }, { ...B_GRUPO, k: popLite(t, w6) }]} mine={{ r0: 6, r1: 8, k: t < w6 - 0.05 ? 1 : 0 }} />
      <Stamp x={AX + AW - 40} y={AY + 1.5 * ROW} k={tw(t, w0 + 0.1, w0 + 0.3, 0, 1)} txt="SÍ" col={GREEN} s={0.4} />
      <Stamp x={AX + AW - 40} y={AY + 4 * ROW} k={tw(t, w3 + 0.1, w3 + 0.3, 0, 1)} txt="SÍ" col={GREEN} s={0.4} />
      <Stamp x={AX + AW - 40} y={AY + 6.5 * ROW} k={tw(t, w6 + 0.1, w6 + 0.3, 0, 1)} txt="SÍ" col={GREEN} s={0.4} />
    </Stage3D>
  );
};

const S3: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w2 = wt(p, 2), w5 = wt(p, 5);
  const a = usePop(w2 - 0.05, 9), b = usePop(w5 - 0.05, 9);
  const shrink = tw(t, w5 - 0.1, w5 + 0.2, 1, 0);
  const u = tw(t, w5, w5 + 0.8, 0, 1);
  const cx = AX + 110 + (AW - 120) / 2, cy = AY + 7 * ROW + 10;
  return (
    <Stage3D {...S('S3')} n={p.n} push={0.05} origin={[700, 1000]} text={
      t < w5 - 0.05 ? <Title k={a} fill={C.turq}>EL TIEMPO PARA TI</Title> : <Title k={b} fill={C.red} max={140}>DESAPARECE</Title>}>
      <Agenda blocks={[{ ...B_JEFE, k: 1 }, { ...B_AMIGO, k: 1 }, { ...B_GRUPO, r1: 6, k: 1 }]} mine={{ r0: 6, r1: 8, k: shrink, glow: t < w5 ? 0.6 + 0.4 * Math.sin(t * 8) : 0 }} />
      {u > 0 && u < 1 && Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={cx + Math.cos(i * 0.52) * 220 * u} cy={cy + Math.sin(i * 0.52) * 120 * u} r={14 * (1 - u)} fill={C.turq} stroke={C.ink} strokeWidth={4} />
      ))}
      {t > w5 && (
        <g transform={`translate(${cx} ${cy}) scale(${tw(t, w5, w5 + 0.3, 0, 1)})`}>
          <rect x={-(AW - 120) / 2} y={-ROW + 4} width={AW - 120} height={2 * ROW - 8} rx={14} fill="#7c6bb0" stroke={C.ink} strokeWidth={7} />
          <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>+ FAVORES</text>
        </g>
      )}
    </Stage3D>
  );
};

const S5: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w5 = wt(p, 5), w8 = wt(p, 8), w11 = wt(p, 11);
  const a = usePop(w5 - 0.05, 9), b = usePop(w8 - 0.05, 9);
  const turn = t > w8 - 0.1;
  return (
    <Stage3D {...S('S5')} n={p.n} push={0.04} origin={[540, 1000]} text={
      !turn ? <Title k={a} fill={GREEN} max={140}>SÍ A TODOS</Title> : <Title k={b} fill={C.red} max={140}>= NO A TI</Title>}>
      <Stamp x={275} y={800} k={tw(t, w11 - 0.1, w11 + 0.1, 0, 1)} txt="NO" col={C.red} s={1.0} />
    </Stage3D>
  );
};

const S6: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w3 = wt(p, 3), w4 = wt(p, 4);
  const a = usePop(-0.05, 9), b = usePop(w4 - 0.05, 9);
  const pause = popLite(t, w3 - 0.05);
  const ans = popLite(t, w4 - 0.05);
  return (
    <Stage3D {...S('S6')} n={p.n} push={0.04} origin={[540, 1000]} text={
      t < w4 - 0.05 ? <Title k={a} fill="#fff">ANTES DE RESPONDER</Title> : <Title k={b} fill={ACC}>«DÉJAME VER»</Title>}>
      <Bubble x={830} y={560} k={popLite(t, 0.05)} txt="¿EL SÁBADO?" fs={50} w={175} tail={1} col={C.ink} />
      {pause > 0 && t < w4 && (
        <g transform={`translate(320 540) scale(${pause})`}>
          <circle r={80} fill={C.yellow} stroke={C.ink} strokeWidth={9} />
          <rect x={-32} y={-36} width={22} height={72} rx={6} fill={C.ink} />
          <rect x={10} y={-36} width={22} height={72} rx={6} fill={C.ink} />
        </g>
      )}
      {ans > 0 && (
        <g transform={`translate(330 520) scale(${ans})`}>
          <rect x={-250} y={-90} width={500} height={170} rx={30} fill="#fff" stroke={C.ink} strokeWidth={9} />
          <path d="M -40 78 L -10 140 L 40 78" fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
          <rect x={-30} y={70} width={60} height={14} fill="#fff" />
          <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={C.ink} style={{ dominantBaseline: 'middle' }}>DÉJAME VER</text>
          <text x={0} y={32} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={ACC} stroke={C.ink} strokeWidth={6} paintOrder="stroke" style={{ dominantBaseline: 'middle' }}>Y TE AVISO</text>
        </g>
      )}
    </Stage3D>
  );
};

const S7: React.FC<SP3> = (p) => {
  const { t } = useT();
  const w4 = wt(p, 4), w6 = wt(p, 6);
  const a = usePop(-0.05, 9), b = usePop(w4 - 0.05, 9);
  const back = popLite(t, w6 - 0.05);
  return (
    <Stage3D {...S('S7')} n={p.n} push={0.04} origin={[540, 1000]} text={
      t < w4 - 0.05 ? <Title k={a} fill="#fff">UN NO A TIEMPO</Title> : <Title k={b} fill={C.yellow}>ES UN SÍ PARA TI</Title>}>
      <Agenda blocks={[{ ...B_JEFE, k: 1 }, { ...B_AMIGO, r1: 4, k: 1 }]} mine={{ r0: 4, r1: 8, k: back, glow: back > 0.9 ? 0.6 + 0.4 * Math.sin(t * 6) : 0 }} />
      <Stamp x={AX + AW / 2 + 60} y={AY + 6 * ROW} k={tw(t, wt(p, 1), wt(p, 1) + 0.2, 0, 1) * (back > 0.5 ? 0 : 1)} txt="NO" col={C.red} s={0.55} />
      <Check2 x={AX + AW - 10} y={AY + 4 * ROW} k={popLite(t, w6 + 0.2)} r={50} />
    </Stage3D>
  );
};

const S4: React.FC<SP3> = (p) => <Escucha3D {...p} {...S('S4')} />;
const S8: React.FC<SP3> = (p) => <Cta3D {...p} {...S('S8')} accent={ACC} q1="¿A QUÉ DEBERÍAS" q2="DECIRLE QUE NO?" />;

export const C03_3D: React.FC = () => <Shell3D lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8]} duration={C03_3D_DURATION} />;

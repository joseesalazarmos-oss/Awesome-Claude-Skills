import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { C, FONT, Nico, OText, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble, Floor } from './Ep6';
import { Captions } from './Captions';

/* Piezas comunes de los cortos de 30 s de Modo Enfoque */

export type Word = { w: string; t: number; e: number };
export type Line = { id: string; text: string; start: number; end: number; words: Word[] };
export type SP = { L: Line; s0: number };
export const wt = (p: SP, i: number) => p.L.words[Math.min(i, p.L.words.length - 1)].t - p.s0;

export const popLite = (t: number, at: number) => {
  const x = Math.max(0, t - at);
  return t < at ? 0 : Math.min(1.08, 1 - Math.exp(-x * 9) * Math.cos(x * 14));
};

/** título con tamaño ajustado al ancho de pantalla (máx. ~960 px) */
export const Title: React.FC<{ y?: number; max?: number; k: number; fill?: string; rot?: number; children: string }> = ({
  y = 330, max = 130, k, fill = '#fff', rot = -3, children,
}) => {
  const size = Math.min(max, 960 / (children.length * 0.56));
  return k > 0 ? <OText x={540} y={y} size={size} scale={k} rot={rot} fill={fill}>{children}</OText> : null;
};

export const Spot: React.FC<{ x: number; y: number; w?: number; op?: number; col?: string }> = ({ x, y, w = 260, op = 0.12, col = '#fff' }) => (
  <g opacity={op}>
    <path d={`M ${x - 70} 0 L ${x + 70} 0 L ${x + w} ${y} L ${x - w} ${y} Z`} fill={col} />
    <ellipse cx={x} cy={y} rx={w} ry={40} fill={col} />
  </g>
);

export const Check2: React.FC<{ x: number; y: number; k: number; col?: string; r?: number }> = ({ x, y, k, col = C.turq, r = 70 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={r} fill={col} stroke={C.ink} strokeWidth={9} />
      <path d={`M ${-r * 0.42} 0 L ${-r * 0.1} ${r * 0.32} L ${r * 0.45} ${-r * 0.32}`} stroke="#fff" strokeWidth={r * 0.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

export const XMark: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={C.ink} strokeWidth={56} strokeLinecap="round" />
      <path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={C.red} strokeWidth={34} strokeLinecap="round" />
    </g>
  );

/** «Escucha esto»: foco, fondo negro */
export const Escucha: React.FC<SP & { uid: string }> = ({ uid }) => {
  const k = usePop(0, 9);
  return (
    <Stage bg="#0c0d16" push={0.06} origin={[540, 1000]} text={<OText x={540} y={330} size={140} scale={k} rot={-3} fill={C.yellow}>ESCUCHA ESTO</OText>}>
      <rect width={1080} height={1920} fill="#0c0d16" />
      <path d="M 440 0 L 640 0 L 900 1320 L 180 1320 Z" fill="#fff" opacity={0.07} />
      <ellipse cx={540} cy={1310} rx={330} ry={44} fill="#fff" opacity={0.1} />
      <Nico uid={uid} x={540} y={1260} s={0.9} pose={{ la: [-14, -6], ra: [24, 4] }} e={{ eyes: 'determined', mouth: 'flat', look: [0, 0.1] }} />
    </Stage>
  );
};

/** llamado a la acción: pregunta, «¡COMENTA!» y la etiqueta final */
export const Cta: React.FC<SP & { uid: string; bg: string; accent: string; q1: string; q2: string; children?: React.ReactNode }> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const tEnd = p.L.end - p.s0;
  const cm = p.L.words.length - 1;
  const logo = usePop(tEnd + 0.45, 12);
  const bub = usePop(wt(p, cm) - 0.05, 9);
  const wave = Math.sin(t * 7) * 14;
  return (
    <Stage bg={p.bg} push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={260} max={96} k={a} rot={0}>{p.q1}</Title>
        <Title y={390} max={124} k={a} fill={p.accent}>{p.q2}</Title>
        {t > tEnd + 0.43 && (
          <g transform={`translate(540 1460) scale(${logo})`}>
            <rect x={-330} y={-70} width={660} height={140} rx={70} fill={p.accent} stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={76} fill={C.ink} style={{ dominantBaseline: 'middle' }}>MODO ENFOQUE</text>
          </g>
        )}
      </g>
    }>
      <Floor bg={p.bg} />
      <Spot x={540} y={1300} w={280} op={0.14} col={C.yellow} />
      {p.children}
      <Nico uid={p.uid} x={540} y={1250} s={0.7} pose={{ la: [-30, -20], ra: [140 + wave, 170 + wave] }} e={{ eyes: 'happy', mouth: 'bigsmile', blush: true }} />
      <Bubble x={820} y={680} k={t > wt(p, cm) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

/** monta las escenas: un plano por frase, el corte 0.12 s antes de la voz */
export const shortDuration = (tl: { duration: number }) => Math.ceil(tl.duration * 30);
export const Shell: React.FC<{ lines: Line[]; scenes: React.FC<SP>[]; duration: number }> = ({ lines, scenes, duration }) => {
  const starts = lines.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {scenes.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : duration;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Sc L={lines[i]} s0={from / 30} />
          </Sequence>
        );
      })}
      <Captions lines={lines} hide={[]} />
    </AbsoluteFill>
  );
};

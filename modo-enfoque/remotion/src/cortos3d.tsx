import React from 'react';
import { AbsoluteFill, Img, Sequence, interpolate, staticFile } from 'remotion';
import { C, FONT, Finish, clamp, ease, usePop, useT, OText } from './lib';
import { Bubble } from './Ep6';
import { Captions } from './Captions';
import { Line, SP, Title, wt } from './cortos';

/* Cortos en 3D: los fotogramas vienen de Blender (en dos: 15 fps), Remotion pone
   el empujón de cámara, el mini-zoom de corte, los gráficos, los títulos y los subtítulos. */

export type SP3 = SP & { n: number };

export const Stage3D: React.FC<{
  code: string; sid: string; n: number; push?: number; origin?: [number, number];
  text?: React.ReactNode; children?: React.ReactNode; vignette?: number;
}> = ({ code, sid, n, push = 0.05, origin = [540, 900], text, children, vignette = 0.45 }) => {
  const { t, f } = useT();
  const cut = interpolate(f, [0, 7], [1.045, 1], { ...clamp, easing: ease });
  const z = (1 + push * Math.min(1, t / 5)) * cut;
  const idx = Math.min(Math.floor(f / 2) * 2, Math.floor((n - 1) / 2) * 2);
  const src = staticFile(`3d/${code}/${sid}/${String(idx).padStart(4, '0')}.jpg`);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${origin[0]}px ${origin[1]}px` }}>
        <Img src={src} style={{ width: 1080, height: 1920 }} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>{children}</svg>
      </AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>{text}</svg>
      <Finish vignette={vignette} />
    </AbsoluteFill>
  );
};

/** «Escucha esto» en 3D */
export const Escucha3D: React.FC<SP3 & { code: string; sid: string }> = (p) => {
  const k = usePop(0, 9);
  return <Stage3D code={p.code} sid={p.sid} n={p.n} push={0.06} origin={[540, 1000]} text={<OText x={540} y={330} size={140} scale={k} rot={-3} fill={C.yellow}>ESCUCHA ESTO</OText>} />;
};

/** llamado a la acción en 3D */
export const Cta3D: React.FC<SP3 & { code: string; sid: string; accent: string; q1: string; q2: string }> = (p) => {
  const { t } = useT();
  const a = usePop(-0.2);
  const tEnd = p.L.end - p.s0;
  const cm = p.L.words.length - 1;
  const logo = usePop(tEnd + 0.45, 12);
  const bub = usePop(wt(p, cm) - 0.05, 9);
  return (
    <Stage3D code={p.code} sid={p.sid} n={p.n} push={0.03} origin={[540, 1000]} text={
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
      <Bubble x={800} y={600} k={t > wt(p, cm) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage3D>
  );
};

/** como Shell, pero pasa a cada escena su largo en fotogramas */
export const Shell3D: React.FC<{ lines: Line[]; scenes: React.FC<SP3>[]; duration: number }> = ({ lines, scenes, duration }) => {
  const starts = lines.map((l, i) => (i === 0 ? 0 : Math.round((l.start - 0.12) * 30)));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {scenes.map((Sc, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : duration;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Sc L={lines[i]} s0={from / 30} n={to - from} />
          </Sequence>
        );
      })}
      <Captions lines={lines} hide={[]} />
    </AbsoluteFill>
  );
};

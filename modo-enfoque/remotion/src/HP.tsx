import React from 'react';
import { C, FONT, OText, tw } from './lib';
import { Person, rnd } from './HC01';

/* Piezas compartidas de «Chile Contado · Caso Hans Pozo» (partes 1 y 2).
   Paleta fría de crónica policial; sin imágenes gráficas: los restos nunca se muestran
   y las personas reales aparecen solo como siluetas sin rostro. */

export const NIGHT = '#0d1420';
export const NAVY = '#16233a';
export const SLATE = '#2a3a52';
export const STEEL = '#5d7391';
export const PAPER = '#efe6d2';
export const RED = '#c0392b';
export const TAPE = '#f2c230';
export const COLD = '#8fb8d8';
export const LAMP = '#ffe7a8';

export const T: React.FC<{ x?: number; y: number; fs: number; fill?: string; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; family?: string; italic?: boolean; rot?: number; weight?: number }> = ({ x = 0, y, fs, fill = C.ink, children, anchor = 'middle', family = FONT, italic, rot = 0, weight }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={family} fontSize={fs} fill={fill} fontWeight={weight} fontStyle={italic ? 'italic' : undefined} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} style={{ dominantBaseline: 'middle' }}>{children}</text>
);

/** silueta sin rostro (personas reales o anónimas) */
export const Sil: React.FC<{ id: string; col?: string; children: React.ReactNode }> = ({ id, col = '#060a12', children }) => (
  <g>
    <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feFlood floodColor={col} result="c" /><feComposite in="c" in2="SourceAlpha" operator="in" /></filter></defs>
    <g filter={`url(#${id})`}>{children}</g>
  </g>
);

export const Fig: React.FC<{ x: number; y: number; s?: number; v?: number; pose?: { la?: [number, number]; ra?: [number, number]; ll?: [number, number]; rl?: [number, number] }; flip?: boolean; rot?: number }> = ({ x, y, s = 0.8, v = 0, pose, flip, rot }) => (
  <Person x={x} y={y} s={s} o="cura" v={v} pose={pose ?? { la: [-14, -6], ra: [14, 6] }} flip={flip} rot={rot} />
);

/** cielo nocturno con cordillera y ciudad */
export const Skyline: React.FC<{ t: number; horizon?: number; lights?: boolean }> = ({ t, horizon = 1150, lights = true }) => (
  <g>
    <rect width={1080} height={1920} fill={NIGHT} />
    {Array.from({ length: 36 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 7) * (horizon - 500) + 120} r={1.5 + rnd(i + 2) * 2.5} fill="#cfe0f2" opacity={0.35 + 0.3 * Math.sin(t * 2 + i)} />)}
    <circle cx={830} cy={560} r={70} fill="#e9eef5" opacity={0.85} />
    <circle cx={856} cy={548} r={64} fill={NIGHT} opacity={0.9} />
    <path d={`M 0 ${horizon - 170} L 140 ${horizon - 300} L 260 ${horizon - 230} L 420 ${horizon - 380} L 560 ${horizon - 260} L 700 ${horizon - 340} L 860 ${horizon - 220} L 1000 ${horizon - 310} L 1080 ${horizon - 250} V ${horizon} H 0 Z`} fill={SLATE} />
    <path d={`M 400 ${horizon - 366} L 420 ${horizon - 380} L 445 ${horizon - 360} L 430 ${horizon - 350} Z M 680 ${horizon - 326} L 700 ${horizon - 340} L 722 ${horizon - 322} Z`} fill="#c9d6e6" opacity={0.6} />
    {Array.from({ length: 16 }).map((_, i) => {
      const w = 50 + rnd(i + 30) * 40, h = 70 + rnd(i + 40) * 180, x = i * 70 - 10;
      return (
        <g key={i}>
          <rect x={x} y={horizon - h} width={w} height={h + 4} fill={NAVY} stroke="#0a0f18" strokeWidth={4} />
          {lights && Array.from({ length: 6 }).map((_, j) => rnd(i * 9 + j) > 0.55 && <rect key={j} x={x + 10 + (j % 2) * 22} y={horizon - h + 16 + Math.floor(j / 2) * 34} width={12} height={16} fill={LAMP} opacity={0.75} />)}
        </g>
      );
    })}
    <rect y={horizon} width={1080} height={1920 - horizon} fill="#0a0f18" />
  </g>
);

/** sitio eriazo de noche: tierra, maleza, reja y un poste de luz */
export const Lot: React.FC<{ t: number; ground?: number; lamp?: boolean }> = ({ t, ground = 1180, lamp = true }) => (
  <g>
    <rect width={1080} height={1920} fill={NIGHT} />
    <path d={`M 0 ${ground - 240} L 180 ${ground - 330} L 380 ${ground - 270} L 560 ${ground - 380} L 760 ${ground - 290} L 1080 ${ground - 350} V ${ground} H 0 Z`} fill={SLATE} opacity={0.8} />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={i * 125} y={ground - 150 - rnd(i) * 80} width={90} height={160} fill={NAVY} />)}
    <rect y={ground} width={1080} height={1920 - ground} fill="#2b2620" />
    {Array.from({ length: 18 }).map((_, i) => <ellipse key={i} cx={rnd(i + 3) * 1080} cy={ground + 30 + rnd(i + 5) * 260} rx={30 + rnd(i) * 40} ry={8} fill="#3a332a" />)}
    {/* reja */}
    <line x1={0} x2={1080} y1={ground - 90} y2={ground - 90} stroke="#3c4a5e" strokeWidth={6} />
    {Array.from({ length: 19 }).map((_, i) => <line key={i} x1={i * 60} x2={i * 60} y1={ground - 120} y2={ground} stroke="#3c4a5e" strokeWidth={6} />)}
    {/* maleza */}
    {Array.from({ length: 22 }).map((_, i) => {
      const x = rnd(i + 11) * 1080, y = ground + 10 + rnd(i + 12) * 240;
      const sw = Math.sin(t * 1.5 + i) * 4;
      return <path key={i} d={`M ${x} ${y} q ${-10 + sw} -40 ${-20 + sw} -60 M ${x} ${y} q ${4 + sw} -50 ${8 + sw} -70 M ${x} ${y} q ${18 + sw} -30 ${28 + sw} -46`} stroke="#4c5a3a" strokeWidth={6} fill="none" strokeLinecap="round" />;
    })}
    {lamp && (
      <g>
        <path d={`M 860 ${ground + 60} V ${ground - 520} Q 860 ${ground - 560} 820 ${ground - 560} H 760`} stroke="#222c3a" strokeWidth={16} fill="none" />
        <rect x={720} y={ground - 572} width={60} height={22} rx={8} fill="#222c3a" />
        <path d={`M 730 ${ground - 552} L 770 ${ground - 552} L 1000 ${ground + 200} L 460 ${ground + 200} Z`} fill={LAMP} opacity={0.07 + 0.01 * Math.sin(t * 9)} />
      </g>
    )}
  </g>
);

/** perro callejero (silueta) */
export const Dog: React.FC<{ x: number; y: number; s?: number; t: number; walk?: boolean; flip?: boolean; carry?: boolean }> = ({ x, y, s = 1, t, walk = true, flip, carry }) => {
  const st = walk ? Math.sin(t * 9) * 14 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g fill="#05080e">
        <ellipse cx={0} cy={-80} rx={110} ry={44} />
        <path d="M 80 -100 Q 120 -150 160 -140 L 200 -120 Q 210 -100 190 -92 L 150 -88 Q 120 -70 90 -70 Z" />
        <path d="M 140 -140 L 150 -180 L 168 -142 Z" />
        <path d="M -100 -96 Q -160 -130 -170 -170" stroke="#05080e" strokeWidth={14} fill="none" strokeLinecap="round" />
        {[-70, -40, 50, 80].map((lx, i) => <rect key={i} x={lx - 8} y={-60} width={16} height={62} rx={7} transform={`rotate(${(i % 2 ? st : -st)} ${lx} -60)`} />)}
      </g>
      {carry && <ellipse cx={196} cy={-92} rx={22} ry={12} fill="#2a2420" stroke="#05080e" strokeWidth={4} />}
    </g>
  );
};

/** cinta policial */
export const Tape: React.FC<{ y: number; rot?: number; k?: number; txt?: string }> = ({ y, rot = -6, k = 1, txt = 'NO PASAR' }) => (
  <g transform={`translate(540 ${y}) rotate(${rot})`}>
    <rect x={-700} y={-34} width={1400 * Math.min(1, k)} height={68} fill={TAPE} stroke={C.ink} strokeWidth={6} />
    <g clipPath="none">
      {Array.from({ length: 6 }).map((_, i) => -620 + i * 260 < -700 + 1400 * Math.min(1, k) - 120 && <T key={i} x={-620 + i * 260} y={3} fs={38} fill={C.ink} anchor="start">{txt}</T>)}
    </g>
  </g>
);

/** auto policial genérico (sin logos) con baliza */
export const Car: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean }> = ({ x, y, s = 1, t, flip }) => {
  const on = Math.sin(t * 14) > 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <circle cx={-20} cy={-170} r={150} fill={on ? '#3a6ff0' : '#e8423a'} opacity={0.18} />
      <path d="M -230 -40 L -210 -100 L -120 -110 L -70 -170 L 90 -170 L 150 -110 L 230 -100 L 240 -40 Z" fill="#1c2636" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -55 -158 L 80 -158 L 125 -112 L -95 -112 Z" fill="#33465f" />
      <rect x={-50} y={-192} width={44} height={20} rx={6} fill={on ? '#3a6ff0' : '#26324a'} />
      <rect x={-6} y={-192} width={44} height={20} rx={6} fill={on ? '#26324a' : '#e8423a'} />
      <circle cx={-140} cy={-36} r={42} fill="#0a0d12" stroke="#3c4a5e" strokeWidth={6} />
      <circle cx={150} cy={-36} r={42} fill="#0a0d12" stroke="#3c4a5e" strokeWidth={6} />
      <rect x={210} y={-92} width={26} height={18} rx={5} fill={LAMP} />
    </g>
  );
};

/** mapa del sur de Santiago (comunas simplificadas) */
export const MapSur: React.FC<{ t: number; pins: { at: number; x: number; y: number; label?: string }[]; hl?: string[] }> = ({ t, pins, hl = [] }) => {
  const comunas: [string, string, number, number][] = [
    ['SANTIAGO', 'M 300 560 L 760 540 L 780 760 L 320 790 Z', 540, 660],
    ['SAN BERNARDO', 'M 80 900 L 400 860 L 430 1280 L 110 1320 Z', 250, 1100],
    ['LA PINTANA', 'M 400 860 L 640 850 L 660 1180 L 430 1200 Z', 530, 1020],
    ['PUENTE ALTO', 'M 640 850 L 1000 820 L 1010 1260 L 660 1240 Z', 830, 1200],
  ];
  return (
    <g>
      <rect width={1080} height={1920} fill="#1a2536" />
      {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={0} x2={1080} y1={480 + i * 70} y2={480 + i * 70} stroke="#22324a" strokeWidth={3} />)}
      {Array.from({ length: 16 }).map((_, i) => <line key={i} y1={480} y2={1400} x1={i * 72} x2={i * 72} stroke="#22324a" strokeWidth={3} />)}
      <path d="M 300 790 L 330 860" stroke="#22324a" strokeWidth={0} />
      {comunas.map(([n, d, lx, ly]) => (
        <g key={n}>
          <path d={d} fill={hl.includes(n) ? '#3b5275' : '#24344d'} stroke={COLD} strokeWidth={5} strokeLinejoin="round" />
          <T x={lx} y={ly} fs={n.length > 10 ? 34 : 38} fill="#a9c1dc">{n}</T>
        </g>
      ))}
      {/* avenida Santa Rosa */}
      <path d="M 520 540 L 540 1300" stroke="#e0b25a" strokeWidth={6} strokeDasharray="18 12" opacity={0.6} />
      {pins.map((p, i) => {
        const k = Math.min(1, Math.max(0, (t - p.at) * 5));
        if (k <= 0) return null;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y}) scale(${k})`}>
            <circle r={46 + Math.sin(t * 5 + i) * 8} fill={RED} opacity={0.22} />
            <path d="M 0 0 Q -30 -40 -30 -64 A 30 30 0 1 1 30 -64 Q 30 -40 0 0 Z" fill={RED} stroke={C.ink} strokeWidth={6} />
            <circle cy={-64} r={10} fill="#1a2536" />
            {p.label && <T y={40} fs={34} fill={PAPER}>{p.label}</T>}
          </g>
        );
      })}
    </g>
  );
};

/** diario genérico */
export const Paper: React.FC<{ x: number; y: number; s?: number; rot?: number; head: string; sub?: string; fs?: number; name?: string }> = ({ x, y, s = 1, rot = -4, head, sub, fs = 64, name = 'LA CRÓNICA' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-400} y={-300} width={800} height={600} fill="#ece6d8" stroke={C.ink} strokeWidth={8} />
    <T y={-240} fs={52} family="Georgia, serif" weight={700} fill="#222">{name}</T>
    <line x1={-370} x2={370} y1={-200} y2={-200} stroke="#222" strokeWidth={4} />
    <T y={-130} fs={fs} fill={RED}>{head}</T>
    {sub && <T y={-50} fs={34} family="Georgia, serif" fill="#333" italic>{sub}</T>}
    <rect x={-370} y={10} width={330} height={250} fill="#c8c2b4" />
    <path d="M -330 240 L -250 120 L -190 190 L -130 100 L -60 240 Z" fill="#9d978a" />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={0} y={20 + i * 27} width={i % 4 === 3 ? 220 : 360} height={10} fill="#a8a294" />)}
  </g>
);

/** huella dactilar que se reconstruye (prog 0..1) */
export const Print: React.FC<{ x: number; y: number; r?: number; prog?: number; col?: string; sw?: number }> = ({ x, y, r = 120, prog = 1, col = COLD, sw = 5 }) => {
  const n = 9;
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: n }).map((_, i) => {
        const rr = r * (0.18 + (i / n) * 0.82);
        const L = Math.PI * rr * 1.7;
        const vis = Math.max(0, Math.min(1, prog * n - i));
        return <path key={i} d={`M ${-rr * 0.85} ${rr * 0.55} A ${rr} ${rr * 1.25} 0 1 1 ${rr * 0.85} ${rr * 0.55}`} stroke={col} strokeWidth={sw} fill="none" strokeLinecap="round" strokeDasharray={`${L * vis} ${L}`} />;
      })}
    </g>
  );
};

/** tatuaje de Cupido: corazón con flecha y alas, trazo de tinta artesanal */
export const Cupid: React.FC<{ x: number; y: number; s?: number; prog?: number; col?: string }> = ({ x, y, s = 1, prog = 1, col = '#2f4f7a' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M 0 70 C -120 -10 -90 -110 -20 -80 Q 0 -70 0 -50 Q 0 -70 20 -80 C 90 -110 120 -10 0 70 Z" strokeDasharray={`${700 * prog} 700`} />
    {prog > 0.5 && <path d="M -160 60 L 160 -80 M 160 -80 L 120 -80 M 160 -80 L 146 -44 M -160 60 L -140 30 M -160 60 L -126 64" opacity={(prog - 0.5) * 2} />}
    {prog > 0.75 && (
      <g opacity={(prog - 0.75) * 4}>
        <path d="M -90 -60 Q -170 -120 -200 -40 Q -150 -60 -140 -20 Q -110 -50 -90 -40" />
        <path d="M 90 -60 Q 170 -120 200 -40 Q 150 -60 140 -20 Q 110 -50 90 -40" />
      </g>
    )}
  </g>
);

/** timbre rojo */
export const Stamp: React.FC<{ x: number; y: number; k: number; txt: string; fs?: number; rot?: number; col?: string }> = ({ x, y, k, txt, fs = 64, rot = -8, col = RED }) => {
  if (k <= 0) return null;
  const w = txt.length * fs * 0.58 + 60;
  const sc = 1 + Math.max(0, 1 - k) * 0.8;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, k * 1.4)}>
      <rect x={-w / 2} y={-fs * 0.85} width={w} height={fs * 1.7} rx={10} fill="none" stroke={col} strokeWidth={9} />
      <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} style={{ dominantBaseline: 'middle' }} letterSpacing={3}>{txt}</text>
    </g>
  );
};

/** ficha de expediente / registro */
export const Card: React.FC<{ x: number; y: number; s?: number; rot?: number; title: string; rows?: string[]; photo?: boolean; children?: React.ReactNode }> = ({ x, y, s = 1, rot = -2, title, rows = [], photo = true, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-380} y={-260} width={760} height={520} rx={10} fill={PAPER} stroke={C.ink} strokeWidth={8} />
    <rect x={-380} y={-260} width={760} height={80} rx={10} fill="#c9bfa8" stroke={C.ink} strokeWidth={8} />
    <T y={-218} fs={44} fill={C.ink}>{title}</T>
    {photo && (
      <g>
        <rect x={-340} y={-150} width={240} height={300} fill="#b9c3cf" stroke={C.ink} strokeWidth={6} />
        <circle cx={-220} cy={-60} r={58} fill="#4a5a70" />
        <path d="M -320 150 Q -310 30 -220 20 Q -130 30 -120 150 Z" fill="#4a5a70" />
        <T x={-220} y={-60} fs={70} fill={PAPER}>?</T>
      </g>
    )}
    {rows.map((r, i) => <T key={i} x={photo ? -60 : -340} y={-120 + i * 64} fs={38} anchor="start" fill="#2a2a2a" family="'DejaVu Sans Mono', monospace">{r}</T>)}
    {children}
  </g>
);

/** fecha grande tipo tarjeta */
export const DateCard: React.FC<{ y: number; k: number; day: string; month: string; year: string }> = ({ y, k, day, month, year }) => (
  k <= 0 ? null : (
    <g transform={`translate(540 ${y}) scale(${k})`}>
      <rect x={-200} y={-230} width={400} height={460} rx={26} fill={PAPER} stroke={C.ink} strokeWidth={10} />
      <rect x={-200} y={-230} width={400} height={110} rx={26} fill={RED} stroke={C.ink} strokeWidth={10} />
      <T y={-172} fs={58} fill="#fff">{month}</T>
      <T y={20} fs={190} fill={C.ink}>{day}</T>
      <T y={170} fs={62} fill="#555">{year}</T>
    </g>
  )
);

/** garita de micro con letrero del paradero */
export const Garita: React.FC<{ x: number; y: number; s?: number; n?: string }> = ({ x, y, s = 1, n = '30' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-280} y={-330} width={560} height={40} rx={8} fill="#3c4a5e" stroke={C.ink} strokeWidth={7} />
    <rect x={-262} y={-290} width={16} height={290} fill="#3c4a5e" />
    <rect x={246} y={-290} width={16} height={290} fill="#3c4a5e" />
    <rect x={-246} y={-280} width={492} height={200} fill="#6f8aa8" opacity={0.25} stroke="#3c4a5e" strokeWidth={5} />
    <rect x={-200} y={-80} width={400} height={20} rx={6} fill="#3c4a5e" />
    <g transform="translate(330 -300)">
      <rect x={-8} y={0} width={16} height={300} fill="#3c4a5e" />
      <rect x={-70} y={-110} width={140} height={110} rx={14} fill="#f2f2f2" stroke={C.ink} strokeWidth={7} />
      <T y={-70} fs={30} fill="#444">PARADERO</T>
      <T y={-30} fs={54} fill={RED}>{n}</T>
    </g>
  </g>
);

/** heladería genérica de barrio */
export const Shop: React.FC<{ x: number; y: number; s?: number; t: number; lit?: boolean; closed?: boolean }> = ({ x, y, s = 1, t, lit = true, closed }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-360} y={-520} width={720} height={520} fill="#d9cdb4" stroke={C.ink} strokeWidth={9} />
    <rect x={-380} y={-600} width={760} height={90} rx={8} fill={PAPER} stroke={C.ink} strokeWidth={8} />
    <T y={-554} fs={66} fill={RED}>HELADOS</T>
    <g>
      {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M ${-380 + i * 95} -510 h 95 v 50 q -47 30 -95 0 Z`} fill={i % 2 ? '#fff' : '#e48aa0'} stroke={C.ink} strokeWidth={5} />)}
    </g>
    <rect x={-300} y={-400} width={330} height={260} fill={lit ? '#ffe9b8' : '#2b3442'} stroke={C.ink} strokeWidth={8} opacity={lit ? 0.85 + 0.05 * Math.sin(t * 7) : 1} />
    <rect x={90} y={-400} width={200} height={400} fill={closed ? '#5a4a3a' : '#7a6a54'} stroke={C.ink} strokeWidth={8} />
    <circle cx={260} cy={-200} r={10} fill="#d6c08a" />
    <g transform="translate(-135 -290)">
      <path d="M -36 10 L 0 110 L 36 10 Z" fill="#d8a45a" stroke={C.ink} strokeWidth={6} />
      <circle cy={-14} r={40} fill="#f4b7c5" stroke={C.ink} strokeWidth={6} />
    </g>
  </g>
);

/** bolsa de basura negra con doble costura resaltada */
export const Bag: React.FC<{ x: number; y: number; s?: number; seam?: number }> = ({ x, y, s = 1, seam = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -160 120 Q -200 -40 -90 -150 L -40 -190 Q 0 -230 40 -190 L 90 -150 Q 200 -40 160 120 Q 0 160 -160 120 Z" fill="#1b1f26" stroke="#000" strokeWidth={8} />
    <path d="M -40 -190 Q 0 -250 40 -190 M -20 -230 L 20 -260 M 20 -230 L -20 -260" stroke="#000" strokeWidth={10} fill="none" />
    <path d="M -110 -60 Q -60 -90 -40 -10" stroke="#3a414c" strokeWidth={8} fill="none" />
    {seam > 0 && (
      <g opacity={seam}>
        <path d="M -170 100 Q 0 140 170 100" stroke={TAPE} strokeWidth={6} strokeDasharray="14 10" fill="none" />
        <path d="M -170 124 Q 0 164 170 124" stroke={TAPE} strokeWidth={6} strokeDasharray="14 10" fill="none" />
      </g>
    )}
  </g>
);

/** termómetro y escarcha */
export const Thermo: React.FC<{ x: number; y: number; s?: number; v: number }> = ({ x, y, s = 1, v }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-34} y={-330} width={68} height={360} rx={34} fill="#e8eef4" stroke={C.ink} strokeWidth={8} />
    <circle cy={60} r={64} fill={COLD} stroke={C.ink} strokeWidth={8} />
    <rect x={-16} y={30 - 330 * v} width={32} height={330 * v} rx={16} fill={COLD} />
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={40} x2={70} y1={-280 + i * 66} y2={-280 + i * 66} stroke={PAPER} strokeWidth={6} />)}
  </g>
);

export const Flake: React.FC<{ x: number; y: number; r: number; rot?: number; op?: number }> = ({ x, y, r, rot = 0, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} stroke="#dff0ff" strokeWidth={r * 0.14} strokeLinecap="round" opacity={op}>
    {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1={-r} x2={r} y1={0} y2={0} /><path d={`M ${r * 0.55} 0 l ${r * 0.25} ${-r * 0.25} M ${r * 0.55} 0 l ${r * 0.25} ${r * 0.25} M ${-r * 0.55} 0 l ${-r * 0.25} ${-r * 0.25} M ${-r * 0.55} 0 l ${-r * 0.25} ${r * 0.25}`} fill="none" /></g>)}
  </g>
);

/** hélice de ADN */
export const Dna: React.FC<{ x: number; y: number; t: number; h?: number; col1?: string; col2?: string }> = ({ x, y, t, h = 700, col1 = COLD, col2 = '#e0b25a' }) => {
  const n = 16;
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: n }).map((_, i) => {
        const yy = -h / 2 + (i / (n - 1)) * h;
        const ph = t * 2.4 + i * 0.55;
        const a = Math.sin(ph) * 130, b = -a;
        const front = Math.cos(ph) > 0;
        return (
          <g key={i}>
            <line x1={a} x2={b} y1={yy} y2={yy} stroke="#6b819e" strokeWidth={6} />
            <circle cx={a} cy={yy} r={front ? 20 : 14} fill={col1} stroke={C.ink} strokeWidth={5} />
            <circle cx={b} cy={yy} r={front ? 14 : 20} fill={col2} stroke={C.ink} strokeWidth={5} />
          </g>
        );
      })}
    </g>
  );
};

/** rejas de cárcel */
export const Bars: React.FC<{ op?: number }> = ({ op = 1 }) => (
  <g opacity={op}>
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={30 + i * 108} y={420} width={26} height={1100} fill="#3c4a5e" stroke={C.ink} strokeWidth={5} />)}
    <rect x={0} y={560} width={1080} height={26} fill="#3c4a5e" stroke={C.ink} strokeWidth={5} />
    <rect x={0} y={1300} width={1080} height={26} fill="#3c4a5e" stroke={C.ink} strokeWidth={5} />
  </g>
);

/** vela */
export const Candle: React.FC<{ x: number; y: number; s?: number; t: number; i?: number }> = ({ x, y, s = 1, t, i = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy={-130} r={90} fill={LAMP} opacity={0.12 + 0.03 * Math.sin(t * 9 + i)} />
    <rect x={-26} y={-90} width={52} height={130} rx={6} fill="#f4ecd8" stroke={C.ink} strokeWidth={6} />
    <path d={`M 0 ${-150 + Math.sin(t * 12 + i) * 4} Q -20 -110 0 -92 Q 20 -110 0 ${-150 + Math.sin(t * 12 + i) * 4} Z`} fill="#ffc24a" stroke={C.ink} strokeWidth={4} />
  </g>
);

/** etiqueta de cierre */
export const Tag: React.FC<{ k: number; y?: number; txt?: string }> = ({ k, y = 1700, txt = 'CHILE CONTADO' }) =>
  k <= 0 ? null : (
    <g transform={`translate(540 ${y}) scale(${k})`}>
      <rect x={-340} y={-66} width={680} height={132} rx={66} fill={PAPER} stroke={C.ink} strokeWidth={10} />
      <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={C.ink} style={{ dominantBaseline: 'middle' }}>{txt}</text>
    </g>
  );

/** contador de lupa que barre */
export const Loupe: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={90} fill="#cfe3f5" opacity={0.18} stroke="#2a2f38" strokeWidth={18} />
    <rect x={60} y={60} width={130} height={34} rx={16} transform="rotate(45 60 60)" fill="#2a2f38" />
  </g>
);

export const ease2 = (x: number) => 1 - Math.pow(1 - x, 3);
export { tw, OText };

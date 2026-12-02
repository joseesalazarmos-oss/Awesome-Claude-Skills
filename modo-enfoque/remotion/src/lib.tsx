import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const C = {
  ink: '#15151a', skin: '#F4E7D1', skinShade: '#E2CFB2', hood: '#EBA83A', hoodD: '#C98527', pants: '#3B4252',
  shoe: '#F2F2F2', turq: '#3FE6C8', red: '#F0473E', yellow: '#FFD23F', night: '#141826', paper: '#FBF6EC',
};
export const FONT = "'Lilita One', 'Inter', sans-serif";

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeIn = Easing.bezier(0.55, 0, 0.9, 0.4);
/** interpolación en segundos con clamp y easing */
export const tw = (t: number, a: number, b: number, v0: number, v1: number, e = ease) =>
  interpolate(t, [a, b], [v0, v1], { ...clamp, easing: e });

export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { f, t: f / fps, fps };
};
/** pop elástico que arranca en el segundo `at` */
export const usePop = (at: number, damping = 11) => {
  const { f, fps } = useT();
  return spring({ frame: f - Math.round(at * fps), fps, config: { damping, stiffness: 170, mass: 0.7 } });
};

/** filtro de "línea viva": el trazo hierve a 10 fps como dibujo a mano */
export const Boil: React.FC<{ id?: string; scale?: number }> = ({ id = 'boil', scale = 3.2 }) => {
  const f = useCurrentFrame();
  return (
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={Math.floor(f / 3) % 7} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
};

/** silueta sólida luminosa (el "yo futuro") */
export const SilFilter: React.FC<{ id?: string; color?: string }> = ({ id = 'sil', color = C.turq }) => (
  <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
    <feFlood floodColor={color} result="c" />
    <feComposite in="c" in2="SourceAlpha" operator="in" result="s" />
    <feFlood floodColor="#e9fffb" result="w" />
    <feComposite in="w" in2="SourceAlpha" operator="in" result="ws" />
    <feMorphology in="ws" operator="erode" radius={10} result="core" />
    <feGaussianBlur in="core" stdDeviation={12} result="coreb" />
    <feGaussianBlur in="s" stdDeviation={12} result="b" />
    <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="s" /><feMergeNode in="coreb" /></feMerge>
  </filter>
);

/** texto con contorno negro grueso */
export const OText: React.FC<{
  x: number; y: number; size: number; children: React.ReactNode; fill?: string; stroke?: number;
  anchor?: 'middle' | 'start' | 'end'; rot?: number; scale?: number; opacity?: number; spacing?: number;
}> = ({ x, y, size, children, fill = '#fff', stroke, anchor = 'middle', rot = 0, scale = 1, opacity = 1, spacing = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
    <text x={0} y={0} textAnchor={anchor} fontFamily={FONT} fontSize={size} fill={fill} stroke={C.ink}
      strokeWidth={stroke ?? size * 0.16} strokeLinejoin="round" paintOrder="stroke" letterSpacing={spacing}
      style={{ dominantBaseline: 'middle' } as React.CSSProperties}>
      {children}
    </text>
  </g>
);

type P = [number, number];
const rad = (a: number) => (a * Math.PI) / 180;
/** ángulo en grados: 0 = hacia abajo, 90 = hacia la derecha de la pantalla, 180 = arriba */
export const step = (p: P, a: number, L: number): P => [p[0] + L * Math.sin(rad(a)), p[1] + L * Math.cos(rad(a))];

export const Limb: React.FC<{ pts: P[]; w: number; color: string; hand?: boolean; foot?: boolean; footDir?: number }> = ({
  pts, w, color, hand, foot, footDir = 1,
}) => {
  const d = 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
  const e = pts[pts.length - 1];
  return (
    <g>
      <path d={d} stroke={C.ink} strokeWidth={w + 14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {hand && <circle cx={e[0]} cy={e[1]} r={25} fill={C.skin} stroke={C.ink} strokeWidth={7} />}
      {foot && (
        <ellipse cx={e[0] + 18 * footDir} cy={e[1] + 6} rx={42} ry={22} fill={C.shoe} stroke={C.ink} strokeWidth={7} />
      )}
    </g>
  );
};

export type Eyes = 'open' | 'tired' | 'closed' | 'wide' | 'determined' | 'happy' | 'sad';
export type Mouth = 'flat' | 'smile' | 'bigsmile' | 'frown' | 'open' | 'o' | 'grit' | 'wobble' | 'smirk';
export type Brows = 'neutral' | 'sad' | 'angry' | 'up' | 'none';
export type Expr = {
  eyes?: Eyes; mouth?: Mouth; brows?: Brows; look?: P; blink?: number; sweat?: boolean; tear?: number;
  blush?: boolean; glow?: number; glowColor?: string; reflect?: boolean; side?: number;
};

const EYE_RX = 30, EYE_RY = 40;
const Eye: React.FC<{ uid: string; ex: number; e: Expr; inner: number }> = ({ uid, ex, e, inner }) => {
  const kind = e.eyes ?? 'open';
  const [lx, ly] = e.look ?? [0, 0];
  if (kind === 'happy') {
    return <path d={`M ${ex - 26} 4 Q ${ex} -34 ${ex + 26} 4`} stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" />;
  }
  const ry = kind === 'wide' ? 46 : EYE_RY;
  let lid = { open: 0, tired: 0.5, closed: 1, wide: 0, determined: 0.34, sad: 0.28 }[kind];
  lid = Math.max(lid, e.blink ?? 0);
  // inclinación del párpado: determinado baja hacia dentro, triste baja hacia fuera
  const slope = kind === 'determined' ? 14 : kind === 'sad' ? -12 : 0;
  const top = -5 - ry, H = 2 * ry;
  const yIn = top + lid * H + slope * (lid > 0.99 ? 0 : 1), yOut = top + lid * H - slope * (lid > 0.99 ? 0 : 1);
  const xIn = ex + inner * 40, xOut = ex - inner * 40;
  const pr = kind === 'wide' ? 11 : 14;
  const id = `eye-${uid}-${ex > 0 ? 'r' : 'l'}`;
  return (
    <g>
      <clipPath id={id}><ellipse cx={ex} cy={-5} rx={EYE_RX} ry={ry} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <ellipse cx={ex} cy={-5} rx={EYE_RX} ry={ry} fill="#fff" />
        <circle cx={ex + lx * 11} cy={-5 + ly * 14 + (kind === 'tired' ? 10 : 0)} r={pr} fill={C.ink} />
        <circle cx={ex + lx * 11 + 5} cy={-5 + ly * 14 - 6 + (kind === 'tired' ? 10 : 0)} r={4.5} fill="#fff" />
        {e.reflect && <rect x={ex + lx * 11 - 7} y={-5 + ly * 14 + 4} width={10} height={14} rx={2} fill="#9fd0ff" opacity={0.9} />}
        {lid > 0.01 && (
          <polygon points={`${xIn},${top - 40} ${xOut},${top - 40} ${xOut},${yOut} ${xIn},${yIn}`} fill={C.skin} />
        )}
        {lid > 0.01 && lid < 0.99 && <line x1={xIn} y1={yIn} x2={xOut} y2={yOut} stroke={C.ink} strokeWidth={8} />}
      </g>
      {lid >= 0.99 ? (
        <path d={`M ${ex - 27} 2 Q ${ex} 16 ${ex + 27} 2`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
      ) : (
        <ellipse cx={ex} cy={-5} rx={EYE_RX} ry={ry} fill="none" stroke={C.ink} strokeWidth={7} />
      )}
    </g>
  );
};

const MOUTHS: Record<Mouth, React.ReactNode> = {
  flat: <path d="M -22 62 L 22 62" stroke={C.ink} strokeWidth={8} strokeLinecap="round" fill="none" />,
  smile: <path d="M -30 54 Q 0 82 30 54" stroke={C.ink} strokeWidth={8} strokeLinecap="round" fill="none" />,
  bigsmile: <path d="M -40 48 Q 0 108 40 48 Z" fill="#7a2a2a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />,
  frown: <path d="M -26 72 Q 0 50 26 72" stroke={C.ink} strokeWidth={8} strokeLinecap="round" fill="none" />,
  open: <ellipse cx={0} cy={68} rx={17} ry={23} fill="#6a2323" stroke={C.ink} strokeWidth={7} />,
  o: <ellipse cx={0} cy={66} rx={10} ry={12} fill="#6a2323" stroke={C.ink} strokeWidth={6} />,
  grit: (
    <g>
      <rect x={-32} y={52} width={64} height={26} rx={9} fill="#fff" stroke={C.ink} strokeWidth={7} />
      <path d="M -30 65 L 30 65 M -12 53 L -12 77 M 8 53 L 8 77" stroke={C.ink} strokeWidth={4} />
    </g>
  ),
  wobble: <path d="M -28 68 Q -14 58 0 66 Q 14 74 28 64" stroke={C.ink} strokeWidth={8} strokeLinecap="round" fill="none" />,
  smirk: <path d="M -24 64 Q 6 72 28 54" stroke={C.ink} strokeWidth={8} strokeLinecap="round" fill="none" />,
};

/** Cabeza de Nico. Centro en (0,0), radio 130. */
export const Head: React.FC<{ uid: string; e?: Expr; tilt?: number }> = ({ uid, e = {}, tilt = 0 }) => {
  const sx = (e.side ?? 0) * 34 + (e.look?.[0] ?? 0) * 6;
  const browY = { neutral: [0, 0], sad: [12, -6], angry: [-12, 8], up: [-14, -14], none: [0, 0] }[e.brows ?? 'neutral'];
  const glow = e.glow ?? 0;
  return (
    <g transform={`rotate(${tilt})`}>
      <circle r={130} fill={C.skin} stroke={C.ink} strokeWidth={8} />
      {/* sombra suave inferior */}
      <clipPath id={`hc-${uid}`}><circle r={126} /></clipPath>
      <g clipPath={`url(#hc-${uid})`}>
        <ellipse cx={-30} cy={150} rx={190} ry={70} fill={C.skinShade} opacity={0.6} />
        {glow > 0 && (
          <rect x={-140} y={-140} width={280} height={280} fill={`url(#glow-${uid})`} opacity={glow} style={{ mixBlendMode: 'screen' }} />
        )}
      </g>
      <defs>
        <radialGradient id={`glow-${uid}`} cx="0.5" cy="1.05" r="0.9">
          <stop offset="0" stopColor={e.glowColor ?? '#8ec5ff'} />
          <stop offset="1" stopColor={e.glowColor ?? '#8ec5ff'} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* mecha */}
      <path d="M -6 -127 C -26 -178, 30 -196, 22 -150 C 40 -168, 54 -150, 30 -126" stroke={C.ink} strokeWidth={8} fill={C.skin} strokeLinejoin="round" />
      <g transform={`translate(${sx} 0)`}>
        {e.blush && <><ellipse cx={-78} cy={42} rx={20} ry={10} fill="#f08f8f" opacity={0.55} /><ellipse cx={78} cy={42} rx={20} ry={10} fill="#f08f8f" opacity={0.55} /></>}
        <Eye uid={uid} ex={-48} e={e} inner={1} />
        <Eye uid={uid} ex={48} e={e} inner={-1} />
        {(e.brows ?? 'neutral') !== 'none' && (
          <>
            <path d={`M -74 ${-64 - browY[1]} L -24 ${-64 - browY[0]}`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
            <path d={`M 74 ${-64 - browY[1]} L 24 ${-64 - browY[0]}`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
          </>
        )}
        {MOUTHS[e.mouth ?? 'flat']}
        {(e.tear ?? 0) > 0 && (
          <path d={`M -60 ${30 + e.tear! * 40} q -10 16 0 24 q 10 -8 0 -24`} fill="#8fd3ff" stroke={C.ink} strokeWidth={4} />
        )}
      </g>
      {e.sweat && <path d="M 112 -64 q -16 26 0 34 q 16 -8 0 -34" fill="#8fd3ff" stroke={C.ink} strokeWidth={5} />}
    </g>
  );
};

export type Pose = {
  la?: [number, number]; ra?: [number, number]; ll?: [number, number]; rl?: [number, number];
  legs?: boolean; headTilt?: number; headY?: number; body?: string;
};
/** Nico de pie / sentado. Origen = cadera. Ángulos de miembros: 0 abajo, 90 derecha, 180 arriba. */
export const Nico: React.FC<{
  uid: string; x: number; y: number; s?: number; rot?: number; pose?: Pose; e?: Expr; flip?: boolean;
  front?: React.ReactNode; hold?: React.ReactNode; silhouette?: string; opacity?: number;
}> = ({ uid, x, y, s = 1, rot = 0, pose = {}, e = {}, flip, front, hold, silhouette, opacity = 1 }) => {
  const la = pose.la ?? [-12, -4], ra = pose.ra ?? [12, 4];
  const ll = pose.ll ?? [-4, 0], rl = pose.rl ?? [4, 0];
  const LS: P = [-86, -188], RS: P = [86, -188];
  const le = step(LS, la[0], 96), lh = step(le, la[1], 90);
  const re = step(RS, ra[0], 96), rh = step(re, ra[1], 90);
  const LH: P = [-46, -14], RH: P = [46, -14];
  const lk = step(LH, ll[0], 112), lf = step(lk, ll[1], 104);
  const rk = step(RH, rl[0], 112), rf = step(rk, rl[1], 104);
  const hood = pose.body ?? C.hood;
  const body = (
    <g>
      {pose.legs !== false && (
        <>
          <Limb pts={[LH, lk, lf]} w={56} color={C.pants} foot footDir={-1} />
          <Limb pts={[RH, rk, rf]} w={56} color={C.pants} foot footDir={1} />
        </>
      )}
      <ellipse cx={0} cy={-222 + (pose.headY ?? 0)} rx={118} ry={44} fill={C.hoodD} stroke={C.ink} strokeWidth={8} />
      <path d="M -96 -204 Q -110 -100 -90 0 Q 0 14 90 0 Q 110 -100 96 -204 Q 0 -236 -96 -204 Z" fill={hood} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -62 -78 L 62 -78 L 72 -18 L -72 -18 Z" fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={0.85} />
      <path d="M -20 -210 L -26 -150 M 20 -210 L 26 -150" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(0 ${-338 + (pose.headY ?? 0)})`}>
        <Head uid={uid} e={e} tilt={pose.headTilt ?? 0} />
      </g>
      {hold}
      <Limb pts={[LS, le, lh]} w={50} color={hood} hand />
      <Limb pts={[RS, re, rh]} w={50} color={hood} hand />
      {front}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} opacity={opacity}>
      {silhouette ? <g filter={`url(#${silhouette})`}>{body}</g> : body}
    </g>
  );
};

/** puntos de las manos (para colocar objetos en ellas) */
export const handPos = (pose: Pose): { l: P; r: P } => {
  const la = pose.la ?? [-12, -4], ra = pose.ra ?? [12, 4];
  const le = step([-86, -188], la[0], 96), re = step([86, -188], ra[0], 96);
  return { l: step(le, la[1], 90), r: step(re, ra[1], 90) };
};

/** viñeta + grano para el acabado de "corto animado" */
export const Finish: React.FC<{ vignette?: number }> = ({ vignette = 0.55 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,${vignette}) 100%)` }} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay' }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 11} /></filter>
        <rect width={1080} height={1920} filter="url(#grain)" />
      </svg>
    </>
  );
};

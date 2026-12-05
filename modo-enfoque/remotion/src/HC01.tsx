import React from 'react';
import timeline from './hc01_timeline.json';
import { C, FONT, Limb, OText, step, tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';

/* Historias de Chile · 1: «Galvarino» (Guerra de Arauco, 1557) */
const LINES = timeline.lines as Line[];
export const HC01_DURATION = shortDuration(timeline);

const GOLD = '#F5C542';
const BLOOD = '#B3261E';
const NIGHT = '#0d0f18';
const STEEL = '#A8B0BA';
type P = [number, number];
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ================= personajes ================= */
export type Face = 'determined' | 'angry' | 'shock' | 'pain' | 'neutral' | 'proud' | 'sad' | 'tear';
export type Outfit = 'mapuche' | 'soldado' | 'gobernador' | 'campesino' | 'cura' | 'obrero' | 'ingeniero' | 'conscripto' | 'minero' | 'linea' | 'peruano' | 'civil';
export type Hands = 'hand' | 'wrap' | 'blade';

const Head: React.FC<{ o: Outfit; skin: string; face: Face; look?: number; v?: number }> = ({ o, skin, face, look = 0, v = 0 }) => {
  const hair = o === 'mapuche' ? '#16110e' : ['#3a2617', '#1e1510', '#5a3b22'][v % 3];
  return (
    <g>
      {/* pelo largo mapuche (detrás) */}
      {o === 'mapuche' && <path d="M -84 -20 Q -96 -96 0 -96 Q 96 -96 84 -20 L 90 120 Q 60 140 40 110 L 40 0 L -40 0 L -40 110 Q -60 140 -90 120 Z" fill={hair} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />}
      <circle r={78} fill={skin} stroke={C.ink} strokeWidth={8} />
      {o === 'mapuche' && (
        <g>
          <path d="M -78 -10 Q -80 -90 0 -90 Q 80 -90 78 -10 Q 40 -48 0 -46 Q -40 -48 -78 -10 Z" fill={hair} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          {/* trarilonco */}
          <path d="M -80 -30 Q 0 -54 80 -30 L 80 -14 Q 0 -38 -80 -14 Z" fill={BLOOD} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          {[-44, -14, 16, 46].map((x) => <rect key={x} x={x - 5} y={-40 + Math.abs(x) * 0.12} width={10} height={10} fill={GOLD} transform={`rotate(45 ${x} ${-35 + Math.abs(x) * 0.12})`} />)}
        </g>
      )}
      {(o === 'campesino' || o === 'cura' || o === 'civil' || o === 'obrero' || o === 'ingeniero' || o === 'conscripto' || o === 'minero' || o === 'linea' || o === 'peruano') && (
        <path d="M -78 -10 Q -84 -92 0 -94 Q 84 -92 78 -10 Q 60 -52 0 -54 Q -60 -52 -78 -10 Z" fill={hair} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      )}
      {(o === 'soldado' || o === 'gobernador') && (
        <path d="M -66 30 Q -70 96 0 104 Q 70 96 66 30 Q 40 60 0 56 Q -40 60 -66 30 Z" fill={hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      )}
      {o === 'gobernador' && <path d="M -20 98 L 0 132 L 20 98 Z" fill={hair} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />}
      {/* ojos */}
      {face === 'pain' ? (
        <g stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round"><path d="M -46 -2 L -14 6 L -44 14" /><path d="M 46 -2 L 14 6 L 44 14" /></g>
      ) : (
        <g>
          <ellipse cx={-28 + look * 6} cy={0} rx={face === 'shock' ? 15 : 12} ry={face === 'shock' ? 19 : 14} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <ellipse cx={28 + look * 6} cy={0} rx={face === 'shock' ? 15 : 12} ry={face === 'shock' ? 19 : 14} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <circle cx={-28 + look * 10} cy={2} r={face === 'shock' ? 5 : 6.5} fill={C.ink} />
          <circle cx={28 + look * 10} cy={2} r={face === 'shock' ? 5 : 6.5} fill={C.ink} />
        </g>
      )}
      {(face === 'determined' || face === 'angry' || face === 'proud') && <path d={face === 'angry' ? 'M -50 -28 L -10 -12 M 50 -28 L 10 -12' : 'M -48 -22 L -12 -16 M 48 -22 L 12 -16'} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />}
      {(face === 'sad' || face === 'tear') && <path d="M -44 -14 L -14 -26 M 44 -14 L 14 -26" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
      {(face === 'sad' || face === 'tear') && <path d="M -20 46 Q 0 34 20 46" stroke={C.ink} strokeWidth={7} strokeLinecap="round" fill="none" />}
      {face === 'tear' && <path d="M 30 18 Q 24 34 30 40 Q 36 34 30 18 Z" fill="#9fd0ff" stroke={C.ink} strokeWidth={4} />}
      {face === 'shock' && <path d="M -46 -30 Q -28 -42 -12 -30 M 46 -30 Q 28 -42 12 -30" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />}
      {/* boca */}
      {face === 'angry' && <g><rect x={-28} y={30} width={56} height={22} rx={8} fill="#fff" stroke={C.ink} strokeWidth={6} /><path d="M -26 41 H 26" stroke={C.ink} strokeWidth={4} /></g>}
      {face === 'pain' && <g><rect x={-26} y={32} width={52} height={18} rx={6} fill="#fff" stroke={C.ink} strokeWidth={6} /><path d="M -10 33 V 49 M 8 33 V 49" stroke={C.ink} strokeWidth={4} /></g>}
      {face === 'determined' && <path d="M -18 40 L 18 38" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
      {face === 'proud' && <path d="M -18 38 Q 0 46 18 38" stroke={C.ink} strokeWidth={7} strokeLinecap="round" fill="none" />}
      {face === 'shock' && <ellipse cx={0} cy={42} rx={12} ry={16} fill="#5a1f1f" stroke={C.ink} strokeWidth={6} />}
      {face === 'neutral' && <path d="M -16 40 H 16" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
      {/* morrión / sombrero */}
      {o === 'soldado' && (
        <g>
          <path d="M -110 -26 Q -60 -10 0 -12 Q 60 -10 110 -26 Q 80 -40 70 -50 Q 60 -110 0 -112 Q -60 -110 -70 -50 Q -80 -40 -110 -26 Z" fill={STEEL} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -40 -100 Q 0 -150 40 -100" fill={STEEL} stroke={C.ink} strokeWidth={8} />
          <path d="M -50 -60 Q -30 -96 0 -100" stroke="#e9eef3" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      )}
      {o === 'campesino' && (
        <g>
          <ellipse cx={0} cy={-46} rx={150} ry={30} fill="#d8b56a" stroke={C.ink} strokeWidth={8} />
          <path d="M -70 -50 Q -66 -128 0 -130 Q 66 -128 70 -50 Z" fill="#d8b56a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -68 -66 Q 0 -80 68 -66" stroke="#3a2a1a" strokeWidth={12} fill="none" />
          {[-110, -60, 60, 110].map((x) => <path key={x} d={`M ${x} -54 L ${x * 0.9} -38`} stroke="#a8874a" strokeWidth={4} />)}
        </g>
      )}
      {o === 'conscripto' && (
        <g>
          <path d="M -82 -30 Q -86 -112 0 -114 Q 86 -112 82 -30 Q 40 -44 0 -44 Q -40 -44 -82 -30 Z" fill="#4f5a3a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -40 -96 Q 0 -110 40 -96" stroke="#3c4530" strokeWidth={6} fill="none" />
        </g>
      )}
      {(o === 'linea' || o === 'peruano') && (
        <g>
          <path d="M -70 -40 L -62 -128 Q 0 -140 62 -128 L 70 -40 Q 0 -52 -70 -40 Z" fill={o === 'linea' ? '#f1ece0' : '#2d3a5c'} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -70 -60 Q 0 -72 70 -60" stroke={o === 'linea' ? '#b3261e' : '#c9a23a'} strokeWidth={10} fill="none" />
          <path d="M -10 -44 Q 40 -40 96 -26 Q 60 -16 -10 -30 Z" fill="#1a1a1a" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
      {o === 'minero' && (
        <g>
          <path d="M -84 -34 Q -84 -120 0 -122 Q 84 -120 84 -34 Z" fill="#f1efe8" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -104 -30 Q 0 -46 104 -30 L 100 -18 Q 0 -32 -100 -18 Z" fill="#d6d3c8" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={0} cy={-80} r={24} fill="#fff3b0" stroke={C.ink} strokeWidth={6} />
          <circle cx={0} cy={-80} r={12} fill="#fffbe0" />
        </g>
      )}
      {(o === 'obrero' || o === 'ingeniero') && (
        <g>
          <path d="M -84 -34 Q -84 -120 0 -122 Q 84 -120 84 -34 Z" fill={o === 'obrero' ? '#f2b631' : '#f1efe8'} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -104 -30 Q 0 -46 104 -30 L 100 -18 Q 0 -32 -100 -18 Z" fill={o === 'obrero' ? '#d99a1c' : '#d6d3c8'} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -12 -120 L -12 -40 M 12 -120 L 12 -40" stroke={o === 'obrero' ? '#d99a1c' : '#d6d3c8'} strokeWidth={8} />
        </g>
      )}
      {o === 'gobernador' && (
        <g>
          <path d="M -96 -40 Q 0 -60 96 -40 L 70 -60 Q 60 -112 0 -112 Q -60 -112 -70 -60 Z" fill="#1a1a22" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 40 -96 Q 110 -170 150 -110 Q 110 -130 80 -92" fill={BLOOD} stroke={C.ink} strokeWidth={6} />
        </g>
      )}
    </g>
  );
};

type PPose = { la?: [number, number]; ra?: [number, number]; ll?: [number, number]; rl?: [number, number] };
export const Person: React.FC<{
  x: number; y: number; s?: number; o?: Outfit; v?: number; pose?: PPose; face?: Face; rot?: number; flip?: boolean;
  hands?: Hands; look?: number; hold?: React.ReactNode; front?: React.ReactNode; legs?: boolean; shine?: number; dark?: number;
}> = ({ x, y, s = 1, o = 'mapuche', v = 0, pose = {}, face = 'neutral', rot = 0, flip, hands = 'hand', look = 0, hold, front, legs = true, shine = 0, dark = 0 }) => {
  const skin = o === 'mapuche' ? ['#A86B44', '#9A6240', '#B57A50'][v % 3] : o === 'campesino' ? '#C48C60' : (o === 'obrero' || o === 'conscripto' || o === 'minero' || o === 'linea' || o === 'peruano') ? ['#C48C60', '#B07A52', '#D7A57C'][v % 3] : ['#E7C3A0', '#DDB591', '#EDCCAA'][v % 3];
  const la = pose.la ?? [-14, -6], ra = pose.ra ?? [14, 6], ll = pose.ll ?? [-4, 0], rl = pose.rl ?? [4, 0];
  const LS: P = [-72, -168], RS: P = [72, -168];
  const fl = hands === 'hand' ? 76 : 62;
  const le = step(LS, la[0], 80), lh = step(le, la[1], fl);
  const re = step(RS, ra[0], 80), rh = step(re, ra[1], fl);
  const LH: P = [-36, -10], RH: P = [36, -10];
  const lk = step(LH, ll[0], 92), lf = step(lk, ll[1], 88);
  const rk = step(RH, rl[0], 92), rf = step(rk, rl[1], 88);
  const sleeve = o === 'mapuche' ? skin : o === 'soldado' ? '#8e2a2a' : o === 'campesino' ? '#8a7a64' : o === 'cura' ? '#15151a' : o === 'civil' ? '#3b3430' : o === 'obrero' ? '#2f5a46' : o === 'conscripto' ? '#5a6644' : o === 'minero' ? '#e07a2a' : o === 'linea' ? '#1f2d55' : o === 'peruano' ? '#cdbf9c' : o === 'ingeniero' ? '#8a7a62' : '#22222b';
  const pants = o === 'mapuche' ? '#4a3424' : o === 'soldado' ? '#6b2222' : o === 'campesino' ? '#4a4038' : o === 'obrero' ? '#3a3a42' : o === 'conscripto' ? '#4f5a3a' : o === 'minero' ? '#c96a20' : o === 'linea' ? '#a8322a' : o === 'peruano' ? '#e9e4d6' : o === 'ingeniero' ? '#4a4438' : '#22222b';
  const end = (e: P, h: P, k: number) => {
    if (hands === 'hand') return <circle cx={h[0]} cy={h[1]} r={21} fill={skin} stroke={C.ink} strokeWidth={6} />;
    const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const a0: P = [h[0] - ux * 44, h[1] - uy * 44];
    const wrap = (
      <g>
        <path d={`M ${a0[0]} ${a0[1]} L ${h[0]} ${h[1]}`} stroke={C.ink} strokeWidth={58} strokeLinecap="round" />
        <path d={`M ${a0[0]} ${a0[1]} L ${h[0]} ${h[1]}`} stroke="#e4d6b8" strokeWidth={44} strokeLinecap="round" />
        {[10, 26].map((d) => <path key={d} d={`M ${h[0] - uy * 21 - ux * d} ${h[1] + ux * 21 - uy * d} L ${h[0] + uy * 21 - ux * (d + 8)} ${h[1] - ux * 21 - uy * (d + 8)}`} stroke="#a8977a" strokeWidth={5} />)}
        <circle cx={h[0] + ux * 6} cy={h[1] + uy * 6} r={9} fill="#8a3a2a" opacity={0.55} />
      </g>
    );
    if (hands === 'wrap') return wrap;
    const tip: P = [h[0] + ux * 150, h[1] + uy * 150];
    const bx = -uy * 16, by = ux * 16;
    return (
      <g key={k}>
        <path d={`M ${h[0] - ux * 50 + bx} ${h[1] - uy * 50 + by} L ${tip[0]} ${tip[1]} L ${h[0] - ux * 50 - bx} ${h[1] - uy * 50 - by} Z`} fill="#dfe5ea" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M ${h[0] - ux * 20} ${h[1] - uy * 20} L ${tip[0] - ux * 30} ${tip[1] - uy * 30}`} stroke="#fff" strokeWidth={4} opacity={0.8} />
        {shine > 0 && <circle cx={tip[0] - ux * 40} cy={tip[1] - uy * 40} r={30 * shine} fill="#fff" opacity={0.9 * shine} />}
        {wrap}
        {[0, 1, 2].map((i) => <path key={i} d={`M ${h[0] - uy * 26 - ux * (8 + i * 16)} ${h[1] + ux * 26 - uy * (8 + i * 16)} L ${h[0] + uy * 26 - ux * (14 + i * 16)} ${h[1] - ux * 26 - uy * (14 + i * 16)}`} stroke="#6b4a2a" strokeWidth={6} strokeLinecap="round" />)}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      {legs && (
        <g>
          <Limb pts={[LH, lk, lf]} w={42} color={o === 'mapuche' ? skin : '#2a2a30'} />
          <Limb pts={[RH, rk, rf]} w={42} color={o === 'mapuche' ? skin : '#2a2a30'} />
          <ellipse cx={lf[0] - 14} cy={lf[1] + 6} rx={38} ry={18} fill={o === 'mapuche' ? '#5a3b22' : '#1a1a1a'} stroke={C.ink} strokeWidth={6} />
          <ellipse cx={rf[0] + 14} cy={rf[1] + 6} rx={38} ry={18} fill={o === 'mapuche' ? '#5a3b22' : '#1a1a1a'} stroke={C.ink} strokeWidth={6} />
          <path d="M -70 -40 L 70 -40 L 78 40 L 6 40 L 0 16 L -6 40 L -78 40 Z" fill={pants} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        </g>
      )}
      {/* torso */}
      {o === 'mapuche' && (
        <g>
          <path d="M -96 -178 Q 0 -200 96 -178 L 120 -10 Q 0 6 -120 -10 Z" fill="#6e2a22" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -112 -60 L 112 -60 L 116 -30 L -116 -30 Z" fill="#1d1a18" />
          {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M ${-104 + i * 32} -45 l 16 -12 l 16 12 l -16 12 Z`} fill={GOLD} opacity={0.85} />)}
          <path d="M -30 -190 Q 0 -170 30 -190" fill="none" stroke={C.ink} strokeWidth={8} />
        </g>
      )}
      {o === 'soldado' && (
        <g>
          <path d="M -80 -176 Q 0 -196 80 -176 Q 90 -100 76 -30 Q 0 -16 -76 -30 Q -90 -100 -80 -176 Z" fill={STEEL} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 0 -180 V -30" stroke="#7d8590" strokeWidth={6} />
          <path d="M -50 -160 Q -60 -100 -44 -50" stroke="#eef2f5" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
      )}
      {o === 'campesino' && (
        <g>
          <path d="M -98 -178 Q 0 -200 98 -178 L 118 -20 Q 0 -4 -118 -20 Z" fill="#7a6a56" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          {[-80, -66].map((y) => <path key={y} d={`M -110 ${y} L 110 ${y}`} stroke="#3e342a" strokeWidth={8} />)}
          <path d="M -30 -190 Q 0 -170 30 -190" fill="none" stroke={C.ink} strokeWidth={8} />
        </g>
      )}
      {o === 'obrero' && (
        <g>
          <path d="M -98 -178 Q 0 -198 98 -178 L 116 10 Q 0 24 -116 10 Z" fill="#2f5a46" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 0 -186 V 14" stroke="#1e3a2e" strokeWidth={6} />
          <path d="M -40 -190 L 0 -150 L 40 -190" fill="none" stroke={C.ink} strokeWidth={7} />
        </g>
      )}
      {o === 'minero' && (
        <g>
          <path d="M -96 -178 Q 0 -198 96 -178 L 114 -4 Q 0 10 -114 -4 Z" fill="#e07a2a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -108 -70 L 108 -70" stroke="#e8e8e0" strokeWidth={14} />
          <path d="M -60 -184 L -60 -6 M 60 -184 L 60 -6" stroke="#e8e8e0" strokeWidth={12} />
        </g>
      )}
      {(o === 'linea' || o === 'peruano') && (
        <g>
          <path d="M -92 -178 Q 0 -196 92 -178 L 106 -4 Q 0 10 -106 -4 Z" fill={o === 'linea' ? '#1f2d55' : '#cdbf9c'} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 0 -186 V 0" stroke={o === 'linea' ? '#141d3a' : '#a89a78'} strokeWidth={6} />
          {[-150, -110, -70, -30].map((y) => <circle key={y} cx={14} cy={y} r={6} fill="#e0b84a" />)}
          <path d="M -104 -30 L 104 -30" stroke={o === 'linea' ? '#e9e2cf' : '#5a4630'} strokeWidth={12} />
          <path d="M -40 -190 L 0 -168 L 40 -190" fill="none" stroke={o === 'linea' ? '#b3261e' : '#2d3a5c'} strokeWidth={8} />
        </g>
      )}
      {o === 'conscripto' && (
        <g>
          <path d="M -94 -178 Q 0 -196 94 -178 L 110 -14 Q 0 0 -110 -14 Z" fill="#5a6644" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 0 -184 V -6" stroke="#46502f" strokeWidth={6} />
          <rect x={-74} y={-140} width={46} height={34} rx={4} fill="#4f5a3a" stroke={C.ink} strokeWidth={5} />
          <rect x={28} y={-140} width={46} height={34} rx={4} fill="#4f5a3a" stroke={C.ink} strokeWidth={5} />
          <path d="M -40 -190 L 0 -160 L 40 -190" fill="none" stroke={C.ink} strokeWidth={7} />
        </g>
      )}
      {o === 'ingeniero' && (
        <g>
          <path d="M -96 -178 Q 0 -198 96 -178 L 112 20 Q 0 34 -112 20 Z" fill="#8a7a62" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -24 -190 L 0 -130 L 24 -190 Z" fill="#f1efe8" stroke={C.ink} strokeWidth={5} />
          <path d="M -6 -170 L 6 -170 L 10 -110 L 0 -98 L -10 -110 Z" fill="#3a3a5a" />
          <path d="M -40 -186 L -12 -120 M 40 -186 L 12 -120" stroke="#5f523e" strokeWidth={7} />
        </g>
      )}
      {o === 'civil' && (
        <g>
          <path d="M -86 -178 Q 0 -196 86 -178 Q 98 -60 100 70 Q 0 84 -100 70 Q -98 -60 -86 -178 Z" fill="#3b3430" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -30 -190 L 0 -110 L 30 -190 Z" fill="#f1efe8" stroke={C.ink} strokeWidth={5} />
          <path d="M -22 -178 L 0 -168 L 22 -178 L 22 -160 L 0 -168 L -22 -160 Z" fill="#111" stroke={C.ink} strokeWidth={3} />
          <path d="M -34 -188 L -6 -104 M 34 -188 L 6 -104" stroke="#2a2420" strokeWidth={7} />
          {[-90, -60, -30].map((y) => <circle key={y} cx={14} cy={y} r={5} fill="#8a7a5a" />)}
        </g>
      )}
      {o === 'cura' && (
        <g>
          <path d="M -82 -178 Q 0 -196 82 -178 Q 96 -60 104 90 Q 0 104 -104 90 Q -96 -60 -82 -178 Z" fill="#15151a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <rect x={-16} y={-190} width={32} height={16} rx={4} fill="#fff" stroke={C.ink} strokeWidth={4} />
          <path d="M 0 -160 V 80" stroke="#2c2c36" strokeWidth={5} />
          {[-140, -110, -80, -50, -20].map((y) => <circle key={y} cx={10} cy={y} r={4} fill="#444" />)}
        </g>
      )}
      {o === 'gobernador' && (
        <g>
          <path d="M -80 -176 Q 0 -196 80 -176 Q 90 -100 76 -30 Q 0 -16 -76 -30 Q -90 -100 -80 -176 Z" fill="#c9a23a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 0 -180 V -30" stroke="#8a6d1e" strokeWidth={6} />
          <path d="M -60 -190 Q 0 -160 60 -190 Q 70 -206 50 -212 Q 0 -190 -50 -212 Q -70 -206 -60 -190 Z" fill="#f3f0e6" stroke={C.ink} strokeWidth={6} />
        </g>
      )}
      <g transform="translate(0 -266)"><Head o={o} skin={skin} face={face} look={look} v={v} /></g>
      {hold}
      <Limb pts={[LS, le, lh]} w={40} color={sleeve} />
      <Limb pts={[RS, re, rh]} w={40} color={sleeve} />
      {end(le, lh, 0)}
      {end(re, rh, 1)}
      {front}
      {dark > 0 && <rect x={-200} y={-400} width={400} height={540} fill="#000" opacity={0} />}
    </g>
  );
};

/* ================= decorados ================= */
export const Araucaria: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = '#14231c' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={col} stroke={C.ink} strokeWidth={5}>
    <rect x={-10} y={-420} width={20} height={420} />
    {[0, 1, 2, 3].map((i) => {
      const yy = -420 + i * 60, w = 70 + i * 40;
      return <path key={i} d={`M ${-w} ${yy + 30} Q 0 ${yy - 40} ${w} ${yy + 30} Q 0 ${yy} ${-w} ${yy + 30} Z`} />;
    })}
  </g>
);

export const Land: React.FC<{ sky: [string, string]; ground?: string; volcano?: boolean; t: number; smoke?: boolean; trees?: boolean; horizon?: number }> = ({ sky, ground = '#1f2a1e', volcano = true, t, smoke, trees = true, horizon = 1240 }) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    {volcano && (
      <g>
        <path d={`M 160 ${horizon} L 470 640 Q 540 600 610 640 L 920 ${horizon} Z`} fill="#2b2f45" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <path d="M 470 640 Q 540 600 610 640 L 650 720 Q 600 700 570 730 Q 540 690 500 720 Q 470 700 430 720 Z" fill="#e8e8f2" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      </g>
    )}
    <path d={`M 0 ${horizon - 120} Q 270 ${horizon - 200} 540 ${horizon - 130} Q 810 ${horizon - 60} 1080 ${horizon - 150} V ${horizon} H 0 Z`} fill="#1a2420" />
    {smoke && [220, 840].map((sx, i) => (
      <g key={i} opacity={0.45}>
        {Array.from({ length: 6 }).map((_, k) => {
          const ph = (t * 0.25 + k / 6) % 1;
          return <circle key={k} cx={sx + Math.sin(ph * 6 + i) * 40 + ph * 80} cy={horizon - 140 - ph * 700} r={40 + ph * 90} fill="#555a66" opacity={1 - ph} />;
        })}
      </g>
    ))}
    {trees && [[60, 0.9], [210, 0.7], [880, 0.85], [1020, 1.0]].map(([tx, ts], i) => <Araucaria key={i} x={tx} y={horizon + 10} s={ts} />)}
    <rect y={horizon} width={1080} height={1920 - horizon} fill={ground} />
    <line x1={0} y1={horizon} x2={1080} y2={horizon} stroke={C.ink} strokeWidth={8} />
  </g>
);

export const Fire: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const f = (k: number) => Math.sin(t * 13 + k) * 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cy={-80} r={260} fill="#ff8a2a" opacity={0.16} />
      <path d={`M -90 0 Q -110 -110 ${-30 + f(1)} -230 Q -10 -140 10 -170 Q 30 -260 ${60 + f(2)} -300 Q 80 -180 110 -120 Q 120 -50 90 0 Z`} fill="#ff7a1a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M -50 0 Q -60 -80 ${-10 + f(3)} -150 Q 10 -90 30 -110 Q 50 -170 ${60 + f(4)} -190 Q 70 -100 60 0 Z`} fill={GOLD} />
      <path d="M -120 10 L 120 -10 M -110 -10 L 110 14" stroke="#4a2e1a" strokeWidth={26} strokeLinecap="round" />
    </g>
  );
};

export const Embers: React.FC<{ t: number; n?: number; col?: string; y0?: number }> = ({ t, n = 30, col = '#ffb347', y0 = 1500 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const ph = (t * (0.25 + rnd(i) * 0.3) + rnd(i + 5)) % 1;
      return <circle key={i} cx={rnd(i + 9) * 1080 + Math.sin(t * 2 + i) * 30} cy={y0 - ph * 1300} r={3 + rnd(i) * 5} fill={col} opacity={(1 - ph) * 0.9} />;
    })}
  </g>
);

export const Mist: React.FC<{ t: number; y?: number; op?: number }> = ({ t, y = 1150, op = 0.35 }) => (
  <g opacity={op}>
    {[0, 1, 2].map((i) => <ellipse key={i} cx={((t * 40 * (i + 1) + i * 400) % 1600) - 260} cy={y + i * 60} rx={520} ry={70} fill="#c9d3e0" />)}
  </g>
);

export const Pill: React.FC<{ x: number; y: number; k: number; txt: string; fs?: number; fill?: string; col?: string }> = ({ x, y, k, txt, fs = 50, fill = '#f3ead6', col = C.ink }) => {
  if (k <= 0) return null;
  const w = txt.length * fs * 0.56 + 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2} y={-fs * 0.85} width={w} height={fs * 1.7} rx={fs * 0.85} fill={fill} stroke={C.ink} strokeWidth={8} />
      <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} style={{ dominantBaseline: 'middle' }}>{txt}</text>
    </g>
  );
};

export const Flash: React.FC<{ t: number; at: number; col?: string; d?: number }> = ({ t, at, col = '#fff', d = 0.35 }) =>
  t < at || t > at + d ? null : <rect width={1080} height={1920} fill={col} opacity={1 - (t - at) / d} />;

export const shakeAt = (t: number, at: number, amp = 14) => (t > at && t < at + 0.4 ? Math.sin(t * 90) * amp * (1 - (t - at) / 0.4) : 0);

/* ================= ESCENAS ================= */

/* l01 Le cortaron las dos manos para dar un escarmiento. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const tc = wt(p, 1) + 0.05;
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 3) - 0.05, 9);
  const ax = tw(t, 0, tc, 62, 0, (x) => x * x);
  const sh = shakeAt(t, tc, 22);
  return (
    <Stage bg="#1a0707" push={0.06} origin={[540, 1100]} text={
      <g>
        <Title y={280} max={130} k={a} rot={-3}>LE CORTARON</Title>
        <Title y={420} max={130} k={b} fill={BLOOD} rot={2}>LAS DOS MANOS</Title>
      </g>
    }>
      <g transform={`translate(${sh} ${sh * 0.5})`}>
        <rect width={1080} height={1920} fill="#1a0707" />
        <circle cx={540} cy={1000} r={620} fill={BLOOD} opacity={0.22} />
        {/* Galvarino de rodillas tras el tronco */}
        <Person x={360} y={1360} s={1.3} face={t > tc ? 'pain' : 'angry'} look={1} legs={false} pose={{ la: [60, 80], ra: [70, 85] }} />
        {/* tronco */}
        <g>
          <rect x={430} y={1170} width={420} height={330} fill="#6b4426" stroke={C.ink} strokeWidth={10} />
          <ellipse cx={640} cy={1170} rx={210} ry={50} fill="#a8774a" stroke={C.ink} strokeWidth={10} />
          <ellipse cx={640} cy={1170} rx={140} ry={30} fill="none" stroke="#7a5230" strokeWidth={6} />
          <path d="M 470 1240 V 1480 M 560 1260 V 1500 M 760 1250 V 1490" stroke="#4e311b" strokeWidth={6} />
        </g>
        {/* sombra del hacha (pivote abajo a la derecha) */}
        <g transform={`rotate(${ax} 1200 1250)`} opacity={0.92}>
          <path d="M 1200 1250 L 650 1160" stroke="#000" strokeWidth={34} strokeLinecap="round" />
          <path d="M 700 1172 Q 600 1060 560 1090 Q 520 1180 600 1260 Q 640 1200 690 1200 Z" fill="#000" />
        </g>
      </g>
      <Flash t={t} at={tc} />
      {t > tc && <rect width={1080} height={1920} fill={BLOOD} opacity={Math.max(0, 0.35 - (t - tc) * 0.2)} />}
    </Stage>
  );
};

/* l02 Pero cometieron un error: lo dejaron vivo. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9), b = usePop(wt(p, 5) - 0.05, 8);
  const rise = tw(t, 0, 1.2, 160, 0);
  const glow = tw(t, wt(p, 5), wt(p, 6) + 0.3, 0, 1);
  return (
    <Stage bg="#120709" push={0.08} origin={[540, 900]} text={
      <g>
        <Title y={280} max={110} k={a} rot={-2}>UN ERROR:</Title>
        <Title y={420} max={130} k={b} fill={GOLD} rot={2}>LO DEJARON VIVO</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#120709" />
      <circle cx={540} cy={900} r={560} fill={BLOOD} opacity={0.18 + glow * 0.12} />
      <Embers t={t} n={36} />
      <g transform={`translate(0 ${rise})`}>
        <Person x={540} y={1700} s={1.9} face="determined" hands="wrap" pose={{ la: [-30, -10], ra: [30, 10] }} />
      </g>
    </Stage>
  );
};

/* l03 Noviembre de 1557. Guerra de Arauco. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 8), b = usePop(wt(p, 7) - 0.1, 9), c = usePop(wt(p, 0) - 0.05, 9);
  return (
    <Stage bg="#2a1a2e" push={0.05} origin={[540, 900]} text={
      <g>
        <Title y={260} max={90} k={c} rot={0}>NOVIEMBRE</Title>
        <Title y={400} max={170} k={a} fill={GOLD} rot={-2}>1557</Title>
        <Title y={540} max={110} k={b} rot={2}>GUERRA DE ARAUCO</Title>
      </g>
    }>
      <Land sky={['#2a1a2e', '#c2603a']} t={t} smoke />
      {/* guerreros en la loma */}
      {[300, 380, 460, 640, 720].map((x, i) => (
        <g key={i} transform={`translate(${x} ${1110 + (i % 2) * 14}) scale(0.32)`}>
          <line x1={60} y1={40} x2={90} y2={-520} stroke="#0b0b0b" strokeWidth={14} />
          <path d="M 90 -520 L 80 -580 L 102 -520 Z" fill="#0b0b0b" />
          <Person x={0} y={0} face="neutral" pose={{ la: [-14, -6], ra: [40, 160] }} />
        </g>
      ))}
    </Stage>
  );
};

/* l04 Tras la batalla de Lagunillas, el gobernador García Hurtado de Mendoza captura al guerrero mapuche Galvarino. */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const lag = usePop(wt(p, 4) - 0.1, 9), gov = usePop(wt(p, 6) - 0.1, 10), nm = usePop(wt(p, 7) - 0.05, 10);
  const tcap = wt(p, 11) - 0.1;
  const gx = tw(t, tcap, tcap + 0.9, 1250, 780);
  const gal = usePop(wt(p, 15) - 0.05, 9);
  const walk = t > tcap && t < tcap + 0.9 ? Math.sin(t * 14) * 16 : 0;
  return (
    <Stage bg="#3a2a2a" push={0.04} origin={[540, 1000]} text={
      <g>
        <Title y={260} max={120} k={lag} rot={-2}>LAGUNILLAS</Title>
      </g>
    }>
      <Land sky={['#3a2a2a', '#8a5a4a']} t={t} smoke volcano={false} ground="#2b2a1e" />
      {gov > 0 && (
        <g transform={`translate(0 ${(1 - Math.min(1, gov)) * 200})`}>
          <Person x={270} y={1300} s={0.95} o="gobernador" face="proud" look={1} pose={{ la: [-14, -6], ra: [40 + Math.min(1, popLite(t, tcap)) * 40, 60] }} />
        </g>
      )}
      <Pill x={540} y={430} k={nm} txt="GARCÍA HURTADO DE MENDOZA" fs={44} />
      <Pill x={540} y={530} k={nm} txt="GOBERNADOR" fs={40} fill={GOLD} />
      {t > tcap && (
        <g>
          {/* soldado que lo trae amarrado */}
          <Person x={gx + 230} y={1300} s={0.85} o="soldado" v={1} face="neutral" look={-1} pose={{ la: [-60, -80], ra: [10, 4], ll: [walk, 0], rl: [-walk, 0] }} />
          <path d={`M ${gx + 230 - 140} ${1300 - 150} Q ${gx + 120} ${1300 - 60} ${gx + 40} ${1300 - 110}`} stroke="#c9a46a" strokeWidth={8} fill="none" />
          <Person x={gx} y={1300} s={0.95} face="angry" look={-1} pose={{ la: [30, 70], ra: [-30, -70], ll: [-walk, 0], rl: [walk, 0] }} />
        </g>
      )}
      <Pill x={760} y={790} k={gal} txt="GALVARINO" fs={60} fill={GOLD} />
    </Stage>
  );
};

/* l05 Para sembrar el terror, ordena cortarle las dos manos sobre un tronco... y lo devuelve a su pueblo como advertencia. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(0.05, 9);
  const tc = wt(p, 7);
  const tB = wt(p, 12) - 0.15;
  const dim = tw(t, wt(p, 5) - 0.2, wt(p, 5) + 0.3, 0, 0.75) * (t < tB ? 1 : 0);
  const sw = tw(t, wt(p, 5), tc, -50, 30, (x) => x * x);
  const b = usePop(wt(p, 18) - 0.1, 9);
  const wx = tw(t, tB, tB + 2.6, 640, 180, (x) => x);
  const wk = Math.sin(t * 9) * 14;
  return (
    <Stage bg="#2a1a1a" push={0.04} origin={[540, 1000]} text={
      <g>
        {t < tB ? <Title y={280} max={100} k={a} rot={-2}>PARA SEMBRAR EL TERROR</Title> : <Title y={280} max={120} k={b} fill={GOLD} rot={2}>COMO ADVERTENCIA</Title>}
      </g>
    }>
      <Land sky={['#2a1a1a', '#6a3a32']} t={t} volcano={t > tB} ground="#2b2a1e" />
      {t < tB ? (
        <g>
          <Person x={220} y={1300} s={0.9} o="gobernador" face="angry" look={1} pose={{ la: [-14, -6], ra: [80, 95] }} />
          <rect x={560} y={1180} width={300} height={140} fill="#6b4426" stroke={C.ink} strokeWidth={9} />
          <ellipse cx={710} cy={1180} rx={150} ry={36} fill="#a8774a" stroke={C.ink} strokeWidth={9} />
          <Person x={760} y={1300} s={0.9} face="angry" look={-1} pose={{ la: [30, 70], ra: [-30, -70] }} />
          <Person x={950} y={1300} s={0.85} o="soldado" v={2} face="neutral" look={-1} pose={{ la: [-40, -60], ra: [10, 4] }} />
          <rect width={1080} height={1920} fill="#3a0808" opacity={dim} />
          {dim > 0.05 && (
            <g transform={`rotate(${sw} 980 300)`} opacity={dim * 1.2}>
              <rect x={965} y={300} width={30} height={620} fill="#000" />
              <path d="M 965 880 Q 840 900 830 1040 Q 900 960 995 960 Z" fill="#000" />
            </g>
          )}
        </g>
      ) : (
        <g>
          <Person x={wx} y={1300} s={0.9} hands="wrap" face="determined" look={-1} flip pose={{ la: [-20, -10], ra: [20, 10], ll: [wk, 0], rl: [-wk, 0] }} />
          {[720, 860, 990].map((x, i) => <Person key={i} x={x} y={1300} s={0.78} o={i === 1 ? 'gobernador' : 'soldado'} v={i} face="proud" look={-1} pose={{ la: [-14, -6], ra: [14, 6] }} />)}
        </g>
      )}
      <Flash t={t} at={tc} col={BLOOD} d={0.5} />
      <Flash t={t} at={tB} col="#000" d={0.25} />
    </Stage>
  );
};

/* l06 Pero Galvarino no huyó. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 8);
  const turn = tw(t, 0.1, 0.6, -1, 0);
  return (
    <Stage bg="#1b1420" push={0.1} origin={[540, 900]} text={<Title y={300} max={150} k={a} fill={GOLD} rot={-3}>NO HUYÓ</Title>}>
      <Land sky={['#1b1420', '#5a3040']} t={t} volcano={false} />
      <Embers t={t} n={18} col="#ffcf8a" />
      <Person x={540} y={1560} s={1.45} hands="wrap" face="determined" look={turn} pose={{ la: [-24, -14], ra: [24, 14] }} />
    </Stage>
  );
};

/* l07 Se presentó ante el consejo de guerra mapuche, levantó sus brazos mutilados... y encendió la rebelión. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), r = usePop(wt(p, 13) - 0.1, 8);
  const up = tw(t, wt(p, 8) - 0.1, wt(p, 8) + 0.4, 0, 1);
  const lances = tw(t, wt(p, 13), wt(p, 13) + 0.4, 0, 1);
  const fs = 1 + 0.7 * tw(t, wt(p, 13) - 0.1, wt(p, 13) + 0.3, 0, 1);
  return (
    <Stage bg={NIGHT} push={0.05} origin={[540, 1000]} text={
      <g>
        {t < wt(p, 13) - 0.1 ? <Title y={280} max={110} k={a} rot={-2}>CONSEJO DE GUERRA</Title> : <Title y={290} max={150} k={r} fill={BLOOD} rot={-3}>¡REBELIÓN!</Title>}
      </g>
    }>
      <Land sky={[NIGHT, '#23203a']} t={t} volcano={false} ground="#16140f" />
      <circle cx={540} cy={1100} r={500 * fs} fill="#ff8a2a" opacity={0.08 * fs} />
      {/* Galvarino detrás del fuego */}
      <Person x={540} y={1180} s={0.95} hands="wrap" face="angry" pose={{ la: [-30 - up * 130, -20 - up * 145], ra: [30 + up * 130, 20 + up * 145] }} />
      <Fire x={540} y={1330} s={0.8 * fs} t={t} />
      {/* consejo */}
      {[[130, 1.0], [310, 0.92], [770, 0.92], [950, 1.0]].map(([x, s2], i) => {
        const lx = i < 2 ? 1 : -1;
        return (
          <g key={i}>
            <line x1={x + 60 * lx * s2} y1={1330 - 40} x2={x + (60 + lances * 30) * lx * s2} y2={1330 - (360 + lances * 220) * s2} stroke="#3a2a1a" strokeWidth={14} strokeLinecap="round" />
            <Person x={x} y={1390} s={s2 * 0.9} v={i} face={t > wt(p, 13) ? 'angry' : 'determined'} look={lx} flip={i >= 2}
              pose={{ la: [-14, -6], ra: [40 + lances * 90, 120 + lances * 50] }} />
          </g>
        );
      })}
      <Embers t={t} n={40} />
    </Stage>
  );
};

/* l08 Días después, en la batalla de Millarapue, los españoles vieron algo que les heló la sangre. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const m = usePop(wt(p, 6) - 0.1, 9), h = usePop(wt(p, 13) - 0.1, 9);
  const chill = tw(t, wt(p, 13) - 0.1, wt(p, 13) + 0.5, 0, 1);
  return (
    <Stage bg="#2a3040" push={0.05} origin={[700, 1000]} text={
      <g>
        <Title y={260} max={120} k={m} rot={-2}>MILLARAPUE</Title>
        <Title y={380} max={70} k={m} fill={GOLD} rot={0}>30 DE NOVIEMBRE DE 1557</Title>
        {h > 0 && <Title y={520} max={110} k={h} fill="#9fd0ff" rot={2}>LES HELÓ LA SANGRE</Title>}
      </g>
    }>
      <Land sky={['#2a3040', '#8a8fa0']} t={t} volcano ground="#2a2f24" />
      <Mist t={t} y={1120} op={0.4} />
      {[0, 1, 2, 3].map((i) => {
        const x = 420 + i * 190, y = 1320 + (i % 2) * 30;
        return (
          <g key={i}>
            <line x1={x - 40} y1={y - 60} x2={x - 360} y2={y - 560} stroke="#4a3a2a" strokeWidth={12} strokeLinecap="round" />
            <path d={`M ${x - 360} ${y - 560} l -30 -40 l 46 18 Z`} fill={STEEL} stroke={C.ink} strokeWidth={4} />
            <Person x={x} y={y} s={0.78} o="soldado" v={i} face={chill > 0.3 ? 'shock' : 'neutral'} look={-1} pose={{ la: [-40, -80], ra: [-20, -60] }} />
          </g>
        );
      })}
      <rect width={1080} height={1920} fill="#7fb8ff" opacity={0.18 * chill} />
    </Stage>
  );
};

/* l09 Galvarino volvía a la primera línea, con dos cuchillas amarradas a sus antebrazos. */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), b = usePop(wt(p, 8) - 0.1, 9);
  const s = tw(t, 0, 3.6, 0.95, 1.55);
  const shine = Math.max(0, 1 - Math.abs(t - wt(p, 8) - 0.1) * 4);
  return (
    <Stage bg="#2a3040" push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={260} max={120} k={a} rot={-2}>PRIMERA LÍNEA</Title>
        <Title y={390} max={100} k={b} fill={GOLD} rot={2}>CUCHILLAS EN SUS BRAZOS</Title>
      </g>
    }>
      <Land sky={['#2a3040', '#9a8a8a']} t={t} volcano={false} ground="#2a2f24" />
      {[160, 330, 760, 930].map((x, i) => (
        <g key={i} transform={`translate(${x} 1180) scale(0.55)`}>
          <line x1={90} y1={-40} x2={160} y2={-640} stroke="#3a2a1a" strokeWidth={16} />
          <Person x={0} y={0} v={i} face="angry" pose={{ la: [-14, -6], ra: [40, 150] }} />
        </g>
      ))}
      <Mist t={t} y={1180} op={0.45} />
      <Person x={540} y={1240 + (s - 1) * 260} s={s} hands="blade" face="angry" shine={shine}
        pose={{ la: [-120, -165], ra: [120, 165], ll: [-10 + Math.sin(t * 10) * 8, 0], rl: [10 - Math.sin(t * 10) * 8, 0] }} />
    </Stage>
  );
};

/* l10 Y peleó con una fiereza que nadie olvidó. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 8);
  const hit = wt(p, 1) + 0.1;
  const k = tw(t, hit - 0.25, hit, 0, 1);
  const sh = shakeAt(t, hit, 16);
  const back = tw(t, hit, hit + 0.4, 0, 1);
  return (
    <Stage bg="#3a2622" push={0.06} origin={[540, 1000]} text={<Title y={290} max={160} k={a} fill={BLOOD} rot={-3}>FIEREZA</Title>}>
      <g transform={`translate(${sh} 0)`}>
        <Land sky={['#3a2622', '#a0603a']} t={t} volcano={false} ground="#2f2a1e" trees={false} />
        {/* líneas de velocidad */}
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={700 + i * 50} x2={300 + rnd(i) * 400} y2={700 + i * 50} stroke="#fff" strokeWidth={6} opacity={0.15 * k} />)}
        <Person x={830 + back * 60} y={1300} s={0.95} o="soldado" v={1} face="shock" look={-1} rot={back * 8} flip pose={{ la: [-100, -140], ra: [20, 10] }}
          front={<g transform={`rotate(${back * 50} -200 -240)`}><path d="M -200 -240 L -250 -480" stroke={C.ink} strokeWidth={22} strokeLinecap="round" /><path d="M -200 -240 L -250 -480" stroke="#e6ebf0" strokeWidth={12} strokeLinecap="round" /><path d="M -225 -250 L -175 -230" stroke={C.ink} strokeWidth={12} strokeLinecap="round" /></g>} />
        <Person x={360 + k * 150} y={1300} s={1.05} hands="blade" face="angry" rot={k * 6} pose={{ la: [-60, -40], ra: [80 + k * 30, 100 + k * 20], ll: [-30, 10], rl: [30, -10] }} />
        {t > hit && t < hit + 0.5 && Array.from({ length: 10 }).map((_, i) => {
          const ang = (i / 10) * Math.PI * 2, r = (t - hit) * 900;
          return <line key={i} x1={720 + Math.cos(ang) * r * 0.4} y1={900 + Math.sin(ang) * r * 0.4} x2={720 + Math.cos(ang) * r} y2={900 + Math.sin(ang) * r} stroke={GOLD} strokeWidth={8} strokeLinecap="round" opacity={1 - (t - hit) * 2} />;
        })}
      </g>
      <Flash t={t} at={hit} d={0.2} />
    </Stage>
  );
};

/* l11 Fue capturado otra vez y ejecutado. */
const S11: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 5) - 0.05, 9);
  const fade = tw(t, wt(p, 5) + 0.3, wt(p, 5) + 1.3, 0, 0.75);
  return (
    <Stage bg="#2a0d0d" push={0.05} origin={[540, 1000]} text={
      <g>
        <Title y={280} max={120} k={a} rot={-2}>CAPTURADO</Title>
        <Title y={410} max={110} k={b} fill={BLOOD} rot={2}>Y EJECUTADO</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a0d0d" />
      <circle cx={540} cy={1020} r={360} fill="#d9542e" opacity={0.8} />
      <rect y={1250} width={1080} height={670} fill="#0a0505" />
      <g filter="url(#silBlack)">
        {[110, 250, 830, 970].map((x, i) => (
          <g key={i}>
            <line x1={x + (i < 2 ? 50 : -50)} y1={1200} x2={x + (i < 2 ? 120 : -120)} y2={600} stroke="#000" strokeWidth={14} />
            <Person x={x} y={1260} s={0.75} o="soldado" v={i} flip={i >= 2} face="neutral" pose={{ la: [-14, -6], ra: [40, 30] }} />
          </g>
        ))}
      </g>
      <Person x={540} y={1260} s={1.25} hands="wrap" face="proud" pose={{ la: [-14, -6], ra: [14, 6] }} />
      <rect width={1080} height={1920} fill="#5a0c0c" opacity={0.25} />
      <defs>
        <filter id="silBlack"><feFlood floodColor="#0a0505" result="c" /><feComposite in="c" in2="SourceAlpha" operator="in" /></filter>
      </defs>
      <rect width={1080} height={1920} fill="#000" opacity={fade} />
    </Stage>
  );
};

/* l12 Pero el poeta Alonso de Ercilla lo inmortalizó en La Araucana. */
const S12: React.FC<SP> = (p) => {
  const { t } = useT();
  const open = tw(t, 0.1, 0.9, 0, 1);
  const nm = usePop(wt(p, 3) - 0.1, 9), ttl = usePop(wt(p, 9) - 0.1, 9);
  const draw = tw(t, wt(p, 6), wt(p, 9), 0, 1);
  const qx = 640 + Math.sin(t * 9) * 40, qy = 900 + Math.cos(t * 7) * 30 + draw * 120;
  return (
    <Stage bg="#2a2018" push={0.05} origin={[540, 950]} text={
      <g>
        <Pill x={540} y={300} k={nm} txt="ALONSO DE ERCILLA · POETA" fs={50} />
        <Title y={440} max={140} k={ttl} fill={GOLD} rot={-2}>LA ARAUCANA</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a2018" />
      <circle cx={540} cy={950} r={560} fill="#ffcf8a" opacity={0.12} />
      {/* libro */}
      <g transform="translate(540 1000)">
        <rect x={-470} y={-320} width={940} height={640} rx={20} fill="#5a2a1a" stroke={C.ink} strokeWidth={10} />
        <path d={`M 0 -300 L ${-440 * open - 10} -300 L ${-440 * open - 10} 300 L 0 300 Z`} fill="#f1e6cc" stroke={C.ink} strokeWidth={8} />
        <path d="M 0 -300 L 440 -300 L 440 300 L 0 300 Z" fill="#f1e6cc" stroke={C.ink} strokeWidth={8} />
        <line x1={0} y1={-300} x2={0} y2={300} stroke={C.ink} strokeWidth={8} />
        {open > 0.9 && (
          <g>
            <text x={-220} y={-230} textAnchor="middle" fontFamily="Georgia, serif" fontSize={40} fill="#3a2a1a" fontStyle="italic">La Araucana</text>
            <text x={-220} y={-180} textAnchor="middle" fontFamily="Georgia, serif" fontSize={26} fill="#6a5a4a">Canto XXVI</text>
            {[-120, -80, -40, 0, 40, 80, 120, 160, 200].map((y, i) => <line key={y} x1={-400} x2={-60 - (i % 3) * 40} y1={y} y2={y} stroke="#9a8a70" strokeWidth={7} strokeLinecap="round" />)}
            {/* grabado de Galvarino en la página derecha */}
            <g opacity={draw} transform="translate(220 180) scale(0.55)">
              <g filter="url(#ink)"><Person x={0} y={0} hands="blade" face="angry" pose={{ la: [-120, -165], ra: [120, 165] }} /></g>
            </g>
            <defs><filter id="ink"><feColorMatrix type="matrix" values="0.3 0.3 0.3 0 0.15  0.25 0.25 0.25 0 0.1  0.2 0.2 0.2 0 0.05  0 0 0 1 0" /></filter></defs>
          </g>
        )}
      </g>
      {/* pluma */}
      <g transform={`translate(${qx} ${qy}) rotate(-30)`}>
        <path d="M 0 0 Q 30 -200 120 -360 Q 60 -180 20 -10 Z" fill="#f3f0e6" stroke={C.ink} strokeWidth={6} />
        <line x1={0} y1={0} x2={80} y2={-260} stroke={C.ink} strokeWidth={5} />
      </g>
    </Stage>
  );
};

/* l13 Y hasta hoy, Galvarino es símbolo de la resistencia del pueblo mapuche. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9), b = usePop(wt(p, 10) - 0.1, 9);
  const sun = tw(t, 0, 3, 0, 1);
  return (
    <Stage bg="#1a1530" push={0.06} origin={[540, 1000]} text={
      <g>
        <Title y={260} max={120} k={a} fill={GOLD} rot={-2}>SÍMBOLO DE</Title>
        <Title y={390} max={120} k={a} rot={2}>RESISTENCIA</Title>
        <Title y={510} max={70} k={b} fill="#f3ead6" rot={0}>DEL PUEBLO MAPUCHE</Title>
      </g>
    }>
      <Land sky={['#1a1530', '#e0874a']} t={t} volcano={false} trees={false} horizon={1300} ground="#14110d" />
      <g transform={`translate(540 ${1180 - sun * 60})`}>
        {Array.from({ length: 14 }).map((_, i) => {
          const ang = (i / 14) * Math.PI * 2 + t * 0.15;
          return <path key={i} d={`M 0 0 L ${Math.cos(ang - 0.07) * 1200} ${Math.sin(ang - 0.07) * 1200} L ${Math.cos(ang + 0.07) * 1200} ${Math.sin(ang + 0.07) * 1200} Z`} fill="#ffd9a0" opacity={0.08 + 0.06 * sun} />;
        })}
        <circle r={190} fill="#ffcf7a" opacity={0.9} />
      </g>
      {/* loma con Galvarino en silueta */}
      <path d="M 0 1360 Q 540 1150 1080 1360 V 1920 H 0 Z" fill="#0d0a08" stroke={C.ink} strokeWidth={8} />
      <g filter="url(#silBlack2)">
        <Person x={540} y={1240} s={1.05} hands="blade" face="proud" pose={{ la: [-130, -170], ra: [130, 170] }} />
      </g>
      <defs><filter id="silBlack2"><feFlood floodColor="#0d0a08" result="c" /><feComposite in="c" in2="SourceAlpha" operator="in" /></filter></defs>
      <Embers t={t} n={24} col="#ffe0a0" y0={1600} />
    </Stage>
  );
};

/* l14 CTA */
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.1, 9);
  const cm = p.L.words.length - 1;
  const bub = usePop(wt(p, cm) - 0.05, 9);
  const tEnd = p.L.end - p.s0;
  const tag = usePop(tEnd + 0.45, 12);
  return (
    <Stage bg="#2a1a2e" push={0.03} origin={[540, 1000]} text={
      <g>
        <Title y={260} max={96} k={a} rot={0}>¿QUÉ OTRA HISTORIA</Title>
        <Title y={385} max={110} k={a} fill={GOLD}>DE CHILE QUIERES VER?</Title>
        {tag > 0 && (
          <g transform={`translate(540 1700) scale(${tag})`}>
            <rect x={-360} y={-66} width={720} height={132} rx={66} fill="#f3ead6" stroke={C.ink} strokeWidth={10} />
            <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={C.ink} style={{ dominantBaseline: 'middle' }}>HISTORIAS DE CHILE</text>
          </g>
        )}
      </g>
    }>
      <Land sky={['#2a1a2e', '#c2603a']} t={t} />
      <Fire x={300} y={1330} s={0.55} t={t} />
      <Person x={620} y={1300} s={0.95} hands="blade" face="proud" look={-1} pose={{ la: [-30, -20], ra: [130, 165] }} />
      <Embers t={t} n={20} />
      <Bubble x={830} y={640} k={t > wt(p, cm) - 0.05 ? bub : 0} txt="¡COMENTA!" w={170} />
    </Stage>
  );
};

export const HC01: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14]} duration={HC01_DURATION} />;

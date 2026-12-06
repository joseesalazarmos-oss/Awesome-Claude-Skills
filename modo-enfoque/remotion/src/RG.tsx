import React from 'react';
import MAP from './chile_map.json';
import { C, FONT, tw } from './lib';
import { rnd } from './HC01';

/* Piezas comunes de «Chile Contado · Las regiones de Chile» (hc10 / hc11) */

export const PAPER = '#efe3c8';
export const SEA = '#2f6f94';
export const SEA2 = '#245a7a';
export const GOLD = '#e0b84a';
export const RED = '#c0392b';
export const BLUE = '#1f3a8a';
export const INK = C.ink;

type Reg = { code: number; name: string; d: string; c: [number, number]; b: [number, number, number, number] };
export const REGS = (MAP as any).regions as Reg[];
export const ISL = (MAP as any).islands as Record<string, { d: string }>;
const K = 100, CX = Math.cos((38 * Math.PI) / 180);
export const proj = (lon: number, lat: number): [number, number] => [(lon + 76) * K * CX, (-17.4 - lat) * K];

/** orden actual, de norte a sur */
export const ORDER = [15, 1, 2, 3, 4, 5, 13, 6, 7, 16, 8, 9, 14, 10, 11, 12];
export const NAME: Record<number, string> = {
  15: 'ARICA Y PARINACOTA', 1: 'TARAPACÁ', 2: 'ANTOFAGASTA', 3: 'ATACAMA', 4: 'COQUIMBO', 5: 'VALPARAÍSO', 13: 'METROPOLITANA',
  6: "O'HIGGINS", 7: 'MAULE', 16: 'ÑUBLE', 8: 'BIOBÍO', 9: 'LA ARAUCANÍA', 14: 'LOS RÍOS', 10: 'LOS LAGOS', 11: 'AYSÉN', 12: 'MAGALLANES',
};
export const ROMAN: Record<number, string> = {
  1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X', 11: 'XI', 12: 'XII', 13: 'RM', 14: 'XIV', 15: 'XV', 16: 'XVI',
};
/** en 1974, estas zonas eran parte de otra región */
export const PARENT74: Record<number, number> = { 15: 1, 16: 8, 14: 10 };
export const COL: Record<number, string> = {
  15: '#e8a84c', 1: '#d98b4a', 2: '#c9744a', 3: '#d9a05a', 4: '#b9b062', 5: '#8fb46a', 13: '#e2c35a', 6: '#6fae7a',
  7: '#5aa38a', 16: '#7bbf9a', 8: '#4f9a9e', 9: '#5b8fb8', 14: '#7ea6d1', 10: '#6b7fc4', 11: '#8a78bf', 12: '#a77bb5',
};
export const CAP: Record<number, [string, number, number]> = {
  15: ['Arica', -70.31, -18.48], 1: ['Iquique', -70.15, -20.21], 2: ['Antofagasta', -70.4, -23.65], 3: ['Copiapó', -70.33, -27.37],
  4: ['La Serena', -71.25, -29.9], 5: ['Valparaíso', -71.62, -33.05], 13: ['Santiago', -70.67, -33.45], 6: ['Rancagua', -70.74, -34.17],
  7: ['Talca', -71.66, -35.43], 16: ['Chillán', -72.1, -36.61], 8: ['Concepción', -73.05, -36.83], 9: ['Temuco', -72.6, -38.74],
  14: ['Valdivia', -73.25, -39.81], 10: ['Puerto Montt', -72.94, -41.47], 11: ['Coyhaique', -72.07, -45.57], 12: ['Punta Arenas', -70.92, -53.16],
};
export const reg = (c: number) => REGS.find((r) => r.code === c)!;

export type Cam = { x: number; y: number; z: number };
/** cámara que encuadra unas regiones dentro de un rectángulo de pantalla (w × h, centrado en sx, sy) */
export const camFor = (codes: number[], w = 640, h = 820, sx = 540, sy = 930): Cam & { sx: number; sy: number } => {
  const bs = codes.map((c) => reg(c).b);
  const x0 = Math.min(...bs.map((b) => b[0])), y0 = Math.min(...bs.map((b) => b[1]));
  const x1 = Math.max(...bs.map((b) => b[2])), y1 = Math.max(...bs.map((b) => b[3]));
  const z = Math.min(4, w / (x1 - x0 + 40), h / (y1 - y0 + 40));
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, sx, sy };
};
export const FULL: Cam & { sx: number; sy: number } = { x: 390, y: 1930, z: 0.235, sx: 540, sy: 930 };
export const lerpCam = (a: Cam & { sx: number; sy: number }, b: Cam & { sx: number; sy: number }, k: number) => {
  const e = Math.min(1, Math.max(0, k));
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * e);
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z, sx: a.sx + (b.sx - a.sx) * e, sy: a.sy + (b.sy - a.sy) * e };
};

/** mar de fondo con olas suaves */
export const Ocean: React.FC<{ t: number; col?: string }> = ({ t, col = SEA }) => (
  <g>
    <rect width={1080} height={1920} fill={col} />
    {Array.from({ length: 26 }).map((_, i) => (
      <path key={i} d={`M ${(rnd(i) * 1300 - 100 + t * 8) % 1200 - 60} ${80 + i * 72} q 20 -10 40 0 q 20 10 40 0`} stroke="#ffffff" strokeOpacity={0.14} strokeWidth={4} fill="none" />
    ))}
  </g>
);

/** mapa de Chile continental con cámara */
export const ChileMap: React.FC<{
  cam: Cam & { sx: number; sy: number }; mode?: '1974' | '2007' | 'hoy' | 'blank'; upto?: number; hi?: number[]; dim?: number; labels?: 'roman' | 'name' | 'none';
  caps?: number[]; t: number; fade?: Record<number, number>; extra?: React.ReactNode; labelK?: number;
}> = ({ cam, mode = 'hoy', hi, dim = 0.35, labels = 'none', caps = [], t, fade = {}, extra, labelK = 1, upto = 99 }) => {
  const PAR: Record<number, number> = mode === '1974' ? PARENT74 : mode === '2007' ? { 16: 8 } : {};
  const { x, y, z, sx, sy } = cam;
  const col = (c: number) => (mode === 'blank' ? '#d8c9a0' : PAR[c] ? COL[PAR[c]] : COL[c]);
  const sw = 2.2 / z;
  const codes74 = [1, 2, 3, 4, 5, 13, 6, 7, 8, 9, 10, 11, 12];
  return (
    <g>
      <g transform={`translate(${sx - x * z} ${sy - y * z}) scale(${z})`}>
        <path d={(MAP as any).outline} fill="#00000033" transform={`translate(${6 / z} ${8 / z})`} />
        {REGS.map((r) => {
          const on = !hi || hi.includes(r.code) || (PAR[r.code] && hi.includes(PAR[r.code]));
          const f = fade[r.code] ?? 1;
          return (
            <path key={r.code} d={r.d} fill={col(r.code)} opacity={(on ? 1 : dim) * f} stroke={mode === 'blank' ? '#b9a77a' : '#fbf6ea'} strokeWidth={sw} strokeLinejoin="round" />
          );
        })}
        {/* en 1974 se borran los límites internos de las regiones fusionadas */}
        {Object.keys(PAR).map(Number).map((c) => {
          const on = !hi || hi.includes(PAR[c]);
          return <path key={c} d={reg(c).d} fill={COL[PAR[c]]} opacity={on ? 1 : dim} stroke={COL[PAR[c]]} strokeWidth={sw * 0.9} />;
        })}
        <path d={(MAP as any).outline} fill="none" stroke={INK} strokeWidth={sw * 1.6} strokeLinejoin="round" />
        {extra}
      </g>
      {caps.map((c) => {
        const [n, lo, la] = CAP[c];
        const [px, py] = proj(lo, la);
        const X = sx + (px - x) * z, Y = sy + (py - y) * z;
        return (
          <g key={c}>
            <circle cx={X} cy={Y} r={14 + Math.sin(t * 5) * 2} fill={RED} stroke="#fff" strokeWidth={5} />
            <circle cx={X} cy={Y} r={30 + ((t * 30) % 30)} fill="none" stroke={RED} strokeWidth={4} opacity={1 - ((t * 30) % 30) / 30} />
            <text x={X + 28} y={Y + 12} textAnchor="start" fontFamily={FONT} fontSize={42} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke">{n}</text>
          </g>
        );
      })}
      {labels !== 'none' && (mode === '1974' ? codes74 : ORDER.filter((c) => !PAR[c])).map((c, i) => {
        if (i >= upto) return null;
        const r = reg(c);
        const X = sx + (r.c[0] - x) * z, Y = sy + (r.c[1] - y) * z;
        const txt = labels === 'roman' ? ROMAN[c] : NAME[c];
        const side = i % 2 === 0 ? 1 : -1;
        const fs = labels === 'roman' ? 34 : 29;
        const w = txt.length * fs * 0.6 + 26;
        const lx = X + side * (70 + w / 2);
        const k = Math.min(1, Math.max(0, labelK * 1.6 - i * 0.04));
        return k <= 0 ? null : (
          <g key={c} opacity={k}>
            <path d={`M ${X} ${Y} L ${lx - side * w / 2} ${Y}`} stroke={INK} strokeWidth={3} />
            <circle cx={X} cy={Y} r={6} fill={INK} />
            <rect x={lx - w / 2} y={Y - fs * 0.75} width={w} height={fs * 1.5} rx={fs * 0.4} fill={PAPER} stroke={INK} strokeWidth={4} />
            <text x={lx} y={Y + fs * 0.36} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={INK}>{txt}</text>
          </g>
        );
      })}
    </g>
  );
};

/** insignia con número romano */
export const Badge: React.FC<{ x: number; y: number; k: number; txt: string; col?: string; s?: number; strike?: number }> = ({ x, y, k, txt, col = GOLD, s = 1, strike = 0 }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <circle r={86} fill={col} stroke={INK} strokeWidth={10} />
      <circle r={68} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={4} />
      <text y={txt.length > 3 ? 18 : 26} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={txt.length > 3 ? 54 : txt.length > 2 ? 64 : 76} fill={INK}>{txt}</text>
      {strike > 0 && <path d={`M -80 80 L ${-80 + 160 * Math.min(1, strike)} ${80 - 160 * Math.min(1, strike)}`} stroke={RED} strokeWidth={16} strokeLinecap="round" />}
    </g>
  );

/** tarjeta del dato curioso */
export const Card: React.FC<{ x: number; y: number; k: number; w?: number; h?: number; children?: React.ReactNode; label?: string }> = ({ x, y, k, w = 330, h = 360, children, label }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(2)`}>
      <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={26} fill="#00000040" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={PAPER} stroke={INK} strokeWidth={8} />
      {children}
      {label && <text y={h / 2 - 30} textAnchor="middle" fontFamily={FONT} fontSize={label.length > 14 ? 30 : 36} fill={INK}>{label}</text>}
    </g>
  );

/* ---------- íconos (dibujos simples, centrados en 0,0, ~240 px) ---------- */
export const ICopper: React.FC = () => (
  <g transform="translate(0 -30)">
    {[[-60, 30], [60, 30], [0, -30]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <path d="M -70 30 L -50 -30 L 50 -30 L 70 30 Z" fill="#d98b4a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -50 -30 L 50 -30 L 40 -14 L -40 -14 Z" fill="#f0ac6a" />
      </g>
    ))}
    <text y={-80} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#a0522d">Cu</text>
  </g>
);
export const IFlower: React.FC<{ t: number }> = ({ t }) => (
  <g transform="translate(0 -20)">
    <path d="M -140 90 Q 0 60 140 90 L 140 110 L -140 110 Z" fill="#d9b77e" />
    {[[-70, 70, 0.8], [0, 40, 1.1], [75, 65, 0.9]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s * (0.9 + 0.1 * Math.sin(t * 3 + i))})`}>
        <path d="M 0 40 L 0 0" stroke="#3f7a3a" strokeWidth={7} />
        {Array.from({ length: 6 }).map((_, k) => <ellipse key={k} cx={Math.cos(k * 1.05) * 22} cy={-20 + Math.sin(k * 1.05) * 22} rx={16} ry={11} transform={`rotate(${k * 60} ${Math.cos(k * 1.05) * 22} ${-20 + Math.sin(k * 1.05) * 22})`} fill="#e86aa8" stroke={INK} strokeWidth={4} />)}
        <circle cy={-20} r={12} fill={GOLD} stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </g>
);
export const IObs: React.FC<{ t: number }> = ({ t }) => (
  <g transform="translate(0 0)">
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={-130 + rnd(i) * 260} cy={-120 + rnd(i + 4) * 80} r={3 + (i % 3)} fill={GOLD} opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />)}
    <rect x={-150} y={-150} width={300} height={160} rx={20} fill="#1c2340" opacity={0.0} />
    <path d="M -90 60 L -90 0 A 90 90 0 0 1 90 0 L 90 60 Z" fill="#e9eef2" stroke={INK} strokeWidth={7} />
    <path d="M -14 -88 L 14 -88 L 14 0 L -14 0 Z" fill="#3a4a6a" stroke={INK} strokeWidth={5} />
    <rect x={-120} y={60} width={240} height={40} rx={6} fill="#b9b7ae" stroke={INK} strokeWidth={6} />
  </g>
);
export const ICongress: React.FC = () => (
  <g transform="translate(0 10)">
    <path d="M -140 -40 L 0 -110 L 140 -40 Z" fill="#e9e1cc" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-140} y={-40} width={280} height={20} fill="#d8cfb6" stroke={INK} strokeWidth={6} />
    {[-110, -55, 0, 55, 110].map((x) => <rect key={x} x={x - 12} y={-20} width={24} height={100} fill="#f3eddc" stroke={INK} strokeWidth={5} />)}
    <rect x={-150} y={80} width={300} height={24} fill="#cfc4a6" stroke={INK} strokeWidth={6} />
  </g>
);
export const IPeople: React.FC<{ n?: number; on?: number; k?: number }> = ({ n = 10, on = 4, k = 1 }) => (
  <g transform="translate(0 -10)">
    {Array.from({ length: n }).map((_, i) => {
      const x = -120 + (i % 5) * 60, y = -50 + Math.floor(i / 5) * 110;
      const lit = i < on * Math.min(1, k * 1.2);
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle cy={-22} r={16} fill={lit ? RED : '#bdb3a0'} stroke={INK} strokeWidth={4} />
          <path d="M -22 40 Q -22 0 0 0 Q 22 0 22 40 Z" fill={lit ? RED : '#bdb3a0'} stroke={INK} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);
export const IMine: React.FC = () => (
  <g transform="translate(0 10)">
    <path d="M -150 90 L -150 -30 Q -150 -120 0 -120 Q 150 -120 150 -30 L 150 90 Z" fill="#8a6a48" stroke={INK} strokeWidth={7} />
    <path d="M -80 90 L -80 0 Q -80 -60 0 -60 Q 80 -60 80 0 L 80 90 Z" fill="#2a2018" stroke={INK} strokeWidth={7} />
    <path d="M -80 0 L -80 90 M 80 0 L 80 90 M -90 -10 L 90 -10" stroke="#6b4a2a" strokeWidth={14} />
    <path d="M -60 90 L -30 40 L 30 40 L 60 90" stroke="#bfa060" strokeWidth={6} fill="none" />
    <circle cx={0} cy={20} r={10} fill="#ffd86b" />
  </g>
);
export const IGrapes: React.FC = () => (
  <g transform="translate(0 -10)">
    <path d="M 0 -100 Q 10 -130 40 -140" stroke="#5a4030" strokeWidth={8} fill="none" />
    <path d="M 10 -110 Q 70 -150 100 -100 Q 60 -90 10 -110 Z" fill="#5a9a4a" stroke={INK} strokeWidth={5} />
    {[[0, -80], [-32, -60], [32, -60], [-48, -26], [0, -30], [48, -26], [-30, 8], [30, 8], [0, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26} fill="#7a3a7a" stroke={INK} strokeWidth={5} />)}
    {[[-8, -88], [-40, -68], [24, -68]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#fff" opacity={0.5} />)}
  </g>
);
export const IRiver: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path d="M -150 -60 Q -40 -20 0 0 Q 60 30 150 30 L 150 100 Q 60 100 0 70 Q -60 40 -150 20 Z" fill="#4f8fc0" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-100 + i * 80 + (t * 20) % 40} ${-10 + i * 30} q 15 -8 30 0`} stroke="#fff" strokeOpacity={0.6} strokeWidth={4} fill="none" />)}
    <path d="M -150 -20 L 150 -20" stroke={INK} strokeWidth={8} />
    {[-120, -60, 0, 60, 120].map((x) => <path key={x} d={`M ${x} -20 L ${x} 60`} stroke={INK} strokeWidth={8} />)}
    <path d="M -150 -40 L 150 -40" stroke="#c0392b" strokeWidth={10} />
  </g>
);
export const IAraucaria: React.FC = () => (
  <g transform="translate(0 20)">
    <rect x={-10} y={-120} width={20} height={200} fill="#6b4a2a" stroke={INK} strokeWidth={5} />
    {[[-150, 0.9], [-110, 1], [-70, 1.1], [-30, 1.05]].map(([y, s], i) => (
      <path key={i} d={`M 0 ${y} Q ${-70 * s} ${y - 30} ${-110 * s} ${y + 10} M 0 ${y} Q ${70 * s} ${y - 30} ${110 * s} ${y + 10}`} stroke="#2f6a3a" strokeWidth={16} fill="none" strokeLinecap="round" />
    ))}
    <path d="M -110 -150 Q 0 -230 110 -150" stroke="#2f6a3a" strokeWidth={18} fill="none" strokeLinecap="round" />
  </g>
);
export const IVolcano: React.FC<{ t: number }> = ({ t }) => (
  <g transform="translate(0 10)">
    <path d="M -150 60 L -40 -100 L 40 -100 L 150 60 Z" fill="#6a6a78" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -40 -100 L 40 -100 L 62 -68 Q 30 -50 0 -70 Q -30 -50 -62 -68 Z" fill="#f4f6f8" />
    <ellipse cx={0} cy={86} rx={150} ry={26} fill="#4f8fc0" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <circle key={i} cx={(i - 1) * 16 + Math.sin(t + i) * 6} cy={-120 - i * 26 - ((t * 10) % 20)} r={14 + i * 6} fill="#d8d8d8" opacity={0.6} />)}
  </g>
);
export const IGlacier: React.FC = () => (
  <g transform="translate(0 10)">
    <path d="M -150 70 L -110 -60 L -60 -20 L -10 -110 L 50 -30 L 100 -80 L 150 70 Z" fill="#dff1fb" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -10 -110 L 0 70 M 50 -30 L 40 70 M -60 -20 L -70 70" stroke="#9cc8e2" strokeWidth={6} />
    <rect x={-150} y={70} width={300} height={30} fill="#4f8fc0" stroke={INK} strokeWidth={6} />
  </g>
);
export const IPenguin: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(0 10) rotate(${Math.sin(t * 3) * 4})`}>
    <ellipse cx={0} cy={0} rx={70} ry={100} fill="#1d1f26" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={20} rx={48} ry={74} fill="#f4f1e8" />
    <circle cx={-18} cy={-50} r={8} fill="#fff" /><circle cx={18} cy={-50} r={8} fill="#fff" />
    <circle cx={-16} cy={-50} r={4} fill={INK} /><circle cx={20} cy={-50} r={4} fill={INK} />
    <path d="M -14 -32 L 14 -32 L 0 -14 Z" fill="#f2a33a" stroke={INK} strokeWidth={4} />
    <path d="M -30 100 l -20 12 l 30 0 Z M 30 100 l 20 12 l -30 0 Z" fill="#f2a33a" stroke={INK} strokeWidth={4} />
  </g>
);
export const IDesert: React.FC = () => (
  <g transform="translate(0 0)">
    <circle cx={70} cy={-70} r={40} fill={GOLD} stroke={INK} strokeWidth={6} />
    <path d="M -150 70 Q -60 -10 20 50 Q 90 0 150 50 L 150 100 L -150 100 Z" fill="#d9a05a" stroke={INK} strokeWidth={6} />
    <path d="M -80 60 L -80 -10 M -80 20 Q -100 20 -100 0 M -80 30 Q -60 30 -60 10" stroke="#3f7a3a" strokeWidth={12} fill="none" strokeLinecap="round" />
  </g>
);
export const IIsland: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <ellipse cx={0} cy={60} rx={150} ry={40} fill="#4f8fc0" />
    <path d="M -100 60 Q -60 0 0 10 Q 70 -10 110 60 Z" fill="#7aa85a" stroke={INK} strokeWidth={6} />
    <path d="M 10 10 Q 20 -60 40 -100" stroke="#6b4a2a" strokeWidth={10} fill="none" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M 40 -100 q ${Math.cos(i * 1.6 + Math.sin(t)) * 60} ${-20 + i * 14} ${Math.cos(i * 1.6) * 90} ${20 + i * 10}`} stroke="#3f7a3a" strokeWidth={12} fill="none" strokeLinecap="round" />)}
  </g>
);

/** moái estilizado (silueta genérica) */
export const Moai: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 0 L -70 -220 Q -70 -300 0 -310 Q 70 -300 70 -220 L 60 0 Z" fill="#6b625a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -50 -230 L 50 -230" stroke={INK} strokeWidth={10} />
    <path d="M 0 -225 L 18 -150 L -6 -146" stroke={INK} strokeWidth={7} fill="none" />
    <path d="M -30 -110 L 30 -110" stroke={INK} strokeWidth={7} />
    <rect x={-80} y={0} width={160} height={30} rx={6} fill="#8a7a62" stroke={INK} strokeWidth={6} />
  </g>
);

/** contorno de una isla (de los datos) centrado en x, y */
export const IslandShape: React.FC<{ name: string; x: number; y: number; s?: number; fill?: string }> = ({ name, x, y, s = 1, fill = '#8fb46a' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={ISL[name].d} fill={fill} stroke={INK} strokeWidth={4 / s} strokeLinejoin="round" />
  </g>
);

/** etiqueta de texto simple con borde */
export const Lbl: React.FC<{ x: number; y: number; fs?: number; fill?: string; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; op?: number }> = ({ x, y, fs = 40, fill = '#fff', children, anchor = 'middle', op = 1 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontSize={fs} fill={fill} stroke={INK} strokeWidth={fs * 0.22} paintOrder="stroke" opacity={op}>{children}</text>
);

export const fadeIn = (t: number, a: number, d = 0.35) => tw(t, a, a + d, 0, 1);

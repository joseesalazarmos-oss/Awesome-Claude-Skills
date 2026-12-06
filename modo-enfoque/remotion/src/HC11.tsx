import React from 'react';
import timeline from './hc11_timeline.json';
import { tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Pill, rnd } from './HC01';
import { Tag } from './AR';
import {
  PAPER, GOLD, RED, BLUE, INK, ChileMap, Ocean, Badge, Card, Lbl, camFor, lerpCam, FULL, proj, CAP,
  ICongress, IPenguin, IIsland, Moai, IslandShape, fadeIn,
} from './RG';

/* Chile Contado · Las regiones de Chile · Parte 2: «Las regiones nuevas y el Chile lejos del continente» */
const LINES = timeline.lines as Line[];
export const HC11_DURATION = shortDuration(timeline);

/* ---------- vista del Pacífico (misma proyección que el mapa) ---------- */
const PAC = { x: 473, y: 1260, z: 0.28, sx: 1010, sy: 930 };
const pac = (lon: number, lat: number): [number, number] => { const [x, y] = proj(lon, lat); return [PAC.sx + (x - PAC.x) * PAC.z, PAC.sy + (y - PAC.y) * PAC.z]; };
const PLACES: Record<string, [string, number, number]> = {
  jf: ['JUAN FERNÁNDEZ', -78.85, -33.62], dv: ['DESVENTURADAS', -80.1, -26.3], rn: ['RAPA NUI', -109.35, -27.12], sg: ['SALAS Y GÓMEZ', -105.36, -26.47],
  vp: ['VALPARAÍSO', -71.62, -33.05], cl: ['CALDERA', -70.82, -27.07],
};
const Pin: React.FC<{ id: string; k: number; dy?: number; anchor?: 'start' | 'end' | 'middle'; dx?: number; fs?: number }> = ({ id, k, dy = -34, anchor = 'middle', dx = 0, fs = 38 }) => {
  if (k <= 0) return null;
  const [x, y] = pac(PLACES[id][1], PLACES[id][2]);
  return (
    <g opacity={Math.min(1, k)}>
      <circle cx={x} cy={y} r={14 * Math.min(1, k)} fill={RED} stroke="#fff" strokeWidth={5} />
      <Lbl x={x + dx} y={y + dy} fs={fs} anchor={anchor}>{PLACES[id][0]}</Lbl>
    </g>
  );
};
const Route: React.FC<{ a: string; b: string; k: number; label?: string; ly?: number; t: number }> = ({ a, b, k, label, ly = -26, t }) => {
  if (k <= 0) return null;
  const [x0, y0] = pac(PLACES[a][1], PLACES[a][2]), [x1, y1] = pac(PLACES[b][1], PLACES[b][2]);
  const xm = x0 + (x1 - x0) * Math.min(1, k), ym = y0 + (y1 - y0) * Math.min(1, k);
  return (
    <g>
      <path d={`M ${x0} ${y0} L ${xm} ${ym}`} stroke={GOLD} strokeWidth={7} strokeDasharray="18 12" strokeDashoffset={-t * 40} />
      {label && k >= 1 && <Lbl x={(x0 + x1) / 2} y={(y0 + y1) / 2 + ly} fs={46} fill={GOLD}>{label}</Lbl>}
    </g>
  );
};
const Pacific: React.FC<{ t: number; children?: React.ReactNode; hi?: number[] }> = ({ t, children, hi }) => (
  <g>
    <Ocean t={t} />
    <ChileMap cam={PAC} mode="hoy" t={t} hi={hi} dim={0.6} />
    {children}
  </g>
);

/* ---------- vista polar de la Antártica (Sudamérica arriba) ---------- */
const PC = [540, 1010] as const, PR = 330;
const pol = (lon: number, r: number): [number, number] => { const a = ((lon + 70) * Math.PI) / 180; return [PC[0] + Math.sin(a) * r, PC[1] - Math.cos(a) * r]; };
const Sector: React.FC<{ w: number; e: number; r?: number; fill: string; op?: number; k?: number; stroke?: string; dash?: boolean }> = ({ w, e, r = 420, fill, op = 0.5, k = 1, stroke = INK, dash }) => {
  if (k <= 0) return null;
  const rr = r * Math.min(1, k);
  const [x0, y0] = pol(w, rr), [x1, y1] = pol(e, rr);
  return <path d={`M ${PC[0]} ${PC[1]} L ${x0} ${y0} A ${rr} ${rr} 0 0 1 ${x1} ${y1} Z`} fill={fill} fillOpacity={op} stroke={stroke} strokeWidth={5} strokeDasharray={dash ? '16 10' : undefined} />;
};
const Polar: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => {
  const blob = Array.from({ length: 48 }).map((_, i) => {
    const lon = -180 + i * 7.5;
    const r = PR * (0.86 + 0.07 * Math.sin(i * 0.52 + 1) + 0.05 * Math.sin(i * 1.31));
    return pol(lon, r);
  });
  const [px0, py0] = pol(-66, PR * 0.7), [px1, py1] = pol(-60, PR * 1.1), [px2, py2] = pol(-57, PR * 0.75);
  return (
    <g>
      <rect width={1080} height={1920} fill="#1d4a68" />
      {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M ${(rnd(i) * 1200 + t * 6) % 1150 - 40} ${470 + rnd(i + 3) * 900} q 20 -10 40 0 q 20 10 40 0`} stroke="#fff" strokeOpacity={0.12} strokeWidth={4} fill="none" />)}
      <circle cx={PC[0]} cy={PC[1]} r={460} fill="none" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={3} strokeDasharray="10 10" />
      <path d={(() => { const m = blob.map((q, i) => { const n = blob[(i + 1) % blob.length]; return [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]; }); return `M ${m[m.length - 1][0]} ${m[m.length - 1][1]} ` + blob.map((q, i) => `Q ${q[0]} ${q[1]} ${m[i][0]} ${m[i][1]}`).join(' ') + ' Z'; })()} fill="#eef6fb" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${px0} ${py0} Q ${px1 - 30} ${py1 + 40} ${px1} ${py1} Q ${px1 + 30} ${py1 + 30} ${px2} ${py2} Z`} fill="#eef6fb" stroke={INK} strokeWidth={6} />
      {children}
      <circle cx={PC[0]} cy={PC[1]} r={10} fill={INK} />
      <Lbl x={PC[0]} y={PC[1] + 52} fs={34}>POLO SUR</Lbl>
    </g>
  );
};

/* l01 Chile está en tres continentes. Y tiene una isla a más de 3.500 km de su costa. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.15, 10), b = usePop(wt(p, 12) - 0.1, 10);
  const ks = [0, 1, 2].map((i) => popLite(t, 0.05 + i * 0.35));
  const ph2 = t > wt(p, 5) - 0.1;
  const r = tw(t, wt(p, 6), wt(p, 15), 0, 1);
  return (
    <Stage bg="#2f6f94" push={0.04} origin={[540, 930]} text={
      <g>
        {!ph2 && <Title y={300} max={140} k={a} fill={PAPER} rot={-2}>3 CONTINENTES</Title>}
        {ph2 && <Title y={300} max={140} k={b > 0 ? b : 1} fill={GOLD} rot={-2}>+3.500 KM</Title>}
        {!ph2 && ['AMÉRICA', 'OCEANÍA', 'ANTÁRTICA'].map((s, i) => (
          <Card key={i} x={200 + i * 340} y={900} k={Math.min(1, ks[i])} w={300} h={380} label={s}>
            {i === 0 && <g transform="scale(0.9) translate(0 -20)"><path d="M -40 -150 Q -10 -60 -30 40 Q -20 100 10 150 L 30 140 Q 10 60 20 -40 Q 30 -120 0 -150 Z" fill="#d98b4a" stroke={INK} strokeWidth={6} /></g>}
            {i === 1 && <Moai x={0} y={90} s={0.55} />}
            {i === 2 && <g transform="scale(0.8)"><IPenguin t={t} /></g>}
          </Card>
        ))}
      </g>
    }>
      {ph2 ? (
        <Pacific t={t}>
          <Route a="cl" b="rn" k={r} t={t} />
          <Pin id="rn" k={popLite(t, wt(p, 8) - 0.1)} dy={60} />
          <g transform={`translate(${pac(-109.35, -27.12)[0] + 60} ${pac(-109.35, -27.12)[1] - 40})`}><Moai x={0} y={0} s={0.3 * Math.min(1, popLite(t, wt(p, 8) - 0.1))} /></g>
        </Pacific>
      ) : <Ocean t={t} />}
    </Stage>
  );
};

/* l02 Pero antes de llegar ahí, el mapa continental todavía tenía que cambiar. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  return (
    <Stage bg="#2f6f94" push={0.04} origin={[540, 930]} text={<Title y={300} max={120} k={a} fill={PAPER} rot={-2}>EL MAPA CAMBIA</Title>}>
      <Ocean t={t} />
      <g transform={`translate(${Math.sin(t * 30) * 4 * tw(t, wt(p, 10), wt(p, 11), 0, 1)} 0)`}><ChileMap cam={FULL} mode="1974" t={t} labels="roman" labelK={1} /></g>
    </Stage>
  );
};

/* l03 Esto es Chile Contado. Las regiones de Chile, segunda parte. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 4) - 0.1, 9), c = usePop(wt(p, 8) - 0.1, 10);
  return (
    <Stage bg="#1d3a52" push={0.04} origin={[540, 930]} text={
      <g>
        <Title y={330} max={130} k={a} fill={PAPER} rot={-2}>CHILE CONTADO</Title>
        <Title y={490} max={96} k={b} fill={GOLD} rot={1}>LAS REGIONES DE CHILE</Title>
        <Pill x={540} y={630} k={c} txt="PARTE 2" fs={64} fill={RED} col="#fff" />
      </g>
    }>
      <Ocean t={t} col="#1d3a52" />
      <g opacity={0.55}><ChileMap cam={{ x: 390, y: 1930, z: 0.36, sx: 540, sy: 1150 }} mode="hoy" t={t} /></g>
    </Stage>
  );
};

/* l04 Recapitulemos: desde 1974, 13 regiones. Doce numeradas de norte a sur, más la Metropolitana. */
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.1, 9), b = usePop(wt(p, 9) - 0.1, 9);
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={
      <g>
        <Title y={290} max={120} k={a} fill={PAPER} rot={-2}>RECAPITULEMOS</Title>
        <Pill x={540} y={420} k={b} txt="1974: 13 REGIONES" fs={54} fill={GOLD} />
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={FULL} mode="1974" t={t} labels="roman" labelK={tw(t, wt(p, 11), wt(p, 19), 0, 1)} />
    </Stage>
  );
};

/* l05 En 2007, el Congreso aprobó dos regiones nuevas. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 7) - 0.1, 9), c = usePop(wt(p, 4) - 0.1, 9);
  return (
    <Stage bg="#2a3157" push={0.04} origin={[540, 930]} text={
      <g>
        <Title y={300} max={150} k={a} fill={PAPER} rot={-2}>2007</Title>
        <Pill x={540} y={440} k={b} txt="2 REGIONES NUEVAS" fs={56} fill={GOLD} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a3157" />
      <Card x={540} y={930} k={c * 1.6} w={380} h={320} label="CONGRESO"><g transform="translate(0 -20)"><ICongress /></g></Card>
    </Stage>
  );
};

/* zoom a una región nueva */
const NewReg: React.FC<SP & { code: number; ctx: number[]; mode: '2007' | 'hoy'; title: string; tW: number; capW?: number; badge?: string; badgeW?: number; pill?: string; pillW?: number; parent?: number }> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, p.tW) - 0.1, 9), c = usePop(p.capW !== undefined ? wt(p, p.capW) - 0.1 : 999, 9);
  const bd = usePop(p.badgeW !== undefined ? wt(p, p.badgeW) - 0.1 : 999, 12), pl = usePop(p.pillW !== undefined ? wt(p, p.pillW) - 0.1 : 999, 9);
  const cam = camFor(p.ctx, 620, 820, 400, 930);
  const split = tw(t, wt(p, p.tW) - 0.2, wt(p, p.tW) + 0.6, 0, 1);
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={
      <g>
        <Title y={290} max={110} k={a} fill={PAPER} rot={-2}>{p.title}</Title>
        {p.capW !== undefined && <Pill x={540} y={420} k={c} txt={`CAPITAL: ${CAP[p.code][0].toUpperCase()}`} fs={50} fill={GOLD} />}
        {p.pill && <Pill x={540} y={420} k={pl} txt={p.pill} fs={46} fill={GOLD} />}
        {p.badge && <Badge x={870} y={720} k={bd} txt={p.badge} s={1.3} col={RED} />}
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={cam} mode={p.mode} hi={[p.code]} dim={0.5} t={t} caps={c > 0 ? [p.code] : []} />
      {p.parent !== undefined && <g opacity={1 - split}><ChileMap cam={cam} mode={p.mode === 'hoy' ? '2007' : '1974'} hi={[p.code]} dim={0.5} t={t} /></g>}
    </Stage>
  );
};
const S6: React.FC<SP> = (p) => <NewReg {...p} code={14} ctx={[14, 10]} mode="2007" title="LOS RÍOS" tW={8} capW={17} parent={10} />;
const S7: React.FC<SP> = (p) => <NewReg {...p} code={14} ctx={[14, 10]} mode="2007" title="LOS RÍOS" tW={0} badge="XIV" badgeW={4} pill="REGIÓN NÚMERO 14" pillW={3} />;
const S8: React.FC<SP> = (p) => <NewReg {...p} code={15} ctx={[15, 1]} mode="2007" title="ARICA Y PARINACOTA" tW={3} capW={12} parent={1} />;
const S9: React.FC<SP> = (p) => <NewReg {...p} code={15} ctx={[15, 1]} mode="2007" title="ARICA Y PARINACOTA" tW={0} badge="XV" badgeW={4} pill="¡EN EL EXTREMO NORTE!" pillW={9} />;

/* l10 Los números dejaron de tener sentido: la XV arriba de la I, y la XIV entre la IX y la X. */
const S10: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9);
  const cam = FULL;
  const B = (code: number, txt: string, w: number, side: number, col: string) => {
    const k = popLite(t, wt(p, w) - 0.1);
    const [x0, y0] = proj(CAP[code][1], CAP[code][2]);
    const X = cam.sx + (x0 - cam.x) * cam.z, Y = cam.sy + (y0 - cam.y) * cam.z;
    return k > 0 ? (
      <g key={txt}>
        <path d={`M ${X} ${Y} L ${X + side * 120} ${Y}`} stroke={INK} strokeWidth={4} />
        <Badge x={X + side * 190} y={Y} k={Math.min(1, k)} txt={txt} s={0.62} col={col} />
      </g>
    ) : null;
  };
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={<Title y={290} max={120} k={a} fill={GOLD} rot={-2}>¿Y EL ORDEN?</Title>}>
      <Ocean t={t} />
      <ChileMap cam={cam} mode="2007" t={t} />
      {B(15, 'XV', 9, 1, RED)}
      {B(1, 'I', 14, -1, GOLD)}
      {B(9, 'IX', 20, -1, GOLD)}
      {B(14, 'XIV', 17, 1, RED)}
      {B(10, 'X', 23, -1, GOLD)}
    </Stage>
  );
};

const S11: React.FC<SP> = (p) => <NewReg {...p} code={16} ctx={[16, 8, 7]} mode="hoy" title="ÑUBLE" tW={8} capW={15} parent={8} />;
/* l12 Comenzó a funcionar el 6 de septiembre de 2018. Hasta hoy, la última región creada. */
const S12: React.FC<SP> = (p) => <NewReg {...p} code={16} ctx={[16, 8, 7]} mode="hoy" title="6 DE SEPTIEMBRE DE 2018" tW={3} badge="XVI" badgeW={8} pill="LA ÚLTIMA REGIÓN CREADA" pillW={14} />;

/* l13 Ese mismo año, una ley dejó atrás los números romanos. Cada región se nombra solo por su nombre. */
const S13: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 9) - 0.1, 9), b = usePop(wt(p, 3) - 0.1, 9);
  const sw = wt(p, 12) - 0.1;
  const strike = tw(t, wt(p, 9), wt(p, 11) + 0.2, 0, 1);
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={
      <g>
        <Pill x={540} y={250} k={b} txt="2018 · LEY DE REGIONALIZACIÓN" fs={44} fill={GOLD} />
        <Title y={390} max={110} k={a} fill={PAPER} rot={-2}>ADIÓS, NÚMEROS</Title>
      </g>
    }>
      <Ocean t={t} />
      {t < sw ? <ChileMap cam={FULL} mode="hoy" t={t} labels="roman" labelK={1} /> : <ChileMap cam={FULL} mode="hoy" t={t} labels="name" labelK={tw(t, sw, sw + 1.2, 0, 1)} />}
      {t < sw && strike > 0 && <path d={`M 120 1350 L ${120 + 840 * strike} ${1350 - 830 * strike}`} stroke={RED} strokeWidth={22} strokeLinecap="round" opacity={0.85} />}
    </Stage>
  );
};

/* l14 / l15 Hoy son dieciséis. De norte a sur: ... */
const W14 = [7, 10, 11, 12, 13, 14, 15, 16];
const W15 = [0, 1, 2, 3, 5, 7, 9, 11];
const S14: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  const upto = W14.filter((w) => t > wt(p, w) - 0.15).length;
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={<Title y={290} max={120} k={a} fill={PAPER} rot={-2}>HOY: 16 REGIONES</Title>}>
      <Ocean t={t} />
      <ChileMap cam={FULL} mode="hoy" t={t} labels="name" labelK={1} upto={upto} />
    </Stage>
  );
};
const S15: React.FC<SP> = (p) => {
  const { t } = useT();
  const upto = 8 + W15.filter((w) => t > wt(p, w) - 0.15).length;
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={<Title y={290} max={120} k={1} fill={PAPER} rot={-2}>HOY: 16 REGIONES</Title>}>
      <Ocean t={t} />
      <ChileMap cam={FULL} mode="hoy" t={t} labels="name" labelK={1} upto={upto} />
    </Stage>
  );
};

/* l16 Pero Chile no termina en la costa. */
const S16: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9);
  const k = tw(t, 0, 1.4, 0, 1);
  const cam = lerpCam(FULL, PAC, k);
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>NO TERMINA EN LA COSTA</Title>}>
      <Ocean t={t} />
      <ChileMap cam={cam} mode="hoy" t={t} />
    </Stage>
  );
};

/* l17 A unos 670 km de Valparaíso, el archipiélago Juan Fernández, con la isla Robinson Crusoe. */
const S17: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 10) - 0.1, 9), c = usePop(wt(p, 14) - 0.1, 9);
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={
      <g>
        <Title y={290} max={110} k={a} fill={PAPER} rot={-2}>JUAN FERNÁNDEZ</Title>
        <Card x={330} y={680} k={c} w={420} h={340} label="ISLA ROBINSON CRUSOE"><g transform="translate(0 -20)"><IIsland t={t} /></g></Card>
      </g>
    }>
      <Pacific t={t}>
        <Route a="vp" b="jf" k={tw(t, wt(p, 1), wt(p, 6), 0, 1)} label="~670 KM" ly={-30} t={t} />
        <Pin id="jf" k={popLite(t, wt(p, 9) - 0.1)} dy={70} />
      </Pacific>
    </Stage>
  );
};

/* l18 Más al norte, las Desventuradas: San Félix y San Ambrosio, habitadas solo por personal de la Armada. */
const S18: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9), c = usePop(wt(p, 7) - 0.1, 9), d = usePop(wt(p, 14) - 0.1, 9);
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={
      <g>
        <Title y={290} max={110} k={a} fill={PAPER} rot={-2}>DESVENTURADAS</Title>
        <Card x={330} y={1150} k={c} w={480} h={300} label="SAN FÉLIX · SAN AMBROSIO"><g transform="translate(0 -10)"><ellipse rx={190} ry={40} cy={40} fill="#4f8fc0" /><path d="M -160 40 Q -120 -30 -60 40 Z" fill="#b9a77a" stroke={INK} strokeWidth={6} /><path d="M 20 40 Q 80 -50 150 40 Z" fill="#b9a77a" stroke={INK} strokeWidth={6} /><path d="M 80 -10 L 80 -70 L 110 -60 L 80 -50" stroke={INK} strokeWidth={5} fill={RED} /></g></Card>
        <Pill x={330} y={1350} k={d} txt="SOLO PERSONAL DE LA ARMADA" fs={32} fill={GOLD} />
      </g>
    }>
      <Pacific t={t}>
        <Pin id="jf" k={1} dy={70} fs={30} />
        <Pin id="dv" k={popLite(t, wt(p, 5) - 0.1)} dy={-34} />
      </Pacific>
    </Stage>
  );
};

/* l19 Y a más de 3.500 km está Rapa Nui, la Isla de Pascua, incorporada a Chile en 1888. */
const S19: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 9) - 0.1, 9), c = usePop(wt(p, 11) - 0.1, 9), d = usePop(wt(p, 19) - 0.1, 10);
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={
      <g>
        <Title y={290} max={130} k={a} fill={PAPER} rot={-2}>RAPA NUI</Title>
        <Pill x={540} y={420} k={d} txt="CHILENA DESDE 1888" fs={52} fill={GOLD} />
        <Card x={300} y={1150} k={c} w={420} h={330} label="ISLA DE PASCUA"><IslandShape name="rapanui" x={0} y={-30} s={0.62} /></Card>
      </g>
    }>
      <Pacific t={t}>
        <Route a="cl" b="rn" k={tw(t, wt(p, 2), wt(p, 8), 0, 1)} label="+3.500 KM" t={t} />
        <Pin id="rn" k={popLite(t, wt(p, 9) - 0.1)} dy={-50} anchor="start" dx={-20} />
        <Pin id="jf" k={1} dy={70} fs={30} />
        <Pin id="dv" k={1} dy={-34} fs={30} />
      </Pacific>
      <g transform={`translate(650 1280)`}><Moai x={0} y={0} s={0.6 * Math.min(1, c)} /></g>
    </Stage>
  );
};

/* l20 Con ella, Chile tiene un pie en Oceanía, en plena Polinesia. */
const S20: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 7) - 0.1, 9), b = usePop(wt(p, 10) - 0.1, 9);
  const P: [string, number, number][] = [['HAWÁI', 560, 560], ['NUEVA ZELANDA', 170, 1240], ['RAPA NUI', 900, 1100]];
  const k = tw(t, wt(p, 8), wt(p, 10) + 0.4, 0, 1);
  const per = 3 * 820;
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={
      <g>
        <Title y={290} max={120} k={a} fill={PAPER} rot={-2}>OCEANÍA</Title>
        <Pill x={540} y={420} k={b} txt="TRIÁNGULO POLINESIO" fs={50} fill={GOLD} />
      </g>
    }>
      <Ocean t={t} />
      <path d={`M ${P[0][1]} ${P[0][2]} L ${P[2][1]} ${P[2][2]} L ${P[1][1]} ${P[1][2]} Z`} fill={GOLD} fillOpacity={0.15 * k} stroke={GOLD} strokeWidth={8} strokeDasharray={`${per * k} ${per}`} />
      {P.map(([n, x, y], i) => (
        <g key={n}>
          <circle cx={x} cy={y} r={16} fill={i === 2 ? RED : PAPER} stroke={INK} strokeWidth={5} />
          <Lbl x={x + (i === 1 ? 20 : i === 2 ? -10 : 0)} y={y + (i === 0 ? -34 : 64)} fs={40} anchor={i === 1 ? 'start' : 'middle'}>{n}</Lbl>
        </g>
      ))}
      <Moai x={900} y={1030} s={0.3} />
    </Stage>
  );
};

/* l21 Más al este, Salas y Gómez: diminuta, deshabitada, rodeada por un enorme parque marino. */
const S21: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), c = usePop(wt(p, 8) - 0.1, 9), d = usePop(wt(p, 14) - 0.1, 9);
  const [x, y] = pac(-105.36, -26.47);
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={
      <g>
        <Title y={290} max={120} k={a} fill={PAPER} rot={-2}>SALAS Y GÓMEZ</Title>
        <Card x={560} y={1170} k={c} w={420} h={300} label="DIMINUTA Y DESHABITADA">
          <g transform="translate(0 -20)"><ellipse rx={150} ry={40} cy={40} fill="#4f8fc0" /><path d="M -70 40 Q -40 -10 0 0 Q 40 -20 80 40 Z" fill="#b9a77a" stroke={INK} strokeWidth={6} />{[0, 1, 2].map((i) => <path key={i} d={`M ${-30 + i * 30} ${-40 - (i % 2) * 20} q 10 -10 20 0`} stroke={INK} strokeWidth={4} fill="none" />)}</g>
        </Card>
        <Pill x={560} y={1360} k={d} txt="PARQUE MARINO" fs={40} fill={GOLD} />
      </g>
    }>
      <Pacific t={t}>
        {d > 0 && <circle cx={x} cy={y} r={150 * Math.min(1, d)} fill="#4fd1c5" fillOpacity={0.2} stroke="#4fd1c5" strokeWidth={5} strokeDasharray="12 8" />}
        <Pin id="rn" k={1} dy={70} fs={30} />
        <Pin id="sg" k={popLite(t, wt(p, 4) - 0.1)} dy={-34} />
        <Pin id="jf" k={1} dy={70} fs={30} />
        <Pin id="dv" k={1} dy={-34} fs={30} />
      </Pacific>
    </Stage>
  );
};

/* l22 Todas estas islas pertenecen a la Región de Valparaíso. */
const S22: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const k = tw(t, wt(p, 3), wt(p, 7), 0, 1);
  const [vx, vy] = pac(-71.62, -33.05);
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={<Title y={290} max={110} k={a} fill={GOLD} rot={-2}>REGIÓN DE VALPARAÍSO</Title>}>
      <Pacific t={t} hi={[5]}>
        {['rn', 'sg', 'jf', 'dv'].map((id) => {
          const [x, y] = pac(PLACES[id][1], PLACES[id][2]);
          const L = Math.hypot(vx - x, vy - y);
          return <path key={id} d={`M ${x} ${y} Q ${(x + vx) / 2} ${Math.max(y, vy) + 120} ${vx} ${vy}`} stroke={GOLD} strokeWidth={6} fill="none" strokeDasharray={`${L * 1.2 * k} ${L * 2}`} />;
        })}
        {['rn', 'sg', 'jf', 'dv'].map((id) => <Pin key={id} id={id} k={1} dy={id === 'rn' || id === 'jf' ? 70 : -34} fs={30} />)}
        <circle cx={vx} cy={vy} r={16} fill={GOLD} stroke={INK} strokeWidth={5} />
      </Pacific>
    </Stage>
  );
};

/* l23 Desde 2007, la Constitución reconoce a Isla de Pascua y a Juan Fernández como territorios especiales. */
const S23: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 16) - 0.1, 9), b = usePop(wt(p, 2) - 0.1, 9), c1 = usePop(wt(p, 9) - 0.1, 9), c2 = usePop(wt(p, 14) - 0.1, 9);
  return (
    <Stage bg="#2a3157" push={0.03} origin={[540, 930]} text={
      <g>
        <Pill x={540} y={260} k={b} txt="CONSTITUCIÓN · 2007" fs={50} fill={GOLD} />
        <Title y={400} max={110} k={a} fill={PAPER} rot={-2}>TERRITORIOS ESPECIALES</Title>
        <Card x={300} y={920} k={c1} w={400} h={460} label="ISLA DE PASCUA"><Moai x={0} y={110} s={0.7} /></Card>
        <Card x={780} y={940} k={c2} w={400} h={460} label="JUAN FERNÁNDEZ"><g transform="scale(1.2) translate(0 -20)"><IIsland t={t} /></g></Card>
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a3157" />
    </Stage>
  );
};

/* l24 Al sur del cabo de Hornos, las islas Diego Ramírez: de las últimas tierras antes de la Antártica. */
const S24: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 12) - 0.1, 9), b = usePop(wt(p, 17) - 0.1, 9);
  const cam = { ...camFor([12], 700, 720, 540, 860) };
  const P = (lon: number, lat: number) => { const [x, y] = proj(lon, lat); return [cam.sx + (x - cam.x) * cam.z, cam.sy + (y - cam.y) * cam.z]; };
  const [hx, hy] = P(-67.27, -55.98), [dx, dy] = P(-68.72, -56.49);
  const kh = popLite(t, wt(p, 7) - 0.1), kd = popLite(t, wt(p, 12) - 0.1);
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={
      <g>
        <Title y={290} max={120} k={a} fill={PAPER} rot={-2}>DIEGO RAMÍREZ</Title>
        <Pill x={540} y={420} k={b} txt="ANTES DE LA ANTÁRTICA" fs={48} fill={GOLD} />
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={cam} mode="hoy" hi={[12]} t={t} />
      {kh > 0 && <g opacity={Math.min(1, kh)}><circle cx={hx} cy={hy} r={13} fill={RED} stroke="#fff" strokeWidth={5} /><Lbl x={hx + 24} y={hy + 12} fs={36} anchor="start">CABO DE HORNOS</Lbl></g>}
      {kd > 0 && <g opacity={Math.min(1, kd)}><circle cx={dx} cy={dy} r={13} fill={GOLD} stroke={INK} strokeWidth={5} /><Lbl x={dx - 24} y={dy - 20} fs={40} anchor="end">DIEGO RAMÍREZ</Lbl></g>}
    </Stage>
  );
};

/* l25 Chile reclama el Territorio Chileno Antártico: entre los meridianos 53° y 90° oeste, hasta el Polo Sur. */
const S25: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9), b = usePop(wt(p, 12) - 0.1, 9);
  const k = tw(t, wt(p, 9), wt(p, 21), 0, 1);
  const [x0, y0] = pol(-90, 470), [x1, y1] = pol(-53, 470);
  return (
    <Stage bg="#1d4a68" push={0.02} origin={[540, 1000]} text={
      <g>
        <Title y={260} max={120} k={a} fill={PAPER} rot={-2}>TERRITORIO CHILENO</Title>
        <Title y={370} max={100} k={a} fill={PAPER} rot={-2}>ANTÁRTICO</Title>
        <Pill x={540} y={478} k={b} txt="53° O  –  90° O" fs={44} fill={GOLD} />
      </g>
    }>
      <Polar t={t}>
        <Sector w={-90} e={-53} r={460} fill={RED} op={0.45} k={k} />
        {b > 0 && <g><Lbl x={x0 - 10} y={y0 - 10} fs={34} anchor="end">90° O</Lbl><Lbl x={x1 + 10} y={y1 - 10} fs={34} anchor="start">53° O</Lbl></g>}
      </Polar>
    </Stage>
  );
};

/* l26 Sus límites se fijaron en 1940, y hoy forma parte de la Región de Magallanes, como la comuna Antártica. */
const S26: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 5) - 0.1, 9), b = usePop(wt(p, 14) - 0.1, 9);
  return (
    <Stage bg="#1d4a68" push={0.02} origin={[540, 1000]} text={
      <g>
        <Title y={290} max={140} k={a} fill={PAPER} rot={-2}>1940</Title>
        <Pill x={540} y={420} k={b} txt="MAGALLANES · COMUNA ANTÁRTICA" fs={42} fill={GOLD} />
      </g>
    }>
      <Polar t={t}>
        <Sector w={-90} e={-53} r={460} fill={RED} op={0.45} />
        <g transform="translate(540 600)" opacity={fadeIn(t, wt(p, 14))}><path d="M 0 0 L 0 -40" stroke="#a77bb5" strokeWidth={8} /></g>
      </Polar>
    </Stage>
  );
};

/* l27 Desde 1959, el Tratado Antártico congela los reclamos, que además se cruzan con los de Argentina y el Reino Unido. */
const S27: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 7) - 0.1, 9), st = usePop(wt(p, 9) - 0.1, 12);
  const kA = tw(t, wt(p, 19) - 0.1, wt(p, 19) + 0.6, 0, 1), kU = tw(t, wt(p, 22) - 0.1, wt(p, 22) + 0.6, 0, 1);
  return (
    <Stage bg="#1d4a68" push={0.02} origin={[540, 1000]} text={
      <g>
        <Title y={260} max={110} k={a} fill={PAPER} rot={-2}>TRATADO ANTÁRTICO</Title>
        <Pill x={540} y={380} k={a} txt="1959" fs={54} fill={GOLD} />
        {st > 0 && <g transform={`translate(800 1250) rotate(-10) scale(${st})`}><rect x={-170} y={-50} width={340} height={100} rx={14} fill="#ffffffcc" stroke={BLUE} strokeWidth={9} /><text y={18} textAnchor="middle" fontFamily="'Lilita One', sans-serif" fontSize={50} fill={BLUE}>CONGELADO</text></g>}
      </g>
    }>
      <Polar t={t}>
        <Sector w={-90} e={-53} r={460} fill={RED} op={0.4} />
        <Sector w={-74} e={-25} r={430} fill="#4fa3df" op={0.3} k={kA} dash />
        <Sector w={-80} e={-20} r={400} fill="#f0c040" op={0.25} k={kU} dash />
        {kA > 0.5 && <Lbl x={pol(-35, 360)[0] + 20} y={pol(-35, 360)[1]} fs={32} anchor="start" fill="#bfe3ff">ARGENTINA</Lbl>}
        {kU > 0.5 && <Lbl x={pol(-25, 300)[0] + 20} y={pol(-25, 300)[1] + 40} fs={32} anchor="start" fill="#ffe08a">REINO UNIDO</Lbl>}
        <Lbl x={pol(-80, 330)[0] - 10} y={pol(-80, 330)[1]} fs={32} anchor="end" fill="#ffd0c8">CHILE</Lbl>
      </Polar>
    </Stage>
  );
};

/* l28 Por eso se dice que Chile es un país tricontinental: América, Oceanía y la Antártica. */
const S28: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 9) - 0.1, 9);
  const ks = [0.05, 0.3, 0.55].map((w) => popLite(t, w));
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={
      <g>
        <Title y={300} max={130} k={a} fill={GOLD} rot={-2}>TRICONTINENTAL</Title>
        {['AMÉRICA', 'OCEANÍA', 'ANTÁRTICA'].map((s, i) => (
          <Card key={i} x={200 + i * 340} y={900} k={Math.min(1, ks[i])} w={300} h={380} label={s}>
            {i === 0 && <g transform="scale(0.9) translate(0 -20)"><path d="M -40 -150 Q -10 -60 -30 40 Q -20 100 10 150 L 30 140 Q 10 60 20 -40 Q 30 -120 0 -150 Z" fill="#d98b4a" stroke={INK} strokeWidth={6} /></g>}
            {i === 1 && <Moai x={0} y={90} s={0.55} />}
            {i === 2 && <g transform="scale(0.8)"><IPenguin t={t} /></g>}
          </Card>
        ))}
      </g>
    }>
      <Ocean t={t} />
    </Stage>
  );
};

/* l29 Dieciséis regiones, cientos de islas... y un pedazo de hielo en el fin del mundo. */
const S29: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.1, 9), b = usePop(wt(p, 2) - 0.1, 9), c = usePop(wt(p, 9) - 0.1, 9);
  return (
    <Stage bg="#2f6f94" push={0.04} origin={[540, 930]} text={
      <g>
        <Title y={290} max={120} k={a} fill={PAPER} rot={-2}>16 REGIONES</Title>
        <Pill x={540} y={420} k={b} txt="CIENTOS DE ISLAS" fs={50} fill={GOLD} />
        <Pill x={540} y={1330} k={c} txt="Y HIELO EN EL FIN DEL MUNDO" fs={44} fill="#eef6fb" />
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={{ ...FULL, sx: 640 }} mode="hoy" t={t} />
      <g transform="translate(250 900)"><Moai x={0} y={60} s={0.45 * Math.min(1, b)} /></g>
    </Stage>
  );
};

/* l30 ¿Cuál de estos lugares te gustaría conocer? Déjalo en los comentarios, y síguenos en Chile Contado. */
const S30: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 9), bub = usePop(wt(p, 7) - 0.1, 9), tag = usePop(wt(p, 12) - 0.1, 12);
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={
      <g>
        <Title y={290} max={110} k={a} fill={PAPER} rot={-2}>¿CUÁL QUIERES CONOCER?</Title>
        <Card x={290} y={720} k={a} w={360} h={320} label="RAPA NUI"><Moai x={0} y={70} s={0.5} /></Card>
        <Card x={790} y={720} k={a} w={360} h={320} label="JUAN FERNÁNDEZ"><IIsland t={t} /></Card>
        <Card x={380} y={1090} k={a} w={360} h={320} label="ANTÁRTICA"><g transform="scale(0.75)"><IPenguin t={t} /></g></Card>
        <Bubble x={800} y={1060} k={bub} txt="¡COMENTA!" w={250} fs={56} />
        <Tag k={tag} y={1740} />
      </g>
    }>
      <Ocean t={t} />
    </Stage>
  );
};

export const HC11: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30]} duration={HC11_DURATION} />;

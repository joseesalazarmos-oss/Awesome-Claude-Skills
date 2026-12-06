import React from 'react';
import timeline from './hc10_timeline.json';
import { tw, usePop, useT } from './lib';
import { Stage } from './Ep1';
import { Bubble } from './Ep6';
import { Line, SP, Shell, Title, popLite, shortDuration, wt } from './cortos';
import { Pill } from './HC01';
import { Tag } from './AR';
import {
  PAPER, GOLD, RED, BLUE, INK, ChileMap, Ocean, Badge, Card, Lbl, camFor, lerpCam, FULL, reg, proj, ROMAN, NAME, CAP,
  ICopper, IFlower, IObs, ICongress, IPeople, IMine, IGrapes, IRiver, IAraucaria, IVolcano, IGlacier, IPenguin, IDesert, IIsland, fadeIn,
} from './RG';

/* Chile Contado · Las regiones de Chile · Parte 1: «Cómo nació el mapa: las primeras 13 regiones» */
const LINES = timeline.lines as Line[];
export const HC10_DURATION = shortDuration(timeline);

/* contorno punteado de una zona que en 1974 pertenecía a otra región */
const Dashed: React.FC<{ code: number; z: number; k: number; label?: string; lx?: number; ly?: number }> = ({ code, z, k, label, lx, ly }) =>
  k <= 0 ? null : (
    <g opacity={Math.min(1, k)}>
      <path d={reg(code).d} fill="#ffffff" fillOpacity={0.25} stroke={INK} strokeWidth={4 / z} strokeDasharray={`${14 / z} ${10 / z}`} />
      {label && (
        <g transform={`translate(${lx ?? reg(code).c[0]} ${ly ?? reg(code).c[1]}) scale(${1 / z})`}>
          <Lbl x={-60} y={14} fs={40} anchor="end">{label}</Lbl>
        </g>
      )}
    </g>
  );

/* parada del recorrido por las 13 regiones de 1974 */
const Stop: React.FC<SP & {
  codes: number[]; prev: number[] | null; num: string; name: string; capW: number; icon: React.ReactNode; label: string; labelW: number;
  extra?: (z: number, t: number) => React.ReactNode; icon2?: React.ReactNode; label2?: string; label2W?: number; pill2?: string; pill2W?: number;
}> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.1, 9), b = usePop(wt(p, p.capW) - 0.1, 9), c = usePop(wt(p, p.labelW) - 0.1, 9);
  const c2 = usePop(p.label2W !== undefined ? wt(p, p.label2W) - 0.1 : 999, 9);
  const d2 = usePop(p.pill2W !== undefined ? wt(p, p.pill2W) - 0.1 : 999, 9);
  const to = camFor(p.codes, 560, 800, 320, 930);
  const from = p.prev ? camFor(p.prev, 560, 800, 320, 930) : FULL;
  const cam = lerpCam(from, to, tw(t, 0, 0.9, 0, 1));
  const main = p.codes[0];
  const show2 = p.label2W !== undefined && t > wt(p, p.label2W) - 0.1;
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={
      <g>
        <Title y={290} max={112} k={a} fill={PAPER} rot={-2}>{`${p.num} · ${p.name}`}</Title>
        <Pill x={540} y={420} k={b} txt={`CAPITAL: ${CAP[main][0].toUpperCase()}`} fs={50} fill={GOLD} />
        <Badge x={150} y={560} k={a} txt={p.num} s={0.8} />
        {!show2 && <Card x={815} y={960} k={c * 1.12} label={p.label}>{p.icon}</Card>}
        {show2 && <Card x={815} y={960} k={c2 * 1.12} label={p.label2}>{p.icon2}</Card>}
        {p.pill2 && <Pill x={770} y={1270} k={d2} txt={p.pill2} fs={30} fill={GOLD} />}
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={cam} mode="1974" hi={[main]} dim={0.45} caps={t > wt(p, p.capW) - 0.1 ? [main] : []} t={t} extra={p.extra ? p.extra(cam.z, t) : null} />
    </Stage>
  );
};

/* l01 Chile tiene dieciséis regiones. Pero hasta 1974... no tenía ninguna. */
const S1: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.15, 10), b = usePop(wt(p, 5) - 0.1, 10), c = usePop(wt(p, 13) - 0.1, 12);
  const sw = wt(p, 4) - 0.1;
  const blank = tw(t, wt(p, 10), wt(p, 12), 0, 1);
  return (
    <Stage bg="#2f6f94" push={0.05} origin={[540, 930]} text={
      <g>
        {t < sw && <Title y={300} max={150} k={a} fill={PAPER} rot={-2}>16 REGIONES</Title>}
        {t >= sw && <Title y={300} max={130} k={b} fill={GOLD} rot={-2}>¿ANTES DE 1974?</Title>}
        <Pill x={540} y={450} k={c} txt="NINGUNA" fs={70} fill={RED} col="#fff" />
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={FULL} mode="hoy" t={t} labels={t < sw ? 'name' : 'none'} labelK={tw(t, 0, 1.2, 0, 1)} />
      <g opacity={blank}><ChileMap cam={FULL} mode="blank" t={t} /></g>
    </Stage>
  );
};

/* l02 Y la historia de cómo nacieron explica por qué sus números terminaron desordenados. */
const S2: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 10) - 0.1, 9);
  const nums = ['XV', 'I', 'II', 'III', 'IV', 'V', 'RM', 'VI', 'VII', 'XVI', 'VIII', 'IX', 'XIV', 'X', 'XI', 'XII'];
  return (
    <Stage bg="#2f6f94" push={0.05} origin={[540, 930]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>¿NÚMEROS DESORDENADOS?</Title>}>
      <Ocean t={t} />
      <ChileMap cam={FULL} mode="hoy" t={t} />
      {nums.map((n, i) => {
        const k = popLite(t, 0.2 + i * 0.14);
        const odd = n === 'XV' || n === 'XVI' || n === 'XIV';
        const x = i % 2 ? 790 : 290, y = 500 + i * 56;
        return k > 0 ? (
          <g key={i} transform={`translate(${x} ${y}) rotate(${odd ? Math.sin(t * 8 + i) * 8 : 0}) scale(${Math.min(1, k)})`}>
            <rect x={-62} y={-26} width={124} height={52} rx={14} fill={odd ? RED : PAPER} stroke={INK} strokeWidth={5} />
            <text y={14} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={36} fill={odd ? '#fff' : INK}>{n}</text>
          </g>
        ) : null;
      })}
    </Stage>
  );
};

/* l03 Esto es Chile Contado. Las regiones de Chile, primera parte. */
const S3: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9), b = usePop(wt(p, 4) - 0.1, 9), c = usePop(wt(p, 8) - 0.1, 10);
  return (
    <Stage bg="#1d3a52" push={0.04} origin={[540, 930]} text={
      <g>
        <Title y={330} max={130} k={a} fill={PAPER} rot={-2}>CHILE CONTADO</Title>
        <Title y={490} max={96} k={b} fill={GOLD} rot={1}>LAS REGIONES DE CHILE</Title>
        <Pill x={540} y={630} k={c} txt="PARTE 1" fs={64} fill={RED} col="#fff" />
      </g>
    }>
      <Ocean t={t} col="#1d3a52" />
      <g opacity={0.55}><ChileMap cam={{ x: 390, y: 1930, z: 0.36, sx: 540, sy: 1150 }} mode="hoy" t={t} /></g>
    </Stage>
  );
};

/* l04 Antes de 1974, Chile se dividía en veinticinco provincias. */
const PROV = ['Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Aconcagua', 'Valparaíso', 'Santiago', "O'Higgins", 'Colchagua', 'Curicó', 'Talca', 'Maule', 'Linares',
  'Ñuble', 'Concepción', 'Arauco', 'Biobío', 'Malleco', 'Cautín', 'Valdivia', 'Osorno', 'Llanquihue', 'Chiloé', 'Aysén', 'Magallanes'];
const S4: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 11) - 0.1, 9), y0 = usePop(wt(p, 0) - 0.1, 9);
  const n = Math.round(tw(t, 0.3, wt(p, 12) + 0.2, 0, 25, (x) => x));
  return (
    <Stage bg="#e9dbb8" push={0.03} origin={[540, 930]} text={
      <g>
        <Pill x={540} y={250} k={y0} txt="ANTES DE 1974" fs={52} fill={GOLD} />
        <Title y={390} max={120} k={a} fill={RED} rot={-2}>25 PROVINCIAS</Title>
      </g>
    }>
      <rect width={1080} height={1920} fill="#e9dbb8" />
      {PROV.map((s, i) => {
        if (i >= n) return null;
        const col = i < 13 ? 0 : 1, row = i < 13 ? i : i - 13;
        const x = col ? 790 : 290, y = 500 + row * 66;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-200} y={-26} width={400} height={52} rx={14} fill={PAPER} stroke={INK} strokeWidth={4} />
            <text x={-180} y={13} fontFamily="'Lilita One', sans-serif" fontSize={32} fill={INK}>{`${i + 1}. ${s.toUpperCase()}`}</text>
          </g>
        );
      })}
    </Stage>
  );
};

/* l05 Eran muy distintas entre sí... y casi todo se decidía en Santiago. */
const S5: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 6) - 0.1, 9);
  const [sx, sy] = proj(-70.67, -33.45);
  const cam = FULL;
  const S = (x: number, y: number) => [cam.sx + (x - cam.x) * cam.z, cam.sy + (y - cam.y) * cam.z];
  const [SX, SY] = S(sx, sy);
  const k = tw(t, wt(p, 6), wt(p, 11) + 0.3, 0, 1);
  return (
    <Stage bg="#2f6f94" push={0.04} origin={[540, 930]} text={<Title y={300} max={120} k={a} fill={PAPER} rot={-2}>TODO EN SANTIAGO</Title>}>
      <Ocean t={t} />
      <ChileMap cam={cam} mode="blank" t={t} />
      {[15, 1, 2, 3, 4, 7, 8, 9, 10, 11, 12].map((c, i) => {
        const [x, y] = S(...proj(CAP[c][1], CAP[c][2]));
        const L = Math.hypot(SX - x, SY - y);
        return <path key={c} d={`M ${x} ${y} L ${SX} ${SY}`} stroke={RED} strokeWidth={5} strokeDasharray={`${L * k} ${L}`} opacity={0.8} />;
      })}
      <circle cx={SX} cy={SY} r={18 + Math.sin(t * 6) * 3} fill={RED} stroke="#fff" strokeWidth={5} />
      <Lbl x={SX + 34} y={SY + 14} fs={44} anchor="start">SANTIAGO</Lbl>
    </Stage>
  );
};

/* l06 En 1974, durante el régimen militar, se dictó una reforma para dividir el país en regiones. */
const S6: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9), b = usePop(wt(p, 13) - 0.1, 9), st = usePop(wt(p, 15) - 0.1, 12);
  return (
    <Stage bg="#2a3157" push={0.04} origin={[540, 930]} text={
      <g>
        <Title y={300} max={150} k={a} fill={PAPER} rot={-2}>1974</Title>
        <Pill x={540} y={440} k={b} txt="REFORMA: REGIONALIZACIÓN" fs={50} fill={GOLD} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a3157" />
      <g transform="translate(540 950) rotate(-3)">
        <rect x={-300} y={-360} width={600} height={720} rx={10} fill={PAPER} stroke={INK} strokeWidth={8} />
        <text y={-270} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={44} fill={INK}>REGIONALIZACIÓN</text>
        <text y={-220} textAnchor="middle" fontFamily="Georgia, serif" fontSize={34} fill={INK}>DEL PAÍS</text>
        {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-230} y={-160 + i * 50} width={300 + ((i * 53) % 160)} height={14} rx={6} fill="#b9ab8a" />)}
        {st > 0 && (
          <g transform={`translate(150 250) rotate(-14) scale(${st})`}>
            <rect x={-150} y={-54} width={300} height={108} rx={14} fill="none" stroke={RED} strokeWidth={10} />
            <text y={18} textAnchor="middle" fontFamily="'Lilita One', sans-serif" fontSize={52} fill={RED}>REGIONES</text>
          </g>
        )}
      </g>
    </Stage>
  );
};

/* l07 El nuevo mapa tenía doce regiones, numeradas de norte a sur con números romanos, más el área metropolitana. */
const S7: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), b = usePop(wt(p, 14) - 0.1, 9);
  return (
    <Stage bg="#2f6f94" push={0.04} origin={[540, 930]} text={
      <g>
        <Title y={290} max={120} k={a} fill={PAPER} rot={-2}>12 REGIONES</Title>
        <Pill x={540} y={420} k={b} txt="+ SANTIAGO (RM)" fs={56} fill={GOLD} />
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={FULL} mode="1974" t={t} labels="roman" labelK={tw(t, wt(p, 6), wt(p, 13) + 0.5, 0, 1)} />
    </Stage>
  );
};

/* l08 Se pusieron en marcha de a poco, entre 1974 y 1976. Y poco después, cada una recibió su nombre. */
const S8: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 7) - 0.1, 9), b = usePop(wt(p, 22) - 0.1, 9);
  const pr = tw(t, wt(p, 7), wt(p, 18) + 0.3, 0, 1, (x) => x);
  const codes = [1, 2, 3, 4, 5, 13, 6, 7, 8, 9, 10, 11, 12, 15, 16, 14];
  const fade: Record<number, number> = {};
  codes.forEach((c, i) => { const j = c === 15 ? 0 : c === 16 ? 8 : c === 14 ? 10 : i; fade[c] = 0.15 + 0.85 * Math.min(1, Math.max(0, pr * 14 - j)); });
  const named = t > wt(p, 22) - 0.1;
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={
      <g>
        <Title y={290} max={120} k={a} fill={PAPER} rot={-2}>1974 → 1976</Title>
        <Pill x={540} y={420} k={b} txt="CADA UNA, CON SU NOMBRE" fs={48} fill={GOLD} />
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={FULL} mode="1974" t={t} fade={fade} labels={named ? 'name' : 'none'} labelK={tw(t, wt(p, 22), wt(p, 26) + 0.4, 0, 1)} />
      <g transform="translate(140 1300)">
        <rect x={-90} y={-14} width={180} height={28} rx={14} fill={PAPER} stroke={INK} strokeWidth={5} opacity={named ? 0 : 1} />
        <rect x={-90} y={-14} width={180 * pr} height={28} rx={14} fill={GOLD} opacity={named ? 0 : 1} />
      </g>
    </Stage>
  );
};

/* l09 Recorrámoslas de norte a sur. */
const S9: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(-0.05, 10);
  const cam = lerpCam(FULL, camFor([1, 15], 560, 800, 320, 930), tw(t, 0.2, 1.4, 0, 1));
  return (
    <Stage bg="#2f6f94" push={0.02} origin={[540, 930]} text={<Title y={300} max={130} k={a} fill={PAPER} rot={-2}>DE NORTE A SUR</Title>}>
      <Ocean t={t} />
      <ChileMap cam={cam} mode="1974" t={t} />
      <g transform={`translate(900 ${800 + Math.sin(t * 5) * 20})`}>
        <path d="M -30 -160 L 30 -160 L 30 40 L 80 40 L 0 140 L -80 40 L -30 40 Z" fill={GOLD} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>
    </Stage>
  );
};

const S10: React.FC<SP> = (p) => <Stop {...p} codes={[1, 15]} prev={[1, 15]} num="I" name="TARAPACÁ" capW={6} icon={<IDesert />} label="INCLUÍA ARICA" labelW={10}
  extra={(z, t) => <Dashed code={15} z={z} k={tw(t, wt(p, 10) - 0.1, wt(p, 12), 0, 1)} label="ARICA" />} />;
const S11: React.FC<SP> = (p) => <Stop {...p} codes={[2]} prev={[1, 15]} num="II" name="ANTOFAGASTA" capW={1} icon={<ICopper />} label="COBRE" labelW={9} />;
const S12: React.FC<SP> = (p) => { const { t } = useT(); return <Stop {...p} codes={[3]} prev={[2]} num="III" name="ATACAMA" capW={5} icon={<IFlower t={t} />} label="DESIERTO FLORIDO" labelW={8} />; };
const S13: React.FC<SP> = (p) => { const { t } = useT(); return <Stop {...p} codes={[4]} prev={[3]} num="IV" name="COQUIMBO" capW={3} icon={<IObs t={t} />} label="OBSERVATORIOS" labelW={9} />; };
const S14: React.FC<SP> = (p) => { const { t } = useT(); return <Stop {...p} codes={[5]} prev={[4]} num="V" name="VALPARAÍSO" capW={1} icon={<ICongress />} label="CONGRESO NACIONAL" labelW={5} icon2={<IIsland t={t} />} label2="¡E ISLAS LEJANAS!" label2W={13} />; };
const S15: React.FC<SP> = (p) => <Stop {...p} codes={[13]} prev={[5]} num="RM" name="METROPOLITANA" capW={7} icon={<IPeople on={4} />} label="4 DE CADA 10" labelW={15} />;
const S16: React.FC<SP> = (p) => <Stop {...p} codes={[6]} prev={[13]} num="VI" name="O'HIGGINS" capW={3} icon={<IMine />} label="EL TENIENTE" labelW={6} />;
const S17: React.FC<SP> = (p) => <Stop {...p} codes={[7]} prev={[6]} num="VII" name="MAULE" capW={3} icon={<IGrapes />} label="VIÑAS Y CAMPO" labelW={5} />;
const S18: React.FC<SP> = (p) => { const { t } = useT(); return <Stop {...p} codes={[8, 16]} prev={[7]} num="VIII" name="BIOBÍO" capW={3} icon={<IRiver t={t} />} label="INCLUÍA ÑUBLE" labelW={8}
  extra={(z, tt) => <Dashed code={16} z={z} k={tw(tt, wt(p, 9) - 0.1, wt(p, 10) + 0.2, 0, 1)} label="ÑUBLE" />} />; };
const S19: React.FC<SP> = (p) => <Stop {...p} codes={[9]} prev={[8, 16]} num="IX" name="LA ARAUCANÍA" capW={4} icon={<IAraucaria />} label="TERRITORIO MAPUCHE" labelW={6} />;
const S20: React.FC<SP> = (p) => { const { t } = useT(); return <Stop {...p} codes={[10, 14]} prev={[9]} num="X" name="LOS LAGOS" capW={4} icon={<IVolcano t={t} />} label="LAGOS Y VOLCANES" labelW={2}
  extra={(z, tt) => {
    const [cx, cy] = proj(-73.9, -42.6);
    return (
      <g>
        <Dashed code={14} z={z} k={tw(tt, wt(p, 7) - 0.1, wt(p, 7) + 0.4, 0, 1)} label="VALDIVIA" />
        {tt > wt(p, 11) - 0.1 && <g transform={`translate(${cx} ${cy}) scale(${1 / z})`} opacity={fadeIn(tt, wt(p, 11) - 0.1)}><Lbl x={-60} y={14} fs={40} anchor="end">CHILOÉ</Lbl><circle r={10} fill={RED} stroke="#fff" strokeWidth={4} /></g>}
      </g>
    );
  }} />; };
const S21: React.FC<SP> = (p) => <Stop {...p} codes={[11]} prev={[10, 14]} num="XI" name="AYSÉN" capW={3} icon={<IGlacier />} label="MENOS HABITANTES" labelW={9} />;
const S22: React.FC<SP> = (p) => { const { t } = useT(); return <Stop {...p} codes={[12]} prev={[11]} num="XII" name="MAGALLANES" capW={8} icon={<IPenguin t={t} />} label="LA MÁS AUSTRAL" labelW={10} pill2="CON LA ANTÁRTICA: LA MÁS GRANDE" pill2W={14} />; };

/* l23 Así, Chile pasó de veinticinco provincias a trece regiones. */
const S23: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 4) - 0.1, 9), b = usePop(wt(p, 7) - 0.1, 10);
  const strike = tw(t, wt(p, 6), wt(p, 7), 0, 1);
  return (
    <Stage bg="#2f6f94" push={0.04} origin={[540, 930]} text={
      <g>
        <g transform="translate(540 270)">
          {a > 0 && <g transform={`scale(${a})`}><rect x={-230} y={-44} width={460} height={88} rx={30} fill={PAPER} stroke={INK} strokeWidth={7} /><text y={20} textAnchor="middle" fontFamily="'Lilita One', sans-serif" fontSize={56} fill={INK}>25 PROVINCIAS</text>
            <path d={`M -210 0 L ${-210 + 420 * strike} 0`} stroke={RED} strokeWidth={12} strokeLinecap="round" /></g>}
        </g>
        <Title y={430} max={130} k={b} fill={GOLD} rot={-2}>13 REGIONES</Title>
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={FULL} mode="1974" t={t} labels="roman" labelK={1} />
    </Stage>
  );
};

/* l24 Durante más de treinta años, el mapa se mantuvo casi igual. */
const S24: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  const y = Math.round(tw(t, 0.2, wt(p, 10) + 0.3, 1976, 2006, (x) => x));
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={<Title y={300} max={120} k={a} fill={PAPER} rot={-2}>+30 AÑOS</Title>}>
      <Ocean t={t} />
      <g opacity={0.9}><ChileMap cam={{ ...FULL, sx: 360 }} mode="1974" t={t} /></g>
      <g transform="translate(780 930) rotate(3)">
        <rect x={-190} y={-200} width={380} height={400} rx={28} fill={PAPER} stroke={INK} strokeWidth={9} />
        <rect x={-190} y={-200} width={380} height={110} rx={28} fill={RED} stroke={INK} strokeWidth={9} />
        <text y={-128} textAnchor="middle" fontFamily="'Lilita One', sans-serif" fontSize={52} fill="#fff">AÑO</text>
        <text y={90} textAnchor="middle" fontFamily="'Lilita One', sans-serif" fontSize={130} fill={INK}>{y}</text>
      </g>
    </Stage>
  );
};

/* l25 Y los números romanos se volvieron parte del idioma: «la Quinta», «la Octava», «la Novena». */
const S25: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 2) - 0.1, 9);
  const b1 = usePop(wt(p, 10) - 0.1, 9), b2 = usePop(wt(p, 12) - 0.1, 9), b3 = usePop(wt(p, 14) - 0.1, 9);
  return (
    <Stage bg="#2a3157" push={0.04} origin={[540, 930]} text={
      <g>
        <Title y={300} max={110} k={a} fill={PAPER} rot={-2}>NÚMEROS ROMANOS</Title>
        <Bubble x={300} y={640} k={b1} txt="¡LA QUINTA!" w={230} fs={50} />
        <Bubble x={770} y={860} k={b2} txt="¡LA OCTAVA!" w={230} fs={50} />
        <Bubble x={330} y={1080} k={b3} txt="¡LA NOVENA!" w={240} fs={50} />
      </g>
    }>
      <rect width={1080} height={1920} fill="#2a3157" />
      {['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].map((n, i) => (
        <text key={i} x={80 + (i % 4) * 300 + Math.sin(t + i) * 10} y={560 + Math.floor(i / 4) * 300} fontFamily="Georgia, serif" fontWeight={700} fontSize={110} fill="#ffffff" opacity={0.08}>{n}</text>
      ))}
      <Badge x={780} y={620} k={b1} txt="V" s={0.7} />
      <Badge x={300} y={860} k={b2} txt="VIII" s={0.7} />
      <Badge x={770} y={1110} k={b3} txt="IX" s={0.7} />
    </Stage>
  );
};

/* l26 Pero había un problema: muchas comunidades sentían que su capital regional quedaba demasiado lejos. */
const S26: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 12) - 0.1, 9);
  const cam = camFor([1, 15], 560, 820, 400, 930);
  const S = (c: number) => { const [x, y] = proj(CAP[c][1], CAP[c][2]); return [cam.sx + (x - cam.x) * cam.z, cam.sy + (y - cam.y) * cam.z]; };
  const [ax, ay] = S(15), [ix, iy] = S(1);
  const L = Math.hypot(ix - ax, iy - ay), k = tw(t, wt(p, 9), wt(p, 13) + 0.3, 0, 1);
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>DEMASIADO LEJOS</Title>}>
      <Ocean t={t} />
      <ChileMap cam={cam} mode="1974" t={t} caps={[1]} />
      <path d={`M ${ax} ${ay} L ${ix} ${iy}`} stroke={RED} strokeWidth={8} strokeDasharray="20 14" strokeDashoffset={-t * 40} opacity={k > 0 ? 1 : 0} />
      <circle cx={ax} cy={ay} r={14} fill="#fff" stroke={INK} strokeWidth={5} />
      <Lbl x={ax + 30} y={ay + 14} fs={40} anchor="start">ARICA</Lbl>
      {k > 0.6 && <Lbl x={(ax + ix) / 2 + 60} y={(ay + iy) / 2} fs={70} fill={GOLD} anchor="start">?</Lbl>}
    </Stage>
  );
};

/* l27 En Arica pedían su propia región. En Valdivia, también. Y en Chillán, el reclamo venía de hace décadas. */
const S27: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 0) - 0.1, 9);
  const pins: [number, number][] = [[15, 1], [14, 7], [16, 11]];
  const cam = FULL;
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={<Title y={300} max={110} k={a} fill={PAPER} rot={-2}>¡QUEREMOS REGIÓN!</Title>}>
      <Ocean t={t} />
      <ChileMap cam={cam} mode="1974" t={t} />
      {pins.map(([c, w], i) => {
        const k = popLite(t, wt(p, w) - 0.1);
        const [x0, y0] = proj(CAP[c][1], CAP[c][2]);
        const X = cam.sx + (x0 - cam.x) * cam.z, Y = cam.sy + (y0 - cam.y) * cam.z;
        const side = i === 1 ? -1 : 1;
        return k > 0 ? (
          <g key={c}>
            <circle cx={X} cy={Y} r={12} fill={RED} stroke="#fff" strokeWidth={4} />
            <g transform={`translate(${X + side * 230} ${Y}) scale(${Math.min(1, k)}) rotate(${side * 3})`}>
              <rect x={-150} y={-46} width={300} height={92} rx={16} fill={PAPER} stroke={INK} strokeWidth={6} />
              <text y={14} textAnchor="middle" fontFamily="'Lilita One', sans-serif" fontSize={40} fill={INK}>{CAP[c][0].toUpperCase()}</text>
            </g>
            <path d={`M ${X + side * 16} ${Y} L ${X + side * 80} ${Y}`} stroke={INK} strokeWidth={4} />
          </g>
        ) : null;
      })}
    </Stage>
  );
};

/* l28 Esas demandas terminarían cambiando el mapa... y desordenando los números. */
const S28: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 3) - 0.1, 9);
  const sh = tw(t, wt(p, 7), wt(p, 8), 0, 1);
  return (
    <Stage bg="#2f6f94" push={0.05} origin={[540, 930]} text={<Title y={300} max={110} k={a} fill={GOLD} rot={-2}>EL MAPA CAMBIARÁ</Title>}>
      <Ocean t={t} />
      <g transform={`translate(${Math.sin(t * 40) * 6 * sh} 0)`}><ChileMap cam={FULL} mode="1974" t={t} labels="roman" labelK={1} /></g>
    </Stage>
  );
};

/* l29 En la segunda parte: las tres regiones que nacieron después... y los territorios lejos del continente. */
const S29: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 1) - 0.1, 9);
  const ks = [wt(p, 5), wt(p, 5) + 0.25, wt(p, 5) + 0.5].map((w) => popLite(t, w - 0.1));
  const isl = usePop(wt(p, 12) - 0.1, 9);
  return (
    <Stage bg="#1d3a52" push={0.04} origin={[540, 930]} text={<Title y={300} max={130} k={a} fill={GOLD} rot={-2}>EN LA PARTE 2</Title>}>
      <Ocean t={t} col="#1d3a52" />
      {ks.map((k, i) => <Badge key={i} x={240 + i * 300} y={640} k={Math.min(1, k)} txt="?" col={i === 1 ? PAPER : GOLD} />)}
      <Card x={340} y={1060} k={isl} w={360} h={340}><IIsland t={t} /></Card>
      <Card x={760} y={1070} k={isl} w={320} h={340}><IPenguin t={t} /></Card>
    </Stage>
  );
};

/* l30 ¿Sabías que Chile no tenía regiones antes de 1974? Cuéntame de qué región eres, y síguenos. */
const S30: React.FC<SP> = (p) => {
  const { t } = useT();
  const a = usePop(wt(p, 13) - 0.1, 9), q = usePop(-0.05, 9);
  const bub = usePop(wt(p, 15) - 0.1, 9), tag = usePop(wt(p, 19) - 0.1, 12);
  return (
    <Stage bg="#2f6f94" push={0.03} origin={[540, 930]} text={
      <g>
        {t < wt(p, 13) - 0.1 && <Title y={300} max={110} k={q} fill={PAPER} rot={-2}>¿LO SABÍAS?</Title>}
        {t >= wt(p, 13) - 0.1 && <Title y={300} max={110} k={a} fill={GOLD} rot={-2}>¿DE QUÉ REGIÓN ERES?</Title>}
        <Bubble x={820} y={1180} k={bub} txt="¡COMENTA!" w={250} fs={56} />
        <Tag k={tag} y={1740} />
      </g>
    }>
      <Ocean t={t} />
      <ChileMap cam={FULL} mode="hoy" t={t} labels="name" labelK={1} />
    </Stage>
  );
};

export const HC10: React.FC = () => <Shell lines={LINES} scenes={[S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30]} duration={HC10_DURATION} />;

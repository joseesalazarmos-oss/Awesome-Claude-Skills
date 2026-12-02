import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, useT } from './lib';

type Word = { w: string; t: number; e: number };
type Line = { id: string; start: number; end: number; words: Word[] };

/** agrupa palabras en bloques cortos (máx. 3, corta tras puntuación) */
const chunks = (lines: Line[], hide: string[]) => {
  const out: { words: Word[]; start: number; end: number }[] = [];
  for (const l of lines) {
    if (hide.includes(l.id)) continue;
    let cur: Word[] = [];
    const flush = () => { if (cur.length) out.push({ words: cur, start: cur[0].t, end: cur[cur.length - 1].e }); cur = []; };
    l.words.forEach((w) => {
      cur.push(w);
      if (cur.length >= 3 || /[.,?!…:]$/.test(w.w)) flush();
    });
    flush();
  }
  // cada bloque se mantiene hasta que empieza el siguiente (máx. +0.6 s)
  return out.map((c, i) => ({ ...c, end: Math.min(c.end + 0.6, i + 1 < out.length ? out[i + 1].start - 0.02 : c.end + 0.6) }));
};

export const Captions: React.FC<{ lines: Line[]; hide: string[] }> = ({ lines, hide }) => {
  const { t } = useT();
  const all = React.useMemo(() => chunks(lines, hide), [lines, hide]);
  const c = all.find((x) => t >= x.start - 0.04 && t < x.end);
  if (!c) return null;
  const inT = t - c.start;
  const s = inT < 0.12 ? 0.85 + (inT / 0.12) * 0.15 : 1;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', top: 1390 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 46px', maxWidth: 940, transform: `scale(${s})` }}>
        {c.words.map((w, i) => {
          const active = t >= w.t - 0.03 && (i === c.words.length - 1 || t < c.words[i + 1].t - 0.03);
          return (
            <span key={i} style={{
              fontFamily: FONT, fontSize: 92, lineHeight: 1.08, color: active ? C.yellow : '#fff',
              WebkitTextStroke: `16px ${C.ink}`, paintOrder: 'stroke fill', textTransform: 'uppercase',
              transform: active ? 'scale(1.06) rotate(-2deg)' : 'none', display: 'inline-block',
              textShadow: '0 8px 0 rgba(0,0,0,0.35)',
            }}>{w.w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

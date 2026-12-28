import React from 'react';
import {useCurrentFrame} from 'remotion';
import {lerp, prog} from '../lib/motion';
import {colors, fontFamily} from '../lib/theme';
import type {PictItem, PictW} from '../data/types2';
import {W, toneColor} from './ui';

/**
 * Silhouette / pictogram stage: solid ink shapes with white cut-outs, dotted connectors, red break marks.
 * Lives inside a glass card so it sits in the same visual system as the other widgets.
 * Every item has `at` (local frame it appears) and can carry extra motion (move, fade, pulse, flow ...).
 */
const INK = colors.ink;
const WHITE = '#FFFFFF';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const txt = (size: number, color: string): React.CSSProperties => ({fontFamily: fontFamily.mono, fontSize: size, letterSpacing: '0.08em', fill: color, fontWeight: 500});

const PersonG: React.FC<{x: number; y: number; s: number; fill: string}> = ({x, y, s, fill}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
    <circle cx={0} cy={-90} r={17} />
    <rect x={-27} y={-68} width={54} height={52} rx={15} />
    <rect x={-19} y={-30} width={16} height={30} rx={6} />
    <rect x={3} y={-30} width={16} height={30} rx={6} />
  </g>
);

const BuildingG: React.FC<{x: number; y: number; w: number; dashed?: boolean}> = ({x, y, w, dashed}) => {
  const k = w / 200;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fill={dashed ? 'none' : INK} stroke={dashed ? INK : 'none'} strokeWidth={dashed ? 4 / k : 0} strokeDasharray={dashed ? '3 10' : undefined} strokeLinecap="round">
      <polygon points="100,0 200,48 0,48" />
      <rect x={4} y={56} width={192} height={16} rx={6} />
      {[26, 66, 106, 146].map((cx) => (
        <rect key={cx} x={cx} y={78} width={30} height={92} rx={4} />
      ))}
      <rect x={-6} y={176} width={212} height={22} rx={8} />
    </g>
  );
};

const DocG: React.FC<{x: number; y: number; w: number; lines: number}> = ({x, y, w, lines}) => {
  const h = w * 1.28;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 12 Q0 0 12 0 H${w - 44} L${w} 44 V${h - 12} Q${w} ${h} ${w - 12} ${h} H12 Q0 ${h} 0 ${h - 12} Z`} fill={INK} />
      <path d={`M${w - 44} 0 V32 Q${w - 44} 44 ${w - 32} 44 H${w}`} fill={WHITE} />
      {Array.from({length: lines}).map((_, i) => (
        <rect key={i} x={w * 0.14} y={h * 0.3 + i * (h * 0.17)} width={i === lines - 1 ? w * 0.42 : w * 0.72} height={Math.max(8, w * 0.07)} rx={w * 0.035} fill={WHITE} />
      ))}
    </g>
  );
};

/** fighter jet seen from above, nose to the right */
const PlaneG: React.FC<{s: number; fill: string}> = ({s, fill}) => (
  <g transform={`scale(${s})`} fill={fill}>
    <path d="M70 0 L28 -9 L8 -12 L-20 -60 L-34 -60 L-24 -10 L-52 -8 L-62 -26 L-72 -26 L-66 0 L-72 26 L-62 26 L-52 8 L-24 10 L-34 60 L-20 60 L8 12 L28 9 Z" />
    <ellipse cx={34} cy={0} rx={13} ry={4.5} fill={WHITE} />
  </g>
);

/** ship seen from the side, bow to the right */
const ShipG: React.FC<{s: number; fill: string}> = ({s, fill}) => (
  <g transform={`scale(${s})`} fill={fill}>
    <path d="M-90 0 H90 L66 34 H-68 Z" />
    <rect x={-46} y={-34} width={50} height={34} rx={4} />
    <rect x={-6} y={-52} width={22} height={52} rx={4} />
    <rect x={28} y={-22} width={26} height={22} rx={3} />
    <rect x={-36} y={-24} width={10} height={10} rx={2} fill={WHITE} />
    <rect x={-20} y={-24} width={10} height={10} rx={2} fill={WHITE} />
  </g>
);

const Dots: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; color: string; arrow?: boolean}> = ({x1, y1, x2, y2, p, color, arrow}) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(2, Math.round(len / 17));
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g fill={color}>
      {Array.from({length: n + 1}).map((_, i) => {
        const u = i / n;
        return u <= p ? <circle key={i} cx={x1 + (x2 - x1) * u} cy={y1 + (y2 - y1) * u} r={3.8} /> : null;
      })}
      {arrow && p > 0.98 && <polygon points="0,-12 22,0 0,12" transform={`translate(${x2} ${y2}) rotate(${ang})`} />}
    </g>
  );
};

const Item: React.FC<{it: PictItem; f: number}> = ({it, f}) => {
  const at = it.at;
  const p = prog(f, at, 16);
  if (p <= 0) return null;
  const tone = toneColor('tone' in it ? it.tone : 'ink');
  switch (it.k) {
    case 'person': {
      const m = it.move ? prog(f, it.move.at, it.move.dur ?? 28) : 0;
      const x = it.move ? lerp(it.x, it.move.x, m) : it.x;
      const y = it.move ? lerp(it.y, it.move.y, m) : it.y;
      return (
        <g opacity={p} transform={`translate(0 ${(1 - p) * 14})`}>
          <PersonG x={x} y={y} s={it.s ?? 1} fill={it.tone ? tone : INK} />
          {it.label && <text x={x} y={y + 38} textAnchor="middle" style={txt(26, colors.muted)}>{it.label}</text>}
        </g>
      );
    }
    case 'building':
      return (
        <g opacity={p * (it.fade ? lerp(1, it.fade.to, prog(f, it.fade.at, it.fade.dur ?? 30)) : 1)} transform={`translate(0 ${(1 - p) * 14})`}>
          <BuildingG x={it.x} y={it.y} w={it.w ?? 200} dashed={it.dashed} />
          {it.label && <text x={it.x + (it.w ?? 200) / 2} y={it.y + (it.w ?? 200) * 1.05} textAnchor="middle" style={txt(26, colors.muted)}>{it.label}</text>}
        </g>
      );
    case 'doc': {
      const m = it.move ? prog(f, it.move.at, it.move.dur ?? 24) : 0;
      const x = it.move ? lerp(it.x, it.move.x, m) : it.x;
      const y = it.move ? lerp(it.y, it.move.y, m) : it.y;
      const w = it.w ?? 150;
      return (
        <g opacity={p} transform={`translate(0 ${(1 - p) * 14})`}>
          <DocG x={x} y={y} w={w} lines={it.lines ?? 3} />
          {it.label && <text x={x + w / 2} y={y + w * 1.28 + 36} textAnchor="middle" style={txt(26, colors.muted)}>{it.label}</text>}
        </g>
      );
    }
    case 'plane': {
      const m = it.move ? prog(f, it.move.at, it.move.dur ?? 40) : 0;
      const x = it.move ? lerp(it.x, it.move.x, m) : it.x;
      const y = it.move ? lerp(it.y, it.move.y, m) : it.y;
      return (
        <g opacity={p} transform={`translate(${x} ${y}) rotate(${it.rot ?? 0})`}>
          <PlaneG s={it.s ?? 1} fill={it.tone ? tone : INK} />
        </g>
      );
    }
    case 'ship': {
      const m = it.move ? prog(f, it.move.at, it.move.dur ?? 40) : 0;
      const x = it.move ? lerp(it.x, it.move.x, m) : it.x;
      const y = it.move ? lerp(it.y, it.move.y, m) : it.y + Math.sin(f / 14) * 3;
      return (
        <g opacity={p} transform={`translate(${x} ${y})`}>
          <ShipG s={it.s ?? 1} fill={it.tone ? tone : INK} />
          {it.label && <text x={0} y={72 * (it.s ?? 1)} textAnchor="middle" style={txt(24, colors.muted)}>{it.label}</text>}
        </g>
      );
    }
    case 'badge': {
      const r = it.r ?? 54;
      const c = it.dashed ? colors.veto : INK;
      const bm = it.move ? prog(f, it.move.at, it.move.dur ?? 36) : 0;
      const bx = it.move ? lerp(it.x, it.move.x, bm) : it.x;
      const by = it.move ? lerp(it.y, it.move.y, bm) : it.y;
      const bs = it.slam ? 1.7 - 0.7 * clamp01((f - at) / 6) : 0.7 + 0.3 * p;
      const bfade = it.fade ? lerp(1, it.fade.to, prog(f, it.fade.at, it.fade.dur ?? 30)) : 1;
      return (
        <g transform={`translate(${bx} ${by}) scale(${bs})`} opacity={(it.slam ? clamp01((f - at) / 3) : p) * bfade}>
          {it.dashed ? (
            <circle r={r} fill={WHITE} stroke={c} strokeWidth={4} strokeDasharray="3 11" strokeLinecap="round" />
          ) : (
            <circle r={r} fill={it.tone ? tone : INK} />
          )}
          {it.pulse && p > 0.99 && <circle r={r + ((f - at) % 36) * 0.9} fill="none" stroke={it.tone ? tone : INK} strokeWidth={3} opacity={1 - ((f - at) % 36) / 36} />}
          <text textAnchor="middle" dominantBaseline="central" y={3} fontFamily={fontFamily.sans} fontWeight={700} fontSize={it.label.length > 1 ? r * 0.62 : r * 0.86} fill={it.dashed ? c : WHITE}>
            {it.label}
          </text>
        </g>
      );
    }
    case 'link': {
      const lp = prog(f, at, it.dur ?? 26);
      const col = it.tone ? tone : colors.muted;
      const ph = (f - at - (it.dur ?? 26)) / 34;
      return (
        <g>
          <Dots x1={it.x1} y1={it.y1} x2={it.x2} y2={it.y2} p={lp} color={col} arrow={it.arrow} />
          {it.flow && lp > 0.98 && [0, 0.5].map((o) => {
            const u = (((ph + o) % 1) + 1) % 1;
            return <circle key={o} cx={it.x1 + (it.x2 - it.x1) * u} cy={it.y1 + (it.y2 - it.y1) * u} r={9} fill={col} />;
          })}
        </g>
      );
    }
    case 'x': {
      const s = it.s ?? 1;
      const q = clamp01((f - at) / 7);
      return (
        <g transform={`translate(${it.x} ${it.y}) scale(${(0.6 + 0.4 * q) * s})`} opacity={q} stroke={colors.veto} strokeWidth={13} strokeLinecap="round">
          <line x1={-26} y1={-26} x2={26} y2={26} />
          <line x1={26} y1={-26} x2={-26} y2={26} />
        </g>
      );
    }
    case 'line': {
      const lp = prog(f, at, 18);
      const fade = it.until !== undefined ? 1 - clamp01((f - it.until) / 8) : 1;
      return (
        <line x1={it.x1} y1={it.y1} x2={it.x1 + (it.x2 - it.x1) * lp} y2={it.y1 + (it.y2 - it.y1) * lp} stroke={it.tone ? tone : INK} strokeWidth={8} strokeLinecap="round" opacity={fade} />
      );
    }
    case 'box': {
      const c = it.tone ? tone : INK;
      const sl = it.slam ? clamp01((f - at) / 6) : p;
      const mv = it.move ? prog(f, it.move.at, it.move.dur ?? 28) : 0;
      const mx = it.move ? lerp(0, it.move.x - it.x, mv) : 0;
      const my = it.move ? lerp(0, it.move.y - it.y, mv) : 0;
      const msc = it.move?.scale !== undefined ? lerp(1, it.move.scale, mv) : 1;
      const sc = (it.slam ? 1.28 - 0.28 * sl : 1) * msc;
      const tl = it.tilt ? prog(f, it.tilt.at, it.tilt.dur ?? 20) * (it.tilt.backAt !== undefined ? 1 - prog(f, it.tilt.backAt, it.tilt.dur ?? 20) : 1) : 0;
      const solid = !it.dashed && !it.white;
      const fs = it.size ?? (it.sub ? 40 : 44);
      const ccx = it.x + it.w / 2;
      const ccy = it.y + it.h / 2;
      return (
        <g opacity={it.slam ? clamp01((f - at) / 3) : p} transform={`translate(${mx} ${my + (it.slam ? 0 : (1 - p) * 14)}) translate(${ccx} ${ccy}) scale(${sc}) translate(${-ccx} ${-ccy}) rotate(${(it.tilt?.deg ?? 0) * tl} ${ccx} ${it.y + it.h}) rotate(${it.rot ?? 0} ${ccx} ${ccy})`}>
          <rect x={it.x} y={it.y} width={it.w} height={it.h} rx={22} fill={solid ? c : WHITE} stroke={c} strokeWidth={solid ? 0 : 4} strokeDasharray={it.dashed ? '3 11' : undefined} strokeLinecap="round" />
          <text x={ccx} y={ccy + (it.sub ? -8 : 2)} textAnchor="middle" dominantBaseline="central" fontFamily={fontFamily.sans} fontWeight={700} fontSize={fs} fill={solid ? WHITE : c}>{it.text}</text>
          {it.sub && <text x={ccx} y={ccy + 34} textAnchor="middle" style={txt(19, solid ? WHITE : c)}>{it.sub}</text>}
        </g>
      );
    }
    case 'orbit': {
      const nr = it.nr ?? 62;
      const stalled = it.redAt !== undefined && f >= it.redAt;
      const ff = stalled ? (it.redAt as number) : f;
      const acc = it.accelAt ?? 1e9;
      const l1 = Math.max(0, Math.min(ff, acc) - it.dotAt) / 30 / it.lapSec;
      const l2 = Math.max(0, ff - acc) / 30 / (it.lapSec2 ?? it.lapSec);
      const ang = -Math.PI / 2 + (l1 + l2) * Math.PI * 2;
      const nodePos = (i: number) => [it.cx + it.r * Math.cos(-Math.PI / 2 + (i * Math.PI) / 2), it.cy + it.r * Math.sin(-Math.PI / 2 + (i * Math.PI) / 2)];
      const z = it.zoom ? prog(f, it.zoom.at, it.zoom.dur ?? 24) : 0;
      const zs = it.zoom ? 1 + (it.zoom.to - 1) * z : 1;
      const [zx, zy] = it.zoom ? nodePos(it.zoom.node) : [it.cx, it.cy];
      const fade = it.until !== undefined ? 1 - clamp01((f - it.until) / 8) : 1;
      const ct = (it.centerTexts ?? []).filter((t) => f >= t.at).pop();
      const cts = ct ? 1.18 - 0.18 * clamp01((f - ct.at) / 6) : 1;
      return (
        <g opacity={fade * p} transform={`translate(${zx} ${zy}) scale(${zs}) translate(${-zx} ${-zy})`}>
          <circle cx={it.cx} cy={it.cy} r={it.r} fill="none" stroke={stalled ? colors.veto : INK} strokeWidth={5} strokeDasharray={stalled ? '16 20' : undefined} strokeLinecap="round" opacity={0.9} />
          {it.nodes.map((lab, i) => {
            const [x, y] = nodePos(i);
            const q = prog(f, at + i * 6, 14);
            const red = stalled && it.redNode === i;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * q})`} opacity={q}>
                <circle r={nr} fill={red ? colors.veto : INK} />
                <text textAnchor="middle" dominantBaseline="central" y={2} fontFamily={fontFamily.sans} fontWeight={700} fontSize={lab.length > 6 ? nr * 0.3 : nr * 0.42} fill={WHITE}>{lab}</text>
              </g>
            );
          })}
          {f >= it.dotAt && <circle cx={it.cx + it.r * Math.cos(ang)} cy={it.cy + it.r * Math.sin(ang)} r={14} fill={stalled ? colors.veto : colors.parl} />}
          {ct && (
            <text x={it.cx} y={it.cy} textAnchor="middle" dominantBaseline="central" fontFamily={fontFamily.display} fontWeight={700} fontSize={Math.round(it.r * 0.3 * cts)} letterSpacing="-0.03em" fill={ct.tone ? toneColor(ct.tone) : INK}>{ct.text}</text>
          )}
        </g>
      );
    }
    case 'coin': {
      const d = it.dur ?? 28;
      const t1 = prog(f, at, d);
      const back = it.backAt !== undefined ? prog(f, it.backAt, d) : 0;
      const px = lerp(lerp(it.x1, it.x2, t1), it.x1, back);
      const py = lerp(lerp(it.y1, it.y2, t1), it.y1, back);
      const hollow = it.hollow || f >= at + d;
      return (
        <g opacity={clamp01((f - at) / 4)}>
          <circle cx={px} cy={py} r={30} fill={hollow ? WHITE : INK} stroke={hollow ? colors.veto : INK} strokeWidth={4} strokeDasharray={hollow ? '3 9' : undefined} strokeLinecap="round" />
          <text x={px} y={py + 2} textAnchor="middle" dominantBaseline="central" fontFamily={fontFamily.sans} fontWeight={700} fontSize={30} fill={hollow ? colors.veto : WHITE}>$</text>
          {it.label && hollow && <text x={px} y={py - 46} textAnchor="middle" style={txt(22, colors.veto)}>{it.label}</text>}
        </g>
      );
    }
    case 'bar': {
      const d = it.dur ?? 20;
      let hh = it.h * prog(f, at, d);
      if (it.anim) {
        const st = it.anim.steps ?? 4;
        const a = clamp01((f - it.anim.at) / (it.anim.dur ?? 30));
        const q = st > 0 ? Math.floor(a * st + 0.001) / st : a;
        hh = it.h * prog(f, at, d) * lerp(1, it.anim.to, q);
      }
      return (
        <g opacity={clamp01((f - at) / 4)}>
          <rect x={it.x - it.w / 2} y={it.y - hh} width={it.w} height={hh} rx={14} fill={it.tone ? tone : INK} />
          {it.label && <text x={it.x} y={it.y + 36} textAnchor="middle" style={txt(24, colors.muted)}>{it.label}</text>}
        </g>
      );
    }
    case 'bolt': {
      const red = it.redAt !== undefined && f >= it.redAt;
      const o = red ? 1 : 0.35 + 0.65 * Math.abs(Math.sin(f / 2.4));
      return (
        <g transform={`translate(${it.x} ${it.y}) scale(${(it.s ?? 1) * (0.8 + 0.2 * p)})`} opacity={o * p}>
          <path d="M6,-90 L-46,6 L-8,6 L-26,92 L50,-18 L8,-18 Z" fill={red ? colors.veto : INK} />
        </g>
      );
    }
    case 'graph': {
      const up: [number, number][] = [[0, 0.95], [0.12, 0.88], [0.25, 0.8], [0.38, 0.62], [0.5, 0.5], [0.62, 0.36], [0.74, 0.2], [0.86, 0.06]];
      const down: [number, number][] = [[0.86, 0.06], [0.93, 0.5], [1, 0.97]];
      const part = (pts: [number, number][], q: number) => {
        const segs = pts.slice(1).map((pt, i) => Math.hypot(pt[0] - pts[i][0], pt[1] - pts[i][1]));
        const tot = segs.reduce((a, b) => a + b, 0);
        let acc = 0;
        const out: [number, number][] = [pts[0]];
        for (let i = 0; i < segs.length; i++) {
          if (acc + segs[i] <= q * tot) { out.push(pts[i + 1]); acc += segs[i]; } else {
            const u = (q * tot - acc) / segs[i];
            out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]);
            break;
          }
        }
        return out.map(([a, b]) => `${it.x + a * it.w},${it.y + b * it.h}`).join(' ');
      };
      const q1 = prog(f, at, it.dur ?? 60);
      if (it.down) {
        const dn: [number, number][] = [[0, 0.05], [0.2, 0.18], [0.4, 0.4], [0.6, 0.55], [0.8, 0.8], [1, 0.97]];
        return (
          <g>
            <line x1={it.x} y1={it.y + it.h} x2={it.x + it.w} y2={it.y + it.h} stroke={colors.muted} strokeWidth={3} strokeLinecap="round" />
            <polyline points={part(dn, q1)} fill="none" stroke={colors.veto} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      }
      const q2 = it.dropAt !== undefined ? clamp01((f - it.dropAt) / 8) : 0;
      return (
        <g>
          <line x1={it.x} y1={it.y + it.h} x2={it.x + it.w} y2={it.y + it.h} stroke={colors.muted} strokeWidth={3} strokeLinecap="round" />
          <polyline points={part(up, q1)} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          {q2 > 0 && <polyline points={part(down, q2)} fill="none" stroke={colors.veto} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
        </g>
      );
    }
    case 'shape': {
      const c = it.tone ? tone : INK;
      return (
        <polygon points={it.pts.map((q) => q.join(',')).join(' ')} fill={c} fillOpacity={0.12 * p} stroke={c} strokeWidth={5} strokeLinejoin="round" strokeDasharray={it.dashed ? '3 11' : undefined} strokeLinecap="round" opacity={p} />
      );
    }
    case 'label':
      return (
        <text x={it.x} y={it.y + (1 - p) * 10} textAnchor="middle" opacity={p} style={txt(it.size ?? 26, it.color ?? (it.tone ? tone : colors.muted))}>
          {it.text}
        </text>
      );
    case 'scale': {
      const w = it.w ?? 600;
      const tilt = prog(f, it.tiltAt ?? at, 30);
      const ang = lerp(-9, 0, tilt) + Math.sin(f / 9) * 1.1 * prog(f, (it.tiltAt ?? at) + 20, 20);
      const cx = it.x;
      const top = it.y;
      const half = w / 2;
      return (
        <g opacity={p}>
          <rect x={cx - 8} y={top} width={16} height={330} rx={6} fill={INK} />
          <rect x={cx - 90} y={top + 322} width={180} height={20} rx={10} fill={INK} />
          <g transform={`rotate(${ang} ${cx} ${top + 4})`}>
            <rect x={cx - half} y={top - 3} width={w} height={14} rx={7} fill={INK} />
            <circle cx={cx} cy={top + 4} r={15} fill={INK} />
            {[-half, half].map((dx, i) => {
              const px = cx + dx;
              return (
                <g key={i} transform={`rotate(${-ang} ${px} ${top + 4})`}>
                  <Dots x1={px - 70} y1={top + 110} x2={px} y2={top + 8} p={1} color={INK} />
                  <Dots x1={px + 70} y1={top + 110} x2={px} y2={top + 8} p={1} color={INK} />
                  <path d={`M${px - 100} ${top + 110} H${px + 100} Q${px + 100} ${top + 180} ${px} ${top + 180} Q${px - 100} ${top + 180} ${px - 100} ${top + 110} Z`} fill={INK} />
                  <text x={px} y={top + 228} textAnchor="middle" style={txt(22, colors.muted)}>{i === 0 ? it.leftLabel : it.rightLabel}</text>
                </g>
              );
            })}
          </g>
        </g>
      );
    }
    default:
      return null;
  }
};

export const Pict: React.FC<{w: PictW}> = ({w}) => {
  const f = useCurrentFrame();
  const H = w.height ?? 420;
  const appear = prog(f, Math.max(0, w.at - 4), 14);
  return (
    <div className="glass" style={{width: W, height: H, position: 'relative', borderRadius: 28, opacity: appear, transform: `translateY(${(1 - appear) * 16}px)`, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        {w.items.map((it, i) => (
          <Item key={i} it={it} f={f} />
        ))}
      </svg>
    </div>
  );
};

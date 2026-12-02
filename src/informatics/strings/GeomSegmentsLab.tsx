import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import GeomBoard, { Drag } from './GeomBoard';
import { segments, sign, type P, type SegmentVerdict, px } from './geomMath';

const COLS = 12;
const ROWS = 8;
type Four = [P, P, P, P];
const PRESETS: { name: string; pts: Four }[] = [
  { name: 'пресичат се', pts: [{ x: 1, y: 2 }, { x: 10, y: 6 }, { x: 3, y: 7 }, { x: 8, y: 1 }] },
  { name: 'разминават се', pts: [{ x: 1, y: 2 }, { x: 6, y: 4 }, { x: 8, y: 7 }, { x: 10, y: 1 }] },
  { name: 'допират се', pts: [{ x: 1, y: 1 }, { x: 9, y: 5 }, { x: 5, y: 3 }, { x: 4, y: 7 }] },
  { name: 'на една права', pts: [{ x: 1, y: 2 }, { x: 5, y: 4 }, { x: 7, y: 5 }, { x: 11, y: 7 }] },
];
const minus = (v: number) => String(v).replace('-', '−');

const VERDICT: Record<SegmentVerdict, [string, 'emerald' | 'rose' | 'amber']> = {
  cross: ['C и D са от различни страни на AB, а A и B – от различни страни на CD. Отсечките се пресичат.', 'emerald'],
  touch: ['Едно от произведенията е нула и съответният край лежи върху другата отсечка. Отсечките се допират – имат обща точка.', 'amber'],
  overlap: ['И четирите произведения са нула: всичко е на една права. Отсечките имат обща част – това се вижда от координатите на краищата им.', 'amber'],
  'collinear-apart': ['И четирите произведения са нула: всичко е на една права, но отсечките не се застъпват. Общи точки няма.', 'rose'],
  apart: ['Поне едната двойка краища е от една и съща страна на другата отсечка. Отсечките нямат обща точка.', 'rose'],
};

/** Две отсечки с влачещи се краища: четирите ориентации и изводът дали се пресичат. */
export default function GeomSegmentsLab() {
  const [pts, setPts] = useState<Four>(PRESETS[0].pts);
  const [a, b, c, d] = pts;
  const set = (i: number) => (p: P) => setPts(old => old.map((q, k) => (k === i ? p : q)) as Four);
  const r = segments(a, b, c, d);
  const [A, B, C, D] = pts.map(p => px(p, ROWS));
  const [text, tone] = VERDICT[r.verdict];
  const rows: [string, number, string][] = [
    ['AB × AC', r.d1, 'C спрямо AB'],
    ['AB × AD', r.d2, 'D спрямо AB'],
    ['CD × CA', r.d3, 'A спрямо CD'],
    ['CD × CB', r.d4, 'B спрямо CD'],
  ];

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GeomBoard cols={COLS} rows={ROWS}>
        <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} className="stroke-blue-500" strokeWidth="3" strokeLinecap="round" />
        <line x1={C.x} y1={C.y} x2={D.x} y2={D.y} className="stroke-violet-500" strokeWidth="3" strokeLinecap="round" />
        <Drag p={a} name="A" tone="blue" cols={COLS} rows={ROWS} onMove={set(0)} />
        <Drag p={b} name="B" tone="blue" cols={COLS} rows={ROWS} onMove={set(1)} />
        <Drag p={c} name="C" tone="violet" cols={COLS} rows={ROWS} onMove={set(2)} />
        <Drag p={d} name="D" tone="violet" cols={COLS} rows={ROWS} onMove={set(3)} />
      </GeomBoard>
      <div className="mt-3 grid grid-cols-2 gap-2 max-w-md mx-auto">
        {rows.map(([name, v, what]) => (
          <div key={name} className="rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 px-2.5 py-1.5 text-center">
            <p className="font-mono text-sm text-gray-900 dark:text-gray-100">
              {name} = <span className={`font-bold ${v > 0 ? 'text-emerald-600 dark:text-emerald-400' : v < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'}`}>{minus(v)}</span>
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {what}: {sign(v) > 0 ? 'вляво' : sign(v) < 0 ? 'вдясно' : 'на правата'}
            </p>
          </div>
        ))}
      </div>
      <Note tone={tone}>{text}</Note>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p.name} onClick={() => setPts(p.pts)}>
            {p.name}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-3">💡 Влачи краищата. Първите две числа трябва да са с различен знак, последните две – също.</p>
    </div>
  );
}

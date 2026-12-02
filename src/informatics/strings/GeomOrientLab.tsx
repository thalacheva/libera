import { useState } from 'react';
import { Buttons, DiagramButton, Formula, Note, Readout } from '~/geometry/diagram';
import GeomBoard, { Drag } from './GeomBoard';
import { cross, type P, px } from './geomMath';

const COLS = 12;
const ROWS = 8;
const START: [P, P, P] = [
  { x: 2, y: 2 },
  { x: 8, y: 3 },
  { x: 5, y: 7 },
];
const minus = (v: number) => String(v).replace('-', '−');
const par = (v: number) => (v < 0 ? `(${minus(v)})` : String(v));
const half = (v: number) => (v / 2).toLocaleString('bg-BG', { maximumFractionDigits: 1, useGrouping: false });

/** Стрелка от a към b в координати на чертежа. */
function Arrow({ a, b, className }: { a: { x: number; y: number }; b: { x: number; y: number }; className: string }) {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < 1) return null;
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  const tip = { x: b.x - ux * 9, y: b.y - uy * 9 };
  return (
    <g className={className}>
      <line x1={a.x} y1={a.y} x2={tip.x - ux * 8} y2={tip.y - uy * 8} strokeWidth="2.5" strokeLinecap="round" />
      <polygon points={`${tip.x},${tip.y} ${tip.x - ux * 11 - uy * 5},${tip.y - uy * 11 + ux * 5} ${tip.x - ux * 11 + uy * 5},${tip.y - uy * 11 - ux * 5}`} stroke="none" />
    </g>
  );
}

/** Три точки по възлите на мрежата: косото произведение на AB и AC, знакът му и лицето на триъгълника. */
export default function GeomOrientLab() {
  const [[a, b, c], setPts] = useState(START);
  const set = (i: number) => (p: P) => setPts(old => old.map((q, k) => (k === i ? p : q)) as [P, P, P]);
  const u = { x: b.x - a.x, y: b.y - a.y };
  const v = { x: c.x - a.x, y: c.y - a.y };
  const t = cross(a, b, c);
  const [A, B, C] = [a, b, c].map(p => px(p, ROWS));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GeomBoard cols={COLS} rows={ROWS}>
        <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} className={t > 0 ? 'fill-emerald-500/15' : t < 0 ? 'fill-rose-500/15' : 'fill-none'} />
        <line x1={B.x} y1={B.y} x2={C.x} y2={C.y} className="stroke-gray-400 dark:stroke-gray-500" strokeWidth="1.5" strokeDasharray="5 4" />
        <Arrow a={A} b={B} className="stroke-blue-500 fill-blue-500" />
        <Arrow a={A} b={C} className="stroke-violet-500 fill-violet-500" />
        <Drag p={a} name="A" tone="gray" cols={COLS} rows={ROWS} onMove={set(0)} />
        <Drag p={b} name="B" tone="blue" cols={COLS} rows={ROWS} onMove={set(1)} />
        <Drag p={c} name="C" tone="violet" cols={COLS} rows={ROWS} onMove={set(2)} />
      </GeomBoard>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'AB', value: `(${minus(u.x)}; ${minus(u.y)})`, tone: 'blue' },
            { label: 'AC', value: `(${minus(v.x)}; ${minus(v.y)})`, tone: 'violet' },
            { label: 'лице', value: half(Math.abs(t)) },
          ]}
        />
      </div>
      <Formula>
        AB × AC = {par(u.x)}·{par(v.y)} − {par(u.y)}·{par(v.x)} = {minus(t)}
      </Formula>
      <Note tone={t > 0 ? 'emerald' : t < 0 ? 'rose' : 'amber'}>
        {t > 0
          ? 'Произведението е положително: по пътя A → B → C завиваш наляво. Точката C е вляво от правата AB.'
          : t < 0
            ? 'Произведението е отрицателно: по пътя A → B → C завиваш надясно. Точката C е вдясно от правата AB.'
            : 'Произведението е нула: трите точки са на една права и триъгълник няма.'}
      </Note>
      <Buttons>
        <DiagramButton onClick={() => setPts([a, c, b])}>размени B и C</DiagramButton>
        <DiagramButton onClick={() => setPts(START)}>отначало</DiagramButton>
      </Buttons>
      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-3">💡 Влачи точките. Опитай да сложиш C точно на правата AB и виж какво става със знака, когато я прекосиш.</p>
    </div>
  );
}

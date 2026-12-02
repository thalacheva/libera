import { useMemo, useState } from 'react';
import ArrayView from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import GeomBoard, { PointName } from './GeomBoard';
import { hullFrames, type P, px } from './geomMath';

const COLS = 12;
const ROWS = 8;
const MAX = 12;
const LETTERS = 'ABCDEFGHIJKL';
const START: P[] = [
  { x: 1, y: 3 },
  { x: 3, y: 6 },
  { x: 4, y: 1 },
  { x: 5, y: 4 },
  { x: 7, y: 7 },
  { x: 8, y: 3 },
  { x: 9, y: 5 },
  { x: 11, y: 2 },
  { x: 6, y: 2 },
];

function randomPoints() {
  const used = new Set<string>();
  const pts: P[] = [];
  while (pts.length < 10) {
    const p = { x: Math.floor(Math.random() * (COLS + 1)), y: Math.floor(Math.random() * (ROWS + 1)) };
    const key = `${p.x},${p.y}`;
    if (!used.has(key)) {
      used.add(key);
      pts.push(p);
    }
  }
  return pts;
}

/** Изпъкнала обвивка с алгоритъма на Андрю: точки се слагат и махат с докосване, стекът и завоите – стъпка по стъпка. */
export default function GeomHullLab() {
  const [pts, setPts] = useState<P[]>(START);
  const [k, setK] = useState(0);
  const names = pts.map((_, i) => LETTERS[i]);
  const frames = useMemo(() => hullFrames(pts, pts.map((_, i) => LETTERS[i])), [pts]);
  const f = frames[Math.min(k, frames.length - 1)];
  const started = k > 0;
  const done = f.phase === 'done';

  const change = (next: P[]) => {
    setPts(next);
    setK(0);
  };
  const tap = (p: P) => {
    const i = pts.findIndex(q => q.x === p.x && q.y === p.y);
    if (i >= 0) change(pts.filter((_, j) => j !== i));
    else if (pts.length < MAX) change([...pts, p]);
  };

  const path = (ids: number[]) => ids.map(i => px(pts[i], ROWS)).map(q => `${q.x},${q.y}`).join(' ');
  const hull = done && pts.length >= 3 ? [...f.lower.slice(0, -1), ...f.stack.slice(0, -1)] : [];
  const onHull = new Set(done ? (pts.length >= 3 ? hull : f.stack) : [...f.lower, ...f.stack]);
  const cur = f.current !== null && f.stack.length > 0 && f.stack[f.stack.length - 1] !== f.current ? f.current : null;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GeomBoard cols={COLS} rows={ROWS} onTap={tap}>
        <g className="pointer-events-none">
          {hull.length > 0 && <polygon points={path(hull)} className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="2.5" strokeLinejoin="round" />}
          {!done && f.phase === 'upper' && <polyline points={path(f.lower)} className="fill-none stroke-emerald-500" strokeWidth="2.5" strokeLinejoin="round" />}
          {!done && started && f.current !== null && <polyline points={path(f.stack)} className="fill-none stroke-lime-600 dark:stroke-lime-400" strokeWidth="2.5" strokeLinejoin="round" />}
          {!done && f.current === null && f.phase === 'lower' && started && <polyline points={path(f.stack)} className="fill-none stroke-emerald-500" strokeWidth="2.5" strokeLinejoin="round" />}
          {cur !== null && (
            <line
              x1={px(pts[f.stack[f.stack.length - 1]], ROWS).x}
              y1={px(pts[f.stack[f.stack.length - 1]], ROWS).y}
              x2={px(pts[cur], ROWS).x}
              y2={px(pts[cur], ROWS).y}
              className="stroke-amber-500"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          )}
          {f.popped !== null && cur !== null && f.stack.length > 0 && (
            <polyline points={path([f.stack[f.stack.length - 1], f.popped, cur])} className="fill-none stroke-rose-400" strokeWidth="1.5" strokeDasharray="3 4" />
          )}
          {pts.map((p, i) => {
            const q = px(p, ROWS);
            const cls = i === f.popped ? 'fill-rose-500' : i === f.current ? 'fill-amber-500' : onHull.has(i) && started ? (done || (f.phase === 'upper' && f.lower.includes(i)) ? 'fill-emerald-500' : 'fill-lime-600') : 'fill-gray-500';
            return (
              <g key={i}>
                <circle cx={q.x} cy={q.y} r="6.5" className={`${cls} stroke-white dark:stroke-gray-800`} strokeWidth="2" />
                <PointName p={p} rows={ROWS} name={names[i]} dim={done && !onHull.has(i)} />
              </g>
            );
          })}
        </g>
      </GeomBoard>
      <div className="mt-2">
        <p className="mb-1 text-center text-xs text-gray-500 dark:text-gray-400">стек на веригата (върхът е вдясно)</p>
        <ArrayView values={f.stack.length ? f.stack.map(i => names[i]) : ['–']} indices={false} marks={f.stack.length ? { [f.stack.length - 1]: f.current !== null && f.popped === null ? 'active' : 'compare' } : {}} />
      </div>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'точки', value: pts.length },
            { label: 'проверки на завой', value: f.tests },
            { label: 'изхвърлени', value: f.pops, tone: 'rose' },
            ...(done ? [{ label: 'върхове на обвивката', value: pts.length >= 3 ? hull.length : f.stack.length, tone: 'emerald' as const }] : []),
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : f.popped !== null ? 'rose' : 'amber'}>{f.note}</Note>
      <Buttons>
        <DiagramButton onClick={() => setK(Math.min(k + 1, frames.length - 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setK(frames.length - 1)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => change(randomPoints())}>случайни точки</DiagramButton>
      </Buttons>
      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-3">💡 Докосни възел от мрежата, за да сложиш точка (най-много {MAX}), или точка – за да я махнеш. После натискай „стъпка“.</p>
    </div>
  );
}

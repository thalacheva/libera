import { useMemo, useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView, { type GraphEdge, type GraphNode } from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { dijkstraFrames, fmt, INF, pathTo } from './pathSteps';

const NODES: GraphNode[] = [
  { id: 'A', x: 26, y: 112 },
  { id: 'B', x: 96, y: 36 },
  { id: 'C', x: 96, y: 188 },
  { id: 'D', x: 170, y: 104 },
  { id: 'E', x: 244, y: 36 },
  { id: 'F', x: 244, y: 188 },
  { id: 'G', x: 314, y: 112 },
  { id: 'H', x: 170, y: 196 },
];
const EDGES: GraphEdge[] = [
  { a: 'A', b: 'B', w: 4 },
  { a: 'A', b: 'C', w: 2 },
  { a: 'B', b: 'C', w: 1 },
  { a: 'B', b: 'D', w: 5 },
  { a: 'C', b: 'D', w: 8 },
  { a: 'C', b: 'H', w: 10 },
  { a: 'B', b: 'E', w: 10 },
  { a: 'D', b: 'E', w: 3 },
  { a: 'D', b: 'H', w: 2 },
  { a: 'E', b: 'G', w: 4 },
  { a: 'H', b: 'F', w: 3 },
  { a: 'F', b: 'G', w: 1 },
  { a: 'D', b: 'F', w: 6 },
];
const IDS = NODES.map(n => n.id);
/** Къде да стои етикетът с разстоянието спрямо върха, за да не ляга върху ребро. */
const TAG: Record<string, [number, number]> = { A: [0, -19], B: [0, -19], C: [0, 28], D: [25, 5], E: [0, -19], F: [0, 28], G: [0, -19], H: [0, 28] };

/** Алгоритъмът на Дейкстра стъпка по стъпка: етикети с разстоянията, окончателни върхове, опашката и накрая дървото на най-късите пътища. */
export default function PathDijkstraLab() {
  const [start, setStart] = useState('A');
  const [k, setK] = useState(0);
  const [target, setTarget] = useState<string | null>(null);

  const frames = useMemo(() => dijkstraFrames(IDS, EDGES, start), [start]);
  const last = frames.length - 1;
  const frame = frames[Math.min(k, last)];
  const finished = k >= last;

  const path = finished && target ? pathTo(frame.prev, start, target) : [];
  const onPath = (e: GraphEdge) => path.some((v, i) => i > 0 && ((path[i - 1] === e.a && v === e.b) || (path[i - 1] === e.b && v === e.a)));
  const inTree = (e: GraphEdge) => (frame.prev[e.a] === e.b && frame.done.includes(e.a)) || (frame.prev[e.b] === e.a && frame.done.includes(e.b));

  const nodeMarks: Record<string, CellMark> = {};
  for (const id of IDS) {
    if (path.includes(id)) nodeMarks[id] = 'found';
    else if (id === frame.current) nodeMarks[id] = 'active';
    else if (frame.done.includes(id)) nodeMarks[id] = 'done';
    else if (frame.dist[id] < INF) nodeMarks[id] = 'compare';
  }
  const edgeMarks: Record<number, CellMark> = {};
  EDGES.forEach((e, i) => {
    if (path.length && onPath(e)) edgeMarks[i] = 'found';
    else if (frame.improved.includes(i)) edgeMarks[i] = 'compare';
    else if (inTree(e)) edgeMarks[i] = 'done';
    else if (finished) edgeMarks[i] = 'dim';
  });

  const pick = (id: string) => {
    if (k === 0) {
      setStart(id);
      setTarget(null);
    } else if (finished) setTarget(id === target || id === start ? null : id);
  };
  const restart = () => {
    setK(0);
    setTarget(null);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView nodes={NODES} edges={EDGES} nodeMarks={nodeMarks} edgeMarks={edgeMarks} picked={k === 0 ? start : target} onPickNode={k === 0 || finished ? pick : undefined} height={232} label="Претеглен граф с осем върха">
        {NODES.map(n => (
          <text key={n.id} x={n.x + TAG[n.id][0]} y={n.y + TAG[n.id][1]} fontSize="11" textAnchor="middle" className={`font-mono font-bold pointer-events-none ${frame.done.includes(n.id) ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-amber-700 dark:fill-amber-300'}`}>
            {fmt(frame.dist[n.id])}
          </text>
        ))}
      </GraphView>

      <p className="mt-2 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">приоритетната опашка (разстояние, връх) – най-малкият запис е отляво</p>
      <div className="mt-1 flex min-h-8 flex-wrap justify-center gap-1.5">
        {frame.queue.length === 0 ? (
          <span className="font-mono text-sm text-gray-500 dark:text-gray-400">празна</span>
        ) : (
          frame.queue.map((q, i) => (
            <span
              key={i}
              className={`rounded border px-1.5 py-0.5 font-mono text-xs sm:text-sm ${
                q.stale
                  ? 'border-gray-200 text-gray-400 line-through dark:border-gray-700 dark:text-gray-500'
                  : i === 0
                    ? 'border-lime-600 bg-lime-100 text-lime-950 dark:bg-lime-500/25 dark:text-lime-100'
                    : 'border-amber-400 bg-amber-50 text-amber-950 dark:bg-amber-500/15 dark:text-amber-100'
              }`}
            >
              ({q.d}, {q.id})
            </span>
          ))
        )}
      </div>

      <Buttons>
        <DiagramButton onClick={() => setK(Math.min(last, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setK(last)}>до края</DiagramButton>
        <DiagramButton onClick={restart}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={
            path.length
              ? [
                  { label: `път до ${target}`, value: path.join(' → ') },
                  { label: 'дължина', value: frame.dist[target!] },
                ]
              : [
                  { label: 'начало', value: start },
                  { label: 'окончателни', value: `${frame.done.length} от ${IDS.length}` },
                  { label: 'проверени ребра', value: frame.relaxations },
                ]
          }
        />
      </div>
      <Note tone={finished ? 'emerald' : 'amber'}>
        {k === 0 ? `Докосни връх, за да го избереш за начало (сега е ${start}), и натискай „стъпка“. Числото до всеки връх е най-доброто известно разстояние до него.` : path.length ? `Пътят се чете отзад напред по предшествениците: от ${target} назад до ${start}.` : frame.note}
      </Note>
    </div>
  );
}

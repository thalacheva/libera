import { useMemo, useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { kruskalFrames, MST_EDGES, MST_NODES, sortedEdges } from './mstSteps';

const COLORS: CellMark[] = ['found', 'pivot', 'compare', 'swap'];

/** Крускал стъпка по стъпка: подреденият списък на ребрата, приети и пропуснати, компонентите в цветове. */
export default function MstKruskalLab() {
  const frames = useMemo(() => kruskalFrames(MST_NODES, MST_EDGES), []);
  const order = useMemo(() => sortedEdges(MST_EDGES), []);
  const [k, setK] = useState(0);
  const f = frames[k];

  // компонентите с поне два върха получават цвят; самотните върхове остават бели
  const reps = [...new Set(Object.values(f.comp))].filter(r => Object.values(f.comp).filter(x => x === r).length > 1).sort();
  const nodeMarks: Record<string, CellMark | undefined> = {};
  for (const n of MST_NODES) {
    const at = reps.indexOf(f.comp[n.id]);
    nodeMarks[n.id] = f.done ? 'done' : at >= 0 ? COLORS[at % COLORS.length] : undefined;
  }
  const edgeMarks: Record<number, CellMark | undefined> = {};
  for (const i of f.accepted) edgeMarks[i] = 'done';
  for (const i of f.rejected) edgeMarks[i] = 'dim';
  if (f.current !== null && !f.done) edgeMarks[f.current] = f.accepted.includes(f.current) ? 'active' : 'swap';
  if (f.done) MST_EDGES.forEach((_, i) => (edgeMarks[i] = f.accepted.includes(i) ? 'done' : 'dim'));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView nodes={MST_NODES} edges={MST_EDGES} nodeMarks={nodeMarks} edgeMarks={edgeMarks} label="Претеглен граф с осем върха – алгоритъм на Крускал" />
      <div className="mx-auto mt-2 flex max-w-md flex-wrap justify-center gap-1">
        {order.map((i, pos) => {
          const e = MST_EDGES[i];
          const state = f.accepted.includes(i) ? 'in' : f.rejected.includes(i) ? 'out' : 'wait';
          const cls =
            state === 'in'
              ? 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100'
              : state === 'out'
                ? 'border-gray-200 bg-gray-50 text-gray-400 line-through dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-500'
                : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100';
          return (
            <span key={i} className={`rounded border-2 px-1.5 py-0.5 font-mono text-xs font-bold ${cls} ${f.current === i ? 'ring-2 ring-lime-500' : ''} ${f.done && pos >= f.seen ? 'opacity-50' : ''}`}>
              {e.a}–{e.b} {e.w}
            </span>
          );
        })}
      </div>
      <Buttons>
        <DiagramButton onClick={() => setK(Math.min(k + 1, frames.length - 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setK(frames.length - 1)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'разгледани ребра', value: f.seen },
            { label: 'приети', value: `${f.accepted.length} от ${MST_NODES.length - 1}` },
            { label: 'пропуснати', value: f.rejected.length },
            { label: 'компоненти', value: new Set(Object.values(f.comp)).size },
            { label: 'общо тегло', value: f.total },
          ]}
        />
      </div>
      <Note tone={f.done ? 'emerald' : 'amber'}>{f.note}</Note>
    </div>
  );
}

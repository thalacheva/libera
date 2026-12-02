import { useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView, { type GraphEdge, type GraphNode } from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { floydSteps, fmt, INF } from './pathSteps';

const NODES: GraphNode[] = [
  { id: 'A', x: 170, y: 24 },
  { id: 'B', x: 296, y: 62 },
  { id: 'C', x: 244, y: 176 },
  { id: 'D', x: 96, y: 176 },
  { id: 'E', x: 44, y: 62 },
];
const EDGES: GraphEdge[] = [
  { a: 'A', b: 'B', w: 4 },
  { a: 'A', b: 'C', w: 9 },
  { a: 'B', b: 'C', w: 3 },
  { a: 'C', b: 'D', w: 2 },
  { a: 'D', b: 'A', w: 5 },
  { a: 'B', b: 'E', w: 8 },
  { a: 'D', b: 'E', w: 1 },
  { a: 'E', b: 'B', w: 2 },
  { a: 'E', b: 'A', w: 7 },
];
const IDS = NODES.map(n => n.id);
const N = IDS.length;
const STEPS = floydSteps(
  N,
  EDGES.map(e => ({ a: IDS.indexOf(e.a), b: IDS.indexOf(e.b), w: e.w ?? 1 })),
);

/** Флойд–Уоршал върху 5 върха: на всяка стъпка се разрешава още един междинен връх и подобрените клетки в матрицата светват. */
export default function PathFloydLab() {
  const [k, setK] = useState(0);
  const [cell, setCell] = useState<[number, number] | null>(null);
  const step = STEPS[k];
  const mid = k - 1; // върхът, добавен на тази стъпка
  const before = k > 0 ? STEPS[k - 1].d : null;
  const improvedKey = new Set(step.improved.map(([i, j]) => `${i},${j}`));
  const total = STEPS.slice(1, k + 1).reduce((s, st) => s + st.improved.length, 0);

  const go = (v: number) => {
    setK(v);
    setCell(null);
  };

  const nodeMarks: Record<string, CellMark> = {};
  IDS.forEach((id, i) => {
    if (i === mid) nodeMarks[id] = 'pivot';
    else if (i < mid) nodeMarks[id] = 'done';
  });
  if (cell) {
    nodeMarks[IDS[cell[0]]] = 'active';
    nodeMarks[IDS[cell[1]]] = 'active';
  }

  let detail: { label: string; value: string }[] | null = null;
  if (cell && before && mid >= 0) {
    const [i, j] = cell;
    const via = before[i][mid] + before[mid][j];
    detail = [
      { label: `досега ${IDS[i]} → ${IDS[j]}`, value: fmt(before[i][j]) },
      { label: `през ${IDS[mid]}`, value: `${fmt(before[i][mid])} + ${fmt(before[mid][j])} = ${fmt(via)}` },
      { label: 'остава', value: fmt(Math.min(before[i][j], via)) },
    ];
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="grid items-center gap-3 sm:grid-cols-2">
        <GraphView nodes={NODES} edges={EDGES} directed nodeMarks={nodeMarks} height={200} label="Насочен претеглен граф с пет върха" />
        <div className="mx-auto w-full max-w-xs">
          <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">най-къс път от реда към стълба</p>
          <div className="grid select-none gap-1" style={{ gridTemplateColumns: `repeat(${N + 1}, minmax(0, 1fr))` }}>
            <span />
            {IDS.map((id, j) => (
              <span key={id} className={`text-center font-mono text-sm font-bold ${j === mid ? 'text-violet-600 dark:text-violet-300' : 'text-gray-500 dark:text-gray-400'}`}>
                {id}
              </span>
            ))}
            {IDS.map((id, i) => [
              <span key={`h${id}`} className={`flex items-center justify-center font-mono text-sm font-bold ${i === mid ? 'text-violet-600 dark:text-violet-300' : 'text-gray-500 dark:text-gray-400'}`}>
                {id}
              </span>,
              ...IDS.map((_, j) => {
                const improved = improvedKey.has(`${i},${j}`);
                const picked = cell !== null && cell[0] === i && cell[1] === j;
                const cross = k > 0 && (i === mid || j === mid);
                return (
                  <button
                    key={`${i},${j}`}
                    onClick={() => setCell(picked || i === j ? null : [i, j])}
                    className={`h-9 rounded border-2 font-mono text-sm font-bold ${picked ? 'ring-2 ring-lime-500' : ''} ${
                      improved
                        ? 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100'
                        : cross
                          ? 'border-violet-300 bg-violet-50 text-violet-950 dark:border-violet-500/50 dark:bg-violet-500/15 dark:text-violet-100'
                          : i === j
                            ? 'border-gray-200 bg-gray-50 text-gray-400 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-500'
                            : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100'
                    }`}
                  >
                    {fmt(step.d[i][j])}
                  </button>
                );
              }),
            ])}
          </div>
        </div>
      </div>

      <Buttons>
        <DiagramButton onClick={() => go(Math.min(N, k + 1))}>{k < N ? `разреши междинен връх ${IDS[k]}` : 'готово'}</DiagramButton>
        <DiagramButton onClick={() => go(N)}>до края</DiagramButton>
        <DiagramButton onClick={() => go(0)}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={
            detail ?? [
              { label: 'разрешени междинни', value: k === 0 ? 'няма' : IDS.slice(0, k).join(', ') },
              { label: 'подобрени на тази стъпка', value: step.improved.length },
              { label: 'общо подобрения', value: total },
              { label: 'клетки с ∞', value: step.d.flat().filter(v => v === INF).length },
            ]
          }
        />
      </div>
      <Note tone={k === N ? 'emerald' : 'amber'}>
        {k === 0
          ? 'Начало: в матрицата са само преките ребра, всичко останало е ∞. Натисни бутона, за да разрешиш пътищата да минават през A.'
          : cell
            ? `Клетката ${IDS[cell[0]]} → ${IDS[cell[1]]} на стъпката с междинен връх ${IDS[mid]}: сравняваме стария път с пътя през ${IDS[mid]}.`
            : `Пътищата вече може да минават през ${IDS.slice(0, k).join(', ')}. Редът и стълбът на ${IDS[mid]} (във виолетово) не се променят – от тях се смятат всички останали клетки. ${k === N ? 'Матрицата е готова: най-късите пътища между всички двойки.' : 'Докосни жълта клетка, за да видиш сметката.'}`}
      </Note>
    </div>
  );
}

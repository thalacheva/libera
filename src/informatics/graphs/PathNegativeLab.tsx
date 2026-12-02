import { useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView, { type GraphEdge, type GraphNode } from '~/informatics/GraphView';
import { Slider, Sliders } from '~/functions/plot';
import { Note, Readout } from '~/geometry/diagram';
import { bellmanFord, dijkstraStrict, fmt } from './pathSteps';

const NODES: GraphNode[] = [
  { id: 'A', x: 40, y: 100 },
  { id: 'B', x: 170, y: 32 },
  { id: 'C', x: 170, y: 168 },
  { id: 'D', x: 300, y: 100 },
];
const IDS = NODES.map(n => n.id);
/** Ребрата в реда, в който Белман–Форд ги обхожда във всеки кръг (нарочно неудобен). Реброто C → B е с номер 1. */
const edgesFor = (w: number): GraphEdge[] => [
  { a: 'B', b: 'D', w: 1 },
  { a: 'C', b: 'B', w },
  { a: 'A', b: 'B', w: 2 },
  { a: 'A', b: 'C', w: 3 },
  { a: 'D', b: 'C', w: 2 },
];

const cellBase = 'px-2 py-1 text-center font-mono border-b border-gray-100 dark:border-gray-700';

/** Едно ребро с тегло от плъзгач (и под нулата): Дейкстра срещу Белман–Форд, кръговете на Белман–Форд и сигналът за отрицателен цикъл. */
export default function PathNegativeLab() {
  const [w, setW] = useState(2);
  const edges = edgesFor(w);
  const dijkstra = dijkstraStrict(IDS, edges, 'A');
  const { rounds, negativeCycle } = bellmanFord(IDS, edges, 'A');
  const truth = rounds[IDS.length - 2].dist;
  const wrong = IDS.filter(id => !negativeCycle && dijkstra.dist[id] !== truth[id]);
  const cycle = 1 + 2 + w;

  const nodeMarks: Record<string, CellMark> = { A: 'done' };
  wrong.forEach(id => (nodeMarks[id] = 'swap'));
  const edgeMarks: Record<number, CellMark> = negativeCycle ? { 0: 'swap', 1: 'swap', 4: 'swap' } : { 1: 'pivot' };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView nodes={NODES} edges={edges} directed nodeMarks={nodeMarks} edgeMarks={edgeMarks} height={200} label="Насочен граф с четири върха и едно ребро с променливо тегло" />
      <Sliders>
        <Slider label="C → B" value={w} onChange={setW} min={-6} max={4} step={1} tone="violet" />
      </Sliders>

      <div className="mx-auto mt-3 max-w-md overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="w-full border-collapse text-xs sm:text-sm text-gray-800 dark:text-gray-100">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-900/50">
              <th className={`${cellBase} font-semibold`}>връх</th>
              <th className={`${cellBase} font-semibold`}>Дейкстра</th>
              {rounds.map((_, r) => (
                <th key={r} className={`${cellBase} font-semibold`}>
                  {r < IDS.length - 1 ? `кръг ${r + 1}` : 'проверка'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {IDS.map(id => (
              <tr key={id}>
                <td className={`${cellBase} font-bold`}>{id}</td>
                <td className={`${cellBase} ${wrong.includes(id) ? 'bg-rose-100 text-rose-900 dark:bg-rose-500/25 dark:text-rose-100' : ''}`}>{fmt(dijkstra.dist[id])}</td>
                {rounds.map((round, r) => {
                  const before = r === 0 ? (id === 'A' ? 0 : Infinity) : rounds[r - 1].dist[id];
                  const changed = round.dist[id] !== before;
                  const alarm = changed && r === IDS.length - 1;
                  return (
                    <td key={r} className={`${cellBase} ${alarm ? 'bg-rose-100 text-rose-900 dark:bg-rose-500/25 dark:text-rose-100' : changed ? 'bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100' : ''}`}>
                      {fmt(round.dist[id])}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'ред при Дейкстра', value: dijkstra.order.join(', ') },
            { label: 'цикъл B → D → C → B', value: `1 + 2 + ${w < 0 ? `(${fmt(w)})` : w} = ${fmt(cycle)}` },
          ]}
        />
      </div>
      <Note tone={negativeCycle ? 'rose' : wrong.length ? 'amber' : 'emerald'}>
        {negativeCycle
          ? `Цикълът B → D → C → B има сбор ${fmt(cycle)} – всяка обиколка сваля разстоянията още. Затова и проверочният кръг променя нещо: Белман–Форд съобщава „отрицателен цикъл“, най-къс път няма.`
          : wrong.length
            ? `Дейкстра обявява B за окончателен с разстояние 2, преди да е видял по-евтиния път A → C → B = 3 + (${fmt(w)}) = ${fmt(3 + w)}. Грешката се пренася и към D. Белман–Форд намира верните разстояния.`
            : w < 0
              ? 'Реброто е отрицателно, но тук не променя нищо: пътят през C не е по-къс от прякото ребро до B. Дейкстра има късмет – гаранция обаче вече няма.'
              : 'Всички тегла са неотрицателни и двата алгоритъма дават едно и също. Плъзни теглото под нулата.'}
      </Note>
    </div>
  );
}

import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import GraphView, { type GraphNode } from '~/informatics/GraphView';
import { adjacencyMatrix, edgeIndex, LETTERS, lookupCost, type Pair } from './repGraph';

const N = 7;
const NODES: GraphNode[] = [
  { id: 'A', x: 40, y: 50 },
  { id: 'B', x: 130, y: 28 },
  { id: 'C', x: 225, y: 45 },
  { id: 'D', x: 300, y: 105 },
  { id: 'E', x: 215, y: 150 },
  { id: 'F', x: 110, y: 160 },
  { id: 'G', x: 150, y: 95 },
];
// редът е „както са въведени“ – нарочно не е азбучен
const EDGES: Pair[] = [
  [2, 3],
  [0, 1],
  [6, 4],
  [1, 6],
  [5, 0],
  [6, 2],
  [3, 4],
  [6, 5],
  [1, 2],
  [6, 0],
];
const MATRIX = adjacencyMatrix(N, EDGES);

const card = 'rounded-lg border border-gray-200 dark:border-gray-700 p-2.5';
const cardTitle = 'mb-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400';
const chip = 'inline-flex h-6 min-w-6 items-center justify-center rounded border px-1 font-mono text-xs font-bold';
const chipPlain = 'border-gray-200 text-gray-400 dark:border-gray-700 dark:text-gray-500';
const chipSeen = 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100';
const chipHit = 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100';

/** Един и същ въпрос „има ли ребро X–Y“ при трите представяния: колко клетки се оглеждат. */
export default function RepQueryLab() {
  const [x, setX] = useState<number | null>(6);
  const [y, setY] = useState<number | null>(0);

  const pick = (id: string) => {
    const v = LETTERS.indexOf(id);
    if (x === null || y !== null) {
      setX(v);
      setY(null);
    } else if (v !== x) setY(v);
  };
  const ready = x !== null && y !== null;
  const cost = ready ? lookupCost(N, EDGES, x, y) : null;
  const hit = ready ? edgeIndex(EDGES, x, y) : -1;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView
        nodes={NODES}
        edges={EDGES.map(([a, b]) => ({ a: LETTERS[a], b: LETTERS[b] }))}
        nodeMarks={{ ...(x !== null ? { [LETTERS[x]]: 'active' as const } : {}), ...(y !== null ? { [LETTERS[y]]: 'found' as const } : {}) }}
        edgeMarks={hit >= 0 ? { [hit]: 'done' } : {}}
        onPickNode={pick}
        height={190}
        label="Граф със седем върха – избери два върха"
      />
      <Buttons>
        {(
          [
            ['G и A', 6, 0],
            ['A и G', 0, 6],
            ['G и D', 6, 3],
            ['D и A', 3, 0],
          ] as [string, number, number][]
        ).map(([name, a, b]) => (
          <DiagramButton
            key={name}
            active={x === a && y === b}
            onClick={() => {
              setX(a);
              setY(b);
            }}
          >
            {name}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className={card}>
          <p className={cardTitle}>матрица на съседство</p>
          <div className="flex flex-wrap gap-1">
            {x !== null &&
              MATRIX[x].map((v, j) => (
                <span key={j} className={`${chip} ${ready && j === y ? (v ? chipHit : chipSeen) : chipPlain}`}>
                  {v}
                </span>
              ))}
          </div>
          <p className="mt-1.5 text-xs text-gray-600 dark:text-gray-300">
            {ready ? (
              <>
                ред {LETTERS[x]}, колона {LETTERS[y]} – <strong>1 стъпка</strong>
              </>
            ) : (
              'редът на първия връх'
            )}
          </p>
        </div>
        <div className={card}>
          <p className={cardTitle}>списък на съседите{x !== null ? ` на ${LETTERS[x]}` : ''}</p>
          <div className="flex flex-wrap gap-1">
            {cost
              ? cost.listScan.map((v, i) => (
                  <span key={i} className={`${chip} ${i < cost.list ? (v === y ? chipHit : chipSeen) : chipPlain}`}>
                    {LETTERS[v]}
                  </span>
                ))
              : null}
            {cost && cost.listScan.length === 0 && <span className="text-xs text-gray-400">няма съседи</span>}
          </div>
          <p className="mt-1.5 text-xs text-gray-600 dark:text-gray-300">
            {cost ? (
              <>
                огледани съседи – <strong>{cost.list}</strong>
              </>
            ) : (
              'оглеждат се съседите на първия връх'
            )}
          </p>
        </div>
        <div className={card}>
          <p className={cardTitle}>списък на ребрата</p>
          <div className="flex flex-wrap gap-1">
            {EDGES.map(([a, b], i) => (
              <span key={i} className={`${chip} ${cost && i < cost.edges ? (i === hit ? chipHit : chipSeen) : chipPlain}`}>
                {LETTERS[a]}
                {LETTERS[b]}
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-gray-600 dark:text-gray-300">
            {cost ? (
              <>
                огледани ребра – <strong>{cost.edges}</strong>
              </>
            ) : (
              'оглеждат се ребрата подред'
            )}
          </p>
        </div>
      </div>
      <Note tone={!ready ? 'amber' : cost?.found ? 'emerald' : 'rose'}>
        {!ready
          ? x === null
            ? 'Докосни два върха един след друг.'
            : `Избран е ${LETTERS[x]}. Докосни втория връх.`
          : cost?.found
            ? `Ребро ${LETTERS[x]}–${LETTERS[y]} има. Матрицата отговаря с един поглед, списъкът на съседите – след ${cost.list}, списъкът на ребрата – след ${cost.edges}. Опитай същата двойка в обратен ред.`
            : `Ребро ${LETTERS[x]}–${LETTERS[y]} няма. За да се уверим, списъците трябва да се изчетат докрай: ${cost?.list} съседи или всичките ${cost?.edges} ребра. Матрицата пак отговаря с един поглед.`}
      </Note>
    </div>
  );
}

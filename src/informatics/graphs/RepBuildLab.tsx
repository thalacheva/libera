import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import GraphView, { type GraphNode } from '~/informatics/GraphView';
import { adjacencyLists, adjacencyMatrix, componentCount, degrees, edgeIndex, inOutDegrees, LETTERS, type Pair } from './repGraph';

const N = 6;
const NODES: GraphNode[] = [
  { id: 'A', x: 95, y: 32 },
  { id: 'B', x: 245, y: 32 },
  { id: 'C', x: 305, y: 105 },
  { id: 'D', x: 245, y: 178 },
  { id: 'E', x: 95, y: 178 },
  { id: 'F', x: 35, y: 105 },
];
const START: Pair[] = [
  [0, 1],
  [0, 5],
  [1, 2],
  [1, 4],
  [2, 3],
];
const PRESETS: { name: string; edges: Pair[] }[] = [
  { name: 'празен', edges: [] },
  { name: 'цикъл', edges: [0, 1, 2, 3, 4, 5].map(i => [i, (i + 1) % N] as Pair) },
  { name: 'звезда', edges: [1, 2, 3, 4, 5].map(i => [0, i] as Pair) },
  { name: 'пълен', edges: [0, 1, 2, 3, 4, 5].flatMap(i => [0, 1, 2, 3, 4, 5].filter(j => j > i).map(j => [i, j] as Pair)) },
];

/** Граф с 6 върха, който ученикът строи сам: докосване на два върха добавя или маха ребро; отдолу – матрицата, списъците и степените. */
export default function RepBuildLab() {
  const [edges, setEdges] = useState<Pair[]>(START);
  const [directed, setDirected] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  const pick = (id: string) => {
    const v = LETTERS.indexOf(id);
    if (picked === null) return setPicked(v);
    if (picked === v) return setPicked(null);
    const at = edgeIndex(edges, picked, v, directed);
    setEdges(at >= 0 ? edges.filter((_, i) => i !== at) : [...edges, [picked, v]]);
    setPicked(null);
  };
  const switchKind = (d: boolean) => {
    // при връщане към ненасочен граф двойка насрещни стрелки става едно ребро
    if (!d) setEdges(edges.filter(([a, b], i) => edges.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a)) === i));
    setDirected(d);
    setPicked(null);
  };

  const matrix = adjacencyMatrix(N, edges, directed);
  const lists = adjacencyLists(N, edges, directed).map(l => [...l].sort((a, b) => a - b));
  const deg = degrees(N, edges);
  const { inn, out } = inOutDegrees(N, edges);
  const m = edges.length;
  const odd = deg.filter(d => d % 2 === 1).length;
  const parts = componentCount(N, edges);
  const tags = Object.fromEntries(NODES.map((n, i) => [n.id, directed ? `${inn[i]}→•→${out[i]}` : deg[i]]));

  const verdict = directed
    ? `Входящите степени дават общо ${inn.reduce((a, b) => a + b, 0)}, изходящите – ${out.reduce((a, b) => a + b, 0)}: всяка стрелка излиза от един връх и влиза в един. Матрицата вече не е симетрична.`
    : m === 0
      ? 'Няма нито едно ребро – шест отделни върха също са граф.'
      : parts === 1 && m === N - 1
        ? `Свързан граф с ${N} върха и ${N - 1} ребра – това е дърво. Добави още едно ребро и ще се появи цикъл.`
        : m === (N * (N - 1)) / 2
          ? 'Пълен граф: всеки с всеки, 6 · 5 : 2 = 15 ребра. Повече няма къде.'
          : parts === 1
            ? `Графът е свързан. Ребрата са ${m} – с ${m - (N - 1)} повече от дърво, значи има цикъл.`
            : `Графът не е свързан – разпада се на ${parts} части.`;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView
        nodes={NODES}
        edges={edges.map(([a, b]) => ({ a: LETTERS[a], b: LETTERS[b] }))}
        directed={directed}
        nodeMarks={picked !== null ? { [LETTERS[picked]]: 'active' } : {}}
        tags={tags}
        picked={picked !== null ? LETTERS[picked] : null}
        onPickNode={pick}
        height={210}
        label="Граф с шест върха, който се строи с докосване"
      />
      <Buttons>
        <DiagramButton active={!directed} onClick={() => switchKind(false)}>
          ненасочен
        </DiagramButton>
        <DiagramButton active={directed} onClick={() => switchKind(true)}>
          насочен
        </DiagramButton>
        {PRESETS.map(p => (
          <DiagramButton
            key={p.name}
            onClick={() => {
              setEdges(p.edges);
              setPicked(null);
            }}
          >
            {p.name}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-center text-xs font-semibold text-gray-500 dark:text-gray-400">матрица на съседство</p>
          <table className="mx-auto border-collapse font-mono text-sm">
            <thead>
              <tr>
                <th className="h-7 w-7" />
                {NODES.map(n => (
                  <th key={n.id} className="h-7 w-7 text-lime-700 dark:text-lime-300">
                    {n.id}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, i) => (
                <tr key={i} className={picked === i ? 'bg-lime-100 dark:bg-lime-500/20' : undefined}>
                  <th className="h-7 w-7 text-lime-700 dark:text-lime-300">{LETTERS[i]}</th>
                  {row.map((v, j) => (
                    <td key={j} className={`h-7 w-7 border border-gray-200 text-center dark:border-gray-700 ${v ? 'font-bold text-gray-900 dark:text-gray-100' : 'text-gray-300 dark:text-gray-600'}`}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <p className="mb-1 text-center text-xs font-semibold text-gray-500 dark:text-gray-400">списък на съседите</p>
          <div className="mx-auto w-fit font-mono text-sm text-gray-900 dark:text-gray-100">
            {lists.map((l, i) => (
              <p key={i} className={`h-7 px-2 leading-7 ${picked === i ? 'bg-lime-100 dark:bg-lime-500/20' : ''}`}>
                <span className="font-bold text-lime-700 dark:text-lime-300">{LETTERS[i]}</span>: {l.length ? l.map(v => LETTERS[v]).join(', ') : '–'}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <Readout
          items={
            directed
              ? [
                  { label: 'върхове n', value: N },
                  { label: 'ребра m', value: m },
                  { label: 'единици в матрицата', value: m },
                ]
              : [
                  { label: 'върхове n', value: N },
                  { label: 'ребра m', value: m },
                  { label: 'сбор от степените', value: `${deg.join(' + ')} = ${2 * m}` },
                  { label: 'върхове с нечетна степен', value: odd },
                ]
          }
        />
      </div>
      <Note tone={picked !== null ? 'amber' : 'emerald'}>
        {picked !== null
          ? `Избран е ${LETTERS[picked]}. Докосни друг връх: ако ${directed ? `има стрелка от ${LETTERS[picked]} към него` : 'са свързани'}, реброто се маха, иначе се добавя.`
          : `${verdict} ${directed ? 'Под всеки връх: входящи → • → изходящи.' : 'Под всеки връх е степента му.'}`}
      </Note>
    </div>
  );
}

import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView, { type GraphNode } from '~/informatics/GraphView';
import { formatInt, sup } from '../basics/complexityMath';
import { colourSearch, conflicts, type Edge } from './npMath';

type Preset = { name: string; nodes: GraphNode[]; edges: Edge[] };

const node = (id: string, x: number, y: number): GraphNode => ({ id, x, y });

const PRESETS: Preset[] = [
  {
    name: 'карта',
    nodes: [node('A', 110, 28), node('B', 230, 28), node('C', 304, 110), node('D', 230, 192), node('E', 110, 192), node('F', 36, 110), node('G', 130, 104), node('H', 214, 116)],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [6, 0], [6, 1], [6, 5], [6, 7], [7, 2], [7, 3], [7, 4], [1, 7]],
  },
  {
    name: 'мрежа от триъгълници',
    nodes: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => node('ABCDEFGHI'[i], 70 + (i % 3) * 100, 28 + Math.floor(i / 3) * 82)),
    edges: [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [1, 4], [2, 5], [3, 6], [4, 7], [5, 8], [0, 4], [1, 5], [3, 7], [4, 8]],
  },
  {
    name: 'колело',
    nodes: [node('A', 170, 24), node('B', 262, 90), node('C', 227, 194), node('D', 113, 194), node('E', 78, 90), node('F', 170, 116)],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 0], [5, 1], [5, 2], [5, 3], [5, 4]],
  },
];

const MARK: (CellMark | undefined)[] = [undefined, 'swap', 'found', 'compare'];
const COLOUR_NAME = ['', 'червено', 'синьо', 'жълто'];

/** Оцветяване на граф в три цвята: проверката е едно минаване по ребрата, а търсенето – сред 3ⁿ възможности. */
export default function NpColorLab() {
  const [p, setP] = useState(0);
  const [colour, setColour] = useState<number[]>(() => PRESETS[0].nodes.map(() => 0));
  const [search, setSearch] = useState<{ found: boolean; tried: number } | null>(null);

  const g = PRESETS[p];
  const n = g.nodes.length;
  const bad = conflicts(g.edges, colour);
  const painted = colour.filter(c => c > 0).length;
  const solved = painted === n && bad.length === 0;

  const choose = (i: number) => {
    setP(i);
    setColour(PRESETS[i].nodes.map(() => 0));
    setSearch(null);
  };
  const tap = (id: string) => {
    const i = g.nodes.findIndex(v => v.id === id);
    setColour(colour.map((c, k) => (k === i ? (c + 1) % 4 : c)));
    setSearch(null);
  };
  const run = () => {
    const r = colourSearch(n, g.edges, 3);
    if (r.colouring) setColour(r.colouring);
    setSearch({ found: r.colouring !== null, tried: r.tried });
  };

  const nodeMarks = Object.fromEntries(g.nodes.map((v, i) => [v.id, MARK[colour[i]]]));
  const edgeMarks = Object.fromEntries(bad.map(i => [i, 'pivot' as CellMark]));

  let note = 'Докосвай върховете: всяко докосване сменя цвета – червено, синьо, жълто, без цвят. Два съседни върха не бива да са едноцветни.';
  let tone: 'emerald' | 'amber' | 'rose' = 'amber';
  if (search && !search.found) {
    note = `Търсенето с връщане опита ${search.tried} поставяния и се отказа: този граф не може да се оцвети с три цвята. За „не“ няма кратко доказателство, което да покажеш – трябва да се изключат всички възможности.`;
    tone = 'rose';
  } else if (solved) {
    note = `Готово! Проверката е ${g.edges.length} сравнения – по едно на ребро. ${search ? `Компютърът стигна дотук с ${search.tried} поставяния.` : 'Толкова лесно се проверява чуждо решение.'}`;
    tone = 'emerald';
  } else if (bad.length > 0) {
    note = `Има ${bad.length === 1 ? 'едно ребро' : `${bad.length} ребра`} с едноцветни краища (удебелени във виолетово). Поправи ги.`;
    tone = 'rose';
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {PRESETS.map((x, i) => (
          <DiagramButton key={x.name} active={i === p} onClick={() => choose(i)}>
            {x.name}
          </DiagramButton>
        ))}
      </Buttons>
      <div className="mt-2">
        <GraphView nodes={g.nodes} edges={g.edges.map(([a, b]) => ({ a: g.nodes[a].id, b: g.nodes[b].id }))} nodeMarks={nodeMarks} edgeMarks={edgeMarks} onPickNode={tap} label="Граф за оцветяване в три цвята" />
      </div>
      <p className="text-center text-xs text-gray-500 dark:text-gray-400">
        {[1, 2, 3].map(c => (
          <span key={c} className="mx-1.5 whitespace-nowrap">
            <span className={`inline-block h-2.5 w-2.5 rounded-full align-middle ${['', 'bg-rose-400', 'bg-sky-400', 'bg-amber-400'][c]}`} /> {COLOUR_NAME[c]}
          </span>
        ))}
      </p>
      <Buttons>
        <DiagramButton onClick={run}>търсене с връщане</DiagramButton>
        <DiagramButton onClick={() => choose(p)}>изчисти</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'оцветени', value: `${painted}/${n}` },
            { label: 'конфликти', value: bad.length },
            { label: 'проверка', value: `${g.edges.length} ребра` },
            { label: `всички оцветявания 3${sup(n)}`, value: formatInt(3 ** n) },
          ]}
        />
      </div>
      <Note tone={tone}>{note}</Note>
    </div>
  );
}

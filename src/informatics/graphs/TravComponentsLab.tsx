import { useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView, { type GraphEdge, type GraphNode } from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { analyse } from './travSteps';

const NODES: GraphNode[] = [
  { id: 'A', x: 50, y: 40 },
  { id: 'B', x: 130, y: 30 },
  { id: 'C', x: 90, y: 105 },
  { id: 'D', x: 215, y: 40 },
  { id: 'E', x: 300, y: 55 },
  { id: 'F', x: 290, y: 140 },
  { id: 'G', x: 200, y: 125 },
  { id: 'H', x: 120, y: 180 },
];
const IDS = NODES.map(n => n.id);

const edgesOf = (s: string): GraphEdge[] => s.split(' ').map(p => ({ a: p[0], b: p[1] }));
const PRESETS: { name: string; edges: GraphEdge[] }[] = [
  { name: 'триъгълник и квадрат', edges: edgesOf('AB BC AC DE EF FG DG') },
  { name: 'дърво', edges: edgesOf('AB AC CH CG GD GF DE') },
  { name: 'цикъл с 8 върха', edges: edgesOf('AB BD DE EF FG GH HC CA') },
  { name: 'цикъл със 7 върха', edges: edgesOf('AB BD DE EF FG GC CA') },
];
const COMP_COLOURS: CellMark[] = ['active', 'found', 'compare', 'pivot'];

/** Граф с 8 върха, в който ребрата се добавят и махат; оцветяване по компоненти или в два цвята, с проверка за цикъл. */
export default function TravComponentsLab() {
  const [edges, setEdges] = useState<GraphEdge[]>(PRESETS[0].edges);
  const [first, setFirst] = useState<string | null>(null);
  const [two, setTwo] = useState(false);

  const info = analyse(IDS, edges);
  const n = IDS.length;
  const c = info.sizes.length;

  const pickNode = (id: string) => {
    if (first === null) return setFirst(id);
    if (first !== id) {
      const at = edges.findIndex(e => (e.a === first && e.b === id) || (e.a === id && e.b === first));
      setEdges(at >= 0 ? edges.filter((_, i) => i !== at) : [...edges, { a: first, b: id }]);
    }
    setFirst(null);
  };
  const load = (e: GraphEdge[]) => {
    setEdges(e);
    setFirst(null);
  };

  // цвят на компонентите: самотните върхове остават бели, останалите получават по един цвят
  const colourOf: Record<number, CellMark | undefined> = {};
  let used = 0;
  info.sizes.forEach((size, i) => {
    if (size > 1) colourOf[i] = COMP_COLOURS[used++ % COMP_COLOURS.length];
  });
  const nodeMarks: Record<string, CellMark | undefined> = {};
  for (const id of IDS) nodeMarks[id] = two ? (info.side[id] === 0 ? 'found' : 'compare') : colourOf[info.comp[id]];
  const edgeMarks: Record<number, CellMark | undefined> = {};
  if (two) for (const i of info.bad) edgeMarks[i] = 'swap';

  const bipartite = info.bad.length === 0;
  const badEdge = info.bad.length ? edges[info.bad[0]] : null;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        <DiagramButton active={!two} onClick={() => setTwo(false)}>
          компоненти
        </DiagramButton>
        <DiagramButton active={two} onClick={() => setTwo(true)}>
          два цвята
        </DiagramButton>
      </Buttons>
      <div className="mt-2">
        <GraphView
          nodes={NODES}
          edges={edges}
          nodeMarks={nodeMarks}
          edgeMarks={edgeMarks}
          picked={first}
          onPickNode={pickNode}
          onPickEdge={i => load(edges.filter((_, j) => j !== i))}
          height={205}
          label="Граф с осем върха, в който се добавят и махат ребра"
        />
      </div>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p.name} onClick={() => load(p.edges)}>
            {p.name}
          </DiagramButton>
        ))}
        <DiagramButton onClick={() => load([])}>без ребра</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'върхове n', value: n },
            { label: 'ребра m', value: edges.length },
            { label: 'компоненти c', value: c },
            { label: 'm − n + c', value: info.extra },
            { label: 'цикъл', value: info.extra > 0 ? 'има' : 'няма' },
            { label: 'двуделен', value: bipartite ? 'да' : 'не' },
          ]}
        />
      </div>
      <Note tone={first ? 'amber' : two && !bipartite ? 'rose' : 'emerald'}>
        {first
          ? `Избран е ${first}. Докосни втори връх: ако между тях няма ребро, ще се появи, а ако има – ще изчезне.`
          : two
            ? bipartite
              ? 'Всяко ребро свързва син връх с жълт – графът е двуделен. Така е винаги, когато няма цикъл с нечетна дължина; дърветата и циклите с четен брой върхове са двуделни.'
              : `Реброто ${badEdge!.a}–${badEdge!.b} (в червено) свързва два върха с един и същ цвят. Оцветяването не е имало избор – значи два цвята не стигат. В графа има цикъл с нечетна дължина.`
            : info.extra > 0
              ? `Компонентите са ${c}. Гора със същите върхове и компоненти би имала ${n - c} ребра, а тук са ${edges.length} – ${info.extra} в повече. Всяко ребро в повече затваря цикъл.`
              : `Компонентите са ${c} и ребрата са точно n − c = ${n - c}. Цикли няма: графът е гора${c === 1 ? ', и понеже е свързан – дърво' : ''}.`}
      </Note>
      <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">Докосни два върха един след друг, за да добавиш или махнеш ребро между тях. Докосване на ребро го маха.</p>
    </div>
  );
}

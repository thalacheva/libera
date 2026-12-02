import { useMemo, useState } from 'react';
import GraphView from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { bfsFrames, dfsFrames, TRAV_EDGES, TRAV_NODES } from './travSteps';

/** Опашката или стекът като редица от кутийки; при опашката се вади отляво, при стека – отдясно. */
function Store({ items, queue }: { items: string[]; queue: boolean }) {
  const hot = queue ? 0 : items.length - 1;
  return (
    <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{queue ? 'опашка: начало' : 'стек: дъно'}</span>
      <span className="flex min-h-9 min-w-10 flex-wrap items-center gap-1 rounded-lg border-2 border-dashed border-gray-300 px-1.5 py-1 dark:border-gray-600">
        {items.length === 0 && <span className="text-xs text-gray-400 dark:text-gray-500">{queue ? 'празна' : 'празен'}</span>}
        {items.map((v, i) => (
          <span
            key={i}
            className={`flex h-7 min-w-7 items-center justify-center rounded border-2 px-1 font-mono text-sm font-bold ${
              i === hot
                ? 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100'
                : 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100'
            }`}
          >
            {v}
          </span>
        ))}
      </span>
      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{queue ? 'край' : 'връх'}</span>
    </div>
  );
}

/** Един и същ граф, обходен в ширина или в дълбочина, стъпка по стъпка; началният връх се избира с докосване. */
export default function TravStepLab() {
  const [mode, setMode] = useState<'bfs' | 'dfs'>('bfs');
  const [start, setStart] = useState('A');
  const [k, setK] = useState(0);

  const frames = useMemo(() => (mode === 'bfs' ? bfsFrames : dfsFrames)(TRAV_NODES, TRAV_EDGES, start), [mode, start]);
  const frame = frames[Math.min(k, frames.length - 1)];
  const last = k >= frames.length - 1;
  const bfs = mode === 'bfs';

  const choose = (m: 'bfs' | 'dfs') => {
    setMode(m);
    setK(0);
  };
  const pick = (id: string) => {
    setStart(id);
    setK(0);
  };

  const depth = bfs ? Math.max(0, ...Object.values(frame.tags).map(Number)) : frames.reduce((d, f) => Math.max(d, f.store.length), 0);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        <DiagramButton active={bfs} onClick={() => choose('bfs')}>
          в ширина (BFS)
        </DiagramButton>
        <DiagramButton active={!bfs} onClick={() => choose('dfs')}>
          в дълбочина (DFS)
        </DiagramButton>
      </Buttons>
      <div className="mt-2">
        <GraphView nodes={TRAV_NODES} edges={TRAV_EDGES} nodeMarks={frame.nodeMarks} edgeMarks={frame.edgeMarks} tags={frame.tags} picked={start} onPickNode={pick} height={214} label="Граф с девет върха за обхождане" />
      </div>
      <Store items={frame.store} queue={bfs} />

      <Buttons>
        <DiagramButton onClick={() => setK(Math.max(0, k - 1))}>назад</DiagramButton>
        <DiagramButton onClick={() => setK(Math.min(frames.length - 1, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setK(frames.length - 1)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'начало', value: start },
            { label: 'ред', value: frame.order.length ? frame.order.join(' ') : '–' },
            bfs ? { label: 'най-далечно ниво', value: depth } : { label: 'най-дълбок стек', value: depth },
            ...(bfs ? [] : [{ label: 'обратни ребра', value: frame.back }]),
          ]}
        />
      </div>
      <Note tone={last ? 'emerald' : 'amber'}>{frame.note}</Note>
      <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
        {bfs ? 'Числото под върха е разстоянието от началото.' : 'Числата под върха са времената на влизане и излизане.'} Жълто – чака {bfs ? 'в опашката' : 'в стека'}, светлозелено – текущ
        връх, тъмнозелено – приключен. Докосни връх, за да започнеш от него.
      </p>
    </div>
  );
}

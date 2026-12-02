import { useMemo, useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { MST_EDGES, MST_NODES, primFrames } from './mstSteps';

/** Прим върху същия граф: началният връх се избира с докосване; ребрата през границата са в жълто. */
export default function MstPrimLab() {
  const [start, setStart] = useState('A');
  const frames = useMemo(() => primFrames(MST_EDGES, start), [start]);
  const [k, setK] = useState(0);
  const f = frames[Math.min(k, frames.length - 1)];

  const nodeMarks: Record<string, CellMark | undefined> = {};
  for (const id of f.inTree) nodeMarks[id] = 'done';
  const edgeMarks: Record<number, CellMark | undefined> = {};
  const inside = new Set(f.inTree);
  MST_EDGES.forEach((e, i) => {
    if (f.treeEdges.includes(i)) edgeMarks[i] = 'done';
    else if (i === f.chosen) edgeMarks[i] = 'active';
    else if (f.frontier.includes(i)) edgeMarks[i] = 'compare';
    else if (inside.has(e.a) && inside.has(e.b)) edgeMarks[i] = 'dim';
  });
  const order = f.treeEdges.map(i => `${MST_EDGES[i].a}–${MST_EDGES[i].b} (${MST_EDGES[i].w})`).join(', ');

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView
        nodes={MST_NODES}
        edges={MST_EDGES}
        nodeMarks={nodeMarks}
        edgeMarks={edgeMarks}
        picked={start}
        onPickNode={id => {
          setStart(id);
          setK(0);
        }}
        label="Претеглен граф с осем върха – алгоритъм на Прим"
      />
      <Buttons>
        <DiagramButton onClick={() => setK(Math.min(k + 1, frames.length - 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setK(frames.length - 1)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'начало', value: start },
            { label: 'върхове в дървото', value: `${f.inTree.length} от ${MST_NODES.length}` },
            { label: 'ребра през границата', value: f.frontier.length },
            { label: 'общо тегло', value: f.total },
          ]}
        />
      </div>
      <Note tone={f.done ? 'emerald' : 'amber'}>
        {f.note} {k === 0 ? 'Докосни друг връх, за да започнеш от него.' : ''}
        {f.treeEdges.length > 0 ? ` Ред на добавяне: ${order}.` : ''}
      </Note>
    </div>
  );
}

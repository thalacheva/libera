import { useMemo, useState } from 'react';
import GraphView from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import TopoLegend from './TopoLegend';
import { DRESS, DRESS_CYCLE_EDGE, DRESS_NAMES, kahnFrames } from './topoSteps';

const IDS = DRESS.nodes.map(n => n.id);

/** Алгоритъмът на Кан стъпка по стъпка върху графа на обличането; допълнително ребро затваря цикъл и алгоритъмът засяда. */
export default function TopoKahnLab() {
  const [cycle, setCycle] = useState(false);
  const [k, setK] = useState(0);

  const edges = useMemo(() => (cycle ? [...DRESS.edges, DRESS_CYCLE_EDGE] : DRESS.edges), [cycle]);
  const frames = useMemo(() => kahnFrames(IDS, edges), [edges]);
  const frame = frames[Math.min(k, frames.length - 1)];
  const left = IDS.filter(id => !frame.order.includes(id));
  // махнатите ребра вече не се броят, затова етикетът е текущата входна степен
  const tags = Object.fromEntries(IDS.map(id => [id, frame.order.includes(id) ? '✓' : frame.indeg[id]]));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView nodes={DRESS.nodes} edges={edges} directed nodeMarks={frame.nodeMarks} edgeMarks={frame.edgeMarks} tags={tags} height={200} label="Граф на обличането с входните степени" />
      <TopoLegend names={DRESS_NAMES} />

      <Buttons>
        <DiagramButton onClick={() => setK(Math.min(frames.length - 1, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setK(frames.length - 1)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton
          active={cycle}
          onClick={() => {
            setCycle(!cycle);
            setK(0);
          }}
        >
          {cycle ? 'махни реброто H → E' : 'добави ребро H → E (цикъл)'}
        </DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'опашка', value: frame.queue.length ? frame.queue.join(', ') : 'празна' },
            { label: 'ред досега', value: frame.order.length ? frame.order.join(', ') : '–' },
            { label: 'чакат', value: left.length },
          ]}
        />
      </div>
      <Note tone={frame.stuck ? 'rose' : frame.done ? 'emerald' : 'amber'}>{frame.note}</Note>
      <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">Числото под всеки връх е входната му степен в момента. Жълто – в опашката, зелено – вече в реда.</p>
    </div>
  );
}

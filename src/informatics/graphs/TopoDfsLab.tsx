import { useMemo, useState } from 'react';
import GraphView from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { dfsFrames, DRESS, DRESS_CYCLE_EDGE } from './topoSteps';

const IDS = DRESS.nodes.map(n => n.id);

/** Обхождане в дълбочина с три цвята върху графа на обличането: номера на излизане, обърнат ред и обратно ребро при цикъл. */
export default function TopoDfsLab() {
  const [cycle, setCycle] = useState(false);
  const [k, setK] = useState(0);

  const edges = useMemo(() => (cycle ? [...DRESS.edges, DRESS_CYCLE_EDGE] : DRESS.edges), [cycle]);
  const frames = useMemo(() => dfsFrames(IDS, edges), [edges]);
  const frame = frames[Math.min(k, frames.length - 1)];
  const tags = Object.fromEntries(frame.finished.map((id, i) => [id, i + 1]));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView nodes={DRESS.nodes} edges={edges} directed nodeMarks={frame.nodeMarks} edgeMarks={frame.edgeMarks} tags={tags} height={200} label="Обхождане в дълбочина с номерата на излизане" />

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
            { label: 'стек (сиви)', value: frame.stack.length ? frame.stack.join(' → ') : 'празен' },
            { label: 'излезли (черни)', value: frame.finished.length ? frame.finished.join(', ') : '–' },
            { label: 'обърнато', value: frame.finished.length ? [...frame.finished].reverse().join(', ') : '–' },
          ]}
        />
      </div>
      <Note tone={frame.cycle ? 'rose' : frame.done ? 'emerald' : 'amber'}>{frame.note}</Note>
      <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">Бял връх – непосетен. „Сивите“ са оцветени в жълто (текущият – в светлозелено), „черните“ – в зелено с номера на излизане под тях.</p>
    </div>
  );
}

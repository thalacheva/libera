import { useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import TopoLegend from './TopoLegend';
import { available, countOrders, type Dag, DRESS, DRESS_NAMES, RECIPE, RECIPE_NAMES } from './topoSteps';

const PRESETS: { label: string; dag: Dag; names: Record<string, string> }[] = [
  { label: 'обличане', dag: DRESS, names: DRESS_NAMES },
  { label: 'палачинки', dag: RECIPE, names: RECIPE_NAMES },
];

/** Ученикът сам подрежда върховете: позволени са само тези без неизпълнени зависимости; броят се начините за довършване. */
export default function TopoOrderLab() {
  const [preset, setPreset] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [refused, setRefused] = useState<string | null>(null);

  const { dag, names } = PRESETS[preset];
  const ids = dag.nodes.map(n => n.id);
  const free = available(ids, dag.edges, done);
  const total = countOrders(ids, dag.edges);
  const ways = countOrders(ids, dag.edges, done);
  const finished = done.length === ids.length;

  const pick = (id: string) => {
    if (done.includes(id)) return;
    if (free.includes(id)) {
      setDone([...done, id]);
      setRefused(null);
    } else setRefused(id);
  };
  const reset = (p = preset) => {
    setPreset(p);
    setDone([]);
    setRefused(null);
  };

  const nodeMarks: Record<string, CellMark> = {};
  for (const id of free) nodeMarks[id] = 'compare';
  for (const id of done) nodeMarks[id] = 'done';
  if (refused) nodeMarks[refused] = 'swap';
  const edgeMarks: Record<number, CellMark> = {};
  dag.edges.forEach((e, i) => {
    if (done.includes(e.a)) edgeMarks[i] = 'dim';
    if (refused === e.b && !done.includes(e.a)) edgeMarks[i] = 'swap';
  });
  const tags = Object.fromEntries(done.map((id, i) => [id, `${i + 1}.`]));
  const missing = refused ? dag.edges.filter(e => e.b === refused && !done.includes(e.a)).map(e => e.a) : [];

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {PRESETS.map((p, i) => (
          <DiagramButton key={p.label} active={i === preset} onClick={() => reset(i)}>
            {p.label}
          </DiagramButton>
        ))}
      </Buttons>
      <div className="mt-2">
        <GraphView nodes={dag.nodes} edges={dag.edges} directed nodeMarks={nodeMarks} edgeMarks={edgeMarks} tags={tags} onPickNode={pick} height={200} label="Граф на зависимостите – докосни върховете в избран от теб ред" />
      </div>
      <TopoLegend names={names} />

      <Buttons>
        <DiagramButton
          onClick={() => {
            setDone(done.slice(0, -1));
            setRefused(null);
          }}
        >
          върни последния
        </DiagramButton>
        <DiagramButton onClick={() => reset()}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'твоят ред', value: done.length ? done.join(', ') : '–' },
            { label: 'свободни сега', value: free.length ? free.join(', ') : '–' },
            { label: 'начини да довършиш', value: finished ? '–' : ways },
            { label: 'верни редове общо', value: total },
          ]}
        />
      </div>
      <Note tone={refused ? 'rose' : finished ? 'emerald' : 'amber'}>
        {refused
          ? `${refused} (${names[refused]}) още не може: чака ${missing.map(m => `${m} (${names[m]})`).join(' и ')}. Червените ребра са неизпълнените зависимости.`
          : finished
            ? `Готово: ${done.join(', ')} е един от ${total} верни реда. Започни отначало и опитай да стигнеш до друг.`
            : done.length === 0
              ? `Докосвай върховете в реда, в който искаш да ги изпълниш. Жълтите са свободни – нищо неизпълнено не сочи към тях. Общо верните редове са ${total}.`
              : `Всеки избор стеснява възможностите: от ${total} реда с това начало остават ${ways}.`}
      </Note>
    </div>
  );
}

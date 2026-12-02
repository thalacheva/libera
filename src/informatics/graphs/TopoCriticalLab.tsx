import { useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { PROJECT, PROJECT_DAYS, PROJECT_NAMES, schedule } from './topoSteps';

const IDS = PROJECT.nodes.map(n => n.id);
const days = (d: number) => `${d} ${d === 1 ? 'ден' : 'дни'}`;

/** Критичен път: проект от 8 дейности с продължителности, които ученикът мени; най-ранно начало, резерв и обща продължителност. */
export default function TopoCriticalLab() {
  const [dur, setDur] = useState<Record<string, number>>(PROJECT_DAYS);
  const [picked, setPicked] = useState('H');

  const plan = schedule(IDS, PROJECT.edges, dur);
  const critical = IDS.filter(id => plan.slack[id] === 0).sort((a, b) => plan.es[a] - plan.es[b] || a.localeCompare(b));
  const nodeMarks: Record<string, CellMark> = Object.fromEntries(critical.map(id => [id, 'swap' as CellMark]));
  const edgeMarks: Record<number, CellMark> = {};
  PROJECT.edges.forEach((e, i) => {
    if (plan.slack[e.a] === 0 && plan.slack[e.b] === 0 && plan.ef[e.a] === plan.es[e.b]) edgeMarks[i] = 'swap';
  });
  const tags = Object.fromEntries(IDS.map(id => [id, `${plan.es[id]}–${plan.ef[id]}`]));
  const change = (by: number) => setDur({ ...dur, [picked]: Math.min(9, Math.max(1, dur[picked] + by)) });

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView nodes={PROJECT.nodes} edges={PROJECT.edges} directed nodeMarks={nodeMarks} edgeMarks={edgeMarks} tags={tags} picked={picked} onPickNode={setPicked} label="Проектът като граф от дейности; критичният път е в червено" />

      <Buttons>
        <DiagramButton onClick={() => change(-1)}>{picked}: − 1 ден</DiagramButton>
        <DiagramButton onClick={() => change(1)}>{picked}: + 1 ден</DiagramButton>
        <DiagramButton onClick={() => setDur(PROJECT_DAYS)}>начални стойности</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'целият проект', value: days(plan.total), tone: 'rose' },
            { label: 'критични дейности', value: critical.join(', ') },
            { label: `резерв на ${picked}`, value: days(plan.slack[picked]) },
          ]}
        />
      </div>

      <div className="mt-3 overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-gray-50 text-left dark:bg-gray-900/60">
              <th className="px-2 py-1.5 font-semibold">дейност</th>
              <th className="px-2 py-1.5 font-semibold">дни</th>
              <th className="px-2 py-1.5 font-semibold">начало</th>
              <th className="px-2 py-1.5 font-semibold">край</th>
              <th className="px-2 py-1.5 font-semibold">резерв</th>
            </tr>
          </thead>
          <tbody>
            {IDS.map(id => (
              <tr key={id} onClick={() => setPicked(id)} className={`cursor-pointer border-t border-gray-100 dark:border-gray-700 ${id === picked ? 'bg-lime-50 dark:bg-lime-500/10' : ''}`}>
                <td className="px-2 py-1">
                  <span className="font-mono font-bold">{id}</span> {PROJECT_NAMES[id]}
                </td>
                <td className="px-2 py-1 font-mono">{dur[id]}</td>
                <td className="px-2 py-1 font-mono">{plan.es[id]}</td>
                <td className="px-2 py-1 font-mono">{plan.ef[id]}</td>
                <td className={`px-2 py-1 font-mono ${plan.slack[id] === 0 ? 'font-bold text-rose-600 dark:text-rose-400' : ''}`}>{plan.slack[id]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Note tone={plan.slack[picked] === 0 ? 'rose' : 'emerald'}>
        {plan.slack[picked] === 0
          ? `Избрана е ${picked} (${PROJECT_NAMES[picked]}). Тя е на критичния път: всеки ден закъснение бави целия проект с един ден.`
          : `Избрана е ${picked} (${PROJECT_NAMES[picked]}). Може да закъснее с до ${days(plan.slack[picked])}, без проектът да се забави. Удължи я с повече и критичният път ще се премести.`}
      </Note>
      <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">Под всеки връх: най-ранно начало – най-ранен край (в дни от началото на проекта). Докосни връх или ред от таблицата, за да го избереш.</p>
    </div>
  );
}

import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import AutoDiagram from './AutoDiagram';
import { checkGoal, dfaEdges, GOALS, type Dfa, type Pos } from './autoMachine';

const STATES = ['A', 'B', 'C'];
const POS: Record<string, Pos> = { A: { x: 70, y: 70 }, B: { x: 270, y: 70 }, C: { x: 170, y: 150, loop: 'down' } };
const EMPTY: Record<string, Record<string, string>> = { A: { '0': 'A', '1': 'A' }, B: { '0': 'B', '1': 'B' }, C: { '0': 'C', '1': 'C' } };

const cell = 'h-9 w-12 rounded border-2 border-lime-600 bg-lime-50 font-mono font-bold text-lime-900 hover:bg-lime-100 dark:bg-lime-500/15 dark:text-lime-100 dark:hover:bg-lime-500/25';

/** Ученикът сам попълва таблицата на преходите на автомат с три състояния; проверката минава през всички низове до дължина 8. */
export default function AutoBuildLab() {
  const [goal, setGoal] = useState(0);
  const [delta, setDelta] = useState(EMPTY);
  const [accept, setAccept] = useState<string[]>([]);

  const dfa: Dfa = { states: STATES, alphabet: ['0', '1'], start: 'A', accept, delta };
  const result = checkGoal(dfa, GOALS[goal]);

  const cycle = (q: string, ch: string) => {
    const next = STATES[(STATES.indexOf(delta[q][ch]) + 1) % STATES.length];
    setDelta({ ...delta, [q]: { ...delta[q], [ch]: next } });
  };
  const toggle = (q: string) => setAccept(accept.includes(q) ? accept.filter(x => x !== q) : [...accept, q]);
  const reset = () => {
    setDelta(EMPTY);
    setAccept([]);
  };
  // недостижимите състояния не се рисуват, за да е чертежът чист
  const reach = new Set(['A']);
  for (let i = 0; i < 3; i++) for (const q of [...reach]) for (const ch of ['0', '1']) reach.add(delta[q][ch]);
  const shown = STATES.filter(q => reach.has(q));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="text-center text-sm font-semibold text-gray-700 dark:text-gray-200">Цел: автоматът да приема точно низовете, които…</p>
      <Buttons>
        {GOALS.map((g, i) => (
          <DiagramButton key={g.id} active={i === goal} onClick={() => setGoal(i)}>
            {g.title}
          </DiagramButton>
        ))}
      </Buttons>

      <AutoDiagram states={shown} pos={POS} edges={dfaEdges(dfa).filter(e => reach.has(e.from))} start="A" accept={accept} onPick={toggle} height={200} bendLong={false} />

      <div className="mx-auto mt-2 w-fit">
        <table className="border-separate border-spacing-1 text-center text-sm">
          <thead>
            <tr className="text-xs text-gray-500 dark:text-gray-400">
              <th className="px-1 font-normal">състояние</th>
              <th className="px-1 font-normal">по 0 →</th>
              <th className="px-1 font-normal">по 1 →</th>
              <th className="px-1 font-normal">приемащо</th>
            </tr>
          </thead>
          <tbody>
            {STATES.map(q => (
              <tr key={q} className={reach.has(q) ? '' : 'opacity-40'}>
                <td className="font-mono font-bold text-gray-900 dark:text-gray-100">
                  {q === 'A' ? '→ ' : ''}
                  {q}
                </td>
                {['0', '1'].map(ch => (
                  <td key={ch}>
                    <button className={cell} onClick={() => cycle(q, ch)} aria-label={`Преход от ${q} по ${ch}: сега към ${delta[q][ch]}`}>
                      {delta[q][ch]}
                    </button>
                  </td>
                ))}
                <td>
                  <button
                    className={`h-9 w-12 rounded border-2 font-bold ${accept.includes(q) ? 'border-emerald-500 bg-emerald-100 text-emerald-900 dark:bg-emerald-500/25 dark:text-emerald-100' : 'border-gray-300 bg-white text-gray-400 dark:border-gray-600 dark:bg-gray-900'}`}
                    onClick={() => toggle(q)}
                    aria-pressed={accept.includes(q)}
                    aria-label={`Състояние ${q} приемащо ли е`}
                  >
                    {accept.includes(q) ? 'да' : 'не'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Buttons>
        <DiagramButton onClick={reset}>изчисти</DiagramButton>
      </Buttons>

      <Note tone={result.wrong === null ? 'emerald' : 'rose'}>
        {result.wrong === null
          ? `Вярно! Автоматът отговаря правилно за всичките ${result.tested} низа с дължина до 8.`
          : `Още не. ${result.wrong === '' ? 'Празният низ' : `Низът ${result.wrong}`} трябва да се ${result.shouldAccept ? 'приема, а автоматът го отхвърля' : 'отхвърля, а автоматът го приема'}.`}
      </Note>
      <p className="mt-1 text-center text-xs text-gray-500 dark:text-gray-400">
        Началното състояние е A. Докосни клетка, за да смениш накъде води преходът; състояние, до което не се стига, избледнява. За числото празният
        низ се брои за 0.
      </p>
    </div>
  );
}

import { useEffect, useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { BLANK, HALT, MACHINES, read, ruleFor, ruleKey, startConfig, stepMachine, tapeText, type Config } from './tmMachine';

const SIDE = 6;
const MAX_STEPS = 400;
const arrow = (m: string) => (m === 'R' ? '→' : '←');
const stateName = (s: string) => (s === HALT ? 'стоп' : s);

/** Машина на Тюринг стъпка по стъпка: лента с глава, таблица с правилата и осветено текущо правило. */
export default function TmRunLab() {
  const [id, setId] = useState('inc');
  const m = MACHINES.find(x => x.id === id)!;
  const [input, setInput] = useState(m.inputs[0]);
  const [c, setC] = useState<Config>(() => startConfig(m, m.inputs[0]));
  const [playing, setPlaying] = useState(false);

  const over = c.done !== false || c.steps >= MAX_STEPS;

  useEffect(() => {
    if (!playing || over) return;
    const t = setInterval(() => setC(prev => stepMachine(m, prev)), 320);
    return () => clearInterval(t);
  }, [playing, over, m]);

  const load = (machineId: string, text: string) => {
    const machine = MACHINES.find(x => x.id === machineId)!;
    setId(machineId);
    setInput(text);
    setC(startConfig(machine, text));
    setPlaying(false);
  };
  const typed = (raw: string) => {
    const clean = [...raw].filter(ch => m.alphabet.includes(ch)).join('').slice(0, 10);
    load(id, clean);
  };

  const cells = Array.from({ length: 2 * SIDE + 1 }, (_, i) => c.tape[c.head - SIDE + i] ?? BLANK);
  const marks: Record<number, CellMark> = {};
  cells.forEach((v, i) => {
    if (v === BLANK) marks[i] = 'dim';
  });
  marks[SIDE] = c.done === 'halt' ? 'done' : c.done === 'stuck' ? 'swap' : 'active';

  const rule = c.done ? undefined : ruleFor(m, c);
  const now = ruleKey(c.state, read(c));
  const accepts = m.id === 'anbn';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {MACHINES.map(x => (
          <DiagramButton key={x.id} active={x.id === id} onClick={() => load(x.id, x.inputs[0])}>
            {x.name}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="mt-2 mb-3 text-center text-sm text-gray-600 dark:text-gray-400">{m.about}</p>

      <ArrayView values={cells} marks={marks} indices={false} pointers={[{ index: SIDE, label: '▲' }]} />
      <p className="text-center text-xs text-gray-500 dark:text-gray-400">
        главата е винаги в средата – под нея се движи лентата; „{BLANK}“ е празна клетка
      </p>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'състояние', value: stateName(c.state) },
            { label: 'чете', value: read(c) },
            { label: 'стъпки', value: c.steps },
            { label: 'на лентата', value: tapeText(c) || 'празно' },
          ]}
        />
      </div>

      <Buttons>
        <DiagramButton onClick={() => setC(stepMachine(m, c))}>стъпка</DiagramButton>
        <DiagramButton active={playing && !over} onClick={() => setPlaying(!playing)}>
          {playing && !over ? 'пауза' : 'пусни'}
        </DiagramButton>
        <DiagramButton onClick={() => load(id, input)}>отначало</DiagramButton>
      </Buttons>
      <Buttons>
        {m.inputs.map(x => (
          <DiagramButton key={x || 'empty'} active={x === input} onClick={() => load(id, x)}>
            {x === '' ? 'празна лента' : x}
          </DiagramButton>
        ))}
        <label className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
          свой вход
          <input
            value={input}
            onChange={e => typed(e.target.value)}
            placeholder={m.alphabet.join('')}
            aria-label="Собствен вход за машината"
            className="w-28 rounded-lg border border-gray-300 bg-white px-2 py-1 font-mono text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
          />
        </label>
      </Buttons>

      <Note tone={c.done === 'halt' ? 'emerald' : c.done === 'stuck' ? 'rose' : c.steps >= MAX_STEPS ? 'rose' : 'amber'}>
        {c.done === 'halt'
          ? `Машината спря след ${c.steps} ${c.steps === 1 ? 'стъпка' : 'стъпки'}${accepts ? ' и приема думата' : ''}. На лентата: ${tapeText(c) || 'нищо'}.`
          : c.done === 'stuck'
            ? `В състояние ${c.state} няма правило за „${read(c)}“ – машината засяда${accepts ? ' и отхвърля думата' : ''}.`
            : c.steps >= MAX_STEPS
              ? `${MAX_STEPS} стъпки и още работи. Спираме я ние – но това не е доказателство, че няма да спре сама.`
              : rule
                ? `Състояние ${c.state}, чете „${read(c)}“: записва „${rule.write}“, отива ${rule.move === 'R' ? 'надясно' : 'наляво'}, минава в ${stateName(rule.next)}.`
                : `В състояние ${c.state} няма правило за „${read(c)}“ – на следващата стъпка машината ще заседне.`}
      </Note>

      <div className="mt-3 overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead>
            <tr>
              <th className="bg-gray-50 px-2 py-1.5 text-left font-semibold dark:bg-gray-900/60">състояние ↓ · чете →</th>
              {m.symbols.map(s => (
                <th key={s} className="bg-gray-50 px-2 py-1.5 text-center font-mono font-semibold dark:bg-gray-900/60">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.states.map(st => (
              <tr key={st} className="border-t border-gray-100 dark:border-gray-700">
                <td className="px-2 py-1.5 text-gray-700 dark:text-gray-300">
                  <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{st}</span> – {m.roles[st]}
                </td>
                {m.symbols.map(s => {
                  const r = m.rules[ruleKey(st, s)];
                  const hot = !c.done && now === ruleKey(st, s);
                  return (
                    <td
                      key={s}
                      className={`whitespace-nowrap px-2 py-1.5 text-center font-mono ${
                        hot ? 'bg-lime-200 font-bold text-lime-950 dark:bg-lime-500/30 dark:text-lime-100' : r ? 'text-gray-900 dark:text-gray-100' : 'text-gray-300 dark:text-gray-600'
                      }`}
                    >
                      {r ? `${r.write} ${arrow(r.move)} ${stateName(r.next)}` : '–'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-center text-xs text-gray-500 dark:text-gray-400">във всяка клетка: какво записва, накъде тръгва, в кое състояние минава</p>
    </div>
  );
}

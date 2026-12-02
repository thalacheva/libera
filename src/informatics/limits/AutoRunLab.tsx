import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import AutoDiagram from './AutoDiagram';
import { dfaEdges, PRESETS, runDfa } from './autoMachine';

const MAX = 12;

/** Готови автомати: ученикът подава знаци един по един и гледа как състоянието се мести; накрая – приема или отхвърля. */
export default function AutoRunLab() {
  const [which, setWhich] = useState(1);
  const [input, setInput] = useState<string[]>(PRESETS[1].sample);
  const [k, setK] = useState(0);

  const dfa = PRESETS[which];
  const path = runDfa(dfa, input);
  const state = path[k];
  const done = k === input.length;
  const accepted = dfa.accept.includes(state);

  const choose = (i: number) => {
    setWhich(i);
    setInput(PRESETS[i].sample);
    setK(0);
  };
  const add = (ch: string) => {
    if (input.length >= MAX) return;
    // новият знак се прочита веднага, ако автоматът вече е стигнал края
    setInput([...input, ch]);
    if (done) setK(k + 1);
  };
  const erase = () => {
    const next = input.slice(0, -1);
    setInput(next);
    setK(Math.min(k, next.length));
  };
  const value = dfa.id === 'mod3' && k > 0 ? parseInt(input.slice(0, k).join(''), 2) : null;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {PRESETS.map((p, i) => (
          <DiagramButton key={p.id} active={i === which} onClick={() => choose(i)}>
            {p.title}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="mt-2 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">{dfa.about}</p>

      <AutoDiagram states={dfa.states} pos={dfa.pos} edges={dfaEdges(dfa)} start={dfa.start} accept={dfa.accept} active={[state]} lastEdge={k > 0 ? { from: path[k - 1], to: path[k] } : null} />

      <div className="mx-auto mt-1 flex min-h-9 max-w-md flex-wrap items-center justify-center gap-1 font-mono text-base font-bold">
        {input.length === 0 && <span className="text-sm font-normal text-gray-500 dark:text-gray-400">празен низ – добави знаци</span>}
        {input.map((ch, i) => (
          <span
            key={i}
            className={`flex h-8 w-7 items-center justify-center rounded border-2 ${
              i === k - 1
                ? 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100'
                : i < k
                  ? 'border-gray-200 bg-gray-50 text-gray-400 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-500'
                  : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100'
            }`}
          >
            {ch}
          </span>
        ))}
      </div>

      <Buttons>
        {dfa.alphabet.map(ch => (
          <DiagramButton key={ch} onClick={() => add(ch)}>
            добави {ch}
          </DiagramButton>
        ))}
        <DiagramButton onClick={erase}>изтрий</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton onClick={() => setK(Math.min(input.length, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setK(input.length)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'прочетени знаци', value: `${k} от ${input.length}` },
            { label: 'състояние', value: `${state} – ${dfa.meaning[state]}` },
            ...(value !== null ? [{ label: 'числото дотук', value: `${value} = 3·${Math.floor(value / 3)} + ${value % 3}` }] : []),
          ]}
        />
      </div>
      <Note tone={!done ? 'amber' : accepted ? 'emerald' : 'rose'}>
        {!done
          ? k === 0
            ? 'Автоматът е в началното си състояние (със стрелката отляво). Натискай „стъпка“.'
            : `Прочете „${input[k - 1]}“ и премина от ${path[k - 1]} в ${state}.`
          : accepted
            ? `Низът свърши в състояние ${state} – то е приемащо (с двоен контур). Автоматът приема.`
            : `Низът свърши в състояние ${state} – то не е приемащо. Автоматът отхвърля.`}
      </Note>
    </div>
  );
}

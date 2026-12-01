import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { TRACED } from './recursionSteps';

/** Стекът на извикванията стъпка по стъпка: рамките се трупат при извикване и се махат при връщане. */
export default function RecursionStackLab() {
  const [fn, setFn] = useState(0);
  const [arg, setArg] = useState(1);
  const [step, setStep] = useState(0);

  const f = TRACED[fn];
  const args = f.args[arg];
  const states = f.run(args);
  const k = Math.min(step, states.length - 1);
  const s = states[k];
  const deepest = Math.max(...states.map(x => x.stack.length));
  const calls = states.filter(x => x.kind === 'call').length;

  const pick = (i: number, j: number) => {
    setFn(i);
    setArg(j);
    setStep(0);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {TRACED.map((t, i) => (
          <DiagramButton key={t.id} active={i === fn} onClick={() => pick(i, 1)}>
            {t.title}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {f.args.map((a, j) => (
          <DiagramButton key={j} active={j === arg} onClick={() => pick(fn, j)}>
            {f.id}({a.join(', ')})
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3 flex flex-wrap items-start justify-center gap-x-6 gap-y-3">
        <pre className="rounded-lg bg-slate-900 px-3 py-2 font-mono text-[12px] leading-5 text-slate-100 sm:text-sm">{f.code.join('\n')}</pre>

        <div className="w-full max-w-[17rem]">
          <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">стек на извикванията (най-новото е най-горе)</p>
          <div className="flex min-h-[13.5rem] flex-col-reverse justify-start gap-1 rounded-lg border border-dashed border-gray-300 p-1.5 dark:border-gray-600">
            {s.stack.length === 0 && <p className="m-auto text-sm text-gray-400 dark:text-gray-500">празен</p>}
            {s.stack.map((frame, i) => {
              const top = i === s.stack.length - 1;
              const returning = top && frame.result !== undefined;
              return (
                <div
                  key={i}
                  className={`flex items-center justify-between gap-2 rounded border-2 px-2 py-1 font-mono text-xs sm:text-sm ${
                    returning
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100'
                      : top
                        ? 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100'
                        : 'border-gray-300 bg-gray-50 text-gray-600 dark:border-gray-600 dark:bg-gray-900/50 dark:text-gray-300'
                  }`}
                >
                  <span className="font-bold">{frame.label}</span>
                  <span className="text-right">{frame.result !== undefined ? `връща ${frame.result}` : top ? 'работи' : frame.note}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.max(0, k - 1))}>назад</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(states.length - 1, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(states.length - 1)}>до края</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'стъпка', value: `${k + 1} от ${states.length}` },
            { label: 'рамки сега', value: s.stack.length },
            { label: 'най-много рамки', value: deepest },
            { label: 'извиквания', value: calls },
          ]}
        />
      </div>
      <Note tone={s.kind === 'done' ? 'emerald' : s.kind === 'call' ? 'amber' : 'emerald'}>{s.text}</Note>
    </div>
  );
}

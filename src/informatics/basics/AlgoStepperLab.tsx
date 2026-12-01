import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { codeFor, TRACE_PROGRAMS } from './algoRun';

/** Кратки програми на Python, изпълнявани ред по ред, с таблица на изпълнението, която расте със стъпките. */
export default function AlgoStepperLab() {
  const [prog, setProg] = useState(0);
  const [preset, setPreset] = useState(0);
  const [pc, setPc] = useState(0);

  const p = TRACE_PROGRAMS[prog];
  const input = p.presets[preset].input;
  const steps = p.run(input);
  const code = codeFor(p, input);
  const k = Math.min(pc, steps.length);
  const cur = k > 0 ? steps[k - 1] : null;
  const done = k === steps.length;
  // в таблицата влизат само редовете, които променят променлива
  const rows = steps.slice(0, k).filter(s => s.assign);
  const shown = rows.slice(-7);

  const th = 'px-2 py-1 text-left font-semibold border-b border-gray-200 dark:border-gray-700';
  const td = 'px-2 py-0.5 border-b border-gray-100 dark:border-gray-800 font-mono';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {TRACE_PROGRAMS.map((q, i) => (
          <DiagramButton
            key={q.id}
            active={i === prog}
            onClick={() => {
              setProg(i);
              setPreset(0);
              setPc(0);
            }}
          >
            {q.label}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {p.presets.map((q, i) => (
          <DiagramButton
            key={q.label}
            active={i === preset}
            onClick={() => {
              setPreset(i);
              setPc(0);
            }}
          >
            {q.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3 flex flex-wrap items-start justify-center gap-x-6 gap-y-3">
        <pre className="min-w-0 max-w-full overflow-x-auto rounded-lg border border-slate-700 bg-slate-900 py-2 font-mono text-[13px] leading-6 text-slate-100 sm:text-sm">
          {code.map((line, i) => (
            <div key={i} className={`flex px-3 ${cur?.line === i ? 'bg-lime-500/25' : ''}`}>
              <span className="mr-3 w-4 select-none text-right text-slate-500">{i + 1}</span>
              <span className={cur?.line === i ? 'font-bold text-lime-200' : ''}>{line}</span>
            </div>
          ))}
        </pre>

        <div className="min-w-0">
          <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">таблица на изпълнението</p>
          <table className="mx-auto border-collapse text-sm">
            <thead>
              <tr>
                <th className={th}>ред</th>
                {p.vars.map(v => (
                  <th key={v} className={`${th} font-mono`}>
                    {v}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length > shown.length && (
                <tr>
                  <td className={`${td} text-gray-400`} colSpan={p.vars.length + 1}>
                    …
                  </td>
                </tr>
              )}
              {shown.map((s, i) => (
                <tr key={rows.length - shown.length + i} className={i === shown.length - 1 && cur?.assign ? 'bg-lime-50 dark:bg-lime-500/15' : ''}>
                  <td className={`${td} text-gray-500 dark:text-gray-400`}>{s.line + 1}</td>
                  {p.vars.map(v => (
                    <td key={v} className={`${td} text-gray-900 dark:text-gray-100`}>
                      {s.vars[v]}
                    </td>
                  ))}
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td className={`${td} text-gray-400`} colSpan={p.vars.length + 1}>
                    още е празна
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="mt-2 text-center font-mono text-sm text-gray-800 dark:text-gray-100">
            отпечатано: <strong>{cur?.out || '—'}</strong>
          </p>
        </div>
      </div>

      <Buttons>
        <DiagramButton onClick={() => setPc(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setPc(Math.max(0, k - 1))}>назад</DiagramButton>
        <DiagramButton onClick={() => setPc(Math.min(steps.length, k + 1))}>следващ ред</DiagramButton>
        <DiagramButton onClick={() => setPc(steps.length)}>до края</DiagramButton>
      </Buttons>
      <Note tone={done ? 'emerald' : cur ? 'amber' : 'gray'}>
        {cur ? `Стъпка ${k} от ${steps.length}, ред ${cur.line + 1}. ${cur.note}` : 'Нищо не е изпълнено. Натискай „следващ ред“ и преди всяко натискане познай какво ще се промени.'}
        {done ? ` Програмата свърши: ${code.length} реда текст, ${steps.length} изпълнени стъпки.` : ''}
      </Note>
    </div>
  );
}

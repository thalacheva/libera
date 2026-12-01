import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import StackPile from './StackPile';
import { bracketSteps } from './stackSteps';

const PRESETS = ['{[()]}()', '([)]', '(()', '())(', '{[()()]([])}'];
const MAX = 14;

/** Проверка на скоби знак по знак: отварящите лягат на стека, всяка затваряща трябва да подхожда на върха. */
export default function StackBracketLab() {
  const [text, setText] = useState(PRESETS[0]);
  const [step, setStep] = useState(0);

  const change = (t: string) => {
    setText(t.replace(/[^()[\]{}]/g, '').slice(0, MAX));
    setStep(0);
  };

  const r = bracketSteps(text);
  const total = r.steps.length;
  const k = Math.min(step, total);
  const cur = k > 0 ? r.steps[k - 1] : null;
  const done = k === total;

  const marks: Record<number, CellMark> = {};
  for (let i = 0; i < text.length; i++) marks[i] = i < k - 1 ? 'done' : i === k - 1 ? (cur?.error ? 'swap' : 'active') : i >= total ? 'dim' : undefined!;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <label className="block text-center text-sm text-gray-700 dark:text-gray-300">
        <span className="mb-1 block">скоби за проверка (до {MAX} знака – само ( ) [ ] {'{ }'})</span>
        <input
          type="text"
          value={text}
          maxLength={MAX}
          onChange={e => change(e.target.value)}
          aria-label="Низ от скоби"
          className="w-full max-w-xs rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-center font-mono text-lg tracking-widest text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        />
      </label>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p} active={p === text} onClick={() => change(p)}>
            <span className="font-mono">{p}</span>
          </DiagramButton>
        ))}
      </Buttons>

      {text.length > 0 && (
        <div className="mt-3">
          <ArrayView values={[...text]} marks={marks} pointers={k > 0 ? [{ index: k - 1, label: '▲' }] : []} indices={false} />
        </div>
      )}
      <StackPile items={cur ? cur.stack : []} hot={!!cur?.error} />

      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(total, k + 1))}>следващ знак</DiagramButton>
        <DiagramButton onClick={() => setStep(total)}>до края</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'прочетени знаци', value: `${k} от ${text.length}` },
            { label: 'в стека', value: cur ? cur.stack.length : 0 },
            { label: 'най-много в стека', value: r.maxDepth },
          ]}
        />
      </div>
      <Note tone={!done || text.length === 0 ? 'amber' : r.ok ? 'emerald' : 'rose'}>
        {text.length === 0
          ? 'Напиши няколко скоби в полето.'
          : !done
            ? (cur?.note ?? 'Четем знаците отляво надясно. Натискай „следващ знак“.')
            : r.ok
              ? `${cur!.note} Знаците свършиха и стекът е празен – скобите са правилни.`
              : r.errorAt >= 0
                ? `Грешка на знак номер ${r.errorAt + 1}: ${cur!.note}`
                : `Знаците свършиха, а в стека ${r.left === 1 ? 'остана 1 отворена скоба' : `останаха ${r.left} отворени скоби`} – никой не ги е затворил.`}
      </Note>
    </div>
  );
}

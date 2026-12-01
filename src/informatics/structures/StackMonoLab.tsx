import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import StackPile from './StackPile';
import { naiveComparisons, nextGreaterSteps } from './stackSteps';

const PRESETS: { label: string; a: number[] }[] = [
  { label: 'разбъркани', a: [5, 3, 8, 2, 7, 4, 9, 1, 6, 3] },
  { label: 'растящи', a: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { label: 'намаляващи', a: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1] },
  { label: 'планина', a: [2, 4, 6, 8, 10, 9, 7, 5, 3, 1] },
];

/** „Следващ по-голям елемент“ с монотонен стек: всеки елемент влиза веднъж и излиза най-много веднъж. */
export default function StackMonoLab() {
  const [a, setA] = useState(PRESETS[0].a);
  const [step, setStep] = useState(0);

  const steps = nextGreaterSteps(a);
  const n = a.length;
  const k = Math.min(step, n);
  const cur = k > 0 ? steps[k - 1] : null;
  const done = k === n;
  const naive = naiveComparisons(a);

  const marks: Record<number, CellMark> = {};
  for (let i = 0; i < n; i++) {
    if (i >= k) marks[i] = 'dim';
    else if (i === k - 1) marks[i] = 'active';
    else if (cur!.popped.includes(i)) marks[i] = 'swap';
    else if (cur!.stack.includes(i)) marks[i] = 'compare';
    else marks[i] = 'done';
  }
  const answers = a.map((_, i) => (cur && cur.answer[i] !== null ? a[cur.answer[i]!] : i < k && done ? '–' : i < k ? '?' : ''));

  const shuffle = () => {
    setA(Array.from({ length: 10 }, () => 1 + Math.floor(Math.random() * 10)));
    setStep(0);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <ArrayView values={a} marks={marks} bars pointers={k > 0 ? [{ index: k - 1, label: '▲' }] : []} />
      <p className="mt-2 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">следващият по-голям за всяко число (? – още чака, – няма такъв)</p>
      <ArrayView values={answers} indices={false} />
      <StackPile items={cur ? cur.stack.map(i => a[i]) : []} label="чакащи" />

      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(n, k + 1))}>следващо число</DiagramButton>
        <DiagramButton onClick={() => setStep(n)}>до края</DiagramButton>
      </Buttons>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton
            key={p.label}
            active={p.a === a}
            onClick={() => {
              setA(p.a);
              setStep(0);
            }}
          >
            {p.label}
          </DiagramButton>
        ))}
        <DiagramButton onClick={shuffle}>нови числа</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'слагания и махания', value: cur ? cur.ops : 0, tone: 'emerald' },
            { label: 'граница 2n', value: 2 * n },
            { label: 'сравнения „всеки с всеки надясно“', value: naive },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : 'amber'}>
        {k === 0
          ? 'В стека чакат числата, които още не са срещнали по-голямо от себе си. Натискай „следващо число“.'
          : done
            ? `Готово с ${cur!.ops} операции със стека. Числата, останали в него, нямат по-голямо вдясно. Обхождането „всеки с всеки надясно“ прави ${naive} сравнения.`
            : cur!.popped.length
              ? `Идва ${a[k - 1]}: то е по-голямо от ${cur!.popped.map(i => a[i]).join(', ')} на върха – ${cur!.popped.length === 1 ? 'то получава' : 'те получават'} отговора си и ${cur!.popped.length === 1 ? 'излиза' : 'излизат'}. После ${a[k - 1]} ляга на стека.`
              : `Идва ${a[k - 1]}: не е по-голямо от върха, никой не получава отговор. ${a[k - 1]} ляга на стека и чака.`}
      </Note>
    </div>
  );
}

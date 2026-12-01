import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { lis, lisChain } from './dpClassicsTables';

const PRESETS: { label: string; a: number[] }[] = [
  { label: 'разбъркан', a: [5, 2, 8, 6, 3, 6, 9, 7, 4, 10] },
  { label: 'почти подреден', a: [1, 2, 9, 3, 4, 5, 8, 6, 7, 10] },
  { label: 'намаляващ', a: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1] },
];

/** Най-дълга растяща подредица: числата се обработват едно по едно; под всяко стои дължината на най-дългата подредица, която завършва в него. */
export default function DpClassicsLisLab() {
  const [a, setA] = useState(PRESETS[0].a);
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState<number | null>(null);

  const n = a.length;
  const { len, prev } = lis(a);
  const done = step >= n;
  const cur = step - 1;
  const best = len.indexOf(Math.max(...len));
  const focus = done ? (pick ?? best) : cur;
  const chain = focus >= 0 ? lisChain(prev, focus) : [];

  const marks: Record<number, CellMark | undefined> = {};
  for (let i = 0; i < n; i++) marks[i] = i >= step ? 'dim' : undefined;
  if (!done && cur >= 0) for (let j = 0; j < cur; j++) if (a[j] < a[cur]) marks[j] = 'compare';
  for (const k of chain) marks[k] = done ? 'done' : 'active';
  if (!done && cur >= 0) marks[cur] = 'active';

  const load = (x: number[]) => {
    setA(x);
    setStep(0);
    setPick(null);
  };
  const shuffle = () => {
    const x = Array.from({ length: 10 }, (_, i) => i + 1);
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    load(x);
  };

  let note: string;
  if (step === 0) note = 'Обработваме числата отляво надясно. Натискай „следващо число“.';
  else if (!done) {
    const smaller = Array.from({ length: cur }, (_, j) => j).filter(j => a[j] < a[cur]);
    note = smaller.length
      ? `Преди ${a[cur]} по-малки са ${smaller.map(j => `${a[j]} (дължина ${len[j]})`).join(', ')}. Продължаваме най-дългата: ${len[prev[cur]]} + 1 = ${len[cur]}.`
      : `Преди ${a[cur]} няма по-малко число – подредицата започва от него: дължина 1.`;
  } else
    note = `Отговорът е най-голямото число в долния ред – ${len[best]}, а не последното. Показана е подредицата ${chain.map(k => a[k]).join(', ')}. Избери друг край с бутоните.`;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <ArrayView values={a} marks={marks} indices={false} pointers={a.map((_, i) => ({ index: i, label: i < step ? String(len[i]) : '·' }))} />
      <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">под всяко число: дължината на най-дългата растяща подредица, която завършва в него</p>

      <Buttons>
        <DiagramButton onClick={() => { setStep(0); setPick(null); }}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(n, step + 1))}>следващо число</DiagramButton>
        <DiagramButton onClick={() => setStep(n)}>до края</DiagramButton>
      </Buttons>
      {done && (
        <Buttons>
          {a.map((v, i) => (
            <DiagramButton key={i} active={focus === i} onClick={() => setPick(i)}>
              край в {v}
            </DiagramButton>
          ))}
        </Buttons>
      )}
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p.label} onClick={() => load(p.a)}>
            {p.label}
          </DiagramButton>
        ))}
        <DiagramButton onClick={shuffle}>разбъркай</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'обработени', value: `${Math.min(step, n)} от ${n}` },
            { label: 'най-дълга дотук', value: step ? Math.max(...len.slice(0, Math.min(step, n))) : 0, tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : 'amber'}>{note}</Note>
    </div>
  );
}

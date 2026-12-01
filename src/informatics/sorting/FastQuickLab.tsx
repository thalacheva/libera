import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { mulberry32, quickFrames, shuffled, type PivotRule } from './fastSortSteps';

const N = 10;
const PRESETS: { label: string; values: number[] }[] = [
  { label: 'разбъркан', values: [6, 3, 8, 1, 7, 2, 10, 5, 9, 4] },
  { label: 'подреден', values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { label: 'обърнат', values: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1] },
  { label: 'много равни', values: [4, 4, 2, 4, 4, 2, 4, 4, 4, 2] },
];
const RULES: { id: PivotRule; label: string }[] = [
  { id: 'last', label: 'последният' },
  { id: 'first', label: 'първият' },
  { id: 'median3', label: 'медиана от три' },
  { id: 'random', label: 'случаен' },
];

/** Бързо сортиране на 10 числа: разделяне около опорен елемент стъпка по стъпка, с избор на правило за опорния елемент. */
export default function FastQuickLab() {
  const [values, setValues] = useState(PRESETS[0].values);
  const [rule, setRule] = useState<PivotRule>('last');
  const [seed, setSeed] = useState(7);
  const [step, setStep] = useState(0);

  const frames = quickFrames(values, rule, seed);
  const k = Math.min(step, frames.length - 1);
  const f = frames[k];
  const last = frames[frames.length - 1];
  const done = k === frames.length - 1;

  const reset = (v: number[], r: PivotRule, s = seed) => {
    setValues(v);
    setRule(r);
    setSeed(s);
    setStep(0);
  };
  const toPartitionEnd = () => {
    let x = k + 1;
    while (x < frames.length - 1 && !frames[x].endOfPartition) x++;
    setStep(Math.min(x, frames.length - 1));
  };

  const marks: Record<number, CellMark> = {};
  f.arr.forEach((_, x) => {
    if (f.placed[x]) marks[x] = 'done';
    else if (f.lo < 0 || x < f.lo || x > f.hi) marks[x] = 'dim';
    else if (x === f.hi && !f.endOfPartition) marks[x] = 'pivot';
    else if (x === f.j) marks[x] = 'compare';
    else if (x < f.i) marks[x] = 'active';
  });
  if (f.endOfPartition) marks[f.i] = 'pivot';
  const pointers = f.lo >= 0 && !f.endOfPartition && k > 0 ? [{ index: f.i, label: '▲' }] : [];

  const worst = (N * (N - 1)) / 2;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <ArrayView values={f.arr} marks={marks} pointers={pointers} />
      <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        <span className="text-violet-600 dark:text-violet-300">лилаво</span> – опорен елемент · <span className="text-lime-700 dark:text-lime-300">зелено</span> – по-малки от него ·{' '}
        <span className="text-amber-600 dark:text-amber-300">жълто</span> – сравнява се сега · ▲ – границата
      </p>

      <div className="mt-2">
        <Readout
          items={[
            { label: 'сравнения', value: f.comparisons, tone: 'amber' },
            { label: 'размени', value: f.swaps },
            { label: 'дълбочина', value: f.maxDepth, tone: 'violet' },
          ]}
        />
      </div>
      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(frames.length - 1, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={toPartitionEnd}>до края на разделянето</DiagramButton>
        <DiagramButton onClick={() => setStep(frames.length - 1)}>до края</DiagramButton>
      </Buttons>
      <p className="mt-3 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">опорен елемент</p>
      <Buttons>
        {RULES.map(r => (
          <DiagramButton key={r.id} active={r.id === rule} onClick={() => reset(values, r.id, r.id === 'random' ? Math.floor(Math.random() * 1e9) : seed)}>
            {r.label}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="mt-3 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">масив</p>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p.label} active={p.values.join() === values.join()} onClick={() => reset(p.values, rule)}>
            {p.label}
          </DiagramButton>
        ))}
        <DiagramButton onClick={() => reset(shuffled(N, mulberry32(Math.floor(Math.random() * 1e9))), rule)}>нов случаен</DiagramButton>
      </Buttons>
      <Note tone={done ? (last.comparisons >= worst ? 'rose' : 'emerald') : 'amber'}>
        {done
          ? last.comparisons >= worst
            ? `Готово, но с ${last.comparisons} сравнения и дълбочина ${last.maxDepth} – най-лошият случай: всяко разделяне е отделяло само по един елемент.`
            : `Готово с ${last.comparisons} сравнения и дълбочина ${last.maxDepth}. Най-лошият случай за 10 елемента е ${worst} сравнения.`
          : f.text}
      </Note>
    </div>
  );
}

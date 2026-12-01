import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { mergeSteps } from './fastSortSteps';

const PRESETS: { label: string; a: number[]; b: number[] }[] = [
  { label: 'размесени', a: [2, 5, 8, 11], b: [3, 4, 9, 12, 15] },
  { label: 'редуват се', a: [1, 3, 5, 7], b: [2, 4, 6, 8] },
  { label: 'първо едните', a: [1, 2, 3, 4], b: [5, 6, 7, 8] },
  { label: 'с равни', a: [2, 4, 4, 9], b: [1, 4, 6] },
];

const label = 'mb-1 mt-2 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400';

/** Сливане на два подредени масива с два указателя – стъпка по стъпка, с брояч на сравненията. */
export default function FastMergeLab() {
  const [preset, setPreset] = useState(0);
  const [step, setStep] = useState(0);
  const { a, b } = PRESETS[preset];
  const steps = mergeSteps(a, b);
  const k = Math.min(step, steps.length - 1);
  const s = steps[k];
  const done = k === steps.length - 1;
  const n = a.length + b.length;

  const marks = (len: number, at: number): Record<number, CellMark> => {
    const m: Record<number, CellMark> = {};
    for (let x = 0; x < len; x++) m[x] = x < at ? 'dim' : x === at ? 'compare' : undefined!;
    return m;
  };
  const outValues: (number | string)[] = Array.from({ length: n }, (_, x) => (x < s.out.length ? s.out[x] : ''));
  const outMarks: Record<number, CellMark> = {};
  s.out.forEach((_, x) => (outMarks[x] = x === s.out.length - 1 && !done ? 'active' : 'done'));

  const bothLeft = s.i < a.length && s.j < b.length;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className={label}>първи подреден масив (указател i)</p>
      <ArrayView values={a} marks={marks(a.length, s.i)} pointers={s.i < a.length ? [{ index: s.i, label: 'i' }] : []} indices={false} />
      <p className={label}>втори подреден масив (указател j)</p>
      <ArrayView values={b} marks={marks(b.length, s.j)} pointers={s.j < b.length ? [{ index: s.j, label: 'j' }] : []} indices={false} />
      <p className={label}>резултат</p>
      <ArrayView values={outValues} marks={outMarks} indices={false} />

      <div className="mt-3">
        <Readout
          items={[
            { label: 'преписани', value: `${s.out.length} от ${n}` },
            { label: 'сравнения', value: s.comparisons, tone: 'amber' },
            { label: 'най-много', value: n - 1 },
          ]}
        />
      </div>
      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(steps.length - 1, k + 1))}>следваща стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(steps.length - 1)}>до края</DiagramButton>
      </Buttons>
      <Buttons>
        {PRESETS.map((p, x) => (
          <DiagramButton
            key={p.label}
            active={x === preset}
            onClick={() => {
              setPreset(x);
              setStep(0);
            }}
          >
            {p.label}
          </DiagramButton>
        ))}
      </Buttons>
      <Note tone={done ? 'emerald' : 'amber'}>
        {done
          ? `Готово: ${n} елемента са слети с ${s.comparisons} ${s.comparisons === 1 ? 'сравнение' : 'сравнения'}. Всеки елемент е преписан точно веднъж.`
          : bothLeft
            ? `Сравняваме ${a[s.i]} и ${b[s.j]}. По-малкото${a[s.i] === b[s.j] ? ' (при равни – това от първия масив)' : ''} отива в резултата и неговият указател се мести.`
            : 'Единият масив свърши. Остатъкът от другия се преписва направо – без сравнения.'}
      </Note>
    </div>
  );
}

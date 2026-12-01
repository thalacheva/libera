import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { mergeLevels, mulberry32, shuffled } from './fastSortSteps';

const N = 8;
const PRESETS: { label: string; values: number[] }[] = [
  { label: 'разбъркан', values: [5, 2, 4, 7, 1, 3, 8, 6] },
  { label: 'подреден', values: [1, 2, 3, 4, 5, 6, 7, 8] },
  { label: 'обърнат', values: [8, 7, 6, 5, 4, 3, 2, 1] },
  { label: 'най-тежък', values: [1, 5, 3, 7, 2, 6, 4, 8] },
];

/** Един ред от картината: осемте числа, разделени на блокове с дадена дължина. */
function Row({ values, block, tone, caption }: { values: number[]; block: number; tone: 'split' | 'merge' | 'final'; caption: string }) {
  const cls =
    tone === 'split'
      ? 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100'
      : tone === 'merge'
        ? 'border-lime-600 bg-lime-100 text-lime-950 dark:bg-lime-500/25 dark:text-lime-100'
        : 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100';
  const blocks: number[][] = [];
  for (let i = 0; i < values.length; i += block) blocks.push(values.slice(i, i + block));
  return (
    <div>
      <div className="flex justify-center gap-1.5 sm:gap-3">
        {blocks.map((b, k) => (
          <div key={k} className="flex">
            {b.map((v, i) => (
              <span key={i} className={`flex h-8 w-7 sm:w-9 items-center justify-center border-2 font-mono text-sm font-bold sm:text-base ${cls} ${i > 0 ? '-ml-0.5' : 'rounded-l'} ${i === b.length - 1 ? 'rounded-r' : ''}`}>
                {v}
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="mb-1.5 text-center text-[11px] text-gray-500 sm:text-xs dark:text-gray-400">{caption}</p>
    </div>
  );
}

/** Сортиране чрез сливане на 8 числа като нива: делене надолу до единични елементи, после сливане нагоре. */
export default function FastMergeSortLab() {
  const [values, setValues] = useState(PRESETS[0].values);
  const [step, setStep] = useState(0);
  const { rows, comparisons } = mergeLevels(values);
  const levels = Math.log2(N); // 3
  const total = 2 * levels; // 3 делења + 3 сливания
  const k = Math.min(step, total);
  const done = k === total;
  const sum = comparisons.reduce((s, c) => s + c, 0);
  const merged = Math.max(0, k - levels);
  const sumSoFar = comparisons.slice(0, merged + 1).reduce((s, c) => s + c, 0);

  const set = (v: number[]) => {
    setValues(v);
    setStep(0);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div>
        {/* делене: блокове 8, 4, 2, 1 */}
        {Array.from({ length: Math.min(k, levels) + 1 }, (_, d) => (
          <Row key={`s${d}`} values={values} block={N >> d} tone="split" caption={d === 0 ? 'началният масив' : `делим на две: ${1 << d} части по ${N >> d}`} />
        ))}
        {/* сливане: блокове 2, 4, 8 */}
        {Array.from({ length: merged }, (_, m) => (
          <Row
            key={`m${m}`}
            values={rows[m + 1]}
            block={2 << m}
            tone={m + 1 === levels ? 'final' : 'merge'}
            caption={`сливаме по двойки: ${N >> (m + 1)} ${N >> (m + 1) === 1 ? 'подреден масив' : 'подредени части'} по ${2 << m} – ${comparisons[m + 1]} сравнения`}
          />
        ))}
      </div>

      <Readout
        items={[
          { label: 'нива на сливане', value: `${merged} от ${levels}` },
          { label: 'сравнения', value: sumSoFar, tone: 'amber' },
          { label: 'преписвания', value: merged * N },
        ]}
      />
      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(total, k + 1))}>следваща стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(total)}>до края</DiagramButton>
      </Buttons>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p.label} active={p.values.join() === values.join()} onClick={() => set(p.values)}>
            {p.label}
          </DiagramButton>
        ))}
        <DiagramButton onClick={() => set(shuffled(N, mulberry32(Math.floor(Math.random() * 1e9))))}>нов случаен</DiagramButton>
      </Buttons>
      <Note tone={done ? 'emerald' : 'amber'}>
        {done
          ? `Подредено с ${sum} сравнения. Нивата на сливане са ${levels} = log₂ 8 и на всяко се преписват всичките 8 елемента: 3 · 8 = 24 преписвания.`
          : k < levels
            ? 'Делим всяка част на две половини. Нищо не се сравнява – деленето е безплатно.'
            : k === levels
              ? 'Стигнахме до части с по един елемент. Един елемент винаги е подреден – оттук започва сливането.'
              : 'Всеки две съседни подредени части се сливат в една, два пъти по-дълга.'}
      </Note>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { bestChange, bestChangeTable, greedyChange } from './greedyMath';

const MAX = 60;

const SYSTEMS: { label: string; coins: number[]; unit: string }[] = [
  { label: 'евро', coins: [1, 2, 5, 10, 20, 50], unit: 'цента' },
  { label: '1, 3, 4', coins: [1, 3, 4], unit: '' },
  { label: '1, 5, 12', coins: [1, 5, 12], unit: '' },
  { label: 'стари британски', coins: [1, 3, 6, 12, 24, 30], unit: 'пенса' },
];

function Coins({ coins, tone }: { coins: number[]; tone: 'lime' | 'amber' }) {
  return (
    <div className="flex min-h-9 flex-wrap items-center justify-center gap-1">
      {coins.map((c, i) => (
        <span
          key={i}
          className={`flex h-8 min-w-8 items-center justify-center rounded-full border-2 px-1 font-mono text-sm font-bold ${
            tone === 'lime' ? 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100' : 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100'
          }`}
        >
          {c}
        </span>
      ))}
    </div>
  );
}

/** Ресто с различни монетни системи: алчното решение срещу най-доброто и лентата на сумите, при които алчното греши. */
export default function GreedyChangeLab() {
  const [sys, setSys] = useState(1);
  const [amount, setAmount] = useState(6);
  const { coins, unit } = SYSTEMS[sys];

  const bad = useMemo(() => {
    const { count } = bestChangeTable(coins, MAX);
    return Array.from({ length: MAX + 1 }, (_, a) => a > 0 && (greedyChange(coins, a)?.length ?? Infinity) > count[a]);
  }, [coins]);

  const greedy = greedyChange(coins, amount) ?? [];
  const best = bestChange(coins, amount) ?? [];
  const fails = bad[amount];
  const badCount = bad.filter(Boolean).length;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">монети в обращение</p>
      <Buttons>
        {SYSTEMS.map((s, i) => (
          <DiagramButton key={s.label} active={i === sys} onClick={() => setSys(i)}>
            {s.label}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="mt-2 text-center font-mono text-sm text-gray-800 dark:text-gray-100">
        {coins.join(', ')} {unit}
      </p>
      <Sliders>
        <Slider label="сума" value={amount} onChange={setAmount} min={1} max={MAX} step={1} tone="emerald" />
      </Sliders>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">алчно: винаги най-голямата възможна</p>
          <Coins coins={greedy} tone={fails ? 'amber' : 'lime'} />
        </div>
        <div>
          <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">най-малко монети изобщо</p>
          <Coins coins={best} tone="lime" />
        </div>
      </div>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'алчно', value: `${greedy.length} бр.`, tone: fails ? 'rose' : 'emerald' },
            { label: 'най-добро', value: `${best.length} бр.`, tone: 'emerald' },
          ]}
        />
      </div>

      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">сумите от 1 до {MAX}: в червено са тези, при които алчното ресто не е най-доброто</p>
      <div className="mx-auto grid max-w-md select-none gap-0.5" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }}>
        {Array.from({ length: MAX }, (_, k) => k + 1).map(a => (
          <button
            key={a}
            type="button"
            aria-label={`сума ${a}${bad[a] ? ' – алчното греши' : ''}`}
            aria-pressed={a === amount}
            onClick={() => setAmount(a)}
            className={`h-6 rounded-sm font-mono text-[10px] ${
              bad[a] ? 'bg-rose-200 text-rose-900 dark:bg-rose-500/40 dark:text-rose-100' : 'bg-gray-100 text-gray-600 dark:bg-gray-900/50 dark:text-gray-400'
            } ${a === amount ? 'ring-2 ring-lime-600' : ''}`}
          >
            {a}
          </button>
        ))}
      </div>

      <Note tone={fails ? 'rose' : 'emerald'}>
        {fails
          ? `За ${amount} алчният дава ${greedy.length} монети, а може с ${best.length}. Голямата монета в началото е затворила пътя към по-доброто решение.`
          : badCount === 0
            ? 'При тези монети алчното ресто е най-доброто за всяка сума – няма нито едно червено квадратче.'
            : `За ${amount} алчното ресто е най-доброто. Но при тези монети то греши за ${badCount} от първите ${MAX} суми – докосни някое червено квадратче.`}
      </Note>
    </div>
  );
}

import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import DpClassicsGrid, { type GridMark } from './DpClassicsGrid';
import { knapsackTable, knapsackTrace, type Item } from './dpClassicsTables';

const CAP = 8;
const START: Item[] = [
  { name: 'А', w: 2, v: 3 },
  { name: 'Б', w: 3, v: 4 },
  { name: 'В', w: 4, v: 6 },
  { name: 'Г', w: 5, v: 7 },
];
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Раница 0/1 с четири предмета и вместимост 8: таблицата се попълва клетка по клетка, после се връщаме назад за избраните предмети. */
export default function DpClassicsKnapsackLab() {
  const [items, setItems] = useState<Item[]>(START);
  const cells = items.length * (CAP + 1);
  const [step, setStep] = useState(0);

  const dp = knapsackTable(items, CAP);
  const done = step >= cells;
  // текущата клетка: последната попълнена
  const ci = step === 0 ? 0 : Math.floor((step - 1) / (CAP + 1)) + 1;
  const cc = step === 0 ? -1 : (step - 1) % (CAP + 1);
  const { taken, path } = knapsackTrace(items, dp, CAP);

  const change = (k: number, field: 'w' | 'v', d: number) => {
    setItems(items.map((it, i) => (i === k ? { ...it, [field]: clamp(it[field] + d, 1, field === 'w' ? 8 : 20) } : it)));
    setStep(0);
  };

  const shown = dp.map((row, i) => row.map((v, c) => (i === 0 || (i - 1) * (CAP + 1) + c < step ? v : null)));
  const it = ci > 0 ? items[ci - 1] : null;
  const fits = it !== null && cc >= it.w;

  const mark = (i: number, c: number): GridMark | undefined => {
    if (done) return path.some(p => p[0] === i && p[1] === c) ? 'path' : undefined;
    if (i === ci && c === cc) return 'current';
    if (ci > 0 && i === ci - 1 && c === cc) return 'skip';
    if (it && fits && i === ci - 1 && c === cc - it.w) return 'take';
    return undefined;
  };

  const small = 'h-7 w-7 rounded border border-gray-300 text-sm font-bold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700/60';

  let note: string;
  if (step === 0) note = 'Ред „—“ е без нито един предмет: навсякъде 0. Натискай „следваща клетка“.';
  else if (done)
    note = taken.length
      ? `Готово: най-много ${dp[items.length][CAP]} € с предметите ${taken.map(k => items[k].name).join(', ')} (тегло ${taken.reduce((s, k) => s + items[k].w, 0)} kg). Зелените клетки са пътят назад: където числото се различава от горното, предметът е взет.`
      : 'Нито един предмет не се побира в раницата.';
  else if (!fits) note = `Предмет ${it!.name} тежи ${it!.w} kg и не се побира във вместимост ${cc} – преписваме горната клетка: ${dp[ci][cc]}.`;
  else
    note = `Предмет ${it!.name} при вместимост ${cc}: не го вземам → ${dp[ci - 1][cc]}; вземам го → ${dp[ci - 1][cc - it!.w]} + ${it!.v} = ${dp[ci - 1][cc - it!.w] + it!.v}. По-голямото е ${dp[ci][cc]}.`;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="mx-auto mb-3 grid max-w-md grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-gray-800 dark:text-gray-100">
        {items.map((x, k) => (
          <div key={x.name} className={`flex flex-wrap items-center gap-1 rounded-lg border px-2 py-1 ${done && taken.includes(k) ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15' : 'border-gray-200 dark:border-gray-700'}`}>
            <span className="w-4 font-bold">{x.name}</span>
            <button type="button" aria-label={`по-лек ${x.name}`} className={small} onClick={() => change(k, 'w', -1)}>
              −
            </button>
            <span className="w-10 text-center font-mono">{x.w} kg</span>
            <button type="button" aria-label={`по-тежък ${x.name}`} className={small} onClick={() => change(k, 'w', 1)}>
              +
            </button>
            <button type="button" aria-label={`по-евтин ${x.name}`} className={small} onClick={() => change(k, 'v', -1)}>
              −
            </button>
            <span className="w-10 text-center font-mono">{x.v} €</span>
            <button type="button" aria-label={`по-скъп ${x.name}`} className={small} onClick={() => change(k, 'v', 1)}>
              +
            </button>
          </div>
        ))}
      </div>

      <DpClassicsGrid
        corner="kg →"
        rows={['—', ...items.map(x => x.name)]}
        cols={Array.from({ length: CAP + 1 }, (_, c) => String(c))}
        cells={shown}
        mark={mark}
      />
      <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        <span className="text-amber-600 dark:text-amber-400">жълто</span> – не вземам · <span className="text-sky-600 dark:text-sky-400">синьо</span> – вземам (и добавям цената) ·{' '}
        <span className="text-lime-700 dark:text-lime-300">зелено</span> – клетката, която попълваме
      </p>

      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(cells, step + 1))}>следваща клетка</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(cells, (Math.floor(step / (CAP + 1)) + 1) * (CAP + 1)))}>до края на реда</DiagramButton>
        <DiagramButton onClick={() => setStep(cells)}>до края</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'вместимост', value: `${CAP} kg` },
            { label: 'клетки', value: `${Math.min(step, cells)} от ${cells}` },
            { label: 'отговор', value: done ? `${dp[items.length][CAP]} €` : '…', tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : 'amber'}>{note}</Note>
    </div>
  );
}

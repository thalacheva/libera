import { useMemo, useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { insertionCount, mergeSortCount, mulberry32, quickCount, shuffled } from './fastSortSteps';

const SIZES = [16, 64, 256, 1024];
const DATA = [
  { id: 'random', label: 'разбъркан' },
  { id: 'sorted', label: 'подреден' },
  { id: 'reversed', label: 'обърнат' },
] as const;
type DataId = (typeof DATA)[number]['id'];

const fmt = (v: number) => Math.round(v).toLocaleString('bg-BG').replace(/\s/g, ' ');

/** Колко сравнения правят четири сортировки върху един и същ масив – при различна дължина и различна подредба. */
export default function FastRaceLab() {
  const [n, setN] = useState(256);
  const [data, setData] = useState<DataId>('random');

  const rows = useMemo(() => {
    const base = Array.from({ length: n }, (_, i) => i + 1);
    const arr = data === 'random' ? shuffled(n, mulberry32(n)) : data === 'sorted' ? base : base.reverse();
    return [
      { label: 'вмъкване', value: insertionCount(arr), color: 'bg-rose-500' },
      { label: 'сливане', value: mergeSortCount(arr).comparisons, color: 'bg-lime-500' },
      { label: 'бързо, опорен – последният', value: quickCount(arr, 'last').comparisons, color: 'bg-violet-500' },
      { label: 'бързо, опорен – случаен', value: quickCount(arr, 'random', 3).comparisons, color: 'bg-sky-500' },
    ];
  }, [n, data]);

  const top = Math.max(...rows.map(r => r.value));
  const nlogn = n * Math.log2(n);
  const half = (n * (n - 1)) / 2;
  const quickBad = rows[2].value >= half;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {SIZES.map(s => (
          <DiagramButton key={s} active={s === n} onClick={() => setN(s)}>
            n = {s}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {DATA.map(d => (
          <DiagramButton key={d.id} active={d.id === data} onClick={() => setData(d.id)}>
            {d.label}
          </DiagramButton>
        ))}
      </Buttons>

      <ul className="mx-auto mt-4 max-w-xl space-y-2">
        {rows.map(r => (
          <li key={r.label}>
            <div className="flex items-baseline justify-between gap-2 text-sm text-gray-800 dark:text-gray-100">
              <span>{r.label}</span>
              <span className="font-mono font-bold">{fmt(r.value)}</span>
            </div>
            <div className="h-3 overflow-hidden rounded bg-gray-200 dark:bg-gray-700">
              <div className={`h-full ${r.color}`} style={{ width: `${Math.max(0.5, (r.value / top) * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-center font-mono text-xs sm:text-sm text-gray-700 dark:text-gray-300">
        n · log₂ n = {fmt(nlogn)} &nbsp;·&nbsp; n(n − 1)/2 = {fmt(half)}
      </p>
      <Note tone={quickBad ? 'rose' : 'emerald'}>
        {quickBad
          ? `Върху ${data === 'sorted' ? 'подреден' : 'обърнат'} масив бързото сортиране с последния елемент за опорен прави всичките ${fmt(half)} сравнения. Случайният опорен елемент го спасява.`
          : data === 'random'
            ? `При n = ${n} вмъкването прави ${fmt(rows[0].value / rows[1].value)} пъти повече сравнения от сливането. Увеличи n и виж как разликата расте.`
            : 'Тук вмъкването печели – но само защото масивът вече е подреден.'}
      </Note>
    </div>
  );
}

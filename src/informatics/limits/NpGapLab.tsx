import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Note } from '~/geometry/diagram';
import { formatLog, humanTime, log10Factorial } from '../basics/complexityMath';

const lg = Math.log10;
const SPEED = 9; // 10⁹ стъпки в секунда

const ROWS: { name: string; formula: string; log: (n: number) => number; tone: string }[] = [
  { name: 'проверка на готова обиколка', formula: 'n', log: n => lg(n), tone: 'text-emerald-600 dark:text-emerald-400' },
  { name: 'най-близък съсед (без гаранция)', formula: 'n²', log: n => 2 * lg(n), tone: 'text-sky-600 dark:text-sky-400' },
  { name: 'точно: ДП по подмножества', formula: 'n²·2ⁿ', log: n => 2 * lg(n) + n * lg(2), tone: 'text-amber-600 dark:text-amber-400' },
  { name: 'точно: всички обиколки', formula: 'n·(n − 1)!/2', log: n => lg(n) + log10Factorial(n - 1) - lg(2), tone: 'text-rose-600 dark:text-rose-400' },
];

/** Пропастта между проверката и търсенето при търговския пътник: стъпки и време за избран брой градове. */
export default function NpGapLab() {
  const [n, setN] = useState(15);
  const th = 'px-2 py-1.5 text-left font-semibold border-b border-gray-200 dark:border-gray-700';
  const td = 'px-2 py-1.5 border-b border-gray-100 dark:border-gray-800';
  const dp = ROWS[2].log(n) - SPEED;
  const memory = lg(n) + n * lg(2) + lg(8); // байтове за таблицата n·2ⁿ числа по 8 байта

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Sliders>
        <Slider label="градове" value={n} onChange={setN} min={5} max={60} step={1} tone="emerald" />
      </Sliders>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead>
            <tr>
              <th className={th}>какво правим</th>
              <th className={th}>стъпки</th>
              <th className={th}>време при 10⁹ в секунда</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(r => (
              <tr key={r.name}>
                <td className={td}>
                  {r.name} <span className={`font-mono font-bold whitespace-nowrap ${r.tone}`}>{r.formula}</span>
                </td>
                <td className={`${td} font-mono whitespace-nowrap`}>{formatLog(r.log(n))}</td>
                <td className={td}>{humanTime(r.log(n) - SPEED)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Note tone={dp <= 0 ? 'emerald' : dp <= lg(86400) ? 'amber' : 'rose'}>
        {dp <= 0
          ? `При ${n} града точното решение още излиза за под секунда, ако се смята умно. Изброяването на всички обиколки вече е друга история.`
          : dp <= lg(86400)
            ? `При ${n} града и умният точен метод чака – а таблицата му иска около ${formatLog(memory - 9)} GB памет.`
            : `При ${n} града точните методи са извън обсега ни, а проверката на готова обиколка остава ${n} събирания.`}
      </Note>
    </div>
  );
}

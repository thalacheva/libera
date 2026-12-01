import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { formatLog, humanTime, sup, verdict } from '../basics/complexityMath';

const SIZES = [3, 4, 5, 6];
const lg = Math.log10;

/** Четири начина да се отговаря на заявки за сбор – брой операции и време при 10⁸ операции в секунда. */
export default function RangeCompareLab() {
  const [n, setN] = useState(5);
  const [q, setQ] = useState(5);
  const [changing, setChanging] = useState(false);

  const N = 10 ** n;
  const log2n = Math.ceil(Math.log2(N));
  // при променящи се данни половината операции са промени, половината – заявки
  const half = lg(10 ** q / 2);
  const rows: { name: string; how: string; log: number }[] = changing
    ? [
        { name: 'пеша', how: 'промяна 1, заявка до n', log: lg(10 ** half + 10 ** (half + n)) },
        { name: 'префиксни суми', how: 'промяна до n, заявка 1', log: lg(N + 10 ** (half + n) + 10 ** half) },
        { name: 'дърво на Фенуик', how: `и двете до ${log2n}`, log: lg(N + 10 ** q * log2n) },
        { name: 'дърво на отсечките', how: `и двете до ${2 * log2n}`, log: lg(2 * N + 10 ** q * 2 * log2n) },
      ]
    : [
        { name: 'пеша', how: 'заявка до n', log: q + n },
        { name: 'префиксни суми', how: 'n за p, заявка 1', log: lg(N + 10 ** q) },
        { name: 'дърво на Фенуик', how: `n за строеж, заявка до ${log2n}`, log: lg(N + 10 ** q * log2n) },
        { name: 'дърво на отсечките', how: `2n за строеж, заявка до ${2 * log2n}`, log: lg(2 * N + 10 ** q * 2 * log2n) },
      ];

  const TONE = { ok: 'text-emerald-700 dark:text-emerald-300', risky: 'text-amber-600 dark:text-amber-400', slow: 'text-rose-600 dark:text-rose-400' };
  const WORD = { ok: 'бързо', risky: 'на ръба', slow: 'бавно' };
  const th = 'px-2 py-1.5 text-left font-semibold border-b border-gray-200 dark:border-gray-700';
  const td = 'px-2 py-1.5 border-b border-gray-100 dark:border-gray-800';
  const caption = 'mb-1 mt-3 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">дължина на масива n</p>
      <Buttons>
        {SIZES.map(s => (
          <DiagramButton key={s} active={s === n} onClick={() => setN(s)}>
            10{sup(s)}
          </DiagramButton>
        ))}
      </Buttons>
      <p className={caption}>брой операции q</p>
      <Buttons>
        {SIZES.map(s => (
          <DiagramButton key={s} active={s === q} onClick={() => setQ(s)}>
            10{sup(s)}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        <DiagramButton active={!changing} onClick={() => setChanging(false)}>
          само заявки
        </DiagramButton>
        <DiagramButton active={changing} onClick={() => setChanging(true)}>
          заявки и промени
        </DiagramButton>
      </Buttons>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead>
            <tr>
              <th className={th}>начин</th>
              <th className={th}>операции</th>
              <th className={th}>време</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => {
              const sec = row.log - 8;
              const v = verdict(sec);
              return (
                <tr key={row.name}>
                  <td className={td}>
                    <span className="font-semibold">{row.name}</span>
                    <span className="block text-[11px] text-gray-500 dark:text-gray-400">{row.how}</span>
                  </td>
                  <td className={`${td} font-mono`}>{formatLog(row.log)}</td>
                  <td className={`${td} font-mono ${TONE[v]}`}>
                    {humanTime(sec)}
                    <span className="block text-[11px]">{WORD[v]}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Note tone={changing ? 'amber' : 'emerald'}>
        {changing
          ? 'Когато данните се менят, префиксните суми губят предимството си: всяка промяна иска ново пресмятане на p. Двете дървета плащат малко и за заявка, и за промяна.'
          : 'Когато данните не се менят, префиксните суми са ненадминати: едно минаване и после всяка заявка е едно изваждане.'}
      </Note>
    </div>
  );
}

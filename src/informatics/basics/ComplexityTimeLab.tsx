import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { formatLog, GROWTHS, humanTime, sup, verdict } from './complexityMath';

const SIZES = [10, 20, 50, 100, 1000, 1e4, 1e5, 1e6, 1e9];
const label = (n: number) => (n < 1e4 ? String(n) : `10${sup(Math.round(Math.log10(n)))}`);

const SPEEDS = [
  { label: 'C++: 10⁸ в секунда', log: 8 },
  { label: 'Python: 10⁷ в секунда', log: 7 },
];

const BADGE = {
  ok: ['✓', 'text-emerald-600 dark:text-emerald-400'],
  risky: ['?', 'text-amber-600 dark:text-amber-400'],
  slow: ['✗', 'text-rose-600 dark:text-rose-400'],
} as const;

/** За избрано n: колко операции прави алгоритъм с всяка сложност и колко време е това при дадена скорост. */
export default function ComplexityTimeLab() {
  const [n, setN] = useState(1e5);
  const [speed, setSpeed] = useState(0);
  const rows = GROWTHS.map(g => {
    const ops = g.log10(n);
    const sec = ops - SPEEDS[speed].log;
    return { g, ops, sec, v: verdict(sec) };
  });
  const best = [...rows].reverse().find(r => r.v === 'ok');

  const th = 'px-2 py-1.5 text-left font-semibold border-b border-gray-200 dark:border-gray-700';
  const td = 'px-2 py-1.5 border-b border-gray-100 dark:border-gray-800';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">размер на входа n</p>
      <Buttons>
        {SIZES.map(s => (
          <DiagramButton key={s} active={s === n} onClick={() => setN(s)}>
            {label(s)}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {SPEEDS.map((s, i) => (
          <DiagramButton key={s.label} active={i === speed} onClick={() => setSpeed(i)}>
            {s.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead>
            <tr>
              <th className={th}>сложност</th>
              <th className={th}>операции</th>
              <th className={th}>време</th>
              <th className={`${th} text-center`}>1 s</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.g.id}>
                <td className={`${td} font-mono font-bold ${r.g.tone}`}>{r.g.label}</td>
                <td className={`${td} font-mono`}>{formatLog(r.ops)}</td>
                <td className={td}>{humanTime(r.sec)}</td>
                <td className={`${td} text-center font-bold ${BADGE[r.v][1]}`}>{BADGE[r.v][0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Note tone={best ? 'emerald' : 'rose'}>
        {best
          ? `При n = ${label(n)} за една секунда със сигурност минава всичко до ${best.g.label}. „?“ значи на ръба – зависи от константата.`
          : `При n = ${label(n)} нищо от таблицата не минава за секунда.`}
      </Note>
    </div>
  );
}

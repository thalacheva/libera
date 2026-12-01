import { useMemo, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { randomHeights } from './bstTree';

const SIZES = [15, 31, 100, 300, 1000];
const TRIALS = 200;
const dec = (v: number, d = 1) => v.toLocaleString('bg-BG', { minimumFractionDigits: d, maximumFractionDigits: d });

/** 200 дървета с n ключа, вмъкнати в случаен ред: колко високи излизат спрямо най-доброто и най-лошото възможно. */
export default function BstHeightLab() {
  const [n, setN] = useState(100);
  const [seed, setSeed] = useState(1);

  const { heights, avgDepth } = useMemo(() => randomHeights(n, TRIALS, seed * 7919 + n), [n, seed]);
  const best = Math.floor(Math.log2(n));
  const lo = Math.min(...heights);
  const hi = Math.max(...heights);
  const avg = heights.reduce((s, v) => s + v, 0) / TRIALS;
  const from = best;
  const to = hi + 1;
  const counts = Array.from({ length: to - from + 1 }, (_, i) => heights.filter(h => h === from + i).length);
  const top = Math.max(...counts);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {SIZES.map(s => (
          <DiagramButton key={s} active={s === n} onClick={() => setN(s)}>
            n = {s}
          </DiagramButton>
        ))}
        <DiagramButton onClick={() => setSeed(seed + 1)}>нови 200 опита</DiagramButton>
      </Buttons>

      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">колко от {TRIALS}-те дървета имат дадена височина</p>
      <div className="mx-auto flex h-32 max-w-md items-end gap-px">
        {counts.map((c, i) => (
          <div key={i} className="flex h-full flex-1 flex-col justify-end">
            <div className={`rounded-t ${from + i === best ? 'bg-emerald-500' : 'bg-lime-500'}`} style={{ height: `${(c / top) * 100}%`, minHeight: c ? 2 : 0 }} title={`височина ${from + i}: ${c}`} />
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-md gap-px font-mono text-[10px] text-gray-500 dark:text-gray-400">
        {counts.map((_, i) => (
          <span key={i} className="flex-1 text-center">
            {counts.length <= 14 || i % 2 === 0 ? from + i : ''}
          </span>
        ))}
      </div>
      <p className="mb-2 text-center text-xs text-gray-600 dark:text-gray-400">височина (скалата започва от най-малката възможна – {best})</p>

      <Readout
        items={[
          { label: 'най-малка възможна', value: best, tone: 'emerald' },
          { label: 'средна', value: dec(avg) },
          { label: 'от–до', value: `${lo}–${hi}` },
          { label: 'верига', value: n - 1, tone: 'rose' },
          { label: 'средна дълбочина на възел', value: dec(avgDepth) },
        ]}
      />
      <Note tone="emerald">
        Случайният ред дава дървета около {dec(avg / best)} пъти по-високи от идеалното – далеч от веригата с височина {n - 1}. За средната дълбочина теорията
        предвижда около 1,39 · log₂ n − 2,85 = {dec(1.39 * Math.log2(n) - 2.85)}.
      </Note>
    </div>
  );
}

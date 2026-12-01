/** Състояние на клетка в масива – определя цвета ѝ. */
export type CellMark = 'active' | 'compare' | 'swap' | 'done' | 'pivot' | 'found' | 'dim';

const BOX: Record<CellMark | 'plain', string> = {
  plain: 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100',
  active: 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100',
  compare: 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100',
  swap: 'border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-500/25 dark:text-rose-100',
  done: 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100',
  pivot: 'border-violet-500 bg-violet-100 text-violet-950 dark:bg-violet-500/25 dark:text-violet-100',
  found: 'border-sky-500 bg-sky-100 text-sky-950 dark:bg-sky-500/25 dark:text-sky-100',
  dim: 'border-gray-200 bg-gray-50 text-gray-400 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-500',
};
const BAR: Record<CellMark | 'plain', string> = {
  plain: 'bg-gray-400 dark:bg-gray-500',
  active: 'bg-lime-500',
  compare: 'bg-amber-500',
  swap: 'bg-rose-500',
  done: 'bg-emerald-500',
  pivot: 'bg-violet-500',
  found: 'bg-sky-500',
  dim: 'bg-gray-200 dark:bg-gray-700',
};

/**
 * Масив като редица от клетки (или стълбчета) – общ за лабораториите по информатика.
 * marks[i] оцветява клетка i; pointers слага надписи под клетките (напр. „i“, „ляво“, „среда“).
 * До 16 елемента се побират на телефон (390 px); при повече използвай bars без числа.
 */
export default function ArrayView({
  values,
  marks = {},
  pointers = [],
  bars = false,
  indices = true,
  max,
}: {
  values: (number | string)[];
  marks?: Record<number, CellMark | undefined>;
  pointers?: { index: number; label: string }[];
  /** Стълбчета с височина според стойността (само за числа). */
  bars?: boolean;
  /** Номерата на клетките (от 0) под тях. */
  indices?: boolean;
  /** Най-голямата стойност за мащаба на стълбчетата; по подразбиране – най-голямата в масива. */
  max?: number;
}) {
  const n = values.length;
  const top = max ?? Math.max(1, ...values.map(v => (typeof v === 'number' ? v : 0)));
  const small = n > 12;
  return (
    <div className="mx-auto grid w-full select-none gap-x-0.5 sm:gap-x-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, ${bars ? '2rem' : '2.6rem'}))`, justifyContent: 'center' }}>
      {values.map((v, i) => {
        const m = marks[i] ?? 'plain';
        return bars ? (
          <div key={i} className="flex h-28 flex-col justify-end">
            <div className={`rounded-t ${BAR[m]}`} style={{ height: `${Math.max(4, ((typeof v === 'number' ? v : 0) / top) * 100)}%` }} />
          </div>
        ) : (
          <div key={i} className={`flex h-9 items-center justify-center rounded border-2 font-mono font-bold ${small ? 'text-xs' : 'text-sm sm:text-base'} ${BOX[m]}`}>
            {v}
          </div>
        );
      })}
      {bars &&
        values.map((v, i) => (
          <span key={`v${i}`} className={`text-center font-mono ${small ? 'text-[10px]' : 'text-xs'} text-gray-800 dark:text-gray-100`}>
            {v}
          </span>
        ))}
      {indices &&
        values.map((_, i) => (
          <span key={`i${i}`} className="text-center font-mono text-[10px] text-gray-400 dark:text-gray-500">
            {i}
          </span>
        ))}
      {pointers.length > 0 &&
        values.map((_, i) => (
          <span key={`p${i}`} className="min-h-4 text-center font-mono text-[10px] font-bold leading-tight text-lime-700 sm:text-xs dark:text-lime-300">
            {pointers
              .filter(p => p.index === i)
              .map(p => p.label)
              .join(' ')}
          </span>
        ))}
    </div>
  );
}

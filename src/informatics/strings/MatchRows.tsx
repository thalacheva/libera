import type { CellMark } from '~/informatics/ArrayView';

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

/**
 * Текст и образец един под друг: образецът стои под текста, изместен с shift клетки.
 * До 19 знака се побират на телефон (390 px).
 */
export default function MatchRows({
  text,
  pattern,
  shift,
  textMarks = {},
  patMarks = {},
}: {
  text: string[];
  pattern: string[];
  shift: number;
  textMarks?: Record<number, CellMark | undefined>;
  patMarks?: Record<number, CellMark | undefined>;
}) {
  const n = Math.max(text.length, 1);
  const small = n > 13;
  const cell = `flex h-8 items-center justify-center rounded border-2 font-mono font-bold ${small ? 'text-xs' : 'text-sm sm:text-base'}`;
  return (
    <div className="mx-auto grid w-full select-none gap-x-0.5 gap-y-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 2.2rem))`, justifyContent: 'center' }}>
      {text.map((c, i) => (
        <div key={`t${i}`} className={`${cell} ${BOX[textMarks[i] ?? 'plain']}`} style={{ gridRow: 1, gridColumn: i + 1 }}>
          {c}
        </div>
      ))}
      {text.map((_, i) => (
        <span key={`i${i}`} className="text-center font-mono text-[10px] leading-none text-gray-400 dark:text-gray-500" style={{ gridRow: 2, gridColumn: i + 1 }}>
          {i}
        </span>
      ))}
      {pattern.map((c, j) =>
        shift + j < n ? (
          <div key={`p${j}`} className={`${cell} ${BOX[patMarks[j] ?? 'plain']}`} style={{ gridRow: 3, gridColumn: shift + j + 1 }}>
            {c}
          </div>
        ) : null
      )}
    </div>
  );
}

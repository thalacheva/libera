import type { CellMark } from '~/informatics/ArrayView';

const FILL: Record<CellMark | 'plain', string> = {
  plain: 'fill-white stroke-gray-400 dark:fill-gray-900 dark:stroke-gray-500',
  active: 'fill-lime-200 stroke-lime-600 dark:fill-lime-500/30',
  compare: 'fill-amber-100 stroke-amber-500 dark:fill-amber-500/25',
  swap: 'fill-rose-100 stroke-rose-500 dark:fill-rose-500/25',
  done: 'fill-emerald-100 stroke-emerald-500 dark:fill-emerald-500/25',
  pivot: 'fill-violet-100 stroke-violet-500 dark:fill-violet-500/25',
  found: 'fill-sky-100 stroke-sky-500 dark:fill-sky-500/25',
  dim: 'fill-gray-50 stroke-gray-200 dark:fill-gray-800/50 dark:stroke-gray-700',
};

const W = 340;
const STEP = 44;

/** Мястото на клетка i от масива в чертежа на дървото: нивото е ⌊log₂(i + 1)⌋. */
function place(i: number) {
  const depth = Math.floor(Math.log2(i + 1));
  const k = i + 1 - 2 ** depth;
  return { x: ((k + 0.5) / 2 ** depth) * W, y: 20 + depth * STEP };
}

/**
 * Масив, нарисуван като двоично дърво: клетка i има деца 2i + 1 и 2i + 2.
 * size – колко от първите клетки влизат в дървото; onPick – докосване на възел.
 */
export default function HeapTreeView({
  values,
  size = values.length,
  marks = {},
  picked,
  onPick,
  levels,
}: {
  values: number[];
  size?: number;
  marks?: Record<number, CellMark | undefined>;
  picked?: number | null;
  onPick?: (i: number) => void;
  /** Брой нива, за които да се запази място (за да не подскача чертежът при добавяне). */
  levels?: number;
}) {
  const n = Math.min(size, values.length);
  const depth = Math.max(levels ?? 0, n > 0 ? Math.floor(Math.log2(n)) + 1 : 1);
  const r = depth >= 4 ? 13 : 15;
  return (
    <svg viewBox={`0 0 ${W} ${depth * STEP + 14}`} className="mx-auto block w-full max-w-md select-none" role="img" aria-label="Пирамидата като двоично дърво">
      {Array.from({ length: n }, (_, i) => i)
        .filter(i => i > 0)
        .map(i => {
          const a = place(Math.floor((i - 1) / 2));
          const b = place(i);
          return <line key={`e${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-gray-400 dark:stroke-gray-500" strokeWidth="1.4" />;
        })}
      {Array.from({ length: n }, (_, i) => {
        const p = place(i);
        const m = marks[i] ?? 'plain';
        return (
          <g key={i} onClick={onPick ? () => onPick(i) : undefined} className={onPick ? 'cursor-pointer' : undefined}>
            <circle cx={p.x} cy={p.y} r={r} className={FILL[m]} strokeWidth={picked === i ? 3.5 : 1.6} />
            <text x={p.x} y={p.y + 4} fontSize={depth >= 4 ? 11 : 12.5} textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono font-bold pointer-events-none">
              {values[i]}
            </text>
            <text x={p.x} y={p.y + r + 10} fontSize="8.5" textAnchor="middle" className="fill-gray-400 dark:fill-gray-500 font-mono pointer-events-none">
              {i}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

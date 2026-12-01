/** Стек, нарисуван като редица от кутийки: дъното е вляво, върхът – вдясно. */
export default function StackPile({ items, label = 'стек', hot = false }: { items: (string | number)[]; label?: string; hot?: boolean }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{label}: дъно</span>
      <span className="flex min-h-9 min-w-10 flex-wrap items-center gap-1 rounded-lg border-2 border-r-0 border-dashed border-gray-300 px-1.5 py-1 dark:border-gray-600">
        {items.length === 0 && <span className="text-xs text-gray-400 dark:text-gray-500">празен</span>}
        {items.map((v, i) => (
          <span
            key={i}
            className={`flex h-7 min-w-7 items-center justify-center rounded border-2 px-1 font-mono text-sm font-bold ${
              i === items.length - 1
                ? hot
                  ? 'border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-500/25 dark:text-rose-100'
                  : 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100'
                : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100'
            }`}
          >
            {v}
          </span>
        ))}
      </span>
      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">връх</span>
    </div>
  );
}

export type GridMark = 'path' | 'current' | 'skip' | 'take' | 'match' | 'picked';

const CLS: Record<GridMark | 'plain', string> = {
  plain: 'border-gray-200 bg-white text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100',
  path: 'border-emerald-500 bg-emerald-100 text-emerald-950 font-bold dark:bg-emerald-500/25 dark:text-emerald-100',
  current: 'border-lime-600 bg-lime-200 text-lime-950 font-bold dark:bg-lime-500/30 dark:text-lime-100',
  skip: 'border-amber-500 bg-amber-100 text-amber-950 font-bold dark:bg-amber-500/25 dark:text-amber-100',
  take: 'border-sky-500 bg-sky-100 text-sky-950 font-bold dark:bg-sky-500/25 dark:text-sky-100',
  match: 'border-violet-400 bg-violet-50 text-violet-950 dark:bg-violet-500/15 dark:text-violet-100',
  picked: 'border-rose-500 bg-rose-100 text-rose-950 font-bold dark:bg-rose-500/25 dark:text-rose-100',
};

/**
 * Таблица на ДП с надписи на редовете и колоните. cells[i][j] === null значи „още не е попълнена“.
 * Широките таблици се плъзгат настрани в собствената си кутия.
 */
export default function DpClassicsGrid({
  rows,
  cols,
  cells,
  mark,
  onCell,
  corner = '',
}: {
  rows: string[];
  cols: string[];
  cells: (number | null)[][];
  mark?: (i: number, j: number) => GridMark | undefined;
  onCell?: (i: number, j: number) => void;
  corner?: string;
}) {
  const head = 'h-7 min-w-7 px-1 text-center font-mono text-xs font-semibold text-gray-600 dark:text-gray-300';
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto border-separate border-spacing-0.5 select-none">
        <thead>
          <tr>
            <th className={`${head} text-[10px] font-normal`}>{corner}</th>
            {cols.map((c, j) => (
              <th key={j} className={head}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cells.map((row, i) => (
            <tr key={i}>
              <th className={`${head} whitespace-nowrap text-right`}>{rows[i]}</th>
              {row.map((v, j) => {
                const cls = `h-7 w-7 min-w-7 rounded border text-center font-mono text-xs ${CLS[(v !== null && mark?.(i, j)) || 'plain']}`;
                return (
                  <td key={j} className="p-0">
                    {onCell ? (
                      <button type="button" aria-label={`ред ${rows[i] || 'празно'}, колона ${cols[j] || 'празно'}: ${v ?? 'празна'}`} onClick={() => onCell(i, j)} className={`block ${cls}`}>
                        {v ?? ''}
                      </button>
                    ) : (
                      <div className={`flex items-center justify-center ${cls}`}>{v ?? ''}</div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

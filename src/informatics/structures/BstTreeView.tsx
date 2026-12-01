import { edges, layout, type Tree } from './bstTree';

export type NodeMark = 'path' | 'found' | 'fresh' | 'hot' | 'done' | 'gone';

const FILL: Record<NodeMark | 'plain', string> = {
  plain: 'fill-white stroke-gray-400 dark:fill-gray-800 dark:stroke-gray-500',
  path: 'fill-amber-100 stroke-amber-500 dark:fill-amber-500/25',
  found: 'fill-sky-100 stroke-sky-500 dark:fill-sky-500/25',
  fresh: 'fill-lime-200 stroke-lime-600 dark:fill-lime-500/30',
  hot: 'fill-violet-100 stroke-violet-500 dark:fill-violet-500/25',
  done: 'fill-emerald-100 stroke-emerald-500 dark:fill-emerald-500/25',
  gone: 'fill-rose-100 stroke-rose-500 dark:fill-rose-500/25',
};

const W = 340;

/**
 * Чертеж на двоично дърво: всеки възел стои над своето място в подредения ред на ключовете,
 * така че „по-малките са вляво“ се вижда направо. marks оцветява възли, tags слага малък надпис до тях.
 */
export default function BstTreeView({
  tree,
  marks = new Map(),
  tags,
  onPick,
  label,
}: {
  tree: Tree;
  marks?: Map<number, NodeMark>;
  tags?: Map<number, string>;
  onPick?: (key: number) => void;
  label: string;
}) {
  const pos = layout(tree);
  const n = pos.size;
  const maxDepth = Math.max(0, ...[...pos.values()].map(p => p.depth));
  const stepX = n > 1 ? Math.min(34, (W - 36) / (n - 1)) : 0;
  const x0 = (W - stepX * (n - 1)) / 2;
  const stepY = maxDepth ? Math.max(25, Math.min(46, 300 / maxDepth)) : 0;
  const r = stepX && stepX < 24 ? 10 : 12;
  const H = Math.max(70, maxDepth * stepY + 2 * r + 22);
  const X = (key: number) => x0 + pos.get(key)!.x * stepX;
  const Y = (key: number) => r + 6 + pos.get(key)!.depth * stepY;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-xl select-none" role="img" aria-label={label}>
      {n === 0 && (
        <text x={W / 2} y={38} fontSize="13" textAnchor="middle" className="fill-gray-500 dark:fill-gray-400">
          празно дърво
        </text>
      )}
      {edges(tree).map(([a, b]) => (
        <line key={`${a}-${b}`} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} className="stroke-gray-400 dark:stroke-gray-500" strokeWidth="1.4" />
      ))}
      {[...pos.keys()].map(key => (
        <g key={key} onClick={onPick ? () => onPick(key) : undefined} className={onPick ? 'cursor-pointer' : undefined}>
          <circle cx={X(key)} cy={Y(key)} r={r} className={FILL[marks.get(key) ?? 'plain']} strokeWidth="1.6" />
          <text x={X(key)} y={Y(key) + 3.8} fontSize={r < 12 ? 10 : 11} textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono font-bold">
            {key}
          </text>
          {tags?.has(key) && (
            <text x={X(key)} y={Y(key) + r + 10} fontSize="9" textAnchor="middle" className="fill-violet-700 dark:fill-violet-300 font-mono">
              {tags.get(key)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

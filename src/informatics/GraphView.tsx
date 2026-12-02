import type { ReactNode } from 'react';
import type { CellMark } from '~/informatics/ArrayView';

/** Връх на графа: име (обикновено една буква) и място в чертежа. */
export type GraphNode = { id: string; x: number; y: number };
/** Ребро между два върха (по име); w – тегло, ако графът е претеглен. При насочен граф реброто сочи от a към b. */
export type GraphEdge = { a: string; b: string; w?: number };

const NODE: Record<CellMark | 'plain', string> = {
  plain: 'fill-white stroke-gray-400 dark:fill-gray-900 dark:stroke-gray-500',
  active: 'fill-lime-200 stroke-lime-600 dark:fill-lime-500/30',
  compare: 'fill-amber-100 stroke-amber-500 dark:fill-amber-500/25',
  swap: 'fill-rose-100 stroke-rose-500 dark:fill-rose-500/25',
  done: 'fill-emerald-100 stroke-emerald-500 dark:fill-emerald-500/25',
  pivot: 'fill-violet-100 stroke-violet-500 dark:fill-violet-500/25',
  found: 'fill-sky-100 stroke-sky-500 dark:fill-sky-500/25',
  dim: 'fill-gray-50 stroke-gray-200 dark:fill-gray-800/50 dark:stroke-gray-700',
};
const EDGE: Record<CellMark | 'plain', string> = {
  plain: 'stroke-gray-400 dark:stroke-gray-500',
  active: 'stroke-lime-600 dark:stroke-lime-400',
  compare: 'stroke-amber-500',
  swap: 'stroke-rose-500',
  done: 'stroke-emerald-500',
  pivot: 'stroke-violet-500',
  found: 'stroke-sky-500',
  dim: 'stroke-gray-200 dark:stroke-gray-700',
};
const ARROW: Record<CellMark | 'plain', string> = {
  plain: 'fill-gray-400 dark:fill-gray-500',
  active: 'fill-lime-600 dark:fill-lime-400',
  compare: 'fill-amber-500',
  swap: 'fill-rose-500',
  done: 'fill-emerald-500',
  pivot: 'fill-violet-500',
  found: 'fill-sky-500',
  dim: 'fill-gray-200 dark:fill-gray-700',
};

/**
 * Граф като чертеж от кръгчета и отсечки – общ за лабораториите от група „Графи“.
 * Цветовете са същите като в ArrayView: nodeMarks[име] оцветява връх, edgeMarks[номер на реброто в edges] – ребро.
 * tags[име] е малък надпис под върха (разстояние, номер на посещение, степен…).
 * Чертежът е в единици на viewBox (по подразбиране 340 × 220) и се побира на телефон; до около 10 върха.
 */
export default function GraphView({
  nodes,
  edges,
  directed = false,
  nodeMarks = {},
  edgeMarks = {},
  tags = {},
  picked,
  onPickNode,
  onPickEdge,
  width = 340,
  height = 220,
  r = 14,
  label = 'Граф',
  children,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** Насочен граф: ребрата се рисуват със стрелка от a към b. */
  directed?: boolean;
  nodeMarks?: Record<string, CellMark | undefined>;
  edgeMarks?: Record<number, CellMark | undefined>;
  tags?: Record<string, string | number | undefined>;
  /** Връх с удебелен контур (избран от ученика). */
  picked?: string | null;
  onPickNode?: (id: string) => void;
  onPickEdge?: (index: number) => void;
  width?: number;
  height?: number;
  /** Радиус на върховете. */
  r?: number;
  label?: string;
  /** Допълнителни SVG елементи върху чертежа. */
  children?: ReactNode;
}) {
  const at = new Map(nodes.map(n => [n.id, n]));
  /** Има ли и обратното ребро – тогава двете стрелки се раздалечават, за да не се слеят. */
  const twoWay = (e: GraphEdge) => directed && edges.some(o => o.a === e.b && o.b === e.a);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto block w-full max-w-md select-none" role="img" aria-label={label}>
      {edges.map((e, i) => {
        const a = at.get(e.a);
        const b = at.get(e.b);
        if (!a || !b) return null;
        const m = edgeMarks[i] ?? 'plain';
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const ux = (b.x - a.x) / len;
        const uy = (b.y - a.y) / len;
        // изместване встрани при двойка насрещни ребра
        const off = twoWay(e) ? 5 : 0;
        const ox = -uy * off;
        const oy = ux * off;
        const x1 = a.x + ux * r + ox;
        const y1 = a.y + uy * r + oy;
        const x2 = b.x - ux * (r + (directed ? 1 : 0)) + ox;
        const y2 = b.y - uy * (r + (directed ? 1 : 0)) + oy;
        const strong = m !== 'plain' && m !== 'dim';
        // надписът с теглото стои малко встрани от средата на реброто
        const lx = (x1 + x2) / 2 - uy * 9 + ox;
        const ly = (y1 + y2) / 2 + ux * 9 + oy;
        return (
          <g key={`e${i}`} onClick={onPickEdge ? () => onPickEdge(i) : undefined} className={onPickEdge ? 'cursor-pointer' : undefined}>
            {onPickEdge && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="16" />}
            <line x1={x1} y1={y1} x2={directed ? x2 - ux * 6 : x2} y2={directed ? y2 - uy * 6 : y2} className={EDGE[m]} strokeWidth={strong ? 3 : 1.5} strokeLinecap="round" />
            {directed && <polygon points={`${x2},${y2} ${x2 - ux * 9 - uy * 4},${y2 - uy * 9 + ux * 4} ${x2 - ux * 9 + uy * 4},${y2 - uy * 9 - ux * 4}`} className={ARROW[m]} />}
            {e.w !== undefined && (
              <text x={lx} y={ly + 3.5} fontSize="10.5" textAnchor="middle" className={`font-mono font-bold pointer-events-none ${m === 'dim' ? 'fill-gray-300 dark:fill-gray-600' : 'fill-gray-700 dark:fill-gray-200'}`} stroke="none">
                {String(e.w).replace('-', '−')}
              </text>
            )}
          </g>
        );
      })}
      {nodes.map(n => {
        const m = nodeMarks[n.id] ?? 'plain';
        const tag = tags[n.id];
        return (
          <g key={n.id} onClick={onPickNode ? () => onPickNode(n.id) : undefined} className={onPickNode ? 'cursor-pointer' : undefined}>
            <circle cx={n.x} cy={n.y} r={r} className={NODE[m]} strokeWidth={picked === n.id ? 3.5 : 1.6} />
            <text x={n.x} y={n.y + 4} fontSize="12.5" textAnchor="middle" className={`font-mono font-bold pointer-events-none ${m === 'dim' ? 'fill-gray-400 dark:fill-gray-500' : 'fill-gray-900 dark:fill-gray-100'}`}>
              {n.id}
            </text>
            {tag !== undefined && (
              <text x={n.x} y={n.y + r + 10} fontSize="9.5" textAnchor="middle" className="fill-lime-700 dark:fill-lime-300 font-mono font-bold pointer-events-none">
                {tag}
              </text>
            )}
          </g>
        );
      })}
      {children}
    </svg>
  );
}

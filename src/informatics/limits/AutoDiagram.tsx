import type { DrawEdge, Pos } from './autoMachine';

/**
 * Краен автомат като чертеж: кръгчета за състоянията (двоен контур – приемащо), стрелки с надписи за преходите,
 * примки към същото състояние и стрелка „отникъде“ към началното. active – състоянията, които светят в момента;
 * lastEdge – преходът, по който току-що е минал автоматът.
 */
export default function AutoDiagram({
  states,
  pos,
  edges,
  start,
  accept,
  active = [],
  lastEdge,
  onPick,
  width = 340,
  height = 170,
  r = 17,
  bendLong = true,
  label = 'Краен автомат',
}: {
  states: string[];
  pos: Record<string, Pos>;
  edges: DrawEdge[];
  start: string;
  accept: string[];
  active?: string[];
  lastEdge?: { from: string; to: string } | null;
  onPick?: (state: string) => void;
  width?: number;
  height?: number;
  r?: number;
  /** Дългите преходи се извиват, за да заобиколят състоянието по средата. */
  bendLong?: boolean;
  label?: string;
}) {
  const hot = (e: DrawEdge) => !!lastEdge && lastEdge.from === e.from && lastEdge.to === e.to;
  const stroke = (on: boolean) => (on ? 'stroke-lime-600 dark:stroke-lime-400' : 'stroke-gray-400 dark:stroke-gray-500');
  const fill = (on: boolean) => (on ? 'fill-lime-600 dark:fill-lime-400' : 'fill-gray-400 dark:fill-gray-500');
  const text = (on: boolean) => (on ? 'fill-lime-700 dark:fill-lime-300' : 'fill-gray-700 dark:fill-gray-200');
  const arrow = (x: number, y: number, ux: number, uy: number) => `${x},${y} ${x - ux * 8 - uy * 3.5},${y - uy * 8 + ux * 3.5} ${x - ux * 8 + uy * 3.5},${y - uy * 8 - ux * 3.5}`;
  const s0 = pos[start];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto block w-full max-w-md select-none" role="img" aria-label={label}>
      {s0 && (
        <g>
          <line x1={s0.x - r - 22} y1={s0.y} x2={s0.x - r - 8} y2={s0.y} className={stroke(false)} strokeWidth="1.5" />
          <polygon points={arrow(s0.x - r - 1, s0.y, 1, 0)} className={fill(false)} />
        </g>
      )}
      {edges.map((e, i) => {
        const a = pos[e.from];
        const b = pos[e.to];
        if (!a || !b) return null;
        const on = hot(e);
        if (e.from === e.to) {
          const dir = a.loop === 'down' ? 1 : -1;
          const y0 = a.y + dir * (r - 3);
          const yc = a.y + dir * (r + 27);
          return (
            <g key={i}>
              <path d={`M ${a.x - 8} ${y0} C ${a.x - 24} ${yc}, ${a.x + 24} ${yc}, ${a.x + 8} ${y0}`} fill="none" className={stroke(on)} strokeWidth={on ? 2.6 : 1.5} />
              <polygon points={arrow(a.x + 7.5, y0 + dir * 1, -0.42, -dir * 0.91)} className={fill(on)} />
              <text x={a.x} y={a.y + dir * (r + 25) + (dir < 0 ? 0 : 8)} fontSize="11" textAnchor="middle" className={`font-mono font-bold ${text(on)}`}>
                {e.label}
              </text>
            </g>
          );
        }
        const back = edges.some(o => o.from === e.to && o.to === e.from);
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const ux = (b.x - a.x) / len;
        const uy = (b.y - a.y) / len;
        // при двойка насрещни преходи всеки се извива на своята страна
        const bend = back ? 22 : bendLong && len > 150 ? 46 : 0;
        const cx = (a.x + b.x) / 2 - uy * bend;
        const cy = (a.y + b.y) / 2 + ux * bend;
        const la = Math.hypot(cx - a.x, cy - a.y) || 1;
        const lb = Math.hypot(cx - b.x, cy - b.y) || 1;
        const x1 = a.x + ((cx - a.x) / la) * r;
        const y1 = a.y + ((cy - a.y) / la) * r;
        const ex = (b.x - cx) / lb;
        const ey = (b.y - cy) / lb;
        const x2 = b.x - ex * (r + 1);
        const y2 = b.y - ey * (r + 1);
        const mx = (a.x + b.x) / 2 - uy * (bend / 2 + 9);
        const my = (a.y + b.y) / 2 + ux * (bend / 2 + 9);
        return (
          <g key={i}>
            <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2 - ex * 5} ${y2 - ey * 5}`} fill="none" className={stroke(on)} strokeWidth={on ? 2.6 : 1.5} />
            <polygon points={arrow(x2, y2, ex, ey)} className={fill(on)} />
            <text x={mx} y={my + 4} fontSize="11" textAnchor="middle" className={`font-mono font-bold ${text(on)}`}>
              {e.label}
            </text>
          </g>
        );
      })}
      {states.map(q => {
        const p = pos[q];
        if (!p) return null;
        const on = active.includes(q);
        const cls = on ? 'fill-lime-200 stroke-lime-600 dark:fill-lime-500/30' : 'fill-white stroke-gray-400 dark:fill-gray-900 dark:stroke-gray-500';
        return (
          <g key={q} onClick={onPick ? () => onPick(q) : undefined} className={onPick ? 'cursor-pointer' : undefined}>
            <circle cx={p.x} cy={p.y} r={r} className={cls} strokeWidth={on ? 2.6 : 1.6} />
            {accept.includes(q) && <circle cx={p.x} cy={p.y} r={r - 4} fill="none" className={on ? 'stroke-lime-600' : 'stroke-gray-400 dark:stroke-gray-500'} strokeWidth="1.4" />}
            <text x={p.x} y={p.y + 4.5} fontSize="12.5" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono font-bold pointer-events-none">
              {q}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

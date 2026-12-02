import type { ReactNode } from 'react';
import { Handle, ZoomingSvg } from '~/geometry/diagram';
import type { Tone } from '~/geometry/diagramMath';
import { fromPx, PAD, px, U, type P } from './geomMath';

/**
 * Целочислена мрежа cols × rows с начало долу вляво – обща дъска за лабораториите по изчислителна геометрия.
 * onTap – докосване на възел от мрежата.
 */
export default function GeomBoard({ cols, rows, children, onTap }: { cols: number; rows: number; children: ReactNode; onTap?: (p: P) => void }) {
  const w = cols * U + 2 * PAD;
  const h = rows * U + 2 * PAD;
  const lines = [];
  for (let x = 0; x <= cols; x++) lines.push(<line key={`x${x}`} x1={PAD + x * U} y1={PAD} x2={PAD + x * U} y2={PAD + rows * U} />);
  for (let y = 0; y <= rows; y++) lines.push(<line key={`y${y}`} x1={PAD} y1={PAD + y * U} x2={PAD + cols * U} y2={PAD + y * U} />);
  return (
    <ZoomingSvg viewBox={`0 0 ${w} ${h}`}>
      <g className="stroke-gray-200 dark:stroke-gray-700" strokeWidth="1">
        {lines}
      </g>
      {Array.from({ length: Math.floor(cols / 2) + 1 }, (_, i) => (
        <text key={`cx${i}`} x={PAD + 2 * i * U} y={h - 6} fontSize="10" textAnchor="middle" className="fill-gray-400 dark:fill-gray-500 font-mono">
          {2 * i}
        </text>
      ))}
      {Array.from({ length: Math.floor(rows / 2) }, (_, i) => (
        <text key={`cy${i}`} x={8} y={PAD + (rows - 2 * (i + 1)) * U + 3.5} fontSize="10" textAnchor="middle" className="fill-gray-400 dark:fill-gray-500 font-mono">
          {2 * (i + 1)}
        </text>
      ))}
      {onTap && (
        <rect
          x={0}
          y={0}
          width={w}
          height={h}
          fill="transparent"
          className="cursor-pointer"
          onClick={e => {
            const svg = e.currentTarget.ownerSVGElement;
            const m = svg?.getScreenCTM();
            if (!svg || !m) return;
            const pt = svg.createSVGPoint();
            pt.x = e.clientX;
            pt.y = e.clientY;
            const q = pt.matrixTransform(m.inverse());
            onTap(fromPx(q, cols, rows));
          }}
        />
      )}
      {children}
    </ZoomingSvg>
  );
}

/** Точка, която се влачи по възлите на мрежата. */
export function Drag({ p, name, tone = 'blue', cols, rows, halfY = false, onMove }: { p: P; name: string; tone?: Tone; cols: number; rows: number; halfY?: boolean; onMove: (p: P) => void }) {
  const at = px(p, rows);
  return (
    <>
      <Handle p={at} name={name} tone={tone} onMove={q => onMove(fromPx(q, cols, rows, halfY))} />
      <PointName p={p} rows={rows} name={name} />
    </>
  );
}

/** Името на точка, малко над и вдясно от нея. */
export function PointName({ p, rows, name, dim = false }: { p: P; rows: number; name: string; dim?: boolean }) {
  const at = px(p, rows);
  return (
    <text x={at.x + 9} y={at.y - 9} fontSize="13" className={`font-bold pointer-events-none ${dim ? 'fill-gray-400 dark:fill-gray-500' : 'fill-gray-800 dark:fill-gray-100'}`} stroke="none">
      {name}
    </text>
  );
}

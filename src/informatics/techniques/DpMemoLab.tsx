import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { fibTree, fibValue, naiveFibCalls } from './dpTables';

const W = 340;

/** Дървото на извикванията на fib(n): без запомняне всичко се смята, със запомняне повечето клони отпадат. */
export default function DpMemoLab() {
  const [n, setN] = useState(5);
  const [memo, setMemo] = useState(false);

  const { nodes, leaves, depth } = fibTree(n);
  const stepX = (W - 24) / Math.max(1, leaves - 1);
  const stepY = 34;
  const H = depth * stepY + 30;
  const r = Math.min(11, Math.max(6.5, stepX / 2 - 1));
  const X = (x: number) => 12 + x * stepX;
  const Y = (d: number) => 15 + d * stepY;

  const made = nodes.filter(v => v.memo !== 'skipped').length;
  const hits = nodes.filter(v => v.memo === 'hit').length;

  const look = (v: (typeof nodes)[number]) => {
    if (!memo) return { circle: 'fill-lime-100 stroke-lime-600 dark:fill-lime-500/20 dark:stroke-lime-400', text: 'fill-gray-900 dark:fill-gray-100', line: 'stroke-gray-400 dark:stroke-gray-500' };
    if (v.memo === 'computed') return { circle: 'fill-lime-100 stroke-lime-600 dark:fill-lime-500/20 dark:stroke-lime-400', text: 'fill-gray-900 dark:fill-gray-100', line: 'stroke-gray-400 dark:stroke-gray-500' };
    if (v.memo === 'hit') return { circle: 'fill-amber-200 stroke-amber-500 dark:fill-amber-500/30', text: 'fill-gray-900 dark:fill-gray-100', line: 'stroke-gray-400 dark:stroke-gray-500' };
    return { circle: 'fill-transparent stroke-gray-200 dark:stroke-gray-700', text: 'fill-gray-300 dark:fill-gray-600', line: 'stroke-gray-200 dark:stroke-gray-700' };
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-2xl" role="img" aria-label={`Дърво на извикванията на fib(${n})`}>
        {nodes.map(v =>
          v.parent === null ? null : (
            <line key={`l${v.id}`} x1={X(nodes[v.parent].x)} y1={Y(nodes[v.parent].depth)} x2={X(v.x)} y2={Y(v.depth)} className={look(v).line} strokeWidth="1.2" strokeDasharray={memo && v.memo === 'skipped' ? '3 3' : undefined} />
          )
        )}
        {nodes.map(v => (
          <g key={v.id}>
            <circle cx={X(v.x)} cy={Y(v.depth)} r={r} className={look(v).circle} strokeWidth="1.4" />
            <text x={X(v.x)} y={Y(v.depth) + r * 0.36} fontSize={r * 1.05} textAnchor="middle" className={`${look(v).text} font-mono font-bold`}>
              {v.n}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        числото във всяко кръгче е <span className="font-mono">n</span> от извикването <span className="font-mono">fib(n)</span>
        {memo && (
          <>
            {' '}
            · <span className="text-lime-700 dark:text-lime-300">зелено</span> – смята се · <span className="text-amber-600 dark:text-amber-400">жълто</span> – взето от паметта · бледо – отпада
          </>
        )}
      </p>

      <Buttons>
        <DiagramButton active={!memo} onClick={() => setMemo(false)}>
          без запомняне
        </DiagramButton>
        <DiagramButton active={memo} onClick={() => setMemo(true)}>
          със запомняне
        </DiagramButton>
      </Buttons>
      <Sliders>
        <Slider label="n" value={n} onChange={setN} min={2} max={7} step={1} tone="emerald" />
      </Sliders>

      <div className="mt-3">
        <Readout
          items={[
            { label: `fib(${n})`, value: fibValue(n) },
            { label: 'извиквания без памет', value: naiveFibCalls(n) },
            { label: 'с памет', value: made, tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone={memo ? 'emerald' : 'amber'}>
        {memo
          ? `Със запомняне всяка стойност се смята само веднъж: ${made - hits} пресмятания и ${hits} справки в паметта вместо ${naiveFibCalls(n)} извиквания.`
          : n === 2
            ? 'Дървото е още малко – нищо не се повтаря. Увеличи n.'
            : `fib(${n - 2}) се смята 2 пъти${n >= 4 ? `, fib(1) – ${fibValue(n)} пъти` : ''}. Всеки път отначало, макар отговорът да е същият.`}
      </Note>
    </div>
  );
}

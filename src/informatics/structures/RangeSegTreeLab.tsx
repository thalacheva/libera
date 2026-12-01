import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { segBuild, segQuery, segRange, segUpdatePath, type SegOp } from './rangeMath';

const START = [5, 2, 7, 1, 8, 3, 6, 4];
const N = 8;
const W = 340;
const LEVEL_Y = [22, 70, 118, 166];

const depthOf = (node: number) => Math.floor(Math.log2(node));
/** Хоризонталното място на възел: средата на листата, за които отговаря. */
const xOf = (node: number) => {
  const { lo, hi } = segRange(node, N);
  return 24 + ((lo + hi) / 2) * ((W - 48) / (N - 1));
};

/** Дърво на отсечките върху 8 числа: кои възли покриват заявката [l, r] и кой път се преизчислява при промяна. */
export default function RangeSegTreeLab() {
  const [a, setA] = useState(START);
  const [op, setOp] = useState<SegOp>('sum');
  const [mode, setMode] = useState<'query' | 'update'>('query');
  const [l, setL] = useState(1);
  const [r, setR] = useState(6);
  const [pos, setPos] = useState(5);

  const t = segBuild(a, op);
  const lo = Math.min(l, r);
  const hi = Math.max(l, r);
  const q = segQuery(t, N, op, lo, hi);
  const path = segUpdatePath(pos, N);

  const state = (node: number): 'used' | 'partial' | 'outside' | 'path' | 'plain' => {
    if (mode === 'update') return path.includes(node) ? 'path' : 'plain';
    if (q.used.includes(node)) return 'used';
    if (q.partial.includes(node)) return 'partial';
    if (q.outside.includes(node)) return 'outside';
    return 'plain';
  };
  const BOX = {
    used: 'fill-lime-300 stroke-lime-700 dark:fill-lime-500/40 dark:stroke-lime-300',
    partial: 'fill-amber-100 stroke-amber-500 dark:fill-amber-500/20 dark:stroke-amber-400',
    outside: 'fill-gray-200 stroke-gray-400 dark:fill-gray-700 dark:stroke-gray-500',
    path: 'fill-rose-200 stroke-rose-600 dark:fill-rose-500/30 dark:stroke-rose-300',
    plain: 'fill-white stroke-gray-300 dark:fill-gray-800 dark:stroke-gray-600',
  };

  const nodes = Array.from({ length: 2 * N - 1 }, (_, k) => k + 1);
  const bump = (delta: number) => setA(a.map((v, k) => (k === pos ? Math.max(0, Math.min(99, v + delta)) : v)));
  const visited = q.used.length + q.partial.length + q.outside.length;
  const sign = op === 'sum' ? ' + ' : '; ';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        <DiagramButton active={op === 'sum'} onClick={() => setOp('sum')}>
          сбор
        </DiagramButton>
        <DiagramButton active={op === 'min'} onClick={() => setOp('min')}>
          минимум
        </DiagramButton>
        <DiagramButton active={mode === 'query'} onClick={() => setMode('query')}>
          заявка
        </DiagramButton>
        <DiagramButton active={mode === 'update'} onClick={() => setMode('update')}>
          промяна
        </DiagramButton>
      </Buttons>

      <svg viewBox={`0 0 ${W} 212`} className="mx-auto mt-3 block w-full max-w-xl" role="img" aria-label="Дърво на отсечките върху осем числа">
        {nodes
          .filter(v => v > 1)
          .map(v => (
            <line key={`e${v}`} x1={xOf(Math.floor(v / 2))} y1={LEVEL_Y[depthOf(v) - 1] + 12} x2={xOf(v)} y2={LEVEL_Y[depthOf(v)] - 12} className="stroke-gray-300 dark:stroke-gray-600" strokeWidth="1.2" />
          ))}
        {nodes.map(v => {
          const g = segRange(v, N);
          const leaf = v >= N;
          const w = leaf ? 30 : 38;
          return (
            <g key={v}>
              <rect x={xOf(v) - w / 2} y={LEVEL_Y[depthOf(v)] - 12} width={w} height={24} rx={6} className={BOX[state(v)]} strokeWidth="1.5" />
              <text x={xOf(v)} y={LEVEL_Y[depthOf(v)] + 4.5} fontSize="12" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono font-bold">
                {t[v]}
              </text>
              <text x={xOf(v)} y={LEVEL_Y[depthOf(v)] + (leaf ? 24 : -15)} fontSize="8.5" textAnchor="middle" className="fill-gray-500 dark:fill-gray-400 font-mono">
                {leaf ? g.lo : `${g.lo}–${g.hi}`}
              </text>
            </g>
          );
        })}
        {mode === 'query' && (
          <line x1={xOf(N + lo) - 15} y1={204} x2={xOf(N + hi) + 15} y2={204} className="stroke-lime-600 dark:stroke-lime-400" strokeWidth="3" strokeLinecap="round" />
        )}
      </svg>

      {mode === 'query' ? (
        <Sliders>
          <Slider label="от l" value={l} onChange={setL} min={0} max={N - 1} step={1} tone="emerald" />
          <Slider label="до r" value={r} onChange={setR} min={0} max={N - 1} step={1} tone="emerald" />
        </Sliders>
      ) : (
        <>
          <Sliders>
            <Slider label="позиция" value={pos} onChange={setPos} min={0} max={N - 1} step={1} tone="rose" />
          </Sliders>
          <Buttons>
            <DiagramButton onClick={() => bump(1)}>+ 1</DiagramButton>
            <DiagramButton onClick={() => bump(-1)}>− 1</DiagramButton>
            <DiagramButton onClick={() => setA(START)}>начални числа</DiagramButton>
          </Buttons>
        </>
      )}

      <div className="mt-3">
        <Readout
          items={
            mode === 'query'
              ? [
                  { label: op === 'sum' ? 'сбор' : 'минимум', value: q.used.length > 1 ? `${op === 'min' ? 'min(' : ''}${q.used.map(v => t[v]).join(sign)}${op === 'min' ? ')' : ''} = ${q.value}` : q.value, tone: 'emerald' },
                  { label: 'взети възли', value: q.used.length },
                  { label: 'посетени', value: visited },
                ]
              : [
                  { label: 'преизчислени възли', value: path.length, tone: 'rose' },
                  { label: 'непипнати', value: 2 * N - 1 - path.length },
                ]
          }
        />
      </div>
      <Note tone="emerald">
        {mode === 'query'
          ? q.used.length === 1 && lo === 0 && hi === N - 1
            ? 'Целият масив е един възел – коренът. Отговорът е готов, без да слизаме надолу.'
            : `Зелените възли са изцяло в [${lo}, ${hi}] и се вземат наготово; през жълтите слизаме надолу; сивите са извън интервала. На всяко ниво се вземат най-много два възела.`
          : `Промяната в позиция ${pos} засяга само възлите, чиито интервали я съдържат – листото и предците му до корена, общо ${path.length}.`}
      </Note>
    </div>
  );
}

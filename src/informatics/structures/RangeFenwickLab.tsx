import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { fenwickBuild, fenwickQueryPath, fenwickUpdatePath, lowbit } from './rangeMath';

const START = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3];
const N = 16;
const W = 340;
const X0 = 10;
const CELL = 20;
const ROW = 24;
const bin = (i: number) => i.toString(2).padStart(5, '0');

/** Дърво на Фенуик за 16 позиции: кой блок пази всяка клетка, кои клетки събира заявката и кои поправя промяната. */
export default function RangeFenwickLab() {
  const [a, setA] = useState(START);
  const [mode, setMode] = useState<'query' | 'update'>('query');
  const [i, setI] = useState(13);

  const t = fenwickBuild(a);
  const path = mode === 'query' ? fenwickQueryPath(i) : fenwickUpdatePath(i, N);
  const on = new Set(path);
  const sum = fenwickQueryPath(i).reduce((s, j) => s + t[j], 0);

  // ниво на клетка j: 0 за блок от 1 елемент, 4 за блока от 16
  const level = (j: number) => Math.log2(lowbit(j));
  const H = 5 * ROW + 46;
  const yOf = (lv: number) => 4 + (4 - lv) * ROW;

  const bump = (delta: number) => setA(a.map((v, k) => (k === i - 1 ? v + delta : v)));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        <DiagramButton active={mode === 'query'} onClick={() => setMode('query')}>
          сбор на първите i
        </DiagramButton>
        <DiagramButton active={mode === 'update'} onClick={() => setMode('update')}>
          промяна в позиция i
        </DiagramButton>
      </Buttons>

      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mt-3 block w-full max-w-xl" role="img" aria-label="Блоковете, които пази всяка клетка на дървото на Фенуик">
        {Array.from({ length: N }, (_, k) => k + 1).map(j => {
          const lb = lowbit(j);
          const x = X0 + (j - lb) * CELL;
          const y = yOf(level(j));
          const hot = on.has(j);
          return (
            <g key={j}>
              <rect
                x={x + 1}
                y={y}
                width={lb * CELL - 2}
                height={ROW - 4}
                rx={4}
                className={hot ? (mode === 'query' ? 'fill-lime-300 stroke-lime-700 dark:fill-lime-500/40 dark:stroke-lime-300' : 'fill-rose-200 stroke-rose-600 dark:fill-rose-500/30 dark:stroke-rose-300') : 'fill-gray-100 stroke-gray-300 dark:fill-gray-900/50 dark:stroke-gray-600'}
                strokeWidth="1.3"
              />
              <text x={x + (lb * CELL) / 2} y={y + 14} fontSize="10" textAnchor="middle" className={`font-mono ${hot ? 'fill-gray-900 dark:fill-white font-bold' : 'fill-gray-500 dark:fill-gray-400'}`}>
                {t[j]}
              </text>
            </g>
          );
        })}
        {a.map((v, k) => (
          <g key={k}>
            <rect x={X0 + k * CELL + 1} y={5 * ROW + 6} width={CELL - 2} height={18} rx={3} className={k === i - 1 ? 'fill-amber-200 stroke-amber-500 dark:fill-amber-500/30' : 'fill-white stroke-gray-300 dark:fill-gray-800 dark:stroke-gray-600'} strokeWidth="1" />
            <text x={X0 + k * CELL + CELL / 2} y={5 * ROW + 19} fontSize="10" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono">
              {v}
            </text>
            <text x={X0 + k * CELL + CELL / 2} y={5 * ROW + 37} fontSize="8.5" textAnchor="middle" className="fill-gray-400 dark:fill-gray-500 font-mono">
              {k + 1}
            </text>
          </g>
        ))}
      </svg>
      <p className="text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        отгоре – клетките на дървото (всяка пази сбора на своя блок), отдолу – самият масив с позиции от 1 до 16
      </p>

      <Sliders>
        <Slider label="i" value={i} onChange={setI} min={1} max={N} step={1} tone="emerald" />
      </Sliders>
      {mode === 'update' && (
        <Buttons>
          <DiagramButton onClick={() => bump(1)}>+ 1 в позиция {i}</DiagramButton>
          <DiagramButton onClick={() => bump(-1)}>− 1 в позиция {i}</DiagramButton>
          <DiagramButton onClick={() => setA(START)}>начални числа</DiagramButton>
        </Buttons>
      )}

      <ul className="mx-auto mt-3 w-fit font-mono text-xs sm:text-sm text-gray-800 dark:text-gray-100">
        {path.map((j, k) => (
          <li key={j}>
            {k + 1}. клетка {String(j).padStart(2, ' ')} = {bin(j)}₂, най-младша единица {lowbit(j)} → {mode === 'query' ? `${j} − ${lowbit(j)} = ${j - lowbit(j)}` : `${j} + ${lowbit(j)} = ${j + lowbit(j)}`}
          </li>
        ))}
      </ul>

      <div className="mt-3">
        <Readout
          items={
            mode === 'query'
              ? [
                  { label: 'сбор', value: `${path.map(j => t[j]).join(' + ')} = ${sum}`, tone: 'emerald' },
                  { label: 'клетки', value: `${path.length} вместо ${i}` },
                ]
              : [
                  { label: 'поправени клетки', value: path.join(', '), tone: 'rose' },
                  { label: 'брой', value: `${path.length} от 16` },
                ]
          }
        />
      </div>
      <Note tone="emerald">
        {mode === 'query'
          ? `Заявката събира по една клетка за всяка единица в двоичния запис на ${i} (${i.toString(2)}₂) – блоковете им се редят един до друг и покриват точно първите ${i} позиции.`
          : `Промяната в позиция ${i} засяга само блоковете, които я съдържат – по един на ниво. Натисни „+ 1“ и виж кои числа отгоре се променят.`}
      </Note>
    </div>
  );
}

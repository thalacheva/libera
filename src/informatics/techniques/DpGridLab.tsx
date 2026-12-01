import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { gridBest, gridPaths } from './dpTables';

const ROWS = 5;
const COLS = 6;

/** Съкровищата във всяка клетка – подбрани така, че „винаги към по-голямото съседно“ да не намира най-добрия път. */
const GOLD = [
  [1, 3, 1, 2, 9, 1],
  [7, 1, 4, 1, 1, 3],
  [1, 5, 1, 8, 2, 1],
  [2, 1, 6, 1, 1, 4],
  [1, 9, 1, 2, 5, 1],
];

const empty = () => Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => false));
const PRESET = (() => {
  const w = empty();
  w[1][2] = w[2][2] = w[3][4] = true;
  return w;
})();

/** Решетка с пътища само надясно и надолу: брой пътища до всяка клетка или най-богатият път; стените се слагат с докосване. */
export default function DpGridLab() {
  const [walls, setWalls] = useState<boolean[][]>(empty);
  const [mode, setMode] = useState<'count' | 'gold'>('count');
  const [step, setStep] = useState(ROWS * COLS);

  const total = ROWS * COLS;
  const k = Math.min(step, total);
  const done = k === total;

  const paths = gridPaths(walls);
  const { dp: best, path } = gridBest(GOLD, walls);
  const onPath = new Set(mode === 'gold' && done ? path.map(([i, j]) => i * COLS + j) : []);

  const toggle = (i: number, j: number) => {
    if ((i === 0 && j === 0) || (i === ROWS - 1 && j === COLS - 1)) return;
    setWalls(w => w.map((r, a) => r.map((v, b) => (a === i && b === j ? !v : v))));
  };

  const cur = done ? -1 : k;
  const ci = Math.floor(cur / COLS);
  const cj = cur % COLS;
  const isSource = (i: number, j: number) => cur >= 0 && !walls[ci][cj] && ((i === ci - 1 && j === cj) || (i === ci && j === cj - 1));

  const answer = mode === 'count' ? paths[ROWS - 1][COLS - 1] : best[ROWS - 1][COLS - 1];

  let note: string;
  if (!done) {
    if (walls[ci][cj]) note = 'Стена – през нея не минава нито един път.';
    else if (cur === 0) note = mode === 'count' ? 'Началото: до него има точно един път – празният.' : `Началото: тук взимаме ${GOLD[0][0]}.`;
    else {
      const up = ci > 0 ? (mode === 'count' ? paths[ci - 1][cj] : best[ci - 1][cj]) : null;
      const left = cj > 0 ? (mode === 'count' ? paths[ci][cj - 1] : best[ci][cj - 1]) : null;
      const show = (v: number | null) => (v === null ? '—' : v);
      note =
        mode === 'count'
          ? `В тази клетка се влиза само отгоре (${show(up ?? 0)}) или отляво (${show(left ?? 0)}): ${(up ?? 0) + (left ?? 0)} пътя.`
          : best[ci][cj] === null
            ? 'До тази клетка не се стига – и горната, и лявата са недостъпни.'
            : `По-добрият от горния (${show(up)}) и левия (${show(left)}) съсед плюс ${GOLD[ci][cj]} от самата клетка: ${best[ci][cj]}.`;
    }
  } else if (mode === 'count') {
    note = answer === 0 ? 'Стените са преградили всички пътища до долния десен ъгъл.' : `До долния десен ъгъл водят ${answer} различни пътя. Докосни клетка, за да сложиш или махнеш стена.`;
  } else {
    note = answer === null ? 'До долния десен ъгъл не се стига.' : `Най-богатият път събира ${answer}. Оцветен е, като се върви назад от края към по-добрия съсед.`;
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="mx-auto grid w-full max-w-sm select-none gap-1" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
        {walls.flatMap((r, i) =>
          r.map((wall, j) => {
            const id = i * COLS + j;
            const filled = id < k;
            const value = mode === 'count' ? paths[i][j] : best[i][j];
            const cls = wall
              ? 'border-gray-700 bg-gray-700 text-gray-700 dark:border-gray-300 dark:bg-gray-300'
              : id === cur
                ? 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100'
                : isSource(i, j)
                  ? 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100'
                  : onPath.has(id)
                    ? 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100'
                    : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100';
            return (
              <button
                key={id}
                type="button"
                aria-label={`ред ${i + 1}, колона ${j + 1}${wall ? ': стена' : ''}`}
                aria-pressed={wall}
                onClick={() => toggle(i, j)}
                className={`relative flex h-11 flex-col items-center justify-center rounded border-2 font-mono font-bold ${cls}`}
              >
                {!wall && mode === 'gold' && <span className="absolute left-0.5 top-0 text-[9px] font-normal text-amber-700 dark:text-amber-300">{GOLD[i][j]}</span>}
                {!wall && (
                  <span className="text-sm">
                    {filled || id === cur ? (value === null ? '—' : value) : ''}
                    {id === 0 && !filled && id !== cur ? '▶' : ''}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
      <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        от горния ляв до долния десен ъгъл, само надясно и надолу{mode === 'gold' ? ' · малкото число е съкровището в клетката' : ''}
      </p>

      <Buttons>
        <DiagramButton active={mode === 'count'} onClick={() => setMode('count')}>
          брой пътища
        </DiagramButton>
        <DiagramButton active={mode === 'gold'} onClick={() => setMode('gold')}>
          съкровища
        </DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(total, k + 1))}>следваща клетка</DiagramButton>
        <DiagramButton onClick={() => setStep(total)}>попълни всичко</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton onClick={() => setWalls(PRESET.map(r => r.slice()))}>три стени</DiagramButton>
        <DiagramButton onClick={() => setWalls(empty())}>без стени</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'клетки', value: `${k} от ${total}` },
            { label: mode === 'count' ? 'пътища' : 'най-голям сбор', value: done ? (answer === null ? 'няма' : answer) : '…', tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone={done ? (answer ? 'emerald' : 'rose') : 'amber'}>{note}</Note>
    </div>
  );
}

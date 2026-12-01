import { useEffect, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { mazeSteps } from './backtrackSearch';

const ROWS = 7;
const COLS = 7;
const START = 0;
const END = ROWS * COLS - 1;
const MAZE = ['S.....#', '##.##..', '...#..#', '.###.#.', '.....#.', '.###.#.', '...#..E'].join('').split('').map(c => c === '#');

const ORDERS = [
  { id: 'DRUL', label: '↓ → ↑ ←' },
  { id: 'RDLU', label: '→ ↓ ← ↑' },
  { id: 'ULDR', label: '↑ ← ↓ →' },
];

/** Лабиринт 7 × 7: търсене с връщане с избран ред на посоките; пътят е стекът, задънените полета се помнят. */
export default function BacktrackMazeLab() {
  const [walls, setWalls] = useState<boolean[]>(MAZE);
  const [order, setOrder] = useState('DRUL');
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);

  const steps = mazeSteps(ROWS, COLS, walls, START, END, order);
  const k = Math.min(step, steps.length - 1);
  const cur = steps[k];
  const finished = k === steps.length - 1;

  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setStep(v => v + 1), 180);
    return () => clearInterval(t);
  }, [auto]);
  useEffect(() => {
    if (finished && auto) setAuto(false);
  }, [finished, auto]);

  const restart = (f?: () => void) => {
    f?.();
    setStep(0);
    setAuto(false);
  };

  const onPath = new Map(cur.path.map((c, i) => [c, i]));
  const dead = new Set(cur.dead);
  const head = cur.path[cur.path.length - 1];

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="flex justify-center">
        <div className="grid select-none gap-0.5" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 2.5rem))` }}>
          {walls.map((wall, i) => {
            const pos = onPath.get(i);
            const cls = wall
              ? 'bg-gray-800 dark:bg-gray-950'
              : i === head && cur.path.length
                ? 'bg-lime-500 text-lime-950'
                : pos !== undefined
                  ? 'bg-lime-200 text-lime-900 dark:bg-lime-500/30 dark:text-lime-100'
                  : dead.has(i)
                    ? 'bg-rose-200 text-rose-800 dark:bg-rose-500/30 dark:text-rose-100'
                    : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300';
            return (
              <button
                key={i}
                type="button"
                disabled={i === START || i === END}
                aria-label={`поле ${i + 1}: ${wall ? 'стена' : pos !== undefined ? 'на пътя' : dead.has(i) ? 'задънено' : 'свободно'}`}
                onClick={() => restart(() => setWalls(w => w.map((x, j) => (j === i ? !x : x))))}
                className={`flex aspect-square items-center justify-center rounded-sm font-mono text-xs font-bold ${cls}`}
              >
                {i === END ? '🏁' : wall ? '' : pos !== undefined ? pos : dead.has(i) ? '✗' : i === START ? '0' : ''}
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">докосни поле, за да сложиш или махнеш стена</p>

      <p className="mt-2 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">в какъв ред се опитват посоките</p>
      <Buttons>
        {ORDERS.map(o => (
          <DiagramButton key={o.id} active={o.id === order} onClick={() => restart(() => setOrder(o.id))}>
            {o.label}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        <DiagramButton onClick={() => restart()}>отначало</DiagramButton>
        <DiagramButton
          onClick={() => {
            setAuto(false);
            setStep(Math.min(steps.length - 1, k + 1));
          }}
        >
          стъпка
        </DiagramButton>
        <DiagramButton active={auto} onClick={() => setAuto(a => !a && !finished)}>
          {auto ? 'спри' : 'пусни'}
        </DiagramButton>
        <DiagramButton onClick={() => restart(() => setWalls(MAZE))}>върни стените</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'стъпки', value: k },
            { label: 'връщания', value: cur.backs },
            { label: 'дължина на пътя', value: Math.max(0, cur.path.length - 1) },
          ]}
        />
      </div>
      <Note tone={cur.kind === 'found' ? 'emerald' : cur.kind === 'fail' ? 'rose' : cur.kind === 'back' ? 'rose' : 'amber'}>
        {cur.kind === 'found'
          ? `Изходът е намерен с ${cur.backs} връщания. Пътят има ${cur.path.length - 1} хода – това е някакъв път, не непременно най-късият. Смени реда на посоките.`
          : cur.kind === 'fail'
            ? 'Всички полета, до които се стига, са опитани – път до изхода няма. Търсенето с връщане го установява със сигурност.'
            : cur.kind === 'back'
              ? 'Задънено: оттук няма неопитана посока. Връщаме се една стъпка назад и пробваме следващата посока там.'
              : cur.kind === 'move'
                ? 'Първата свободна посока по реда – правим крачка. Числата показват пътя дотук.'
                : 'Тръгваме от горния ляв ъгъл. На всяко поле пробваме посоките в избрания ред.'}
      </Note>
    </div>
  );
}

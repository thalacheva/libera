import { useMemo, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { gridSearch } from './pathSteps';

const COLS = 16;
const ROWS = 10;
const S = 21;
const at = (x: number, y: number) => y * COLS + x;
const START = at(2, 5);
const GOAL = at(13, 4);

const PRESETS: Record<string, number[]> = {
  'празно поле': [],
  стена: [2, 3, 4, 5, 6, 7].map(y => at(8, y)),
  джоб: [...[2, 3, 4, 5, 6, 7].map(y => at(10, y)), ...[6, 7, 8, 9].map(x => at(x, 2)), ...[6, 7, 8, 9].map(x => at(x, 7))],
};

/** Решетка със стени: обхождане на равни кръгове (Дейкстра при еднакви тегла) срещу A* – колко клетки разглежда всеки, докато стигне целта. */
export default function PathGridLab() {
  const [walls, setWalls] = useState<Set<number>>(() => new Set(PRESETS['стена']));
  const [astar, setAstar] = useState(false);

  const plain = useMemo(() => gridSearch(COLS, ROWS, walls, START, GOAL, false), [walls]);
  const smart = useMemo(() => gridSearch(COLS, ROWS, walls, START, GOAL, true), [walls]);
  const shown = astar ? smart : plain;
  const seen = new Set(shown.expanded);
  const onPath = new Set(shown.path);

  const toggle = (c: number) => {
    if (c === START || c === GOAL) return;
    const next = new Set(walls);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    setWalls(next);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${COLS * S} ${ROWS * S}`} className="mx-auto block w-full max-w-md select-none" role="img" aria-label="Решетка със стени, начало и цел">
        {Array.from({ length: COLS * ROWS }, (_, c) => {
          const x = (c % COLS) * S;
          const y = Math.floor(c / COLS) * S;
          const cls = walls.has(c)
            ? 'fill-gray-700 dark:fill-gray-300'
            : c === START
              ? 'fill-lime-500'
              : c === GOAL
                ? 'fill-rose-500'
                : onPath.has(c)
                  ? 'fill-sky-400 dark:fill-sky-500'
                  : seen.has(c)
                    ? 'fill-amber-200 dark:fill-amber-500/40'
                    : 'fill-gray-50 dark:fill-gray-900';
          return (
            <g key={c} onClick={() => toggle(c)} className="cursor-pointer">
              <rect x={x + 0.5} y={y + 0.5} width={S - 1} height={S - 1} rx="2" className={`${cls} stroke-gray-300 dark:stroke-gray-700`} strokeWidth="0.5" />
              {(c === START || c === GOAL) && (
                <text x={x + S / 2} y={y + S / 2 + 4} fontSize="11" textAnchor="middle" className="fill-white font-bold pointer-events-none">
                  {c === START ? 'S' : 'T'}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <Buttons>
        <DiagramButton active={!astar} onClick={() => setAstar(false)}>
          без посока (Дейкстра)
        </DiagramButton>
        <DiagramButton active={astar} onClick={() => setAstar(true)}>
          A*
        </DiagramButton>
      </Buttons>
      <Buttons>
        {Object.keys(PRESETS).map(name => (
          <DiagramButton key={name} onClick={() => setWalls(new Set(PRESETS[name]))}>
            {name}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'Дейкстра: разгледани', value: plain.expanded.length },
            { label: 'A*: разгледани', value: smart.expanded.length },
            { label: 'дължина на пътя', value: shown.path.length ? shown.path.length - 1 : 'няма път' },
          ]}
        />
      </div>
      <Note tone={shown.path.length ? 'emerald' : 'rose'}>
        {shown.path.length === 0
          ? 'Целта е оградена – път няма. И двата алгоритъма го разбират едва след като огледат всичко достижимо.'
          : `Жълтите клетки са разгледаните, сините са намереният път. Двата пътя са еднакво дълги (${plain.path.length - 1} крачки), но A* стига до целта с ${smart.expanded.length} разгледани клетки вместо ${plain.expanded.length}. Докосвай клетки, за да слагаш и махаш стени.`}
      </Note>
    </div>
  );
}

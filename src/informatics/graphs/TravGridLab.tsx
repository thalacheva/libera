import { useMemo, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { gridBfs, gridDfsPath } from './travSteps';

const SIZE = 9;
const MAZE = ['.........', '.##.####.', '.#.....#.', '.#.###.#.', '.#.#...#.', '.#.#.###.', '.#.#.....', '.#.#####.', '.........'];
const START_WALLS = MAZE.flatMap(row => [...row].map(ch => ch === '#'));
const START = 8 * SIZE;
const GOAL = 4 * SIZE + 4;

type Tool = 'wall' | 'start' | 'goal';

/** Решетка 9 × 9 със стени: вълната на обхождането в ширина с разстоянията, най-късият път и пътят на обхождането в дълбочина. */
export default function TravGridLab() {
  const [walls, setWalls] = useState<boolean[]>(START_WALLS);
  const [start, setStart] = useState(START);
  const [goal, setGoal] = useState(GOAL);
  const [tool, setTool] = useState<Tool>('wall');
  const [wave, setWave] = useState(0);
  const [showDfs, setShowDfs] = useState(false);

  const bfs = useMemo(() => gridBfs(SIZE, walls, start, goal), [walls, start, goal]);
  const dfs = useMemo(() => gridDfsPath(SIZE, walls, start, goal), [walls, start, goal]);
  const far = Math.max(0, ...bfs.dist);
  const k = Math.min(wave, far);
  const goalDist = bfs.dist[goal];
  const arrived = goalDist >= 0 && k >= goalDist;
  const finished = k >= far;
  const onPath = new Set(arrived ? bfs.path : []);
  const onDfs = new Set(showDfs ? dfs : []);
  const seen = bfs.dist.filter(d => d >= 0 && d <= k).length;

  const tap = (cell: number) => {
    if (tool === 'wall') {
      if (cell === start || cell === goal) return;
      setWalls(walls.map((w, i) => (i === cell ? !w : w)));
    } else if (!walls[cell]) {
      if (tool === 'start' && cell !== goal) setStart(cell);
      if (tool === 'goal' && cell !== start) setGoal(cell);
      setTool('wall');
    }
  };
  const reset = () => {
    setWalls(START_WALLS);
    setStart(START);
    setGoal(GOAL);
    setWave(0);
    setShowDfs(false);
    setTool('wall');
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="mx-auto grid w-full max-w-sm select-none gap-0.5" style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }} role="group" aria-label="Решетка със стени">
        {walls.map((wall, cell) => {
          const d = bfs.dist[cell];
          const lit = !wall && d >= 0 && d <= k;
          const front = lit && d === k && !finished;
          let cls = 'border-gray-200 bg-gray-50 text-transparent dark:border-gray-700 dark:bg-gray-900/40';
          if (wall) cls = 'border-slate-700 bg-slate-700 text-transparent dark:border-slate-500 dark:bg-slate-500';
          else if (onPath.has(cell)) cls = 'border-sky-500 bg-sky-200 text-sky-950 dark:bg-sky-500/40 dark:text-sky-50';
          else if (front) cls = 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100';
          else if (lit) cls = 'border-lime-300 bg-lime-100 text-lime-950 dark:border-lime-700 dark:bg-lime-500/20 dark:text-lime-100';
          return (
            <button
              key={cell}
              onClick={() => tap(cell)}
              aria-label={wall ? 'стена' : cell === start ? 'начало' : cell === goal ? 'цел' : lit ? `разстояние ${d}` : 'свободна клетка'}
              className={`relative flex aspect-square items-center justify-center rounded border font-mono text-[11px] font-bold sm:text-sm ${cls} ${
                cell === start ? 'ring-2 ring-lime-600' : cell === goal ? 'ring-2 ring-rose-500' : ''
              }`}
            >
              {cell === goal && !lit ? <span className="text-rose-500">★</span> : lit ? d : '·'}
              {onDfs.has(cell) && <span className="pointer-events-none absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-violet-500" />}
            </button>
          );
        })}
      </div>

      <Buttons>
        <DiagramButton onClick={() => setWave(Math.max(0, k - 1))}>назад</DiagramButton>
        <DiagramButton onClick={() => setWave(k + 1)}>вълна + 1</DiagramButton>
        <DiagramButton onClick={() => setWave(SIZE * SIZE)}>до края</DiagramButton>
        <DiagramButton onClick={() => setWave(0)}>прибери вълната</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton active={tool === 'start'} onClick={() => setTool(tool === 'start' ? 'wall' : 'start')}>
          премести началото
        </DiagramButton>
        <DiagramButton active={tool === 'goal'} onClick={() => setTool(tool === 'goal' ? 'wall' : 'goal')}>
          премести целта
        </DiagramButton>
        <DiagramButton active={showDfs} onClick={() => setShowDfs(!showDfs)}>
          пътят на DFS
        </DiagramButton>
        <DiagramButton onClick={() => setWalls(walls.map(() => false))}>без стени</DiagramButton>
        <DiagramButton onClick={reset}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'вълна', value: k },
            { label: 'открити клетки', value: seen },
            { label: 'най-къс път', value: goalDist < 0 ? 'няма' : arrived ? `${goalDist} крачки` : '?' },
            ...(showDfs ? [{ label: 'път на DFS', value: dfs.length ? `${dfs.length - 1} крачки` : 'няма' }] : []),
          ]}
        />
      </div>
      <Note tone={arrived ? 'emerald' : goalDist < 0 && finished ? 'rose' : 'amber'}>
        {tool !== 'wall'
          ? `Докосни свободна клетка, за да преместиш ${tool === 'start' ? 'началото' : 'целта'}.`
          : goalDist < 0 && finished
            ? `Вълната заля всичко достижимо – ${bfs.reached} клетки – и не стигна целта. Път няма: целта е в друга компонента.`
            : arrived
              ? `Вълната стигна целта на стъпка ${goalDist}. Синият път се чете назад от целта: от всяка клетка към тази, от която е открита.${
                  showDfs && dfs.length ? ` Пътят на DFS (виолетовите точки) е ${dfs.length - 1} крачки${dfs.length - 1 > goalDist ? ` – с ${dfs.length - 1 - goalDist} повече` : ' – този път случайно също е най-къс'}.` : ''
                }`
              : k === 0
                ? 'Началото е със зелен контур, целта – със звезда. Натискай „вълна + 1“; с докосване на клетка слагаш или махаш стена.'
                : `Жълтите клетки са на разстояние точно ${k} – това е фронтът на вълната. Всяка от тях е открита от съсед с разстояние ${k - 1}.`}
      </Note>
    </div>
  );
}

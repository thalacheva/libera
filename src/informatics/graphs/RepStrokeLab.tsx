import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';

type Dot = { id: string; x: number; y: number };
/** Ребро между върхове с номера a и b; bend изкривява линията (за две ребра между едни и същи върхове). */
type Line = { a: number; b: number; bend?: number };
type Figure = { name: string; dots: Dot[]; lines: Line[] };

const L = (pairs: [number, number][]): Line[] => pairs.map(([a, b]) => ({ a, b }));
const penta = (k: number) => ({ x: 170 + 85 * Math.sin((2 * Math.PI * k) / 5), y: 112 - 85 * Math.cos((2 * Math.PI * k) / 5) });

const FIGURES: Figure[] = [
  {
    name: 'къщичка',
    dots: [
      { id: 'A', x: 105, y: 185 },
      { id: 'B', x: 235, y: 185 },
      { id: 'C', x: 235, y: 100 },
      { id: 'D', x: 105, y: 100 },
      { id: 'E', x: 170, y: 30 },
    ],
    lines: L([
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 2],
    ]),
  },
  {
    name: 'къщичка с кръст',
    dots: [
      { id: 'A', x: 105, y: 185 },
      { id: 'B', x: 235, y: 185 },
      { id: 'C', x: 235, y: 100 },
      { id: 'D', x: 105, y: 100 },
      { id: 'E', x: 170, y: 30 },
    ],
    lines: L([
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 2],
      [1, 3],
      [3, 4],
      [4, 2],
    ]),
  },
  {
    name: 'звезда',
    dots: ['A', 'B', 'C', 'D', 'E'].map((id, k) => ({ id, ...penta(k) })),
    lines: L([
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [0, 2],
      [2, 4],
      [4, 1],
      [1, 3],
      [3, 0],
    ]),
  },
  {
    name: 'прозорец',
    dots: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map((id, k) => ({ id, x: 90 + 80 * (k % 3), y: 35 + 75 * Math.floor(k / 3) })),
    lines: L([
      [0, 1],
      [1, 2],
      [3, 4],
      [4, 5],
      [6, 7],
      [7, 8],
      [0, 3],
      [3, 6],
      [1, 4],
      [4, 7],
      [2, 5],
      [5, 8],
    ]),
  },
  {
    name: 'седемте моста',
    dots: [
      { id: 'A', x: 150, y: 30 },
      { id: 'B', x: 110, y: 110 },
      { id: 'C', x: 150, y: 190 },
      { id: 'D', x: 265, y: 110 },
    ],
    lines: [
      { a: 0, b: 1, bend: 16 },
      { a: 0, b: 1, bend: -16 },
      { a: 2, b: 1, bend: 16 },
      { a: 2, b: 1, bend: -16 },
      { a: 1, b: 3 },
      { a: 0, b: 3 },
      { a: 2, b: 3 },
    ],
  },
];

const R = 13;

/** „Нарисувай с един замах“: минаваш по ребрата с докосване на върховете; броят на върховете с нечетна степен казва предварително дали е възможно. */
export default function RepStrokeLab() {
  const [fig, setFig] = useState(0);
  const [start, setStart] = useState<number | null>(null);
  /** Номерата на минатите ребра по реда на минаване. */
  const [walk, setWalk] = useState<number[]>([]);

  const { dots, lines } = FIGURES[fig];
  const deg = dots.map((_, v) => lines.filter(l => l.a === v || l.b === v).length);
  const odd = dots.filter((_, v) => deg[v] % 2 === 1);
  const used = new Set(walk);

  // къде се намира моливът сега
  let at = start;
  for (const e of walk) at = lines[e].a === at ? lines[e].b : lines[e].a;
  const free = (v: number, u: number) => lines.findIndex((l, i) => !used.has(i) && ((l.a === v && l.b === u) || (l.a === u && l.b === v)));
  const openHere = at === null ? 0 : lines.filter((l, i) => !used.has(i) && (l.a === at || l.b === at)).length;
  const done = walk.length === lines.length;
  const stuck = at !== null && !done && openHere === 0;

  const pick = (v: number) => {
    if (at === null) return setStart(v);
    const e = free(at, v);
    if (e >= 0) setWalk([...walk, e]);
  };
  const reset = () => {
    setStart(null);
    setWalk([]);
  };
  const choose = (i: number) => {
    setFig(i);
    reset();
  };

  const possible = odd.length === 0 || odd.length === 2;
  const forecast =
    odd.length === 0
      ? 'няма върхове с нечетна степен – може, откъдето и да тръгнеш, и се връщаш в началото'
      : odd.length === 2
        ? `два върха с нечетна степен (${odd.map(d => d.id).join(' и ')}) – може, но само ако тръгнеш от единия и свършиш в другия`
        : `${odd.length} върха с нечетна степен – не може, колкото и да опитваш`;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {FIGURES.map((f, i) => (
          <DiagramButton key={f.name} active={fig === i} onClick={() => choose(i)}>
            {f.name}
          </DiagramButton>
        ))}
      </Buttons>
      <svg viewBox="0 0 340 222" className="mx-auto mt-2 block w-full max-w-md select-none" role="img" aria-label="Фигура за рисуване с един замах">
        {lines.map((l, i) => {
          const a = dots[l.a];
          const b = dots[l.b];
          const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const bend = l.bend ?? 0;
          const cx = (a.x + b.x) / 2 - ((b.y - a.y) / len) * bend * 2;
          const cy = (a.y + b.y) / 2 + ((b.x - a.x) / len) * bend * 2;
          const isUsed = used.has(i);
          const reachable = !isUsed && at !== null && (l.a === at || l.b === at);
          const order = walk.indexOf(i);
          // среда на кривата (t = 0,5) – там стои номерът на хода
          const mx = (a.x + 2 * cx + b.x) / 4;
          const my = (a.y + 2 * cy + b.y) / 4;
          return (
            <g key={i}>
              <path
                d={`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`}
                fill="none"
                strokeLinecap="round"
                strokeWidth={isUsed ? 4 : reachable ? 2.5 : 1.6}
                className={isUsed ? 'stroke-emerald-500' : reachable ? 'stroke-amber-500' : 'stroke-gray-400 dark:stroke-gray-500'}
              />
              {isUsed && (
                <g className="pointer-events-none">
                  <circle cx={mx} cy={my} r="7" className="fill-white dark:fill-gray-800 stroke-emerald-500" strokeWidth="1" />
                  <text x={mx} y={my + 3} fontSize="8.5" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 font-mono font-bold">
                    {order + 1}
                  </text>
                </g>
              )}
            </g>
          );
        })}
        {dots.map((d, v) => {
          const here = at === v;
          const isOdd = deg[v] % 2 === 1;
          return (
            <g key={d.id} onClick={() => pick(v)} className="cursor-pointer">
              <circle cx={d.x} cy={d.y} r="20" fill="transparent" />
              <circle
                cx={d.x}
                cy={d.y}
                r={R}
                strokeWidth={here ? 3.5 : 1.6}
                className={here ? 'fill-lime-200 stroke-lime-600 dark:fill-lime-500/30' : isOdd ? 'fill-rose-100 stroke-rose-500 dark:fill-rose-500/25' : 'fill-white stroke-gray-400 dark:fill-gray-900 dark:stroke-gray-500'}
              />
              <text x={d.x} y={d.y + 4} fontSize="12" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono font-bold pointer-events-none">
                {d.id}
              </text>
              <text x={d.x + R + 3} y={d.y - R + 4} fontSize="9.5" className="fill-lime-700 dark:fill-lime-300 font-mono font-bold pointer-events-none">
                {deg[v]}
              </text>
            </g>
          );
        })}
      </svg>
      <Buttons>
        <DiagramButton onClick={() => setWalk(walk.slice(0, -1))}>върни ход</DiagramButton>
        <DiagramButton onClick={reset}>отначало</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'минати ребра', value: `${walk.length} от ${lines.length}` },
            { label: 'върхове с нечетна степен', value: odd.length ? `${odd.length} (${odd.map(d => d.id).join(', ')})` : 0 },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : stuck ? 'rose' : at === null ? (possible ? 'emerald' : 'amber') : 'amber'}>
        {done
          ? `Готово – всичките ${lines.length} ребра са минати по веднъж${at === start ? ' и моливът се върна там, откъдето тръгна' : `: от ${dots[start!].id} до ${dots[at!].id}`}.`
          : stuck
            ? `Моливът заседна във връх ${dots[at!].id}: оттук няма свободно ребро, а ${lines.length - walk.length === 1 ? 'остава още 1 ребро' : `остават още ${lines.length - walk.length} ребра`}. ${possible ? 'Върни ход или започни от друг връх.' : 'При тази фигура така свършва всеки опит.'}`
            : at === null
              ? `Прогноза: ${forecast}. Числото до всеки връх е степента му; нечетните са в червено. Докосни връх, за да сложиш молива.`
              : `Моливът е във връх ${dots[at].id}. Докосни съседен връх – жълтите ребра са свободни.`}
      </Note>
    </div>
  );
}

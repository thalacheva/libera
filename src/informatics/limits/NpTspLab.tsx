import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { formatInt } from '../basics/complexityMath';
import { type City, dist, exactTour, nearestNeighbour, pathLength, tourCount, tourLength, twoOpt } from './npMath';

const START: City[] = [
  { x: 152, y: 80 },
  { x: 240, y: 116 },
  { x: 140, y: 148 },
  { x: 40, y: 200 },
  { x: 196, y: 204 },
  { x: 224, y: 72 },
  { x: 24, y: 96 },
  { x: 280, y: 40 },
  { x: 276, y: 180 },
  { x: 96, y: 124 },
];
const NAMES = 'ABCDEFGHIJ';
const W = 340;
const H = 230;

type Shown = { kind: 'nn' | 'opt2' | 'exact'; tour: number[]; moves?: number };
const KIND = {
  nn: { name: 'най-близък съсед', stroke: 'stroke-amber-500' },
  opt2: { name: 'след 2-opt', stroke: 'stroke-sky-500' },
  exact: { name: 'най-къса обиколка', stroke: 'stroke-emerald-500' },
};

/** Десет случайни града, не по-близо от 46 единици един до друг. */
function randomCities() {
  const out: City[] = [];
  let guard = 0;
  while (out.length < 10 && guard++ < 5000) {
    const p = { x: 24 + Math.random() * 292, y: 24 + Math.random() * 182 };
    if (out.every(q => dist(p, q) > 46)) out.push(p);
  }
  return out.length === 10 ? out : START;
}

/** Търговският пътник: ученикът чертае обиколка сам и я сравнява с две евристики и с точното решение. */
export default function NpTspLab() {
  const [all, setAll] = useState<City[]>(START);
  const [n, setN] = useState(8);
  const [route, setRoute] = useState<number[]>([]);
  const [shown, setShown] = useState<Shown | null>(null);
  const [best, setBest] = useState<number | null>(null);

  const cities = all.slice(0, n);
  const done = route.length === n;
  const mine = done ? tourLength(cities, route) : pathLength(cities, route);

  const fresh = (c: City[], size: number) => {
    setAll(c);
    setN(size);
    setRoute([]);
    setShown(null);
    setBest(null);
  };
  const tap = (i: number) => {
    if (route.includes(i)) {
      if (route[route.length - 1] === i) setRoute(route.slice(0, -1));
      return;
    }
    setRoute([...route, i]);
  };
  const showExact = () => {
    const tour = exactTour(cities);
    setBest(tourLength(cities, tour));
    setShown({ kind: 'exact', tour });
  };
  const showNn = () => setShown({ kind: 'nn', tour: nearestNeighbour(cities) });
  const showOpt = () => {
    const r = twoOpt(cities, nearestNeighbour(cities));
    setShown({ kind: 'opt2', tour: r.tour, moves: r.moves });
  };

  const points = (t: number[], close: boolean) => [...t, ...(close && t.length ? [t[0]] : [])].map(i => `${cities[i].x},${cities[i].y}`).join(' ');
  const shownLen = shown ? tourLength(cities, shown.tour) : null;
  const pct = (v: number) => (best ? ` (+${(((v - best) / best) * 100).toFixed(1).replace('.', ',')}%)` : '');

  let note = 'Докосвай градовете един по един, за да начертаеш обиколка. Докосни последния град отново, за да го махнеш.';
  let tone: 'emerald' | 'amber' | 'rose' = 'amber';
  if (done && best) {
    const hit = mine < best + 0.5;
    note = hit ? 'Намери най-късата обиколка!' : 'Обиколката ти е затворена, но има по-къса. Изчисти и опитай пак.';
    tone = hit ? 'emerald' : 'amber';
  } else if (shown?.kind === 'nn') note = 'Най-близък съсед: от A винаги към най-близкия непосетен град. Бързо е, но накрая остава дълго връщане.';
  else if (shown?.kind === 'opt2') note = `2-opt: докато две отсечки се кръстосват или може да се разменят с по-къси, обръщаме парчето между тях. Направени подобрения: ${shown.moves}. Това още не е гаранция за най-късата обиколка.`;
  else if (shown?.kind === 'exact') {
    note = `Точното решение е намерено с динамично програмиране по подмножества – за ${n} града това са ${formatInt(n * n * 2 ** n)} стъпки. За 60 града същият метод би работил над сто хиляди години.`;
    tone = 'emerald';
  } else if (done) {
    note = 'Обиколката е затворена. Сравни я с евристиките и с точното решение.';
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-md select-none rounded border border-gray-100 dark:border-gray-700" role="img" aria-label="Градове и обиколка през тях">
        {shown && <polyline points={points(shown.tour, true)} fill="none" className={KIND[shown.kind].stroke} strokeWidth="5" strokeLinejoin="round" opacity="0.45" />}
        {route.length > 1 && <polyline points={points(route, done)} fill="none" className="stroke-lime-600 dark:stroke-lime-400" strokeWidth="2" strokeLinejoin="round" />}
        {cities.map((c, i) => {
          const k = route.indexOf(i);
          return (
            <g key={i} onClick={() => tap(i)} className="cursor-pointer">
              <circle cx={c.x} cy={c.y} r="20" fill="transparent" />
              <circle cx={c.x} cy={c.y} r="11" className={k >= 0 ? 'fill-lime-200 stroke-lime-600 dark:fill-lime-500/30' : 'fill-white stroke-gray-400 dark:fill-gray-900 dark:stroke-gray-500'} strokeWidth={k === route.length - 1 && k >= 0 ? 3 : 1.6} />
              <text x={c.x} y={c.y + 4} fontSize="11.5" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono font-bold pointer-events-none">
                {NAMES[i]}
              </text>
              {k >= 0 && (
                <text x={c.x + 13} y={c.y - 9} fontSize="9" textAnchor="middle" className="fill-lime-700 dark:fill-lime-300 font-mono font-bold pointer-events-none">
                  {k + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <Buttons>
        <DiagramButton onClick={() => n > 6 && fresh(all, n - 1)}>− град</DiagramButton>
        <DiagramButton onClick={() => n < 10 && fresh(all, n + 1)}>+ град</DiagramButton>
        <DiagramButton onClick={() => fresh(randomCities(), n)}>нови градове</DiagramButton>
        <DiagramButton onClick={() => setRoute([])}>изчисти моята</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton active={shown?.kind === 'nn'} onClick={showNn}>
          най-близък съсед
        </DiagramButton>
        <DiagramButton active={shown?.kind === 'opt2'} onClick={showOpt}>
          + 2-opt
        </DiagramButton>
        <DiagramButton active={shown?.kind === 'exact'} onClick={showExact}>
          точно решение
        </DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'градове', value: n },
            { label: 'различни обиколки', value: formatInt(tourCount(n)) },
            { label: done ? 'твоята обиколка' : `твоят път (${route.length}/${n})`, value: route.length > 1 ? `${Math.round(mine)}${done ? pct(mine) : ''}` : '–' },
            ...(shown && shownLen !== null ? [{ label: KIND[shown.kind].name, value: `${Math.round(shownLen)}${shown.kind === 'exact' ? '' : pct(shownLen)}` }] : []),
          ]}
        />
      </div>
      <Note tone={tone}>{note}</Note>
    </div>
  );
}

import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { subsetVisits } from './backtrackSearch';

const ITEMS = [8, 6, 5, 3, 2];
const TARGETS = [9, 11, 16, 30];
const W = 340;
const TOP = 16;
const STEP_Y = 34;
const H = TOP + ITEMS.length * STEP_Y + 16;

const FILL: Record<string, string> = {
  open: 'fill-lime-400 stroke-lime-700',
  solution: 'fill-emerald-500 stroke-emerald-800',
  leaf: 'fill-gray-400 stroke-gray-600',
  over: 'fill-rose-400 stroke-rose-700',
  short: 'fill-amber-400 stroke-amber-700',
};

/** Дървото „вземи или пропусни“ за пет числа и целеви сбор: кои възли посещава търсенето със и без отсичане. */
export default function BacktrackSubsetLab() {
  const [target, setTarget] = useState(11);
  const [prune, setPrune] = useState(false);
  const [step, setStep] = useState(1);

  const { nodes, visits } = subsetVisits(ITEMS, target, prune);
  const k = Math.min(step, visits.length);
  const done = k === visits.length;
  const shown = new Map(visits.slice(0, k).map(v => [v.id, v.kind]));
  const cur = visits[k - 1];
  const node = nodes[cur.id];
  const found = visits.slice(0, k).filter(v => v.kind === 'solution');

  const reset = (f: () => void) => {
    f();
    setStep(1);
  };
  const X = (x: number) => 8 + x * (W - 16);
  const Y = (d: number) => TOP + d * STEP_Y;
  const rest = ITEMS.slice(node.depth).reduce((s, v) => s + v, 0);

  const what =
    cur.kind === 'over'
      ? `сборът ${node.sum} вече надхвърля ${target} – клонът се отсича`
      : cur.kind === 'short'
        ? `сборът е ${node.sum}, а останалите числа дават най-много ${rest} – ${target} не може да се стигне, клонът се отсича`
        : cur.kind === 'solution'
          ? `решение: ${node.chosen.join(' + ')} = ${target}`
          : cur.kind === 'leaf'
            ? `край на клона със сбор ${node.sum} – не е ${target}, връщаме се`
            : node.depth === 0
              ? 'коренът: още нищо не е решено'
              : `избрани: ${node.chosen.length ? node.chosen.join(', ') : 'нищо'}; сбор ${node.sum}; следва решение за числото ${ITEMS[node.depth]}`;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="text-center text-sm sm:text-base text-gray-800 dark:text-gray-200">
        Числа: <strong className="font-mono">{ITEMS.join(', ')}</strong>. Кои от тях дават сбор <strong className="font-mono">{target}</strong>?
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mt-2 block w-full max-w-xl" role="img" aria-label="Дърво на търсенето: на всяко ниво едно число се взема (наляво) или се пропуска (надясно)">
        {nodes
          .filter(n => n.parent >= 0)
          .map(n => {
            const p = nodes[n.parent];
            const on = shown.has(n.id);
            return <line key={n.id} x1={X(p.x)} y1={Y(p.depth)} x2={X(n.x)} y2={Y(n.depth)} className={on ? 'stroke-gray-600 dark:stroke-gray-300' : 'stroke-gray-200 dark:stroke-gray-700'} strokeWidth={on ? 1.2 : 0.7} />;
          })}
        {nodes.map(n => {
          const kind = shown.get(n.id);
          const r = n.depth >= 4 ? 3.2 : 4.5;
          return (
            <circle
              key={n.id}
              cx={X(n.x)}
              cy={Y(n.depth)}
              r={n.id === cur.id ? r + 2 : r}
              className={kind ? FILL[kind] : 'fill-gray-100 stroke-gray-300 dark:fill-gray-700 dark:stroke-gray-600'}
              strokeWidth={n.id === cur.id ? 2 : 1}
            />
          );
        })}
        {ITEMS.map((v, d) => (
          <text key={d} x={2} y={Y(d) + STEP_Y / 2 + 3} fontSize="9" className="fill-gray-500 dark:fill-gray-400 font-mono">
            {v}?
          </text>
        ))}
      </svg>
      <p className="text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        наляво – „вземи“, надясно – „пропусни“ · <span className="text-emerald-600 dark:text-emerald-400">●</span> решение · <span className="text-rose-500">●</span> сборът е надхвърлен ·{' '}
        <span className="text-amber-500">●</span> не достига
      </p>

      <Buttons>
        {TARGETS.map(t => (
          <DiagramButton key={t} active={t === target} onClick={() => reset(() => setTarget(t))}>
            сбор {t}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        <DiagramButton active={!prune} onClick={() => reset(() => setPrune(false))}>
          без отсичане
        </DiagramButton>
        <DiagramButton active={prune} onClick={() => reset(() => setPrune(true))}>
          с отсичане
        </DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton onClick={() => setStep(1)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(visits.length, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(visits.length)}>до края</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'посетени възли', value: `${k} от ${nodes.length}` },
            { label: 'решения', value: found.length, tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : cur.kind === 'over' || cur.kind === 'short' ? 'rose' : 'amber'}>
        {done
          ? `Търсенето свърши с ${visits.length} посетени възела от ${nodes.length}${found.length ? `; решенията са ${found.map(v => nodes[v.id].chosen.join(' + ')).join('; ')}` : '; решение няма'}. ${prune ? 'Отсечените клонове изобщо не са разглеждани.' : 'Включи отсичането и сравни.'}`
          : `Стъпка ${k}: ${what}.`}
      </Note>
    </div>
  );
}

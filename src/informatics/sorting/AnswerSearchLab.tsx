import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { answerTrace, daysNeeded } from './searchSteps';

const WEIGHTS = [5, 8, 3, 9, 4, 7, 6, 2];
const LO = Math.max(...WEIGHTS);
const HI = WEIGHTS.reduce((s, v) => s + v, 0);
const DAYS = [2, 3, 4, 5];
const W = 340;
const CELL = (W - 16) / (HI - LO + 1);
const COLORS = ['bg-sky-400', 'bg-amber-400', 'bg-violet-400', 'bg-rose-400', 'bg-teal-400', 'bg-orange-400', 'bg-pink-400'];

/** Двоично търсене по отговора: най-малката товароносимост, с която осем пратки се извозват за избран брой дни. */
export default function AnswerSearchLab() {
  const [days, setDays] = useState(3);
  const [step, setStep] = useState(0);
  const [reveal, setReveal] = useState(false);

  const ok = (c: number) => daysNeeded(WEIGHTS, c).length <= days;
  const { steps, answer } = answerTrace(LO, HI, ok);
  const k = Math.min(step, steps.length);
  const done = k === steps.length;
  const cur = k > 0 ? steps[k - 1] : null;
  // интервалът след последната проверка
  const lo = cur ? (cur.ok ? cur.lo : cur.mid + 1) : LO;
  const hi = cur ? (cur.ok ? cur.mid : cur.hi) : HI;
  const tested = new Map(steps.slice(0, k).map(s => [s.mid, s.ok]));
  const shown = done ? answer : cur ? cur.mid : null;
  const loads = shown !== null ? daysNeeded(WEIGHTS, shown) : null;

  const cx = (c: number) => 8 + (c - LO) * CELL;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-sm text-gray-800 dark:text-gray-200">
        Пратки (kg), товарят се в този ред: <span className="font-mono font-bold">{WEIGHTS.join(', ')}</span>
      </p>
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">за колко дни трябва да се извозят</p>
      <Buttons>
        {DAYS.map(d => (
          <DiagramButton
            key={d}
            active={d === days}
            onClick={() => {
              setDays(d);
              setStep(0);
            }}
          >
            {d} дни
          </DiagramButton>
        ))}
      </Buttons>

      <svg viewBox={`0 0 ${W} 64`} className="mx-auto mt-3 block w-full max-w-xl" role="img" aria-label="Лента с всички възможни товароносимости – кои стигат и кои не">
        {Array.from({ length: HI - LO + 1 }, (_, i) => {
          const c = LO + i;
          const known = reveal || tested.has(c) || (done && c === answer);
          const good = reveal || done ? ok(c) : tested.get(c);
          const out = c < lo || c > hi;
          return (
            <rect
              key={c}
              x={cx(c) + 0.5}
              y={18}
              width={CELL - 1}
              height={16}
              rx={1.5}
              className={known ? (good ? 'fill-emerald-500' : 'fill-rose-500') : 'fill-gray-300 dark:fill-gray-600'}
              opacity={out && !(done && c === answer) ? 0.35 : 1}
            />
          );
        })}
        {shown !== null && <rect x={cx(shown) - 0.5} y={16} width={CELL + 1} height={20} rx={2} fill="none" className="stroke-amber-500" strokeWidth="2" />}
        <text x={cx(lo) + CELL / 2} y={12} fontSize="10" textAnchor="middle" className="fill-lime-700 dark:fill-lime-300 font-mono font-bold">
          {lo}
        </text>
        {hi !== lo && (
          <text x={cx(hi) + CELL / 2} y={12} fontSize="10" textAnchor="middle" className="fill-lime-700 dark:fill-lime-300 font-mono font-bold">
            {hi}
          </text>
        )}
        <line x1={cx(lo)} y1={40} x2={cx(hi) + CELL} y2={40} className="stroke-lime-600 dark:stroke-lime-400" strokeWidth="2.5" />
        <text x={8} y={58} fontSize="10" className="fill-gray-500 dark:fill-gray-400">
          товароносимост {LO} kg
        </text>
        <text x={W - 8} y={58} fontSize="10" textAnchor="end" className="fill-gray-500 dark:fill-gray-400">
          {HI} kg
        </text>
      </svg>
      <p className="text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        <span className="text-rose-600 dark:text-rose-400">червено</span> – не стига · <span className="text-emerald-600 dark:text-emerald-400">зелено</span> – стига · сиво – още не е
        проверено
      </p>

      {loads && shown !== null && (
        <div className="mt-3">
          <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            камион за {shown} kg – денят се сменя, щом следващата пратка не се побира
          </p>
          <div className="mx-auto flex max-w-md overflow-hidden rounded border border-gray-300 dark:border-gray-600">
            {loads.flatMap((load, d) =>
              load.map((w, j) => (
                <div
                  key={`${d}-${j}`}
                  className={`flex h-8 items-center justify-center border-r border-white/70 font-mono text-xs font-bold text-gray-900 last:border-r-0 ${COLORS[d % COLORS.length]}`}
                  style={{ width: `${(w / HI) * 100}%` }}
                >
                  {w}
                </div>
              ))
            )}
          </div>
          <p className="mt-1 text-center font-mono text-xs sm:text-sm text-gray-700 dark:text-gray-300">{loads.map((l, d) => `ден ${d + 1}: ${l.reduce((s, v) => s + v, 0)}`).join(' · ')}</p>
        </div>
      )}

      <div className="mt-3">
        <Readout
          items={[
            { label: 'интервал', value: `${lo} … ${hi}` },
            { label: 'проверки', value: `${k} от ${steps.length}` },
            { label: 'точка по точка', value: `до ${HI - LO + 1}`, tone: 'amber' },
          ]}
        />
      </div>
      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(steps.length, k + 1))}>провери средата</DiagramButton>
        <DiagramButton active={reveal} onClick={() => setReveal(!reveal)}>
          покажи цялата лента
        </DiagramButton>
      </Buttons>
      <Note tone={done ? 'emerald' : 'amber'}>
        {done
          ? `Интервалът се сви до едно число: най-малката товароносимост е ${answer} kg. Стигнаха ${steps.length} проверки вместо ${HI - LO + 1}.`
          : cur
            ? `Камион за ${cur.mid} kg се справя за ${daysNeeded(WEIGHTS, cur.mid).length} дни – ${cur.ok ? `стига. Отговорът е ${cur.mid} или по-малко` : `не стига. Отговорът е над ${cur.mid}`}.`
            : `Отговорът е някъде между ${LO} (най-тежката пратка) и ${HI} (всичко наведнъж). Проверяваме средата на интервала.`}
      </Note>
    </div>
  );
}

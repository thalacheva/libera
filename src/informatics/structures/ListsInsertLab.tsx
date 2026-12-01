import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';

const VALUES = [12, 25, 31, 40, 47, 58, 63, 79];
const NEW = 99;
const N = VALUES.length;

/** Едно и също вмъкване в масив (разместване) и в свързан списък (вървене и два указателя) – стъпка по стъпка. */
export default function ListsInsertLab() {
  const [p, setP] = useState(2);
  const [step, setStep] = useState(0);

  // масив: N − p премествания (отдясно наляво) и едно записване
  const moves = N - p;
  const arrayTotal = moves + 1;
  const aStep = Math.min(step, arrayTotal);
  const cells: (number | string)[] = [...VALUES, ''];
  const marks: Record<number, CellMark | undefined> = {};
  for (let k = 0; k < Math.min(aStep, moves); k++) {
    const from = N - 1 - k;
    cells[from + 1] = VALUES[from];
    cells[from] = '';
    marks[from + 1] = 'compare';
  }
  if (aStep > moves) {
    cells[p] = NEW;
    marks[p] = 'active';
  } else if (aStep === moves && moves > 0) marks[p] = 'dim';

  // списък: p − 1 прехода до възела преди мястото (0, ако вмъкваме в началото) и два указателя
  const hops = Math.max(0, p - 1);
  const listTotal = hops + 2;
  const lStep = Math.min(step, listTotal);
  const at = Math.min(lStep, hops);
  const linked = lStep >= listTotal;
  const chain = linked ? [...VALUES.slice(0, p), NEW, ...VALUES.slice(p)] : VALUES;

  const total = Math.max(arrayTotal, listTotal);
  const done = step >= total;

  const pick = (i: number) => {
    setP(i);
    setStep(0);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">на кое място да застане новото число {NEW}</p>
      <Buttons>
        {Array.from({ length: N + 1 }, (_, i) => (
          <DiagramButton key={i} active={i === p} onClick={() => pick(i)}>
            {i}
          </DiagramButton>
        ))}
      </Buttons>

      <p className="mt-4 mb-1 text-center text-sm font-semibold text-gray-800 dark:text-gray-100">масив</p>
      <ArrayView values={cells} marks={marks} pointers={[{ index: p, label: '↑' }]} />

      <p className="mt-4 mb-1 text-center text-sm font-semibold text-gray-800 dark:text-gray-100">свързан списък</p>
      <div className="flex flex-wrap items-center justify-center gap-y-1 font-mono text-xs sm:text-sm">
        <span className="mr-1 text-lime-700 dark:text-lime-300">начало →</span>
        {chain.map((v, i) => {
          const isNew = linked && i === p;
          const walked = !linked && p > 0 && i <= at;
          const here = !linked && p > 0 && i === at;
          return (
            <span key={`${v}-${i}`} className="flex items-center">
              <span
                className={`rounded border-2 px-1.5 py-0.5 font-bold ${
                  isNew
                    ? 'border-lime-600 bg-lime-200 text-lime-950'
                    : here
                      ? 'border-amber-500 bg-amber-100 text-amber-950'
                      : walked
                        ? 'border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-500/15 dark:text-amber-100'
                        : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100'
                }`}
              >
                {v}
              </span>
              {i < chain.length - 1 && <span className="px-0.5 text-gray-500">→</span>}
            </span>
          );
        })}
      </div>

      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(total, step + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(total)}>до края</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'масив: преместени', value: `${Math.min(aStep, moves)} от ${moves}`, tone: 'amber' },
            { label: 'списък: изминати възли', value: `${at} от ${hops}`, tone: 'amber' },
            { label: 'списък: указатели', value: linked ? 2 : lStep > hops ? 1 : 0, tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : 'amber'}>
        {!done
          ? 'Масивът отваря място, като мести елементите един по един отдясно наляво. Списъкът върви от началото до възела преди мястото.'
          : p === 0
            ? `В началото: масивът премести всичките ${N} елемента, а списъкът не измина нито един възел – смени само два указателя.`
            : p === N
              ? `В края: масивът не премести нищо, а списъкът трябваше да извърви ${hops} възела, за да стигне до последния.`
              : `Масивът премести ${moves} ${moves === 1 ? 'елемент' : 'елемента'}; списъкът измина ${hops} ${hops === 1 ? 'възел' : 'възела'} и смени два указателя. И двете са работа, която расте с дължината.`}
      </Note>
    </div>
  );
}

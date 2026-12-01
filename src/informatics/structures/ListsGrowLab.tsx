import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { appendCost, type GrowRule } from './listsMath';

const RULES: { id: GrowRule; label: string }[] = [
  { id: 'double', label: '× 2' },
  { id: 'half', label: '× 1,5' },
  { id: 'plus4', label: '+ 4' },
  { id: 'plus1', label: '+ 1' },
];
const MAX = 64;
const dec = (v: number) => v.toLocaleString('bg-BG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Добавяне в края на динамичен масив при различни правила за нарастване: презаделяния, копирания и средна цена. */
export default function ListsGrowLab() {
  const [rule, setRule] = useState<GrowRule>('double');
  const [n, setN] = useState(5);

  const { cap, copies, reallocs, last } = appendCost(n, rule);
  const add = (k: number) => setN(Math.min(MAX, n + k));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">когато масивът се напълни, новият капацитет е</p>
      <Buttons>
        {RULES.map(r => (
          <DiagramButton
            key={r.id}
            active={r.id === rule}
            onClick={() => {
              setRule(r.id);
              setN(5);
            }}
          >
            {r.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mx-auto mt-3 flex max-w-md flex-wrap justify-center gap-0.5" role="img" aria-label={`Заети ${n} от ${cap} места`}>
        {Array.from({ length: cap }, (_, k) => (
          <span
            key={k}
            className={`h-4 w-4 rounded-sm border ${
              k < n
                ? k === n - 1
                  ? 'border-lime-700 bg-lime-500'
                  : 'border-sky-500 bg-sky-300 dark:bg-sky-500/60'
                : 'border-dashed border-gray-300 bg-transparent dark:border-gray-600'
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-center text-xs text-gray-600 dark:text-gray-400">плътно – заети места · пунктир – заделени, но още празни</p>

      <Buttons>
        <DiagramButton onClick={() => add(1)}>добави 1</DiagramButton>
        <DiagramButton onClick={() => add(10)}>добави 10</DiagramButton>
        <DiagramButton onClick={() => setN(0)}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'дължина', value: n },
            { label: 'капацитет', value: cap },
            { label: 'презаделяния', value: reallocs },
            { label: 'копирани', value: copies, tone: 'rose' },
            { label: 'средно на добавяне', value: n ? dec((n + copies) / n) : '–', tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone={n === MAX ? 'gray' : last ? 'amber' : 'emerald'}>
        {n === 0
          ? 'Празен масив с място за един елемент. Добавяй и гледай кога идва скъпата стъпка.'
          : n === MAX
            ? `Стигнахме ${MAX} елемента: общо ${n} записвания и ${copies} копирания. Сравни „копирани“ при четирите правила.`
            : last
              ? `Нямаше място: заделен е нов масив и са копирани ${last} ${last === 1 ? 'елемент' : 'елемента'}, преди да се запише новият. Скъпа стъпка.`
              : 'Имаше свободно място – новият елемент просто се записва. Една стъпка.'}
      </Note>
    </div>
  );
}

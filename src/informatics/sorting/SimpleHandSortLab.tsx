import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { inversions } from './simpleSortSteps';

const START = [4, 7, 2, 6, 1, 5, 3];

const shuffled = () => {
  const a = START.slice().sort((x, y) => x - y);
  do {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
  } while (inversions(a) < 6);
  return a;
};

/** Ученикът сам нарежда седем карти с размени на съседи; броят на инверсиите показва колко работа остава. */
export default function SimpleHandSortLab() {
  const [start, setStart] = useState(START);
  const [cards, setCards] = useState(START);
  const [picked, setPicked] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [lastDelta, setLastDelta] = useState<number | null>(null);

  const inv = inversions(cards);
  const need = inversions(start);
  const sorted = inv === 0;

  const reset = (a: number[]) => {
    setStart(a);
    setCards(a);
    setPicked(null);
    setSwaps(0);
    setLastDelta(null);
  };

  const tap = (i: number) => {
    if (sorted) return;
    if (picked === null || Math.abs(picked - i) !== 1) {
      setPicked(picked === i ? null : i);
      return;
    }
    const next = cards.slice();
    [next[picked], next[i]] = [next[i], next[picked]];
    setLastDelta(inversions(next) - inv);
    setCards(next);
    setSwaps(swaps + 1);
    setPicked(null);
  };

  // картите, които образуват инверсия с избраната
  const partners = new Set<number>();
  if (picked !== null) cards.forEach((v, j) => ((j < picked && v > cards[picked]) || (j > picked && v < cards[picked])) && partners.add(j));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-3 text-center text-sm text-gray-700 dark:text-gray-300">Докосни карта, после неин съсед – двете ще си разменят местата. Нареди картите от 1 до 7.</p>
      <div className="flex justify-center gap-1.5 sm:gap-2 select-none">
        {cards.map((v, i) => (
          <button
            key={i}
            type="button"
            aria-label={`карта ${v} на място ${i + 1}`}
            aria-pressed={picked === i}
            onClick={() => tap(i)}
            className={`h-14 w-10 sm:h-16 sm:w-12 rounded-lg border-2 font-mono text-xl font-bold shadow-sm transition-colors ${
              sorted
                ? 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100'
                : picked === i
                  ? 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100'
                  : partners.has(i)
                    ? 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100'
                    : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100'
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'инверсии сега', value: inv, tone: 'amber' },
            { label: 'твои размени', value: swaps, tone: 'rose' },
            { label: 'най-малко нужни', value: need },
          ]}
        />
      </div>
      <Buttons>
        <DiagramButton onClick={() => reset(start)}>отначало</DiagramButton>
        <DiagramButton onClick={() => reset(shuffled())}>нова подредба</DiagramButton>
        <DiagramButton onClick={() => reset([7, 6, 5, 4, 3, 2, 1])}>обърнати</DiagramButton>
      </Buttons>
      <Note tone={sorted ? (swaps === need ? 'emerald' : 'amber') : lastDelta === 1 ? 'rose' : picked !== null ? 'amber' : 'emerald'}>
        {sorted
          ? swaps === need
            ? `Наредено с ${swaps} размени – точно колкото бяха инверсиите в началото. По-малко не може.`
            : `Наредено с ${swaps} размени, а стигаха ${need}: ${swaps - need} от твоите размени отидоха за създаване и поправяне на излишни инверсии.`
          : picked !== null
            ? partners.size
              ? `Карта ${cards[picked]} образува инверсия с ${partners.size} ${partners.size === 1 ? 'карта' : 'карти'} (в жълто). Докосни съсед, за да ги размениш.`
              : `Карта ${cards[picked]} не участва в нито една инверсия – тя е на мястото си.`
            : lastDelta === 1
              ? 'Тази размяна обърка двойка, която беше в правилен ред: инверсиите станаха с 1 повече.'
              : lastDelta === -1
                ? 'Полезна размяна: инверсиите намаляха точно с 1. Размяната на съседи никога не променя броя им с повече.'
                : `В подредбата има ${inv} инверсии – двойки карти, от които по-голямата е вляво.`}
      </Note>
    </div>
  );
}

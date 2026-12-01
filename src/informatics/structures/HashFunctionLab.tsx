import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { polyHash, sumHash } from './hashMath';

const M = 16;

const WORDS = [
  'кора', 'рока', 'орка', 'арок', 'лато', 'тало', 'лота', 'нос', 'сон', 'сън', 'мир', 'рим', 'крал', 'карл', 'море', 'роем',
  'вода', 'двоа', 'град', 'дар', 'рад', 'лист', 'стил', 'липа', 'пила', 'кон', 'нок', 'бор', 'роб', 'зима', 'лято', 'есен',
];

const FUNCTIONS = [
  { id: 'len', label: 'дължина на думата', f: (w: string) => [...w].length, text: 'Думите са с по 3–4 букви, затова почти всички попадат в две кофи.' },
  { id: 'first', label: 'код на първата буква', f: (w: string) => w.codePointAt(0)!, text: 'Думите с една и съща първа буква винаги се сблъскват.' },
  { id: 'sum', label: 'сбор от кодовете', f: sumHash, text: 'По-добре, но думите от едни и същи букви – „кора“, „рока“, „орка“, „арок“ – дават един и същ сбор.' },
  { id: 'poly', label: 'полиномен хеш', f: polyHash, text: 'Редът на буквите вече има значение и думите се разпръскват почти равномерно.' },
] as const;
type Id = (typeof FUNCTIONS)[number]['id'];

/** 32 думи в 16 кофи с четири различни хеш-функции: колко равномерно ги разпръсква всяка. */
export default function HashFunctionLab() {
  const [id, setId] = useState<Id>('len');
  const [pick, setPick] = useState<number | null>(null);
  const fn = FUNCTIONS.find(x => x.id === id)!;

  const buckets: string[][] = Array.from({ length: M }, () => []);
  for (const w of WORDS) buckets[fn.f(w) % M].push(w);
  const longest = Math.max(...buckets.map(b => b.length));
  const empty = buckets.filter(b => b.length === 0).length;
  const shown = pick !== null ? buckets[pick] : [];

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {FUNCTIONS.map(x => (
          <DiagramButton
            key={x.id}
            active={x.id === id}
            onClick={() => {
              setId(x.id);
              setPick(null);
            }}
          >
            {x.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mx-auto mt-4 grid max-w-md items-end gap-1" style={{ gridTemplateColumns: `repeat(${M}, minmax(0, 1fr))` }}>
        {buckets.map((b, i) => (
          <button key={i} type="button" aria-label={`кофа ${i}: ${b.length} думи`} onClick={() => setPick(pick === i ? null : i)} className="flex h-36 flex-col justify-end">
            <span className="text-center font-mono text-[10px] text-gray-700 dark:text-gray-200">{b.length || ''}</span>
            <span className={`block rounded-t ${pick === i ? 'bg-amber-500' : b.length > 4 ? 'bg-rose-500' : 'bg-lime-500'}`} style={{ height: `${(b.length / WORDS.length) * 100 * 1.6}%`, minHeight: b.length ? 3 : 0 }} />
          </button>
        ))}
        {buckets.map((_, i) => (
          <span key={`i${i}`} className="border-t border-gray-300 text-center font-mono text-[10px] text-gray-500 dark:border-gray-600 dark:text-gray-400">
            {i}
          </span>
        ))}
      </div>
      <p className="mt-2 min-h-10 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        {pick === null ? 'Докосни стълбче, за да видиш кои думи са в кофата.' : shown.length ? `Кофа ${pick}: ${shown.join(', ')}` : `Кофа ${pick} е празна.`}
      </p>

      <Readout
        items={[
          { label: 'думи', value: WORDS.length },
          { label: 'кофи', value: M },
          { label: 'най-пълна кофа', value: longest, tone: longest > 4 ? 'rose' : 'emerald' },
          { label: 'празни кофи', value: empty },
        ]}
      />
      <Note tone={longest > 4 ? 'rose' : 'emerald'}>{fn.text}</Note>
    </div>
  );
}

import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { formatInt } from './complexityMath';

type Race = {
  id: string;
  label: string;
  question: string;
  slow: { name: string; steps: (n: number) => number; order: string };
  fast: { name: string; steps: (n: number) => number; order: string };
  sizes: number[];
  note: string;
};

const RACES: Race[] = [
  {
    id: 'dup',
    label: 'има ли повторение',
    question: 'Има ли в списък от n числа две еднакви? (най-лошият случай – няма)',
    slow: { name: 'сравнявай всяка двойка', steps: n => (n * (n - 1)) / 2, order: 'O(n²)' },
    fast: { name: 'помни видяното в множество', steps: n => n, order: 'O(n)' },
    sizes: [10, 100, 1000, 10000, 100000, 1000000],
    note: 'Когато n нарасне 10 пъти, първият алгоритъм работи 100 пъти повече, а вторият – само 10.',
  },
  {
    id: 'sum',
    label: 'сбор от 1 до n',
    question: 'Колко е 1 + 2 + … + n?',
    slow: { name: 'събирай с цикъл', steps: n => n, order: 'O(n)' },
    fast: { name: 'формулата n(n + 1) : 2', steps: () => 3, order: 'O(1)' },
    sizes: [10, 100, 1000, 10000, 100000, 1000000],
    note: 'Формулата прави едно събиране, едно умножение и едно деление – колкото и да е голямо n.',
  },
  {
    id: 'prime',
    label: 'просто ли е n',
    question: 'Просто ли е числото n? (най-лошият случай – просто е)',
    slow: { name: 'пробвай делители до n − 1', steps: n => n - 2, order: 'O(n)' },
    fast: { name: 'пробвай делители до √n', steps: n => Math.max(0, Math.floor(Math.sqrt(n)) - 1), order: 'O(√n)' },
    sizes: [101, 10007, 1000003, 100000007, 10000000019],
    note: 'Ако n има делител, по-голям от √n, има и по-малък от √n – затова няма смисъл да продължаваме след корена.',
  },
];

/** Две решения на една и съща задача: броят на стъпките им, докато n расте. */
export default function ComplexityRaceLab() {
  const [rid, setRid] = useState('dup');
  const [k, setK] = useState(2);
  const r = RACES.find(x => x.id === rid)!;
  const idx = Math.min(k, r.sizes.length - 1);
  const n = r.sizes[idx];
  const a = r.slow.steps(n);
  const b = r.fast.steps(n);
  const top = Math.log10(Math.max(a, 10));
  const bar = (v: number) => `${Math.max(2, (Math.log10(Math.max(v, 1)) / top) * 100)}%`;

  const th = 'px-2 py-1.5 text-right font-semibold border-b border-gray-200 dark:border-gray-700';
  const td = 'px-2 py-1 border-b border-gray-100 dark:border-gray-800 text-right font-mono';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {RACES.map(x => (
          <DiagramButton key={x.id} active={x.id === rid} onClick={() => setRid(x.id)}>
            {x.label}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="mt-3 text-center text-sm sm:text-base text-gray-800 dark:text-gray-200">{r.question}</p>

      <div className="mt-3 overflow-x-auto">
        <table className="mx-auto border-collapse text-xs sm:text-sm">
          <thead>
            <tr>
              <th className={th}>n</th>
              <th className={`${th} text-rose-600 dark:text-rose-400`}>{r.slow.order}</th>
              <th className={`${th} text-emerald-600 dark:text-emerald-400`}>{r.fast.order}</th>
            </tr>
          </thead>
          <tbody>
            {r.sizes.map((s, i) => (
              <tr key={s} className={i === idx ? 'bg-lime-50 dark:bg-lime-500/15' : ''}>
                <td className={td}>{formatInt(s)}</td>
                <td className={td}>{formatInt(r.slow.steps(s))}</td>
                <td className={td}>{formatInt(r.fast.steps(s))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Buttons>
        <DiagramButton onClick={() => setK(Math.max(0, idx - 1))}>по-малко n</DiagramButton>
        <DiagramButton onClick={() => setK(Math.min(r.sizes.length - 1, idx + 1))}>по-голямо n</DiagramButton>
      </Buttons>

      <div className="mx-auto mt-3 max-w-md space-y-2 text-xs sm:text-sm">
        {[
          { x: r.slow, v: a, cls: 'bg-rose-500' },
          { x: r.fast, v: b, cls: 'bg-emerald-500' },
        ].map(({ x, v, cls }) => (
          <div key={x.name}>
            <p className="text-gray-700 dark:text-gray-300">
              {x.name}: <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{formatInt(v)}</span> стъпки
            </p>
            <div className="h-3 overflow-hidden rounded bg-gray-200 dark:bg-gray-700">
              <div className={`h-full ${cls}`} style={{ width: bar(v) }} />
            </div>
          </div>
        ))}
        <p className="text-center text-gray-500 dark:text-gray-400">лентите са в логаритмичен мащаб – иначе зелената не би се виждала</p>
      </div>
      <Note tone="emerald">
        При n = {formatInt(n)} бързият алгоритъм прави {formatInt(Math.round(a / Math.max(b, 1)))} пъти по-малко стъпки. {r.note}
      </Note>
    </div>
  );
}

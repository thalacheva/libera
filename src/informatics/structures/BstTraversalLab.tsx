import { useState } from 'react';
import ArrayView from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import BstTreeView, { type NodeMark } from './BstTreeView';
import { build, walk, type Order } from './bstTree';

const TREES = [
  { label: 'пълно дърво', keys: [50, 30, 70, 20, 40, 60, 80] },
  { label: 'неравно дърво', keys: [40, 20, 70, 10, 30, 60, 25, 50, 65] },
];
const ORDERS: { id: Order; label: string; rule: string }[] = [
  { id: 'in', label: 'симетрично', rule: 'ляво – корен – дясно' },
  { id: 'pre', label: 'прав ред', rule: 'корен – ляво – дясно' },
  { id: 'post', label: 'обратен ред', rule: 'ляво – дясно – корен' },
];

/** Трите обхождания стъпка по стъпка: къде е рекурсията в момента и какво вече е записано. */
export default function BstTraversalLab() {
  const [which, setWhich] = useState(0);
  const [order, setOrder] = useState<Order>('in');
  const [step, setStep] = useState(0);

  const tree = build(TREES[which].keys);
  const steps = walk(tree, order);
  const k = Math.min(step, steps.length - 1);
  const s = steps[k];
  const done = k === steps.length - 1;
  const o = ORDERS.find(x => x.id === order)!;

  const marks = new Map<number, NodeMark>();
  for (const key of s.out) marks.set(key, 'done');
  for (const key of s.stack) if (!marks.has(key)) marks.set(key, 'path');
  if (s.visit !== undefined) marks.set(s.visit, 'fresh');

  const reset = (fn: () => void) => () => {
    fn();
    setStep(0);
  };
  // следващото записване – за по-бързо минаване
  const nextVisit = steps.findIndex((x, i) => i > k && x.visit !== undefined);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {ORDERS.map(x => (
          <DiagramButton key={x.id} active={x.id === order} onClick={reset(() => setOrder(x.id))}>
            {x.label}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="mt-2 mb-1 text-center text-sm text-gray-700 dark:text-gray-300">
        правило във всеки възел: <strong>{o.rule}</strong>
      </p>
      <BstTreeView tree={tree} marks={marks} label={`Обхождане: ${o.label}`} />

      <p className="mt-1 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">записано дотук</p>
      {s.out.length ? (
        <ArrayView values={s.out} indices={false} marks={s.visit !== undefined ? { [s.out.length - 1]: 'active' } : {}} />
      ) : (
        <p className="h-9 text-center font-mono text-sm leading-9 text-gray-400 dark:text-gray-500">още нищо</p>
      )}
      <p className="mt-2 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        отворени извиквания (от корена надолу): <span className="font-mono text-gray-900 dark:text-gray-100">{s.stack.length ? s.stack.join(' → ') : '–'}</span>
      </p>

      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(steps.length - 1, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(nextVisit < 0 ? steps.length - 1 : nextVisit)}>до следващия запис</DiagramButton>
        <DiagramButton onClick={() => setStep(steps.length - 1)}>до края</DiagramButton>
      </Buttons>
      <Buttons>
        {TREES.map((t, i) => (
          <DiagramButton key={t.label} active={i === which} onClick={reset(() => setWhich(i))}>
            {t.label}
          </DiagramButton>
        ))}
      </Buttons>
      <Note tone={done ? 'emerald' : 'amber'}>
        {done
          ? order === 'in'
            ? 'Симетричното обхождане изписа ключовете в нарастващ ред – така е за всяко дърво за търсене.'
            : order === 'pre'
              ? 'В прав ред коренът е пръв. Ако вмъкнеш ключовете в празно дърво в този ред, ще получиш същото дърво.'
              : 'В обратен ред коренът е последен, а всеки възел идва след цялото си поддърво – удобно за триене на дърво.'
          : k === 0
            ? `Започваме от корена. ${s.text}`
            : s.text}
      </Note>
    </div>
  );
}

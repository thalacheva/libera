import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { waiting } from './greedyMath';

type Person = { name: string; time: number };
const START: Person[] = [
  { name: 'Ани', time: 7 },
  { name: 'Боян', time: 2 },
  { name: 'Вера', time: 9 },
  { name: 'Гого', time: 4 },
  { name: 'Дора', time: 1 },
];
const COLORS = ['bg-sky-400', 'bg-amber-400', 'bg-rose-400', 'bg-violet-400', 'bg-emerald-400'];
const colorOf = (p: Person) => COLORS[START.findIndex(x => x.name === p.name)];

/** Опашка пред едно гише: ученикът пренарежда хората и гледа общото чакане; най-кратката работа първа е най-добре. */
export default function GreedyQueueLab() {
  const [queue, setQueue] = useState<Person[]>(START);
  const [msg, setMsg] = useState<string | null>(null);

  const { waits, total } = waiting(queue.map(p => p.time));
  const best = waiting(queue.map(p => p.time).sort((a, b) => a - b)).total;
  const sum = queue.reduce((s, p) => s + p.time, 0);

  const forward = (i: number) => {
    if (i === 0) return;
    const a = queue[i - 1];
    const b = queue[i];
    const next = queue.slice();
    next[i - 1] = b;
    next[i] = a;
    setQueue(next);
    // при размяна на съседи се променя само чакането на двамата: b печели a.time, a губи b.time
    const diff = b.time - a.time;
    setMsg(
      diff < 0
        ? `${b.name} мина пред ${a.name}: ${a.name} чака с ${b.time} мин повече, ${b.name} – с ${a.time} мин по-малко. Общо ${-diff} мин по-малко.`
        : diff > 0
          ? `${b.name} мина пред ${a.name}: по-дългата работа излезе напред и общото чакане порасна с ${diff} мин.`
          : `${b.name} и ${a.name} имат еднакво дълга работа – общото чакане не се променя.`
    );
  };

  const set = (q: Person[]) => {
    setQueue(q);
    setMsg(null);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-2 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">опашката (първият е най-отляво) – докосни човек, за да мине с едно място напред</p>
      <div className="flex flex-wrap justify-center gap-1">
        {queue.map((p, i) => (
          <button
            key={p.name}
            type="button"
            onClick={() => forward(i)}
            aria-label={`${p.name}, ${p.time} минути, място ${i + 1}`}
            className="w-[3.6rem] rounded-lg border border-gray-300 bg-gray-50 px-1 py-1.5 text-center dark:border-gray-600 dark:bg-gray-900/50"
          >
            <span className={`mx-auto mb-1 block h-2 w-8 rounded ${colorOf(p)}`} />
            <span className="block text-xs font-semibold text-gray-900 dark:text-gray-100">{p.name}</span>
            <span className="block font-mono text-xs text-gray-600 dark:text-gray-400">{p.time} мин</span>
            <span className="block font-mono text-[10px] text-gray-500 dark:text-gray-400">чака {waits[i]}</span>
          </button>
        ))}
      </div>

      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">времето на гишето</p>
      <div className="mx-auto flex h-6 max-w-md overflow-hidden rounded border border-gray-300 dark:border-gray-600">
        {queue.map(p => (
          <div key={p.name} className={`${colorOf(p)} flex items-center justify-center text-[10px] font-bold text-gray-900`} style={{ width: `${(p.time / sum) * 100}%` }}>
            {p.time >= 2 ? p.name[0] : ''}
          </div>
        ))}
      </div>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'чакане', value: `${waits.join(' + ')} = ${total} мин`, tone: total === best ? 'emerald' : 'amber' },
            { label: 'най-малко', value: `${best} мин` },
          ]}
        />
      </div>
      <Buttons>
        <DiagramButton onClick={() => set(START)}>както са дошли</DiagramButton>
        <DiagramButton onClick={() => set([...queue].sort((a, b) => a.time - b.time))}>най-кратките първи</DiagramButton>
        <DiagramButton onClick={() => set([...queue].sort((a, b) => b.time - a.time))}>най-дългите първи</DiagramButton>
      </Buttons>
      <Note tone={total === best ? 'emerald' : 'amber'}>
        {msg ?? (total === best ? 'По-малко общо чакане няма: работите са наредени от най-кратката към най-дългата.' : `Всички заедно чакат ${total} мин. Опитай да стигнеш до ${best}.`)}
      </Note>
    </div>
  );
}

import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { allOrders, less, lowerBound, NAMES, orderText } from './limitsSort';

type Asked = { i: number; j: number; yes: boolean; left: number };

/** Сортирането като игра на въпроси: всяко сравнение разделя останалите наредби на две; противникът оставя по-голямата част. */
export default function LimitsDecisionTreeLab() {
  const [n, setN] = useState(3);
  const [asked, setAsked] = useState<Asked[]>([]);
  const [adversary, setAdversary] = useState(true);
  const [pending, setPending] = useState<[number, number] | null>(null);

  const all = allOrders(n);
  const remaining = all.filter(o => asked.every(q => less(o, q.i, q.j) === q.yes));
  const bound = lowerBound(n);
  const done = remaining.length === 1;

  const pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
  const split = (i: number, j: number) => remaining.filter(o => less(o, i, j)).length;

  const answer = (i: number, j: number, yes: boolean) => {
    const left = yes ? split(i, j) : remaining.length - split(i, j);
    setAsked([...asked, { i, j, yes, left }]);
    setPending(null);
  };
  const ask = (i: number, j: number) => {
    const y = split(i, j);
    if (adversary) answer(i, j, y >= remaining.length - y);
    else setPending([i, j]);
  };
  const reset = (size = n) => {
    setN(size);
    setAsked([]);
    setPending(null);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {[3, 4].map(s => (
          <DiagramButton key={s} active={s === n} onClick={() => reset(s)}>
            {s} елемента
          </DiagramButton>
        ))}
        <DiagramButton onClick={() => reset()}>отначало</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton active={adversary} onClick={() => { setAdversary(true); setPending(null); }}>
          отговаря противникът
        </DiagramButton>
        <DiagramButton active={!adversary} onClick={() => setAdversary(false)}>
          отговарям аз
        </DiagramButton>
      </Buttons>

      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        възможни наредби (от най-малкия към най-големия) – остават {remaining.length} от {all.length}
      </p>
      <div className="flex flex-wrap justify-center gap-1">
        {all.map(o => {
          const alive = remaining.includes(o);
          return (
            <span
              key={o.join('')}
              className={`rounded border px-1.5 py-0.5 font-mono text-[11px] sm:text-xs ${
                alive
                  ? done
                    ? 'border-emerald-500 bg-emerald-100 text-emerald-950 font-bold dark:bg-emerald-500/25 dark:text-emerald-100'
                    : 'border-lime-600 bg-lime-100 text-lime-950 dark:bg-lime-500/20 dark:text-lime-100'
                  : 'border-gray-200 bg-gray-50 text-gray-300 line-through dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-600'
              }`}
            >
              {orderText(o)}
            </span>
          );
        })}
      </div>

      {!done && (
        <>
          <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">избери сравнение (в скобите – колко наредби остават при „да“ и при „не“)</p>
          <Buttons>
            {pairs.map(([i, j]) => {
              const y = split(i, j);
              const useless = y === 0 || y === remaining.length;
              return (
                <DiagramButton key={`${i}${j}`} active={pending?.[0] === i && pending?.[1] === j} onClick={() => !useless && ask(i, j)}>
                  <span className={useless ? 'opacity-40' : ''}>
                    {NAMES[i]} &lt; {NAMES[j]}? ({y} : {remaining.length - y})
                  </span>
                </DiagramButton>
              );
            })}
          </Buttons>
        </>
      )}
      {pending && !done && (
        <Buttons>
          <DiagramButton onClick={() => answer(pending[0], pending[1], true)}>да</DiagramButton>
          <DiagramButton onClick={() => answer(pending[0], pending[1], false)}>не</DiagramButton>
        </Buttons>
      )}

      {asked.length > 0 && (
        <ol className="mx-auto mt-3 max-w-xs list-decimal pl-8 font-mono text-xs sm:text-sm text-gray-800 dark:text-gray-100">
          {asked.map((q, k) => (
            <li key={k}>
              {NAMES[q.i]} &lt; {NAMES[q.j]}? <strong>{q.yes ? 'да' : 'не'}</strong> → остават {q.left}
            </li>
          ))}
        </ol>
      )}

      <div className="mt-3">
        <Readout
          items={[
            { label: 'въпроси', value: asked.length },
            { label: 'остават', value: remaining.length },
            { label: 'минимум ⌈log₂ n!⌉', value: bound, tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone={done ? (asked.length <= bound ? 'emerald' : 'amber') : 'gray'}>
        {done
          ? asked.length < bound
            ? `Наредбата е ${orderText(remaining[0])} само след ${asked.length} въпроса – но защото отговорите са били благосклонни. Пусни противника.`
            : asked.length === bound
              ? `Наредбата е ${orderText(remaining[0])} след ${asked.length} въпроса – точно колкото е долната граница. По-добре не може.`
              : `Наредбата е ${orderText(remaining[0])} след ${asked.length} въпроса, а може с ${bound}. Търси въпроси, които делят останалите наредби почти наполовина.`
          : asked.length === 0
            ? `${n} елемента могат да са подредени по ${all.length} начина. Всеки въпрос има само два отговора – колко въпроса ще ти трябват?`
            : `С още ${Math.ceil(Math.log2(remaining.length) - 1e-9)} ${Math.ceil(Math.log2(remaining.length) - 1e-9) === 1 ? 'въпрос' : 'въпроса'} в най-добрия случай: ${remaining.length} наредби искат поне ⌈log₂ ${remaining.length}⌉ отговора „да/не“.`}
      </Note>
    </div>
  );
}

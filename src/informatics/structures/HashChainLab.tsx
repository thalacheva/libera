import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { keyNumber } from './hashMath';

const SIZES = [7, 8, 10, 11, 13, 16];
const MAX_KEYS = 24;

const PRESETS: { label: string; keys: string[] }[] = [
  { label: 'номера през 10', keys: ['10', '20', '30', '40', '50', '60', '70', '80', '90', '100', '110', '120'] },
  { label: 'номера през 8', keys: ['8', '16', '24', '32', '40', '48', '56', '64', '72', '80', '88', '96'] },
  { label: 'разбъркани числа', keys: ['57', '13', '92', '38', '71', '6', '84', '29', '45', '63', '17', '50'] },
  { label: 'имена', keys: ['Ана', 'Борис', 'Вяра', 'Георги', 'Дара', 'Емил', 'Жана', 'Захари', 'Ива', 'Йордан', 'Калина', 'Любо'] },
];

const dec = (v: number) => v.toLocaleString('bg-BG', { maximumFractionDigits: 2 });

/** Хеш-таблица с верижно разрешаване: ключове, брой кофи по избор и как таблицата се пълни равномерно или не. */
export default function HashChainLab() {
  const [m, setM] = useState(10);
  const [keys, setKeys] = useState<string[]>(PRESETS[0].keys);
  const [draft, setDraft] = useState('');
  const [last, setLast] = useState<string | null>(null);

  const buckets: string[][] = Array.from({ length: m }, () => []);
  for (const k of keys) buckets[keyNumber(k) % m].push(k);
  const longest = Math.max(0, ...buckets.map(b => b.length));
  const empty = buckets.filter(b => b.length === 0).length;
  const alpha = keys.length / m;

  const add = () => {
    const k = draft.trim().slice(0, 9);
    if (!k || keys.includes(k) || keys.length >= MAX_KEYS) return;
    setKeys([...keys, k]);
    setLast(k);
    setDraft('');
  };

  const lastN = last !== null ? keyNumber(last) : null;
  const uneven = keys.length >= 4 && longest >= Math.max(4, 3 * Math.ceil(alpha));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">брой кофи m</p>
      <Buttons>
        {SIZES.map(s => (
          <DiagramButton key={s} active={s === m} onClick={() => setM(s)}>
            {s}
          </DiagramButton>
        ))}
      </Buttons>

      <ul className="mx-auto mt-3 max-w-md space-y-0.5">
        {buckets.map((b, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-0.5 w-7 flex-shrink-0 rounded bg-gray-200 text-center font-mono text-xs leading-6 text-gray-700 dark:bg-gray-700 dark:text-gray-200">{i}</span>
            <span className="flex min-h-7 flex-1 flex-wrap items-center gap-1 border-b border-gray-100 pb-0.5 dark:border-gray-700">
              {b.map((k, j) => (
                <button
                  key={k}
                  type="button"
                  aria-label={`махни ключа ${k}`}
                  onClick={() => {
                    setKeys(keys.filter(x => x !== k));
                    setLast(null);
                  }}
                  className={`rounded border px-1.5 font-mono text-xs leading-5 ${k === last ? 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100' : 'border-lime-600 bg-lime-100 text-lime-950 dark:bg-lime-500/20 dark:text-lime-100'}`}
                >
                  {j > 0 && <span className="mr-1 text-gray-400">→</span>}
                  {k}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-2 min-h-5 text-center font-mono text-xs sm:text-sm text-gray-800 dark:text-gray-100">
        {last !== null && lastN !== null ? (/^\d+$/.test(last) ? `${last} mod ${m} = ${lastN % m}` : `h(${last}) = ${lastN}, ${lastN} mod ${m} = ${lastN % m}`) : 'Докосни ключ, за да го махнеш.'}
      </p>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <input
          type="text"
          value={draft}
          maxLength={9}
          aria-label="нов ключ"
          placeholder="число или дума"
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add()}
          className="w-40 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-center font-mono text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        />
        <DiagramButton onClick={add}>добави</DiagramButton>
        <DiagramButton
          onClick={() => {
            setKeys([]);
            setLast(null);
          }}
        >
          изчисти
        </DiagramButton>
      </div>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton
            key={p.label}
            onClick={() => {
              setKeys(p.keys);
              setLast(null);
            }}
          >
            {p.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'ключове n', value: keys.length },
            { label: 'α = n / m', value: dec(alpha) },
            { label: 'най-дълга верига', value: longest, tone: uneven ? 'rose' : 'emerald' },
            { label: 'празни кофи', value: empty },
          ]}
        />
      </div>
      <Note tone={uneven ? 'rose' : 'emerald'}>
        {keys.length === 0
          ? 'Таблицата е празна. Избери готов набор или добави свои ключове.'
          : uneven
            ? `Ключовете се трупат в малко кофи: най-дългата верига е ${longest}, а ${empty} кофи стоят празни. Смени броя на кофите с просто число – 7, 11 или 13.`
            : `Ключовете са разпръснати добре: при средно ${dec(alpha)} на кофа най-дългата верига е ${longest}.`}
      </Note>
    </div>
  );
}

import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { coinsUsed, countWays, minCoins } from './dpTables';

const SETS: number[][] = [
  [1, 3, 4],
  [1, 2, 5],
  [1, 5, 6],
  [2, 5],
];

const cellBase = 'flex h-8 items-center justify-center rounded border-2 font-mono text-xs sm:text-sm font-bold';
const tone = {
  plain: 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100',
  active: 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100',
  source: 'border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100',
  used: 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100',
  empty: 'border-gray-200 bg-gray-50 text-gray-300 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-600',
};

/** Таблицата за монетите, попълвана клетка по клетка: най-малък брой монети или брой начини за всяка сума. */
export default function DpCoinsLab() {
  const [setIndex, setSetIndex] = useState(0);
  const [amount, setAmount] = useState(6);
  const [mode, setMode] = useState<'min' | 'count'>('min');
  const [step, setStep] = useState(0);

  const coins = SETS[setIndex];
  const cols = amount + 1;
  const reset = (f: () => void) => {
    f();
    setStep(0);
  };

  const { dp, from } = minCoins(coins, amount);
  const ways = countWays(coins, amount);

  // клетките се попълват поред; в режим „брой начини“ – ред по ред (по един вид монета)
  const total = mode === 'min' ? amount : coins.length * cols;
  const k = Math.min(step, total);
  const done = k === total;

  const grid = { gridTemplateColumns: `2.6rem repeat(${cols}, minmax(0, 1.9rem))` };
  const head = (
    <>
      <span className="text-right pr-1 text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">сума</span>
      {Array.from({ length: cols }, (_, x) => (
        <span key={x} className="text-center font-mono text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
          {x}
        </span>
      ))}
    </>
  );

  let table: React.ReactNode;
  let note: string;
  const path = done && mode === 'min' ? coinsUsed(from, amount) : [];

  if (mode === 'min') {
    const cur = done ? -1 : k + 1;
    const sources = cur > 0 ? coins.filter(c => c <= cur).map(c => cur - c) : [];
    // клетките по пътя на възстановяването: amount, amount − c₁, …
    const onPath = new Set<number>();
    if (done && path.length) {
      let x = amount;
      onPath.add(x);
      for (const c of path) onPath.add((x -= c));
    }
    table = (
      <div className="grid gap-0.5 justify-center" style={grid}>
        {head}
        <span className="text-right pr-1 text-[10px] sm:text-xs leading-8 text-gray-500 dark:text-gray-400">монети</span>
        {dp.map((v, x) => {
          const filled = x <= k;
          const cls = x === cur ? tone.active : sources.includes(x) ? tone.source : onPath.has(x) ? tone.used : filled ? tone.plain : tone.empty;
          return (
            <span key={x} className={`${cellBase} ${cls}`}>
              {filled || x === cur ? (v === Infinity ? '∞' : v) : ''}
            </span>
          );
        })}
      </div>
    );
    if (done) {
      note =
        dp[amount] === Infinity
          ? `Сумата ${amount} не може да се събере с монети ${coins.join(', ')} – в клетката остава ∞.`
          : `Сумата ${amount} иска най-малко ${dp[amount]} ${dp[amount] === 1 ? 'монета' : 'монети'}: ${path.join(' + ')}. Зелените клетки са пътят назад от отговора.`;
    } else {
      const opts = coins.filter(c => c <= cur).map(c => `${cur - c} → ${dp[cur - c] === Infinity ? '∞' : dp[cur - c]}`);
      note = opts.length
        ? `Сума ${cur}: последната монета може да е ${coins.filter(c => c <= cur).join(', ')}. Гледаме клетките ${opts.join('; ')} и към най-малкото прибавяме 1 – получава се ${dp[cur] === Infinity ? '∞' : dp[cur]}.`
        : `Сума ${cur}: няма монета, която да се побира – клетката остава ∞.`;
    }
  } else {
    const row = done ? -1 : Math.floor(k / cols) + 1;
    const col = done ? -1 : k % cols;
    const c = row > 0 ? coins[row - 1] : 0;
    table = (
      <div className="grid gap-0.5 justify-center" style={grid}>
        {head}
        {ways.map((r, i) => (
          <div key={i} className="contents">
            <span className="text-right pr-1 text-[10px] sm:text-xs leading-8 text-gray-500 dark:text-gray-400">{i === 0 ? 'без' : `+ ${coins[i - 1]}`}</span>
            {r.map((v, x) => {
              const filled = i === 0 || (i - 1) * cols + x < k;
              const isCur = i === row && x === col;
              const isSrc = row > 0 && ((i === row - 1 && x === col) || (i === row && x === col - c && col >= c));
              const cls = isCur ? tone.active : isSrc ? tone.source : filled ? (done && i === coins.length && x === amount ? tone.used : tone.plain) : tone.empty;
              return (
                <span key={x} className={`${cellBase} ${cls}`}>
                  {filled || isCur ? v : ''}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    );
    if (done) {
      const w = ways[coins.length][amount];
      note = `Сумата ${amount} се събира по ${w} ${w === 1 ? 'начин' : 'начина'} с монети ${coins.join(', ')} (редът на монетите не се брои).`;
    } else {
      const above = ways[row - 1][col];
      const left = col >= c ? ways[row][col - c] : 0;
      note = `Ред „+ ${c}“, сума ${col}: без монета ${c} начините са ${above}${col >= c ? `, с поне една такава – колкото за сума ${col - c}: ${left}` : `; монета ${c} не се побира`}. Общо ${above + left}.`;
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {SETS.map((s, i) => (
          <DiagramButton key={i} active={i === setIndex} onClick={() => reset(() => setSetIndex(i))}>
            монети {s.join(', ')}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        <DiagramButton active={mode === 'min'} onClick={() => reset(() => setMode('min'))}>
          най-малко монети
        </DiagramButton>
        <DiagramButton active={mode === 'count'} onClick={() => reset(() => setMode('count'))}>
          брой начини
        </DiagramButton>
      </Buttons>
      <Sliders>
        <Slider label="сума" value={amount} onChange={v => reset(() => setAmount(v))} min={3} max={12} step={1} tone="emerald" />
      </Sliders>

      <div className="mt-3">{table}</div>

      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(total, k + 1))}>следваща клетка</DiagramButton>
        <DiagramButton onClick={() => setStep(total)}>попълни всичко</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'попълнени клетки', value: `${k} от ${total}` },
            { label: 'отговор', value: done ? (mode === 'min' ? (dp[amount] === Infinity ? 'няма' : dp[amount]) : ways[coins.length][amount]) : '…', tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : 'amber'}>{note}</Note>
    </div>
  );
}

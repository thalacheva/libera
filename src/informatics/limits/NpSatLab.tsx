import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { type Clause, clauseTrue, literalText, literalTrue, satisfying } from './npMath';

type Preset = { name: string; n: number; clauses: Clause[] };

const PRESETS: Preset[] = [
  { name: 'лесна', n: 4, clauses: [[1, 2], [-1, 3], [-2, -3], [3, 4], [-1, -4]] },
  { name: 'игла в купа сено', n: 5, clauses: [[2, 3, -5], [2, -3, 5], [1, -2, 4], [2, -3, -4], [-2, -4, 5], [-1, 4, -5], [-1, 4, 5], [2, 3, 5], [-2, -4, -5]] },
  { name: 'неизпълнима', n: 3, clauses: [[1, 2, 3], [1, 2, -3], [1, -2, 3], [1, -2, -3], [-1, 2, 3], [-1, 2, -3], [-1, -2, 3], [-1, -2, -3]] },
];

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const toMask = (v: boolean[]) => v.reduce((m, b, i) => m | (b ? 1 << i : 0), 0);

/** Изпълнимост на булева формула: ключета за променливите, клаузите светват, когато са изпълнени. */
export default function NpSatLab() {
  const [p, setP] = useState(0);
  const [values, setValues] = useState<boolean[]>(() => new Array(PRESETS[0].n).fill(false));
  const [tried, setTried] = useState<number[]>([0]);
  const [revealed, setRevealed] = useState(false);

  const f = PRESETS[p];
  const ok = f.clauses.map(c => clauseTrue(c, values));
  const good = ok.filter(Boolean).length;
  const all = good === f.clauses.length;
  const total = 2 ** f.n;
  const solutions = satisfying(f.n, f.clauses);

  const choose = (i: number) => {
    setP(i);
    setValues(new Array(PRESETS[i].n).fill(false));
    setTried([0]);
    setRevealed(false);
  };
  const flip = (i: number) => {
    const next = values.map((v, k) => (k === i ? !v : v));
    setValues(next);
    const m = toMask(next);
    if (!tried.includes(m)) setTried([...tried, m]);
  };

  let note = 'Превключвай променливите между 0 и 1. Формулата е вярна, когато във всяка скоба има поне едно вярно събираемо.';
  let tone: 'emerald' | 'amber' | 'rose' = 'amber';
  if (all) {
    note = `Формулата е изпълнена – проверката е едно минаване през ${f.clauses.length}-те скоби. Опита ${tried.length} от ${total} набора.`;
    tone = 'emerald';
  } else if (revealed) {
    note =
      solutions.length === 0
        ? `Проверени са всичките ${total} набора – нито един не изпълнява формулата. Всяка от осемте скоби забранява точно един набор и заедно забраняват всички.`
        : `От ${total} набора формулата изпълняват ${solutions.length}. ${solutions.length === 1 ? 'Един-единствен – намери го.' : 'Намери някой от тях.'}`;
    tone = solutions.length === 0 ? 'rose' : 'amber';
  } else if (tried.length === total) {
    note = `Опита всичките ${total} набора и нито един не става. Формулата е неизпълнима.`;
    tone = 'rose';
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {PRESETS.map((x, i) => (
          <DiagramButton key={x.name} active={i === p} onClick={() => choose(i)}>
            {x.name}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {values.map((v, i) => (
          <button
            key={i}
            onClick={() => flip(i)}
            aria-pressed={v}
            className={`w-14 rounded-lg border-2 px-1 py-1.5 font-mono text-sm font-bold transition-colors ${
              v ? 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100' : 'border-gray-300 bg-gray-50 text-gray-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-400'
            }`}
          >
            x{SUB[i + 1]} = {v ? 1 : 0}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {f.clauses.map((c, i) => (
          <span
            key={i}
            className={`rounded border-2 px-1.5 py-1 font-mono text-xs sm:text-sm ${
              ok[i] ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-500/25' : 'border-rose-500 bg-rose-100 dark:bg-rose-500/25'
            }`}
          >
            (
            {c.map((l, k) => (
              <span key={k}>
                {k > 0 && <span className="text-gray-400"> ∨ </span>}
                <span className={literalTrue(l, values) ? 'font-bold text-emerald-800 dark:text-emerald-200' : 'text-gray-500 dark:text-gray-400'}>{literalText(l)}</span>
              </span>
            ))}
            )
          </span>
        ))}
      </div>

      <Buttons>
        <DiagramButton onClick={() => setRevealed(true)}>изброй всички набори</DiagramButton>
        <DiagramButton onClick={() => choose(p)}>отначало</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'изпълнени скоби', value: `${good}/${f.clauses.length}` },
            { label: 'опитани набори', value: `${tried.length} от ${total}` },
            ...(revealed ? [{ label: 'решения', value: solutions.length }] : []),
          ]}
        />
      </div>
      <Note tone={tone}>{note}</Note>
    </div>
  );
}

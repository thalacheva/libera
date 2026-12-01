import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import DpClassicsGrid, { type GridMark } from './DpClassicsGrid';
import { lcsTable, lcsTrace, letters } from './dpClassicsTables';

const MAX = 8;
const PRESETS: [string, string][] = [
  ['КИТАРА', 'КАРТА'],
  ['ПЛАНИНА', 'ПОЛЯНА'],
  ['КНИГА', 'КНИЖКА'],
  ['СЪБОТА', 'НЕДЕЛЯ'],
];

function Word({ chars, on }: { chars: string[]; on: number[] }) {
  return (
    <span className="inline-flex gap-0.5 font-mono text-base sm:text-lg">
      {chars.map((ch, k) => (
        <span key={k} className={`inline-block w-6 rounded text-center ${on.includes(k) ? 'bg-emerald-200 font-bold text-emerald-950 dark:bg-emerald-500/30 dark:text-emerald-100' : 'text-gray-400 dark:text-gray-500'}`}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/** Най-дълга обща подредица на две думи: таблицата, пътят назад и буквите, които остават и в двете. */
export default function DpClassicsLcsLab() {
  const [wa, setWa] = useState(PRESETS[0][0]);
  const [wb, setWb] = useState(PRESETS[0][1]);
  const [pick, setPick] = useState<[number, number] | null>(null);

  const a = letters(wa, MAX);
  const b = letters(wb, MAX);
  const L = lcsTable(a, b);
  const { path, inA, inB, text } = lcsTrace(a, b, L);

  const set = (x: string, y: string) => {
    setWa(x);
    setWb(y);
    setPick(null);
  };
  const mark = (i: number, j: number): GridMark | undefined => {
    if (pick && pick[0] === i && pick[1] === j) return 'picked';
    if (path.some(p => p[0] === i && p[1] === j)) return 'path';
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) return 'match';
    return undefined;
  };

  let note: string;
  if (!a.length || !b.length) note = 'Напиши по една дума във всяко поле.';
  else if (pick && pick[0] > 0 && pick[1] > 0) {
    const [i, j] = pick;
    note =
      a[i - 1] === b[j - 1]
        ? `„${a.slice(0, i).join('')}“ и „${b.slice(0, j).join('')}“ завършват на една и съща буква ${a[i - 1]}: вземаме клетката по диагонала и прибавяме 1 → ${L[i - 1][j - 1]} + 1 = ${L[i][j]}.`
        : `„${a.slice(0, i).join('')}“ и „${b.slice(0, j).join('')}“ завършват на различни букви: по-голямото от горната (${L[i - 1][j]}) и лявата (${L[i][j - 1]}) клетка → ${L[i][j]}.`;
  } else if (pick) note = 'Ако едната дума е празна, обща подредица няма – нулевият ред и нулевата колона са пълни с нули.';
  else
    note = text
      ? `Най-дългата обща подредица е „${text}“ – ${text.length} ${text.length === 1 ? 'буква' : 'букви'}. Докосни клетка, за да видиш откъде идва числото в нея.`
      : 'Двете думи нямат нито една обща буква – отговорът е 0.';

  const field = 'w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-center font-mono text-base text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="mx-auto grid max-w-sm grid-cols-2 gap-2">
        <input aria-label="първа дума" className={field} value={wa} maxLength={MAX} onChange={e => set(e.target.value.toUpperCase(), wb)} />
        <input aria-label="втора дума" className={field} value={wb} maxLength={MAX} onChange={e => set(wa, e.target.value.toUpperCase())} />
      </div>
      <Buttons>
        {PRESETS.map(([x, y]) => (
          <DiagramButton key={x} active={x === wa && y === wb} onClick={() => set(x, y)}>
            {x} · {y}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3">
        <DpClassicsGrid rows={['', ...a]} cols={['', ...b]} cells={L} mark={mark} onCell={(i, j) => setPick([i, j])} />
      </div>
      <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        <span className="text-violet-600 dark:text-violet-400">лилаво</span> – еднакви букви · <span className="text-emerald-600 dark:text-emerald-400">зелено</span> – пътят назад от долния десен ъгъл
      </p>

      <div className="mt-2 flex flex-col items-center gap-1">
        <Word chars={a} on={inA} />
        <Word chars={b} on={inB} />
      </div>
      <Note tone={pick ? 'amber' : 'emerald'}>{note}</Note>
    </div>
  );
}

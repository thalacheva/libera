import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { reachable } from './listsMath';

type Mode = 'insert' | 'delete';
type Next = Record<string, string | null>;

const START: Record<Mode, Next> = {
  insert: { A: 'B', B: 'D', C: null, D: null },
  delete: { A: 'B', B: 'C', C: 'D', D: null },
};
const POS: Record<Mode, Record<string, [number, number]>> = {
  insert: { A: [50, 50], B: [140, 50], D: [290, 50], C: [215, 130] },
  delete: { A: [50, 50], B: [130, 50], C: [210, 50], D: [290, 50] },
};
const BW = 44;
const BH = 30;

/** Свързан списък със стрелки: ученикът сам пренасочва указателите и вижда какво се губи при грешен ред. */
export default function ListsPointerLab() {
  const [mode, setMode] = useState<Mode>('insert');
  const [next, setNext] = useState<Next>(START.insert);
  const [log, setLog] = useState<string[]>([]);

  const reset = (m: Mode) => {
    setMode(m);
    setNext(START[m]);
    setLog([]);
  };
  const apply = (label: string, change: (n: Next) => Next) => {
    setNext(change(next));
    setLog([...log, label]);
  };

  const pos = POS[mode];
  const names = Object.keys(pos);
  const { seen, cycle } = reachable('A', next);
  const chain = seen.join(' → ') + (cycle ? ' → … (цикъл)' : '');

  const ops: { label: string; run: (n: Next) => Next }[] =
    mode === 'insert'
      ? [
          { label: 'C.следващ = B.следващ', run: n => ({ ...n, C: n.B }) },
          { label: 'B.следващ = C', run: n => ({ ...n, B: 'C' }) },
        ]
      : [{ label: 'A.следващ = B.следващ', run: n => ({ ...n, A: n.B }) }];

  const good = mode === 'insert' ? chain === 'A → B → C → D' : chain === 'A → C → D';
  const lostD = !seen.includes('D');

  let note: string;
  let tone: 'emerald' | 'rose' | 'amber' = 'amber';
  if (good) {
    tone = 'emerald';
    note =
      mode === 'insert'
        ? 'Готово: A → B → C → D. Сменени са два указателя и нито един елемент не е преместен.'
        : 'Готово: A → C → D. Сменен е един указател. До B вече не води нищо – паметта му може да се освободи.';
  } else if (cycle) {
    tone = 'rose';
    note = 'C сочи сам себе си: обхождането никога няма да свърши, а D е изгубен завинаги. Първо трябваше да се запази пътят към D.';
  } else if (lostD) {
    tone = 'rose';
    note = 'B вече сочи C, но никой не помни къде е D – единственият указател към него беше презаписан. Натисни „отначало“ и опитай в друг ред.';
  } else if (log.length === 0) {
    note = mode === 'insert' ? 'Трябва да вмъкнем C между B и D. Избери с кое присвояване да започнеш.' : 'Трябва да махнем B от списъка. Достатъчно е едно присвояване.';
  } else {
    note = 'C вече знае пътя към D. Остава B да посочи към C.';
  }

  const arrow = (from: string, to: string) => {
    const [x1, y1] = pos[from];
    const [x2, y2] = pos[to];
    if (from === to) {
      // указател към себе си – примка под възела
      return <path key={from} d={`M${x1 + 10} ${y1 + BH / 2} C ${x1 + 34} ${y1 + 52}, ${x1 - 34} ${y1 + 52}, ${x1 - 10} ${y1 + BH / 2 + 3}`} fill="none" className="stroke-rose-500" strokeWidth="2" markerEnd="url(#lists-arrow)" />;
    }
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy);
    // тръгва от ръба на едната кутийка и спира пред ръба на другата
    const t1 = Math.min(Math.abs(dx) > 1 ? BW / 2 / Math.abs(dx) : 1, Math.abs(dy) > 1 ? BH / 2 / Math.abs(dy) : 1);
    const cut = (d * t1 + 5) / d;
    return (
      <line
        key={from}
        x1={x1 + dx * t1}
        y1={y1 + dy * t1}
        x2={x2 - dx * cut}
        y2={y2 - dy * cut}
        className="stroke-gray-600 dark:stroke-gray-300"
        strokeWidth="2"
        markerEnd="url(#lists-arrow)"
      />
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        <DiagramButton active={mode === 'insert'} onClick={() => reset('insert')}>
          вмъкни C след B
        </DiagramButton>
        <DiagramButton active={mode === 'delete'} onClick={() => reset('delete')}>
          изтрий B
        </DiagramButton>
      </Buttons>

      <svg viewBox="0 0 340 185" className="mx-auto mt-2 block w-full max-w-lg" role="img" aria-label={`Свързан списък: ${chain}`}>
        <defs>
          <marker id="lists-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-gray-600 dark:fill-gray-300" />
          </marker>
        </defs>
        <text x={pos.A[0]} y={16} fontSize="11" textAnchor="middle" className="fill-lime-700 dark:fill-lime-300 font-bold">
          начало
        </text>
        <line x1={pos.A[0]} y1={20} x2={pos.A[0]} y2={pos.A[1] - BH / 2 - 5} className="stroke-lime-600" strokeWidth="2" markerEnd="url(#lists-arrow)" />
        {names.map(v => (next[v] ? arrow(v, next[v]!) : null))}
        {names.map(v => {
          const [x, y] = pos[v];
          const on = seen.includes(v);
          return (
            <g key={v}>
              <rect
                x={x - BW / 2}
                y={y - BH / 2}
                width={BW}
                height={BH}
                rx={6}
                className={on ? 'fill-lime-100 stroke-lime-600 dark:fill-lime-500/20 dark:stroke-lime-400' : 'fill-gray-100 stroke-gray-400 dark:fill-gray-700 dark:stroke-gray-500'}
                strokeWidth="1.8"
                strokeDasharray={on ? undefined : '4 3'}
              />
              <text x={x} y={y + 5} fontSize="14" textAnchor="middle" className={`font-bold ${on ? 'fill-gray-900 dark:fill-gray-100' : 'fill-gray-500 dark:fill-gray-400'}`}>
                {v}
              </text>
              {next[v] === null && on && (
                <text x={x + BW / 2 + 4} y={y + 4} fontSize="10" className="fill-gray-500 dark:fill-gray-400">
                  край
                </text>
              )}
              {!on && (
                <text x={x} y={y + BH / 2 + 13} fontSize="10" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400">
                  недостижим
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="text-center font-mono text-sm text-gray-800 dark:text-gray-100">от началото се стига до: {chain}</p>

      <Buttons>
        {ops.map(o => (
          <DiagramButton key={o.label} onClick={() => apply(o.label, o.run)}>
            <span className="font-mono">{o.label}</span>
          </DiagramButton>
        ))}
        <DiagramButton onClick={() => reset(mode)}>отначало</DiagramButton>
      </Buttons>
      {log.length > 0 && <p className="mt-2 text-center font-mono text-xs text-gray-600 dark:text-gray-400">изпълнено: {log.join('; ')}</p>}
      <Note tone={tone}>{note}</Note>
    </div>
  );
}

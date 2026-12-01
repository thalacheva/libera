import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import DpClassicsGrid, { type GridMark } from './DpClassicsGrid';
import { editTable, editTrace, letters, type EditOp } from './dpClassicsTables';

const MAX = 8;
const PRESETS: [string, string][] = [
  ['КОТКА', 'КОФА'],
  ['ПЕТЪК', 'ПЕТЕЛ'],
  ['ЛОДКА', 'ЛОПАТА'],
  ['МАСА', 'КАСА'],
];

const OP: Record<EditOp['kind'], { cls: string; text: (o: EditOp) => string }> = {
  keep: { cls: 'text-gray-400 dark:text-gray-500', text: o => `${o.from} остава` },
  replace: { cls: 'text-amber-700 dark:text-amber-300', text: o => `${o.from} → ${o.to} (замяна)` },
  delete: { cls: 'text-rose-700 dark:text-rose-300', text: o => `${o.from} се трие` },
  insert: { cls: 'text-sky-700 dark:text-sky-300', text: o => `${o.to} се вмъква` },
};
const BOX: Record<EditOp['kind'], string> = {
  keep: 'bg-gray-100 text-gray-700 dark:bg-gray-700/60 dark:text-gray-200',
  replace: 'bg-amber-200 text-amber-950 dark:bg-amber-500/30 dark:text-amber-100',
  delete: 'bg-rose-200 text-rose-950 dark:bg-rose-500/30 dark:text-rose-100',
  insert: 'bg-sky-200 text-sky-950 dark:bg-sky-500/30 dark:text-sky-100',
};

/** Разстояние на Левенщайн между две думи: таблицата, пътят назад, двете думи една под друга и списъкът с операциите. */
export default function DpClassicsEditLab() {
  const [wa, setWa] = useState(PRESETS[0][0]);
  const [wb, setWb] = useState(PRESETS[0][1]);

  const a = letters(wa, MAX);
  const b = letters(wb, MAX);
  const D = editTable(a, b);
  const { path, ops } = editTrace(a, b, D);
  const dist = D[a.length][b.length];
  const count = (k: EditOp['kind']) => ops.filter(o => o.kind === k).length;

  const mark = (i: number, j: number): GridMark | undefined => {
    if (path.some(p => p[0] === i && p[1] === j)) return 'path';
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) return 'match';
    return undefined;
  };
  const field = 'w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-center font-mono text-base text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100';
  const cell = 'inline-block w-6 rounded text-center';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="mx-auto grid max-w-sm grid-cols-2 gap-2">
        <input aria-label="от коя дума" className={field} value={wa} maxLength={MAX} onChange={e => setWa(e.target.value.toUpperCase())} />
        <input aria-label="към коя дума" className={field} value={wb} maxLength={MAX} onChange={e => setWb(e.target.value.toUpperCase())} />
      </div>
      <Buttons>
        {PRESETS.map(([x, y]) => (
          <DiagramButton
            key={x}
            active={x === wa && y === wb}
            onClick={() => {
              setWa(x);
              setWb(y);
            }}
          >
            {x} → {y}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3">
        <DpClassicsGrid rows={['', ...a]} cols={['', ...b]} cells={D} mark={mark} />
      </div>

      {ops.length > 0 && (
        <div className="mt-3 flex flex-col items-center gap-0.5 font-mono text-base sm:text-lg">
          <span className="inline-flex gap-0.5">
            {ops.map((o, k) => (
              <span key={k} className={`${cell} ${BOX[o.kind]}`}>
                {o.from || '–'}
              </span>
            ))}
          </span>
          <span className="inline-flex gap-0.5">
            {ops.map((o, k) => (
              <span key={k} className={`${cell} ${BOX[o.kind]}`}>
                {o.to || '–'}
              </span>
            ))}
          </span>
        </div>
      )}
      <ul className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-xs sm:text-sm">
        {ops
          .filter(o => o.kind !== 'keep')
          .map((o, k) => (
            <li key={k} className={`font-medium ${OP[o.kind].cls}`}>
              {OP[o.kind].text(o)}
            </li>
          ))}
      </ul>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'замени', value: count('replace'), tone: 'amber' },
            { label: 'триене', value: count('delete'), tone: 'rose' },
            { label: 'вмъкване', value: count('insert'), tone: 'blue' },
            { label: 'разстояние', value: dist, tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone="emerald">
        {!a.length && !b.length
          ? 'Напиши по една дума във всяко поле.'
          : dist === 0
            ? 'Думите са еднакви – разстоянието е 0.'
            : `От „${a.join('')}“ до „${b.join('')}“ се стига с ${dist} ${dist === 1 ? 'операция' : 'операции'} и с по-малко не може. Стъпка надолу по зеления път е триене, надясно – вмъкване, по диагонал – замяна или съвпадение.`}
      </Note>
    </div>
  );
}

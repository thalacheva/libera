import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { kadane } from './dpTables';

const PRESETS: { label: string; a: number[] }[] = [
  { label: 'смесени', a: [2, -5, 4, -1, 3, -6, 2, 3, -1, 1] },
  { label: 'само положителни', a: [3, 1, 4, 1, 5, 9, 2, 6, 5, 3] },
  { label: 'само отрицателни', a: [-4, -2, -7, -1, -8, -3, -5, -6, -2, -9] },
  { label: 'голяма яма', a: [5, 4, -20, 3, 3, -1, 2, -9, 6, 1] },
];

const show = (v: number) => (v < 0 ? `−${-v}` : String(v));

/** Най-голям сбор на участък: за всяка позиция – най-добрият участък, който свършва точно там, и най-добрият досега. */
export default function DpKadaneLab() {
  const [a, setA] = useState(PRESETS[0].a);
  const [upto, setUpto] = useState(a.length);

  const { cur, start, best } = kadane(a);
  const i = Math.min(upto, a.length) - 1;
  const b = best[i];

  const top: Record<number, CellMark | undefined> = {};
  const bottom: Record<number, CellMark | undefined> = {};
  a.forEach((_, k) => {
    if (k > i) top[k] = bottom[k] = 'dim';
    else if (k >= b.from && k <= b.to) top[k] = 'done';
  });
  bottom[i] = 'active';
  if (!(i >= b.from && i <= b.to)) top[i] = 'active';

  const extended = i > 0 && start[i] !== i;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">числата</p>
      <ArrayView values={a.map(show)} marks={top} pointers={[{ index: i, label: 'i' }]} />
      <p className="mt-2 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">най-голям сбор на участък, който свършва точно тук</p>
      <ArrayView values={cur.map((v, k) => (k <= i ? show(v) : ''))} marks={bottom} indices={false} />

      <Sliders>
        <Slider label="до i" value={i} onChange={v => setUpto(v + 1)} min={0} max={a.length - 1} step={1} tone="emerald" />
      </Sliders>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton
            key={p.label}
            active={p.a === a}
            onClick={() => {
              setA(p.a);
              setUpto(p.a.length);
            }}
          >
            {p.label}
          </DiagramButton>
        ))}
        <DiagramButton
          onClick={() => {
            setA(Array.from({ length: 10 }, () => Math.floor(Math.random() * 17) - 8));
            setUpto(10);
          }}
        >
          нови числа
        </DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'свършва в i', value: show(cur[i]) },
            { label: 'най-добър досега', value: show(b.sum), tone: 'emerald' },
            { label: 'участък', value: `${b.from}…${b.to}` },
          ]}
        />
      </div>
      <Note tone="emerald">
        {i === 0
          ? `Първото число само̀ е участък със сбор ${show(a[0])}.`
          : extended
            ? `Позиция ${i}: предишният сбор ${show(cur[i - 1])} е полезен багаж – продължаваме участъка: ${show(cur[i - 1])} + ${a[i] < 0 ? `(${show(a[i])})` : show(a[i])} = ${show(cur[i])}.`
            : `Позиция ${i}: предишният сбор ${show(cur[i - 1])} само би ни дърпал надолу – започваме нов участък от ${show(a[i])}.`}
      </Note>
    </div>
  );
}

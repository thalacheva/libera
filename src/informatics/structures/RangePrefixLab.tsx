import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { prefix } from './rangeMath';

const PRESETS = [
  [3, 1, 4, 1, 5, 9, 2, 6, 5, 3],
  [7, 2, 0, 8, 1, 6, 4, 4, 9, 2],
  [5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
  [4, -2, 6, -5, 3, 8, -1, 2, -4, 7],
];
const N = 10;
const show = (v: number) => (v < 0 ? `−${-v}` : String(v));

/** Префиксни суми и разликов масив върху десет числа: заявка за сбор с едно изваждане и добавяне към цял интервал с две промени. */
export default function RangePrefixLab() {
  const [mode, setMode] = useState<'sum' | 'diff'>('sum');
  const [preset, setPreset] = useState(0);
  const [l, setL] = useState(2);
  const [r, setR] = useState(6);
  const [x, setX] = useState(3);
  const [d, setD] = useState<number[]>(() => new Array(N + 1).fill(0));
  const [updates, setUpdates] = useState(0);
  const [touched, setTouched] = useState(0);

  const lo = Math.min(l, r);
  const hi = Math.max(l, r);
  const range: Record<number, CellMark> = {};
  for (let i = lo; i <= hi; i++) range[i] = 'active';

  const controls = (
    <Sliders>
      <Slider label="от l" value={l} onChange={setL} min={0} max={N - 1} step={1} tone="emerald" />
      <Slider label="до r" value={r} onChange={setR} min={0} max={N - 1} step={1} tone="emerald" />
      {mode === 'diff' && <Slider label="x" value={x} onChange={setX} min={-5} max={5} step={1} tone="amber" />}
    </Sliders>
  );
  const tabs = (
    <Buttons>
      <DiagramButton active={mode === 'sum'} onClick={() => setMode('sum')}>
        сбор в интервал
      </DiagramButton>
      <DiagramButton active={mode === 'diff'} onClick={() => setMode('diff')}>
        добавяне към интервал
      </DiagramButton>
    </Buttons>
  );
  const caption = 'mb-1 mt-3 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400';

  if (mode === 'sum') {
    const a = PRESETS[preset];
    const p = prefix(a);
    return (
      <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
        {tabs}
        <p className={caption}>масивът a</p>
        <ArrayView values={a.map(show)} marks={range} />
        <p className={caption}>префиксните суми p (с една клетка повече)</p>
        <ArrayView values={p.map(show)} marks={{ [lo]: 'pivot', [hi + 1]: 'found' }} pointers={[{ index: lo, label: 'p[l]' }, { index: hi + 1, label: 'p[r+1]' }]} />
        {controls}
        <p className="mt-3 mb-2 text-center font-mono text-sm sm:text-base text-gray-800 dark:text-gray-100">
          p[{hi + 1}] − p[{lo}] = {show(p[hi + 1])} − {p[lo] < 0 ? `(${show(p[lo])})` : p[lo]} = {show(p[hi + 1] - p[lo])}
        </p>
        <Readout
          items={[
            { label: 'пеша', value: `${hi - lo + 1} числа за събиране`, tone: 'rose' },
            { label: 'с p', value: '1 изваждане', tone: 'emerald' },
          ]}
        />
        <Buttons>
          <DiagramButton onClick={() => setPreset((preset + 1) % PRESETS.length)}>други числа</DiagramButton>
        </Buttons>
        <Note tone="emerald">
          Сборът от позиция {lo} до {hi} е „всичко до {hi} включително“ без „всичко преди {lo}“. Колкото и дълъг да е интервалът, сметката е една.
        </Note>
      </div>
    );
  }

  const a = prefix(d).slice(1, N + 1);
  const add = () => {
    const next = d.slice();
    next[lo] += x;
    next[hi + 1] -= x;
    setD(next);
    setUpdates(updates + 1);
    setTouched(touched + (hi - lo + 1));
  };
  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      {tabs}
      <p className={caption}>разликовият масив d (с една клетка повече)</p>
      <ArrayView values={d.map(show)} marks={{ [lo]: 'pivot', [hi + 1]: 'found' }} pointers={[{ index: lo, label: '+x' }, { index: hi + 1, label: '−x' }]} />
      <p className={caption}>масивът a – префиксните суми на d</p>
      <ArrayView values={a.map(show)} marks={range} />
      {controls}
      <Buttons>
        <DiagramButton onClick={add}>
          добави {show(x)} на [{lo}, {hi}]
        </DiagramButton>
        <DiagramButton
          onClick={() => {
            setD(new Array(N + 1).fill(0));
            setUpdates(0);
            setTouched(0);
          }}
        >
          нулирай
        </DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'добавяния', value: updates },
            { label: 'пеша', value: `${touched} променени клетки`, tone: 'rose' },
            { label: 'с d', value: `${2 * updates} променени клетки`, tone: 'emerald' },
          ]}
        />
      </div>
      <Note tone="emerald">
        {updates === 0
          ? 'Избери интервал и число и натисни бутона. В d се променят само две клетки: началото получава +x, а клетката след края – −x.'
          : 'Всяко добавяне пипа две клетки от d, колкото и дълъг да е интервалът. Самият масив a се получава накрая с едно минаване – префиксните суми на d.'}
      </Note>
    </div>
  );
}

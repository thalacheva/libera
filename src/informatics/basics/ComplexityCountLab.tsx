import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';

type Pattern = {
  id: string;
  label: string;
  code: string[];
  /** Клетките (ред, колона), в които тялото на цикъла се изпълнява. */
  cells: (n: number) => [number, number][];
  formula: (n: number) => string;
  note: string;
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const halvings = (n: number) => {
  const out: number[] = [];
  for (let v = n; v >= 1; v = Math.floor(v / 2)) out.push(v);
  return out;
};

const PATTERNS: Pattern[] = [
  {
    id: 'single',
    label: 'един цикъл',
    code: ['for i in range(n):', '    стъпка()'],
    cells: n => range(n).map(i => [0, i]),
    formula: n => `n = ${n}`,
    note: 'Един цикъл до n: стъпките са точно n. Двойно по-голямо n – двойно повече работа.',
  },
  {
    id: 'nested',
    label: 'цикъл в цикъл',
    code: ['for i in range(n):', '    for j in range(n):', '        стъпка()'],
    cells: n => range(n).flatMap(i => range(n).map(j => [i, j] as [number, number])),
    formula: n => `n · n = ${n} · ${n} = ${n * n}`,
    note: 'За всяко i вътрешният цикъл се завърта n пъти – квадрат със страна n. Двойно по-голямо n – четири пъти повече работа.',
  },
  {
    id: 'triangle',
    label: 'всички двойки',
    code: ['for i in range(n):', '    for j in range(i + 1, n):', '        стъпка()'],
    cells: n => range(n).flatMap(i => range(n).filter(j => j > i).map(j => [i, j] as [number, number])),
    formula: n => `n(n − 1) : 2 = ${n} · ${n - 1} : 2 = ${(n * (n - 1)) / 2}`,
    note: 'Вътрешният цикъл започва след i – остава половин квадрат. Това е около n² : 2 и расте също като n².',
  },
  {
    id: 'halving',
    label: 'преполовяване',
    code: ['while n >= 1:', '    стъпка()', '    n = n // 2'],
    cells: n => halvings(n).map((_, k) => [0, k]),
    formula: n => `⌊log₂ ${n}⌋ + 1 = ${halvings(n).length}`,
    note: 'Всяка стъпка намалява n наполовина. Дори за n = 1 000 000 стъпките са само 20.',
  },
];

const SIZE = 300;

/** Четири вида цикли: избираш n и виждаш всяко изпълнение на тялото като квадратче, с брояч и формула. */
export default function ComplexityCountLab() {
  const [pid, setPid] = useState('nested');
  const [n, setN] = useState(8);
  const p = PATTERNS.find(x => x.id === pid)!;
  const cells = p.cells(n);
  const flat = p.id === 'single' || p.id === 'halving';
  const cols = flat ? Math.max(cells.length, 1) : n;
  const cell = flat ? Math.min(28, SIZE / cols) : SIZE / n;
  const h = flat ? cell + (p.id === 'halving' ? 16 : 0) : SIZE;
  const hv = halvings(n);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {PATTERNS.map(x => (
          <DiagramButton key={x.id} active={x.id === pid} onClick={() => setPid(x.id)}>
            {x.label}
          </DiagramButton>
        ))}
      </Buttons>

      <pre className="mx-auto mt-3 w-fit max-w-full overflow-x-auto rounded-lg bg-slate-900 px-4 py-2 font-mono text-[13px] leading-6 text-slate-100 sm:text-sm">{p.code.join('\n')}</pre>

      <svg viewBox={`0 0 ${SIZE} ${Math.max(h, 20)}`} className="mx-auto mt-3 block w-full max-w-[20rem]" role="img" aria-label={`${cells.length} изпълнения на тялото на цикъла`}>
        {!flat && <rect x={0} y={0} width={SIZE} height={SIZE} className="fill-gray-50 stroke-gray-200 dark:fill-gray-900/50 dark:stroke-gray-700" />}
        {cells.map(([r, c], k) => (
          <rect key={k} x={c * cell + cell * 0.08} y={r * cell + cell * 0.08} width={cell * 0.84} height={cell * 0.84} rx={cell * 0.12} className="fill-lime-500" />
        ))}
        {p.id === 'halving' &&
          hv.map((v, k) => (
            <text key={k} x={k * cell + cell / 2} y={cell + 12} fontSize={Math.min(11, cell * 0.5)} textAnchor="middle" className="fill-gray-600 dark:fill-gray-300 font-mono">
              {v}
            </text>
          ))}
      </svg>
      {p.id === 'halving' && <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">под всяко квадратче – стойността на n при тази стъпка</p>}

      <Sliders>
        <Slider label="n" value={n} onChange={setN} min={1} max={p.id === 'halving' || p.id === 'single' ? 1000 : 30} step={1} tone="emerald" />
      </Sliders>
      <p className="mt-3 mb-2 text-center font-mono text-sm sm:text-base text-gray-800 dark:text-gray-100">{p.formula(n)}</p>
      <Readout items={[{ label: 'стъпки', value: cells.length, tone: 'emerald' }, { label: 'при двойно n', value: p.cells(Math.min(2 * n, 2000)).length }]} />
      <Note tone="emerald">{p.note}</Note>
    </div>
  );
}

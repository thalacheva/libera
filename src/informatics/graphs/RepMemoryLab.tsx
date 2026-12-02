import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { memoryCells, spaced } from './repGraph';

const SIZES: [number, string][] = [
  [10, '10'],
  [100, '100'],
  [1000, '1000'],
  [10_000, '10 хил.'],
  [100_000, '100 хил.'],
  [1_000_000, '1 млн.'],
];
const TOP = 12; // 10¹² клетки – матрицата за един милион върха

/** Памет на трите представяния според броя върхове и средния брой съседи; стълбчетата са в логаритмичен мащаб. */
export default function RepMemoryLab() {
  const [n, setN] = useState(1000);
  const [k, setK] = useState(4);

  const kk = Math.min(k, n - 1);
  const m = Math.round((n * kk) / 2);
  const mem = memoryCells(n, m);
  const full = (n * (n - 1)) / 2;
  const density = (m / full) * 100;
  const ratio = mem.matrix / mem.lists;
  const rows: [string, number, string][] = [
    ['матрица на съседство', mem.matrix, 'bg-rose-500'],
    ['списък на съседите', mem.lists, 'bg-lime-500'],
    ['списък на ребрата', mem.edges, 'bg-sky-500'],
  ];

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs font-semibold text-gray-500 dark:text-gray-400">брой върхове n</p>
      <Buttons>
        {SIZES.map(([v, name]) => (
          <DiagramButton key={v} active={n === v} onClick={() => setN(v)}>
            {name}
          </DiagramButton>
        ))}
      </Buttons>
      <Sliders>
        <Slider label="съседи" value={kk} onChange={setK} min={1} max={Math.min(n - 1, 100)} step={1} tone="emerald" />
      </Sliders>

      <div className="mx-auto mt-4 max-w-md space-y-2">
        {rows.map(([name, cells, color]) => (
          <div key={name}>
            <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
              <span className="text-gray-600 dark:text-gray-300">{name}</span>
              <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{spaced(cells)}</span>
            </div>
            <div className="h-3 rounded bg-gray-100 dark:bg-gray-700">
              <div className={`h-3 rounded ${color}`} style={{ width: `${Math.max(2, (Math.log10(cells) / TOP) * 100)}%` }} />
            </div>
          </div>
        ))}
        <p className="text-center text-[11px] text-gray-400 dark:text-gray-500">клетки памет; мащабът е логаритмичен – една дванайсета от лентата значи 10 пъти повече</p>
      </div>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'ребра m', value: spaced(m) },
            { label: 'от всички възможни', value: `${density >= 10 ? Math.round(density) : density.toPrecision(2).replace('.', ',').replace(/e-(\d+)/, ' · 10⁻$1')} %` },
            { label: 'матрица : списък', value: ratio >= 10 ? `${spaced(ratio)} : 1` : `${ratio.toFixed(1).replace('.', ',')} : 1` },
          ]}
        />
      </div>
      <Note tone={ratio >= 100 ? 'rose' : ratio >= 3 ? 'amber' : 'emerald'}>
        {ratio >= 100
          ? `Рядък граф: матрицата пази ${spaced(mem.matrix)} клетки, а почти всички са нули.${n === 1_000_000 ? ' Един трилион клетки са около 125 GB дори с по един бит на клетка.' : ''}`
          : ratio >= 3
            ? 'Матрицата вече е видимо по-скъпа, но още се побира. Изборът зависи от това какво питаме по-често.'
            : 'Плътен граф: списъците заемат почти колкото матрицата, а тя отговаря по-бързо на „има ли ребро“.'}
      </Note>
    </div>
  );
}

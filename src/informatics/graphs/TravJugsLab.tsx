import { useMemo, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { jugSearch } from './travSteps';

const PRESETS: [number, number][] = [
  [3, 5],
  [4, 7],
  [2, 6],
  [4, 9],
];

/** Двете кани като граф на състоянията: таблица с най-малкия брой действия до всяко състояние и най-късото решение до избраното. */
export default function TravJugsLab() {
  const [caps, setCaps] = useState<[number, number]>(PRESETS[0]);
  const [target, setTarget] = useState<[number, number]>([3, 4]);
  const [A, B] = caps;

  const search = useMemo(() => jugSearch(A, B), [A, B]);
  const [ta, tb] = target;
  const d = search.dist[ta][tb];
  const path = search.pathTo(ta, tb);
  const onPath = new Set(['0,0', ...path.map(p => `${p.state.a},${p.state.b}`)]);

  const load = (p: [number, number]) => {
    setCaps(p);
    setTarget([0, 0]);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p.join()} active={p[0] === A && p[1] === B} onClick={() => load(p)}>
            кани {p[0]} и {p[1]} л
          </DiagramButton>
        ))}
      </Buttons>

      <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">ред – литри в малката кана; колона – литри в голямата; в клетката – най-малкият брой действия</p>
      <div className="mx-auto mt-1 grid w-full max-w-sm select-none gap-0.5" style={{ gridTemplateColumns: `repeat(${B + 2}, minmax(0, 1fr))` }}>
        <span />
        {Array.from({ length: B + 1 }, (_, b) => (
          <span key={`h${b}`} className="text-center font-mono text-[11px] text-gray-500 dark:text-gray-400">
            {b}
          </span>
        ))}
        {Array.from({ length: A + 1 }, (_, a) => [
          <span key={`r${a}`} className="flex items-center justify-center font-mono text-[11px] text-gray-500 dark:text-gray-400">
            {a}
          </span>,
          ...Array.from({ length: B + 1 }, (_, b) => {
            const v = search.dist[a][b];
            const sel = a === ta && b === tb;
            const cls =
              v < 0
                ? 'border-gray-200 bg-gray-50 text-gray-300 dark:border-gray-700 dark:bg-gray-900/40 dark:text-gray-600'
                : onPath.has(`${a},${b}`)
                  ? 'border-sky-500 bg-sky-200 text-sky-950 dark:bg-sky-500/40 dark:text-sky-50'
                  : 'border-lime-300 bg-lime-100 text-lime-950 dark:border-lime-700 dark:bg-lime-500/20 dark:text-lime-100';
            return (
              <button
                key={`${a},${b}`}
                onClick={() => setTarget([a, b])}
                aria-label={`малка ${a} л, голяма ${b} л: ${v < 0 ? 'недостижимо' : `${v} действия`}`}
                className={`flex aspect-square items-center justify-center rounded border font-mono text-[11px] font-bold sm:text-sm ${cls} ${sel ? 'ring-2 ring-rose-500' : ''}`}
              >
                {v < 0 ? '×' : v}
              </button>
            );
          }),
        ])}
      </div>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'състояния', value: (A + 1) * (B + 1) },
            { label: 'достижими', value: search.reachable },
            { label: 'най-далечното', value: `${search.far} действия` },
            { label: `до (${ta}, ${tb})`, value: d < 0 ? 'няма път' : `${d} действия` },
          ]}
        />
      </div>

      {path.length > 0 && (
        <ol className="mx-auto mt-3 max-w-sm list-decimal space-y-0.5 pl-8 text-sm text-gray-700 dark:text-gray-300">
          {path.map((p, i) => (
            <li key={i}>
              {p.move} → <span className="font-mono font-semibold">({p.state.a}, {p.state.b})</span>
            </li>
          ))}
        </ol>
      )}
      <Note tone={d < 0 ? 'rose' : 'emerald'}>
        {d < 0
          ? `Състоянието (${ta}, ${tb}) е недостижимо: обхождането в ширина изчерпа всички ${search.reachable} достижими състояния и не го срещна.`
          : d === 0
            ? 'Тръгваме от две празни кани – състоянието (0, 0). Докосни клетка, за да видиш най-късата поредица от действия до нея.'
            : `Синият път е най-къс: обхождането в ширина открива (${ta}, ${tb}) чак на ниво ${d}, значи с по-малко от ${d} действия не става.`}
      </Note>
    </div>
  );
}

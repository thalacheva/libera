import { useEffect, useMemo, useState } from 'react';
import ArrayView from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { sortSteps, type SortAlgo } from './simpleSortSteps';

const ALGOS: { id: SortAlgo; label: string }[] = [
  { id: 'bubble', label: 'мехурче' },
  { id: 'selection', label: 'пряка селекция' },
  { id: 'insertion', label: 'вмъкване' },
];

const PRESETS: { label: string; arr: number[] }[] = [
  { label: 'разбъркан', arr: [5, 2, 8, 1, 9, 3, 7, 4] },
  { label: 'нареден', arr: [1, 2, 3, 4, 5, 6, 7, 8] },
  { label: 'обърнат', arr: [8, 7, 6, 5, 4, 3, 2, 1] },
  { label: 'почти нареден', arr: [1, 2, 4, 3, 5, 6, 8, 7] },
];

/** Трите прости сортировки стъпка по стъпка върху един и същ масив, с броячи на сравненията и размените. */
export default function SimpleSortStepLab() {
  const [algo, setAlgo] = useState<SortAlgo>('bubble');
  const [preset, setPreset] = useState(0);
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = useMemo(() => sortSteps(algo, PRESETS[preset].arr), [algo, preset]);
  const step = steps[Math.min(k, steps.length - 1)];
  const last = k >= steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setK(v => v + 1), 450);
    return () => clearTimeout(t);
  }, [playing, k, last]);

  const restart = () => {
    setK(0);
    setPlaying(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {ALGOS.map(a => (
          <DiagramButton
            key={a.id}
            active={a.id === algo}
            onClick={() => {
              setAlgo(a.id);
              restart();
            }}
          >
            {a.label}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {PRESETS.map((p, i) => (
          <DiagramButton
            key={p.label}
            active={i === preset}
            onClick={() => {
              setPreset(i);
              restart();
            }}
          >
            {p.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-4">
        <ArrayView values={step.arr} marks={step.marks} pointers={step.pointers} />
      </div>
      <p className="mt-2 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        <span className="text-amber-600 dark:text-amber-400">жълто</span> – сравняват се · <span className="text-rose-600 dark:text-rose-400">червено</span> – разменени ·{' '}
        <span className="text-emerald-600 dark:text-emerald-400">зелено</span> – наредена част
      </p>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'сравнения', value: step.comparisons, tone: 'amber' },
            { label: 'размени', value: step.swaps, tone: 'rose' },
            { label: 'стъпка', value: `${Math.min(k, steps.length - 1)} от ${steps.length - 1}` },
          ]}
        />
      </div>

      <Buttons>
        <DiagramButton onClick={restart}>отначало</DiagramButton>
        <DiagramButton
          onClick={() => {
            setPlaying(false);
            setK(v => Math.min(steps.length - 1, v + 1));
          }}
        >
          следваща стъпка
        </DiagramButton>
        <DiagramButton active={playing} onClick={() => setPlaying(p => !p && !last)}>
          {playing ? 'спри' : 'пусни'}
        </DiagramButton>
        <DiagramButton
          onClick={() => {
            setPlaying(false);
            setK(steps.length - 1);
          }}
        >
          до края
        </DiagramButton>
      </Buttons>
      <Note tone={step.done ? 'emerald' : 'gray'}>{step.done ? `${step.text} Общо: ${step.comparisons} сравнения и ${step.swaps} размени.` : step.text}</Note>
    </div>
  );
}

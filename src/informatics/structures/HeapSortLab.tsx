import { useEffect, useMemo, useState } from 'react';
import ArrayView from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import HeapTreeView from './HeapTreeView';
import { heapSortFrames } from './heapSteps';

const PRESETS: { label: string; a: number[] }[] = [
  { label: 'разбъркани', a: [6, 2, 9, 4, 10, 1, 7, 3, 8, 5] },
  { label: 'подредени', a: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { label: 'обърнати', a: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1] },
];

/** Пирамидално сортиране на 10 числа: max-пирамидата се свива отляво, подредената част расте отдясно. */
export default function HeapSortLab() {
  const [preset, setPreset] = useState(0);
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);

  const frames = useMemo(() => heapSortFrames(PRESETS[preset].a), [preset]);
  const last = frames.length - 1;
  const frame = frames[Math.min(k, last)];
  const done = k >= last;

  useEffect(() => {
    if (!playing) return;
    if (k >= last) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setK(v => Math.min(last, v + 1)), 650);
    return () => clearTimeout(id);
  }, [playing, k, last]);

  const go = (p: number) => {
    setPreset(p);
    setK(0);
    setPlaying(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <ArrayView values={frame.a} marks={frame.marks} bars max={10} />
      <div className="mt-2">
        <HeapTreeView values={frame.a} size={frame.size} marks={frame.marks} levels={4} />
      </div>
      <p className="text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        дървото показва само частта от масива, която още е пирамида – първите {frame.size} {frame.size === 1 ? 'клетка' : 'клетки'}
      </p>

      <Buttons>
        <DiagramButton
          onClick={() => {
            setPlaying(false);
            setK(Math.min(last, k + 1));
          }}
        >
          стъпка
        </DiagramButton>
        <DiagramButton active={playing} onClick={() => setPlaying(!playing && !done)}>
          {playing ? 'пауза' : 'пусни'}
        </DiagramButton>
        <DiagramButton
          onClick={() => {
            setPlaying(false);
            setK(last);
          }}
        >
          до края
        </DiagramButton>
        <DiagramButton
          onClick={() => {
            setPlaying(false);
            setK(0);
          }}
        >
          отначало
        </DiagramButton>
      </Buttons>
      <Buttons>
        {PRESETS.map((p, i) => (
          <DiagramButton key={p.label} active={i === preset} onClick={() => go(i)}>
            {p.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'сравнения', value: frame.comparisons },
            { label: 'размени', value: frame.swaps },
            { label: 'подредени', value: `${frame.a.length - frame.size} от ${frame.a.length}` },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : 'amber'}>{frame.note}</Note>
    </div>
  );
}

import { useMemo, useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import HeapTreeView from './HeapTreeView';
import { mulberry32, topKFrames } from './heapSteps';

const N = 16;

function makeStream(seed: number) {
  const rnd = mulberry32(seed);
  const used = new Set<number>();
  while (used.size < N) used.add(10 + Math.floor(rnd() * 90));
  return [...used];
}

/** Поток от 16 резултата, от който пазим k-те най-големи в min-пирамида с k елемента. */
export default function HeapTopKLab() {
  const [seed, setSeed] = useState(7);
  const [size, setSize] = useState(3);
  const [k, setK] = useState(0);

  const stream = useMemo(() => makeStream(seed), [seed]);
  const frames = useMemo(() => topKFrames(stream, size), [stream, size]);
  const last = frames.length - 1;
  const frame = frames[Math.min(k, last)];
  const done = k >= last;

  const marks: Record<number, CellMark> = {};
  stream.forEach((v, i) => {
    if (i < frame.seen - 1) marks[i] = frame.heap.includes(v) ? 'done' : 'dim';
    else if (i === frame.seen - 1) marks[i] = frame.kept ? 'active' : 'swap';
  });
  if (done) stream.forEach((v, i) => (marks[i] = frame.heap.includes(v) ? 'done' : 'dim'));

  // за сравнение: сортиране на всичко струва около n·log₂ n сравнения
  const sortCost = Math.round(N * Math.log2(N));

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">резултатите, които пристигат един по един</p>
      <ArrayView values={stream} marks={marks} indices={false} />
      <p className="mt-3 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        пирамидата с {size}-те най-големи досега – най-малкото от тях е в корена
      </p>
      {frame.heap.length > 0 ? <HeapTreeView values={frame.heap} levels={3} marks={{ 0: 'found' }} /> : <p className="py-6 text-center font-mono text-sm text-gray-500 dark:text-gray-400">празна</p>}

      <Sliders>
        <Slider
          label="k"
          value={size}
          onChange={v => {
            setSize(v);
            setK(0);
          }}
          min={1}
          max={6}
          step={1}
          tone="emerald"
        />
      </Sliders>
      <Buttons>
        <DiagramButton onClick={() => setK(Math.min(last, k + 1))}>следващо число</DiagramButton>
        <DiagramButton onClick={() => setK(last)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
        <DiagramButton
          onClick={() => {
            setSeed(1 + Math.floor(Math.random() * 100000));
            setK(0);
          }}
        >
          нови числа
        </DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'видени', value: `${frame.seen} от ${N}` },
            { label: 'сравнения', value: frame.comparisons },
            { label: 'сортиране на всичко', value: `около ${sortCost}` },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : frame.kept === false ? 'gray' : 'amber'}>
        {done
          ? `Готово: ${size === 1 ? 'най-голямото число е' : `${size}-те най-големи са`} ${[...frame.heap].sort((x, y) => y - x).join(', ')} – с ${frame.comparisons} сравнения и памет само за ${size} ${size === 1 ? 'число' : 'числа'}.`
          : frame.note}
      </Note>
    </div>
  );
}

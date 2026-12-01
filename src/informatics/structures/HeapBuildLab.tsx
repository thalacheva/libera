import { useMemo, useState } from 'react';
import ArrayView from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import HeapTreeView from './HeapTreeView';
import { buildDownFrames, buildInsertFrames } from './heapSteps';

const PRESETS: { label: string; a: number[] }[] = [
  { label: 'разбъркани', a: [9, 4, 12, 7, 15, 2, 10, 6, 14, 3, 8, 1] },
  { label: 'намаляващи', a: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1] },
  { label: 'нарастващи', a: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
];

/** Построяване на min-пирамида от 12 числа по два начина – отдолу нагоре и с добавяне едно по едно – с броячи. */
export default function HeapBuildLab() {
  const [preset, setPreset] = useState(0);
  const [down, setDown] = useState(true);
  const [k, setK] = useState(0);

  const a = PRESETS[preset].a;
  const both = useMemo(() => ({ down: buildDownFrames(a), insert: buildInsertFrames(a) }), [a]);
  const frames = down ? both.down : both.insert;
  const frame = frames[Math.min(k, frames.length - 1)];
  const done = k >= frames.length - 1;
  const endDown = both.down[both.down.length - 1];
  const endIns = both.insert[both.insert.length - 1];

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        <DiagramButton
          active={down}
          onClick={() => {
            setDown(true);
            setK(0);
          }}
        >
          отдолу нагоре
        </DiagramButton>
        <DiagramButton
          active={!down}
          onClick={() => {
            setDown(false);
            setK(0);
          }}
        >
          едно по едно
        </DiagramButton>
      </Buttons>
      <div className="mt-3">
        <HeapTreeView values={frame.a} size={frame.size} marks={frame.marks} levels={4} />
      </div>
      <div className="mt-1">
        <ArrayView values={frame.a} marks={frame.marks} />
      </div>

      <Buttons>
        <DiagramButton onClick={() => setK(Math.min(frames.length - 1, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setK(frames.length - 1)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
      </Buttons>
      <Buttons>
        {PRESETS.map((p, i) => (
          <DiagramButton
            key={p.label}
            active={i === preset}
            onClick={() => {
              setPreset(i);
              setK(0);
            }}
          >
            {p.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'сравнения', value: frame.comparisons },
            { label: 'размени', value: frame.swaps },
            { label: 'общо за двата начина', value: `${endDown.comparisons} и ${endIns.comparisons} сравнения` },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : 'amber'}>
        {done
          ? endDown.comparisons < endIns.comparisons
            ? `Готово. Отдолу нагоре: ${endDown.comparisons} сравнения и ${endDown.swaps} размени; едно по едно: ${endIns.comparisons} сравнения и ${endIns.swaps} размени.`
            : `Готово. Числата вече са били пирамида – и двата начина правят по ${endDown.comparisons} сравнения и нито една размяна.`
          : frame.note}
      </Note>
    </div>
  );
}

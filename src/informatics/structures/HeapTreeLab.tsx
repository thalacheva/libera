import { useState } from 'react';
import ArrayView from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import HeapTreeView from './HeapTreeView';
import { extractFrames, insertFrames, left, parent, right, type HeapFrame } from './heapSteps';

const START = [3, 5, 8, 7, 9, 12, 20, 14, 16];
const MAX = 15;

/** Min-пирамида като дърво и като масив: добавяне и изваждане стъпка по стъпка; докосване на възел показва сметката с индексите. */
export default function HeapTreeLab() {
  const [heap, setHeap] = useState<number[]>(START);
  const [frames, setFrames] = useState<HeapFrame[] | null>(null);
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const frame = frames ? frames[k] : null;
  const values = frame ? frame.a : heap;
  const busy = frames !== null && k < frames.length - 1;

  const start = (f: HeapFrame[]) => {
    setFrames(f);
    setK(0);
    setPicked(null);
  };
  /** Довършва текущото действие и връща пирамидата след него. */
  const settled = () => (frames ? frames[frames.length - 1].a : heap);
  const add = (v: number) => {
    const h = settled();
    if (h.length >= MAX) return;
    setHeap(h);
    start(insertFrames(h, v));
  };
  const extract = () => {
    const h = settled();
    if (h.length === 0) return;
    setHeap(h);
    start(extractFrames(h));
  };
  const step = () => {
    if (!frames) return;
    if (k < frames.length - 1) setK(k + 1);
  };
  const finish = () => {
    if (frames) setK(frames.length - 1);
  };
  const reset = () => {
    setHeap(START);
    setFrames(null);
    setK(0);
    setPicked(null);
  };

  const n = values.length;
  const pick = picked !== null && picked < n ? picked : null;
  const cell = (i: number) => (i < n ? `индекс ${i} (${values[i]})` : 'няма');

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <HeapTreeView values={values} marks={frame?.marks ?? {}} picked={pick} onPick={busy ? undefined : i => setPicked(i === picked ? null : i)} levels={4} />
      <div className="mt-1">
        <ArrayView values={values.length ? values : ['–']} marks={pick !== null ? { [pick]: 'active', [left(pick)]: 'compare', [right(pick)]: 'compare', ...(pick > 0 ? { [parent(pick)]: 'pivot' } : {}) } : (frame?.marks ?? {})} />
      </div>

      <Buttons>
        {[1, 6, 10, 25].map(v => (
          <DiagramButton key={v} onClick={() => add(v)}>
            добави {v}
          </DiagramButton>
        ))}
        <DiagramButton onClick={() => add(1 + Math.floor(Math.random() * 30))}>добави случайно</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton onClick={extract}>извади най-малкото</DiagramButton>
        <DiagramButton onClick={step}>стъпка</DiagramButton>
        <DiagramButton onClick={finish}>до края</DiagramButton>
        <DiagramButton onClick={reset}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={
            pick !== null
              ? [
                  { label: 'родител', value: pick > 0 ? `(${pick} − 1) : 2 → ${cell(parent(pick))}` : 'коренът няма' },
                  { label: 'ляво дете', value: `2·${pick} + 1 → ${cell(left(pick))}` },
                  { label: 'дясно дете', value: `2·${pick} + 2 → ${cell(right(pick))}` },
                ]
              : [
                  { label: 'елементи', value: n },
                  { label: 'сравнения', value: frame?.comparisons ?? 0 },
                  { label: 'размени', value: frame?.swaps ?? 0 },
                ]
          }
        />
      </div>
      <Note tone={busy ? 'amber' : 'emerald'}>
        {pick !== null
          ? `Избран е индекс ${pick}. В масива родителят е оцветен във виолетово, децата – в жълто. Докосни възела отново, за да го освободиш.`
          : frame
            ? frame.note
            : n >= MAX
              ? 'Пирамидата е пълна – 15 елемента на 4 нива. Извади нещо.'
              : 'Добави число или извади най-малкото и натискай „стъпка“. Докосни възел, за да видиш къде са родителят и децата му в масива.'}
      </Note>
    </div>
  );
}

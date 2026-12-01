import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { collatz } from './algoRun';

const W = 340;
const H = 170;
const PAD = 12;
const fmt = (n: number) => n.toLocaleString('bg-BG').replace(/\s/g, ' ');

/** Редицата на Колац за избрано начало – и нейният близнак с „3n − 1“, който понякога се върти в кръг. */
export default function AlgoCollatzLab() {
  const [start, setStart] = useState(27);
  const [k, setK] = useState<1 | -1>(1);

  const r = collatz(start, k);
  const n = r.seq.length;
  const sx = (i: number) => PAD + (n > 1 ? (i / (n - 1)) * (W - 2 * PAD) : 0);
  const sy = (v: number) => H - PAD - (v / r.max) * (H - 2 * PAD);
  const path = r.seq.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join(' ');
  const text = r.seq.slice(0, 40).join(' → ') + (n > 40 ? ' → …' : '');
  const loop = r.cycleAt >= 0;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        <DiagramButton active={k === 1} onClick={() => setK(1)}>
          нечетно → 3n + 1
        </DiagramButton>
        <DiagramButton active={k === -1} onClick={() => setK(-1)}>
          нечетно → 3n − 1
        </DiagramButton>
      </Buttons>
      <Sliders>
        <Slider label="начало" value={start} onChange={setStart} min={1} max={100} step={1} tone="emerald" />
      </Sliders>

      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mt-3 block w-full max-w-xl rounded-md bg-gray-50 dark:bg-gray-900/50" role="img" aria-label="Графика на редицата">
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} className="stroke-gray-300 dark:stroke-gray-600" strokeWidth="1" />
        <path d={path} fill="none" className={loop ? 'stroke-rose-500' : 'stroke-lime-600 dark:stroke-lime-400'} strokeWidth="1.6" />
        {n <= 60 && r.seq.map((v, i) => <circle key={i} cx={sx(i)} cy={sy(v)} r={2} className={loop && i >= r.cycleAt ? 'fill-rose-600' : 'fill-lime-700 dark:fill-lime-300'} />)}
      </svg>
      <p className="mt-2 break-words text-center font-mono text-xs leading-5 text-gray-700 dark:text-gray-300">{text}</p>

      <div className="mt-2">
        <Readout
          items={[
            { label: 'стъпки', value: loop ? '∞' : r.steps },
            { label: 'най-голямо число', value: fmt(r.max) },
          ]}
        />
      </div>
      <Note tone={loop ? 'rose' : 'emerald'}>
        {loop
          ? `Числото ${r.seq[n - 1]} се появи втори път – оттук нататък редицата се върти в кръг и никога няма да стигне до 1. Този цикъл не свършва.`
          : start === 1
            ? 'Започваме от 1 – няма какво да се прави, нула стъпки.'
            : k === 1
              ? `От ${start} до 1 се стига за ${r.steps} стъпки, с връх ${fmt(r.max)}. Никой не е намерил начало, от което да не се стига до 1 – но и никой не е доказал, че няма такова.`
              : `От ${start} с правилото „3n − 1“ също се стига до 1 – за ${r.steps} стъпки. Опитай 5, 7 или 17.`}
      </Note>
    </div>
  );
}

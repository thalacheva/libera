import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { collisionProbability, mulberry32 } from './hashMath';

const SIZES = [
  { m: 365, label: '365 дни' },
  { m: 100, label: '100 клетки' },
  { m: 1000, label: '1000 клетки' },
  { m: 10000, label: '10 000 клетки' },
];

const W = 340;
const H = 170;
const L = 34;
const R = 10;
const T = 10;
const B = 24;

const pct = (p: number) => `${(p * 100).toLocaleString('bg-BG', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

/** Колко бързо расте вероятността за сблъсък, когато n случайни ключа попадат в m клетки – крива и опити. */
export default function HashBirthdayLab() {
  const [m, setM] = useState(365);
  const [n, setN] = useState(23);
  const [runs, setRuns] = useState({ total: 0, hits: 0, seed: 1 });

  const maxN = Math.round(4 * Math.sqrt(m));
  const k = Math.min(n, maxN);
  const p = collisionProbability(k, m);

  const sx = (x: number) => L + (x / maxN) * (W - L - R);
  const sy = (y: number) => T + (1 - y) * (H - T - B);
  const curve = Array.from({ length: maxN + 1 }, (_, x) => `${x ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(collisionProbability(x, m)).toFixed(1)}`).join(' ');
  // най-малкото n, при което вероятността минава 50%
  let half = 1;
  while (collisionProbability(half, m) < 0.5) half++;

  const reset = { total: 0, hits: 0, seed: 1 };
  const simulate = (times: number) => {
    let { total, hits, seed } = runs;
    for (let t = 0; t < times; t++) {
      const rnd = mulberry32(seed * 7919 + k * 31 + m);
      seed++;
      const seen = new Set<number>();
      let clash = false;
      for (let i = 0; i < k; i++) {
        const v = Math.floor(rnd() * m);
        if (seen.has(v)) clash = true;
        seen.add(v);
      }
      total++;
      if (clash) hits++;
    }
    setRuns({ total, hits, seed });
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {SIZES.map(s => (
          <DiagramButton
            key={s.m}
            active={s.m === m}
            onClick={() => {
              setM(s.m);
              setN(Math.min(n, Math.round(4 * Math.sqrt(s.m))));
              setRuns(reset);
            }}
          >
            {s.label}
          </DiagramButton>
        ))}
      </Buttons>

      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mt-3 block w-full max-w-xl" role="img" aria-label="Вероятност за поне един сблъсък според броя на ключовете">
        {[0, 0.5, 1].map(y => (
          <g key={y}>
            <line x1={L} y1={sy(y)} x2={W - R} y2={sy(y)} className={y === 0.5 ? 'stroke-amber-400' : 'stroke-gray-300 dark:stroke-gray-600'} strokeWidth="1" strokeDasharray={y === 0.5 ? '4 3' : undefined} />
            <text x={L - 4} y={sy(y) + 3.5} fontSize="10" textAnchor="end" className="fill-gray-500 dark:fill-gray-400">
              {y * 100}%
            </text>
          </g>
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map(f => (
          <text key={f} x={sx(f * maxN)} y={H - 8} fontSize="10" textAnchor="middle" className="fill-gray-500 dark:fill-gray-400">
            {Math.round(f * maxN)}
          </text>
        ))}
        <path d={curve} fill="none" className="stroke-lime-600 dark:stroke-lime-400" strokeWidth="2.2" />
        <line x1={sx(k)} y1={sy(0)} x2={sx(k)} y2={sy(p)} className="stroke-rose-500" strokeWidth="1.2" strokeDasharray="3 2" />
        <circle cx={sx(k)} cy={sy(p)} r={4.5} className="fill-rose-500 stroke-white dark:stroke-gray-800" strokeWidth="1.5" />
      </svg>
      <p className="text-center text-xs text-gray-500 dark:text-gray-400">брой ключове n</p>

      <Sliders>
        <Slider
          label="ключове"
          value={k}
          onChange={v => {
            setN(v);
            setRuns(reset);
          }}
          min={1}
          max={maxN}
          step={1}
          tone="emerald"
        />
      </Sliders>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'вероятност за сблъсък', value: pct(p), tone: p >= 0.5 ? 'rose' : 'emerald' },
            { label: 'запълване', value: pct(k / m) },
            { label: 'опити със сблъсък', value: runs.total ? `${runs.hits} от ${runs.total}` : '–' },
          ]}
        />
      </div>
      <Buttons>
        <DiagramButton onClick={() => simulate(1)}>един опит</DiagramButton>
        <DiagramButton onClick={() => simulate(100)}>100 опита</DiagramButton>
        <DiagramButton onClick={() => setRuns(reset)}>нулирай опитите</DiagramButton>
      </Buttons>
      <Note tone={p >= 0.5 ? 'rose' : 'emerald'}>
        {`При ${m.toLocaleString('bg-BG').replace(/\s/g, ' ')} клетки вероятността минава 50% още при ${half} ключа – таблицата е пълна едва ${pct(half / m)}.`}
      </Note>
    </div>
  );
}

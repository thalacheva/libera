import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { fibCalls, fibNumber, fibTree, type TreeNode } from './recursionSteps';

const W = 340;
const FILL = ['fill-gray-300 dark:fill-gray-500', 'fill-gray-200 dark:fill-gray-400', 'fill-amber-300', 'fill-lime-400', 'fill-sky-300', 'fill-violet-300', 'fill-rose-300', 'fill-fuchsia-300'];
const fmt = (v: number) => v.toLocaleString('bg-BG').replace(/\s/g, ' ');

/** Дървото на извикванията на наивния fib(n): еднаквите аргументи са в един цвят; за големи n – само броят. */
export default function RecursionFibTreeLab() {
  const [n, setN] = useState(5);
  const [big, setBig] = useState(30);
  const [hot, setHot] = useState<number | null>(2);

  const { root, leaves, maxDepth } = fibTree(n);
  const stepX = (W - 24) / Math.max(1, leaves - 1);
  const stepY = 30;
  const H = maxDepth * stepY + 30;
  const X = (t: TreeNode) => (leaves === 1 ? W / 2 : 12 + t.x * stepX);
  const Y = (t: TreeNode) => 14 + t.depth * stepY;
  const r = n >= 7 ? 6.5 : 9;

  const nodes: TreeNode[] = [];
  const edges: [TreeNode, TreeNode][] = [];
  const walk = (t: TreeNode) => {
    nodes.push(t);
    for (const c of t.children) {
      edges.push([t, c]);
      walk(c);
    }
  };
  walk(root);
  const count = (v: number) => nodes.filter(t => t.n === v).length;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-xl" role="img" aria-label={`Дърво на извикванията на fib(${n})`}>
        {edges.map(([a, b], i) => (
          <line key={i} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} className="stroke-gray-400 dark:stroke-gray-500" strokeWidth="1" />
        ))}
        {nodes.map((t, i) => (
          <g key={i} opacity={hot === null || hot === t.n ? 1 : 0.3}>
            <circle cx={X(t)} cy={Y(t)} r={r} className={`${FILL[t.n]} stroke-gray-700 dark:stroke-gray-200`} strokeWidth={hot === t.n ? 2 : 0.8} />
            <text x={X(t)} y={Y(t) + (n >= 7 ? 3 : 3.5)} fontSize={n >= 7 ? 8.5 : 10} textAnchor="middle" className="fill-gray-900 font-mono font-bold">
              {t.n}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">числото във всяко кръгче е аргументът: кръгче „3“ е едно извикване fib(3)</p>

      <Sliders>
        <Slider label="n" value={n} onChange={v => { setN(v); setHot(h => (h !== null && h > v ? null : h)); }} min={1} max={7} step={1} tone="emerald" />
      </Sliders>
      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">освети всички извиквания с един и същ аргумент</p>
      <Buttons>
        {Array.from({ length: n + 1 }, (_, v) => (
          <DiagramButton key={v} active={hot === v} onClick={() => setHot(hot === v ? null : v)}>
            {v}
          </DiagramButton>
        ))}
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: `fib(${n})`, value: fibNumber(n) },
            { label: 'извиквания', value: nodes.length },
            ...(hot !== null ? [{ label: `от тях fib(${hot})`, value: count(hot) }] : []),
          ]}
        />
      </div>
      <Note tone={hot !== null && count(hot) > 1 ? 'amber' : 'emerald'}>
        {hot !== null && count(hot) > 1
          ? `fib(${hot}) се смята ${count(hot)} пъти – всеки път отначало, макар отговорът да е все същият.`
          : `За fib(${n}) са нужни ${nodes.length} извиквания. Увеличи n с 1 и дървото пораства с цяло старо дърво и още едно по-малко.`}
      </Note>

      <div className="mt-4 border-t border-gray-200 pt-3 dark:border-gray-700">
        <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">а за по-големи n – без да рисуваме дървото</p>
        <Sliders>
          <Slider label="n" value={big} onChange={setBig} min={10} max={60} step={1} tone="amber" />
        </Sliders>
        <div className="mt-3">
          <Readout
            items={[
              { label: `fib(${big})`, value: fmt(fibNumber(big)) },
              { label: 'извиквания', value: fmt(fibCalls(big)) },
            ]}
          />
        </div>
        <Note tone={fibCalls(big) > 1e9 ? 'rose' : 'amber'}>{waitText(fibCalls(big))}</Note>
      </div>
    </div>
  );
}

/** Колко би чакал човек при около 10 милиона извиквания в секунда – приблизителната скорост на Python. */
function waitText(calls: number) {
  const sec = calls / 1e7;
  const round = (v: number) => v.toLocaleString('bg-BG', { maximumFractionDigits: v < 10 ? 1 : 0 });
  if (sec < 1) return 'При около 10 милиона извиквания в секунда това е под секунда.';
  if (sec < 120) return `При около 10 милиона извиквания в секунда: около ${round(sec)} секунди чакане.`;
  if (sec < 7200) return `При около 10 милиона извиквания в секунда: около ${round(sec / 60)} минути чакане.`;
  if (sec < 172800) return `При около 10 милиона извиквания в секунда: около ${round(sec / 3600)} часа чакане.`;
  if (sec < 63115200) return `При около 10 милиона извиквания в секунда: около ${round(sec / 86400)} денонощия чакане.`;
  return `При около 10 милиона извиквания в секунда: около ${round(sec / 31557600)} години чакане.`;
}

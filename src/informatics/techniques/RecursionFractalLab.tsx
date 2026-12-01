import { useMemo, useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Note, Readout } from '~/geometry/diagram';

const W = 340;
const H = 250;

type Seg = { x1: number; y1: number; x2: number; y2: number; level: number };

/** Рекурсивно дърво: клонът рисува себе си и после вика същата функция за две по-къси клончета. */
function branch(x: number, y: number, angle: number, length: number, level: number, depth: number, spread: number, out: Seg[]) {
  const x2 = x + length * Math.sin(angle);
  const y2 = y - length * Math.cos(angle);
  out.push({ x1: x, y1: y, x2, y2, level });
  if (level === depth) return; // базов случай: по-нататък не се разклоняваме
  branch(x2, y2, angle - spread, length * 0.7, level + 1, depth, spread, out);
  branch(x2, y2, angle + spread, length * 0.7, level + 1, depth, spread, out);
}

/** Дърво от клони: дълбочината на рекурсията и ъгълът са с плъзгачи; броят на клоните се удвоява на всяко ниво. */
export default function RecursionFractalLab() {
  const [depth, setDepth] = useState(4);
  const [deg, setDeg] = useState(25);

  const segs = useMemo(() => {
    const out: Seg[] = [];
    branch(W / 2, H - 6, 0, 72, 0, depth, (deg * Math.PI) / 180, out);
    return out;
  }, [depth, deg]);

  const total = 2 ** (depth + 1) - 1;
  const tips = 2 ** depth;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-md rounded-md bg-sky-50 dark:bg-gray-900/50" role="img" aria-label={`Рекурсивно дърво с дълбочина ${depth}`}>
        {segs.map((s, i) => (
          <line
            key={i}
            x1={s.x1.toFixed(1)}
            y1={s.y1.toFixed(1)}
            x2={s.x2.toFixed(1)}
            y2={s.y2.toFixed(1)}
            strokeLinecap="round"
            strokeWidth={Math.max(0.7, 6 * 0.68 ** s.level)}
            className={s.level >= depth && depth > 2 ? 'stroke-lime-500' : s.level >= depth - 1 && depth > 4 ? 'stroke-lime-700' : 'stroke-amber-800 dark:stroke-amber-600'}
          />
        ))}
      </svg>

      <Sliders>
        <Slider label="дълб." value={depth} onChange={setDepth} min={0} max={9} step={1} tone="emerald" />
        <Slider label="ъгъл" value={deg} onChange={setDeg} min={5} max={60} step={1} tone="amber" />
      </Sliders>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'клони общо', value: `2^${depth + 1} − 1 = ${total}` },
            { label: 'връхчета', value: tips },
            { label: 'най-много рамки', value: depth + 1 },
          ]}
        />
      </div>
      <Note tone="emerald">
        {depth === 0
          ? 'Дълбочина 0: само стволът – базовият случай.'
          : `Функцията е извикана ${total} пъти, но в стека никога няма повече от ${depth + 1} рамки – колкото е пътят от ствола до едно връхче.`}
      </Note>
    </div>
  );
}

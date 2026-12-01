import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { formatLog, GROWTHS } from './complexityMath';

const W = 340;
const H = 230;
const L = 44;
const R = 10;
const T = 10;
const B = 26;

/** Седемте най-чести скорости на растеж на една графика – с обикновена или логаритмична скала по вертикалата. */
export default function ComplexityGrowthLab() {
  const [nMax, setNMax] = useState(20);
  const [logScale, setLogScale] = useState(false);
  const [on, setOn] = useState<Record<string, boolean>>({ log: true, n: true, nlog: true, n2: true, n3: false, '2n': true, fact: false });

  // обикновена скала: върхът е n² при най-голямото n; логаритмична: до 10³⁰
  const topLog = logScale ? 30 : 2 * Math.log10(nMax);
  const top = 10 ** topLog;
  const sx = (n: number) => L + ((n - 1) / (nMax - 1)) * (W - L - R);
  const sy = (l: number) => {
    const t = logScale ? Math.max(0, l) / topLog : 10 ** l / top;
    return H - B - t * (H - T - B);
  };

  const path = (f: (n: number) => number) => {
    let d = '';
    let pen = false;
    for (let k = 0; k <= 200; k++) {
      const n = 1 + ((nMax - 1) * k) / 200;
      const l = f(n);
      if (l > topLog + 0.02) {
        // довършваме до горния край на чертежа и спираме
        if (pen) d += ` L${sx(n).toFixed(1)} ${T}`;
        break;
      }
      d += `${pen ? ' L' : 'M'}${sx(n).toFixed(1)} ${sy(l).toFixed(1)}`;
      pen = true;
    }
    return d;
  };

  const yTicks = logScale ? [0, 10, 20, 30] : [0, 0.25, 0.5, 0.75, 1].map(t => t * top);
  const xTicks = [1, Math.round(nMax / 4), Math.round(nMax / 2), Math.round((3 * nMax) / 4), nMax];
  const shown = GROWTHS.filter(g => on[g.id]);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-xl" role="img" aria-label="Графика на броя стъпки според n">
        <rect x={L} y={T} width={W - L - R} height={H - T - B} className="fill-gray-50 dark:fill-gray-900/50" />
        {yTicks.map((v, i) => {
          const y = logScale ? sy(v) : H - B - (v / top) * (H - T - B);
          return (
            <g key={i}>
              <line x1={L} y1={y} x2={W - R} y2={y} className="stroke-gray-200 dark:stroke-gray-700" strokeWidth="0.7" />
              <text x={L - 4} y={y + 3} fontSize="9" textAnchor="end" className="fill-gray-500 dark:fill-gray-400 font-mono">
                {logScale ? (v === 0 ? '1' : `10^${v}`) : Math.round(v)}
              </text>
            </g>
          );
        })}
        {xTicks.map((v, i) => (
          <text key={i} x={sx(v)} y={H - B + 12} fontSize="9" textAnchor="middle" className="fill-gray-500 dark:fill-gray-400 font-mono">
            {v}
          </text>
        ))}
        <text x={(L + W - R) / 2} y={H - 2} fontSize="10" textAnchor="middle" className="fill-gray-600 dark:fill-gray-300">
          n – размер на входа
        </text>
        {shown.map(g => (
          <path key={g.id} d={path(g.log10)} fill="none" className={g.stroke} strokeWidth="2.2" strokeLinejoin="round" />
        ))}
      </svg>

      <Buttons>
        {GROWTHS.map(g => (
          <DiagramButton key={g.id} active={!!on[g.id]} onClick={() => setOn({ ...on, [g.id]: !on[g.id] })}>
            <span className={`font-mono font-bold ${g.tone}`}>{g.label}</span>
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        <DiagramButton active={!logScale} onClick={() => setLogScale(false)}>
          обикновена скала
        </DiagramButton>
        <DiagramButton active={logScale} onClick={() => setLogScale(true)}>
          логаритмична скала
        </DiagramButton>
      </Buttons>
      <Sliders>
        <Slider label="до n =" value={nMax} onChange={setNMax} min={5} max={100} step={1} tone="emerald" />
      </Sliders>

      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-xs sm:text-sm">
        {shown.map(g => (
          <span key={g.id} className={g.tone}>
            {g.label} = {formatLog(g.log10(nMax))}
          </span>
        ))}
      </div>
      <Note tone="emerald">
        {logScale
          ? 'На логаритмична скала всяка черта нагоре е 10 милиарда пъти повече. Степените n², n³ се огъват надолу, а 2ⁿ е права линия, която ги пресича и бяга.'
          : `Върхът на чертежа е n² при n = ${nMax}. Всичко по-бързо растящо излиза през тавана, а log₂ n почти лежи на оста.`}
      </Note>
    </div>
  );
}

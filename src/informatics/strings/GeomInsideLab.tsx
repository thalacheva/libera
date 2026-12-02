import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import GeomBoard, { Drag } from './GeomBoard';
import { inside, type P, px, U } from './geomMath';

const COLS = 12;
const ROWS = 8;
const SHAPES: { name: string; poly: P[] }[] = [
  {
    name: 'буквата П',
    poly: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 5 }, { x: 8, y: 5 }, { x: 8, y: 1 }, { x: 11, y: 1 }, { x: 11, y: 7 }, { x: 1, y: 7 }],
  },
  {
    name: 'звезда',
    poly: [{ x: 6, y: 8 }, { x: 7, y: 5 }, { x: 11, y: 5 }, { x: 8, y: 3 }, { x: 10, y: 0 }, { x: 6, y: 2 }, { x: 2, y: 0 }, { x: 4, y: 3 }, { x: 1, y: 5 }, { x: 5, y: 5 }],
  },
  {
    name: 'гребен',
    poly: [{ x: 1, y: 1 }, { x: 11, y: 1 }, { x: 11, y: 7 }, { x: 9, y: 7 }, { x: 9, y: 3 }, { x: 7, y: 3 }, { x: 7, y: 7 }, { x: 5, y: 7 }, { x: 5, y: 3 }, { x: 3, y: 3 }, { x: 3, y: 7 }, { x: 1, y: 7 }],
  },
  {
    name: 'триъгълник',
    poly: [{ x: 1, y: 1 }, { x: 11, y: 2 }, { x: 5, y: 8 }],
  },
];

/** Точка в многоъгълник: лъч надясно и броене на пресичанията. Точката стои между редовете на мрежата, за да не минава лъчът през връх. */
export default function GeomInsideLab() {
  const [shape, setShape] = useState(0);
  const [p, setP] = useState<P>({ x: 2, y: 3.5 });
  const poly = SHAPES[shape].poly;
  const r = inside(p, poly);
  const at = px(p, ROWS);
  const end = px({ x: COLS, y: p.y }, ROWS);
  const n = r.hits.length;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GeomBoard cols={COLS} rows={ROWS}>
        <polygon
          points={poly.map(q => px(q, ROWS)).map(q => `${q.x},${q.y}`).join(' ')}
          className={`${r.where === 'in' ? 'fill-emerald-500/20' : 'fill-lime-500/10'} stroke-lime-600 dark:stroke-lime-400`}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line x1={at.x} y1={at.y} x2={end.x + U / 2} y2={end.y} className="stroke-amber-500" strokeWidth="2" strokeDasharray="6 4" />
        {r.hits.map((h, i) => {
          const q = px(h, ROWS);
          return (
            <g key={i}>
              <circle cx={q.x} cy={q.y} r="6.5" className="fill-amber-400 stroke-white dark:stroke-gray-800" strokeWidth="1.5" />
              <text x={q.x} y={q.y + 3.5} fontSize="9.5" textAnchor="middle" className="fill-gray-900 font-bold pointer-events-none" stroke="none">
                {i + 1}
              </text>
            </g>
          );
        })}
        <Drag p={p} name="P" tone={r.where === 'in' ? 'emerald' : 'rose'} cols={COLS} rows={ROWS} halfY onMove={setP} />
      </GeomBoard>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'страни', value: poly.length },
            { label: 'пресичания', value: n, tone: 'amber' },
            { label: 'четност', value: n % 2 === 1 ? 'нечетен брой' : 'четен брой' },
          ]}
        />
      </div>
      <Note tone={r.where === 'in' ? 'emerald' : r.where === 'on' ? 'amber' : 'rose'}>
        {r.where === 'on'
          ? 'Точката е точно върху контура – този случай се проверява отделно, преди броенето.'
          : r.where === 'in'
            ? `Лъчът пресича контура ${n} ${n === 1 ? 'път' : 'пъти'} – нечетен брой. Точката е вътре.`
            : `Лъчът пресича контура ${n} ${n === 1 ? 'път' : 'пъти'} – четен брой. Точката е вън.`}
      </Note>
      <Buttons>
        {SHAPES.map((s, i) => (
          <DiagramButton key={s.name} active={i === shape} onClick={() => setShape(i)}>
            {s.name}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-3">💡 Влачи точката P. Всяко пресичане е преминаване през контура: отвън навътре или отвътре навън.</p>
    </div>
  );
}

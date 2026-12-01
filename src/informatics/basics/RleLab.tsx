import { useRef, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { runs } from './coding';

const COLS = 16;
const ROWS = 8;
/** Една поредица: 1 бит за цвета и 4 бита за дължината (от 1 до 16). */
const RUN_BITS = 5;

const parse = (rows: string[]) => rows.join('').split('').map(c => (c === '#' ? 1 : 0));

const PRESETS: { label: string; cells: number[] }[] = [
  {
    label: 'сърце',
    cells: parse(['................', '...###....###...', '..#####..#####..', '..############..', '...##########...', '.....######.....', '.......##.......', '................']),
  },
  {
    label: 'ивици',
    cells: parse(['################', '################', '................', '................', '################', '################', '................', '................']),
  },
  { label: 'шахматна дъска', cells: Array.from({ length: COLS * ROWS }, (_, k) => ((k % COLS) + Math.floor(k / COLS)) % 2) },
  { label: 'празно', cells: Array.from({ length: COLS * ROWS }, () => 0) },
];

/** Черно-бяла картинка 16 × 8, записана ред по ред като поредици „колко еднакви точки“ – и кога това е по-късо. */
export default function RleLab() {
  const [cells, setCells] = useState<number[]>(PRESETS[0].cells);
  const paint = useRef<number | null>(null);
  const set = (i: number, v: number) => setCells(c => (c[i] === v ? c : c.map((x, k) => (k === i ? v : x))));

  const rows = Array.from({ length: ROWS }, (_, r) => runs(cells.slice(r * COLS, (r + 1) * COLS)));
  const count = rows.reduce((s, r) => s + r.length, 0);
  const raw = COLS * ROWS;
  const packed = count * RUN_BITS;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="flex flex-wrap items-start justify-center gap-x-6 gap-y-3">
        <div
          className="grid gap-px select-none"
          style={{ gridTemplateColumns: `repeat(${COLS}, 1.15rem)`, touchAction: 'manipulation' }}
          onPointerUp={() => (paint.current = null)}
          onPointerLeave={() => (paint.current = null)}
        >
          {cells.map((v, i) => (
            <button
              key={i}
              type="button"
              aria-label={`точка ${i + 1}: ${v ? 'черна' : 'бяла'}`}
              aria-pressed={v === 1}
              onPointerDown={e => {
                e.currentTarget.releasePointerCapture?.(e.pointerId);
                paint.current = 1 - v;
                set(i, 1 - v);
              }}
              onPointerEnter={e => {
                if (e.pointerType === 'mouse' && e.buttons === 1 && paint.current !== null) set(i, paint.current);
              }}
              className={`h-[1.15rem] w-[1.15rem] border ${v ? 'bg-gray-900 border-gray-900 dark:bg-gray-100 dark:border-gray-100' : 'bg-gray-100 border-gray-300 dark:bg-gray-900/50 dark:border-gray-600'}`}
            />
          ))}
        </div>

        <div>
          <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">поредиците във всеки ред (б – бели, ч – черни)</p>
          <ul className="font-mono text-xs leading-[1.2rem] text-gray-800 dark:text-gray-100">
            {rows.map((r, i) => (
              <li key={i} className="max-w-[19rem] truncate">
                {r.map(x => `${x.n}${x.v ? 'ч' : 'б'}`).join(' ')}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'точка по точка', value: `${raw} бита` },
            { label: 'поредици', value: `${count} · ${RUN_BITS} = ${packed} бита`, tone: packed < raw ? 'emerald' : 'rose' },
          ]}
        />
      </div>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p.label} onClick={() => setCells(p.cells)}>
            {p.label}
          </DiagramButton>
        ))}
      </Buttons>
      <Note tone={packed < raw ? 'emerald' : 'rose'}>
        {packed < raw
          ? `Записът с поредици е ${(raw / packed).toLocaleString('bg-BG', { maximumFractionDigits: 1 })} пъти по-къс. Колкото по-дълги са едноцветните ивици, толкова по-добре.`
          : packed === raw
            ? 'Двата записа са еднакво дълги – тук няма печалба.'
            : `Записът с поредици е ${(packed / raw).toLocaleString('bg-BG', { maximumFractionDigits: 1 })} пъти по-ДЪЛЪГ: поредиците са твърде къси и за всяка плащаме 5 бита.`}
      </Note>
    </div>
  );
}

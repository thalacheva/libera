import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { bits, toBase } from './binary';

const WIDTH = 8;
const MAX = 2 ** WIDTH - 1;

/** Осем ключета с тегла 128 … 1: ученикът включва битове и вижда числото в двоична, десетична и шестнайсетична система. */
export default function BitsLab() {
  const [n, setN] = useState(77);
  const [wrapped, setWrapped] = useState<string | null>(null);
  const b = bits(n, WIDTH);

  const set = (v: number, note: string | null = null) => {
    setN(((v % (MAX + 1)) + MAX + 1) % (MAX + 1));
    setWrapped(note);
  };

  const on = b.map((v, i) => (v ? 2 ** (WIDTH - 1 - i) : 0)).filter(Boolean);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="flex justify-center">
        <div className="grid gap-1 sm:gap-2 select-none" style={{ gridTemplateColumns: `repeat(${WIDTH}, minmax(0, 2.75rem))` }}>
          {b.map((_, i) => (
            <span key={`w${i}`} className="text-center font-mono text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {2 ** (WIDTH - 1 - i)}
            </span>
          ))}
          {b.map((v, i) => (
            <button
              key={`b${i}`}
              type="button"
              aria-label={`бит с тегло ${2 ** (WIDTH - 1 - i)}: ${v ? 'включен' : 'изключен'}`}
              aria-pressed={v === 1}
              onClick={() => set(n ^ (1 << (WIDTH - 1 - i)))}
              className={`h-12 rounded-lg border-2 font-mono text-xl font-bold transition-colors ${
                v
                  ? 'border-lime-600 bg-lime-400 text-lime-950 shadow-[0_0_12px_rgba(132,204,22,0.6)]'
                  : 'border-gray-300 bg-gray-100 text-gray-400 dark:border-gray-600 dark:bg-gray-900/50 dark:text-gray-500'
              }`}
            >
              {v}
            </button>
          ))}
          {b.map((_, i) => (
            <span key={`p${i}`} className="text-center font-mono text-[10px] sm:text-xs text-gray-400 dark:text-gray-500">
              2<sup>{WIDTH - 1 - i}</sup>
            </span>
          ))}
        </div>
      </div>

      <p className="mt-3 mb-2 text-center font-mono text-sm sm:text-base text-gray-800 dark:text-gray-100">
        {on.length ? `${on.join(' + ')} = ${n}` : 'всички битове са изключени: 0'}
      </p>
      <Readout
        items={[
          { label: 'двоично', value: b.join('') },
          { label: 'десетично', value: n },
          { label: 'шестнайсетично', value: toBase(n, 16).padStart(2, '0') },
        ]}
      />

      <Buttons>
        <DiagramButton onClick={() => set(n + 1, n === MAX ? 'След 255 няма девети бит, в който да отиде преносът – броячът се превърта до 0. Това е препълване.' : null)}>+ 1</DiagramButton>
        <DiagramButton onClick={() => set(n - 1, n === 0 ? 'Под 0 няма накъде – броячът се превърта до 255.' : null)}>− 1</DiagramButton>
        <DiagramButton onClick={() => set(n * 2, n > 127 ? 'Старшият бит излезе извън осемте клетки и се загуби.' : 'Всички битове се изместиха с едно място наляво – числото се удвои.')}>× 2 (наляво)</DiagramButton>
        <DiagramButton onClick={() => set(n >> 1, n % 2 ? 'Младшият бит излезе отдясно и се загуби – делението е с остатък 1.' : 'Всички битове се изместиха с едно място надясно – числото се преполови.')}>: 2 (надясно)</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton onClick={() => set(MAX - n, 'Всеки бит се обърна. Старото и новото число винаги дават сбор 255.')}>обърни битовете</DiagramButton>
        <DiagramButton onClick={() => set(0)}>нулирай</DiagramButton>
        <DiagramButton onClick={() => set(MAX)}>всички</DiagramButton>
      </Buttons>
      <Note tone={wrapped ? 'amber' : 'emerald'}>
        {wrapped ?? (n === MAX ? 'Най-голямото число с 8 бита: 255 = 2⁸ − 1.' : `Включени са ${on.length} от 8 бита. С 8 бита се записват числата от 0 до 255 – общо 256.`)}
      </Note>
    </div>
  );
}

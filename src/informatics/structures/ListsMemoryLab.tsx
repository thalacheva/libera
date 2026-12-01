import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { addressOf } from './listsMath';

const FIRST = 1000;
const CELLS = 32;
const BASE = 1004;
const COUNT = 6;
const SIZES = [1, 2, 4];

/** Лента от 32 байта памет с адреси; масив от 6 елемента с избран размер – адресът на елемента се смята, не се търси. */
export default function ListsMemoryLab() {
  const [size, setSize] = useState(4);
  const [index, setIndex] = useState(3);

  const start = addressOf(BASE, size, index);
  const end = BASE + COUNT * size;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-2 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        32 байта от паметта; масивът <span className="font-mono">a</span> започва от адрес {BASE}
      </p>
      <div className="mx-auto grid max-w-md grid-cols-8 gap-1 select-none">
        {Array.from({ length: CELLS }, (_, k) => {
          const addr = FIRST + k;
          const inArray = addr >= BASE && addr < end;
          const el = inArray ? Math.floor((addr - BASE) / size) : -1;
          const hot = el === index;
          const first = inArray && (addr - BASE) % size === 0;
          return (
            <div
              key={k}
              className={`flex h-10 flex-col items-center justify-center rounded border text-[10px] leading-tight font-mono ${
                hot
                  ? 'border-lime-600 bg-lime-300 text-lime-950'
                  : inArray
                    ? el % 2
                      ? 'border-sky-300 bg-sky-100 text-sky-900 dark:border-sky-700 dark:bg-sky-500/25 dark:text-sky-100'
                      : 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-500/10 dark:text-sky-100'
                    : 'border-gray-200 bg-gray-50 text-gray-400 dark:border-gray-700 dark:bg-gray-900/40 dark:text-gray-500'
              }`}
            >
              <span>{addr}</span>
              <span className="font-bold">{first ? `a[${el}]` : inArray ? '·' : ''}</span>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-center font-mono text-sm sm:text-base text-gray-800 dark:text-gray-100">
        адрес на a[{index}] = {BASE} + {index} · {size} = <strong>{start}</strong>
      </p>

      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">размер на един елемент</p>
      <Buttons>
        {SIZES.map(s => (
          <DiagramButton key={s} active={s === size} onClick={() => setSize(s)}>
            {s} {s === 1 ? 'байт' : 'байта'}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">кой елемент искаме</p>
      <Buttons>
        {Array.from({ length: COUNT }, (_, i) => (
          <DiagramButton key={i} active={i === index} onClick={() => setIndex(i)}>
            a[{i}]
          </DiagramButton>
        ))}
      </Buttons>
      <Note tone="emerald">
        {index === 0
          ? 'Първият елемент е точно в началото: отместването е 0 · размера. Затова номерата започват от нула.'
          : `Елементът заема ${size === 1 ? 'байта' : 'байтовете от'} ${start}${size > 1 ? ` до ${start + size - 1}` : ''}. Едно умножение и едно събиране – колкото и дълъг да е масивът.`}
      </Note>
    </div>
  );
}

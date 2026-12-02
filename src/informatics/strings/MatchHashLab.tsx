import { useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import MatchRows from './MatchRows';
import { rabinKarp } from './matchSteps';

const TEXT = '3141592653589793';
const PATTERNS = ['653', '5358', '26535'];
const MODS = [7, 11, 13, 101, 997];

/** Рабин–Карп върху цифри: хешът на прозореца е числото в него по модул q и се обновява с едно изваждане, едно умножение и едно събиране. */
export default function MatchHashLab() {
  const [pattern, setPattern] = useState(PATTERNS[0]);
  const [q, setQ] = useState(13);
  const [s, setS] = useState(0);

  const m = pattern.length;
  const { target, windows } = rabinKarp(TEXT, pattern, q);
  const at = Math.min(s, windows.length - 1);
  const w = windows[at];
  const prev = at > 0 ? windows[at - 1] : null;
  const high = 10 ** (m - 1);
  const falseHits = windows.filter(x => x.hit && !x.real).length;
  const tone: CellMark = w.real ? 'done' : w.hit ? 'swap' : 'compare';

  const textMarks: Record<number, CellMark> = {};
  for (let j = 0; j < m; j++) textMarks[w.s + j] = tone;
  if (prev) textMarks[prev.s] = 'dim';
  const patMarks: Record<number, CellMark> = {};
  if (w.real) for (let j = 0; j < m; j++) patMarks[j] = 'done';

  const out = prev ? Number(TEXT[prev.s]) : 0;
  const inn = Number(TEXT[w.s + m - 1]);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {PATTERNS.map(p => (
          <DiagramButton
            key={p}
            onClick={() => {
              setPattern(p);
              setS(0);
            }}
            active={pattern === p}
          >
            образец {p}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {MODS.map(x => (
          <DiagramButton key={x} onClick={() => setQ(x)} active={q === x}>
            q = {x}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3">
        <MatchRows text={TEXT.split('')} pattern={pattern.split('')} shift={w.s} textMarks={textMarks} patMarks={patMarks} />
      </div>

      <Buttons>
        <DiagramButton onClick={() => setS(Math.max(0, at - 1))}>назад</DiagramButton>
        <DiagramButton onClick={() => setS(Math.min(windows.length - 1, at + 1))}>плъзни с 1</DiagramButton>
        <DiagramButton onClick={() => setS(0)}>отначало</DiagramButton>
      </Buttons>

      <p className="mt-3 mb-1 text-center text-xs text-gray-500 dark:text-gray-400">хешовете на всички прозорци (докосни, за да отидеш там)</p>
      <div className="flex flex-wrap justify-center gap-1">
        {windows.map(x => (
          <button
            key={x.s}
            type="button"
            onClick={() => setS(x.s)}
            className={`min-w-8 rounded border-2 px-1 py-0.5 font-mono text-xs font-bold ${x.s === at ? 'ring-2 ring-lime-500' : ''} ${
              x.real
                ? 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100'
                : x.hit
                  ? 'border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-500/25 dark:text-rose-100'
                  : 'border-gray-300 bg-white text-gray-700 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200'
            }`}
            aria-label={`Прозорец от позиция ${x.s}, хеш ${x.hash}`}
          >
            {x.hash}
          </button>
        ))}
      </div>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'хеш на образеца', value: `${pattern} mod ${q} = ${target}` },
            { label: 'хеш на прозореца', value: `${TEXT.slice(w.s, w.s + m)} mod ${q} = ${w.hash}` },
            { label: 'лъжливи съвпадения при това q', value: falseHits, tone: falseHits ? 'rose' : 'emerald' },
          ]}
        />
      </div>
      <Note tone={w.real ? 'emerald' : w.hit ? 'rose' : 'amber'}>
        {prev
          ? `Плъзгане: от стария хеш ${prev.hash} махаме цифрата ${out} (тежи ${high}), умножаваме по 10 и добавяме ${inn}: ((${prev.hash} − ${out}·${high})·10 + ${inn}) mod ${q} = ${w.hash}. `
          : `Първият прозорец се хешира знак по знак – ${m} стъпки. Всеки следващ струва три действия, колкото и дълъг да е образецът. `}
        {w.real
          ? 'Хешовете са равни и проверката знак по знак го потвърждава – истинско срещане.'
          : w.hit
            ? `Хешовете са равни, но ${TEXT.slice(w.s, w.s + m)} ≠ ${pattern} – лъжливо съвпадение. Затова при равни хешове винаги сравняваме и знаците.`
            : 'Хешовете са различни – тук срещане със сигурност няма и знаците не се сравняват.'}
      </Note>
    </div>
  );
}

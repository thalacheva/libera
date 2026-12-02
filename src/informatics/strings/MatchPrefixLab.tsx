import { useMemo, useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { chars, prefixFrames } from './matchSteps';

const PRESETS = ['аабаааб', 'кокошка', 'абракадабра', 'абабабаб', 'ааааа'];
const MAX = 12;

/** Префикс-функцията клетка по клетка: кой префикс съвпада с кой суфикс и как се отстъпва при несъвпадение. */
export default function MatchPrefixLab() {
  const [word, setWord] = useState(PRESETS[0]);
  const [k, setK] = useState(0);

  const s = useMemo(() => chars(word), [word]);
  const frames = useMemo(() => prefixFrames(s), [s]);
  const change = (w: string) => {
    setWord(
      chars(w.toLowerCase().replace(/\s/g, ''))
        .slice(0, MAX)
        .join('')
    );
    setK(0);
  };

  if (frames.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
        <Buttons>
          {PRESETS.map(w => (
            <DiagramButton key={w} onClick={() => change(w)}>
              {w}
            </DiagramButton>
          ))}
        </Buttons>
        <Note tone="amber">Избери образец.</Note>
      </div>
    );
  }

  const f = frames[Math.min(k, frames.length - 1)];
  const len = f.pi[f.i] ?? 0;
  const done = k >= frames.length - 1;

  const prefixMarks: Record<number, CellMark> = {};
  const suffixMarks: Record<number, CellMark> = {};
  for (let j = 0; j < s.length; j++) {
    if (j > f.i) {
      prefixMarks[j] = 'dim';
      suffixMarks[j] = 'dim';
    }
  }
  for (let j = 0; j < len; j++) {
    prefixMarks[j] = 'found';
    suffixMarks[f.i - len + 1 + j] = 'compare';
  }
  const piMarks: Record<number, CellMark> = { [f.i]: 'active' };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <label className="block text-center text-sm text-gray-700 dark:text-gray-300">
        <span className="mb-1 block">образец (до {MAX} знака)</span>
        <input
          type="text"
          value={word}
          onChange={e => change(e.target.value)}
          aria-label="Образец"
          className="w-full max-w-xs rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-center font-mono text-lg text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        />
      </label>
      <Buttons>
        {PRESETS.map(w => (
          <DiagramButton key={w} onClick={() => change(w)} active={word === w}>
            {w}
          </DiagramButton>
        ))}
      </Buttons>

      <p className="mt-3 mb-1 text-center text-xs text-gray-500 dark:text-gray-400">префиксът (в синьо) – началото на частта до клетка {f.i}</p>
      <ArrayView values={s} marks={prefixMarks} indices={false} />
      <p className="mt-2 mb-1 text-center text-xs text-gray-500 dark:text-gray-400">суфиксът (в жълто) – краят на същата част</p>
      <ArrayView values={s} marks={suffixMarks} indices={false} />
      <p className="mt-2 mb-1 text-center text-xs text-gray-500 dark:text-gray-400">префикс-функцията π</p>
      <ArrayView values={f.pi.map(v => (v === null ? '·' : v))} marks={piMarks} />

      <Buttons>
        <DiagramButton onClick={() => setK(Math.max(0, k - 1))}>назад</DiagramButton>
        <DiagramButton onClick={() => setK(Math.min(frames.length - 1, k + 1))}>следваща клетка</DiagramButton>
        <DiagramButton onClick={() => setK(frames.length - 1)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'частта до клетка', value: `${f.i}: „${s.slice(0, f.i + 1).join('')}“` },
            { label: `π[${f.i}]`, value: len },
            { label: 'съвпадащ префикс и суфикс', value: len > 0 ? `„${s.slice(0, len).join('')}“` : 'няма' },
            { label: 'опитани дължини', value: f.tried.length ? f.tried.map(x => `${x.k}${x.ok ? ' ✓' : ' ✗'}`).join(', ') : '–' },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : 'amber'}>
        {f.note}
        {done && s.length > 1 ? ` Най-късият период на целия низ е ${s.length} − ${len} = ${s.length - len}.` : ''}
      </Note>
    </div>
  );
}

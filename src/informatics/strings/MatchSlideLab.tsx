import { useMemo, useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import MatchRows from './MatchRows';
import { type Algo, chars, framesFor, totalComparisons } from './matchSteps';

const PRESETS: { name: string; text: string; pattern: string }[] = [
  { name: 'кокошка', text: 'кокококошкакокошка', pattern: 'кокошка' },
  { name: 'лош случай', text: 'аааааааааааааааб', pattern: 'аааб' },
  { name: 'игла в сено', text: 'иглавкупасенотук', pattern: 'сено' },
  { name: 'абабв', text: 'абабабвабабвабаб', pattern: 'абабв' },
];
const ALGOS: { id: Algo; name: string }[] = [
  { id: 'naive', name: 'наивно' },
  { id: 'kmp', name: 'Кнут–Морис–Прат' },
  { id: 'horspool', name: 'отзад напред' },
];
const MAX_T = 19;
const MAX_P = 8;
const clean = (s: string, max: number) =>
  chars(s.toLowerCase().replace(/\s/g, ''))
    .slice(0, max)
    .join('');

const input = 'w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-center font-mono text-base text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100';

/** Образецът се плъзга под текста: наивно търсене, Кнут–Морис–Прат и търсене отзад напред върху един и същ пример. */
export default function MatchSlideLab() {
  const [text, setText] = useState(PRESETS[0].text);
  const [pattern, setPattern] = useState(PRESETS[0].pattern);
  const [algo, setAlgo] = useState<Algo>('naive');
  const [k, setK] = useState(0);

  const t = useMemo(() => chars(text), [text]);
  const p = useMemo(() => chars(pattern), [pattern]);
  const frames = useMemo(() => {
    const f = framesFor(algo, t, p);
    // начален кадър преди първото сравнение
    return f.length > 1 ? [{ ...f[0], cmp: null, ok: null, matched: [], comparisons: 0, found: [], note: 'Образецът е под началото на текста. Натискай „стъпка“ – всяка стъпка е едно сравнение на два знака.' }, ...f] : f;
  }, [algo, t, p]);
  const totals = useMemo(() => ({ naive: totalComparisons('naive', t, p), kmp: totalComparisons('kmp', t, p), horspool: totalComparisons('horspool', t, p) }), [t, p]);
  const valid = p.length > 0 && p.length <= t.length;
  const f = frames[Math.min(k, frames.length - 1)];
  const done = k >= frames.length - 1;

  const patMarks: Record<number, CellMark> = {};
  const textMarks: Record<number, CellMark> = {};
  for (const s of f.found) for (let j = 0; j < p.length; j++) textMarks[s + j] = 'found';
  if (valid && f.cmp !== null) {
    for (const j of f.matched) {
      patMarks[j] = 'done';
      textMarks[f.shift + j] = 'done';
    }
    patMarks[f.cmp] = f.ok ? 'active' : 'swap';
    textMarks[f.shift + f.cmp] = f.ok ? 'active' : 'swap';
  }

  const pick = (i: number) => {
    setText(PRESETS[i].text);
    setPattern(PRESETS[i].pattern);
    setK(0);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="mx-auto mb-3 grid max-w-md grid-cols-3 gap-2 text-center text-xs text-gray-700 sm:text-sm dark:text-gray-300">
        <label className="col-span-2 block">
          <span className="mb-1 block">текст (до {MAX_T} знака)</span>
          <input
            type="text"
            value={text}
            onChange={e => {
              setText(clean(e.target.value, MAX_T));
              setK(0);
            }}
            aria-label="Текст"
            className={input}
          />
        </label>
        <label className="block">
          <span className="mb-1 block">образец (до {MAX_P})</span>
          <input
            type="text"
            value={pattern}
            onChange={e => {
              setPattern(clean(e.target.value, MAX_P));
              setK(0);
            }}
            aria-label="Образец"
            className={input}
          />
        </label>
      </div>
      <Buttons>
        {PRESETS.map((x, i) => (
          <DiagramButton key={x.name} onClick={() => pick(i)} active={text === x.text && pattern === x.pattern}>
            {x.name}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {ALGOS.map(a => (
          <DiagramButton
            key={a.id}
            onClick={() => {
              setAlgo(a.id);
              setK(0);
            }}
            active={algo === a.id}
          >
            {a.name}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3">
        <MatchRows text={t} pattern={valid ? p : []} shift={f.shift} textMarks={textMarks} patMarks={patMarks} />
      </div>

      <Buttons>
        <DiagramButton onClick={() => setK(Math.max(0, k - 1))}>назад</DiagramButton>
        <DiagramButton onClick={() => setK(Math.min(frames.length - 1, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setK(frames.length - 1)}>до края</DiagramButton>
        <DiagramButton onClick={() => setK(0)}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'сравнения досега', value: f.comparisons },
            { label: 'намерени срещания', value: f.found.length ? f.found.join(', ') : '–' },
            { label: 'образецът е на позиция', value: valid ? f.shift : '–' },
          ]}
        />
      </div>
      <div className="mt-2">
        <Readout
          items={[
            { label: 'наивно – общо', value: valid ? totals.naive : '–' },
            { label: 'Кнут–Морис–Прат – общо', value: valid ? totals.kmp : '–' },
            { label: 'отзад напред – общо', value: valid ? totals.horspool : '–' },
          ]}
        />
      </div>
      <Note tone={done ? 'emerald' : 'amber'}>{f.note}</Note>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { compile, dfaSize, matches } from './autoMachine';

const SAMPLES: { re: string; words: string[] }[] = [
  { re: '(а|б)*аб', words: ['аб', 'ааб', 'баб', 'бабаб', 'ба', 'а', 'абб', 'абаб', 'ббб', ''] },
  { re: 'а*б*', words: ['', 'а', 'ааб', 'ббб', 'аабб', 'ба', 'аба', 'б', 'ааа', 'абб'] },
  { re: '(ха)+!?', words: ['ха', 'хаха', 'хахаха!', 'х', 'хах', 'ха!!', '!', 'ха!', '', 'ахах'] },
  { re: 'к.т', words: ['кот', 'кит', 'кът', 'кт', 'коте', 'каат', 'кут', 'ток', 'к.т', 'кот '] },
  { re: '(0|1)*1(0|1)(0|1)', words: ['100', '111', '0101', '011', '1011', '0011', '10', '1', '000100', '110011'] },
  { re: 'колело|колела', words: ['колело', 'колела', 'колел', 'колелото', 'кола', 'колелоколела', '', 'Колело', 'колели', 'колелата'] },
];

/** Собствен прост регулярен израз: кои от тестовите думи съвпадат изцяло и колко състояния има автоматът зад израза. */
export default function AutoRegexLab() {
  const [src, setSrc] = useState(SAMPLES[0].re);
  const [words, setWords] = useState(SAMPLES[0].words);
  const [own, setOwn] = useState('');

  const rx = useMemo(() => compile(src), [src]);
  const ok = !('error' in rx);
  const size = ok ? dfaSize(rx) : 0;
  const list = own !== '' && !words.includes(own) ? [own, ...words] : words;
  const hits = ok ? list.filter(w => matches(rx, w)).length : 0;

  const field = 'w-full rounded border border-gray-300 bg-white px-2 py-1.5 font-mono text-base text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {SAMPLES.map(s => (
          <DiagramButton
            key={s.re}
            active={s.re === src}
            onClick={() => {
              setSrc(s.re);
              setWords(s.words);
              setOwn('');
            }}
          >
            <span className="font-mono">{s.re}</span>
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mx-auto mt-3 grid max-w-md gap-2">
        <label className="text-xs text-gray-600 dark:text-gray-400">
          израз (букви, точка, | * + ? и скоби)
          <input className={field} value={src} maxLength={40} onChange={e => setSrc(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" />
        </label>
        <label className="text-xs text-gray-600 dark:text-gray-400">
          твоя дума за проверка
          <input className={field} value={own} maxLength={20} onChange={e => setOwn(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" />
        </label>
      </div>

      <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-1.5">
        {list.map(w => {
          const hit = ok && matches(rx, w);
          return (
            <div
              key={w}
              className={`flex items-center justify-between gap-2 rounded border-2 px-2 py-1 font-mono text-sm ${
                !ok
                  ? 'border-gray-200 text-gray-400 dark:border-gray-700'
                  : hit
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100'
                    : 'border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-400'
              }`}
            >
              <span className="min-w-0 truncate whitespace-pre">{w === '' ? 'ε (празен низ)' : w}</span>
              <span className="font-sans font-bold">{!ok ? '' : hit ? '✓' : '✗'}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-3">
        <Readout
          items={
            ok
              ? [
                  { label: 'съвпадат', value: `${hits} от ${list.length}` },
                  { label: 'състояния с ε-преходи', value: rx.nfa.size },
                  { label: 'ДКА от подмножествата', value: size >= 3000 ? 'над 3000' : size },
                ]
              : [{ label: 'изразът', value: 'не може да се прочете' }]
          }
        />
      </div>
      <Note tone={ok ? 'emerald' : 'rose'}>
        {ok
          ? 'Думата съвпада, само ако целият низ отговаря на израза – от първия до последния знак. Зад израза стои автомат: първо недетерминиран, после детерминиран (без състоянието капан).'
          : rx.error}
      </Note>
    </div>
  );
}

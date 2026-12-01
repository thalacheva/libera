import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { maxComparisons } from './searchSteps';

const RANGES = [100, 1000, 1000000];
const fmt = (n: number) => n.toLocaleString('bg-BG').replace(/\s/g, ' ');
const W = 340;

type Turn = { guess: number; reply: 'less' | 'more' | 'hit' };

/** Компютърът познава намисленото число с въпроси „по-малко или по-голямо“ – интервалът се преполовява всеки път. */
export default function GuessLab() {
  const [n, setN] = useState(1000);
  const [turns, setTurns] = useState<Turn[]>([]);

  let lo = 1;
  let hi = n;
  for (const t of turns) {
    if (t.reply === 'less') hi = t.guess - 1;
    if (t.reply === 'more') lo = t.guess + 1;
  }
  const hit = turns.length > 0 && turns[turns.length - 1].reply === 'hit';
  const broken = !hit && lo > hi;
  const guess = Math.floor((lo + hi) / 2);
  const left = hit ? 1 : Math.max(0, hi - lo + 1);
  const bound = maxComparisons(n);

  const answer = (reply: Turn['reply']) => setTurns([...turns, { guess, reply }]);
  const reset = (range = n) => {
    setN(range);
    setTurns([]);
  };

  // лентата показва целия диапазон; оцветената част е това, което още е възможно
  const x = (v: number) => 6 + ((v - 1) / Math.max(1, n - 1)) * (W - 12);
  const barLo = hit ? x(turns[turns.length - 1].guess) : x(lo);
  const barHi = hit ? x(turns[turns.length - 1].guess) : x(hi);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-sm text-gray-800 dark:text-gray-200">
        Намисли си цяло число от 1 до {fmt(n)} и отговаряй честно.
      </p>
      <Buttons>
        {RANGES.map(r => (
          <DiagramButton key={r} active={r === n} onClick={() => reset(r)}>
            до {fmt(r)}
          </DiagramButton>
        ))}
      </Buttons>

      <svg viewBox={`0 0 ${W} 46`} className="mx-auto mt-3 block w-full max-w-xl" role="img" aria-label={`Възможните числа: от ${lo} до ${hi}`}>
        <rect x={6} y={14} width={W - 12} height={12} rx={3} className="fill-gray-200 dark:fill-gray-700" />
        {!broken && <rect x={barLo} y={14} width={Math.max(2.5, barHi - barLo)} height={12} rx={2} className={hit ? 'fill-sky-500' : 'fill-lime-500'} />}
        {!hit && !broken && <line x1={x(guess)} y1={9} x2={x(guess)} y2={31} className="stroke-amber-500" strokeWidth="2" />}
        <text x={6} y={42} fontSize="10" className="fill-gray-500 dark:fill-gray-400 font-mono">
          1
        </text>
        <text x={W - 6} y={42} fontSize="10" textAnchor="end" className="fill-gray-500 dark:fill-gray-400 font-mono">
          {fmt(n)}
        </text>
      </svg>

      {!hit && !broken && (
        <>
          <p className="mt-2 text-center text-base sm:text-lg text-gray-900 dark:text-gray-100">
            Въпрос {turns.length + 1}: числото ти <strong className="font-mono">{fmt(guess)}</strong> ли е?
          </p>
          <Buttons>
            <DiagramButton onClick={() => answer('less')}>моето е по-малко</DiagramButton>
            <DiagramButton onClick={() => answer('hit')}>позна!</DiagramButton>
            <DiagramButton onClick={() => answer('more')}>моето е по-голямо</DiagramButton>
          </Buttons>
        </>
      )}

      <div className="mt-3">
        <Readout
          items={[
            { label: 'възможни числа', value: fmt(left) },
            { label: 'въпроси', value: turns.length },
            { label: 'най-много', value: bound, tone: 'emerald' },
          ]}
        />
      </div>
      {turns.length > 0 && (
        <p className="mt-2 break-words text-center font-mono text-xs sm:text-sm text-gray-600 dark:text-gray-400">
          {turns.map(t => `${fmt(t.guess)}${t.reply === 'less' ? '↓' : t.reply === 'more' ? '↑' : '✓'}`).join('  ')}
        </p>
      )}
      <Buttons>
        <DiagramButton onClick={() => reset()}>нова игра</DiagramButton>
      </Buttons>
      <Note tone={broken ? 'rose' : hit ? 'emerald' : 'amber'}>
        {broken
          ? 'Не остана нито едно възможно число – някой от отговорите не е бил верен. Започни нова игра.'
          : hit
            ? `Познах с ${turns.length} ${turns.length === 1 ? 'въпрос' : 'въпроса'}. За числа до ${fmt(n)} никога не ми трябват повече от ${bound}.`
            : `Остават ${fmt(left)} възможни числа – от ${fmt(lo)} до ${fmt(hi)}. Питам за средното: какъвто и да е отговорът, поне половината отпадат.`}
      </Note>
    </div>
  );
}

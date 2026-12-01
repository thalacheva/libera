import { useEffect, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { attacked, queensStart, queensStep, type QueensState } from './backtrackSearch';

const SIZES = [4, 5, 6, 7, 8];
/** Предпазител: и най-дългото търсене (8 × 8) свършва за 4113 стъпки. */
const LIMIT = 6000;

/** N царици: ученикът ги реди сам (с показани ударени полета) или гледа търсенето с връщане стъпка по стъпка. */
export default function BacktrackQueensLab() {
  const [n, setN] = useState(6);
  const [mode, setMode] = useState<'hand' | 'search'>('hand');
  const [hand, setHand] = useState<number[]>([]);
  const [s, setS] = useState<QueensState>(() => queensStart(6));
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setS(prev => queensStep(prev)), 220);
    return () => clearInterval(t);
  }, [auto]);
  // спираме при всяко решение и в края на търсенето
  useEffect(() => {
    if (auto && (s.done || s.atSolution)) setAuto(false);
  }, [auto, s.done, s.atSolution]);

  const resize = (size: number) => {
    setN(size);
    setHand([]);
    setS(queensStart(size));
    setAuto(false);
  };

  const run = (until: (x: QueensState) => boolean) => {
    setAuto(false);
    setS(prev => {
      let x = prev;
      for (let i = 0; i < LIMIT && !x.done; i++) {
        x = queensStep(x);
        if (until(x)) break;
      }
      return x;
    });
  };

  const queens = mode === 'hand' ? hand.map(k => ({ r: Math.floor(k / n), c: k % n })) : s.cols.map((c, r) => ({ r, c }));
  const hit = attacked(n, queens);
  const has = new Set(queens.map(q => q.r * n + q.c));
  const clash = [...has].filter(k => hit.has(k)).length;

  let note: string;
  let tone: 'emerald' | 'amber' | 'rose' | 'gray' = 'amber';
  if (mode === 'hand') {
    if (hand.length === n && clash === 0) {
      note = `Готово – ${n} царици и нито една не бие друга!`;
      tone = 'emerald';
    } else if (clash > 0) {
      note = `${clash} царици се бият. Махни някоя с докосване и опитай друго поле.`;
      tone = 'rose';
    } else if (n * n - has.size - hit.size === 0 && hand.length < n) {
      note = `Свободни полета няма, а цариците са само ${hand.length}. Трябва да се върнеш и да преместиш някоя – точно това прави и компютърът.`;
      tone = 'rose';
    } else note = `Сложи ${n} царици така, че да не се бият. Оцветените полета са под удар.`;
  } else if (s.done) {
    note = `Търсенето свърши: претърсени са всички възможности и решенията са ${s.solutions}.`;
    tone = 'emerald';
  } else if (s.atSolution) {
    note = `Решение № ${s.solutions}! „Търси нататък“ вдига последната царица и продължава.`;
    tone = 'emerald';
  } else if (s.last.kind === 'place') note = `Ред ${s.last.row + 1}: първото безопасно поле е в колона ${s.last.col + 1} – слагаме царица и минаваме на следващия ред.`;
  else if (s.last.kind === 'back') note = `Няма безопасно поле – връщаме се: вдигаме царицата от ред ${s.last.row + 1}, колона ${s.last.col + 1}, и ще опитаме по-надясно.`;
  else {
    note = 'Редим ред по ред отгоре надолу. Във всеки ред пробваме колоните отляво надясно.';
    tone = 'gray';
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {SIZES.map(size => (
          <DiagramButton key={size} active={size === n} onClick={() => resize(size)}>
            {size} × {size}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        <DiagramButton
          active={mode === 'hand'}
          onClick={() => {
            setMode('hand');
            setAuto(false);
          }}
        >
          редя сам
        </DiagramButton>
        <DiagramButton active={mode === 'search'} onClick={() => setMode('search')}>
          компютърът търси
        </DiagramButton>
      </Buttons>

      <div className="mt-3 flex justify-center">
        <div className="grid select-none overflow-hidden rounded border-2 border-gray-500" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 2.4rem))` }}>
          {Array.from({ length: n * n }, (_, k) => {
            const r = Math.floor(k / n);
            const c = k % n;
            const dark = (r + c) % 2 === 1;
            const queen = has.has(k);
            const bad = queen && hit.has(k);
            const under = !queen && hit.has(k);
            const cls = bad
              ? 'bg-rose-300 dark:bg-rose-500/50'
              : queen
                ? 'bg-lime-300 dark:bg-lime-500/50'
                : under
                  ? dark
                    ? 'bg-amber-300/80 dark:bg-amber-500/35'
                    : 'bg-amber-100 dark:bg-amber-500/20'
                  : dark
                    ? 'bg-gray-300 dark:bg-gray-600'
                    : 'bg-white dark:bg-gray-900';
            return (
              <button
                key={k}
                type="button"
                disabled={mode === 'search'}
                aria-label={`ред ${r + 1}, колона ${c + 1}${queen ? ': царица' : under ? ': под удар' : ''}`}
                onClick={() => setHand(h => (h.includes(k) ? h.filter(x => x !== k) : [...h, k]))}
                className={`flex aspect-square items-center justify-center text-xl leading-none text-gray-900 dark:text-gray-100 ${cls}`}
              >
                {queen ? '♛' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'search' ? (
        <>
          <div className="mt-3">
            <Readout
              items={[
                { label: 'поставяния', value: s.placed },
                { label: 'връщания', value: s.backs },
                { label: 'решения', value: s.solutions, tone: 'emerald' },
              ]}
            />
          </div>
          <Buttons>
            <DiagramButton onClick={() => run(() => true)}>стъпка</DiagramButton>
            <DiagramButton
              active={auto}
              onClick={() => {
                // от намерено решение първо правим крачка, иначе веднага бихме спрели пак
                if (!auto && s.atSolution) setS(queensStep(s));
                setAuto(a => !a && !s.done);
              }}
            >
              {auto ? 'спри' : 'пусни'}
            </DiagramButton>
            <DiagramButton onClick={() => run(x => x.atSolution)}>{s.atSolution ? 'търси нататък' : 'до решение'}</DiagramButton>
          </Buttons>
          <Buttons>
            <DiagramButton onClick={() => run(() => false)}>намери всички</DiagramButton>
            <DiagramButton
              onClick={() => {
                setAuto(false);
                setS(queensStart(n));
              }}
            >
              отначало
            </DiagramButton>
          </Buttons>
        </>
      ) : (
        <>
          <div className="mt-3">
            <Readout
              items={[
                { label: 'царици', value: `${hand.length} от ${n}` },
                { label: 'свободни полета', value: n * n - new Set([...has, ...hit]).size },
              ]}
            />
          </div>
          <Buttons>
            <DiagramButton onClick={() => setHand([])}>изчисти</DiagramButton>
          </Buttons>
        </>
      )}
      <Note tone={tone}>{note}</Note>
    </div>
  );
}

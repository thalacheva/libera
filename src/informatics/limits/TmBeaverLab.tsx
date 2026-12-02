import { useEffect, useMemo, useRef, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { BEAVER5, BEAVERS, beaverHistory, fastAdvance, fastStart, type FastRun } from './tmMachine';

const W = 340;
const fmt = (v: number) => v.toLocaleString('bg-BG').replace(/\s/g, ' ');
const letter = (s: number) => (s < 0 ? 'стоп' : 'ABCDE'[s]);

function RuleTable({ spec }: { spec: string[] }) {
  const n = spec.length / 2;
  return (
    <div className="mx-auto mt-3 max-w-xs overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="w-full border-collapse text-center font-mono text-xs sm:text-sm">
        <thead>
          <tr>
            <th className="bg-gray-50 px-2 py-1 dark:bg-gray-900/60"> </th>
            <th className="bg-gray-50 px-2 py-1 dark:bg-gray-900/60">чете 0</th>
            <th className="bg-gray-50 px-2 py-1 dark:bg-gray-900/60">чете 1</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: n }, (_, s) => (
            <tr key={s} className="border-t border-gray-100 dark:border-gray-700">
              <td className="px-2 py-1 font-bold text-gray-900 dark:text-gray-100">{letter(s)}</td>
              {[0, 1].map(b => {
                const r = spec[s * 2 + b];
                return (
                  <td key={b} className="whitespace-nowrap px-2 py-1 text-gray-900 dark:text-gray-100">
                    {r[0]} {r[1] === 'R' ? '→' : '←'} {r[2] === 'H' ? 'стоп' : r[2]}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Шампионът с пет състояния: само броячи, защото стъпките са 47 милиона. */
function BeaverFive() {
  const run = useRef<FastRun>(fastStart());
  const [view, setView] = useState({ steps: 0, ones: 0, done: false });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      fastAdvance(run.current, BEAVER5.spec, 800000);
      const done = run.current.state < 0;
      setView({ steps: run.current.steps, ones: run.current.ones, done });
      if (done) setPlaying(false);
    }, 40);
    return () => clearInterval(t);
  }, [playing]);

  const reset = () => {
    run.current = fastStart();
    setView({ steps: 0, ones: 0, done: false });
    setPlaying(false);
  };
  const share = Math.min(100, (view.steps / BEAVER5.steps) * 100);

  return (
    <>
      <RuleTable spec={BEAVER5.spec} />
      <div className="mx-auto mt-4 h-3 max-w-md overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        <div className="h-full bg-lime-500" style={{ width: `${share}%` }} />
      </div>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'стъпки', value: fmt(view.steps) },
            { label: 'единици', value: fmt(view.ones) },
          ]}
        />
      </div>
      <Buttons>
        <DiagramButton active={playing} onClick={() => !view.done && setPlaying(!playing)}>
          {playing ? 'пауза' : 'пусни'}
        </DiagramButton>
        <DiagramButton onClick={reset}>отначало</DiagramButton>
      </Buttons>
      <Note tone={view.done ? 'emerald' : 'amber'}>
        {view.done
          ? `Спря – след ${fmt(view.steps)} стъпки, с ${fmt(view.ones)} единици върху ${fmt(BEAVER5.cells)} клетки от лентата. Десет реда правила, а нито един човек не би я проследил на ръка.`
          : view.steps === 0
            ? 'Таблицата има само десет клетки. Пусни машината – телефонът ти прави милиони стъпки в секунда. Ще спре ли?'
            : 'Работи… Докато гледаш брояча, не можеш да знаеш дали някога ще спре. Точно това е трудността.'}
      </Note>
    </>
  );
}

/** Старателните бобри: шампионите с 1–4 състояния стъпка по стъпка с диаграма време–лента, а петият – само с броячи. */
export default function TmBeaverLab() {
  const [n, setN] = useState(2);
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);

  const beaver = BEAVERS.find(b => b.n === n);
  const history = useMemo(() => (beaver ? beaverHistory(beaver.spec) : null), [beaver]);
  const last = history ? history.frames.length - 1 : 0;

  useEffect(() => {
    if (!playing || !history || k >= last) return;
    const t = setInterval(() => setK(v => Math.min(last, v + 1)), n === 4 ? 70 : 350);
    return () => clearInterval(t);
  }, [playing, history, k, last, n]);

  const choose = (v: number) => {
    setN(v);
    setK(0);
    setPlaying(false);
  };

  const cols = history ? history.hi - history.lo + 1 : 1;
  const cell = Math.min(22, W / cols);
  const row = history ? Math.min(14, 330 / (last + 1)) : 10;
  const left = (W - cols * cell) / 2;
  const frame = history ? history.frames[k] : null;
  const ones = frame ? frame.tape.reduce((s, v) => s + v, 0) : 0;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {[1, 2, 3, 4, 5].map(v => (
          <DiagramButton key={v} active={v === n} onClick={() => choose(v)}>
            {v} {v === 1 ? 'състояние' : 'състояния'}
          </DiagramButton>
        ))}
      </Buttons>

      {n === 5 || !beaver || !history || !frame ? (
        <BeaverFive />
      ) : (
        <>
          <RuleTable spec={beaver.spec} />
          <svg viewBox={`0 0 ${W} ${(last + 1) * row + 6}`} className="mx-auto mt-3 block w-full max-w-md select-none" role="img" aria-label="Диаграма време–лента: всеки ред е лентата след една стъпка">
            {history.frames.slice(0, k + 1).map((f, t) => (
              <g key={t}>
                {f.tape.map((v, i) => (
                  <rect
                    key={i}
                    x={left + i * cell}
                    y={3 + t * row}
                    width={cell - 0.6}
                    height={row - 0.6}
                    className={v ? 'fill-lime-500' : 'fill-gray-100 dark:fill-gray-700/60'}
                  />
                ))}
                <rect x={left + f.head * cell} y={3 + t * row} width={cell - 0.6} height={row - 0.6} className="fill-none stroke-rose-500" strokeWidth={row < 6 ? 1 : 1.8} />
              </g>
            ))}
          </svg>
          <p className="text-center text-xs text-gray-500 dark:text-gray-400">всеки ред е лентата след поредната стъпка; зелено – единица, червена рамка – главата</p>

          <div className="mt-3">
            <Readout
              items={[
                { label: 'стъпка', value: `${k} от ${beaver.steps}` },
                { label: 'единици', value: ones },
                { label: 'състояние', value: letter(frame.state) },
              ]}
            />
          </div>
          <Buttons>
            <DiagramButton onClick={() => setK(Math.min(last, k + 1))}>стъпка</DiagramButton>
            <DiagramButton active={playing && k < last} onClick={() => setPlaying(!playing)}>
              {playing && k < last ? 'пауза' : 'пусни'}
            </DiagramButton>
            <DiagramButton onClick={() => setK(last)}>до края</DiagramButton>
            <DiagramButton onClick={() => choose(n)}>отначало</DiagramButton>
          </Buttons>
          <Note tone={k === last ? 'emerald' : 'amber'}>
            {k === last
              ? `Спря след ${beaver.steps} ${beaver.steps === 1 ? 'стъпка' : 'стъпки'} с ${beaver.ones} ${beaver.ones === 1 ? 'единица' : 'единици'}. Никоя машина с ${n} ${n === 1 ? 'състояние' : 'състояния'}, която спира, не работи по-дълго. ${beaver.note}`
              : 'Лентата започва празна (само нули). Машината трябва да работи колкото може по-дълго – и накрая да спре.'}
          </Note>
        </>
      )}
    </div>
  );
}

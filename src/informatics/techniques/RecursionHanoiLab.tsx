import { useEffect, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { hanoiMoves, pegName } from './recursionSteps';

const W = 340;
const H = 170;
const PEG_X = [62, 170, 278];
const BASE = 150;
const DISK_H = 16;
const COLORS = ['fill-rose-400', 'fill-amber-400', 'fill-lime-500', 'fill-sky-400', 'fill-violet-400', 'fill-fuchsia-400'];

const start = (n: number): number[][] => [Array.from({ length: n }, (_, i) => n - i), [], []];

const apply = (state: number[][], from: number, to: number) => {
  const next = state.map(p => p.slice());
  next[to].push(next[from].pop()!);
  return next;
};

/** Ханойски кули: ученикът мести дисковете сам или гледа рекурсивното решение ход по ход. */
export default function RecursionHanoiLab() {
  const [n, setN] = useState(3);
  const [pegs, setPegs] = useState<number[][]>(() => start(3));
  const [picked, setPicked] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [warn, setWarn] = useState<string | null>(null);
  // режим „решение“: колко хода от най-късото решение са изиграни
  const [demo, setDemo] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const solution = hanoiMoves(n);
  const best = 2 ** n - 1;
  const solved = pegs[2].length === n;

  const reset = (count = n) => {
    setN(count);
    setPegs(start(count));
    setPicked(null);
    setMoves(0);
    setWarn(null);
    setDemo(null);
    setPlaying(false);
  };

  const click = (i: number) => {
    if (demo !== null || solved) return;
    if (picked === null) {
      if (pegs[i].length === 0) return;
      setPicked(i);
      setWarn(null);
      return;
    }
    if (picked === i) {
      setPicked(null);
      return;
    }
    const disk = pegs[picked][pegs[picked].length - 1];
    const top = pegs[i][pegs[i].length - 1];
    if (top !== undefined && top < disk) {
      setWarn(`Диск ${disk} не може да легне върху по-малкия диск ${top}.`);
      setPicked(null);
      return;
    }
    setPegs(apply(pegs, picked, i));
    setMoves(moves + 1);
    setPicked(null);
    setWarn(null);
  };

  const demoStep = () => {
    const k = demo ?? 0;
    const state = demo === null ? start(n) : pegs;
    if (k >= solution.length) return;
    setPegs(apply(state, solution[k].from, solution[k].to));
    setDemo(k + 1);
    setMoves(k + 1);
    setPicked(null);
    setWarn(null);
  };

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(
      () => {
        const k = demo ?? 0;
        const all = hanoiMoves(n);
        if (k >= all.length) {
          setPlaying(false);
          return;
        }
        setPegs(apply(demo === null ? start(n) : pegs, all[k].from, all[k].to));
        setDemo(k + 1);
        setMoves(k + 1);
        setPicked(null);
        setWarn(null);
        if (k + 1 >= all.length) setPlaying(false);
      },
      n > 4 ? 260 : 520
    );
    return () => clearTimeout(id);
  }, [playing, demo, n, pegs]);

  const last = demo !== null && demo > 0 ? solution[demo - 1] : null;
  const maxW = 92;
  const diskW = (d: number) => 26 + ((maxW - 26) * (d - 1)) / Math.max(1, n - 1);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-xl select-none" role="img" aria-label="Три стълба с дискове">
        <rect x={10} y={BASE} width={W - 20} height={6} rx={3} className="fill-gray-400 dark:fill-gray-500" />
        {PEG_X.map((x, i) => (
          <g key={i} onClick={() => click(i)} className={demo === null && !solved ? 'cursor-pointer' : ''}>
            <rect x={x - 52} y={8} width={104} height={BASE + 4} rx={8} className={picked === i ? 'fill-lime-100 dark:fill-lime-500/15' : 'fill-transparent'} />
            <rect x={x - 3} y={34} width={6} height={BASE - 34} rx={3} className="fill-gray-400 dark:fill-gray-500" />
            <text x={x} y={H - 2} fontSize="12" textAnchor="middle" className="fill-gray-600 dark:fill-gray-300 font-bold">
              {pegName(i)}
            </text>
            {pegs[i].map((d, level) => {
              const lifted = picked === i && level === pegs[i].length - 1;
              return (
                <g key={d}>
                  <rect
                    x={x - diskW(d) / 2}
                    y={(lifted ? 12 : BASE - (level + 1) * DISK_H) + 1}
                    width={diskW(d)}
                    height={DISK_H - 2}
                    rx={6}
                    className={`${COLORS[(d - 1) % COLORS.length]} ${last && last.disk === d ? 'stroke-gray-900 dark:stroke-white' : 'stroke-black/20'}`}
                    strokeWidth={last && last.disk === d ? 2 : 1}
                  />
                  <text x={x} y={(lifted ? 12 : BASE - (level + 1) * DISK_H) + 12} fontSize="10" textAnchor="middle" className="fill-gray-900 font-bold pointer-events-none">
                    {d}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>

      <Buttons>
        {PEG_X.map((_, i) => (
          <DiagramButton key={i} active={picked === i} onClick={() => click(i)}>
            стълб {pegName(i)}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {[3, 4, 5, 6].map(c => (
          <DiagramButton key={c} active={c === n} onClick={() => reset(c)}>
            {c} диска
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        <DiagramButton onClick={() => reset()}>отначало</DiagramButton>
        <DiagramButton
          onClick={() => {
            setPlaying(false);
            demoStep();
          }}
        >
          ход от решението
        </DiagramButton>
        <DiagramButton
          active={playing}
          onClick={() => {
            if (demo !== null && demo >= solution.length) return;
            setPlaying(!playing);
          }}
        >
          {playing ? 'спри' : 'покажи решението'}
        </DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'ходове', value: moves },
            { label: 'най-малко', value: `2^${n} − 1 = ${best}` },
          ]}
        />
      </div>
      <Note tone={warn ? 'rose' : solved ? (moves === best ? 'emerald' : 'amber') : 'emerald'}>
        {warn ??
          (solved
            ? moves === best
              ? `Готово за ${moves} хода – по-малко не може.`
              : `Готово за ${moves} хода. Най-късото решение има ${best}.`
            : demo !== null && last
              ? `Ход ${demo}: диск ${last.disk} от ${pegName(last.from)} на ${pegName(last.to)} – това е ходът на извикването ${last.call}.`
              : picked !== null
                ? `Избран е стълб ${pegName(picked)}. Докосни стълба, на който да отиде горният му диск.`
                : 'Премести кулата от А на В. Докосни стълб, за да вдигнеш горния му диск, после – стълба, на който да го сложиш.')}
      </Note>
    </div>
  );
}

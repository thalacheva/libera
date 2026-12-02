import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { LIFE_H, LIFE_PRESETS, LIFE_W, lifeCells, lifeEmpty, lifeFrom, lifeStep, lifeToggle, type Life } from './tmMachine';

const S = 10;
const preset = (id: string) => LIFE_PRESETS.find(p => p.id === id)!;
const build = (id: string): Life => {
  const p = preset(id);
  return lifeFrom(p.cells, p.dx, p.dy);
};

/** Играта „Живот“: поле 38 × 24, клетките се включват с докосване; готови фигури – планер, оръдие, мигачи, R-пентомино. */
export default function TmLifeLab() {
  const [id, setId] = useState<string | null>('glider');
  const [grid, setGrid] = useState<Life>(() => build('glider'));
  const [gen, setGen] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setGrid(g => lifeStep(g));
      setGen(v => v + 1);
    }, 110);
    return () => clearInterval(t);
  }, [playing]);

  const cells = useMemo(() => lifeCells(grid), [grid]);

  const load = (next: string) => {
    setId(next);
    setGrid(build(next));
    setGen(0);
    setPlaying(false);
  };
  const clear = () => {
    setId(null);
    setGrid(lifeEmpty());
    setGen(0);
    setPlaying(false);
  };
  const step = () => {
    setGrid(lifeStep(grid));
    setGen(gen + 1);
  };
  const tap = (e: MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) / box.width) * LIFE_W);
    const y = Math.floor(((e.clientY - box.top) / box.height) * LIFE_H);
    if (x < 0 || y < 0 || x >= LIFE_W || y >= LIFE_H) return;
    setGrid(lifeToggle(grid, x, y));
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {LIFE_PRESETS.map(p => (
          <DiagramButton key={p.id} active={p.id === id} onClick={() => load(p.id)}>
            {p.name}
          </DiagramButton>
        ))}
        <DiagramButton onClick={clear}>празно поле</DiagramButton>
      </Buttons>

      <svg
        viewBox={`0 0 ${LIFE_W * S} ${LIFE_H * S}`}
        onClick={tap}
        className="mx-auto mt-3 block w-full max-w-xl cursor-pointer select-none rounded border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
        role="img"
        aria-label="Полето на играта „Живот“"
      >
        {Array.from({ length: LIFE_W - 1 }, (_, i) => (
          <line key={`v${i}`} x1={(i + 1) * S} y1={0} x2={(i + 1) * S} y2={LIFE_H * S} className="stroke-gray-200 dark:stroke-gray-800" strokeWidth="0.5" />
        ))}
        {Array.from({ length: LIFE_H - 1 }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={(i + 1) * S} x2={LIFE_W * S} y2={(i + 1) * S} className="stroke-gray-200 dark:stroke-gray-800" strokeWidth="0.5" />
        ))}
        {cells.map(([x, y]) => (
          <rect key={`${x},${y}`} x={x * S + 0.6} y={y * S + 0.6} width={S - 1.2} height={S - 1.2} rx="1.5" className="fill-lime-600 dark:fill-lime-400" />
        ))}
      </svg>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'поколение', value: gen },
            { label: 'живи клетки', value: cells.length },
          ]}
        />
      </div>
      <Buttons>
        <DiagramButton onClick={step}>стъпка</DiagramButton>
        <DiagramButton active={playing} onClick={() => setPlaying(!playing)}>
          {playing ? 'пауза' : 'пусни'}
        </DiagramButton>
        {id && <DiagramButton onClick={() => load(id)}>отначало</DiagramButton>}
      </Buttons>
      <Note tone="amber">
        {id ? preset(id).note : 'Докосвай клетките, за да ги съживиш или угасиш, и пусни. Опитай три клетки в редица, после четири, после пет.'}
      </Note>
      <p className="mt-1 text-center text-xs text-gray-500 dark:text-gray-400">
        Правилата: мъртва клетка с точно 3 живи съседи се ражда; жива клетка с 2 или 3 живи съседи оцелява; всички други умират или остават мъртви.
      </p>
    </div>
  );
}

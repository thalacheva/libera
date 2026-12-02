import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { countSets, forestHeight, ufFind, ufUnion } from './mstSteps';

const N = 8;
const W = 340;
const STEP = 30;
const fresh = () => Array.from({ length: N }, (_, i) => i);

type State = { parent: number[]; size: number[]; hops: number; note: string; path: number[] };
const START: State = { parent: fresh(), size: Array(N).fill(1), hops: 0, note: '', path: [] };

const FILL: Record<'plain' | 'path' | 'root', string> = {
  plain: 'fill-white stroke-gray-400 dark:fill-gray-900 dark:stroke-gray-500',
  path: 'fill-amber-100 stroke-amber-500 dark:fill-amber-500/25',
  root: 'fill-emerald-100 stroke-emerald-500 dark:fill-emerald-500/25',
};

/** Места на елементите: всяко множество е дърво с корена най-горе; листата делят ширината поравно. */
function layout(parent: number[]) {
  const kids: number[][] = Array.from({ length: N }, () => []);
  parent.forEach((p, x) => {
    if (p !== x) kids[p].push(x);
  });
  const pos: { x: number; y: number }[] = Array(N);
  let slot = 0;
  const place = (x: number, depth: number) => {
    const from = slot;
    if (kids[x].length === 0) slot++;
    else for (const c of kids[x]) place(c, depth + 1);
    pos[x] = { x: (from + slot) / 2, y: 18 + depth * STEP };
  };
  parent.forEach((p, x) => {
    if (p === x) place(x, 0);
  });
  // листата делят ширината поравно, но не по-нарядко от през 60 единици – за да не се разпилее малка гора
  const gap = Math.min(W / slot, 60);
  const left = (W - gap * slot) / 2;
  for (const q of pos) q.x = left + q.x * gap;
  return { pos };
}

/** Непресичащи се множества: гора от дървета и масивът parent; union и find с и без двете подобрения. */
export default function MstUnionFindLab() {
  const [s, setS] = useState<State>(START);
  const [sel, setSel] = useState<number[]>([]);
  const [bySize, setBySize] = useState(false);
  const [compress, setCompress] = useState(false);

  const { pos } = layout(s.parent);
  const height = forestHeight(s.parent);
  const levels = Math.max(4, height + 1);

  const pick = (x: number) => setSel(sel.includes(x) ? sel.filter(v => v !== x) : sel.length >= 2 ? [x] : [...sel, x]);
  const doFind = () => {
    if (sel.length === 0) return;
    const x = sel[0];
    const r = ufFind(s.parent, x, compress);
    setS({
      ...s,
      parent: r.parent,
      hops: s.hops + r.hops,
      path: r.path,
      note: `find(${x}): ${r.path.join(' → ')} – коренът е ${r.root}, изминати указатели: ${r.hops}.${compress && r.hops > 1 ? ' Свиването закачи всички по пътя направо за корена.' : ''}`,
    });
  };
  const doUnion = () => {
    if (sel.length < 2) return;
    const [a, b] = sel;
    const r = ufUnion(s.parent, s.size, a, b, bySize, compress);
    setS({
      parent: r.parent,
      size: r.size,
      hops: s.hops + r.hops,
      path: [],
      note: r.merged
        ? `union(${a}, ${b}): корените са ${r.child} и ${r.top}. Закачаме ${r.child} под ${r.top}${bySize ? ' – по-малкото дърво под по-голямото' : ''}. Изминати указатели: ${r.hops}.`
        : `union(${a}, ${b}): двата елемента имат един и същ корен ${r.top} – вече са в едно множество. Нищо не се променя.`,
    });
    setSel([]);
  };
  const chain = () => {
    let st = { parent: fresh(), size: Array(N).fill(1) as number[] };
    let hops = 0;
    for (let i = 0; i + 1 < N; i++) {
      const r = ufUnion(st.parent, st.size, i, i + 1, bySize, compress);
      st = { parent: r.parent, size: r.size };
      hops += r.hops;
    }
    const h = forestHeight(st.parent);
    setS({ ...st, hops, path: [], note: `Изпълнени са union(0, 1), union(1, 2), …, union(6, 7). Височината е ${h}. ${h > 2 ? 'Получи се верига – избери 0 и натисни find.' : 'Дървото остана ниско.'}` });
    setSel([]);
  };
  const reset = () => {
    setS(START);
    setSel([]);
  };

  const marks: Record<number, CellMark | undefined> = {};
  s.path.forEach((x, i) => (marks[x] = i === s.path.length - 1 ? 'done' : 'compare'));
  for (const x of sel) marks[x] = 'active';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${W} ${levels * STEP + 8}`} className="mx-auto block w-full max-w-md select-none" role="img" aria-label="Множествата като гора от дървета">
        {s.parent.map((p, x) => (p === x ? null : <line key={`e${x}`} x1={pos[x].x} y1={pos[x].y} x2={pos[p].x} y2={pos[p].y} className="stroke-gray-400 dark:stroke-gray-500" strokeWidth="1.4" />))}
        {s.parent.map((_, x) => {
          const onPath = s.path.includes(x);
          const kind = onPath && s.path[s.path.length - 1] === x ? 'root' : onPath ? 'path' : 'plain';
          return (
            <g key={x} onClick={() => pick(x)} className="cursor-pointer">
              <circle cx={pos[x].x} cy={pos[x].y} r={12} className={sel.includes(x) ? 'fill-lime-200 stroke-lime-600 dark:fill-lime-500/30' : FILL[kind]} strokeWidth={sel.includes(x) ? 3 : 1.6} />
              <text x={pos[x].x} y={pos[x].y + 4} fontSize="12" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono font-bold pointer-events-none">
                {x}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">масивът parent – родителят на всеки елемент (коренът сочи себе си)</p>
      <ArrayView values={s.parent} marks={marks} />

      <Buttons>
        <DiagramButton onClick={doUnion}>{sel.length === 2 ? `union(${sel[0]}, ${sel[1]})` : 'union(a, b)'}</DiagramButton>
        <DiagramButton onClick={doFind}>{sel.length >= 1 ? `find(${sel[0]})` : 'find(x)'}</DiagramButton>
        <DiagramButton onClick={chain}>верига 0…7</DiagramButton>
        <DiagramButton onClick={reset}>отначало</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton active={bySize} onClick={() => setBySize(!bySize)}>
          обединяване по размер
        </DiagramButton>
        <DiagramButton active={compress} onClick={() => setCompress(!compress)}>
          свиване на пътя
        </DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'множества', value: countSets(s.parent) },
            { label: 'височина', value: height },
            { label: 'изминати указатели общо', value: s.hops },
          ]}
        />
      </div>
      <Note tone={s.note ? 'emerald' : 'amber'}>
        {s.note ||
          'Осем елемента, всеки сам в своето множество. Докосни два елемента и натисни union, за да слееш множествата им, или един елемент и find, за да намериш корена му. Пробвай „верига 0…7“ с изключени и с включени подобрения.'}
      </Note>
    </div>
  );
}

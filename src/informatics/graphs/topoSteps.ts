import type { CellMark } from '~/informatics/ArrayView';
import type { GraphEdge, GraphNode } from '~/informatics/GraphView';

/** Насочен граф за лабораториите: върхове с места в чертежа и ребра „a преди b“. */
export type Dag = { nodes: GraphNode[]; edges: GraphEdge[] };

/** Сутрешно обличане: 8 дрехи и 8 зависимости. */
export const DRESS: Dag = {
  nodes: [
    { id: 'A', x: 40, y: 92 },
    { id: 'B', x: 40, y: 26 },
    { id: 'C', x: 40, y: 172 },
    { id: 'D', x: 128, y: 92 },
    { id: 'E', x: 215, y: 112 },
    { id: 'F', x: 150, y: 26 },
    { id: 'G', x: 300, y: 152 },
    { id: 'H', x: 300, y: 52 },
  ],
  edges: [
    { a: 'A', b: 'D' },
    { a: 'B', b: 'F' },
    { a: 'D', b: 'F' },
    { a: 'D', b: 'E' },
    { a: 'C', b: 'E' },
    { a: 'C', b: 'G' },
    { a: 'E', b: 'G' },
    { a: 'G', b: 'H' },
  ],
};
export const DRESS_NAMES: Record<string, string> = {
  A: 'бельо',
  B: 'чорапи',
  C: 'риза',
  D: 'панталон',
  E: 'колан',
  F: 'обувки',
  G: 'яке',
  H: 'шал',
};
/** Реброто, което затваря цикъл E → G → H → E („шалът преди колана“). */
export const DRESS_CYCLE_EDGE: GraphEdge = { a: 'H', b: 'E' };

/** Палачинки: 6 стъпки, почти верига. */
export const RECIPE: Dag = {
  nodes: [
    { id: 'A', x: 40, y: 50 },
    { id: 'B', x: 40, y: 170 },
    { id: 'C', x: 130, y: 110 },
    { id: 'D', x: 130, y: 30 },
    { id: 'E', x: 220, y: 110 },
    { id: 'F', x: 300, y: 110 },
  ],
  edges: [
    { a: 'A', b: 'C' },
    { a: 'B', b: 'C' },
    { a: 'C', b: 'E' },
    { a: 'D', b: 'E' },
    { a: 'E', b: 'F' },
  ],
};
export const RECIPE_NAMES: Record<string, string> = {
  A: 'пресей брашното',
  B: 'разбий яйцата с млякото',
  C: 'смеси тестото',
  D: 'загрей тигана',
  E: 'изпечи палачинките',
  F: 'намажи със сладко',
};

/** Входната степен на всеки връх – колко ребра влизат в него. */
export function inDegrees(ids: string[], edges: GraphEdge[]) {
  const deg: Record<string, number> = {};
  for (const id of ids) deg[id] = 0;
  for (const e of edges) deg[e.b]++;
  return deg;
}

/** Върховете, които може да се вземат сега: още не са взети, а всичките им предшественици са. */
export function available(ids: string[], edges: GraphEdge[], done: string[]) {
  const taken = new Set(done);
  return ids.filter(id => !taken.has(id) && edges.every(e => e.b !== id || taken.has(e.a)));
}

/** Брой топологични редове, които започват с вече избраните върхове (динамично програмиране по подмножества). */
export function countOrders(ids: string[], edges: GraphEdge[], done: string[] = []) {
  const n = ids.length;
  const index = new Map(ids.map((id, i) => [id, i]));
  const need = ids.map(() => 0);
  for (const e of edges) need[index.get(e.b)!] |= 1 << index.get(e.a)!;
  const full = (1 << n) - 1;
  const memo = new Map<number, number>();
  const go = (mask: number): number => {
    if (mask === full) return 1;
    const known = memo.get(mask);
    if (known !== undefined) return known;
    let total = 0;
    for (let i = 0; i < n; i++) if (!(mask & (1 << i)) && (need[i] & mask) === need[i]) total += go(mask | (1 << i));
    memo.set(mask, total);
    return total;
  };
  let start = 0;
  for (const id of done) start |= 1 << index.get(id)!;
  return go(start);
}

export type KahnFrame = {
  indeg: Record<string, number>;
  queue: string[];
  order: string[];
  nodeMarks: Record<string, CellMark>;
  edgeMarks: Record<number, CellMark>;
  note: string;
  /** Опашката е празна, а има невзети върхове – в графа има цикъл. */
  stuck: boolean;
  done: boolean;
};

/** Алгоритъмът на Кан стъпка по стъпка: опашка от върховете с входна степен 0. */
export function kahnFrames(ids: string[], edges: GraphEdge[]): KahnFrame[] {
  const indeg = inDegrees(ids, edges);
  const queue = ids.filter(id => indeg[id] === 0);
  const order: string[] = [];
  const removed = new Set<number>();
  const frames: KahnFrame[] = [];
  const snap = (note: string, current: string | null, fresh: number[] = [], extra: Partial<KahnFrame> = {}) => {
    const nodeMarks: Record<string, CellMark> = {};
    for (const id of order) nodeMarks[id] = 'done';
    for (const id of queue) nodeMarks[id] = 'compare';
    if (current) nodeMarks[current] = 'active';
    const edgeMarks: Record<number, CellMark> = {};
    for (const i of removed) edgeMarks[i] = 'dim';
    for (const i of fresh) edgeMarks[i] = 'active';
    if (extra.stuck) for (const id of ids) if (!order.includes(id)) nodeMarks[id] = 'swap';
    frames.push({ indeg: { ...indeg }, queue: [...queue], order: [...order], nodeMarks, edgeMarks, note, stuck: false, done: false, ...extra });
  };
  snap(
    queue.length
      ? `Броим входните степени. С нула са ${queue.join(', ')} – те не чакат никого и влизат в опашката.`
      : 'Броим входните степени. Няма нито един връх с нула – опашката е празна още в началото.',
    null
  );
  while (queue.length) {
    const v = queue.shift()!;
    order.push(v);
    const out: number[] = [];
    const freed: string[] = [];
    edges.forEach((e, i) => {
      if (e.a !== v) return;
      out.push(i);
      indeg[e.b]--;
      if (indeg[e.b] === 0) freed.push(e.b);
    });
    queue.push(...freed);
    const targets = out.map(i => edges[i].b);
    snap(
      `Вадим ${v} от опашката и го записваме в реда. ` +
        (targets.length === 0
          ? 'От него не излизат ребра.'
          : (targets.length === 1 ? `Махаме реброто му към ${targets[0]} – входната степен на ${targets[0]} намалява с 1.` : `Махаме ребрата му към ${targets.join(', ')} – входните им степени намаляват с 1.`) +
(freed.length ? ` ${freed.join(', ')} ${freed.length === 1 ? 'стига' : 'стигат'} до нула и ${freed.length === 1 ? 'влиза' : 'влизат'} в опашката.` : ' Никой още не стига до нула.')),
      v,
      out
    );
    for (const i of out) removed.add(i);
  }
  if (order.length === ids.length) snap(`Опашката е празна и всички ${ids.length} върха са в реда: ${order.join(', ')}. Всяко ребро сочи от по-ранен към по-късен връх.`, null, [], { done: true });
  else {
    const left = ids.filter(id => !order.includes(id));
    snap(`Опашката е празна, а ${left.join(', ')} още чакат – всеки от тях има входна степен поне 1. Те се чакат взаимно: в графа има цикъл и топологичен ред няма.`, null, [], { stuck: true, done: true });
  }
  return frames;
}

export type DfsFrame = {
  /** 0 – бял (непосетен), 1 – сив (в стека), 2 – черен (завършен). */
  color: Record<string, 0 | 1 | 2>;
  stack: string[];
  /** Върховете по реда на излизане. */
  finished: string[];
  nodeMarks: Record<string, CellMark>;
  edgeMarks: Record<number, CellMark>;
  note: string;
  cycle: boolean;
  done: boolean;
};

/** Обхождане в дълбочина с три цвята: ред на излизане и откриване на обратно ребро. */
export function dfsFrames(ids: string[], edges: GraphEdge[]): DfsFrame[] {
  const color: Record<string, 0 | 1 | 2> = {};
  for (const id of ids) color[id] = 0;
  const stack: string[] = [];
  const finished: string[] = [];
  const tree = new Set<number>();
  const frames: DfsFrame[] = [];
  let found = false;
  const snap = (note: string, hot: number | null = null, bad = false, done = false) => {
    const nodeMarks: Record<string, CellMark> = {};
    for (const id of ids) if (color[id] === 1) nodeMarks[id] = 'compare';
    for (const id of finished) nodeMarks[id] = 'done';
    if (stack.length) nodeMarks[stack[stack.length - 1]] = 'active';
    const edgeMarks: Record<number, CellMark> = {};
    for (const i of tree) edgeMarks[i] = 'done';
    if (hot !== null) edgeMarks[hot] = bad ? 'swap' : 'active';
    frames.push({ color: { ...color }, stack: [...stack], finished: [...finished], nodeMarks, edgeMarks, note, cycle: bad, done });
  };
  const visit = (v: string) => {
    color[v] = 1;
    stack.push(v);
    snap(`Влизаме в ${v} – става сив. Сивите върхове са точно тези в стека: ${stack.join(' → ')}.`);
    for (let i = 0; i < edges.length && !found; i++) {
      const e = edges[i];
      if (e.a !== v) continue;
      if (color[e.b] === 0) {
        tree.add(i);
        visit(e.b);
      } else if (color[e.b] === 1) {
        found = true;
        const loop = stack.slice(stack.indexOf(e.b));
        snap(`Реброто ${v} → ${e.b} води към сив връх – той още е в стека. Това е обратно ребро и затваря цикъла ${loop.join(' → ')} → ${e.b}. Топологичен ред няма.`, i, true, true);
      } else {
        snap(`Реброто ${v} → ${e.b} води към черен връх – той вече е завършен и ще стои след ${v} в реда. Нищо за правене.`, i);
      }
    }
    if (found) return;
    stack.pop();
    color[v] = 2;
    finished.push(v);
    snap(`Всички ребра от ${v} са разгледани – излизаме. ${v} става черен с номер на излизане ${finished.length}.`);
  };
  snap('Всички върхове са бели. Тръгваме от първия по азбучен ред.');
  for (const id of ids) {
    if (found) break;
    if (color[id] === 0) visit(id);
  }
  if (!found) snap(`Всички върхове са черни. Обърнатият ред на излизане е топологичен ред: ${[...finished].reverse().join(', ')}.`, null, false, true);
  return frames;
}

/** Един топологичен ред по Кан (за пресмятанията); null при цикъл. */
export function topoOrder(ids: string[], edges: GraphEdge[]) {
  const indeg = inDegrees(ids, edges);
  const queue = ids.filter(id => indeg[id] === 0);
  const order: string[] = [];
  while (queue.length) {
    const v = queue.shift()!;
    order.push(v);
    for (const e of edges) if (e.a === v && --indeg[e.b] === 0) queue.push(e.b);
  }
  return order.length === ids.length ? order : null;
}

/** Лексикографски най-малкият топологичен ред: от свободните върхове винаги вземаме най-малкия. */
export function smallestOrder(ids: string[], edges: GraphEdge[]) {
  const done: string[] = [];
  for (;;) {
    const free = available(ids, edges, done).sort();
    if (free.length === 0) break;
    done.push(free[0]);
  }
  return done;
}

/** Брой върхове в най-дългата верига – толкова „слоя“ (семестри, кръгове) са нужни най-малко. */
export function longestChain(ids: string[], edges: GraphEdge[]) {
  const order = topoOrder(ids, edges) ?? [];
  const level: Record<string, number> = {};
  for (const v of order) level[v] = 1 + Math.max(0, ...edges.filter(e => e.b === v).map(e => level[e.a]));
  return { level, length: Math.max(0, ...Object.values(level)) };
}

export type Schedule = {
  /** Най-ранно начало и край. */
  es: Record<string, number>;
  ef: Record<string, number>;
  /** Най-късно начало, при което проектът не се бави. */
  ls: Record<string, number>;
  slack: Record<string, number>;
  total: number;
};

/** План на проект: дейностите са върхове с продължителност, ребрата са „първо a, после b“. */
export function schedule(ids: string[], edges: GraphEdge[], dur: Record<string, number>): Schedule {
  const order = topoOrder(ids, edges) ?? [];
  const es: Record<string, number> = {};
  const ef: Record<string, number> = {};
  for (const v of order) {
    es[v] = Math.max(0, ...edges.filter(e => e.b === v).map(e => ef[e.a]));
    ef[v] = es[v] + dur[v];
  }
  const total = Math.max(0, ...Object.values(ef));
  const ls: Record<string, number> = {};
  const slack: Record<string, number> = {};
  for (const v of [...order].reverse()) {
    const lf = Math.min(total, ...edges.filter(e => e.a === v).map(e => ls[e.b]));
    ls[v] = lf - dur[v];
    slack[v] = ls[v] - es[v];
  }
  return { es, ef, ls, slack, total };
}

/** Ремонт на стая: 8 дейности. */
export const PROJECT: Dag = {
  nodes: [
    { id: 'A', x: 28, y: 112 },
    { id: 'B', x: 102, y: 122 },
    { id: 'C', x: 186, y: 72 },
    { id: 'D', x: 186, y: 134 },
    { id: 'E', x: 186, y: 194 },
    { id: 'F', x: 258, y: 164 },
    { id: 'G', x: 314, y: 88 },
    { id: 'H', x: 118, y: 28 },
  ],
  edges: [
    { a: 'A', b: 'B' },
    { a: 'A', b: 'H' },
    { a: 'B', b: 'C' },
    { a: 'B', b: 'D' },
    { a: 'B', b: 'E' },
    { a: 'D', b: 'F' },
    { a: 'E', b: 'F' },
    { a: 'C', b: 'G' },
    { a: 'F', b: 'G' },
    { a: 'H', b: 'G' },
  ],
};
export const PROJECT_NAMES: Record<string, string> = {
  A: 'изнасяне на мебелите',
  B: 'сваляне на старите тапети',
  C: 'нови контакти',
  D: 'шпакловка',
  E: 'смяна на прозореца',
  F: 'боядисване',
  G: 'внасяне и подреждане',
  H: 'поръчка на новите мебели',
};
export const PROJECT_DAYS: Record<string, number> = { A: 1, B: 2, C: 2, D: 3, E: 1, F: 2, G: 1, H: 5 };

import type { GraphEdge, GraphNode } from '~/informatics/GraphView';

/** Претеглено ребро – теглото е задължително. */
export type WEdge = GraphEdge & { w: number };

/** Графът от лабораториите за Крускал и Прим: 8 върха, 13 ребра с различни тегла; най-евтиното дърво тежи 34. */
export const MST_NODES: GraphNode[] = [
  { id: 'A', x: 40, y: 45 },
  { id: 'B', x: 130, y: 28 },
  { id: 'C', x: 225, y: 40 },
  { id: 'D', x: 305, y: 85 },
  { id: 'E', x: 55, y: 150 },
  { id: 'F', x: 150, y: 112 },
  { id: 'G', x: 240, y: 150 },
  { id: 'H', x: 140, y: 192 },
];
export const MST_EDGES: WEdge[] = [
  { a: 'A', b: 'B', w: 4 },
  { a: 'A', b: 'E', w: 10 },
  { a: 'A', b: 'F', w: 5 },
  { a: 'B', b: 'C', w: 7 },
  { a: 'B', b: 'F', w: 3 },
  { a: 'C', b: 'D', w: 9 },
  { a: 'C', b: 'F', w: 13 },
  { a: 'C', b: 'G', w: 6 },
  { a: 'D', b: 'G', w: 8 },
  { a: 'E', b: 'F', w: 11 },
  { a: 'E', b: 'H', w: 2 },
  { a: 'F', b: 'G', w: 1 },
  { a: 'F', b: 'H', w: 12 },
];

/** Седемте села от лабораторията „опитай сам“: най-евтината мрежа струва 36. */
export const VILLAGE_NODES: GraphNode[] = [
  { id: 'A', x: 45, y: 40 },
  { id: 'B', x: 170, y: 28 },
  { id: 'C', x: 295, y: 55 },
  { id: 'D', x: 55, y: 150 },
  { id: 'E', x: 175, y: 112 },
  { id: 'F', x: 290, y: 160 },
  { id: 'G', x: 170, y: 195 },
];
export const VILLAGE_EDGES: WEdge[] = [
  { a: 'A', b: 'B', w: 9 },
  { a: 'A', b: 'D', w: 5 },
  { a: 'A', b: 'E', w: 6 },
  { a: 'B', b: 'C', w: 10 },
  { a: 'B', b: 'E', w: 8 },
  { a: 'C', b: 'E', w: 11 },
  { a: 'C', b: 'F', w: 4 },
  { a: 'D', b: 'E', w: 7 },
  { a: 'D', b: 'G', w: 13 },
  { a: 'E', b: 'F', w: 12 },
  { a: 'E', b: 'G', w: 3 },
  { a: 'F', b: 'G', w: 14 },
];

// ---------- Непресичащи се множества върху имена на върхове ----------

/** Малка структура „непресичащи се множества“ за имена на върхове (без оптимизации – графите са малки). */
export function makeSets(ids: string[]) {
  const parent = new Map(ids.map(id => [id, id]));
  const find = (x: string): string => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r)!;
    return r;
  };
  /** Слива множествата на a и b; връща false, ако вече са в едно. */
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return false;
    // представител става по-малкото по азбучен ред име – така цветовете в чертежа са устойчиви
    if (ra < rb) parent.set(rb, ra);
    else parent.set(ra, rb);
    return true;
  };
  return { find, union };
}

/** Редът, в който Крускал разглежда ребрата: по нарастващо тегло (номера в масива edges). */
export function sortedEdges(edges: WEdge[]) {
  return edges.map((_, i) => i).sort((i, j) => edges[i].w - edges[j].w || i - j);
}

/** Тегло и ребра на минималното покриващо дърво (Крускал). Графът трябва да е свързан. */
export function mst(ids: string[], edges: WEdge[]) {
  const sets = makeSets(ids);
  const picked: number[] = [];
  const rejected: number[] = [];
  let total = 0;
  for (const i of sortedEdges(edges)) {
    if (picked.length === ids.length - 1) break;
    if (sets.union(edges[i].a, edges[i].b)) {
      picked.push(i);
      total += edges[i].w;
    } else rejected.push(i);
  }
  return { total, picked, rejected };
}

// ---------- Крускал стъпка по стъпка ----------

export type KruskalFrame = {
  /** Колко ребра от подредения списък вече са разгледани. */
  seen: number;
  /** Реброто, разгледано в тази стъпка (номер в edges). */
  current: number | null;
  accepted: number[];
  rejected: number[];
  /** Представител на компонентата на всеки връх. */
  comp: Record<string, string>;
  total: number;
  done: boolean;
  note: string;
};

export function kruskalFrames(nodes: GraphNode[], edges: WEdge[]): KruskalFrame[] {
  const ids = nodes.map(n => n.id);
  const sets = makeSets(ids);
  const order = sortedEdges(edges);
  const comp = () => Object.fromEntries(ids.map(id => [id, sets.find(id)]));
  const accepted: number[] = [];
  const rejected: number[] = [];
  let total = 0;
  const frames: KruskalFrame[] = [
    { seen: 0, current: null, accepted: [], rejected: [], comp: comp(), total: 0, done: false, note: 'Ребрата са подредени по тегло. В началото всеки връх е сам в своя компонента. Натискай „стъпка“.' },
  ];
  for (let k = 0; k < order.length; k++) {
    const i = order[k];
    const e = edges[i];
    let note: string;
    if (sets.union(e.a, e.b)) {
      accepted.push(i);
      total += e.w;
      note = `${e.a}–${e.b} (${e.w}): краищата са в различни компоненти – приемаме го и компонентите се сливат.`;
    } else {
      rejected.push(i);
      note = `${e.a}–${e.b} (${e.w}): двата края вече са в една компонента – реброто би затворило цикъл. Пропускаме го.`;
    }
    const done = accepted.length === ids.length - 1;
    frames.push({
      seen: k + 1,
      current: i,
      accepted: [...accepted],
      rejected: [...rejected],
      comp: comp(),
      total,
      done,
      note: done ? `${note} Приети са ${accepted.length} ребра за ${ids.length} върха – дървото е готово с общо тегло ${total}. Останалите ребра не се гледат.` : note,
    });
    if (done) break;
  }
  return frames;
}

// ---------- Прим стъпка по стъпка ----------

export type PrimFrame = {
  inTree: string[];
  treeEdges: number[];
  /** Ребрата през разреза: единият край е в дървото, другият – не. */
  frontier: number[];
  /** Най-лекото от тях – него ще добавим на следващата стъпка. */
  chosen: number | null;
  total: number;
  done: boolean;
  note: string;
};

export function primFrames(edges: WEdge[], start: string): PrimFrame[] {
  const inTree = [start];
  const treeEdges: number[] = [];
  let total = 0;
  const frames: PrimFrame[] = [];
  let last = `Започваме от ${start}.`;
  for (;;) {
    const inside = new Set(inTree);
    const frontier = edges.map((_, i) => i).filter(i => inside.has(edges[i].a) !== inside.has(edges[i].b));
    if (frontier.length === 0) {
      frames.push({ inTree: [...inTree], treeEdges: [...treeEdges], frontier, chosen: null, total, done: true, note: `${last} Всички върхове са в дървото – общо тегло ${total}.` });
      return frames;
    }
    const chosen = frontier.reduce((best, i) => (edges[i].w < edges[best].w ? i : best));
    const e = edges[chosen];
    const fresh = inside.has(e.a) ? e.b : e.a;
    frames.push({
      inTree: [...inTree],
      treeEdges: [...treeEdges],
      frontier,
      chosen,
      total,
      done: false,
      note: `${last} През границата минават ${frontier.length} ${frontier.length === 1 ? 'ребро' : 'ребра'} (в жълто). Най-лекото е ${e.a}–${e.b} (${e.w}).`,
    });
    inTree.push(fresh);
    treeEdges.push(chosen);
    total += e.w;
    last = `Добавихме ${fresh} с реброто ${e.a}–${e.b} (${e.w}).`;
  }
}

// ---------- Непресичащи се множества върху числа (лабораторията и тренажорът) ----------

/** Корен на x и пътят до него: [x, родител, …, корен]. */
export function rootPath(parent: number[], x: number) {
  const path = [x];
  while (parent[path[path.length - 1]] !== path[path.length - 1]) path.push(parent[path[path.length - 1]]);
  return path;
}

/** Височина на гората – най-дългият път от елемент до корена му, в ребра. */
export function forestHeight(parent: number[]) {
  return Math.max(...parent.map((_, x) => rootPath(parent, x).length - 1));
}

/** Брой множества – броят на корените. */
export function countSets(parent: number[]) {
  return parent.filter((p, x) => p === x).length;
}

/** find(x): връща новия масив parent (със свит път, ако compress), корена и броя изминати указатели. */
export function ufFind(parent: number[], x: number, compress: boolean) {
  const path = rootPath(parent, x);
  const root = path[path.length - 1];
  const next = [...parent];
  if (compress) for (const v of path) next[v] = root;
  return { parent: next, root, hops: path.length - 1, path };
}

/**
 * union(a, b): намира двата корена и закача единия под другия.
 * bySize – по-малкото дърво отива под по-голямото; иначе коренът на a винаги отива под корена на b.
 */
export function ufUnion(parent: number[], size: number[], a: number, b: number, bySize: boolean, compress: boolean) {
  const fa = ufFind(parent, a, compress);
  const fb = ufFind(fa.parent, b, compress);
  const next = [...fb.parent];
  const sizes = [...size];
  const hops = fa.hops + fb.hops;
  if (fa.root === fb.root) return { parent: next, size: sizes, hops, merged: false, child: fa.root, top: fb.root };
  let child = fa.root;
  let top = fb.root;
  if (bySize && sizes[child] > sizes[top]) [child, top] = [top, child];
  next[child] = top;
  sizes[top] += sizes[child];
  return { parent: next, size: sizes, hops, merged: true, child, top };
}

// ---------- Случайни графи за тренажора ----------

/** Свързан граф с n върха (A, B, …) и m ребра с различни тегла от 1 до maxW. */
export function randomWeighted(n: number, m: number, maxW: number, rnd: (lo: number, hi: number) => number) {
  const ids = Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
  const weights: number[] = [];
  while (weights.length < m) {
    const w = rnd(1, maxW);
    if (!weights.includes(w)) weights.push(w);
  }
  const edges: WEdge[] = [];
  const has = (a: string, b: string) => edges.some(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
  // случайно покриващо дърво, за да е графът свързан
  for (let i = 1; i < n; i++) edges.push({ a: ids[rnd(0, i - 1)], b: ids[i], w: weights[edges.length] });
  while (edges.length < m) {
    const i = rnd(0, n - 1);
    const j = rnd(0, n - 1);
    if (i === j || has(ids[i], ids[j])) continue;
    edges.push({ a: ids[Math.min(i, j)], b: ids[Math.max(i, j)], w: weights[edges.length] });
  }
  return { ids, edges };
}

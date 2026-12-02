import type { CellMark } from '~/informatics/ArrayView';
import type { GraphEdge, GraphNode } from '~/informatics/GraphView';

// ---------- Графът от урока ----------

/** Деветте върха на графа, върху който се сравняват двете обхождания. */
export const TRAV_NODES: GraphNode[] = [
  { id: 'A', x: 36, y: 40 },
  { id: 'B', x: 128, y: 26 },
  { id: 'C', x: 222, y: 34 },
  { id: 'D', x: 304, y: 70 },
  { id: 'E', x: 58, y: 118 },
  { id: 'F', x: 160, y: 104 },
  { id: 'G', x: 256, y: 136 },
  { id: 'H', x: 100, y: 192 },
  { id: 'I', x: 206, y: 192 },
];

export const TRAV_EDGES: GraphEdge[] = [
  { a: 'A', b: 'B' },
  { a: 'A', b: 'E' },
  { a: 'B', b: 'C' },
  { a: 'B', b: 'F' },
  { a: 'C', b: 'D' },
  { a: 'D', b: 'G' },
  { a: 'E', b: 'F' },
  { a: 'E', b: 'H' },
  { a: 'F', b: 'G' },
  { a: 'F', b: 'I' },
  { a: 'G', b: 'I' },
  { a: 'H', b: 'I' },
];

type Adj = Record<string, { to: string; edge: number }[]>;

/** Списък на съседите (по азбучен ред) с номера на реброто, което води до всеки. */
export function adjacency(ids: string[], edges: GraphEdge[]): Adj {
  const adj: Adj = {};
  for (const id of ids) adj[id] = [];
  edges.forEach((e, i) => {
    adj[e.a]?.push({ to: e.b, edge: i });
    adj[e.b]?.push({ to: e.a, edge: i });
  });
  for (const id of ids) adj[id].sort((p, q) => (p.to < q.to ? -1 : 1));
  return adj;
}

export type TravFrame = {
  nodeMarks: Record<string, CellMark>;
  edgeMarks: Record<number, CellMark>;
  /** Надпис под върха: разстояние (BFS) или времена „вход/изход“ (DFS). */
  tags: Record<string, string>;
  /** Съдържанието на опашката (BFS) или на стека (DFS) – началото/дъното е отляво. */
  store: string[];
  /** Върховете в реда, в който са посетени. */
  order: string[];
  /** Обратни ребра, намерени дотук (само при DFS). */
  back: number;
  note: string;
};

const list = (xs: string[]) => xs.join(', ');

/** Обхождане в ширина: един кадър за всеки изваден от опашката връх. */
export function bfsFrames(nodes: GraphNode[], edges: GraphEdge[], start: string): TravFrame[] {
  const ids = nodes.map(n => n.id);
  const adj = adjacency(ids, edges);
  const dist: Record<string, number> = { [start]: 0 };
  const nodeMarks: Record<string, CellMark> = { [start]: 'compare' };
  const edgeMarks: Record<number, CellMark> = {};
  const queue = [start];
  const order: string[] = [];
  const frames: TravFrame[] = [];
  const snap = (note: string) =>
    frames.push({
      nodeMarks: { ...nodeMarks },
      edgeMarks: { ...edgeMarks },
      tags: Object.fromEntries(Object.entries(dist).map(([k, v]) => [k, String(v)])),
      store: [...queue],
      order: [...order],
      back: 0,
      note,
    });
  snap(`Започваме от ${start}: отбелязваме го като открит, даваме му разстояние 0 и го слагаме в опашката.`);
  let prev: string | null = null;
  while (queue.length) {
    const v = queue.shift()!;
    if (prev) nodeMarks[prev] = 'done';
    nodeMarks[v] = 'active';
    order.push(v);
    const fresh: string[] = [];
    for (const { to, edge } of adj[v]) {
      if (dist[to] === undefined) {
        dist[to] = dist[v] + 1;
        nodeMarks[to] = 'compare';
        edgeMarks[edge] = 'done';
        queue.push(to);
        fresh.push(to);
      }
    }
    snap(
      fresh.length
        ? `Вадим ${v} от началото на опашката (разстояние ${dist[v]}). Неоткритите му съседи – ${list(fresh)} – получават разстояние ${dist[v] + 1} и застават в края.`
        : `Вадим ${v} (разстояние ${dist[v]}). Всичките му съседи вече са открити – нищо ново не влиза в опашката.`
    );
    prev = v;
  }
  if (prev) nodeMarks[prev] = 'done';
  edges.forEach((_, i) => {
    if (!edgeMarks[i]) edgeMarks[i] = 'dim';
  });
  const missed = ids.length - order.length;
  snap(
    `Опашката е празна – край. Ред на посещение: ${list(order)}. Зелените ребра са дървото на обхождането: по тях от всеки връх се стига до ${start} с най-малко ребра.` +
      (missed ? ` ${missed} ${missed === 1 ? 'връх остана неоткрит – той е' : 'върха останаха неоткрити – те са'} в друга компонента.` : '')
  );
  return frames;
}

/** Обхождане в дълбочина (рекурсивно): кадър при влизане, при всяко обратно ребро и при излизане. */
export function dfsFrames(nodes: GraphNode[], edges: GraphEdge[], start: string): TravFrame[] {
  const ids = nodes.map(n => n.id);
  const adj = adjacency(ids, edges);
  const tin: Record<string, number> = {};
  const tout: Record<string, number> = {};
  const nodeMarks: Record<string, CellMark> = {};
  const edgeMarks: Record<number, CellMark> = {};
  const stack: string[] = [];
  const order: string[] = [];
  const frames: TravFrame[] = [];
  let clock = 0;
  let back = 0;
  const snap = (note: string) =>
    frames.push({
      nodeMarks: { ...nodeMarks },
      edgeMarks: { ...edgeMarks },
      tags: Object.fromEntries(Object.keys(tin).map(k => [k, `${tin[k]}/${tout[k] ?? '…'}`])),
      store: [...stack],
      order: [...order],
      back,
      note,
    });
  const visit = (v: string, parentEdge: number, from: string | null) => {
    tin[v] = ++clock;
    if (from) nodeMarks[from] = 'compare';
    nodeMarks[v] = 'active';
    stack.push(v);
    order.push(v);
    snap(from ? `От ${from} отиваме в първия му непосетен съсед – ${v}. Време на влизане: ${tin[v]}.` : `Започваме от ${v}. Време на влизане: ${tin[v]}.`);
    for (const { to, edge } of adj[v]) {
      if (tin[to] === undefined) {
        edgeMarks[edge] = 'done';
        visit(to, edge, v);
        nodeMarks[v] = 'active';
      } else if (edge !== parentEdge && !edgeMarks[edge]) {
        edgeMarks[edge] = 'pivot';
        back++;
        snap(`От ${v} има ребро към ${to}, който вече е посетен и още е в стека. Това е обратно ребро – то затваря цикъл.`);
      }
    }
    tout[v] = ++clock;
    stack.pop();
    nodeMarks[v] = 'done';
    const up = stack[stack.length - 1];
    if (up) nodeMarks[up] = 'active';
    snap(up ? `${v} няма повече непосетени съседи. Време на излизане: ${tout[v]}. Връщаме се в ${up}.` : `Върнахме се в началото и ${v} няма повече непосетени съседи. Време на излизане: ${tout[v]}.`);
  };
  visit(start, -1, null);
  edges.forEach((_, i) => {
    if (!edgeMarks[i]) edgeMarks[i] = 'dim';
  });
  const missed = ids.length - order.length;
  snap(
    `Стекът е празен – край. Ред на посещение: ${list(order)}. Зелените ребра са дървото на обхождането, виолетовите – обратните ребра.` +
      (missed ? ` ${missed} ${missed === 1 ? 'връх остана непосетен – той е' : 'върха останаха непосетени – те са'} в друга компонента.` : '')
  );
  return frames;
}

// ---------- Компоненти, цикли и два цвята ----------

export type GraphInfo = {
  /** Номер на компонентата на всеки връх (от 0, по реда на първия ѝ връх). */
  comp: Record<string, number>;
  /** Брой върхове във всяка компонента. */
  sizes: number[];
  /** Страна (0 или 1) при оцветяването в два цвята с обхождане в ширина. */
  side: Record<string, 0 | 1>;
  /** Номерата на ребрата, чиито два края са получили един и същ цвят. */
  bad: number[];
  /** Ребра в повече спрямо гора: m − n + c. Ако е над 0, има цикъл. */
  extra: number;
};

/** Компоненти, проверка за цикъл и опит за оцветяване в два цвята – всичко с обхождане в ширина. */
export function analyse(ids: string[], edges: GraphEdge[]): GraphInfo {
  const adj = adjacency(ids, edges);
  const comp: Record<string, number> = {};
  const side: Record<string, 0 | 1> = {};
  const sizes: number[] = [];
  for (const s of ids) {
    if (comp[s] !== undefined) continue;
    const c = sizes.length;
    comp[s] = c;
    side[s] = 0;
    let size = 0;
    const queue = [s];
    while (queue.length) {
      const v = queue.shift()!;
      size++;
      for (const { to } of adj[v]) {
        if (comp[to] === undefined) {
          comp[to] = c;
          side[to] = side[v] === 0 ? 1 : 0;
          queue.push(to);
        }
      }
    }
    sizes.push(size);
  }
  const bad = edges.map((e, i) => (side[e.a] === side[e.b] ? i : -1)).filter(i => i >= 0);
  return { comp, sizes, side, bad, extra: edges.length - ids.length + sizes.length };
}

// ---------- Решетка ----------

const DIRS: [number, number][] = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

/** Съседите на клетка в решетка size × size (горе, дясно, долу, ляво), които не са стени. */
function gridNeighbours(size: number, walls: boolean[], cell: number) {
  const r = Math.floor(cell / size);
  const c = cell % size;
  const out: number[] = [];
  for (const [dr, dc] of DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
    if (!walls[nr * size + nc]) out.push(nr * size + nc);
  }
  return out;
}

/** Вълната на BFS в решетка: разстояние до всяка клетка (−1, ако е недостижима) и най-къс път до целта. */
export function gridBfs(size: number, walls: boolean[], start: number, goal: number) {
  const dist = Array<number>(size * size).fill(-1);
  const parent = Array<number>(size * size).fill(-1);
  dist[start] = 0;
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const v = queue[head];
    for (const w of gridNeighbours(size, walls, v)) {
      if (dist[w] < 0) {
        dist[w] = dist[v] + 1;
        parent[w] = v;
        queue.push(w);
      }
    }
  }
  const path: number[] = [];
  if (dist[goal] >= 0) for (let v = goal; v >= 0; v = parent[v]) path.unshift(v);
  return { dist, path, reached: queue.length };
}

/** Пътят, който намира обхождането в дълбочина (посоки: горе, дясно, долу, ляво) – някакъв път, не най-късият. */
export function gridDfsPath(size: number, walls: boolean[], start: number, goal: number): number[] {
  const seen = Array<boolean>(size * size).fill(false);
  const path: number[] = [];
  const go = (v: number): boolean => {
    seen[v] = true;
    path.push(v);
    if (v === goal) return true;
    for (const w of gridNeighbours(size, walls, v)) if (!seen[w] && go(w)) return true;
    path.pop();
    return false;
  };
  return go(start) ? path : [];
}

// ---------- Двете кани ----------

export type JugState = { a: number; b: number };
export type JugSearch = {
  /** dist[a][b] – най-малкият брой действия до състоянието (a, b); −1, ако е недостижимо. */
  dist: number[][];
  /** Най-късата поредица от действия до дадено състояние. */
  pathTo: (a: number, b: number) => { state: JugState; move: string }[];
  reachable: number;
  /** Най-далечното достижимо състояние – колко действия иска. */
  far: number;
};

/** BFS по състоянията на две кани с вместимост A и B литра; тръгва се от две празни кани. */
export function jugSearch(A: number, B: number): JugSearch {
  const dist = Array.from({ length: A + 1 }, () => Array<number>(B + 1).fill(-1));
  const from = new Map<string, { a: number; b: number; move: string }>();
  dist[0][0] = 0;
  const queue: JugState[] = [{ a: 0, b: 0 }];
  let far = 0;
  for (let head = 0; head < queue.length; head++) {
    const { a, b } = queue[head];
    const ab = Math.min(a, B - b);
    const ba = Math.min(b, A - a);
    const next: [number, number, string][] = [
      [A, b, `напълни малката (${A} л)`],
      [a, B, `напълни голямата (${B} л)`],
      [0, b, 'изпразни малката'],
      [a, 0, 'изпразни голямата'],
      [a - ab, b + ab, 'прелей от малката в голямата'],
      [a + ba, b - ba, 'прелей от голямата в малката'],
    ];
    for (const [na, nb, move] of next) {
      if (dist[na][nb] >= 0) continue;
      dist[na][nb] = dist[a][b] + 1;
      far = Math.max(far, dist[na][nb]);
      from.set(`${na},${nb}`, { a, b, move });
      queue.push({ a: na, b: nb });
    }
  }
  const pathTo = (a: number, b: number) => {
    const out: { state: JugState; move: string }[] = [];
    if (dist[a]?.[b] === undefined || dist[a][b] < 0) return out;
    let cur = { a, b };
    for (let prev = from.get(`${cur.a},${cur.b}`); prev; prev = from.get(`${cur.a},${cur.b}`)) {
      out.unshift({ state: cur, move: prev.move });
      cur = { a: prev.a, b: prev.b };
    }
    return out;
  };
  return { dist, pathTo, reachable: queue.length, far };
}

// ---------- Малки помощници за тренажора ----------

/** Брой свързани компоненти на граф с върхове 1…n и ребра двойки числа. */
export function countComponents(n: number, pairs: [number, number][]) {
  const ids = Array.from({ length: n }, (_, i) => String(i + 1));
  return analyse(
    ids,
    pairs.map(([a, b]) => ({ a: String(a), b: String(b) }))
  ).sizes.length;
}

/** Разстояния по брой ребра от връх s в граф с върхове 1…n; −1 за недостижимите. */
export function distances(n: number, pairs: [number, number][], s: number) {
  const dist = Array<number>(n + 1).fill(-1);
  dist[s] = 0;
  const queue = [s];
  for (let head = 0; head < queue.length; head++) {
    const v = queue[head];
    for (const [a, b] of pairs) {
      const w = a === v ? b : b === v ? a : 0;
      if (w && dist[w] < 0) {
        dist[w] = dist[v] + 1;
        queue.push(w);
      }
    }
  }
  return dist;
}

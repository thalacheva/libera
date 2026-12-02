import type { GraphEdge } from '~/informatics/GraphView';

/** „Безкрайност“ – до върха още не е намерен път. */
export const INF = Infinity;

/** Разстояние за показване: ∞ или число с истински минус. */
export const fmt = (d: number) => (d === INF ? '∞' : String(d).replace('-', '−'));

/** Съседите на всеки връх: [съсед, тегло, номер на реброто в edges]. */
export function adjacency(ids: string[], edges: GraphEdge[], directed: boolean) {
  const adj: Record<string, [string, number, number][]> = {};
  ids.forEach(id => (adj[id] = []));
  edges.forEach((e, i) => {
    adj[e.a].push([e.b, e.w ?? 1, i]);
    if (!directed) adj[e.b].push([e.a, e.w ?? 1, i]);
  });
  return adj;
}

// ---------- Дейкстра ----------

/** Запис в приоритетната опашка: разстояние и връх; stale – остарял (върхът вече има по-добро разстояние). */
export type QueueEntry = { d: number; id: string; stale: boolean };

export type DijkstraFrame = {
  dist: Record<string, number>;
  prev: Record<string, string | undefined>;
  /** Върховете с окончателно разстояние, в реда на излизане от опашката. */
  done: string[];
  /** Върхът, изваден на тази стъпка. */
  current: string | null;
  /** Ребрата, по които на тази стъпка е намерено по-добро разстояние. */
  improved: number[];
  /** Ребрата, които са проверени, но не са помогнали. */
  checked: number[];
  queue: QueueEntry[];
  relaxations: number;
  note: string;
};

/**
 * Алгоритъмът на Дейкстра с приоритетна опашка и „мързеливо“ изтриване, кадър по кадър.
 * Един кадър = един изваден запис: или остарял (прескача се), или връх, който става окончателен и отпуска ребрата си.
 */
export function dijkstraFrames(ids: string[], edges: GraphEdge[], start: string, directed = false): DijkstraFrame[] {
  const adj = adjacency(ids, edges, directed);
  const dist: Record<string, number> = {};
  const prev: Record<string, string | undefined> = {};
  ids.forEach(id => (dist[id] = INF));
  dist[start] = 0;
  const done: string[] = [];
  let queue: { d: number; id: string }[] = [{ d: 0, id: start }];
  let relaxations = 0;
  const frames: DijkstraFrame[] = [];
  const snap = (current: string | null, improved: number[], checked: number[], note: string) =>
    frames.push({
      dist: { ...dist },
      prev: { ...prev },
      done: [...done],
      current,
      improved,
      checked,
      queue: [...queue].sort((x, y) => x.d - y.d || x.id.localeCompare(y.id)).map(q => ({ ...q, stale: done.includes(q.id) || q.d > dist[q.id] })),
      relaxations,
      note,
    });
  snap(null, [], [], `Начало: разстоянието до ${start} е 0, до всички останали – ∞. В опашката е само записът (0, ${start}).`);
  while (queue.length) {
    queue.sort((x, y) => x.d - y.d || x.id.localeCompare(y.id));
    const top = queue[0];
    queue = queue.slice(1);
    if (done.includes(top.id) || top.d > dist[top.id]) {
      snap(null, [], [], `Вадим (${top.d}, ${top.id}) – остарял запис: ${top.id} вече е окончателен с разстояние ${dist[top.id]}. Прескачаме го.`);
      continue;
    }
    const u = top.id;
    done.push(u);
    const improved: number[] = [];
    const checked: number[] = [];
    const parts: string[] = [];
    for (const [v, w, i] of adj[u]) {
      if (done.includes(v)) continue;
      relaxations++;
      if (dist[u] + w < dist[v]) {
        parts.push(`${v}: ${fmt(dist[v])} → ${dist[u]} + ${w} = ${dist[u] + w}`);
        dist[v] = dist[u] + w;
        prev[v] = u;
        queue.push({ d: dist[v], id: v });
        improved.push(i);
      } else {
        checked.push(i);
      }
    }
    snap(
      u,
      improved,
      checked,
      `Вадим (${top.d}, ${u}) – най-близкият неокончателен връх. Разстоянието ${top.d} до ${u} вече е окончателно. ` +
        (parts.length ? `Подобрения: ${parts.join('; ')}.` : 'Никое от ребрата му не подобрява нещо.'),
    );
  }
  const unreachable = ids.filter(id => dist[id] === INF);
  snap(
    null,
    [],
    [],
    `Опашката е празна – всички разстояния са окончателни${unreachable.length ? ` (до ${unreachable.join(', ')} няма път)` : ''}. Зелените ребра са дървото на най-късите пътища. Докосни връх, за да видиш пътя до него.`,
  );
  return frames;
}

/** Пътят от началото до връх по масива на предшествениците (празен, ако няма път). */
export function pathTo(prev: Record<string, string | undefined>, start: string, target: string) {
  const path = [target];
  let v = target;
  while (v !== start) {
    const p = prev[v];
    if (p === undefined) return [];
    path.push(p);
    v = p;
  }
  return path.reverse();
}

/** „Учебникарският“ Дейкстра: веднъж обявен за окончателен, връх не се пипа повече. При отрицателни ребра може да сгреши. */
export function dijkstraStrict(ids: string[], edges: GraphEdge[], start: string) {
  const adj = adjacency(ids, edges, true);
  const dist: Record<string, number> = {};
  ids.forEach(id => (dist[id] = INF));
  dist[start] = 0;
  const left = new Set(ids);
  const order: string[] = [];
  while (left.size) {
    let u: string | null = null;
    for (const id of ids) if (left.has(id) && dist[id] < INF && (u === null || dist[id] < dist[u])) u = id;
    if (u === null) break;
    left.delete(u);
    order.push(u);
    for (const [v, w] of adj[u]) if (left.has(v) && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  return { dist, order };
}

// ---------- Белман–Форд ----------

export type BellmanRound = { dist: Record<string, number>; changes: number };

/**
 * Белман–Форд: n кръга, във всеки се отпускат всички ребра в дадения ред.
 * Първите n − 1 кръга намират разстоянията; ако и n-тият промени нещо, има отрицателен цикъл.
 */
export function bellmanFord(ids: string[], edges: GraphEdge[], start: string) {
  const dist: Record<string, number> = {};
  ids.forEach(id => (dist[id] = INF));
  dist[start] = 0;
  const rounds: BellmanRound[] = [];
  for (let r = 0; r < ids.length; r++) {
    let changes = 0;
    for (const e of edges) {
      const w = e.w ?? 1;
      if (dist[e.a] + w < dist[e.b]) {
        dist[e.b] = dist[e.a] + w;
        changes++;
      }
    }
    rounds.push({ dist: { ...dist }, changes });
  }
  return { rounds, negativeCycle: rounds[rounds.length - 1].changes > 0 };
}

// ---------- Флойд–Уоршал ----------

export type FloydStep = {
  /** Матрицата на разстоянията след като са разрешени междинните върхове с номера под k. */
  d: number[][];
  /** Клетките [i, j, старо], подобрени на тази стъпка. */
  improved: [number, number, number][];
};

/** Флойд–Уоршал: steps[0] е началната матрица (само ребрата), steps[k] – след добавянето на връх k − 1 като междинен. */
export function floydSteps(n: number, edges: { a: number; b: number; w: number }[]): FloydStep[] {
  let d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)));
  for (const e of edges) d[e.a][e.b] = e.w;
  const steps: FloydStep[] = [{ d: d.map(r => [...r]), improved: [] }];
  for (let k = 0; k < n; k++) {
    const next = d.map(r => [...r]);
    const improved: [number, number, number][] = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (d[i][k] + d[k][j] < d[i][j]) {
          next[i][j] = d[i][k] + d[k][j];
          improved.push([i, j, d[i][j]]);
        }
    d = next;
    steps.push({ d: d.map(r => [...r]), improved });
  }
  return steps;
}

// ---------- Решетка: търсене в ширина срещу A* ----------

export type GridResult = {
  /** Клетките в реда, в който са разгледани (извадени от опашката). */
  expanded: number[];
  /** Най-късият път от началото до целта (празен, ако няма). */
  path: number[];
};

/**
 * Най-къс път в решетка с крачки нагоре, надолу, наляво и надясно (всяка струва 1).
 * astar = false: подреждаме по изминатия път g (Дейкстра, тук същото като обхождане в ширина);
 * astar = true: по f = g + h, където h е разстоянието до целта „по улиците“, без да гледаме стените.
 */
export function gridSearch(cols: number, rows: number, walls: Set<number>, start: number, goal: number, astar: boolean): GridResult {
  const h = (c: number) => (astar ? Math.abs((c % cols) - (goal % cols)) + Math.abs(Math.floor(c / cols) - Math.floor(goal / cols)) : 0);
  const g = new Map<number, number>([[start, 0]]);
  const prev = new Map<number, number>();
  const closed = new Set<number>();
  const expanded: number[] = [];
  let open: number[] = [start];
  while (open.length) {
    // най-малко f; при равенство – клетката, която е по-близо до целта (по-голямо g)
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      const fa = g.get(open[i])! + h(open[i]);
      const fb = g.get(open[best])! + h(open[best]);
      if (fa < fb || (fa === fb && g.get(open[i])! > g.get(open[best])!)) best = i;
    }
    const c = open[best];
    open = open.filter((_, i) => i !== best);
    if (closed.has(c)) continue;
    closed.add(c);
    expanded.push(c);
    if (c === goal) break;
    const x = c % cols;
    const y = Math.floor(c / cols);
    const next: number[] = [];
    if (x + 1 < cols) next.push(c + 1);
    if (y + 1 < rows) next.push(c + cols);
    if (x > 0) next.push(c - 1);
    if (y > 0) next.push(c - cols);
    for (const v of next) {
      if (walls.has(v) || closed.has(v)) continue;
      const d = g.get(c)! + 1;
      if (d < (g.get(v) ?? INF)) {
        g.set(v, d);
        prev.set(v, c);
        open.push(v);
      }
    }
  }
  const path: number[] = [];
  if (closed.has(goal)) {
    let v = goal;
    path.push(v);
    while (v !== start) {
      v = prev.get(v)!;
      path.push(v);
    }
    path.reverse();
  }
  return { expanded, path };
}

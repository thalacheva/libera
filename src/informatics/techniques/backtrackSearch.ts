// Помощни функции за урока „Търсене с връщане“.

// ---------- Царици ----------

/** Състояние на търсенето: cols[r] е колоната на царицата в ред r; start – от коя колона да се търси в следващия ред. */
export type QueensState = {
  n: number;
  cols: number[];
  start: number;
  placed: number;
  backs: number;
  solutions: number;
  /** Току-що е намерено решение (всички редове са заети). */
  atSolution: boolean;
  done: boolean;
  /** Какво е направила последната стъпка – за обяснението под дъската. */
  last: { kind: 'start' | 'place' | 'back' | 'done'; row: number; col: number };
};

export const queensStart = (n: number): QueensState => ({ n, cols: [], start: 0, placed: 0, backs: 0, solutions: 0, atSolution: false, done: false, last: { kind: 'start', row: 0, col: 0 } });

/** Безопасно ли е поле (r, c) при цариците в редовете над него. */
export const queenSafe = (cols: number[], r: number, c: number) => cols.every((cc, rr) => cc !== c && Math.abs(cc - c) !== r - rr);

/** Една стъпка: слага царица в първото свободно поле на следващия ред или, ако няма такова, вдига последната царица. */
export function queensStep(s: QueensState): QueensState {
  if (s.done) return s;
  const row = s.cols.length;
  if (row < s.n) {
    for (let c = s.start; c < s.n; c++) {
      if (queenSafe(s.cols, row, c)) {
        const cols = [...s.cols, c];
        const full = cols.length === s.n;
        return { ...s, cols, start: 0, placed: s.placed + 1, solutions: s.solutions + (full ? 1 : 0), atSolution: full, last: { kind: 'place', row, col: c } };
      }
    }
  }
  // няма свободно поле (или дъската е пълна) – връщаме се
  if (s.cols.length === 0) return { ...s, atSolution: false, done: true, last: { kind: 'done', row: 0, col: 0 } };
  const col = s.cols[s.cols.length - 1];
  return { ...s, cols: s.cols.slice(0, -1), start: col + 1, backs: s.backs + 1, atSolution: false, last: { kind: 'back', row: s.cols.length - 1, col } };
}

/** Полета, които са под удар от поставените царици (без самите царици). */
export function attacked(n: number, queens: { r: number; c: number }[]) {
  const out = new Set<number>();
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (queens.some(q => !(q.r === r && q.c === c) && (q.r === r || q.c === c || Math.abs(q.r - r) === Math.abs(q.c - c)))) out.add(r * n + c);
  return out;
}

// ---------- Сума на подмножество ----------

export type SubsetNode = {
  id: number;
  depth: number;
  /** Място по хоризонталата от 0 до 1. */
  x: number;
  sum: number;
  chosen: number[];
  parent: number;
  /** true – клонът „вземи“, false – „пропусни“ (за корена няма значение). */
  take: boolean;
};

/** Пълното дърво „вземи или пропусни“ за дадените предмети – 2^(n+1) − 1 възела. */
export function subsetTree(items: number[]) {
  const nodes: SubsetNode[] = [];
  const build = (depth: number, lo: number, hi: number, sum: number, chosen: number[], parent: number, take: boolean) => {
    const id = nodes.length;
    nodes.push({ id, depth, x: (lo + hi) / 2, sum, chosen, parent, take });
    if (depth === items.length) return;
    const mid = (lo + hi) / 2;
    build(depth + 1, lo, mid, sum + items[depth], [...chosen, items[depth]], id, true);
    build(depth + 1, mid, hi, sum, chosen, id, false);
  };
  build(0, 0, 1, 0, [], -1, true);
  return nodes;
}

export type SubsetVisit = { id: number; kind: 'open' | 'over' | 'short' | 'solution' | 'leaf' };

/**
 * Редът, в който търсенето обхожда дървото. С отсичане клонът се изоставя, щом сборът надхвърли целта
 * („over“) или щом и с всички останали предмети не може да я достигне („short“).
 */
export function subsetVisits(items: number[], target: number, prune: boolean) {
  const nodes = subsetTree(items);
  const rest = items.map((_, i) => items.slice(i).reduce((s, v) => s + v, 0)).concat(0);
  const children = new Map<number, number[]>();
  for (const n of nodes) if (n.parent >= 0) children.set(n.parent, [...(children.get(n.parent) ?? []), n.id]);
  const visits: SubsetVisit[] = [];
  const go = (id: number) => {
    const n = nodes[id];
    if (prune && n.sum > target) return void visits.push({ id, kind: 'over' });
    if (prune && n.sum + rest[n.depth] < target) return void visits.push({ id, kind: 'short' });
    if (n.depth === items.length) return void visits.push({ id, kind: n.sum === target ? 'solution' : 'leaf' });
    visits.push({ id, kind: 'open' });
    for (const c of children.get(id) ?? []) go(c);
  };
  go(0);
  return { nodes, visits };
}

// ---------- Лабиринт ----------

export type MazeStep = {
  /** Пътят от входа до текущото поле (стекът). */
  path: number[];
  /** Полета, от които сме се върнали – задънени. */
  dead: number[];
  kind: 'start' | 'move' | 'back' | 'found' | 'fail';
  backs: number;
};

export const DIRS: Record<string, [number, number]> = { R: [0, 1], D: [1, 0], L: [0, -1], U: [-1, 0] };

/** Търсене с връщане в лабиринт: посоките се опитват в реда order; walls[i] = true е стена. Връща всички стъпки. */
export function mazeSteps(rows: number, cols: number, walls: boolean[], from: number, to: number, order: string) {
  const steps: MazeStep[] = [];
  const seen = new Set<number>([from]);
  const path = [from];
  const dead: number[] = [];
  let backs = 0;
  steps.push({ path: [...path], dead: [], kind: 'start', backs });
  // за всяко поле от пътя – коя посока е наред
  const next = [0];
  while (path.length) {
    const cur = path[path.length - 1];
    if (cur === to) {
      steps[steps.length - 1] = { ...steps[steps.length - 1], kind: 'found' };
      return steps;
    }
    const r = Math.floor(cur / cols);
    const c = cur % cols;
    let moved = false;
    while (next[next.length - 1] < order.length) {
      const [dr, dc] = DIRS[order[next[next.length - 1]++]];
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      const cell = nr * cols + nc;
      if (walls[cell] || seen.has(cell)) continue;
      seen.add(cell);
      path.push(cell);
      next.push(0);
      steps.push({ path: [...path], dead: [...dead], kind: 'move', backs });
      moved = true;
      break;
    }
    if (!moved) {
      dead.push(path.pop()!);
      next.pop();
      backs++;
      steps.push({ path: [...path], dead: [...dead], kind: path.length ? 'back' : 'fail', backs });
    }
  }
  return steps;
}

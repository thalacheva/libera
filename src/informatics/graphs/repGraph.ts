/** Ребро като двойка номера на върхове (0 = A, 1 = B, …). При насочен граф сочи от първия към втория. */
export type Pair = [number, number];

export const LETTERS = 'ABCDEFGHIJ';

/** Число с интервали между хилядите: 1 000 000. */
export const spaced = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** Матрица на съседство n × n: 1, ако има ребро от ред i към колона j. */
export function adjacencyMatrix(n: number, edges: Pair[], directed = false): number[][] {
  const m = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (const [a, b] of edges) {
    m[a][b] = 1;
    if (!directed) m[b][a] = 1;
  }
  return m;
}

/** Списък на съседите за всеки връх, в реда на записване на ребрата. */
export function adjacencyLists(n: number, edges: Pair[], directed = false): number[][] {
  const lists = Array.from({ length: n }, () => [] as number[]);
  for (const [a, b] of edges) {
    lists[a].push(b);
    if (!directed) lists[b].push(a);
  }
  return lists;
}

/** Степени на върховете в ненасочен граф. */
export function degrees(n: number, edges: Pair[]): number[] {
  const d = Array<number>(n).fill(0);
  for (const [a, b] of edges) {
    d[a]++;
    d[b]++;
  }
  return d;
}

/** Входяща и изходяща степен в насочен граф. */
export function inOutDegrees(n: number, edges: Pair[]) {
  const inn = Array<number>(n).fill(0);
  const out = Array<number>(n).fill(0);
  for (const [a, b] of edges) {
    out[a]++;
    inn[b]++;
  }
  return { inn, out };
}

/** Брой свързани компоненти (посоките не се гледат). */
export function componentCount(n: number, edges: Pair[]): number {
  const lists = adjacencyLists(n, edges);
  const seen = Array<boolean>(n).fill(false);
  let count = 0;
  for (let s = 0; s < n; s++) {
    if (seen[s]) continue;
    count++;
    const stack = [s];
    seen[s] = true;
    while (stack.length) {
      const v = stack.pop()!;
      for (const u of lists[v]) {
        if (!seen[u]) {
          seen[u] = true;
          stack.push(u);
        }
      }
    }
  }
  return count;
}

/** Има ли вече такова ребро (при ненасочен граф редът на краищата не е важен). */
export function edgeIndex(edges: Pair[], a: number, b: number, directed = false): number {
  return edges.findIndex(([x, y]) => (x === a && y === b) || (!directed && x === b && y === a));
}

/**
 * Колко стъпки струва въпросът „има ли ребро x–y“ при трите представяния на ненасочен граф.
 * Матрица – една клетка; списък на съседите – оглеждаме съседите на x, докато срещнем y;
 * списък на ребрата – оглеждаме ребрата подред, докато срещнем търсеното.
 */
export function lookupCost(n: number, edges: Pair[], x: number, y: number) {
  const list = adjacencyLists(n, edges)[x];
  const at = list.indexOf(y);
  const e = edgeIndex(edges, x, y);
  return {
    found: e >= 0,
    matrix: 1,
    list: at >= 0 ? at + 1 : list.length,
    listScan: list,
    edges: e >= 0 ? e + 1 : edges.length,
  };
}

/** Памет в клетки за ненасочен граф с n върха и m ребра. */
export function memoryCells(n: number, m: number) {
  return { matrix: n * n, lists: n + 2 * m, edges: 2 * m };
}

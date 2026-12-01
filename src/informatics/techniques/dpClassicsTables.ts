// Таблиците на четирите класически задачи от урока „Класически задачи с ДП“.

export type Item = { name: string; w: number; v: number };

/** Раница 0/1: dp[i][c] – най-голямата стойност с първите i предмета и вместимост c. */
export function knapsackTable(items: Item[], cap: number) {
  const dp: number[][] = [Array(cap + 1).fill(0)];
  items.forEach((it, k) => {
    const prev = dp[k];
    dp.push(prev.map((skip, c) => (c >= it.w ? Math.max(skip, prev[c - it.w] + it.v) : skip)));
  });
  return dp;
}

/** Връщане назад през таблицата на раницата: кои предмети са взети и през кои клетки минава пътят. */
export function knapsackTrace(items: Item[], dp: number[][], cap: number) {
  const taken: number[] = [];
  const path: [number, number][] = [];
  let c = cap;
  for (let i = items.length; i >= 1; i--) {
    path.push([i, c]);
    if (dp[i][c] !== dp[i - 1][c]) {
      taken.push(i - 1);
      c -= items[i - 1].w;
    }
  }
  path.push([0, c]);
  return { taken: taken.reverse(), path };
}

/** Най-дълга обща подредица: L[i][j] за първите i знака на a и първите j знака на b. */
export function lcsTable(a: string[], b: string[]) {
  const L = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) L[i][j] = a[i - 1] === b[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]);
  return L;
}

/** Път назад от долния десен ъгъл: при съвпадение – по диагонала, иначе към по-голямата съседна клетка (при равни – нагоре). */
export function lcsTrace(a: string[], b: string[], L: number[][]) {
  const path: [number, number][] = [];
  const inA: number[] = [];
  const inB: number[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    path.push([i, j]);
    if (a[i - 1] === b[j - 1]) {
      inA.push(i - 1);
      inB.push(j - 1);
      i--;
      j--;
    } else if (L[i - 1][j] >= L[i][j - 1]) i--;
    else j--;
  }
  path.push([i, j]);
  inA.reverse();
  inB.reverse();
  return { path, inA, inB, text: inA.map(k => a[k]).join('') };
}

/** Разстояние на Левенщайн: D[i][j] – най-малко операции от първите i знака на a до първите j знака на b. */
export function editTable(a: string[], b: string[]) {
  const D = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return D;
}

export type EditOp = { kind: 'keep' | 'replace' | 'delete' | 'insert'; from: string; to: string };

/** Път назад и операциите поред (отляво надясно). Предпочита диагонала, после триене, после вмъкване. */
export function editTrace(a: string[], b: string[], D: number[][]) {
  const path: [number, number][] = [];
  const ops: EditOp[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    path.push([i, j]);
    if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      ops.push({ kind: a[i - 1] === b[j - 1] ? 'keep' : 'replace', from: a[i - 1], to: b[j - 1] });
      i--;
      j--;
    } else if (i > 0 && D[i][j] === D[i - 1][j] + 1) {
      ops.push({ kind: 'delete', from: a[i - 1], to: '' });
      i--;
    } else {
      ops.push({ kind: 'insert', from: '', to: b[j - 1] });
      j--;
    }
  }
  path.push([0, 0]);
  return { path, ops: ops.reverse() };
}

/** Най-дълга растяща подредица: len[i] – най-дългата, която завършва в i; prev[i] – предишният ѝ елемент (или −1). */
export function lis(a: number[]) {
  const len = a.map(() => 1);
  const prev = a.map(() => -1);
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < i; j++)
      if (a[j] < a[i] && len[j] + 1 > len[i]) {
        len[i] = len[j] + 1;
        prev[i] = j;
      }
  return { len, prev };
}

/** Веригата, която завършва в i, от началото към края. */
export function lisChain(prev: number[], end: number) {
  const chain: number[] = [];
  for (let k = end; k >= 0; k = prev[k]) chain.push(k);
  return chain.reverse();
}

/** Знаците на дума – главни букви, без интервали, най-много max. */
export const letters = (s: string, max: number) => [...s.toUpperCase().replace(/\s/g, '')].slice(0, max);

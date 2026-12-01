// Помощни функции за урока „Заявки за интервали“.

/** Префиксни суми: p[0] = 0, p[i] = сборът на първите i елемента. Сборът на a[l..r] е p[r + 1] − p[l]. */
export function prefix(a: number[]) {
  const p = [0];
  for (const v of a) p.push(p[p.length - 1] + v);
  return p;
}

/** Най-младшият вдигнат бит: 12 = 1100₂ → 4. */
export const lowbit = (i: number) => i & -i;

/** Дърво на Фенуик за позиции 1…n: t[i] е сборът на lowbit(i) елемента, които свършват в позиция i. */
export function fenwickBuild(a: number[]) {
  const n = a.length;
  const t = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    t[i] += a[i - 1];
    const j = i + lowbit(i);
    if (j <= n) t[j] += t[i];
  }
  return t;
}

/** Клетките, които събира заявката за първите i елемента: i, i − lowbit(i), … */
export function fenwickQueryPath(i: number) {
  const out: number[] = [];
  for (; i > 0; i -= lowbit(i)) out.push(i);
  return out;
}

/** Клетките, които се поправят при промяна в позиция i: i, i + lowbit(i), … */
export function fenwickUpdatePath(i: number, n: number) {
  const out: number[] = [];
  for (; i <= n; i += lowbit(i)) out.push(i);
  return out;
}

export type SegOp = 'sum' | 'min';
const NEUTRAL: Record<SegOp, number> = { sum: 0, min: Infinity };
export const combine = (op: SegOp, x: number, y: number) => (op === 'sum' ? x + y : Math.min(x, y));

/** Дърво на отсечките за n = степен на двойката: коренът е t[1], децата на i са 2i и 2i + 1, листата са t[n…2n−1]. */
export function segBuild(a: number[], op: SegOp) {
  const n = a.length;
  const t = new Array<number>(2 * n).fill(NEUTRAL[op]);
  for (let i = 0; i < n; i++) t[n + i] = a[i];
  for (let i = n - 1; i >= 1; i--) t[i] = combine(op, t[2 * i], t[2 * i + 1]);
  return t;
}

/** Интервалът [lo, hi], за който отговаря възел node в дърво с n листа. */
export function segRange(node: number, n: number) {
  let lo = 0;
  let hi = n - 1;
  const path: number[] = [];
  for (let v = node; v > 1; v = Math.floor(v / 2)) path.push(v % 2);
  for (const bit of path.reverse()) {
    const mid = Math.floor((lo + hi) / 2);
    if (bit) lo = mid + 1;
    else hi = mid;
  }
  return { lo, hi };
}

/**
 * Заявка за [l, r] отгоре надолу. used – възлите, взети изцяло; partial – възлите, през които слизаме;
 * outside – посетените възли, които се оказват извън интервала.
 */
export function segQuery(t: number[], n: number, op: SegOp, l: number, r: number) {
  const used: number[] = [];
  const partial: number[] = [];
  const outside: number[] = [];
  const go = (node: number, lo: number, hi: number): number => {
    if (r < lo || hi < l) {
      outside.push(node);
      return NEUTRAL[op];
    }
    if (l <= lo && hi <= r) {
      used.push(node);
      return t[node];
    }
    partial.push(node);
    const mid = Math.floor((lo + hi) / 2);
    return combine(op, go(2 * node, lo, mid), go(2 * node + 1, mid + 1, hi));
  };
  const value = go(1, 0, n - 1);
  return { value, used, partial, outside };
}

/** Възлите от листото на позиция i до корена – те се преизчисляват при промяна. */
export function segUpdatePath(i: number, n: number) {
  const out: number[] = [];
  for (let v = n + i; v >= 1; v = Math.floor(v / 2)) out.push(v);
  return out;
}

/** Разредена таблица за минимум: m[k][i] = минимумът на 2^k елемента, започващи от i. */
export function sparseMin(a: number[]) {
  const m = [a.slice()];
  for (let k = 1; 2 ** k <= a.length; k++) {
    const prev = m[k - 1];
    const row: number[] = [];
    for (let i = 0; i + 2 ** k <= a.length; i++) row.push(Math.min(prev[i], prev[i + 2 ** (k - 1)]));
    m.push(row);
  }
  return m;
}

// Помощни функции за урока „Граници на сортирането“.

export const NAMES = ['a', 'b', 'c', 'd'];

/** Всички наредби на n елемента. Наредбата е списък от номерата на елементите от най-малкия към най-големия. */
export function allOrders(n: number): number[][] {
  if (n === 0) return [[]];
  const out: number[][] = [];
  const walk = (rest: number[], acc: number[]) => {
    if (!rest.length) out.push(acc);
    rest.forEach((x, i) => walk([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, x]));
  };
  walk(Array.from({ length: n }, (_, i) => i), []);
  return out;
}

/** Вярно ли е в тази наредба, че елемент i е по-малък от елемент j. */
export const less = (order: number[], i: number, j: number) => order.indexOf(i) < order.indexOf(j);

export const orderText = (order: number[]) => order.map(i => NAMES[i]).join(' < ');

export const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

/** Най-малкият брой сравнения, с който могат да се различат всички n! наредби: ⌈log₂ n!⌉. */
export const lowerBound = (n: number) => Math.ceil(Math.log2(factorial(n)) - 1e-9);

/** Сравненията на сортирането чрез сливане в най-лошия случай. */
export function mergeWorst(n: number) {
  const c = n > 1 ? Math.ceil(Math.log2(n)) : 0;
  return n * c - 2 ** c + 1;
}

export type RadixMode = 'lsd' | 'msd' | 'unstable';

export const digitOf = (x: number, place: number) => Math.floor(x / 10 ** place) % 10;

/** Един проход на поразрядното сортиране: кофите по избраната цифра и редицата след събирането им. */
export function radixPass(a: number[], place: number, stable: boolean) {
  const buckets: number[][] = Array.from({ length: 10 }, () => []);
  for (const x of a) buckets[digitOf(x, place)].push(x);
  // „нестабилен“ проход: всяка кофа се изпразва отзад напред
  const collected = buckets.flatMap(b => (stable ? b : [...b].reverse()));
  return { buckets, collected };
}

/** В кой ред се минават цифрите: 0 – единици, 1 – десетици, 2 – стотици. */
export const radixPlaces = (mode: RadixMode) => (mode === 'msd' ? [2, 1, 0] : [0, 1, 2]);

export const isSorted = (a: number[]) => a.every((x, i) => i === 0 || a[i - 1] <= x);

// Помощни функции за урока „Алчни алгоритми“.

/** Алчно ресто: от най-голямата монета надолу. Връща монетите или null, ако сумата не може да се събере така. */
export function greedyChange(coins: number[], amount: number): number[] | null {
  const out: number[] = [];
  let left = amount;
  for (const c of [...coins].sort((a, b) => b - a)) {
    while (left >= c) {
      out.push(c);
      left -= c;
    }
  }
  return left === 0 ? out : null;
}

/** Най-малък брой монети за всяка сума от 0 до max (Infinity – невъзможно) и една най-добра монета за сумата. */
export function bestChangeTable(coins: number[], max: number) {
  const count = [0, ...Array.from({ length: max }, () => Infinity)];
  const last = Array.from({ length: max + 1 }, () => 0);
  for (let a = 1; a <= max; a++)
    for (const c of coins)
      if (c <= a && count[a - c] + 1 < count[a]) {
        count[a] = count[a - c] + 1;
        last[a] = c;
      }
  return { count, last };
}

/** Най-доброто ресто за сумата – монетите, наредени от голяма към малка. */
export function bestChange(coins: number[], amount: number): number[] | null {
  const { count, last } = bestChangeTable(coins, amount);
  if (!Number.isFinite(count[amount])) return null;
  const out: number[] = [];
  for (let a = amount; a > 0; a -= last[a]) out.push(last[a]);
  return out.sort((a, b) => b - a);
}

export type Interval = { id: string; start: number; end: number };
export type Rule = 'end' | 'start' | 'short';

/** Съвместими са занимания, които не се застъпват; допирането в краищата е позволено. */
export const compatible = (a: Interval, b: Interval) => a.end <= b.start || b.end <= a.start;

/** Редът, в който правилото разглежда заниманията. */
export function ruleOrder(items: Interval[], rule: Rule): Interval[] {
  const key = (x: Interval) => (rule === 'end' ? x.end : rule === 'start' ? x.start : x.end - x.start);
  return [...items].sort((a, b) => key(a) - key(b) || a.end - b.end || a.start - b.start);
}

/** Алчен избор по правило: разглеждаме поред и взимаме всяко, което не пречи на вече взетите. */
export function schedule(items: Interval[], rule: Rule, steps = Infinity) {
  const order = ruleOrder(items, rule);
  const taken: Interval[] = [];
  const rejected: Interval[] = [];
  order.slice(0, steps).forEach(x => (taken.every(t => compatible(t, x)) ? taken : rejected).push(x));
  return { order, taken, rejected };
}

/** Най-големият възможен брой занимания – дава го правилото „най-ранен край“. */
export const maxActivities = (items: Interval[]) => schedule(items, 'end').taken.length;

export type Item = { name: string; weight: number; value: number };

/** Алчно по стойност на килограм. При делими предмети последният се взима частично. */
export function greedyKnapsack(items: Item[], capacity: number, divisible: boolean) {
  const order = [...items].sort((a, b) => b.value / b.weight - a.value / a.weight);
  let left = capacity;
  let value = 0;
  const taken = new Map<string, number>();
  for (const it of order) {
    const part = it.weight <= left ? 1 : divisible ? left / it.weight : 0;
    taken.set(it.name, part);
    left -= part * it.weight;
    value += part * it.value;
  }
  return { order, taken, value, left };
}

/** Най-доброто при неделими предмети – пълно изчерпване на подмножествата (предметите са малко). */
export function bestKnapsack(items: Item[], capacity: number) {
  let best = { value: 0, mask: 0 };
  for (let mask = 0; mask < 1 << items.length; mask++) {
    let w = 0;
    let v = 0;
    items.forEach((it, i) => {
      if (mask & (1 << i)) {
        w += it.weight;
        v += it.value;
      }
    });
    if (w <= capacity && v > best.value) best = { value: v, mask };
  }
  return { value: best.value, names: items.filter((_, i) => best.mask & (1 << i)).map(it => it.name) };
}

/** Колко чака всеки (до началото на обслужването си) и общото чакане при дадения ред. */
export function waiting(times: number[]) {
  const waits: number[] = [];
  let t = 0;
  for (const x of times) {
    waits.push(t);
    t += x;
  }
  return { waits, total: waits.reduce((s, v) => s + v, 0) };
}

/** Цената на сливане „винаги двете най-малки“ – сборът на всички междинни суми. */
export function mergeCost(sizes: number[]) {
  const pool = [...sizes];
  const sums: number[] = [];
  while (pool.length > 1) {
    pool.sort((a, b) => a - b);
    const s = pool[0] + pool[1];
    sums.push(s);
    pool.splice(0, 2, s);
  }
  return { sums, total: sums.reduce((s, v) => s + v, 0) };
}

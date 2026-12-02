// Помощни функции за урока „P срещу NP“: търговски пътник, оцветяване на граф и изпълнимост на формула.

export type City = { x: number; y: number };

export const dist = (a: City, b: City) => Math.hypot(a.x - b.x, a.y - b.y);

/** Дължина на затворена обиколка (последният град се връща в първия). */
export function tourLength(cities: City[], tour: number[]) {
  let s = 0;
  for (let i = 0; i < tour.length; i++) s += dist(cities[tour[i]], cities[tour[(i + 1) % tour.length]]);
  return s;
}

/** Дължина на незатворен път през дадените градове. */
export function pathLength(cities: City[], path: number[]) {
  let s = 0;
  for (let i = 0; i + 1 < path.length; i++) s += dist(cities[path[i]], cities[path[i + 1]]);
  return s;
}

/** Евристиката „най-близък съсед“: от началния град винаги към най-близкия непосетен. */
export function nearestNeighbour(cities: City[], start = 0) {
  const n = cities.length;
  const tour = [start];
  const used = new Set(tour);
  while (tour.length < n) {
    const last = cities[tour[tour.length - 1]];
    let best = -1;
    for (let j = 0; j < n; j++) if (!used.has(j) && (best < 0 || dist(last, cities[j]) < dist(last, cities[best]))) best = j;
    tour.push(best);
    used.add(best);
  }
  return tour;
}

/** 2-opt: докато има две отсечки, чиято размяна скъсява обиколката, обръща парчето между тях. Връща и броя на подобренията. */
export function twoOpt(cities: City[], start: number[]) {
  const n = start.length;
  const tour = [...start];
  let moves = 0;
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        const a = cities[tour[i]];
        const b = cities[tour[i + 1]];
        const c = cities[tour[j]];
        const d = cities[tour[(j + 1) % n]];
        if (dist(a, c) + dist(b, d) < dist(a, b) + dist(c, d) - 1e-9) {
          let lo = i + 1;
          let hi = j;
          while (lo < hi) {
            [tour[lo], tour[hi]] = [tour[hi], tour[lo]];
            lo++;
            hi--;
          }
          moves++;
          improved = true;
        }
      }
    }
  }
  return { tour, moves };
}

/** Точно решение с динамично програмиране по подмножества (Хелд–Карп), O(n²·2ⁿ). За n до около 12. */
export function exactTour(cities: City[]) {
  const n = cities.length;
  if (n < 3) return cities.map((_, i) => i);
  const full = 1 << (n - 1); // подмножества на градовете 1…n−1
  const dp = Array.from({ length: full }, () => new Float64Array(n - 1).fill(Infinity));
  const from = Array.from({ length: full }, () => new Int8Array(n - 1).fill(-1));
  for (let j = 0; j < n - 1; j++) dp[1 << j][j] = dist(cities[0], cities[j + 1]);
  for (let mask = 1; mask < full; mask++) {
    for (let j = 0; j < n - 1; j++) {
      if (!(mask & (1 << j)) || dp[mask][j] === Infinity) continue;
      for (let k = 0; k < n - 1; k++) {
        if (mask & (1 << k)) continue;
        const next = mask | (1 << k);
        const v = dp[mask][j] + dist(cities[j + 1], cities[k + 1]);
        if (v < dp[next][k]) {
          dp[next][k] = v;
          from[next][k] = j;
        }
      }
    }
  }
  let mask = full - 1;
  let last = 0;
  for (let j = 1; j < n - 1; j++) if (dp[mask][j] + dist(cities[j + 1], cities[0]) < dp[mask][last] + dist(cities[last + 1], cities[0])) last = j;
  const tour: number[] = [];
  while (last >= 0) {
    tour.push(last + 1);
    const prev = from[mask][last];
    mask ^= 1 << last;
    last = prev;
  }
  tour.push(0);
  return tour.reverse();
}

/** Брой различни обиколки през n града: (n − 1)!/2. */
export function tourCount(n: number) {
  let f = 1;
  for (let k = 2; k < n; k++) f *= k;
  return n < 3 ? 1 : f / 2;
}

// ---------- Оцветяване ----------

export type Edge = [number, number];

/** Ребрата, чиито два края са оцветени еднакво (0 = неоцветен връх). */
export const conflicts = (edges: Edge[], colour: number[]) => edges.map((e, i) => (colour[e[0]] !== 0 && colour[e[0]] === colour[e[1]] ? i : -1)).filter(i => i >= 0);

/** Търсене с връщане на оцветяване с k цвята. Връща оцветяването (или null) и броя на опитаните поставяния. */
export function colourSearch(n: number, edges: Edge[], k: number) {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const colour = new Array<number>(n).fill(0);
  let tried = 0;
  const go = (v: number): boolean => {
    if (v === n) return true;
    for (let c = 1; c <= k; c++) {
      tried++;
      if (adj[v].every(u => colour[u] !== c)) {
        colour[v] = c;
        if (go(v + 1)) return true;
        colour[v] = 0;
      }
    }
    return false;
  };
  const ok = go(0);
  return { colouring: ok ? colour : null, tried };
}

// ---------- Изпълнимост ----------

/** Клауза: списък от литерали; +i е променливата xᵢ, −i е нейното отрицание (i от 1). */
export type Clause = number[];

export const literalTrue = (lit: number, values: boolean[]) => (lit > 0 ? values[lit - 1] : !values[-lit - 1]);
export const clauseTrue = (c: Clause, values: boolean[]) => c.some(l => literalTrue(l, values));

/** Всички набори от стойности, които изпълняват формулата (като числа: бит i е стойността на x₍ᵢ₊₁₎). */
export function satisfying(n: number, clauses: Clause[]) {
  const out: number[] = [];
  for (let mask = 0; mask < 1 << n; mask++) {
    const values = Array.from({ length: n }, (_, i) => Boolean(mask & (1 << i)));
    if (clauses.every(c => clauseTrue(c, values))) out.push(mask);
  }
  return out;
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const literalText = (lit: number) => `${lit < 0 ? '¬' : ''}x${SUB[Math.abs(lit)]}`;

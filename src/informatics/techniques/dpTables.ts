// Помощни функции за урока „Динамично програмиране“.

/** Числата на Фибоначи: F(0) = 0, F(1) = 1. */
export function fibValue(n: number) {
  let a = 0;
  let b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}

/** Колко извиквания прави наивната рекурсия за fib(n): 2·F(n+1) − 1. */
export const naiveFibCalls = (n: number) => 2 * fibValue(n + 1) - 1;

export type FibNode = {
  id: number;
  n: number;
  depth: number;
  /** Място по хоризонтала (в „листа“). */
  x: number;
  parent: number | null;
  /** Как стои възелът, когато има запомняне: смята се, взима се готов от паметта или изобщо не се стига до него. */
  memo: 'computed' | 'hit' | 'skipped';
};

/**
 * Дървото на извикванията на наивната fib(n). Рекурсията вика първо fib(n − 1), после fib(n − 2) –
 * затова при запомняне всяко дясно дете намира отговора си вече в паметта.
 */
export function fibTree(n: number) {
  const nodes: FibNode[] = [];
  const seen = new Set<number>();
  let leaf = 0;
  const walk = (k: number, depth: number, parent: number | null, alive: boolean): number => {
    const id = nodes.length;
    const known = seen.has(k);
    const memo: FibNode['memo'] = !alive ? 'skipped' : known ? 'hit' : 'computed';
    const node: FibNode = { id, n: k, depth, x: 0, parent, memo };
    nodes.push(node);
    const goOn = alive && !known;
    if (k < 2) {
      node.x = leaf++;
    } else {
      const l = walk(k - 1, depth + 1, id, goOn);
      const r = walk(k - 2, depth + 1, id, goOn);
      node.x = (nodes[l].x + nodes[r].x) / 2;
    }
    if (goOn) seen.add(k);
    return id;
  };
  walk(n, 0, null, true);
  return { nodes, leaves: leaf, depth: Math.max(...nodes.map(v => v.depth)) };
}

/** Най-малък брой монети за всяка сума 0…amount; Infinity – сумата не може да се събере. from[x] – монетата, избрана последна. */
export function minCoins(coins: number[], amount: number) {
  const dp = [0, ...Array.from({ length: amount }, () => Infinity)];
  const from: (number | null)[] = Array.from({ length: amount + 1 }, () => null);
  for (let x = 1; x <= amount; x++)
    for (const c of coins)
      if (c <= x && dp[x - c] + 1 < dp[x]) {
        dp[x] = dp[x - c] + 1;
        from[x] = c;
      }
  return { dp, from };
}

/** Монетите на едно най-добро решение – върви се назад по from. */
export function coinsUsed(from: (number | null)[], amount: number) {
  const out: number[] = [];
  for (let x = amount; x > 0 && from[x] !== null; x -= from[x]!) out.push(from[x]!);
  return out;
}

/**
 * Брой начини за събиране на сума, когато редът на монетите няма значение.
 * ways[k][x] – с първите k вида монети; ways[k][x] = ways[k−1][x] + ways[k][x − c].
 */
export function countWays(coins: number[], amount: number) {
  const ways = [[1, ...Array.from({ length: amount }, () => 0)]];
  coins.forEach((c, k) => {
    const row = ways[k].slice();
    for (let x = c; x <= amount; x++) row[x] += row[x - c];
    ways.push(row);
  });
  return ways;
}

/** Брой пътища надясно/надолу от горния ляв до всяка клетка; стените (true) са непроходими. */
export function gridPaths(walls: boolean[][]) {
  const rows = walls.length;
  const cols = walls[0].length;
  const dp = walls.map(r => r.map(() => 0));
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      if (walls[i][j]) continue;
      dp[i][j] = i === 0 && j === 0 ? 1 : (i > 0 ? dp[i - 1][j] : 0) + (j > 0 ? dp[i][j - 1] : 0);
    }
  return dp;
}

/**
 * Най-голям сбор по път надясно/надолу до всяка клетка (null – до клетката не се стига)
 * и самият най-добър път до долния десен ъгъл.
 */
export function gridBest(values: number[][], walls: boolean[][]) {
  const rows = values.length;
  const cols = values[0].length;
  const dp: (number | null)[][] = values.map(r => r.map(() => null));
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      if (walls[i][j]) continue;
      if (i === 0 && j === 0) {
        dp[i][j] = values[0][0];
        continue;
      }
      const up = i > 0 ? dp[i - 1][j] : null;
      const left = j > 0 ? dp[i][j - 1] : null;
      const prev = up === null ? left : left === null ? up : Math.max(up, left);
      dp[i][j] = prev === null ? null : prev + values[i][j];
    }
  const path: [number, number][] = [];
  if (dp[rows - 1][cols - 1] !== null) {
    let i = rows - 1;
    let j = cols - 1;
    path.push([i, j]);
    while (i > 0 || j > 0) {
      const up = i > 0 ? dp[i - 1][j] : null;
      const left = j > 0 ? dp[i][j - 1] : null;
      if (left === null || (up !== null && up >= left)) i--;
      else j--;
      path.push([i, j]);
    }
    path.reverse();
  }
  return { dp, path };
}

/** Алгоритъм на Кадан: cur[i] – най-големият сбор на участък, който свършва точно в i; и най-добрият участък до всяка стъпка. */
export function kadane(a: number[]) {
  const cur: number[] = [];
  const start: number[] = [];
  const best: { sum: number; from: number; to: number }[] = [];
  a.forEach((x, i) => {
    const extend = i > 0 && cur[i - 1] + x >= x;
    cur.push(extend ? cur[i - 1] + x : x);
    start.push(extend ? start[i - 1] : i);
    const prev = best[i - 1];
    best.push(!prev || cur[i] > prev.sum ? { sum: cur[i], from: start[i], to: i } : prev);
  });
  return { cur, start, best };
}

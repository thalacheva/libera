// Помощни функции за урока „Кодиране и компресия“.

export type HuffNode = {
  id: number;
  weight: number;
  /** Знакът – само при листата. */
  symbol?: string;
  left?: HuffNode;
  right?: HuffNode;
  /** На коя стъпка е създаден възелът: 0 за листата, 1, 2, … за сливанията. */
  step: number;
};

export type Huffman = {
  root: HuffNode;
  /** Листата, подредени отляво надясно в готовото дърво. */
  leaves: HuffNode[];
  /** Сливанията поред: кои два възела стават деца на кой нов възел. */
  merges: { a: HuffNode; b: HuffNode; parent: HuffNode }[];
  codes: Map<string, string>;
  counts: Map<string, number>;
};

/** Колко пъти се среща всеки знак. */
export function countSymbols(text: string) {
  const counts = new Map<string, number>();
  for (const ch of text) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  return counts;
}

/**
 * Дърво на Хъфман: докато има повече от един възел, сливаме двата с най-малко тегло.
 * При равни тегла първи е по-рано създаденият – така резултатът е един и същ при всяко пускане.
 */
export function huffman(text: string): Huffman | null {
  const counts = countSymbols(text);
  if (counts.size === 0) return null;
  let id = 0;
  let pool: HuffNode[] = [...counts].map(([symbol, weight]) => ({ id: id++, weight, symbol, step: 0 }));
  const merges: Huffman['merges'] = [];
  const order = (x: HuffNode, y: HuffNode) => x.weight - y.weight || x.id - y.id;
  while (pool.length > 1) {
    pool.sort(order);
    const [a, b, ...rest] = pool;
    const parent: HuffNode = { id: id++, weight: a.weight + b.weight, left: a, right: b, step: merges.length + 1 };
    merges.push({ a, b, parent });
    pool = [...rest, parent];
  }
  const root = pool[0];
  const codes = new Map<string, string>();
  const leaves: HuffNode[] = [];
  const walk = (n: HuffNode, code: string) => {
    if (n.symbol !== undefined) {
      codes.set(n.symbol, code || '0');
      leaves.push(n);
      return;
    }
    walk(n.left!, code + '0');
    walk(n.right!, code + '1');
  };
  walk(root, '');
  return { root, leaves, merges, codes, counts };
}

/** Ентропия на Шанън в битове на знак: H = −Σ p·log₂ p. */
export function entropy(counts: Map<string, number>) {
  const total = [...counts.values()].reduce((s, v) => s + v, 0);
  let h = 0;
  for (const c of counts.values()) h -= (c / total) * Math.log2(c / total);
  return h;
}

/** Поредици от еднакви стойности: [1,1,1,0,0] → [{v:1,n:3},{v:0,n:2}]. */
export function runs<T>(row: T[]) {
  const out: { v: T; n: number }[] = [];
  for (const v of row) {
    const last = out[out.length - 1];
    if (last && last.v === v) last.n++;
    else out.push({ v, n: 1 });
  }
  return out;
}

/** Най-малкият брой битове за N различни стойности с код с постоянна дължина. */
export const bitsFor = (n: number) => (n <= 1 ? 1 : Math.ceil(Math.log2(n)));

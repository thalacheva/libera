// Двоични дървета за търсене – помощни функции за урока. Дърветата не се променят на място: всяка операция връща ново дърво.

export type BstNode = { key: number; left: BstNode | null; right: BstNode | null };
export type Tree = BstNode | null;

const node = (key: number, left: Tree = null, right: Tree = null): BstNode => ({ key, left, right });

/** Височина в ребра: празното дърво има −1, един възел – 0. */
export const height = (t: Tree): number => (t ? 1 + Math.max(height(t.left), height(t.right)) : -1);
export const size = (t: Tree): number => (t ? 1 + size(t.left) + size(t.right) : 0);
export const leaves = (t: Tree): number => (!t ? 0 : !t.left && !t.right ? 1 : leaves(t.left) + leaves(t.right));

/** Ключовете, с които се сравнява търсеният, от корена надолу. */
export function searchPath(t: Tree, key: number) {
  const path: number[] = [];
  let cur = t;
  while (cur) {
    path.push(cur.key);
    if (key === cur.key) return { path, found: true };
    cur = key < cur.key ? cur.left : cur.right;
  }
  return { path, found: false };
}

export function insert(t: Tree, key: number): BstNode {
  if (!t) return node(key);
  if (key < t.key) return node(t.key, insert(t.left, key), t.right);
  if (key > t.key) return node(t.key, t.left, insert(t.right, key));
  return t;
}

export const build = (keys: number[]): Tree => keys.reduce<Tree>((t, k) => insert(t, k), null);

export const minKey = (t: BstNode): number => (t.left ? minKey(t.left) : t.key);

export type RemoveKind = 'missing' | 'leaf' | 'one' | 'two';

/** Изтриване: листо – маха се; едно дете – детето заема мястото; две деца – идва най-малкият ключ от дясното поддърво. */
export function remove(t: Tree, key: number): { tree: Tree; kind: RemoveKind; successor?: number } {
  if (!t) return { tree: null, kind: 'missing' };
  if (key < t.key) {
    const r = remove(t.left, key);
    return { ...r, tree: r.kind === 'missing' ? t : node(t.key, r.tree, t.right) };
  }
  if (key > t.key) {
    const r = remove(t.right, key);
    return { ...r, tree: r.kind === 'missing' ? t : node(t.key, t.left, r.tree) };
  }
  if (!t.left && !t.right) return { tree: null, kind: 'leaf' };
  if (!t.left || !t.right) return { tree: t.left ?? t.right, kind: 'one' };
  const successor = minKey(t.right);
  return { tree: node(successor, t.left, remove(t.right, successor).tree), kind: 'two', successor };
}

export const inorder = (t: Tree): number[] => (t ? [...inorder(t.left), t.key, ...inorder(t.right)] : []);
export const preorder = (t: Tree): number[] => (t ? [t.key, ...preorder(t.left), ...preorder(t.right)] : []);
export const postorder = (t: Tree): number[] => (t ? [...postorder(t.left), ...postorder(t.right), t.key] : []);

export type Order = 'in' | 'pre' | 'post';
export type WalkStep = {
  /** Възлите, в които рекурсията е влязла и още не е излязла – от корена надолу. */
  stack: number[];
  /** Какво е записано дотук. */
  out: number[];
  text: string;
  /** Възелът, който току-що е записан (ако стъпката е записване). */
  visit?: number;
};

/** Обхождане стъпка по стъпка: влизане във възел, записване на ключа му, излизане. */
export function walk(t: Tree, order: Order): WalkStep[] {
  const steps: WalkStep[] = [];
  const stack: number[] = [];
  const out: number[] = [];
  const snap = (text: string, visit?: number) => steps.push({ stack: [...stack], out: [...out], text, visit });
  const write = (n: BstNode, why: string) => {
    out.push(n.key);
    snap(`Записваме ${n.key} – ${why}.`, n.key);
  };
  const go = (n: Tree) => {
    if (!n) return;
    stack.push(n.key);
    snap(`Влизаме във възел ${n.key}.`);
    if (order === 'pre') write(n, 'коренът е преди двете поддървета');
    go(n.left);
    if (order === 'in') write(n, n.left ? 'лявото поддърво е готово' : 'ляво поддърво няма');
    go(n.right);
    if (order === 'post') write(n, 'двете поддървета са готови');
    stack.pop();
    if (stack.length) snap(`Възел ${n.key} е готов – връщаме се при ${stack[stack.length - 1]}.`);
  };
  go(t);
  snap('Обхождането приключи.');
  return steps;
}

/** Място на всеки възел в чертежа: x – поредният номер при симетрично обхождане, depth – нивото. */
export function layout(t: Tree) {
  const pos = new Map<number, { x: number; depth: number }>();
  let i = 0;
  const go = (n: Tree, depth: number) => {
    if (!n) return;
    go(n.left, depth + 1);
    pos.set(n.key, { x: i++, depth });
    go(n.right, depth + 1);
  };
  go(t, 0);
  return pos;
}

export function edges(t: Tree): [number, number][] {
  if (!t) return [];
  const own: [number, number][] = [];
  if (t.left) own.push([t.key, t.left.key]);
  if (t.right) own.push([t.key, t.right.key]);
  return [...own, ...edges(t.left), ...edges(t.right)];
}

// ---------- AVL ----------

/** Разлика във височините: ляво минус дясно. */
export const balance = (t: BstNode) => height(t.left) - height(t.right);

export function balances(t: Tree, out = new Map<number, number>()) {
  if (t) {
    out.set(t.key, balance(t));
    balances(t.left, out);
    balances(t.right, out);
  }
  return out;
}

const rotateRight = (y: BstNode): BstNode => {
  const x = y.left!;
  return node(x.key, x.left, node(y.key, x.right, y.right));
};
const rotateLeft = (x: BstNode): BstNode => {
  const y = x.right!;
  return node(y.key, node(x.key, x.left, y.left), y.right);
};

/** Заменя поддървото с корен key с резултата от fn. */
function replaceAt(t: Tree, key: number, fn: (n: BstNode) => BstNode): Tree {
  if (!t) return null;
  if (key === t.key) return fn(t);
  return key < t.key ? node(t.key, replaceAt(t.left, key, fn), t.right) : node(t.key, t.left, replaceAt(t.right, key, fn));
}
const find = (t: Tree, key: number): Tree => (!t || t.key === key ? t : find(key < t.key ? t.left : t.right, key));

export type AvlSnap = { tree: Tree; text: string; hot: number[]; fresh?: number; rotations: number };

/**
 * Вмъкване на ключовете един по един. При avl = true след всяко вмъкване се търси най-ниският възел
 * с разлика ±2 и се оправя с една или две ротации – всяка е отделна снимка.
 */
export function insertSteps(keys: number[], avl: boolean): AvlSnap[] {
  const snaps: AvlSnap[] = [{ tree: null, text: 'Дървото е празно.', hot: [], rotations: 0 }];
  let t: Tree = null;
  let rotations = 0;
  for (const key of keys) {
    t = insert(t, key);
    snaps.push({ tree: t, text: `Вмъкваме ${key} като листо.`, hot: [], fresh: key, rotations });
    if (!avl) continue;
    const path = searchPath(t, key).path;
    for (let i = path.length - 1; i >= 0; i--) {
      const z = find(t, path[i])!;
      const b = balance(z);
      if (Math.abs(b) < 2) continue;
      if (b > 1) {
        const y = z.left!;
        if (balance(y) < 0) {
          t = replaceAt(t, y.key, rotateLeft);
          rotations++;
          snaps.push({ tree: t, text: `Възел ${z.key} е натежал наляво, но „чупката“ е навътре: първо лява ротация при ${y.key}.`, hot: [z.key, y.key, y.right!.key], rotations });
        }
        const top = find(t, z.key)!.left!.key;
        t = replaceAt(t, z.key, rotateRight);
        rotations++;
        snaps.push({ tree: t, text: `Дясна ротация при ${z.key}: ${top} се качва, ${z.key} слиза надясно. Разликите отново са най-много 1.`, hot: [z.key, top], rotations });
      } else {
        const y = z.right!;
        if (balance(y) > 0) {
          t = replaceAt(t, y.key, rotateRight);
          rotations++;
          snaps.push({ tree: t, text: `Възел ${z.key} е натежал надясно, но „чупката“ е навътре: първо дясна ротация при ${y.key}.`, hot: [z.key, y.key, y.left!.key], rotations });
        }
        const top = find(t, z.key)!.right!.key;
        t = replaceAt(t, z.key, rotateLeft);
        rotations++;
        snaps.push({ tree: t, text: `Лява ротация при ${z.key}: ${top} се качва, ${z.key} слиза наляво. Разликите отново са най-много 1.`, hot: [z.key, top], rotations });
      }
      break;
    }
  }
  return snaps;
}

// ---------- Случайни дървета ----------

/** Малък генератор на псевдослучайни числа с начална стойност – едни и същи „случайни“ опити при всяко зареждане. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Височините на trials дървета, в които ключовете 1…n са вмъкнати в случаен ред, и средната дълбочина на възел. */
export function randomHeights(n: number, trials: number, seed: number) {
  const rnd = mulberry32(seed);
  const heights: number[] = [];
  let depthSum = 0;
  const left = new Int32Array(n + 1);
  const right = new Int32Array(n + 1);
  const keys = Array.from({ length: n }, (_, i) => i + 1);
  for (let t = 0; t < trials; t++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    left.fill(0);
    right.fill(0);
    let h = 0;
    const root = keys[0];
    for (let i = 1; i < n; i++) {
      const k = keys[i];
      let cur = root;
      let d = 1;
      for (;;) {
        const next = k < cur ? left[cur] : right[cur];
        if (!next) {
          if (k < cur) left[cur] = k;
          else right[cur] = k;
          break;
        }
        cur = next;
        d++;
      }
      depthSum += d;
      if (d > h) h = d;
    }
    heights.push(h);
  }
  return { heights, avgDepth: depthSum / (trials * n) };
}

/** Най-малкият брой възли в AVL дърво с височина h: N(h) = N(h−1) + N(h−2) + 1. */
export const avlMinNodes = (h: number): number => (h < 0 ? 0 : h === 0 ? 1 : avlMinNodes(h - 1) + avlMinNodes(h - 2) + 1);

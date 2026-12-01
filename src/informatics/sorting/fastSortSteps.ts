// Помощни функции за урока „Бързи сортировки“: сливане, сортиране чрез сливане и бързо сортиране стъпка по стъпка.

/** Малък генератор на „случайни“ числа със зададено начало – едни и същи числа при всяко пускане. */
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

/** Разбъркани числа 1…n (Фишър–Йейтс) с даден генератор. */
export function shuffled(n: number, rnd: () => number) {
  const a = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- сливане ----------

export type MergeStep = {
  /** Указателите в двата масива след стъпката. */
  i: number;
  j: number;
  out: number[];
  /** От кой масив е взет последният елемент. */
  took: 'a' | 'b' | null;
  /** Имало ли е сравнение на тази стъпка (или просто се преписва остатъкът). */
  compared: boolean;
  comparisons: number;
};

/** Сливане на два подредени масива: състоянието след всяка стъпка (стъпка 0 е началото). При равни взимаме от a. */
export function mergeSteps(a: number[], b: number[]): MergeStep[] {
  const steps: MergeStep[] = [{ i: 0, j: 0, out: [], took: null, compared: false, comparisons: 0 }];
  let i = 0;
  let j = 0;
  let comparisons = 0;
  const out: number[] = [];
  while (i < a.length || j < b.length) {
    const both = i < a.length && j < b.length;
    if (both) comparisons++;
    const fromA = both ? a[i] <= b[j] : i < a.length;
    out.push(fromA ? a[i++] : b[j++]);
    steps.push({ i, j, out: out.slice(), took: fromA ? 'a' : 'b', compared: both, comparisons });
  }
  return steps;
}

/** Слети масив, брой сравнения и брой инверсии между двете части. */
export function merge(a: number[], b: number[]) {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  let comparisons = 0;
  let inversions = 0;
  while (i < a.length && j < b.length) {
    comparisons++;
    if (a[i] <= b[j]) out.push(a[i++]);
    else {
      out.push(b[j++]);
      inversions += a.length - i;
    }
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return { out, comparisons, inversions };
}

/**
 * Сортиране чрез сливане отдолу нагоре за масив с дължина степен на двойката:
 * rows[k] е масивът, когато блоковете с дължина 2^k са подредени; comparisons[k] – сравненията за получаването му.
 */
export function mergeLevels(values: number[]) {
  const rows = [values.slice()];
  const comparisons = [0];
  for (let size = 1; size < values.length; size *= 2) {
    const prev = rows[rows.length - 1];
    const next: number[] = [];
    let c = 0;
    for (let lo = 0; lo < prev.length; lo += 2 * size) {
      const m = merge(prev.slice(lo, lo + size), prev.slice(lo + size, lo + 2 * size));
      next.push(...m.out);
      c += m.comparisons;
    }
    rows.push(next);
    comparisons.push(c);
  }
  return { rows, comparisons };
}

/** Брой сравнения и инверсии при сортиране чрез сливане (за произволна дължина). */
export function mergeSortCount(values: number[]): { out: number[]; comparisons: number; inversions: number } {
  if (values.length < 2) return { out: values.slice(), comparisons: 0, inversions: 0 };
  const mid = Math.floor(values.length / 2);
  const l = mergeSortCount(values.slice(0, mid));
  const r = mergeSortCount(values.slice(mid));
  const m = merge(l.out, r.out);
  return { out: m.out, comparisons: l.comparisons + r.comparisons + m.comparisons, inversions: l.inversions + r.inversions + m.inversions };
}

/** Брой сравнения при сортиране чрез вмъкване. */
export function insertionCount(values: number[]) {
  const a = values.slice();
  let comparisons = 0;
  for (let i = 1; i < a.length; i++) {
    const x = a[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons++;
      if (a[j] <= x) break;
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = x;
  }
  return comparisons;
}

// ---------- бързо сортиране ----------

export type PivotRule = 'last' | 'first' | 'median3' | 'random';

/** Мястото на опорния елемент в a[lo…hi] според правилото. */
function choosePivot(a: number[], lo: number, hi: number, rule: PivotRule, rnd: () => number) {
  if (rule === 'first') return lo;
  if (rule === 'random') return lo + Math.floor(rnd() * (hi - lo + 1));
  if (rule === 'median3') {
    const mid = Math.floor((lo + hi) / 2);
    const c = [lo, mid, hi].sort((x, y) => a[x] - a[y] || x - y);
    return c[1];
  }
  return hi;
}

export type QuickFrame = {
  arr: number[];
  /** Текущият участък; −1, когато всичко е готово. */
  lo: number;
  hi: number;
  /** Границата: вляво от нея (в участъка) са по-малките от опорния. */
  i: number;
  /** Елементът, който се сравнява в момента; −1, ако няма. */
  j: number;
  /** Кои места вече са окончателни. */
  placed: boolean[];
  comparisons: number;
  swaps: number;
  depth: number;
  maxDepth: number;
  /** Край на едно разделяне – опорният елемент току-що е застанал на мястото си. */
  endOfPartition: boolean;
  text: string;
};

/**
 * Бързо сортиране с разделяне по Ломуто: избраният опорен елемент отива в края на участъка,
 * после един указател обхожда участъка и премества по-малките елементи вляво от границата.
 * Връща всички кадри – по един за всяко сравнение и за всяко поставяне на опорния елемент.
 */
export function quickFrames(values: number[], rule: PivotRule, seed = 1): QuickFrame[] {
  const a = values.slice();
  const rnd = mulberry32(seed);
  const placed = a.map(() => false);
  const frames: QuickFrame[] = [];
  let comparisons = 0;
  let swaps = 0;
  let maxDepth = 0;
  const snap = (f: Pick<QuickFrame, 'lo' | 'hi' | 'i' | 'j' | 'depth' | 'text'> & { endOfPartition?: boolean }) =>
    frames.push({ arr: a.slice(), placed: placed.slice(), comparisons, swaps, maxDepth, endOfPartition: false, ...f });

  snap({ lo: 0, hi: a.length - 1, i: 0, j: -1, depth: 0, text: 'Начало: целият масив е един участък.' });
  const stack: { lo: number; hi: number; depth: number }[] = [{ lo: 0, hi: a.length - 1, depth: 1 }];
  while (stack.length) {
    const { lo, hi, depth } = stack.pop()!;
    if (lo > hi) continue;
    if (lo === hi) {
      placed[lo] = true;
      continue;
    }
    maxDepth = Math.max(maxDepth, depth);
    const p = choosePivot(a, lo, hi, rule, rnd);
    if (p !== hi) {
      [a[p], a[hi]] = [a[hi], a[p]];
      swaps++;
    }
    const pivot = a[hi];
    let i = lo;
    snap({ lo, hi, i, j: -1, depth, text: `Участък от ${lo} до ${hi}: опорният елемент е ${pivot}${p !== hi ? ' (преместен в края)' : ''}.` });
    for (let j = lo; j < hi; j++) {
      comparisons++;
      const less = a[j] < pivot;
      const v = a[j];
      if (less) {
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          swaps++;
        }
        i++;
      }
      snap({ lo, hi, i, j: less ? i - 1 : j, depth, text: less ? `${v} < ${pivot} – отива вляво от границата.` : `${v} не е по-малко от ${pivot} – остава вдясно.` });
    }
    if (i !== hi) {
      [a[i], a[hi]] = [a[hi], a[i]];
      swaps++;
    }
    placed[i] = true;
    if (i - 1 === lo) placed[lo] = true;
    if (i + 1 === hi) placed[hi] = true;
    snap({ lo, hi, i, j: -1, depth, endOfPartition: true, text: `Опорният елемент ${pivot} застава на място ${i}: вляво има ${i - lo}, вдясно – ${hi - i} ${hi - i === 1 ? 'елемент' : 'елемента'}.` });
    // първо лявата част – дясната чака в стека
    stack.push({ lo: i + 1, hi, depth: depth + 1 });
    stack.push({ lo, hi: i - 1, depth: depth + 1 });
  }
  for (let k = 0; k < placed.length; k++) placed[k] = true;
  snap({ lo: -1, hi: -1, i: -1, j: -1, depth: 0, text: 'Готово – масивът е подреден.' });
  return frames;
}

/** Само броячите на бързото сортиране – без кадри, за големи масиви. */
export function quickCount(values: number[], rule: PivotRule, seed = 1) {
  const a = values.slice();
  const rnd = mulberry32(seed);
  let comparisons = 0;
  let maxDepth = 0;
  const stack: [number, number, number][] = [[0, a.length - 1, 1]];
  while (stack.length) {
    const [lo, hi, depth] = stack.pop()!;
    if (lo >= hi) continue;
    maxDepth = Math.max(maxDepth, depth);
    const p = choosePivot(a, lo, hi, rule, rnd);
    [a[p], a[hi]] = [a[hi], a[p]];
    const pivot = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      comparisons++;
      if (a[j] < pivot) {
        [a[i], a[j]] = [a[j], a[i]];
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    stack.push([i + 1, hi, depth + 1], [lo, i - 1, depth + 1]);
  }
  return { out: a, comparisons, maxDepth };
}

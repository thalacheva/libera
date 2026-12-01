// Помощни функции за урока „Линейно и двоично търсене“.

export type LinearStep = { i: number; found: boolean };
export type BinaryStep = { lo: number; hi: number; mid: number; found: boolean; goRight: boolean };

/** Линейно търсене: клетките, които се проверяват поред, докато се намери x или масивът свърши. */
export function linearTrace(a: number[], x: number): LinearStep[] {
  const out: LinearStep[] = [];
  for (let i = 0; i < a.length; i++) {
    out.push({ i, found: a[i] === x });
    if (a[i] === x) break;
  }
  return out;
}

/** Двоично търсене в подреден масив: на всяка стъпка интервалът [lo, hi] и проверената среда. */
export function binaryTrace(a: number[], x: number): BinaryStep[] {
  const out: BinaryStep[] = [];
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const found = a[mid] === x;
    out.push({ lo, hi, mid, found, goRight: a[mid] < x });
    if (found) break;
    if (a[mid] < x) lo = mid + 1;
    else hi = mid - 1;
  }
  return out;
}

/** Най-много сравнения при двоично търсене сред n елемента: ⌊log₂ n⌋ + 1. */
export const maxComparisons = (n: number) => (n < 1 ? 0 : Math.floor(Math.log2(n)) + 1);

/** Първата позиция, на която стои елемент ≥ x (като bisect_left в Python). */
export function lowerBound(a: number[], x: number) {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Първата позиция, на която стои елемент > x (като bisect_right в Python). */
export function upperBound(a: number[], x: number) {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] <= x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** За колко дни се извозват пратките поред с камион, който побира най-много capacity килограма на ден. */
export function daysNeeded(weights: number[], capacity: number) {
  const loads: number[][] = [[]];
  let cur = 0;
  for (const w of weights) {
    if (cur + w > capacity && loads[loads.length - 1].length > 0) {
      loads.push([]);
      cur = 0;
    }
    loads[loads.length - 1].push(w);
    cur += w;
  }
  return loads;
}

export type AnswerStep = { lo: number; hi: number; mid: number; ok: boolean };

/** Двоично търсене по отговора: най-малката стойност в [lo, hi], за която условието ok е вярно (то е монотонно). */
export function answerTrace(lo: number, hi: number, ok: (v: number) => boolean) {
  const steps: AnswerStep[] = [];
  let l = lo;
  let h = hi;
  while (l < h) {
    const mid = Math.floor((l + h) / 2);
    const good = ok(mid);
    steps.push({ lo: l, hi: h, mid, ok: good });
    if (good) h = mid;
    else l = mid + 1;
  }
  return { steps, answer: l };
}

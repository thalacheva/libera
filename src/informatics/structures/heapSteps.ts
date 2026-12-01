// Помощни функции за урока „Пирамида и приоритетна опашка“: операциите върху двоична пирамида, записани кадър по кадър.
import type { CellMark } from '~/informatics/ArrayView';

export type HeapFrame = {
  a: number[];
  marks: Record<number, CellMark | undefined>;
  note: string;
  comparisons: number;
  swaps: number;
  /** Колко от първите клетки са пирамида в момента (при сортиране и при добавяне едно по едно). */
  size: number;
};

export const parent = (i: number) => Math.floor((i - 1) / 2);
export const left = (i: number) => 2 * i + 1;
export const right = (i: number) => 2 * i + 2;
export const heightOf = (n: number) => (n < 1 ? 0 : Math.floor(Math.log2(n)));

/** min – най-малкият е в корена; max – най-големият. */
export type Kind = 'min' | 'max';
const above = (kind: Kind, x: number, y: number) => (kind === 'min' ? x < y : x > y);
const word = (kind: Kind) => (kind === 'min' ? 'по-малко' : 'по-голямо');

class Recorder {
  frames: HeapFrame[] = [];
  comparisons = 0;
  swaps = 0;
  constructor(
    public a: number[],
    public size: number,
    private fixed: Record<number, CellMark | undefined> = {}
  ) {}
  /** Клетките извън пирамидата: готовите (при сортиране) или още недобавените. */
  setFixed(fixed: Record<number, CellMark | undefined>) {
    this.fixed = fixed;
  }
  push(note: string, marks: Record<number, CellMark | undefined> = {}) {
    this.frames.push({ a: this.a.slice(), marks: { ...this.fixed, ...marks }, note, comparisons: this.comparisons, swaps: this.swaps, size: this.size });
  }
}

function siftUp(r: Recorder, kind: Kind, start: number) {
  let i = start;
  while (i > 0) {
    const p = parent(i);
    r.comparisons++;
    if (!above(kind, r.a[i], r.a[p])) {
      r.push(`${r.a[i]} не е ${word(kind)} от родителя си ${r.a[p]} – спира тук.`, { [i]: 'active', [p]: 'compare' });
      return;
    }
    r.push(`${r.a[i]} е ${word(kind)} от родителя си ${r.a[p]} – разменят се.`, { [i]: 'swap', [p]: 'swap' });
    [r.a[i], r.a[p]] = [r.a[p], r.a[i]];
    r.swaps++;
    i = p;
    r.push(i === 0 ? `${r.a[i]} стигна до корена.` : `${r.a[i]} се качи с едно ниво.`, { [i]: 'active' });
  }
}

function siftDown(r: Recorder, kind: Kind, start: number) {
  let i = start;
  for (;;) {
    const l = left(i);
    if (l >= r.size) {
      if (i !== start || r.size > 1) r.push(`${r.a[i]} е в листо – няма накъде да слиза.`, { [i]: 'active' });
      return;
    }
    let c = l;
    if (l + 1 < r.size) {
      r.comparisons++;
      if (above(kind, r.a[l + 1], r.a[l])) c = l + 1;
    }
    r.comparisons++;
    if (!above(kind, r.a[c], r.a[i])) {
      r.push(`${r.a[i]} не отстъпва на ${kind === 'min' ? 'по-малкото' : 'по-голямото'} си дете ${r.a[c]} – спира тук.`, { [i]: 'active', [c]: 'compare' });
      return;
    }
    r.push(`${kind === 'min' ? 'По-малкото' : 'По-голямото'} дете е ${r.a[c]} – разменя се с ${r.a[i]}.`, { [i]: 'swap', [c]: 'swap' });
    [r.a[i], r.a[c]] = [r.a[c], r.a[i]];
    r.swaps++;
    i = c;
  }
}

/** Добавяне на v в пирамида a. */
export function insertFrames(a: number[], v: number, kind: Kind = 'min'): HeapFrame[] {
  const r = new Recorder([...a, v], a.length + 1);
  r.push(`${v} застава на първото свободно място – индекс ${a.length}.`, { [a.length]: 'active' });
  siftUp(r, kind, a.length);
  r.push(`Готово: ${r.comparisons} ${r.comparisons === 1 ? 'сравнение' : 'сравнения'}, ${r.swaps} ${r.swaps === 1 ? 'размяна' : 'размени'}.`);
  return r.frames;
}

/** Изваждане на корена. */
export function extractFrames(a: number[], kind: Kind = 'min'): HeapFrame[] {
  const n = a.length;
  const r = new Recorder(a.slice(), n);
  r.push(`Коренът ${a[0]} е ${kind === 'min' ? 'най-малкият' : 'най-големият'} елемент – изваждаме го.`, { 0: 'found' });
  if (n === 1) {
    r.a = [];
    r.size = 0;
    r.push('Пирамидата остана празна.');
    return r.frames;
  }
  r.push(`На негово място идва последният елемент – ${a[n - 1]}.`, { 0: 'found', [n - 1]: 'active' });
  r.a = [a[n - 1], ...a.slice(1, n - 1)];
  r.size = n - 1;
  r.push(`${r.a[0]} е в корена, но свойството е нарушено – започва да потъва.`, { 0: 'active' });
  siftDown(r, kind, 0);
  r.push(`Готово: извадихме ${a[0]} с ${r.comparisons} ${r.comparisons === 1 ? 'сравнение' : 'сравнения'} и ${r.swaps} ${r.swaps === 1 ? 'размяна' : 'размени'}.`);
  return r.frames;
}

/** Построяване отдолу нагоре (методът на Флойд): потъване от последния родител към корена. */
export function buildDownFrames(a: number[], kind: Kind = 'min'): HeapFrame[] {
  const n = a.length;
  const r = new Recorder(a.slice(), n);
  r.push('Листата вече са пирамиди от по един елемент. Започваме от последния родител.');
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    r.push(`Родител на индекс ${i}: ${r.a[i]}. Потъва, докато стане наред с децата си.`, { [i]: 'active' });
    siftDown(r, kind, i);
  }
  r.push(`Готово: ${r.comparisons} сравнения и ${r.swaps} размени.`);
  return r.frames;
}

/** Построяване с n добавяния едно след друго. */
export function buildInsertFrames(a: number[], kind: Kind = 'min'): HeapFrame[] {
  const n = a.length;
  const r = new Recorder(a.slice(), 1);
  const waiting = (from: number) => Object.fromEntries(Array.from({ length: n - from }, (_, k) => [from + k, 'dim' as CellMark]));
  r.setFixed(waiting(1));
  r.push('Първият елемент сам е пирамида. Останалите чакат реда си.');
  for (let i = 1; i < n; i++) {
    r.size = i + 1;
    r.setFixed(waiting(i + 1));
    r.push(`Добавяме ${r.a[i]} на индекс ${i}.`, { [i]: 'active' });
    siftUp(r, kind, i);
  }
  r.setFixed({});
  r.push(`Готово: ${r.comparisons} сравнения и ${r.swaps} размени.`);
  return r.frames;
}

/** Пирамидално сортиране във възходящ ред: max-пирамида, после коренът отива в края. */
export function heapSortFrames(a: number[]): HeapFrame[] {
  const n = a.length;
  const r = new Recorder(a.slice(), n);
  r.push('Първо правим max-пирамида: най-голямото число да е в корена.');
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDownQuiet(r, i);
  r.push(`Пирамидата е готова. Най-голямото число ${r.a[0]} е в началото.`, { 0: 'found' });
  const done: Record<number, CellMark> = {};
  for (let end = n - 1; end > 0; end--) {
    r.push(`Разменяме корена ${r.a[0]} с последния елемент на пирамидата ${r.a[end]}.`, { 0: 'swap', [end]: 'swap' });
    [r.a[0], r.a[end]] = [r.a[end], r.a[0]];
    r.swaps++;
    done[end] = 'done';
    r.size = end;
    r.setFixed({ ...done });
    r.push(`${r.a[end]} е на окончателното си място. Пирамидата се сви до ${end} ${end === 1 ? 'елемент' : 'елемента'}; ${r.a[0]} потъва.`, { 0: 'active' });
    siftDownQuiet(r, 0);
    r.push(`Пирамидата е възстановена – в корена е ${r.a[0]}.`, { 0: 'found' });
  }
  done[0] = 'done';
  r.setFixed({ ...done });
  r.push(`Подредено: ${r.comparisons} сравнения и ${r.swaps} размени.`);
  return r.frames;
}

/** Потъване в max-пирамида без отделен кадър за всяка стъпка – за сортирането, където кадрите иначе стават твърде много. */
function siftDownQuiet(r: Recorder, start: number) {
  let i = start;
  for (;;) {
    const l = left(i);
    if (l >= r.size) return;
    let c = l;
    if (l + 1 < r.size) {
      r.comparisons++;
      if (r.a[l + 1] > r.a[l]) c = l + 1;
    }
    r.comparisons++;
    if (r.a[c] <= r.a[i]) return;
    [r.a[i], r.a[c]] = [r.a[c], r.a[i]];
    r.swaps++;
    i = c;
  }
}

/** Проверка дали масивът е пирамида; връща индекса на първото нарушение или −1. */
export function violation(a: number[], kind: Kind = 'min') {
  for (let i = 1; i < a.length; i++) if (above(kind, a[i], a[parent(i)])) return i;
  return -1;
}

/** Готова min-пирамида от произволни числа (без кадри). */
export function heapify(a: number[], kind: Kind = 'min') {
  const f = buildDownFrames(a, kind);
  return f[f.length - 1].a;
}

/** Поток от числа, от който пазим k-те най-големи в min-пирамида с k елемента. */
export function topKFrames(stream: number[], k: number) {
  const frames: { seen: number; heap: number[]; comparisons: number; note: string; kept: boolean | null }[] = [{ seen: 0, heap: [], comparisons: 0, note: `Пазим ${k}-те най-големи числа. Пирамидата е празна.`, kept: null }];
  let heap: number[] = [];
  let comparisons = 0;
  stream.forEach((x, idx) => {
    if (heap.length < k) {
      const f = insertFrames(heap, x);
      heap = f[f.length - 1].a;
      comparisons += f[f.length - 1].comparisons;
      frames.push({ seen: idx + 1, heap, comparisons, note: `${x} влиза – в пирамидата още има място.`, kept: true });
      return;
    }
    comparisons++;
    if (x <= heap[0]) {
      frames.push({ seen: idx + 1, heap, comparisons, note: `${x} не е по-голямо от корена ${heap[0]} – отпада с едно сравнение.`, kept: false });
      return;
    }
    const out = heap[0];
    const r = new Recorder([x, ...heap.slice(1)], heap.length);
    siftDown(r, 'min', 0);
    heap = r.a;
    comparisons += r.comparisons;
    frames.push({ seen: idx + 1, heap, comparisons, note: `${x} е по-голямо от корена ${out}: ${out} излиза, ${x} влиза и потъва на мястото си.`, kept: true });
  });
  return frames;
}

/** Възпроизводими „случайни“ числа. */
export function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

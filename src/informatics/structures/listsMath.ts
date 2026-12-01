// Помощни функции за урока „Масиви и свързани списъци“.

export type GrowRule = 'double' | 'half' | 'plus1' | 'plus4';

/** Новият капацитет, когато масивът е пълен. */
export const grow = (cap: number, rule: GrowRule) =>
  rule === 'double' ? cap * 2 : rule === 'half' ? Math.max(cap + 1, Math.ceil(cap * 1.5)) : rule === 'plus1' ? cap + 1 : cap + 4;

/**
 * Какво струват n добавяния в края на динамичен масив с начален капацитет 1:
 * колко пъти е заделян нов масив, колко елемента общо са копирани и какъв е капацитетът накрая.
 * last – колко елемента са копирани при последното добавяне (0, ако е имало място).
 */
export function appendCost(n: number, rule: GrowRule) {
  let cap = 1;
  let copies = 0;
  let reallocs = 0;
  let last = 0;
  for (let len = 0; len < n; len++) {
    last = 0;
    if (len === cap) {
      copies += len;
      last = len;
      reallocs++;
      cap = grow(cap, rule);
    }
  }
  return { cap, copies, reallocs, last };
}

/** Адресът на елемент i в масив, който започва от base и има елементи по size байта. */
export const addressOf = (base: number, size: number, i: number) => base + i * size;

/** Възлите, до които се стига от началото по указателите „следващ“; спира при повторение (цикъл). */
export function reachable(head: string | null, next: Record<string, string | null>) {
  const seen: string[] = [];
  let cycle = false;
  for (let v = head; v !== null; v = next[v] ?? null) {
    if (seen.includes(v)) {
      cycle = true;
      break;
    }
    seen.push(v);
  }
  return { seen, cycle };
}

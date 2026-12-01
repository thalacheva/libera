// Помощни функции за урока „Прости сортировки“: трите алгоритъма като списък от стъпки, инверсии, размени.
import type { CellMark } from '~/informatics/ArrayView';

export type SortAlgo = 'bubble' | 'selection' | 'insertion';

export type SortStep = {
  arr: number[];
  marks: Record<number, CellMark | undefined>;
  pointers: { index: number; label: string }[];
  comparisons: number;
  swaps: number;
  text: string;
  done?: boolean;
};

/** Брой инверсии: двойки (i, j) с i < j и a[i] > a[j]. */
export function inversions(a: number[]) {
  let k = 0;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) k++;
  return k;
}

/** Колко размени прави пряката селекция (разменя само когато най-малкият не е вече на мястото си). */
export function selectionSwaps(a: number[]) {
  const b = a.slice();
  let swaps = 0;
  for (let i = 0; i < b.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < b.length; j++) if (b[j] < b[m]) m = j;
    if (m !== i) {
      [b[i], b[m]] = [b[m], b[i]];
      swaps++;
    }
  }
  return swaps;
}

/** Размените при първото минаване на метода на мехурчето и масивът след него. */
export function bubbleFirstPass(a: number[]) {
  const b = a.slice();
  let swaps = 0;
  for (let j = 0; j + 1 < b.length; j++)
    if (b[j] > b[j + 1]) {
      [b[j], b[j + 1]] = [b[j + 1], b[j]];
      swaps++;
    }
  return { swaps, after: b };
}

const range = (from: number, to: number, mark: CellMark) => {
  const m: Record<number, CellMark> = {};
  for (let i = from; i <= to; i++) m[i] = mark;
  return m;
};

/** Всички стъпки на избрания алгоритъм върху масива – по една стъпка за всяко сравнение и всяка размяна. */
export function sortSteps(algo: SortAlgo, input: number[]): SortStep[] {
  const a = input.slice();
  const n = a.length;
  const steps: SortStep[] = [];
  let comparisons = 0;
  let swaps = 0;
  const push = (marks: SortStep['marks'], pointers: SortStep['pointers'], text: string, done = false) =>
    steps.push({ arr: a.slice(), marks, pointers, comparisons, swaps, text, done });

  if (algo === 'bubble') {
    push({}, [], 'Начало. Сравняваме съседите отляво надясно и разменяме тези, които са в грешен ред.');
    let end = n - 1;
    for (; end > 0; end--) {
      let swapped = false;
      for (let j = 0; j < end; j++) {
        const sorted = range(end + 1, n - 1, 'done');
        comparisons++;
        if (a[j] > a[j + 1]) {
          push({ ...sorted, [j]: 'compare', [j + 1]: 'compare' }, [{ index: j, label: 'j' }], `${a[j]} > ${a[j + 1]} – в грешен ред са, разменяме ги.`);
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swaps++;
          swapped = true;
          push({ ...sorted, [j]: 'swap', [j + 1]: 'swap' }, [{ index: j, label: 'j' }], `Разменени. По-голямото число ${a[j + 1]} „изплува“ надясно.`);
        } else {
          push({ ...sorted, [j]: 'compare', [j + 1]: 'compare' }, [{ index: j, label: 'j' }], `${a[j]} ≤ ${a[j + 1]} – в правилен ред са, продължаваме.`);
        }
      }
      if (!swapped) {
        push(range(0, n - 1, 'done'), [], 'В това минаване нямаше нито една размяна – масивът е нареден и спираме по-рано.', true);
        return steps;
      }
      push(range(end, n - 1, 'done'), [], `Край на минаването: ${a[end]} е на окончателното си място. Следващото минаване е с едно сравнение по-късо.`);
    }
    push(range(0, n - 1, 'done'), [], 'Остана един елемент – масивът е нареден.', true);
    return steps;
  }

  if (algo === 'selection') {
    push({}, [], 'Начало. Търсим най-малкия елемент и го слагаме най-отпред; после – най-малкия от останалите.');
    for (let i = 0; i < n - 1; i++) {
      let m = i;
      const sorted = range(0, i - 1, 'done');
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        const smaller = a[j] < a[m];
        push(
          { ...sorted, [m]: 'pivot', [j]: 'compare' },
          [
            { index: i, label: 'i' },
            { index: m, label: 'мин' },
          ],
          smaller ? `${a[j]} < ${a[m]} – намерихме по-малък; запомняме мястото му.` : `${a[j]} не е по-малко от ${a[m]} – най-малкият досега остава ${a[m]}.`
        );
        if (smaller) m = j;
      }
      if (m !== i) {
        [a[i], a[m]] = [a[m], a[i]];
        swaps++;
        push({ ...sorted, [i]: 'swap', [m]: 'swap' }, [{ index: i, label: 'i' }], `Най-малкият от останалите е ${a[i]}: разменяме го с елемента на място ${i}.`);
      } else {
        push({ ...sorted, [i]: 'done' }, [{ index: i, label: 'i' }], `Най-малкият от останалите – ${a[i]} – вече е на място ${i}. Размяна не е нужна.`);
      }
    }
    push(range(0, n - 1, 'done'), [], 'Последният елемент е най-големият – масивът е нареден.', true);
    return steps;
  }

  push({ 0: 'done' }, [], 'Начало. Първият елемент сам по себе си е наредена част. Вмъкваме следващите един по един.');
  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0) {
      const sorted = range(0, i, 'done');
      comparisons++;
      if (a[j - 1] > a[j]) {
        push({ ...sorted, [j - 1]: 'compare', [j]: 'active' }, [{ index: i, label: 'i' }], `${a[j - 1]} > ${a[j]} – новият елемент трябва да мине наляво.`);
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        swaps++;
        j--;
        push({ ...sorted, [j]: 'active', [j + 1]: 'swap' }, [{ index: i, label: 'i' }], `Разменени. ${a[j]} се придвижи с едно място наляво.`);
      } else {
        push({ ...sorted, [j - 1]: 'compare', [j]: 'active' }, [{ index: i, label: 'i' }], `${a[j - 1]} ≤ ${a[j]} – новият елемент е на мястото си. Първите ${i + 1} са наредени.`);
        break;
      }
    }
    if (j === 0) push({ ...range(0, i, 'done'), 0: 'active' }, [{ index: i, label: 'i' }], `${a[0]} стигна до началото. Първите ${i + 1} са наредени.`);
  }
  push(range(0, n - 1, 'done'), [], 'Всички елементи са вмъкнати – масивът е нареден.', true);
  return steps;
}

export type Rec = { name: string; grade: number };

/** Сортиране чрез вмъкване по оценка – устойчиво: мести елемента наляво само покрай СТРОГО по-големи. */
export function stableByGrade(recs: Rec[]) {
  const a = recs.slice();
  for (let i = 1; i < a.length; i++) for (let j = i; j > 0 && a[j - 1].grade > a[j].grade; j--) [a[j - 1], a[j]] = [a[j], a[j - 1]];
  return a;
}

/** Пряка селекция по оценка – неустойчива: далечната размяна може да прескочи равен елемент. */
export function selectionByGrade(recs: Rec[]) {
  const a = recs.slice();
  for (let i = 0; i < a.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) if (a[j].grade < a[m].grade) m = j;
    [a[i], a[m]] = [a[m], a[i]];
  }
  return a;
}

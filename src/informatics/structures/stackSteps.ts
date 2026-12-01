// Помощни функции за урока „Стек, опашка и дек“.

const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const OPEN = new Set(['(', '[', '{']);

export type BracketStep = {
  /** Стекът СЛЕД обработката на знака. */
  stack: string[];
  note: string;
  error: boolean;
};

/** Проверка на скоби знак по знак. Спира при първата грешка. */
export function bracketSteps(s: string) {
  const steps: BracketStep[] = [];
  const stack: string[] = [];
  let errorAt = -1;
  let maxDepth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (OPEN.has(ch)) {
      stack.push(ch);
      maxDepth = Math.max(maxDepth, stack.length);
      steps.push({ stack: [...stack], note: `„${ch}“ е отваряща – слагаме я на върха.`, error: false });
    } else if (stack.length === 0) {
      errorAt = i;
      steps.push({ stack: [], note: `„${ch}“ е затваряща, а стекът е празен – няма какво да затвори.`, error: true });
      break;
    } else if (stack[stack.length - 1] !== PAIR[ch]) {
      errorAt = i;
      steps.push({ stack: [...stack], note: `„${ch}“ не подхожда на върха „${stack[stack.length - 1]}“ – скобите са преплетени.`, error: true });
      break;
    } else {
      const top = stack.pop();
      steps.push({ stack: [...stack], note: `„${ch}“ затваря върха „${top}“ – махаме го.`, error: false });
    }
  }
  const ok = errorAt < 0 && stack.length === 0;
  return { steps, ok, errorAt, left: errorAt < 0 ? stack.length : 0, maxDepth };
}

export type Token = number | '+' | '−' | '×' | '÷' | '(' | ')';

/** Разбива израз на числа, знаци и скоби; null при непознат знак. */
export function tokenize(expr: string): Token[] | null {
  const out: Token[] = [];
  const map: Record<string, Token> = { '+': '+', '-': '−', '−': '−', '*': '×', '×': '×', '·': '×', '/': '÷', '÷': '÷', ':': '÷', '(': '(', ')': ')' };
  for (let i = 0; i < expr.length; ) {
    const ch = expr[i];
    if (ch === ' ') i++;
    else if (/\d/.test(ch)) {
      let j = i;
      while (j < expr.length && /\d/.test(expr[j])) j++;
      out.push(Number(expr.slice(i, j)));
      i = j;
    } else if (map[ch]) {
      out.push(map[ch]);
      i++;
    } else return null;
  }
  return out;
}

const PRIORITY: Record<string, number> = { '+': 1, '−': 1, '×': 2, '÷': 2 };

export type ConvertStep = { token: Token; output: Token[]; ops: Token[]; note: string };

/** От обикновен (инфиксен) запис към обратен полски запис с един стек за знаците. null – ако изразът е сгрешен. */
export function toPostfix(tokens: Token[]): { steps: ConvertStep[]; output: Token[] } | null {
  const output: Token[] = [];
  const ops: Token[] = [];
  const steps: ConvertStep[] = [];
  let expectNumber = true;
  for (const t of tokens) {
    let note: string;
    if (typeof t === 'number') {
      if (!expectNumber) return null;
      output.push(t);
      expectNumber = false;
      note = `Числото ${t} отива направо в изхода.`;
    } else if (t === '(') {
      if (!expectNumber) return null;
      ops.push(t);
      note = 'Отварящата скоба чака на стека.';
    } else if (t === ')') {
      if (expectNumber) return null;
      let moved = 0;
      while (ops.length && ops[ops.length - 1] !== '(') {
        output.push(ops.pop()!);
        moved++;
      }
      if (!ops.length) return null;
      ops.pop();
      note = `Затваряща скоба: ${moved ? `${moved} ${moved === 1 ? 'знак излиза' : 'знака излизат'} от стека в изхода и` : ''} скобата „(“ се маха.`;
    } else {
      if (expectNumber) return null;
      let moved = 0;
      while (ops.length && ops[ops.length - 1] !== '(' && PRIORITY[ops[ops.length - 1] as string] >= PRIORITY[t]) {
        output.push(ops.pop()!);
        moved++;
      }
      ops.push(t);
      expectNumber = true;
      note = moved ? `Преди „${t}“ от стека излизат ${moved === 1 ? 'знакът' : 'знаците'} със същото или по-високо предимство; после „${t}“ ляга на стека.` : `„${t}“ ляга на стека.`;
    }
    steps.push({ token: t, output: [...output], ops: [...ops], note });
  }
  if (expectNumber) return null;
  while (ops.length) {
    const op = ops.pop()!;
    if (op === '(') return null;
    output.push(op);
  }
  return { steps, output };
}

export type EvalStep = { stack: number[]; note: string; error: boolean };

/** Пресмятане на обратен полски запис със стек от числа. */
export function evalPostfix(tokens: Token[]) {
  const steps: EvalStep[] = [];
  const stack: number[] = [];
  let maxDepth = 0;
  let failed = false;
  for (const t of tokens) {
    if (typeof t === 'number') {
      stack.push(t);
      steps.push({ stack: [...stack], note: `Число – слагаме ${fmt(t)} на стека.`, error: false });
    } else if (t === '(' || t === ')' || stack.length < 2) {
      steps.push({ stack: [...stack], note: `За „${t}“ са нужни две числа, а на стека има ${stack.length}.`, error: true });
      failed = true;
      break;
    } else {
      const b = stack.pop()!;
      const a = stack.pop()!;
      if (t === '÷' && b === 0) {
        steps.push({ stack: [...stack], note: 'Деление на нула – изразът няма стойност.', error: true });
        failed = true;
        break;
      }
      const r = t === '+' ? a + b : t === '−' ? a - b : t === '×' ? a * b : a / b;
      stack.push(r);
      steps.push({ stack: [...stack], note: `Знак – взимаме двете горни числа: ${fmt(a)} ${t} ${fmt(b)} = ${fmt(r)}, и връщаме резултата.`, error: false });
    }
    maxDepth = Math.max(maxDepth, stack.length);
  }
  const ok = !failed && stack.length === 1;
  return { steps, ok, failed, value: ok ? stack[0] : null, left: stack.length, maxDepth };
}

export const fmt = (v: number) => (Number.isInteger(v) ? String(v).replace('-', '−') : v.toLocaleString('bg-BG', { maximumFractionDigits: 3 }).replace('-', '−'));

export type MonoStep = {
  /** Индексите в стека СЛЕД стъпката (дъно → връх). */
  stack: number[];
  /** Кои индекси са получили отговор на тази стъпка. */
  popped: number[];
  answer: (number | null)[];
  /** Общо слагания и махания дотук. */
  ops: number;
};

/** „Следващ по-голям елемент“ с монотонен стек: по една стъпка за всеки елемент. */
export function nextGreaterSteps(a: number[]) {
  const steps: MonoStep[] = [];
  const stack: number[] = [];
  const answer: (number | null)[] = a.map(() => null);
  let ops = 0;
  for (let i = 0; i < a.length; i++) {
    const popped: number[] = [];
    while (stack.length && a[stack[stack.length - 1]] < a[i]) {
      const j = stack.pop()!;
      answer[j] = i;
      popped.push(j);
      ops++;
    }
    stack.push(i);
    ops++;
    steps.push({ stack: [...stack], popped, answer: [...answer], ops });
  }
  return steps;
}

/** Сравненията на наивното решение: от всеки елемент надясно до първия по-голям. */
export function naiveComparisons(a: number[]) {
  let c = 0;
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++) {
      c++;
      if (a[j] > a[i]) break;
    }
  return c;
}

/** Максимумите на всички прозорци с дължина k – с дек от индекси. */
export function windowMax(a: number[], k: number) {
  const dq: number[] = [];
  const out: number[] = [];
  for (let i = 0; i < a.length; i++) {
    while (dq.length && a[dq[dq.length - 1]] <= a[i]) dq.pop();
    dq.push(i);
    if (dq[0] <= i - k) dq.shift();
    if (i >= k - 1) out.push(a[dq[0]]);
  }
  return out;
}

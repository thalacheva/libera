// Помощни функции за урока „Рекурсия“: проследяване на извикванията, ханойски кули, дърво на Фибоначи.

/** Една рамка на стека: кое извикване е, с какъв надпис и какво е върнало (ако вече е приключило). */
export type Frame = { label: string; result?: string; note: string };
/** Състояние след една стъпка: стекът (дъното е първо) и обяснение какво се е случило. */
export type StackState = { stack: Frame[]; text: string; kind: 'call' | 'base' | 'return' | 'done' };

type Fn = {
  id: string;
  title: string;
  /** Редовете на функцията на Python – показват се над стека. */
  code: string[];
  args: number[][];
  run: (args: number[]) => StackState[];
};

/** Общ „записвач“: build вика call() при влизане и ret() при връщане; получаваме всички състояния на стека поред. */
function recorder() {
  const states: StackState[] = [];
  const stack: Frame[] = [];
  const snap = (text: string, kind: StackState['kind']) => states.push({ stack: stack.map(f => ({ ...f })), text, kind });
  return {
    states,
    call(label: string, note: string, text: string) {
      stack.push({ label, note });
      snap(text, 'call');
    },
    base(value: string, text: string) {
      stack[stack.length - 1].result = value;
      snap(text, 'base');
      stack.pop();
    },
    ret(value: string, text: string) {
      stack[stack.length - 1].result = value;
      snap(text, 'return');
      stack.pop();
    },
    done(text: string) {
      snap(text, 'done');
    },
  };
}

function factorialTrace([n]: number[]) {
  const r = recorder();
  const go = (k: number): number => {
    r.call(`factorial(${k})`, k === 0 ? 'базов случай' : `чака factorial(${k - 1})`, k === 0 ? 'Стигнахме до factorial(0) – базовия случай.' : `factorial(${k}) има нужда от factorial(${k - 1}) и го извиква. Самото то спира и чака.`);
    if (k === 0) {
      r.base('1', 'factorial(0) връща 1, без да вика никого. Рамката му се маха от стека.');
      return 1;
    }
    const sub = go(k - 1);
    r.ret(String(k * sub), `factorial(${k}) получава ${sub} и връща ${k} · ${sub} = ${k * sub}.`);
    return k * sub;
  };
  const v = go(n);
  r.done(`Стекът е празен. factorial(${n}) = ${v}.`);
  return r.states;
}

function digitsTrace([n]: number[]) {
  const r = recorder();
  const go = (k: number): number => {
    r.call(`digits(${k})`, k < 10 ? 'базов случай' : `чака digits(${Math.floor(k / 10)})`, k < 10 ? `${k} е едноцифрено – базов случай.` : `digits(${k}) отделя последната цифра ${k % 10} и извиква digits(${Math.floor(k / 10)}) за останалото.`);
    if (k < 10) {
      r.base(String(k), `digits(${k}) връща ${k}.`);
      return k;
    }
    const sub = go(Math.floor(k / 10));
    r.ret(String(sub + (k % 10)), `digits(${k}) получава ${sub} и връща ${sub} + ${k % 10} = ${sub + (k % 10)}.`);
    return sub + (k % 10);
  };
  const v = go(n);
  r.done(`Стекът е празен. Сборът на цифрите на ${n} е ${v}.`);
  return r.states;
}

function powerTrace([a, n]: number[]) {
  const r = recorder();
  const go = (k: number): number => {
    const even = k % 2 === 0;
    r.call(
      `power(${a}, ${k})`,
      k === 0 ? 'базов случай' : even ? `чака power(${a}, ${k / 2})` : `чака power(${a}, ${k - 1})`,
      k === 0 ? 'Показателят е 0 – базов случай.' : even ? `${k} е четно: стига ни power(${a}, ${k / 2}), повдигнато на квадрат.` : `${k} е нечетно: вземаме едно ${a} отделно и извикваме power(${a}, ${k - 1}).`
    );
    if (k === 0) {
      r.base('1', `power(${a}, 0) връща 1.`);
      return 1;
    }
    if (even) {
      const half = go(k / 2);
      r.ret(String(half * half), `power(${a}, ${k}) получава ${half} и връща ${half} · ${half} = ${half * half}.`);
      return half * half;
    }
    const sub = go(k - 1);
    r.ret(String(a * sub), `power(${a}, ${k}) получава ${sub} и връща ${a} · ${sub} = ${a * sub}.`);
    return a * sub;
  };
  const v = go(n);
  r.done(`Стекът е празен. ${a} на степен ${n} е ${v}.`);
  return r.states;
}

export const TRACED: Fn[] = [
  {
    id: 'factorial',
    title: 'факториел',
    code: ['def factorial(n):', '    if n == 0:', '        return 1', '    return n * factorial(n - 1)'],
    args: [[3], [4], [5]],
    run: factorialTrace,
  },
  {
    id: 'digits',
    title: 'сбор на цифрите',
    code: ['def digits(n):', '    if n < 10:', '        return n', '    return digits(n // 10) + n % 10'],
    args: [[472], [4096], [90817]],
    run: digitsTrace,
  },
  {
    id: 'power',
    title: 'бързо степенуване',
    code: ['def power(a, n):', '    if n == 0:', '        return 1', '    if n % 2 == 0:', '        half = power(a, n // 2)', '        return half * half', '    return a * power(a, n - 1)'],
    args: [
      [2, 10],
      [3, 5],
      [2, 13],
    ],
    run: powerTrace,
  },
];

// ---------- Ханойски кули ----------

export type Move = { disk: number; from: number; to: number; call: string };
const PEG = ['А', 'Б', 'В'];

/** Най-късото решение: преместваме n − 1 диска на помощния стълб, най-големия – на целта, и n − 1 върху него. */
export function hanoiMoves(n: number, from = 0, to = 2, via = 1, out: Move[] = []): Move[] {
  if (n === 0) return out;
  hanoiMoves(n - 1, from, via, to, out);
  out.push({ disk: n, from, to, call: `hanoi(${n}, ${PEG[from]} → ${PEG[to]})` });
  hanoiMoves(n - 1, via, to, from, out);
  return out;
}

export const pegName = (i: number) => PEG[i];

// ---------- Числа на Фибоначи ----------

export function fibNumber(n: number) {
  let a = 0;
  let b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}

/** Колко извиквания прави наивната рекурсия за fib(n): C(n) = C(n−1) + C(n−2) + 1 = 2·F(n+1) − 1. */
export const fibCalls = (n: number) => 2 * fibNumber(n + 1) - 1;

export type TreeNode = { n: number; x: number; depth: number; children: TreeNode[] };

/** Дървото на извикванията на fib(n); листата получават поредни места по x, родителят е над средата на децата си. */
export function fibTree(n: number) {
  let leaf = 0;
  let maxDepth = 0;
  const build = (k: number, depth: number): TreeNode => {
    maxDepth = Math.max(maxDepth, depth);
    if (k < 2) return { n: k, x: leaf++, depth, children: [] };
    const children = [build(k - 1, depth + 1), build(k - 2, depth + 1)];
    return { n: k, x: (children[0].x + children[1].x) / 2, depth, children };
  };
  const root = build(n, 0);
  return { root, leaves: leaf, maxDepth };
}

/** Брой умножения и извиквания на бързото степенуване за показател n (без умноженията по 1 да се пропускат). */
export function powerCost(n: number) {
  let calls = 1;
  let squarings = 0;
  let extra = 0;
  for (let k = n; k > 0; ) {
    calls++;
    if (k % 2 === 0) {
      squarings++;
      k /= 2;
    } else {
      extra++;
      k -= 1;
    }
  }
  return { calls, squarings, extra, total: squarings + extra };
}

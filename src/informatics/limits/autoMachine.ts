// Крайни автомати и регулярни изрази за лабораториите на урока „Автомати и регулярни изрази“.

export type Pos = { x: number; y: number; loop?: 'up' | 'down' };

/** Детерминиран краен автомат: от всяко състояние по всеки знак има точно един преход. */
export type Dfa = {
  states: string[];
  alphabet: string[];
  start: string;
  accept: string[];
  delta: Record<string, Record<string, string>>;
};

/** Ребро в чертежа: всички знаци между две състояния са събрани в един надпис. */
export type DrawEdge = { from: string; to: string; label: string };

/** Състоянията, през които минава автоматът: първото е началното, после по едно за всеки знак. */
export function runDfa(d: Dfa, input: string[]): string[] {
  const path = [d.start];
  for (const ch of input) path.push(d.delta[path[path.length - 1]][ch]);
  return path;
}

/** Преходите като ребра за чертежа – знаците с еднакво начало и край се сливат („0, 1“). */
export function dfaEdges(d: Dfa): DrawEdge[] {
  const edges: DrawEdge[] = [];
  for (const q of d.states)
    for (const ch of d.alphabet) {
      const to = d.delta[q][ch];
      const e = edges.find(x => x.from === q && x.to === to);
      if (e) e.label += `, ${ch}`;
      else edges.push({ from: q, to, label: ch });
    }
  return edges;
}

export type Preset = Dfa & {
  id: string;
  title: string;
  /** Какво „приема“ автоматът – с думи. */
  about: string;
  pos: Record<string, Pos>;
  /** Какво означава всяко състояние. */
  meaning: Record<string, string>;
  /** Примерен вход за начало. */
  sample: string[];
};

export const PRESETS: Preset[] = [
  {
    id: 'turnstile',
    title: 'турникет',
    about: 'Знаците са действия: м – пускаш монета, б – буташ. Приема, ако накрая турникетът е отключен.',
    states: ['З', 'О'],
    alphabet: ['м', 'б'],
    start: 'З',
    accept: ['О'],
    delta: { З: { м: 'О', б: 'З' }, О: { м: 'О', б: 'З' } },
    pos: { З: { x: 100, y: 95 }, О: { x: 240, y: 95 } },
    meaning: { З: 'заключен', О: 'отключен' },
    sample: ['б', 'м', 'б', 'б', 'м'],
  },
  {
    id: 'even-ones',
    title: 'четен брой единици',
    about: 'Приема низовете от 0 и 1, в които единиците са четен брой.',
    states: ['Ч', 'Н'],
    alphabet: ['0', '1'],
    start: 'Ч',
    accept: ['Ч'],
    delta: { Ч: { '0': 'Ч', '1': 'Н' }, Н: { '0': 'Н', '1': 'Ч' } },
    pos: { Ч: { x: 100, y: 95 }, Н: { x: 240, y: 95 } },
    meaning: { Ч: 'дотук четен брой единици', Н: 'дотук нечетен брой единици' },
    sample: ['1', '0', '1', '1'],
  },
  {
    id: 'mod3',
    title: 'дели се на 3',
    about: 'Чете двоично число от най-старшия бит. Приема, ако числото се дели на 3.',
    states: ['0', '1', '2'],
    alphabet: ['0', '1'],
    start: '0',
    accept: ['0'],
    delta: { '0': { '0': '0', '1': '1' }, '1': { '0': '2', '1': '0' }, '2': { '0': '1', '1': '2' } },
    pos: { '0': { x: 60, y: 95 }, '1': { x: 170, y: 95 }, '2': { x: 280, y: 95 } },
    meaning: { '0': 'остатък 0 при деление на 3', '1': 'остатък 1', '2': 'остатък 2' },
    sample: ['1', '0', '0', '1'],
  },
  {
    id: 'ends-ab',
    title: 'завършва на „аб“',
    about: 'Приема низовете от а и б, които завършват на „аб“.',
    states: ['p', 'q', 'r'],
    alphabet: ['а', 'б'],
    start: 'p',
    accept: ['r'],
    delta: { p: { а: 'q', б: 'p' }, q: { а: 'q', б: 'r' }, r: { а: 'q', б: 'p' } },
    pos: { p: { x: 60, y: 80, loop: 'down' }, q: { x: 170, y: 80, loop: 'down' }, r: { x: 280, y: 80 } },
    meaning: { p: 'нищо полезно накрая', q: 'последният знак е „а“', r: 'последните два знака са „аб“' },
    sample: ['б', 'а', 'а', 'б'],
  },
  {
    id: 'no-11',
    title: 'без две единици една до друга',
    about: 'Приема низовете от 0 и 1, в които никъде няма „11“.',
    states: ['A', 'B', 'X'],
    alphabet: ['0', '1'],
    start: 'A',
    accept: ['A', 'B'],
    delta: { A: { '0': 'A', '1': 'B' }, B: { '0': 'A', '1': 'X' }, X: { '0': 'X', '1': 'X' } },
    pos: { A: { x: 60, y: 95 }, B: { x: 170, y: 95 }, X: { x: 280, y: 95 } },
    meaning: { A: 'последният знак не е 1', B: 'последният знак е 1', X: 'капан – вече е имало „11“' },
    sample: ['1', '0', '1', '1', '0'],
  },
];

// ---------- „Построй сам“ ----------

export type Goal = { id: string; title: string; ok: (s: string) => boolean };

export const GOALS: Goal[] = [
  { id: 'even-zeros', title: 'четен брой нули', ok: s => (s.split('0').length - 1) % 2 === 0 },
  { id: 'ends-1', title: 'завършва на 1', ok: s => s.endsWith('1') },
  { id: 'has-11', title: 'съдържа „11“', ok: s => s.includes('11') },
  { id: 'len-3', title: 'дължината се дели на 3', ok: s => s.length % 3 === 0 },
  { id: 'no-00', title: 'не съдържа „00“', ok: s => !s.includes('00') },
  { id: 'div-3', title: 'двоично число, което се дели на 3', ok: s => (s === '' ? 0 : parseInt(s, 2)) % 3 === 0 },
];

/** Всички низове от 0 и 1 с дължина до maxLen, по-късите първи. */
export function binaryStrings(maxLen: number): string[] {
  const out = [''];
  let level = [''];
  for (let n = 1; n <= maxLen; n++) {
    level = level.flatMap(s => [s + '0', s + '1']);
    out.push(...level);
  }
  return out;
}

const ALL = binaryStrings(8);

/** Сравнява автомата с целта върху всички низове до дължина 8; връща най-късия низ, за който се различават. */
export function checkGoal(d: Dfa, goal: Goal): { tested: number; wrong: string | null; shouldAccept: boolean } {
  for (const s of ALL) {
    const path = runDfa(d, s.split(''));
    const got = d.accept.includes(path[path.length - 1]);
    const want = goal.ok(s);
    if (got !== want) return { tested: ALL.length, wrong: s, shouldAccept: want };
  }
  return { tested: ALL.length, wrong: null, shouldAccept: false };
}

// ---------- Регулярни изрази ----------

type Node =
  | { kind: 'char'; ch: string }
  | { kind: 'any' }
  | { kind: 'empty' }
  | { kind: 'cat'; a: Node; b: Node }
  | { kind: 'alt'; a: Node; b: Node }
  | { kind: 'star'; a: Node }
  | { kind: 'plus'; a: Node }
  | { kind: 'opt'; a: Node };

/** Недетерминиран автомат с ε-преходи; ch === null е „всеки знак“ (точката). */
export type Nfa = { size: number; start: number; end: number; eps: number[][]; step: { ch: string | null; to: number }[][] };

const SPECIAL = '|*+?()';

/** Разбор на прост регулярен израз: знаци, точка, |, *, +, ?, скоби. Хвърля грешка с обяснение на български. */
function parse(src: string): Node {
  let i = 0;
  const atom = (): Node => {
    const c = src[i];
    if (c === '(') {
      i++;
      const inner = alt();
      if (src[i] !== ')') throw new Error('Липсва затваряща скоба.');
      i++;
      return inner;
    }
    if (c === undefined || c === ')' || c === '|') return { kind: 'empty' };
    if (c === '*' || c === '+' || c === '?') throw new Error(`Знакът ${c} трябва да стои след нещо.`);
    i++;
    return c === '.' ? { kind: 'any' } : { kind: 'char', ch: c };
  };
  const repeat = (): Node => {
    let node = atom();
    while (src[i] === '*' || src[i] === '+' || src[i] === '?') {
      node = { kind: src[i] === '*' ? 'star' : src[i] === '+' ? 'plus' : 'opt', a: node };
      i++;
    }
    return node;
  };
  const cat = (): Node => {
    let node: Node | null = null;
    while (i < src.length && src[i] !== ')' && src[i] !== '|') {
      const next = repeat();
      node = node ? { kind: 'cat', a: node, b: next } : next;
    }
    return node ?? { kind: 'empty' };
  };
  const alt = (): Node => {
    let node = cat();
    while (src[i] === '|') {
      i++;
      node = { kind: 'alt', a: node, b: cat() };
    }
    return node;
  };
  const tree = alt();
  if (i < src.length) throw new Error('Излишна затваряща скоба.');
  return tree;
}

/** Построение на Томпсън: за всяко действие в израза – по едно малко парче автомат. */
function build(tree: Node): Nfa {
  const eps: number[][] = [];
  const step: { ch: string | null; to: number }[][] = [];
  const fresh = () => {
    eps.push([]);
    step.push([]);
    return eps.length - 1;
  };
  const go = (n: Node): [number, number] => {
    const s = fresh();
    const e = fresh();
    if (n.kind === 'char') step[s].push({ ch: n.ch, to: e });
    else if (n.kind === 'any') step[s].push({ ch: null, to: e });
    else if (n.kind === 'empty') eps[s].push(e);
    else if (n.kind === 'cat') {
      const [as, ae] = go(n.a);
      const [bs, be] = go(n.b);
      eps[s].push(as);
      eps[ae].push(bs);
      eps[be].push(e);
    } else if (n.kind === 'alt') {
      const [as, ae] = go(n.a);
      const [bs, be] = go(n.b);
      eps[s].push(as, bs);
      eps[ae].push(e);
      eps[be].push(e);
    } else {
      const [as, ae] = go(n.a);
      eps[s].push(as);
      eps[ae].push(e);
      if (n.kind !== 'opt') eps[ae].push(as); // повторение
      if (n.kind !== 'plus') eps[s].push(e); // може и нула пъти
    }
    return [s, e];
  };
  const [start, end] = go(tree);
  return { size: eps.length, start, end, eps, step };
}

function closure(nfa: Nfa, set: Set<number>): Set<number> {
  const stack = [...set];
  const out = new Set(set);
  while (stack.length) {
    const q = stack.pop()!;
    for (const t of nfa.eps[q])
      if (!out.has(t)) {
        out.add(t);
        stack.push(t);
      }
  }
  return out;
}

function move(nfa: Nfa, set: Set<number>, ch: string): Set<number> {
  const out = new Set<number>();
  for (const q of set) for (const t of nfa.step[q]) if (t.ch === null || t.ch === ch) out.add(t.to);
  return closure(nfa, out);
}

export type Regex = { nfa: Nfa; literals: string[]; hasAny: boolean };

/** Превръща израза в автомат; при грешка връща текста ѝ. */
export function compile(src: string): Regex | { error: string } {
  for (const c of src) if (c === '[' || c === ']' || c === '\\' || c === '{' || c === '}') return { error: `Тази малка лаборатория не разбира знака ${c} – ползвай букви, точка, | * + ? и скоби.` };
  try {
    const nfa = build(parse(src));
    const literals = [...new Set([...src].filter(c => !SPECIAL.includes(c) && c !== '.'))];
    return { nfa, literals, hasAny: src.includes('.') };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/** Съвпада ли ЦЕЛИЯТ низ с израза (като re.fullmatch). */
export function matches(rx: Regex, word: string): boolean {
  let cur = closure(rx.nfa, new Set([rx.nfa.start]));
  for (const ch of word) {
    cur = move(rx.nfa, cur, ch);
    if (cur.size === 0) return false;
  }
  return cur.has(rx.nfa.end);
}

/** Брой състояния на детерминирания автомат от построяването на подмножествата (без празното множество – капана). */
export function dfaSize(rx: Regex, limit = 3000): number {
  const alphabet = [...rx.literals];
  if (rx.hasAny || alphabet.length === 0) alphabet.push('\u0000'); // „някакъв друг знак“
  const key = (s: Set<number>) => [...s].sort((a, b) => a - b).join(',');
  const first = closure(rx.nfa, new Set([rx.nfa.start]));
  const seen = new Set([key(first)]);
  const todo = [first];
  while (todo.length && seen.size < limit) {
    const s = todo.pop()!;
    for (const ch of alphabet) {
      const t = move(rx.nfa, s, ch);
      if (t.size === 0) continue;
      const k = key(t);
      if (!seen.has(k)) {
        seen.add(k);
        todo.push(t);
      }
    }
  }
  return seen.size;
}

// ---------- „k-тият знак от края е 1“ ----------

/** Активните състояния q0…qk на недетерминирания автомат след всеки прочетен знак (първият елемент е началото). */
export function kthFrames(k: number, input: string[]): boolean[][] {
  let cur = Array.from({ length: k + 1 }, (_, i) => i === 0);
  const frames = [cur];
  for (const ch of input) {
    const next = Array.from({ length: k + 1 }, () => false);
    next[0] = true; // q0 остава активно при всеки знак
    if (ch === '1') next[1] = true; // „познаваме“, че тази единица е k-тата от края
    for (let i = 1; i < k; i++) if (cur[i]) next[i + 1] = true;
    cur = next;
    frames.push(cur);
  }
  return frames;
}

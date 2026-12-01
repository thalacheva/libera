// Помощни функции за урока „Що е алгоритъм“: готови програми с проследяване ред по ред, редицата на Колац и роботът.

export type TraceStep = {
  /** Номерът на изпълнения ред (от 0). */
  line: number;
  /** Стойностите на променливите СЛЕД изпълнението на реда. */
  vars: Record<string, string>;
  /** Какво се е случило – с думи. */
  note: string;
  /** Редът променя променлива – влиза в таблицата на изпълнението. */
  assign: boolean;
  /** Какво е отпечатано до момента. */
  out: string;
};

export type TraceProgram = {
  id: string;
  label: string;
  code: string[];
  vars: string[];
  presets: { label: string; input: number[] }[];
  run: (input: number[]) => TraceStep[];
};

/** Събира стъпките; пази копие на променливите при всяка. */
function recorder(names: string[]) {
  const vars: Record<string, string> = Object.fromEntries(names.map(n => [n, '–']));
  const steps: TraceStep[] = [];
  let out = '';
  return {
    steps,
    set(line: number, name: string, value: number | string, note: string) {
      vars[name] = String(value);
      steps.push({ line, vars: { ...vars }, note, assign: true, out });
    },
    check(line: number, note: string) {
      steps.push({ line, vars: { ...vars }, note, assign: false, out });
    },
    print(line: number, value: number | string) {
      out = String(value);
      steps.push({ line, vars: { ...vars }, note: `Отпечатва ${value}.`, assign: false, out });
    },
  };
}

/** Предпазител: и най-дългата програма тук свършва за под 200 стъпки. */
const LIMIT = 400;

export const TRACE_PROGRAMS: TraceProgram[] = [
  {
    id: 'sum',
    label: 'сбор от 1 до n',
    code: ['n = N', 's = 0', 'i = 1', 'while i <= n:', '    s = s + i', '    i = i + 1', 'print(s)'],
    vars: ['n', 's', 'i'],
    presets: [
      { label: 'n = 5', input: [5] },
      { label: 'n = 8', input: [8] },
    ],
    run([n]) {
      const r = recorder(['n', 's', 'i']);
      r.set(0, 'n', n, `n получава стойност ${n}.`);
      let s = 0;
      r.set(1, 's', s, 'Сборът започва от 0.');
      let i = 1;
      r.set(2, 'i', i, 'Броячът започва от 1.');
      while (r.steps.length < LIMIT) {
        if (!(i <= n)) {
          r.check(3, `${i} <= ${n} не е вярно – цикълът свършва.`);
          break;
        }
        r.check(3, `${i} <= ${n} е вярно – влизаме в тялото на цикъла.`);
        r.set(4, 's', s + i, `s = ${s} + ${i} = ${s + i}`);
        s += i;
        r.set(5, 'i', i + 1, `i = ${i} + 1 = ${i + 1}`);
        i += 1;
      }
      r.print(6, s);
      return r.steps;
    },
  },
  {
    id: 'max',
    label: 'най-голямото число',
    code: ['numbers = LIST', 'best = numbers[0]', 'for x in numbers:', '    if x > best:', '        best = x', 'print(best)'],
    vars: ['x', 'best'],
    presets: [
      { label: '7, 3, 9, 4, 12, 5', input: [7, 3, 9, 4, 12, 5] },
      { label: '2, 5, 5, 8, 1', input: [2, 5, 5, 8, 1] },
    ],
    run(list) {
      const r = recorder(['x', 'best']);
      r.check(0, `Списъкът има ${list.length} числа.`);
      let best = list[0];
      r.set(1, 'best', best, `Засега най-голямо е първото число: ${best}.`);
      for (const x of list) {
        r.set(2, 'x', x, `x взима следващото число от списъка: ${x}.`);
        if (x > best) {
          r.check(3, `${x} > ${best} е вярно.`);
          best = x;
          r.set(4, 'best', best, `Намерихме по-голямо: best = ${best}.`);
        } else r.check(3, `${x} > ${best} не е вярно – прескачаме реда под условието.`);
      }
      r.check(2, 'Числата в списъка свършиха – цикълът приключва.');
      r.print(5, best);
      return r.steps;
    },
  },
  {
    id: 'euclid',
    label: 'алгоритъм на Евклид',
    code: ['a = A', 'b = B', 'while b != 0:', '    r = a % b', '    a = b', '    b = r', 'print(a)'],
    vars: ['a', 'b', 'r'],
    presets: [
      { label: '48 и 18', input: [48, 18] },
      { label: '35 и 12', input: [35, 12] },
    ],
    run([a0, b0]) {
      const r = recorder(['a', 'b', 'r']);
      let a = a0;
      let b = b0;
      r.set(0, 'a', a, `a получава стойност ${a}.`);
      r.set(1, 'b', b, `b получава стойност ${b}.`);
      while (r.steps.length < LIMIT) {
        if (b === 0) {
          r.check(2, 'b е 0 – цикълът свършва. Отговорът е в a.');
          break;
        }
        r.check(2, `${b} != 0 е вярно – продължаваме.`);
        const rem = a % b;
        r.set(3, 'r', rem, `Остатъкът на ${a} при деление на ${b} е ${rem}.`);
        a = b;
        r.set(4, 'a', a, `a взима старата стойност на b: ${a}.`);
        b = rem;
        r.set(5, 'b', b, `b взима остатъка: ${b}.`);
      }
      r.print(6, a);
      return r.steps;
    },
  },
  {
    id: 'reverse',
    label: 'числото наобратно',
    code: ['n = N', 'r = 0', 'while n > 0:', '    r = r * 10 + n % 10', '    n = n // 10', 'print(r)'],
    vars: ['n', 'r'],
    presets: [
      { label: 'n = 1230', input: [1230] },
      { label: 'n = 507', input: [507] },
    ],
    run([n0]) {
      const r = recorder(['n', 'r']);
      let n = n0;
      let rev = 0;
      r.set(0, 'n', n, `n получава стойност ${n}.`);
      r.set(1, 'r', rev, 'Обърнатото число започва от 0.');
      while (r.steps.length < LIMIT) {
        if (!(n > 0)) {
          r.check(2, `${n} > 0 не е вярно – цикълът свършва.`);
          break;
        }
        r.check(2, `${n} > 0 е вярно – има още цифри.`);
        const d = n % 10;
        r.set(3, 'r', rev * 10 + d, `Последната цифра на n е ${d}: r = ${rev} · 10 + ${d} = ${rev * 10 + d}`);
        rev = rev * 10 + d;
        n = Math.floor(n / 10);
        r.set(4, 'n', n, `Махаме последната цифра: n = ${n}.`);
      }
      r.print(5, rev);
      return r.steps;
    },
  },
];

/** Кодът с поставени стойности на входа. */
export function codeFor(p: TraceProgram, input: number[]) {
  return p.code.map(line =>
    line
      .replace('LIST', `[${input.join(', ')}]`)
      .replace(/\bN\b/, String(input[0]))
      .replace(/\bA\b/, String(input[0]))
      .replace(/\bB\b/, String(input[1]))
  );
}

// ---------- Редицата на Колац ----------

/**
 * Редицата „четно – дели на 2, нечетно – 3n + k“ (k = 1 е правилото на Колац; k = −1 е негов близнак, който зацикля).
 * Спира при 1, при повторено число (цикъл) или след limit члена.
 */
export function collatz(start: number, k: 1 | -1, limit = 400) {
  const seq = [start];
  const seen = new Set([start]);
  let n = start;
  let cycleAt = -1;
  while (n !== 1 && seq.length < limit) {
    n = n % 2 === 0 ? n / 2 : 3 * n + k;
    if (seen.has(n)) {
      cycleAt = seq.indexOf(n);
      seq.push(n);
      break;
    }
    seen.add(n);
    seq.push(n);
  }
  return { seq, steps: seq.length - 1, max: Math.max(...seq), reachedOne: n === 1, cycleAt };
}

// ---------- Роботът ----------

export type RobotCmd = 'F' | 'L' | 'R';
export type RobotItem = { type: 'cmd'; c: RobotCmd } | { type: 'rep'; k: number; body: RobotCmd[] };

export type RobotLevel = {
  label: string;
  cols: number;
  rows: number;
  start: { x: number; y: number; dir: number };
  star: { x: number; y: number };
  walls: [number, number][];
  hint: string;
};

/** Посоки: 0 – изток, 1 – север, 2 – запад, 3 – юг (y расте надолу). */
export const DIRS: [number, number][] = [
  [1, 0],
  [0, -1],
  [-1, 0],
  [0, 1],
];

export const ROBOT_LEVELS: RobotLevel[] = [
  { label: 'права пътека', cols: 6, rows: 5, start: { x: 0, y: 4, dir: 0 }, star: { x: 4, y: 4 }, walls: [], hint: 'Четири пъти „напред“. Опитай да го напишеш с едно повторение.' },
  {
    label: 'стълба',
    cols: 6,
    rows: 5,
    start: { x: 0, y: 4, dir: 0 },
    star: { x: 3, y: 1 },
    walls: [
      [2, 4],
      [3, 3],
      [4, 2],
      [0, 3],
      [1, 2],
      [2, 1],
    ],
    hint: 'Едно стъпало е „напред, наляво, напред, надясно“. Стъпалата са три.',
  },
  {
    label: 'заобикаляне',
    cols: 6,
    rows: 5,
    start: { x: 1, y: 3, dir: 0 },
    star: { x: 1, y: 1 },
    walls: [
      [1, 2],
      [2, 2],
      [0, 2],
    ],
    hint: 'Пътят има три еднакви части: две крачки напред и завой наляво.',
  },
];

/** Разгъва програмата до отделни команди; за всяка помни от кой ред на програмата идва. */
export function flatten(items: RobotItem[]) {
  const out: { c: RobotCmd; item: number }[] = [];
  items.forEach((it, item) => {
    if (it.type === 'cmd') out.push({ c: it.c, item });
    else for (let r = 0; r < it.k; r++) for (const c of it.body) out.push({ c, item });
  });
  return out;
}

/** Колко команди е написал ученикът (повторението се брои за 1 + командите вътре). */
export const written = (items: RobotItem[]) => items.reduce((s, it) => s + (it.type === 'cmd' ? 1 : 1 + it.body.length), 0);

/** Изпълнява първите `count` команди. Спира при удар в стена или излизане от полето. */
export function runRobot(level: RobotLevel, cmds: { c: RobotCmd }[], count: number) {
  let { x, y, dir } = level.start;
  const trail: [number, number][] = [[x, y]];
  const blocked = (cx: number, cy: number) => cx < 0 || cy < 0 || cx >= level.cols || cy >= level.rows || level.walls.some(w => w[0] === cx && w[1] === cy);
  let done = 0;
  let crashed = false;
  for (; done < Math.min(count, cmds.length); done++) {
    const c = cmds[done].c;
    if (c === 'L') dir = (dir + 1) % 4;
    else if (c === 'R') dir = (dir + 3) % 4;
    else {
      const nx = x + DIRS[dir][0];
      const ny = y + DIRS[dir][1];
      if (blocked(nx, ny)) {
        crashed = true;
        break;
      }
      x = nx;
      y = ny;
      trail.push([x, y]);
    }
  }
  return { x, y, dir, trail, done, crashed, atStar: x === level.star.x && y === level.star.y };
}

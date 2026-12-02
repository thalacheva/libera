// Машини на Тюринг, старателни бобри, играта „Живот“ и малки програми за задачата за спирането.

export const BLANK = '_';

export type Move = 'L' | 'R';
/** Едно правило: какво да се запише, накъде да тръгне главата и в кое състояние да мине машината. */
export type Rule = { write: string; move: Move; next: string };
export type Machine = {
  id: string;
  name: string;
  /** Какво прави машината – едно изречение. */
  about: string;
  states: string[];
  /** Кратко описание на всяко състояние (за таблицата). */
  roles: Record<string, string>;
  symbols: string[];
  start: string;
  /** Правилата с ключ „състояние|символ“. Липсващо правило значи, че машината засяда. */
  rules: Record<string, Rule>;
  /** Примерни входове и знаците, от които може да се състави собствен вход. */
  inputs: string[];
  alphabet: string[];
};

export const HALT = 'H';
const key = (state: string, symbol: string) => `${state}|${symbol}`;

/** Правила от кратък запис: { A: { '0': '1RB', … } } – запиши, посока, следващо състояние. */
function rules(table: Record<string, Record<string, string>>) {
  const out: Record<string, Rule> = {};
  for (const [state, row] of Object.entries(table))
    for (const [symbol, r] of Object.entries(row)) out[key(state, symbol)] = { write: r[0], move: r[1] as Move, next: r.slice(2) };
  return out;
}

export const MACHINES: Machine[] = [
  {
    id: 'inc',
    name: 'двоично + 1',
    about: 'Прибавя 1 към двоично число: отива до края му и се връща наляво, като носи преноса.',
    states: ['R', 'C'],
    roles: { R: 'върви надясно до края', C: 'пренос: връща се наляво' },
    symbols: ['0', '1', BLANK],
    start: 'R',
    rules: rules({
      R: { '0': '0RR', '1': '1RR', [BLANK]: `${BLANK}LC` },
      C: { '0': '1LH', '1': '0LC', [BLANK]: '1LH' },
    }),
    inputs: ['1011', '111', '1000'],
    alphabet: ['0', '1'],
  },
  {
    id: 'flip',
    name: 'обръщане на битовете',
    about: 'Заменя всяка 0 с 1 и всяка 1 с 0. Едно състояние стига – това би могъл и краен автомат с изход.',
    states: ['A'],
    roles: { A: 'обръща и продължава' },
    symbols: ['0', '1', BLANK],
    start: 'A',
    rules: rules({ A: { '0': '1RA', '1': '0RA', [BLANK]: `${BLANK}LH` } }),
    inputs: ['10110', '0001', '111'],
    alphabet: ['0', '1'],
  },
  {
    id: 'anbn',
    name: 'еднакъв брой a и b',
    about: 'Приема думите от вида aa…abb…b с равен брой a и b: зачерква по едно a (с X) и по едно b (с Y), докато свършат.',
    states: ['A', 'B', 'C', 'D'],
    roles: { A: 'зачерква едно a', B: 'търси първото b', C: 'връща се до X', D: 'проверява, че няма излишни' },
    symbols: ['a', 'b', 'X', 'Y', BLANK],
    start: 'A',
    rules: rules({
      A: { a: 'XRB', Y: 'YRD', [BLANK]: `${BLANK}RH` },
      B: { a: 'aRB', Y: 'YRB', b: 'YLC' },
      C: { a: 'aLC', Y: 'YLC', X: 'XRA' },
      D: { Y: 'YRD', [BLANK]: `${BLANK}RH` },
    }),
    inputs: ['aabb', 'aaabbb', 'aab', 'abab'],
    alphabet: ['a', 'b'],
  },
  {
    id: 'copy',
    name: 'копиране',
    about: 'Преписва редица от единици още веднъж вдясно, през една празна клетка: 111 става 111_111.',
    states: ['A', 'B', 'C', 'D', 'E', 'F'],
    roles: { A: 'отбелязва една 1 с X', B: 'до края на оригинала', C: 'до края на копието, пише 1', D: 'връща се през копието', E: 'връща се до X', F: 'възстановява единиците' },
    symbols: ['1', 'X', BLANK],
    start: 'A',
    rules: rules({
      A: { '1': 'XRB', [BLANK]: `${BLANK}LF` },
      B: { '1': '1RB', [BLANK]: `${BLANK}RC` },
      C: { '1': '1RC', [BLANK]: '1LD' },
      D: { '1': '1LD', [BLANK]: `${BLANK}LE` },
      E: { '1': '1LE', X: 'XRA' },
      F: { X: '1LF', [BLANK]: `${BLANK}RH` },
    }),
    inputs: ['11', '111', '1'],
    alphabet: ['1'],
  },
  {
    id: 'loop',
    name: 'машина, която не спира',
    about: 'Пише единици надясно без край. Няма правило, което да води до спиране.',
    states: ['A'],
    roles: { A: 'пише 1 и продължава' },
    symbols: ['0', '1', BLANK],
    start: 'A',
    rules: rules({ A: { '0': '1RA', '1': '1RA', [BLANK]: '1RA' } }),
    inputs: ['', '01'],
    alphabet: ['0', '1'],
  },
];

/** Моментна снимка на машината: лентата (само непразните и посетените клетки), главата, състоянието. */
export type Config = {
  tape: Record<number, string>;
  head: number;
  state: string;
  steps: number;
  /** 'halt' – стигнала е до състоянието за спиране; 'stuck' – няма правило за това, което вижда. */
  done: false | 'halt' | 'stuck';
  /** Правилото, изпълнено на последната стъпка (ключ „състояние|символ“). */
  last: string | null;
};

export function startConfig(m: Machine, input: string): Config {
  const tape: Record<number, string> = {};
  [...input].forEach((c, i) => (tape[i] = c));
  return { tape, head: 0, state: m.start, steps: 0, done: false, last: null };
}

export const read = (c: Config) => c.tape[c.head] ?? BLANK;
export const ruleFor = (m: Machine, c: Config): Rule | undefined => m.rules[key(c.state, read(c))];
export const ruleKey = key;

/** Една стъпка на машината. Ако няма правило, машината засяда на място. */
export function stepMachine(m: Machine, c: Config): Config {
  if (c.done) return c;
  const k = key(c.state, read(c));
  const r = m.rules[k];
  if (!r) return { ...c, done: 'stuck', last: null };
  const tape = { ...c.tape, [c.head]: r.write };
  return { tape, head: c.head + (r.move === 'R' ? 1 : -1), state: r.next, steps: c.steps + 1, done: r.next === HALT ? 'halt' : false, last: k };
}

/** Пуска машината до спиране или до max стъпки. */
export function runMachine(m: Machine, input: string, max = 5000): Config {
  let c = startConfig(m, input);
  while (!c.done && c.steps < max) c = stepMachine(m, c);
  return c;
}

/** Съдържанието на лентата без празните клетки в двата края. */
export function tapeText(c: Config) {
  const used = Object.keys(c.tape)
    .map(Number)
    .filter(i => c.tape[i] !== BLANK);
  if (used.length === 0) return '';
  const lo = Math.min(...used);
  const hi = Math.max(...used);
  let s = '';
  for (let i = lo; i <= hi; i++) s += c.tape[i] ?? BLANK;
  return s;
}

// ---------- Старателни бобри ----------

/** Шампионите: машини с n състояния и два символа, които работят най-дълго върху празна лента и все пак спират. */
export type Beaver = { n: number; spec: string[]; steps: number; ones: number; note: string };

export const BEAVERS: Beaver[] = [
  { n: 1, spec: ['1RH', '1RH'], steps: 1, ones: 1, note: 'С едно състояние машината или спира веднага, или не спира никога.' },
  { n: 2, spec: ['1RB', '1LB', '1LA', '1RH'], steps: 6, ones: 4, note: 'Доказано от Тибор Радо през 1962 г.' },
  { n: 3, spec: ['1RB', '1RH', '1LB', '0RC', '1LC', '1LA'], steps: 21, ones: 5, note: 'Доказано от Лин и Радо през 1965 г. Друга машина с три състояния оставя 6 единици, но за 13 стъпки.' },
  { n: 4, spec: ['1RB', '1LB', '1LA', '0LC', '1RH', '1LD', '1RD', '0RA'], steps: 107, ones: 13, note: 'Доказано от Алън Брейди, публикувано през 1983 г.' },
];
export const BEAVER5 = { spec: ['1RB', '1LC', '1RC', '1RB', '1RD', '0LE', '1LA', '1LD', '1RH', '0LA'], steps: 47176870, ones: 4098, cells: 12289 };

export type BeaverFrame = { tape: number[]; head: number; state: number; lo: number };

/** Цялата история на малък бобър: лентата (от клетка lo нататък), главата и състоянието след всяка стъпка. */
export function beaverHistory(spec: string[]): { frames: BeaverFrame[]; lo: number; hi: number } {
  const tape = new Map<number, number>();
  let head = 0;
  let state = 0;
  let lo = 0;
  let hi = 0;
  const raw: { tape: Map<number, number>; head: number; state: number }[] = [{ tape: new Map(), head, state }];
  for (let guard = 0; state >= 0 && guard < 500; guard++) {
    const r = spec[state * 2 + (tape.get(head) ?? 0)];
    tape.set(head, Number(r[0]));
    head += r[1] === 'R' ? 1 : -1;
    state = r[2] === 'H' ? -1 : r.charCodeAt(2) - 65;
    lo = Math.min(lo, head);
    hi = Math.max(hi, head);
    raw.push({ tape: new Map(tape), head, state });
  }
  const frames = raw.map(f => ({ tape: Array.from({ length: hi - lo + 1 }, (_, i) => f.tape.get(lo + i) ?? 0), head: f.head - lo, state: f.state, lo }));
  return { frames, lo, hi };
}

/** Бърз изпълнител за шампиона с пет състояния: лентата е масив от байтове, работи се на порции. */
export type FastRun = { tape: Uint8Array; head: number; state: number; steps: number; ones: number };

export function fastStart(): FastRun {
  return { tape: new Uint8Array(32768), head: 16384, state: 0, steps: 0, ones: 0 };
}

/** Изпълнява най-много count стъпки на място; състояние −1 значи, че машината е спряла. */
export function fastAdvance(run: FastRun, spec: string[], count: number) {
  const write = spec.map(r => Number(r[0]));
  const move = spec.map(r => (r[1] === 'R' ? 1 : -1));
  const next = spec.map(r => (r[2] === 'H' ? -1 : r.charCodeAt(2) - 65));
  let { head, state, steps, ones } = run;
  const { tape } = run;
  for (let i = 0; i < count && state >= 0; i++) {
    const k = state * 2 + tape[head];
    ones += write[k] - tape[head];
    tape[head] = write[k];
    head += move[k];
    state = next[k];
    steps++;
  }
  run.head = head;
  run.state = state;
  run.steps = steps;
  run.ones = ones;
}

/** Брой различни машини с n състояния и два символа: във всяка от 2n клетки – 2 символа × 2 посоки × (n + 1) състояния. */
export const machineCount = (n: number) => (4 * (n + 1)) ** (2 * n);

// ---------- Играта „Живот“ ----------

export const LIFE_W = 38;
export const LIFE_H = 24;
/** Невидима ивица около полето: фигурите излизат в нея и изчезват, вместо да се отразят от ръба. */
const PAD = 6;
const FW = LIFE_W + 2 * PAD;
const FH = LIFE_H + 2 * PAD;

export type Life = Uint8Array;

export const lifeEmpty = (): Life => new Uint8Array(FW * FH);
const at = (x: number, y: number) => (y + PAD) * FW + x + PAD;
export const lifeGet = (g: Life, x: number, y: number) => g[at(x, y)];
export function lifeToggle(g: Life, x: number, y: number): Life {
  const out = g.slice();
  out[at(x, y)] ^= 1;
  return out;
}
export function lifeFrom(cells: [number, number][], dx = 0, dy = 0): Life {
  const g = lifeEmpty();
  for (const [x, y] of cells) g[at(x + dx, y + dy)] = 1;
  return g;
}

/** Следващото поколение: клетка се ражда при точно 3 живи съседи и оцелява при 2 или 3. */
export function lifeStep(g: Life): Life {
  const out = new Uint8Array(FW * FH);
  for (let y = 2; y < FH - 2; y++)
    for (let x = 2; x < FW - 2; x++) {
      const i = y * FW + x;
      const n = g[i - FW - 1] + g[i - FW] + g[i - FW + 1] + g[i - 1] + g[i + 1] + g[i + FW - 1] + g[i + FW] + g[i + FW + 1];
      out[i] = n === 3 || (n === 2 && g[i] === 1) ? 1 : 0;
    }
  return out;
}

/** Живите клетки във видимото поле. */
export function lifeCells(g: Life): [number, number][] {
  const out: [number, number][] = [];
  for (let y = 0; y < LIFE_H; y++) for (let x = 0; x < LIFE_W; x++) if (g[at(x, y)]) out.push([x, y]);
  return out;
}

const GUN: [number, number][] = [
  [1, 5], [1, 6], [2, 5], [2, 6], [11, 5], [11, 6], [11, 7], [12, 4], [12, 8], [13, 3], [13, 9], [14, 3], [14, 9], [15, 6], [16, 4], [16, 8], [17, 5], [17, 6], [17, 7], [18, 6],
  [21, 3], [21, 4], [21, 5], [22, 3], [22, 4], [22, 5], [23, 2], [23, 6], [25, 1], [25, 2], [25, 6], [25, 7], [35, 3], [35, 4], [36, 3], [36, 4],
];

export const LIFE_PRESETS: { id: string; name: string; cells: [number, number][]; dx: number; dy: number; note: string }[] = [
  { id: 'glider', name: 'планер', cells: [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]], dx: 3, dy: 2, note: 'Пет клетки, които на всеки 4 поколения се оказват с една клетка по-надолу и по-надясно. Планерът пренася сигнал от едно място на друго.' },
  { id: 'gun', name: 'оръдие', cells: GUN, dx: 0, dy: 1, note: 'Оръдието на Госпър изстрелва нов планер на всеки 30 поколения – фигура от 36 клетки, която расте без край. Потокът от планери е „жицата“, с която в „Живот“ се строят логически схеми.' },
  { id: 'blinker', name: 'мигач и блок', cells: [[5, 6], [6, 6], [7, 6], [14, 5], [15, 5], [14, 6], [15, 6], [22, 5], [23, 5], [24, 5], [21, 6], [22, 6], [23, 6]], dx: 4, dy: 4, note: 'Блокът не се променя, мигачът и „жабата“ се повтарят на всеки 2 поколения. Такива фигури служат за памет.' },
  { id: 'r', name: 'R-пентомино', cells: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], dx: 17, dy: 10, note: 'Само пет клетки, а върху безкрайно поле се успокояват чак след 1103 поколения. Тук полето е малко и част от фигурата излиза извън него. Никаква формула не казва предварително какво ще стане – трябва да се пусне.' },
];

// ---------- Задачата за спирането: малки програми ----------

/** Брой стъпки на редицата на Колац от n до 1 и най-голямото число по пътя. */
export function collatz(n: number) {
  let steps = 0;
  let top = n;
  while (n !== 1) {
    n = n % 2 === 0 ? n / 2 : 3 * n + 1;
    top = Math.max(top, n);
    steps++;
  }
  return { steps, top };
}

export type HaltResult = { halted: boolean; steps: number; trail: string };

/** Изпълнява цикъл x = next(x), докато stop(x) стане вярно или свърши бюджетът от стъпки. */
function loop(start: number, stop: (x: number) => boolean, next: (x: number) => number, budget: number): HaltResult {
  let x = start;
  let steps = 0;
  const seen: number[] = [x];
  while (!stop(x) && steps < budget) {
    x = next(x);
    steps++;
    if (seen.length < 9) seen.push(x);
  }
  return { halted: stop(x), steps, trail: seen.join(', ').replace(/-/g, '−') + (steps >= seen.length ? ', …' : '') };
}

const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
/** Може ли четното число n да се запише като сбор на две прости. */
const goldbach = (n: number) => {
  for (let p = 2; p <= n / 2; p++) if (isPrime(p) && isPrime(n - p)) return true;
  return false;
};

export type HaltProgram = {
  id: string;
  name: string;
  /** Кодът на Python; {n} се заменя с избраното начално число. */
  code: string;
  /** Има ли избор на начално число. */
  param?: { min: number; max: number; start: number };
  run: (n: number, budget: number) => HaltResult;
  /** Истината: 'yes' – спира, 'no' – не спира, 'open' – никой не знае. */
  truth: (n: number) => 'yes' | 'no' | 'open';
  why: (n: number) => string;
};

export const HALT_PROGRAMS: HaltProgram[] = [
  {
    id: 'halve',
    name: 'делене на две',
    code: 'n = {n}\nwhile n > 0:\n    n = n // 2',
    param: { min: 1, max: 1000000, start: 1000 },
    run: (n, budget) => loop(n, x => x <= 0, x => Math.floor(x / 2), budget),
    truth: () => 'yes',
    why: () => 'Числото намалява на всяка стъпка и не може да падне под 0. Тук има доказателство, което важи за всяко начало – не ни трябва пускане.',
  },
  {
    id: 'minus3',
    name: 'изваждане на 3',
    code: 'n = {n}\nwhile n != 0:\n    n = n - 3',
    param: { min: 1, max: 100, start: 10 },
    run: (n, budget) => loop(n, x => x === 0, x => x - 3, budget),
    truth: n => (n % 3 === 0 ? 'yes' : 'no'),
    why: n => (n % 3 === 0 ? 'Началото се дели на 3, затова редицата стъпва точно върху 0.' : 'Началото не се дели на 3 – редицата прескача нулата и продължава към минус безкрайност. Никое състояние не се повтаря, така че не можем да хванем програмата „в кръг“; помага само разсъждение за остатъка при деление на 3.'),
  },
  {
    id: 'collatz',
    name: 'редицата на Колац',
    code: 'n = {n}\nwhile n != 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = 3 * n + 1',
    param: { min: 1, max: 1000, start: 27 },
    run: (n, budget) => loop(n, x => x === 1, x => (x % 2 === 0 ? x / 2 : 3 * x + 1), budget),
    truth: () => 'yes',
    why: n => `За начало ${n} програмата спира – пуснахме я и видяхме. Но дали спира за всяко начало, никой не знае: това е хипотезата на Колац. Пускането дава отговор само за числата, които сме опитали.`,
  },
  {
    id: 'minus1',
    name: '3n − 1',
    code: 'n = {n}\nwhile n != 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = 3 * n - 1',
    param: { min: 1, max: 100, start: 5 },
    run: (n, budget) => loop(n, x => x === 1, x => (x % 2 === 0 ? x / 2 : 3 * x - 1), budget),
    truth: n => (loop(n, x => x === 1, x => (x % 2 === 0 ? x / 2 : 3 * x - 1), 100000).halted ? 'yes' : 'no'),
    why: n => (loop(n, x => x === 1, x => (x % 2 === 0 ? x / 2 : 3 * x - 1), 100000).halted ? `От ${n} редицата стига до 1.` : 'Редицата попада в кръг, например 5, 14, 7, 20, 10, 5. Щом цялото състояние на програмата се повтори, тя със сигурност не спира – това е един от малкото случаи, в които безкрайният цикъл се доказва с пускане.'),
  },
  {
    id: 'slow',
    name: 'бавната',
    code: 'n = 1\nwhile n % 1000003 != 0:\n    n = n + 7',
    run: (_, budget) => loop(1, x => x % 1000003 === 0, x => x + 7, budget),
    truth: () => 'yes',
    why: () => 'Спира – след точно 285 715 стъпки, когато n стане 2 000 006. Ако бяхме чакали 100 000 стъпки и се бяхме отказали, щяхме да сгрешим. Никой бюджет не е „достатъчно голям“ за всички програми.',
  },
  {
    id: 'goldbach',
    name: 'търсачът на Голдбах',
    code: 'n = 4\nwhile сбор_на_две_прости(n):\n    n = n + 2',
    run: (_, budget) => loop(4, x => !goldbach(x), x => x + 2, Math.min(budget, 20000)),
    truth: () => 'open',
    why: () => 'Програмата спира само ако намери четно число, което не е сбор на две прости. Хипотезата на Голдбах от 1742 г. твърди, че такова няма – проверена е с компютри за огромни числа, но не е доказана. Ако имахме програма, която решава задачата за спирането, щяхме да решим и тази хипотеза с едно извикване.',
  },
];

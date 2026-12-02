// Търсене на образец в текст: кадри за лабораториите и помощни сметки за урока „Търсене в текст“.

export type Algo = 'naive' | 'kmp' | 'horspool';

/** Един кадър от търсенето: къде стои образецът и какво се сравнява в момента. */
export type SlideFrame = {
  /** Изместване на образеца спрямо началото на текста. */
  shift: number;
  /** Индекс в образеца, който се сравнява в този кадър (null – няма сравнение). */
  cmp: number | null;
  /** Резултат от сравнението. */
  ok: boolean | null;
  /** Индекси в образеца, за които вече знаем, че съвпадат с текста над тях. */
  matched: number[];
  comparisons: number;
  /** Началата на намерените срещания досега. */
  found: number[];
  note: string;
};

export const chars = (s: string) => Array.from(s);

/** Префикс-функция: p[i] е дължината на най-дългия собствен префикс на s[0..i], който е и негов суфикс. */
export function prefixFunction(s: string[]): number[] {
  const p = new Array<number>(s.length).fill(0);
  for (let i = 1; i < s.length; i++) {
    let k = p[i - 1];
    while (k > 0 && s[i] !== s[k]) k = p[k - 1];
    if (s[i] === s[k]) k++;
    p[i] = k;
  }
  return p;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const times = (k: number) => (k === 1 ? '1 сравнение' : `${k} сравнения`);

/** Наивно търсене: на всяко място сравняваме отляво надясно и при несъвпадение местим с 1. */
export function naiveFrames(t: string[], p: string[]): SlideFrame[] {
  const n = t.length;
  const m = p.length;
  const frames: SlideFrame[] = [];
  const found: number[] = [];
  let comparisons = 0;
  if (m === 0 || m > n) return [{ shift: 0, cmp: null, ok: null, matched: [], comparisons: 0, found: [], note: 'Образецът трябва да е непразен и не по-дълъг от текста.' }];
  for (let s = 0; s <= n - m; s++) {
    let j = 0;
    while (j < m) {
      comparisons++;
      const ok = t[s + j] === p[j];
      const last = ok && j === m - 1;
      if (last) found.push(s);
      frames.push({
        shift: s,
        cmp: j,
        ok,
        matched: range(j),
        comparisons,
        found: [...found],
        note: last
          ? `Всичките ${m} знака съвпадат – срещане на позиция ${s}. Местим образеца с 1 и започваме отначало.`
          : ok
            ? `„${t[s + j]}“ = „${p[j]}“ – продължаваме със следващия знак.`
            : `„${t[s + j]}“ ≠ „${p[j]}“ – местим образеца с 1 надясно и забравяме всичко научено${j > 0 ? ` (${times(j)} отиват на вятъра)` : ''}.`,
      });
      if (!ok) break;
      j++;
    }
  }
  frames.push({ shift: n - m, cmp: null, ok: null, matched: [], comparisons, found: [...found], note: `Край: ${times(comparisons)}, намерени срещания – ${found.length}.` });
  return frames;
}

/** Кнут–Морис–Прат: показалецът в текста не се връща, образецът скача според префикс-функцията. */
export function kmpFrames(t: string[], p: string[]): SlideFrame[] {
  const n = t.length;
  const m = p.length;
  const frames: SlideFrame[] = [];
  const found: number[] = [];
  let comparisons = 0;
  if (m === 0 || m > n) return [{ shift: 0, cmp: null, ok: null, matched: [], comparisons: 0, found: [], note: 'Образецът трябва да е непразен и не по-дълъг от текста.' }];
  const pi = prefixFunction(p);
  let i = 0;
  let k = 0;
  // спираме, когато до края на текста няма място за остатъка от образеца
  while (i < n && n - i >= m - k) {
    comparisons++;
    const ok = t[i] === p[k];
    const shift = i - k;
    if (ok) {
      const full = k === m - 1;
      if (full) found.push(shift);
      frames.push({
        shift,
        cmp: k,
        ok: true,
        matched: range(k),
        comparisons,
        found: [...found],
        note: full
          ? `Срещане на позиция ${shift}. Продължаваме, без да се връщаме: вече съвпадат π[${m - 1}] = ${pi[m - 1]} знака от следващото възможно място.`
          : `„${t[i]}“ = „${p[k]}“ – съвпадат вече ${k + 1} знака.`,
      });
      i++;
      k = full ? pi[m - 1] : k + 1;
    } else if (k > 0) {
      const nk = pi[k - 1];
      frames.push({
        shift,
        cmp: k,
        ok: false,
        matched: range(k),
        comparisons,
        found: [...found],
        note: `„${t[i]}“ ≠ „${p[k]}“. Съвпадали са ${k} знака, а π[${k - 1}] = ${nk}: местим образеца с ${k - nk}, така че ${nk === 0 ? 'началото му да застане под същия знак от текста' : `първите му ${nk} знака да легнат върху вече прочетените`}. В текста не се връщаме.`,
      });
      k = nk;
    } else {
      frames.push({ shift, cmp: 0, ok: false, matched: [], comparisons, found: [...found], note: `„${t[i]}“ ≠ „${p[0]}“ още на първия знак – местим с 1 и четем следващия знак от текста.` });
      i++;
    }
  }
  frames.push({ shift: Math.min(i - k, n - m), cmp: null, ok: null, matched: [], comparisons, found: [...found], note: `Край: ${times(comparisons)}, намерени срещания – ${found.length}. Показалецът в текста нито веднъж не се е върнал назад.` });
  return frames;
}

/** Таблицата на прескачанията (опростеното правило на лошия знак, вариант на Хорспул). */
export function badCharShift(p: string[], c: string): number {
  const m = p.length;
  for (let j = m - 2; j >= 0; j--) if (p[j] === c) return m - 1 - j;
  return m;
}

/** Бойер–Мур в опростения вариант на Хорспул: сравняваме отзад напред и скачаме според знака под края на образеца. */
export function horspoolFrames(t: string[], p: string[]): SlideFrame[] {
  const n = t.length;
  const m = p.length;
  const frames: SlideFrame[] = [];
  const found: number[] = [];
  let comparisons = 0;
  if (m === 0 || m > n) return [{ shift: 0, cmp: null, ok: null, matched: [], comparisons: 0, found: [], note: 'Образецът трябва да е непразен и не по-дълъг от текста.' }];
  let s = 0;
  while (s <= n - m) {
    const c = t[s + m - 1];
    const jump = badCharShift(p, c);
    const why = jump === m ? `„${c}“ го няма в образеца (без последния му знак) – прескачаме с цялата дължина ${m}` : `последното „${c}“ в образеца (без последния му знак) е на ${jump} ${jump === 1 ? 'място' : 'места'} от края – местим с ${jump}`;
    let j = m - 1;
    while (j >= 0) {
      comparisons++;
      const ok = t[s + j] === p[j];
      const full = ok && j === 0;
      if (full) found.push(s);
      frames.push({
        shift: s,
        cmp: j,
        ok,
        matched: range(m).filter(x => x > j),
        comparisons,
        found: [...found],
        note: full
          ? `Срещане на позиция ${s}. Под края на образеца стои „${c}“: ${why}.`
          : ok
            ? `„${t[s + j]}“ = „${p[j]}“ – сравняваме отзад напред, продължаваме наляво.`
            : `„${t[s + j]}“ ≠ „${p[j]}“. Под края на образеца стои „${c}“: ${why}.`,
      });
      if (!ok) break;
      j--;
    }
    s += jump;
  }
  frames.push({ shift: Math.min(s, n - m), cmp: null, ok: null, matched: [], comparisons, found: [...found], note: `Край: ${times(comparisons)} за текст от ${n} знака, намерени срещания – ${found.length}.` });
  return frames;
}

export const framesFor = (algo: Algo, t: string[], p: string[]) => (algo === 'naive' ? naiveFrames(t, p) : algo === 'kmp' ? kmpFrames(t, p) : horspoolFrames(t, p));

/** Брой сравнения на знаци до края на търсенето. */
export const totalComparisons = (algo: Algo, t: string[], p: string[]) => {
  const f = framesFor(algo, t, p);
  return f[f.length - 1].comparisons;
};

// ---------- префикс-функцията стъпка по стъпка ----------

export type PrefixFrame = {
  /** Клетката, която се пресмята. */
  i: number;
  /** Стойностите, известни след този кадър (останалите са null). */
  pi: (number | null)[];
  /** Дължините, които са пробвани за тази клетка, в реда на пробването. */
  tried: { k: number; ok: boolean }[];
  note: string;
};

export function prefixFrames(s: string[]): PrefixFrame[] {
  const n = s.length;
  const p = new Array<number>(n).fill(0);
  const frames: PrefixFrame[] = [];
  const known = (upto: number) => p.map((v, j) => (j <= upto ? v : null));
  if (n === 0) return [];
  frames.push({ i: 0, pi: known(0), tried: [], note: `π[0] = 0 винаги: един знак няма собствен префикс (по-къс от самия него), който да е и суфикс.` });
  for (let i = 1; i < n; i++) {
    let k = p[i - 1];
    const tried: { k: number; ok: boolean }[] = [];
    const parts: string[] = [];
    for (;;) {
      const ok = s[i] === s[k];
      tried.push({ k, ok });
      if (ok) {
        parts.push(`опитваме да удължим съвпадение с дължина ${k}: s[${k}] = „${s[k]}“ и s[${i}] = „${s[i]}“ са равни`);
        k++;
        break;
      }
      parts.push(`дължина ${k} не се удължава: s[${k}] = „${s[k]}“ ≠ s[${i}] = „${s[i]}“`);
      if (k === 0) break;
      const nk = p[k - 1];
      parts.push(`отстъпваме към π[${k - 1}] = ${nk}`);
      k = nk;
    }
    p[i] = k;
    frames.push({ i, pi: known(i), tried, note: `Клетка ${i}: ${parts.join('; ')}. Значи π[${i}] = ${k}.` });
  }
  return frames;
}

// ---------- Рабин–Карп върху цифри ----------

export type HashWindow = {
  /** Начало на прозореца. */
  s: number;
  /** Числото в прозореца. */
  value: number;
  hash: number;
  /** Хешовете съвпадат. */
  hit: boolean;
  /** И самите знаци съвпадат. */
  real: boolean;
};

/** Текстът и образецът са от цифри; хешът е числото в прозореца по модул q, пресмятано с плъзгане. */
export function rabinKarp(text: string, pattern: string, q: number): { target: number; windows: HashWindow[] } {
  const n = text.length;
  const m = pattern.length;
  const d = (c: string) => c.charCodeAt(0) - 48;
  let target = 0;
  for (const c of pattern) target = (target * 10 + d(c)) % q;
  let high = 1;
  for (let i = 1; i < m; i++) high = (high * 10) % q;
  const windows: HashWindow[] = [];
  let h = 0;
  for (let i = 0; i < m; i++) h = (h * 10 + d(text[i])) % q;
  for (let s = 0; s + m <= n; s++) {
    if (s > 0) h = (((h - d(text[s - 1]) * high) % q + q) * 10 + d(text[s + m - 1])) % q;
    const sub = text.slice(s, s + m);
    windows.push({ s, value: Number(sub), hash: h, hit: h === target, real: sub === pattern });
  }
  return { target, windows };
}

// ---------- префиксно дърво ----------

export type TrieNode = {
  id: number;
  ch: string;
  /** Думата от корена дотук. */
  path: string;
  /** Тук свършва дума от речника. */
  end: boolean;
  children: TrieNode[];
  depth: number;
  /** Място по хоризонтала в единици „листо“. */
  x: number;
};

export function buildTrie(words: string[]): { root: TrieNode; nodes: TrieNode[]; leaves: number; depth: number } {
  let next = 0;
  const root: TrieNode = { id: next++, ch: '', path: '', end: false, children: [], depth: 0, x: 0 };
  for (const w of [...words].sort((a, b) => a.localeCompare(b, 'bg'))) {
    let node = root;
    for (const ch of chars(w)) {
      let child = node.children.find(c => c.ch === ch);
      if (!child) {
        child = { id: next++, ch, path: node.path + ch, end: false, children: [], depth: node.depth + 1, x: 0 };
        node.children.push(child);
      }
      node = child;
    }
    node.end = true;
  }
  const nodes: TrieNode[] = [];
  let leaves = 0;
  let depth = 0;
  const place = (node: TrieNode) => {
    nodes.push(node);
    depth = Math.max(depth, node.depth);
    if (node.children.length === 0) {
      node.x = leaves++;
      return;
    }
    node.children.forEach(place);
    node.x = (node.children[0].x + node.children[node.children.length - 1].x) / 2;
  };
  place(root);
  return { root, nodes, leaves: Math.max(1, leaves), depth };
}

/** Думите от речника, които започват с даденото начало (null – такова начало няма в дървото). */
export function completions(root: TrieNode, prefix: string): string[] | null {
  let node = root;
  for (const ch of chars(prefix)) {
    const child = node.children.find(c => c.ch === ch);
    if (!child) return null;
    node = child;
  }
  const out: string[] = [];
  const walk = (x: TrieNode) => {
    if (x.end) out.push(x.path);
    x.children.forEach(walk);
  };
  walk(node);
  return out;
}

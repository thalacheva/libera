// Помощни функции за урока „Хеш-таблици“.

/** Сбор от кодовете на знаците – слаба хеш-функция: анаграмите дават едно и също число. */
export const sumHash = (s: string) => [...s].reduce((h, ch) => h + ch.codePointAt(0)!, 0);

/** Полиномен хеш с основа 37 по модул голямо просто число – редът на знаците вече има значение. */
export const POLY_BASE = 37;
export const POLY_MOD = 1_000_003;
export function polyHash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * POLY_BASE + ch.codePointAt(0)!) % POLY_MOD;
  return h;
}

/** Числото, което стои зад един ключ: самото число, ако ключът е цяло число, иначе полиномният хеш на текста. */
export function keyNumber(key: string) {
  return /^\d{1,9}$/.test(key) ? Number(key) : polyHash(key);
}

/** Вероятността сред n случайни ключа в m клетки поне два да попаднат в една клетка. */
export function collisionProbability(n: number, m: number) {
  if (n > m) return 1;
  let none = 1;
  for (let i = 0; i < n; i++) none *= (m - i) / m;
  return 1 - none;
}

/** Малък генератор на псевдослучайни числа с начална стойност – за повторяеми „случайни“ опити. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- отворено адресиране с линейно пробване ----------

/** Клетка: число – ключ, null – никога не е била заета, 'x' – изтрит ключ („надгробен камък“). */
export type Slot = number | null | 'x';

export type Probe = { path: number[]; index: number; ok: boolean };

/** Търсене: вървим от h(k), докато намерим ключа или стигнем никога незаемана клетка. */
export function probeFind(table: Slot[], key: number): Probe {
  const m = table.length;
  const path: number[] = [];
  for (let step = 0; step < m; step++) {
    const i = (key + step) % m;
    path.push(i);
    if (table[i] === key) return { path, index: i, ok: true };
    if (table[i] === null) return { path, index: i, ok: false };
  }
  return { path, index: -1, ok: false };
}

/** Вмъкване: първото свободно място по пътя (празна клетка или надгробен камък). */
export function probeInsert(table: Slot[], key: number): Probe {
  const m = table.length;
  const path: number[] = [];
  for (let step = 0; step < m; step++) {
    const i = (key + step) % m;
    path.push(i);
    if (table[i] === null || table[i] === 'x') return { path, index: i, ok: true };
  }
  return { path, index: -1, ok: false };
}

/** Очакван брой проверки при линейно пробване: успешно и неуспешно търсене (формули на Кнут). */
export const probesHit = (alpha: number) => 0.5 * (1 + 1 / (1 - alpha));
export const probesMiss = (alpha: number) => 0.5 * (1 + 1 / (1 - alpha) ** 2);

// Помощни функции за урока „Сложност на алгоритмите“.
// Големите числа (2ⁿ, n!) се пазят като десетичен логаритъм, за да не се препълват.

export type Growth = { id: string; label: string; tex: string; log10: (n: number) => number; tone: string; stroke: string };

const lg = Math.log10;

/** lg(n!) – сбор от логаритми за малки n, формула на Стирлинг за големи. */
export function log10Factorial(n: number) {
  if (n < 2) return 0;
  if (n <= 2000) {
    let s = 0;
    for (let k = 2; k <= n; k++) s += lg(k);
    return s;
  }
  return (n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n)) / Math.LN10;
}

export const GROWTHS: Growth[] = [
  { id: 'log', label: 'log₂ n', tex: '\\log_2 n', log10: n => lg(Math.max(1, Math.log2(n))), tone: 'text-sky-600 dark:text-sky-400', stroke: 'stroke-sky-500' },
  { id: 'n', label: 'n', tex: 'n', log10: n => lg(n), tone: 'text-emerald-600 dark:text-emerald-400', stroke: 'stroke-emerald-500' },
  { id: 'nlog', label: 'n log₂ n', tex: 'n \\log_2 n', log10: n => lg(n) + lg(Math.max(1, Math.log2(n))), tone: 'text-lime-700 dark:text-lime-300', stroke: 'stroke-lime-600' },
  { id: 'n2', label: 'n²', tex: 'n^2', log10: n => 2 * lg(n), tone: 'text-amber-600 dark:text-amber-400', stroke: 'stroke-amber-500' },
  { id: 'n3', label: 'n³', tex: 'n^3', log10: n => 3 * lg(n), tone: 'text-orange-600 dark:text-orange-400', stroke: 'stroke-orange-500' },
  { id: '2n', label: '2ⁿ', tex: '2^n', log10: n => n * lg(2), tone: 'text-rose-600 dark:text-rose-400', stroke: 'stroke-rose-500' },
  { id: 'fact', label: 'n!', tex: 'n!', log10: n => log10Factorial(n), tone: 'text-violet-600 dark:text-violet-400', stroke: 'stroke-violet-500' },
];

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = (n: number) => String(n).split('').map(c => (c === '-' ? '⁻' : SUP[Number(c)])).join('');

const group = (v: number) => Math.round(v).toLocaleString('bg-BG').replace(/\s/g, ' ');
const dec = (v: number, d = 1) => v.toLocaleString('bg-BG', { maximumFractionDigits: d });

/** Число, зададено с десетичния си логаритъм: точно до милиард, после a·10ᵏ, а накрая само 10ᵏ. */
export function formatLog(l: number) {
  if (l < 2 && Math.abs(10 ** l - Math.round(10 ** l)) > 1e-9) return dec(10 ** l);
  if (l < 9.0001) return group(10 ** l);
  const k = Math.floor(l + 1e-9);
  if (k > 9999) return `10${sup(k)}`;
  const a = dec(10 ** (l - k));
  return a === '1' ? `10${sup(k)}` : `${a}·10${sup(k)}`;
}

/** Точно цяло число с интервали между хилядите. */
export const formatInt = group;

const YEAR = 365.25 * 86400;
/** Възрастта на Вселената – около 13,8 милиарда години. */
const LOG_UNIVERSE = lg(13.8e9 * YEAR);

/** Време в думи по десетичния логаритъм на секундите. */
export function humanTime(logSec: number) {
  if (logSec > LOG_UNIVERSE) {
    const times = logSec - LOG_UNIVERSE;
    return times < 3 ? 'по-дълго от възрастта на Вселената' : `10${sup(Math.floor(times))} пъти възрастта на Вселената`;
  }
  const s = 10 ** logSec;
  if (s < 1e-6) return 'под една микросекунда';
  if (s < 1e-3) return `${dec(s * 1e6)} µs`;
  if (s < 1) return `${dec(s * 1e3)} ms`;
  if (s < 60) return `${dec(s)} s`;
  if (s < 3600) return `${dec(s / 60)} min`;
  if (s < 86400) return `${dec(s / 3600)} h`;
  if (s < YEAR) return `${dec(s / 86400)} дни`;
  const y = s / YEAR;
  if (y < 1000) return `${dec(y)} години`;
  if (y < 1e6) return `${dec(y / 1e3)} хиляди години`;
  if (y < 1e9) return `${dec(y / 1e6)} милиона години`;
  return `${dec(y / 1e9)} милиарда години`;
}

/** Присъда спрямо ограничение от една секунда. */
export const verdict = (logSec: number): 'ok' | 'risky' | 'slow' => (logSec <= Math.log10(0.5) ? 'ok' : logSec <= Math.log10(3) ? 'risky' : 'slow');

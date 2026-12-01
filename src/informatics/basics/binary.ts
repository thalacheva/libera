// Помощни функции за урока „Битове и бройни системи“.

const DIGITS = '0123456789ABCDEF';

/** Битовете на n, старшият е първи: bits(5, 8) = [0,0,0,0,0,1,0,1]. */
export const bits = (n: number, width: number) => Array.from({ length: width }, (_, i) => (n >> (width - 1 - i)) & 1);

/** Числото без знак, записано с дадените битове (старшият е първи). */
export const fromBits = (b: number[]) => b.reduce((s, v) => s * 2 + v, 0);

/** Записът на n в бройна система с основа base (2…16). */
export function toBase(n: number, base: number) {
  if (n === 0) return '0';
  let out = '';
  for (let v = n; v > 0; v = Math.floor(v / base)) out = DIGITS[v % base] + out;
  return out;
}

export const digitChar = (d: number) => DIGITS[d];

/** Стъпките на последователното деление: n : base = q, остатък r – докато частното стане 0. */
export function divisionSteps(n: number, base: number) {
  const steps: { n: number; q: number; r: number }[] = [];
  let v = n;
  do {
    const q = Math.floor(v / base);
    steps.push({ n: v, q, r: v % base });
    v = q;
  } while (v > 0);
  return steps;
}

/** Стойността на width-битов запис, прочетен в допълнителен код. */
export const signed = (n: number, width: number) => (n >= 2 ** (width - 1) ? n - 2 ** width : n);

/** Събиране колона по колона: преносите (carry[i] влиза в колона i, броено от младшия бит) и битовете на сбора. */
export function addBits(a: number, b: number, width: number) {
  const carry = [0];
  const sum: number[] = [];
  for (let i = 0; i < width; i++) {
    const t = ((a >> i) & 1) + ((b >> i) & 1) + carry[i];
    sum.push(t & 1);
    carry.push(t >> 1);
  }
  return { carry, sum, value: (a + b) % 2 ** width, carryOut: carry[width] };
}

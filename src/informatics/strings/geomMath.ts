// Изчислителна геометрия с цели координати: ориентация, лице, пресичане на отсечки,
// точка в многоъгълник и изпъкнала обвивка стъпка по стъпка (алгоритъм на Андрю).

/** Точка с координати в единици на мрежата; оста y сочи нагоре. */
export type P = { x: number; y: number };

/** Косо произведение на векторите OA и OB: > 0 – ляв завой, < 0 – десен, 0 – една права. */
export const cross = (o: P, a: P, b: P) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

export const sign = (v: number) => (v > 0 ? 1 : v < 0 ? -1 : 0);

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Удвоеното ориентирано лице на многоъгълник: > 0, ако върховете са обратно на часовниковата стрелка. */
export function area2(poly: P[]) {
  let s = 0;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    s += p.x * q.y - q.x * p.y;
  });
  return s;
}

/** Брой точки с цели координати по контура на многоъгълник с целочислени върхове. */
export const boundaryPoints = (poly: P[]) => poly.reduce((s, p, i) => s + gcd(p.x - poly[(i + 1) % poly.length].x, p.y - poly[(i + 1) % poly.length].y), 0);

/** Лежи ли точката p върху отсечката ab (включително краищата). */
export const onSegment = (a: P, b: P, p: P) => cross(a, b, p) === 0 && Math.min(a.x, b.x) <= p.x && p.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= p.y && p.y <= Math.max(a.y, b.y);

export type SegmentVerdict = 'cross' | 'touch' | 'overlap' | 'apart' | 'collinear-apart';

/** Четирите ориентации за отсечките AB и CD и изводът от тях. */
export function segments(a: P, b: P, c: P, d: P) {
  const d1 = cross(a, b, c);
  const d2 = cross(a, b, d);
  const d3 = cross(c, d, a);
  const d4 = cross(c, d, b);
  let verdict: SegmentVerdict;
  if (d1 === 0 && d2 === 0 && d3 === 0 && d4 === 0) {
    // всичко е на една права – сравняваме проекциите
    const touch = onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b);
    verdict = touch ? 'overlap' : 'collinear-apart';
  } else if (sign(d1) * sign(d2) < 0 && sign(d3) * sign(d4) < 0) verdict = 'cross';
  else if ((d1 === 0 && onSegment(a, b, c)) || (d2 === 0 && onSegment(a, b, d)) || (d3 === 0 && onSegment(c, d, a)) || (d4 === 0 && onSegment(c, d, b))) verdict = 'touch';
  else verdict = 'apart';
  return { d1, d2, d3, d4, verdict };
}

/**
 * Точка в многоъгълник с лъч надясно. Връща местата, където лъчът пресича контура
 * (по правилото „долният край се брои, горният – не“), и извода.
 */
export function inside(p: P, poly: P[]) {
  const hits: P[] = [];
  let on = false;
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    if (onSegment(a, b, p)) on = true;
    // страната пресича хоризонталата през p точно когато единият ѝ край е строго над нея, а другият – не
    if (a.y > p.y !== b.y > p.y) {
      const x = a.x + ((p.y - a.y) * (b.x - a.x)) / (b.y - a.y);
      if (x > p.x) hits.push({ x, y: p.y });
    }
  });
  hits.sort((u, v) => u.x - v.x);
  return { hits, on, where: on ? ('on' as const) : hits.length % 2 === 1 ? ('in' as const) : ('out' as const) };
}

// ---------- Изпъкнала обвивка ----------

/** Подреждане по x, а при равни x – по y; връща номерата на точките в този ред. */
export const sortedOrder = (pts: P[]) => pts.map((_, i) => i).sort((i, j) => pts[i].x - pts[j].x || pts[i].y - pts[j].y);

/** Изпъкналата обвивка (номера на точките, обратно на часовниковата стрелка) – монотонна верига на Андрю. */
export function convexHull(pts: P[]): number[] {
  const order = sortedOrder(pts);
  if (order.length < 3) return order;
  const build = (ids: number[]) => {
    const h: number[] = [];
    for (const i of ids) {
      while (h.length >= 2 && cross(pts[h[h.length - 2]], pts[h[h.length - 1]], pts[i]) <= 0) h.pop();
      h.push(i);
    }
    return h;
  };
  const lower = build(order);
  const upper = build([...order].reverse());
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

export type HullFrame = {
  /** Коя верига се строи. */
  phase: 'sort' | 'lower' | 'upper' | 'done';
  /** Готовата долна верига (номера на точки) – докато се строи горната. */
  lower: number[];
  /** Стекът на текущата верига. */
  stack: number[];
  /** Точката, която се разглежда в момента. */
  current: number | null;
  /** Точката, която току-що е изхвърлена от стека. */
  popped: number | null;
  /** Стойността на последното косо произведение. */
  turn: number | null;
  tests: number;
  pops: number;
  note: string;
};

/** Алгоритъмът на Андрю като поредица от кадри; names[i] е името на точка i. */
export function hullFrames(pts: P[], names: string[]): HullFrame[] {
  const order = sortedOrder(pts);
  const frames: HullFrame[] = [];
  let tests = 0;
  let pops = 0;
  frames.push({ phase: 'sort', lower: [], stack: [], current: null, popped: null, turn: null, tests, pops, note: `Подреждаме точките отляво надясно: ${order.map(i => names[i]).join(', ')}.` });
  if (pts.length < 3) {
    frames.push({ phase: 'done', lower: [], stack: order, current: null, popped: null, turn: null, tests, pops, note: 'При по-малко от три точки обвивката са самите точки.' });
    return frames;
  }
  let lower: number[] = [];
  for (const phase of ['lower', 'upper'] as const) {
    const ids = phase === 'lower' ? order : [...order].reverse();
    const h: number[] = [];
    for (const i of ids) {
      while (h.length >= 2) {
        const a = h[h.length - 2];
        const b = h[h.length - 1];
        const t = cross(pts[a], pts[b], pts[i]);
        tests++;
        if (t > 0) {
          frames.push({ phase, lower, stack: [...h], current: i, popped: null, turn: t, tests, pops, note: `${names[a]} → ${names[b]} → ${names[i]}: произведението е ${t} > 0 – ляв завой, ${names[b]} остава.` });
          break;
        }
        h.pop();
        pops++;
        frames.push({
          phase,
          lower,
          stack: [...h],
          current: i,
          popped: b,
          turn: t,
          tests,
          pops,
          note: `${names[a]} → ${names[b]} → ${names[i]}: произведението е ${String(t).replace('-', '−')} ${t === 0 ? '– една права' : '< 0 – десен завой'}. Изхвърляме ${names[b]} от стека.`,
        });
      }
      h.push(i);
      frames.push({ phase, lower, stack: [...h], current: i, popped: null, turn: null, tests, pops, note: `Слагаме ${names[i]} на върха на стека.` });
    }
    if (phase === 'lower') {
      lower = [...h];
      frames.push({ phase: 'lower', lower, stack: [...h], current: null, popped: null, turn: null, tests, pops, note: `Долната верига е готова: ${h.map(i => names[i]).join(' → ')}. Сега същото отдясно наляво за горната.` });
    } else {
      const hull = [...lower.slice(0, -1), ...h.slice(0, -1)];
      frames.push({ phase: 'done', lower, stack: [...h], current: null, popped: null, turn: null, tests, pops, note: `Готово. Обвивката е ${hull.map(i => names[i]).join(' → ')} – ${hull.length} върха от ${pts.length} точки.` });
    }
  }
  return frames;
}

/** Обиколка на многоъгълник. */
export const perimeter = (poly: P[]) => poly.reduce((s, p, i) => s + Math.hypot(p.x - poly[(i + 1) % poly.length].x, p.y - poly[(i + 1) % poly.length].y), 0);

// ---------- Чертежът ----------

/** Една единица от мрежата в единици на viewBox. */
export const U = 30;
export const PAD = 22;

/** От координати на мрежата (y нагоре) към координати на чертежа. */
export const px = (p: P, rows: number) => ({ x: PAD + p.x * U, y: PAD + (rows - p.y) * U });

/** Обратно: от чертежа към най-близкия възел на мрежата (или към средата между два реда, ако halfY). */
export function fromPx(q: { x: number; y: number }, cols: number, rows: number, halfY = false): P {
  const x = Math.min(cols, Math.max(0, Math.round((q.x - PAD) / U)));
  const raw = rows - (q.y - PAD) / U;
  const y = halfY ? Math.min(rows - 0.5, Math.max(0.5, Math.floor(raw) + 0.5)) : Math.min(rows, Math.max(0, Math.round(raw)));
  return { x, y };
}

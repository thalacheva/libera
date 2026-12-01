import { useMemo, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';

const N = 32;

type Rgb = [number, number, number];
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Малък пейзаж 32 × 32: небе с преливане, слънце, два хълма и къщичка. Координатите са от 0 до 1. */
function scene(x: number, y: number): Rgb {
  const hill1 = 0.66 + 0.1 * Math.sin(x * 5.2 + 0.6);
  const hill2 = 0.8 + 0.07 * Math.sin(x * 7.5 + 2.4);
  // къщичка
  if (x > 0.16 && x < 0.38 && y > 0.6 && y < 0.78) return x > 0.24 && x < 0.3 && y > 0.68 ? [110, 70, 40] : [236, 226, 200];
  if (y > 0.46 && y <= 0.6 && Math.abs(x - 0.27) < (y - 0.46) * 1.05) return [196, 62, 48];
  if (y > hill2) return mix([96, 170, 70], [58, 128, 52], (y - hill2) / 0.2);
  if (y > hill1) return mix([62, 140, 84], [40, 108, 70], (y - hill1) / 0.2);
  const d = Math.hypot(x - 0.72, y - 0.24);
  if (d < 0.13) return [255, 214, 72];
  const sky = mix([58, 120, 214], [196, 226, 250], y / 0.7);
  return d < 0.24 ? mix([255, 232, 150], sky, (d - 0.13) / 0.11) : sky;
}

const MODES = [
  { id: 'rgb24', label: '24 бита', bits: 24, text: 'по 8 бита за червено, зелено и синьо – 16 777 216 цвята' },
  { id: 'gray8', label: '8 бита сиво', bits: 8, text: 'едно число за яркост – 256 степени на сивото' },
  { id: 'rgb6', label: '6 бита', bits: 6, text: 'по 2 бита на съставка – 64 цвята' },
  { id: 'rgb3', label: '3 бита', bits: 3, text: 'по 1 бит на съставка – 8 цвята' },
  { id: 'bw1', label: '1 бит', bits: 1, text: 'само черно или бяло' },
] as const;
type Mode = (typeof MODES)[number]['id'];

const gray = ([r, g, b]: Rgb) => 0.299 * r + 0.587 * g + 0.114 * b;
/** Закръгля съставката до едно от 2^bits равномерно разположени нива. */
const level = (v: number, bits: number) => {
  const steps = 2 ** bits - 1;
  return (Math.round((v / 255) * steps) / steps) * 255;
};

function quantize(c: Rgb, mode: Mode): Rgb {
  if (mode === 'rgb24') return c;
  if (mode === 'gray8') return [gray(c), gray(c), gray(c)];
  if (mode === 'bw1') return gray(c) > 140 ? [255, 255, 255] : [0, 0, 0];
  const bits = mode === 'rgb6' ? 2 : 1;
  return [level(c[0], bits), level(c[1], bits), level(c[2], bits)];
}

const SIZES = [32, 16, 8, 4];
const fmt = (n: number) => n.toLocaleString('bg-BG').replace(/\s/g, ' ');

/** Една и съща картинка с различен брой точки и различен брой битове на точка – и колко памет заема. */
export default function ImageLab() {
  const [size, setSize] = useState(32);
  const [mode, setMode] = useState<Mode>('rgb24');
  const m = MODES.find(x => x.id === mode)!;

  const cells = useMemo(() => {
    const k = N / size;
    const out: string[] = [];
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        // една точка от грубата картинка е средният цвят на своето квадратче
        let acc: Rgb = [0, 0, 0];
        for (let dj = 0; dj < k; dj++)
          for (let di = 0; di < k; di++) {
            const c = scene((i * k + di + 0.5) / N, (j * k + dj + 0.5) / N);
            acc = [acc[0] + c[0], acc[1] + c[1], acc[2] + c[2]];
          }
        const q = quantize([acc[0] / (k * k), acc[1] / (k * k), acc[2] / (k * k)], mode);
        out.push(`rgb(${Math.round(q[0])},${Math.round(q[1])},${Math.round(q[2])})`);
      }
    return out;
  }, [size, mode]);

  const bitsTotal = size * size * m.bits;
  const full = N * N * 24;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[18rem] rounded-md border border-gray-300 dark:border-gray-600" shapeRendering="crispEdges" role="img" aria-label={`Пейзаж ${size} на ${size} точки, ${m.label} на точка`}>
        {cells.map((fill, k) => (
          <rect key={k} x={k % size} y={Math.floor(k / size)} width={1.02} height={1.02} fill={fill} />
        ))}
      </svg>

      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">брой точки</p>
      <Buttons>
        {SIZES.map(s => (
          <DiagramButton key={s} active={s === size} onClick={() => setSize(s)}>
            {s} × {s}
          </DiagramButton>
        ))}
      </Buttons>
      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">битове на точка</p>
      <Buttons>
        {MODES.map(x => (
          <DiagramButton key={x.id} active={x.id === mode} onClick={() => setMode(x.id)}>
            {x.label}
          </DiagramButton>
        ))}
      </Buttons>

      <p className="mt-3 mb-2 text-center font-mono text-sm sm:text-base text-gray-800 dark:text-gray-100">
        {size} · {size} · {m.bits} = {fmt(bitsTotal)} бита
      </p>
      <Readout
        items={[
          { label: 'байтове', value: fmt(bitsTotal / 8) },
          { label: 'от най-подробната', value: `${((bitsTotal / full) * 100).toLocaleString('bg-BG', { maximumFractionDigits: 2 })}%` },
        ]}
      />
      <Note tone="emerald">
        {m.label}: {m.text}.
      </Note>
    </div>
  );
}

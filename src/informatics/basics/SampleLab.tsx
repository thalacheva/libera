import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';

const W = 340;
const H = 190;
const PAD = 14;
const MID = H / 2;
const AMP = H / 2 - PAD - 6;

const TONES = [
  { label: 'нисък тон', periods: 2 },
  { label: 'среден тон', periods: 5 },
  { label: 'висок тон', periods: 11 },
];

/** Звукова вълна, измервана определен брой пъти с определен брой битове: точките, стъпалата и какво се губи. */
export default function SampleLab() {
  const [tone, setTone] = useState(0);
  const [count, setCount] = useState(16);
  const [bits, setBits] = useState(3);

  const periods = TONES[tone].periods;
  const wave = (t: number) => Math.sin(2 * Math.PI * periods * t);
  const sx = (t: number) => PAD + t * (W - 2 * PAD);
  const sy = (v: number) => MID - v * AMP;

  const levels = 2 ** bits;
  // нивата са равномерно разположени от −1 до 1
  const quant = (v: number) => (Math.round(((v + 1) / 2) * (levels - 1)) / (levels - 1)) * 2 - 1;

  const samples = Array.from({ length: count }, (_, i) => {
    const t = i / count;
    return { t, v: wave(t), q: quant(wave(t)) };
  });

  const curve = Array.from({ length: 341 }, (_, i) => `${i ? 'L' : 'M'}${sx(i / 340).toFixed(1)} ${sy(wave(i / 340)).toFixed(1)}`).join(' ');
  const stairs = samples.map((s, i) => `${i ? 'L' : 'M'}${sx(s.t).toFixed(1)} ${sy(s.q).toFixed(1)} L${sx((i + 1) / count).toFixed(1)} ${sy(s.q).toFixed(1)}`).join(' ');

  const perPeriod = count / periods;
  const tooFew = perPeriod <= 2;
  // под две измервания на период точките лягат върху друга, по-бавна вълна
  const alias = Math.abs(periods - Math.round(periods / count) * count);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-xl rounded-md bg-gray-50 dark:bg-gray-900/50" role="img" aria-label="Звукова вълна, измерванията ѝ и стъпаловидният запис">
        {Array.from({ length: levels }, (_, k) => {
          const y = sy((k / (levels - 1)) * 2 - 1);
          return levels <= 16 ? <line key={k} x1={PAD} y1={y} x2={W - PAD} y2={y} className="stroke-gray-200 dark:stroke-gray-700" strokeWidth="0.6" /> : null;
        })}
        <path d={curve} fill="none" className="stroke-gray-400 dark:stroke-gray-500" strokeWidth="1.4" />
        <path d={stairs} fill="none" className="stroke-lime-600 dark:stroke-lime-400" strokeWidth="2" />
        {samples.map((s, i) => (
          <g key={i}>
            {count <= 40 && <line x1={sx(s.t)} y1={sy(s.v)} x2={sx(s.t)} y2={sy(s.q)} className="stroke-rose-500" strokeWidth="1" />}
            <circle cx={sx(s.t)} cy={sy(s.q)} r={count > 40 ? 1.6 : 2.6} className="fill-lime-700 dark:fill-lime-300" />
          </g>
        ))}
      </svg>
      <p className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        <span className="text-gray-500">сиво</span> – истинската вълна · <span className="text-lime-700 dark:text-lime-300">зелено</span> – записаното ·{' '}
        <span className="text-rose-600 dark:text-rose-400">червено</span> – грешката от закръглянето
      </p>

      <Buttons>
        {TONES.map((t, i) => (
          <DiagramButton key={t.label} active={i === tone} onClick={() => setTone(i)}>
            {t.label}
          </DiagramButton>
        ))}
      </Buttons>
      <Sliders>
        <Slider label="измерв." value={count} onChange={setCount} min={4} max={64} step={1} tone="emerald" />
        <Slider label="бита" value={bits} onChange={setBits} min={1} max={6} step={1} tone="amber" />
      </Sliders>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'нива', value: levels },
            { label: 'на период', value: perPeriod.toLocaleString('bg-BG', { maximumFractionDigits: 1 }) },
            { label: 'общо', value: `${count} · ${bits} = ${count * bits} бита` },
          ]}
        />
      </div>
      <Note tone={tooFew ? 'rose' : 'emerald'}>
        {tooFew
          ? alias === 0
            ? 'Измерванията попадат все на едно и също място от вълната – записът е равна черта. Тонът е изчезнал.'
            : `На един период се падат не повече от две измервания. Точките лягат върху по-бавна вълна с ${alias} ${alias === 1 ? 'период' : 'периода'} – записва се тон, какъвто няма.`
          : `Вълната прави ${periods} периода и на всеки се падат над две измервания – тонът се разпознава. Повече битове смаляват червените чертички.`}
      </Note>
    </div>
  );
}

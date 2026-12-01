import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { compatible, maxActivities, schedule, type Interval, type Rule } from './greedyMath';

const mk = (a: [number, number][]): Interval[] => a.map(([start, end], i) => ({ id: 'АБВГДЕЖЗИК'[i], start, end }));

const PRESETS: { label: string; items: Interval[] }[] = [
  { label: 'обикновен ден', items: mk([[8, 12], [9, 10], [10, 11], [10, 13], [11, 12], [12, 15], [13, 14], [14, 16]]) },
  { label: 'ранобудникът', items: mk([[8, 19], [9, 11], [11, 13], [13, 15], [15, 17]]) },
  { label: 'късото по средата', items: mk([[8, 13], [12, 14], [13, 18], [18, 20]]) },
];

const RULES: { id: Rule | 'hand'; label: string }[] = [
  { id: 'end', label: 'най-ранен край' },
  { id: 'start', label: 'най-ранно начало' },
  { id: 'short', label: 'най-кратко' },
  { id: 'hand', label: 'избирам сам' },
];

const T0 = 8;
const T1 = 20;
const W = 340;
const PAD = 22;
const ROW = 20;
const sx = (t: number) => PAD + ((t - T0) / (T1 - T0)) * (W - 2 * PAD);

/** Избор на занимания в една зала: три алчни правила стъпка по стъпка или избор на ръка, сравнени с най-доброто. */
export default function GreedyScheduleLab() {
  const [preset, setPreset] = useState(0);
  const [rule, setRule] = useState<Rule | 'hand'>('end');
  const [step, setStep] = useState(0);
  const [hand, setHand] = useState<string[]>([]);
  const [clash, setClash] = useState<string | null>(null);

  const items = PRESETS[preset].items;
  const best = maxActivities(items);
  const auto = rule === 'hand' ? null : schedule(items, rule, step);
  const taken = auto ? auto.taken.map(x => x.id) : hand;
  const rejected = auto ? auto.rejected.map(x => x.id) : [];
  const done = auto ? step >= items.length : false;
  const next = auto && !done ? auto.order[step] : null;

  const reset = () => {
    setStep(0);
    setHand([]);
    setClash(null);
  };

  const toggle = (it: Interval) => {
    if (rule !== 'hand') return;
    if (hand.includes(it.id)) {
      setHand(hand.filter(x => x !== it.id));
      setClash(null);
      return;
    }
    const foe = items.find(x => hand.includes(x.id) && !compatible(x, it));
    if (foe) setClash(`${it.id} се застъпва с ${foe.id} – залата е една.`);
    else {
      setHand([...hand, it.id]);
      setClash(null);
    }
  };

  const H = items.length * ROW + 30;
  const hours = Array.from({ length: (T1 - T0) / 2 + 1 }, (_, i) => T0 + 2 * i);

  let note: string;
  if (rule === 'hand') note = clash ?? (hand.length === best ? `Избра ${hand.length} занимания – повече не може.` : `Избрани: ${hand.length}. Може да се стигне до ${best}. Докосвай лентите.`);
  else if (done) note = taken.length === best ? `Правилото избра ${taken.length} занимания – това е най-многото възможно.` : `Правилото избра само ${taken.length}, а могат да се проведат ${best}. Един контрапример стига: това правило не е вярно.`;
  else if (step === 0) note = 'Натискай „стъпка“: правилото разглежда заниманията в своя ред и взима всяко, което не пречи на вече взетите.';
  else {
    const last = auto!.order[step - 1];
    note = taken.includes(last.id) ? `${last.id} (${last.start}–${last.end} ч.) не пречи на никое взето – взимаме го.` : `${last.id} (${last.start}–${last.end} ч.) се застъпва с вече взето занимание – отпада.`;
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {PRESETS.map((p, i) => (
          <DiagramButton
            key={p.label}
            active={i === preset}
            onClick={() => {
              setPreset(i);
              reset();
            }}
          >
            {p.label}
          </DiagramButton>
        ))}
      </Buttons>

      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mt-3 block w-full max-w-xl select-none" role="img" aria-label="Заявки за залата върху ос на времето">
        {hours.map(h => (
          <g key={h}>
            <line x1={sx(h)} y1={4} x2={sx(h)} y2={H - 18} className="stroke-gray-200 dark:stroke-gray-700" strokeWidth="1" />
            <text x={sx(h)} y={H - 5} fontSize="10" textAnchor="middle" className="fill-gray-500 dark:fill-gray-400 font-mono">
              {h}
            </text>
          </g>
        ))}
        {items.map((it, i) => {
          const y = 6 + i * ROW;
          const isTaken = taken.includes(it.id);
          const isOut = rejected.includes(it.id);
          const isNext = next?.id === it.id;
          const cls = isTaken
            ? 'fill-lime-400 stroke-lime-700'
            : isOut
              ? 'fill-gray-200 stroke-gray-300 dark:fill-gray-700 dark:stroke-gray-600'
              : isNext
                ? 'fill-amber-200 stroke-amber-500 dark:fill-amber-500/40'
                : 'fill-sky-100 stroke-sky-500 dark:fill-sky-500/25';
          return (
            <g key={it.id} onClick={() => toggle(it)} className={rule === 'hand' ? 'cursor-pointer' : ''} role={rule === 'hand' ? 'button' : undefined} aria-label={`занимание ${it.id} от ${it.start} до ${it.end} часа`}>
              <rect x={sx(it.start) + 1} y={y} width={sx(it.end) - sx(it.start) - 2} height={ROW - 5} rx={4} className={cls} strokeWidth="1.5" />
              <text x={(sx(it.start) + sx(it.end)) / 2} y={y + 11.5} fontSize="11" textAnchor="middle" className={`font-bold ${isOut ? 'fill-gray-400 dark:fill-gray-500' : 'fill-gray-900 dark:fill-gray-100'}`}>
                {it.id}
              </text>
            </g>
          );
        })}
      </svg>

      <p className="mt-2 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">правило</p>
      <Buttons>
        {RULES.map(r => (
          <DiagramButton
            key={r.id}
            active={r.id === rule}
            onClick={() => {
              setRule(r.id);
              reset();
            }}
          >
            {r.label}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {rule !== 'hand' && <DiagramButton onClick={() => setStep(Math.min(items.length, step + 1))}>стъпка</DiagramButton>}
        {rule !== 'hand' && <DiagramButton onClick={() => setStep(items.length)}>до края</DiagramButton>}
        <DiagramButton onClick={reset}>отначало</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'взети', value: taken.length ? `${[...taken].sort().join(', ')} (${taken.length})` : '0', tone: (done || rule === 'hand') && taken.length < best ? 'rose' : 'emerald' },
            { label: 'най-много', value: best },
          ]}
        />
      </div>
      <Note tone={clash ? 'rose' : rule === 'hand' ? (hand.length === best ? 'emerald' : 'amber') : done ? (taken.length === best ? 'emerald' : 'rose') : 'amber'}>{note}</Note>
    </div>
  );
}

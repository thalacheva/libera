import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { isSorted, radixPass, radixPlaces, type RadixMode } from './limitsSort';

const START = [329, 457, 657, 839, 436, 720, 355, 104];
const PLACE_NAME = ['единиците', 'десетиците', 'стотиците'];

const MODES: { id: RadixMode; label: string }[] = [
  { id: 'lsd', label: 'от единиците' },
  { id: 'msd', label: 'от стотиците' },
  { id: 'unstable', label: 'неустойчив проход' },
];

/** Число с оцветена текуща цифра. */
function Num({ x, place }: { x: number; place: number | null }) {
  const s = String(x).padStart(3, '0');
  return (
    <span className="font-mono">
      {s.split('').map((ch, i) => (
        <span key={i} className={place !== null && 2 - i === place ? 'font-bold text-lime-700 dark:text-lime-300' : ''}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/** Поразрядно сортиране на трицифрени числа: разпределяне в кофи по една цифра и събиране; и какво се обърква при грешен ред или неустойчив проход. */
export default function LimitsRadixSortLab() {
  const [nums, setNums] = useState(START);
  const [mode, setMode] = useState<RadixMode>('lsd');
  const [step, setStep] = useState(0);

  const places = radixPlaces(mode);
  // стъпка 2p + 1: числата са в кофите на проход p; стъпка 2p + 2: събрани са обратно
  const passNo = Math.min(2, Math.floor(step / 2));
  const inBuckets = step % 2 === 1;
  let current = nums;
  let shown: number[][] | null = null;
  for (let p = 0; p < 3; p++) {
    if (step >= 2 * p + 2) current = radixPass(current, places[p], mode !== 'unstable').collected;
    else if (step === 2 * p + 1) shown = radixPass(current, places[p], mode !== 'unstable').buckets;
  }
  const done = step === 6;
  const place = done ? null : places[inBuckets ? passNo : Math.floor(step / 2)];
  const ok = isSorted(current);

  const change = (m: RadixMode) => {
    setMode(m);
    setStep(0);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {MODES.map(m => (
          <DiagramButton key={m.id} active={m.id === mode} onClick={() => change(m.id)}>
            {m.label}
          </DiagramButton>
        ))}
      </Buttons>

      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        {done ? 'след трите прохода' : inBuckets ? `проход ${passNo + 1}: редицата преди разпределянето` : step === 0 ? 'началната редица' : `след проход ${step / 2}`}
      </p>
      <div className="flex flex-wrap justify-center gap-1">
        {current.map((x, i) => (
          <span key={i} className={`rounded border-2 px-1.5 py-1 text-sm sm:text-base ${done ? (ok ? 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-500/25 dark:text-emerald-100' : 'border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-500/25 dark:text-rose-100') : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100'}`}>
            <Num x={x} place={place} />
          </span>
        ))}
      </div>

      <p className="mt-3 mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        {inBuckets ? `кофи по цифрата на ${PLACE_NAME[places[passNo]]}` : 'кофите са празни'}
      </p>
      <div className="mx-auto grid max-w-md grid-flow-col grid-cols-2 grid-rows-5 gap-x-4 gap-y-0.5 text-sm">
        {Array.from({ length: 10 }, (_, d) => (
          <div key={d} className="flex min-h-7 items-center gap-2 border-b border-gray-100 dark:border-gray-700">
            <span className="w-5 rounded bg-gray-100 text-center font-mono font-bold text-gray-700 dark:bg-gray-700 dark:text-gray-200">{d}</span>
            <span className="flex flex-wrap gap-x-2 text-gray-900 dark:text-gray-100">
              {(shown?.[d] ?? []).map((x, i) => (
                <Num key={i} x={x} place={places[passNo]} />
              ))}
            </span>
          </div>
        ))}
      </div>

      <Buttons>
        <DiagramButton onClick={() => setStep(Math.min(6, step + 1))}>{inBuckets ? 'събери кофите' : 'разпредели в кофи'}</DiagramButton>
        <DiagramButton onClick={() => setStep(6)}>до края</DiagramButton>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton
          onClick={() => {
            setNums(Array.from({ length: START.length }, () => 100 + Math.floor(Math.random() * 900)));
            setStep(0);
          }}
        >
          нови числа
        </DiagramButton>
      </Buttons>
      <Note tone={done ? (ok ? 'emerald' : 'rose') : inBuckets ? 'amber' : 'gray'}>
        {done
          ? ok
            ? mode === 'lsd'
              ? 'Подредено след 3 прохода. Последната дума има най-старшата цифра, а устойчивостта пази свършеното от предишните проходи.'
              : 'Този път излезе подредено по случайност. Опитай с „нови числа“.'
            : mode === 'msd'
              ? 'Не е подредено: последният проход е по единиците и той решава всичко – редицата е наредена по последната си цифра.'
              : 'Не е подредено: кофите се изпразват отзад напред и числата с еднаква цифра си разменят местата – работата на предишния проход се разваля.'
          : inBuckets
            ? mode === 'unstable'
              ? `Всяко число е в кофата на цифрата на ${PLACE_NAME[places[passNo]]}. При събирането всяка кофа ще се изпразни отзад напред.`
              : `Всяко число е в кофата на цифрата на ${PLACE_NAME[places[passNo]]}. В кофата числата пазят реда, в който са дошли.`
            : step === 0
              ? `Три прохода – по един за всяка цифра, започваме от ${PLACE_NAME[places[0]]}. Числата никога не се сравняват помежду си.`
              : `Редицата е наредена по ${PLACE_NAME[places[step / 2 - 1]]}. Следва проход по ${PLACE_NAME[places[step / 2]]}.`}
      </Note>
    </div>
  );
}

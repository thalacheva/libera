import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';

const K = 5;
const START = [3, 1, 4, 1, 0, 3, 5, 1, 4, 3];
const LETTERS = 'абвгдежзик';

/** Етикет на елемент: стойността и буква за поредното срещане – 3а, 3б, 3в – за да се вижда устойчивостта. */
function labels(a: number[]) {
  const seen = Array(K + 1).fill(0);
  return a.map(v => `${v}${LETTERS[seen[v]++]}`);
}

/** Сортиране чрез броене стъпка по стъпка: броене, начални позиции (натрупани суми) и устойчиво разполагане. */
export default function LimitsCountingSortLab() {
  const [a, setA] = useState(START);
  const [step, setStep] = useState(0);
  const n = a.length;
  const total = n + K + n;
  const names = labels(a);

  // възпроизвеждаме алгоритъма до текущата стъпка
  const counted = Math.min(step, n);
  const prefixed = Math.max(0, Math.min(step - n, K));
  const placed = Math.max(0, step - n - K);
  const phase = step < n ? 0 : step < n + K ? 1 : 2;

  const count = Array(K + 1).fill(0);
  for (let i = 0; i < counted; i++) count[a[i]]++;
  const start: (number | string)[] = Array(K + 1).fill('·');
  const pos = Array(K + 1).fill(0);
  if (step >= n) {
    start[0] = 0;
    for (let v = 1; v <= prefixed; v++) {
      pos[v] = pos[v - 1] + count[v - 1];
      start[v] = pos[v];
    }
  }
  const out: string[] = Array(n).fill('·');
  const next = pos.slice();
  let lastSlot = -1;
  for (let i = 0; i < placed; i++) {
    lastSlot = next[a[i]]++;
    out[lastSlot] = names[i];
  }

  const cur = phase === 0 ? counted - 1 : phase === 2 ? placed - 1 : -1;
  const inMarks: Record<number, CellMark> = {};
  for (let i = 0; i < n; i++) if (phase === 2 ? i < placed : phase === 0 && i < counted) inMarks[i] = 'dim';
  if (cur >= 0) inMarks[cur] = 'active';
  const tableMarks: Record<number, CellMark> = {};
  if (cur >= 0) tableMarks[a[cur]] = 'compare';
  if (phase === 1 && prefixed > 0) tableMarks[prefixed] = 'compare';
  const outMarks: Record<number, CellMark> = {};
  out.forEach((v, i) => {
    if (v !== '·') outMarks[i] = 'done';
  });
  if (lastSlot >= 0) outMarks[lastSlot] = 'active';

  const phaseEnd = phase === 0 ? n : phase === 1 ? n + K : total;
  const row = 'mb-1 mt-3 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400';

  let note: string;
  if (step === 0) note = 'Три фази: броим, пресмятаме откъде започва всяка стойност и разполагаме. Нито едно сравнение между два елемента.';
  else if (phase === 0) note = `Броене: срещаме ${names[cur]} и увеличаваме брояча на ${a[cur]} – става ${count[a[cur]]}.`;
  else if (step === n) note = `Преброихме всички ${n} елемента. Сега за всяка стойност пресмятаме колко елемента са по-малки от нея – там ще започне тя.`;
  else if (phase === 1) note = `Начало на ${prefixed}: началото на ${prefixed - 1} плюс броя на ${prefixed - 1} = ${pos[prefixed - 1]} + ${count[prefixed - 1]} = ${pos[prefixed]}.`;
  else if (step === n + K) note = 'Началните позиции са готови. Минаваме по входа отляво надясно и слагаме всеки елемент на началото на своята стойност.';
  else if (step < total) note = `${names[cur]} отива на позиция ${lastSlot}; следващият елемент със стойност ${a[cur]} ще отиде на ${lastSlot + 1}.`;
  else note = `Готово за ${n} + ${K + 1} + ${n} стъпки. Еднаквите стойности са запазили реда си (а, б, в) – сортирането е устойчиво.`;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className={row.replace('mt-3', 'mt-0')}>вход (буквата показва кое поред срещане на стойността е)</p>
      <ArrayView values={names} marks={inMarks} />

      <p className={row}>брой на всяка стойност от 0 до {K}</p>
      <ArrayView values={count} marks={phase === 0 ? tableMarks : {}} />
      <p className={row}>{phase === 2 ? 'следващо свободно място за всяка стойност' : 'начална позиция на всяка стойност = колко елемента са по-малки'}</p>
      <ArrayView values={phase === 2 ? next : start} marks={phase === 0 ? {} : tableMarks} indices={false} />

      <p className={row}>изход</p>
      <ArrayView values={out} marks={outMarks} />

      <Buttons>
        <DiagramButton onClick={() => setStep(Math.min(total, step + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(step >= total ? total : phaseEnd)}>до края на фазата</DiagramButton>
        <DiagramButton onClick={() => setStep(total)}>до края</DiagramButton>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton
          onClick={() => {
            setA(Array.from({ length: START.length }, () => Math.floor(Math.random() * (K + 1))));
            setStep(0);
          }}
        >
          нови числа
        </DiagramButton>
        <DiagramButton
          onClick={() => {
            setA(START);
            setStep(0);
          }}
        >
          първите числа
        </DiagramButton>
      </Buttons>
      <Note tone={step === total ? 'emerald' : phase === 1 ? 'amber' : 'gray'}>{note}</Note>
    </div>
  );
}

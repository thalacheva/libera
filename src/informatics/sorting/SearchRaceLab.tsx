import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { binaryTrace, linearTrace } from './searchSteps';

const DATA = [3, 8, 12, 17, 21, 26, 30, 35, 41, 47, 52, 58, 63, 69, 74];
const TARGETS = [3, 26, 35, 58, 74, 20, 80];

/** Един и същ подреден масив и едно и също търсено число: линейно срещу двоично търсене, стъпка по стъпка. */
export default function SearchRaceLab() {
  const [x, setX] = useState(58);
  const [step, setStep] = useState(0);

  const lin = linearTrace(DATA, x);
  const bin = binaryTrace(DATA, x);
  const total = Math.max(lin.length, bin.length);
  const k = Math.min(step, total);
  const linK = Math.min(k, lin.length);
  const binK = Math.min(k, bin.length);
  const present = DATA.includes(x);

  // линейно: проверените клетки избледняват, текущата свети
  const linMarks: Record<number, CellMark> = {};
  for (let s = 0; s < linK; s++) linMarks[lin[s].i] = lin[s].found ? 'found' : s === linK - 1 && linK < lin.length ? 'compare' : 'dim';
  if (linK > 0 && !lin[linK - 1].found && linK === lin.length) linMarks[lin[linK - 1].i] = 'dim';
  if (linK > 0 && linK < lin.length) linMarks[lin[linK - 1].i] = 'compare';

  // двоично: извън интервала [lo, hi] клетките са отпаднали
  const binMarks: Record<number, CellMark> = {};
  const pointers: { index: number; label: string }[] = [];
  if (binK > 0) {
    const cur = bin[binK - 1];
    const finished = binK === bin.length;
    // интервалът след последното сравнение
    const lo = cur.found ? cur.mid : cur.goRight ? cur.mid + 1 : cur.lo;
    const hi = cur.found ? cur.mid : cur.goRight ? cur.hi : cur.mid - 1;
    DATA.forEach((_, i) => {
      if (i < lo || i > hi) binMarks[i] = 'dim';
    });
    binMarks[cur.mid] = cur.found ? 'found' : 'compare';
    if (!finished || cur.found) {
      if (lo <= hi && !cur.found) {
        pointers.push({ index: lo, label: 'л' });
        pointers.push({ index: hi, label: 'д' });
      }
    }
    pointers.push({ index: cur.mid, label: 'ср' });
  } else {
    pointers.push({ index: 0, label: 'л' });
    pointers.push({ index: DATA.length - 1, label: 'д' });
  }

  const linDone = linK === lin.length;
  const binDone = binK === bin.length;

  let note: string;
  if (k === 0) note = `Търсим ${x}. Натискай „стъпка“ – двата метода правят по едно сравнение наведнъж.`;
  else if (!binDone) {
    const c = bin[binK - 1];
    note = `Двоично: средата е ${DATA[c.mid]}. ${x} е ${c.goRight ? 'по-голямо – отпада цялата лява половина' : 'по-малко – отпада цялата дясна половина'}.`;
  } else if (!linDone) note = `Двоичното търсене приключи с ${bin.length} сравнения${present ? '' : ' (числото го няма)'}. Линейното още върви – вече ${linK}.`;
  else
    note = present
      ? `Намерено на място ${DATA.indexOf(x)}. Линейно: ${lin.length} сравнения, двоично: ${bin.length}.`
      : `Числото ${x} го няма. Линейното търсене трябваше да провери всичките ${lin.length} клетки, двоичното – само ${bin.length}.`;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">търсено число</p>
      <Buttons>
        {TARGETS.map(t => (
          <DiagramButton
            key={t}
            active={t === x}
            onClick={() => {
              setX(t);
              setStep(0);
            }}
          >
            {t}
          </DiagramButton>
        ))}
      </Buttons>

      <p className="mt-4 mb-1 text-center text-sm font-semibold text-gray-800 dark:text-gray-100">линейно търсене</p>
      <ArrayView values={DATA} marks={linMarks} pointers={linK > 0 ? [{ index: lin[linK - 1].i, label: 'i' }] : [{ index: 0, label: '' }]} />

      <p className="mt-3 mb-1 text-center text-sm font-semibold text-gray-800 dark:text-gray-100">двоично търсене</p>
      <ArrayView values={DATA} marks={binMarks} pointers={pointers} />
      <p className="mt-1 text-center text-xs text-gray-600 dark:text-gray-400">л – ляв край, д – десен край, ср – среда</p>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'линейно', value: `${linK} ${linDone ? '✓' : ''}`, tone: 'amber' },
            { label: 'двоично', value: `${binK} ${binDone ? '✓' : ''}`, tone: 'emerald' },
          ]}
        />
      </div>
      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(total, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(total)}>до края</DiagramButton>
      </Buttons>
      <Note tone={k === total ? 'emerald' : 'amber'}>{note}</Note>
    </div>
  );
}

import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';

const CAP = 8;

type State = { buf: (number | null)[]; head: number; size: number; next: number; saved: number; note: string; tone: 'emerald' | 'amber' | 'rose' };

const START: State = {
  buf: [11, 12, 13, 14, 15, null, null, null],
  head: 0,
  size: 5,
  next: 16,
  saved: 0,
  note: 'В опашката чакат пет числа. Вадим от „глава“, добавяме на „край“. Извади няколко и после добавяй, докато „край“ стигне до последната клетка.',
  tone: 'emerald',
};

/** Кръгова опашка в масив с 8 клетки: два индекса, които се въртят по модул 8, и нито едно преместване на елементи. */
export default function StackRingLab() {
  const [s, setS] = useState<State>(START);
  const tail = (s.head + s.size) % CAP;

  const enqueue = () => {
    if (s.size === CAP) return setS({ ...s, note: 'Опашката е пълна – и осемте клетки са заети. Първо извади нещо.', tone: 'rose' });
    const buf = s.buf.slice();
    buf[tail] = s.next;
    const wrap = tail === CAP - 1;
    setS({
      ...s,
      buf,
      size: s.size + 1,
      next: s.next + 1,
      tone: wrap ? 'amber' : 'emerald',
      note: wrap
        ? `${s.next} влезе в клетка 7 – последната. Следващото място е (7 + 1) mod 8 = 0: „край“ се превъртя в началото на масива.`
        : `${s.next} влезе в клетка ${tail}. Новият „край“ е (${tail} + 1) mod 8 = ${(tail + 1) % CAP}.`,
    });
  };

  const dequeue = () => {
    if (s.size === 0) return setS({ ...s, note: 'Опашката е празна – няма какво да извадим.', tone: 'rose' });
    const buf = s.buf.slice();
    const v = buf[s.head];
    buf[s.head] = null;
    setS({
      ...s,
      buf,
      head: (s.head + 1) % CAP,
      size: s.size - 1,
      saved: s.saved + s.size - 1,
      tone: 'emerald',
      note: `Излезе ${v} – най-отдавна чакащото. Останалите ${s.size - 1} не помръднаха: премести се само „глава“, на (${s.head} + 1) mod 8 = ${(s.head + 1) % CAP}.`,
    });
  };

  const marks: Record<number, CellMark> = {};
  for (let i = 0; i < CAP; i++) marks[i] = s.buf[i] === null ? 'dim' : i === s.head ? 'active' : undefined!;
  const pointers = [
    { index: s.head, label: 'глава' },
    { index: tail, label: 'край' },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <ArrayView values={s.buf.map(v => (v === null ? '·' : v))} marks={marks} pointers={pointers} />
      <Buttons>
        <DiagramButton onClick={enqueue}>добави {s.next}</DiagramButton>
        <DiagramButton onClick={dequeue}>извади</DiagramButton>
        <DiagramButton onClick={() => setS(START)}>отначало</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'глава', value: s.head },
            { label: 'край', value: `(${s.head} + ${s.size}) mod 8 = ${tail}` },
            { label: 'брой', value: `${s.size} от ${CAP}` },
            { label: 'спестени премествания', value: s.saved },
          ]}
        />
      </div>
      <Note tone={s.tone}>{s.note}</Note>
    </div>
  );
}

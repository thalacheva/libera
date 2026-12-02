import { useState } from 'react';
import ArrayView from '~/informatics/ArrayView';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import AutoDiagram from './AutoDiagram';
import { kthFrames, type DrawEdge, type Pos } from './autoMachine';

const MAX = 14;
const WHICH = ['', 'последният', 'предпоследният', 'третият отзад напред', 'четвъртият отзад напред', 'петият отзад напред', 'шестият отзад напред'];

/** „k-тият знак от края е 1“: недетерминиран автомат с k + 1 състояния срещу детерминиран с 2^k; активните състояния стъпка по стъпка. */
export default function AutoBlowupLab() {
  const [k, setK] = useState(3);
  const [input, setInput] = useState<string[]>(['0', '1', '1', '0']);

  const names = Array.from({ length: k + 1 }, (_, i) => `q${i}`);
  const gap = k === 1 ? 120 : 280 / k;
  const x0 = k === 1 ? 110 : 34;
  const pos: Record<string, Pos> = Object.fromEntries(names.map((q, i) => [q, { x: x0 + i * gap, y: 78 }]));
  const edges: DrawEdge[] = [{ from: 'q0', to: 'q0', label: '0, 1' }, { from: 'q0', to: 'q1', label: '1' }, ...names.slice(1, -1).map((q, i) => ({ from: q, to: names[i + 2], label: k > 4 ? '·' : '0, 1' }))];

  const frames = kthFrames(k, input);
  const now = frames[frames.length - 1];
  const active = names.filter((_, i) => now[i]);
  const accepted = now[k];
  const memory = input.slice(-k).join('').padStart(k, '·');

  const add = (ch: string) => input.length < MAX && setInput([...input, ch]);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Sliders>
        <Slider
          label={`k = ${k}`}
          value={k}
          min={1}
          max={6}
          step={1}
          tone="emerald"
          onChange={v => {
            setK(v);
            setInput([]);
          }}
        />
      </Sliders>

      <AutoDiagram states={names} pos={pos} edges={edges} start="q0" accept={[`q${k}`]} active={active} height={120} r={k > 4 ? 14 : 16} label="Недетерминиран автомат" />
      {k > 4 && <p className="text-center text-xs text-gray-500 dark:text-gray-400">Точката над стрелка значи „по 0 или по 1“.</p>}

      <p className="mt-2 text-center font-mono text-base font-bold text-gray-900 dark:text-gray-100">{input.length ? input.join('') : <span className="text-sm font-normal text-gray-500">празен низ</span>}</p>
      <div className="mt-2">
        <ArrayView values={names} marks={Object.fromEntries(now.map((on, i) => [i, on ? ('active' as const) : ('dim' as const)]))} indices={false} />
      </div>

      <Buttons>
        <DiagramButton onClick={() => add('0')}>добави 0</DiagramButton>
        <DiagramButton onClick={() => add('1')}>добави 1</DiagramButton>
        <DiagramButton onClick={() => setInput(input.slice(0, -1))}>изтрий</DiagramButton>
        <DiagramButton onClick={() => setInput([])}>изчисти</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'недетерминиран', value: `${k + 1} състояния` },
            { label: 'детерминиран', value: `${2 ** k} състояния`, tone: 'rose' },
            { label: 'активни сега', value: active.join(', ') },
            { label: `последните ${k} знака`, value: memory },
          ]}
        />
      </div>
      <Note tone={accepted ? 'emerald' : 'amber'}>
        {input.length === 0
          ? 'Добавяй знаци. Зелените клетки са състоянията, в които недетерминираният автомат „може да е“ в момента.'
          : accepted
            ? `Състоянието q${k} е активно – ${WHICH[k]} знак е 1. Приема.`
            : `Състоянието q${k} не е активно – ${WHICH[k]} знак не е 1${input.length < k ? ' (низът е твърде къс)' : ''}. Отхвърля.`}
      </Note>
      <p className="mt-1 text-center text-xs text-gray-500 dark:text-gray-400">
        Множеството от активни състояния е точно паметта за последните {k} знака – затова детерминираният автомат има нужда от по едно състояние за всяка от 2
        <sup>{k}</sup> = {2 ** k} възможности. При k = 20 те са над един милион, а недетерминираният автомат е с 21 състояния.
      </p>
    </div>
  );
}

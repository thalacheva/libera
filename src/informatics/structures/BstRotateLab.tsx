import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import BstTreeView, { type NodeMark } from './BstTreeView';
import { balances, height, insertSteps, size } from './bstTree';

const SEQUENCES = [
  { label: '10, 20, … 70 поред', keys: [10, 20, 30, 40, 50, 60, 70] },
  { label: 'зигзаг', keys: [50, 10, 40, 20, 30] },
  { label: 'разбъркани', keys: [40, 20, 60, 10, 30, 25, 70, 80, 90] },
  { label: '15 ключа поред', keys: Array.from({ length: 15 }, (_, i) => i + 1) },
];

/** Едни и същи ключове, вмъквани в обикновено дърво и в AVL дърво – с разликите във височините и всяка ротация. */
export default function BstRotateLab() {
  const [which, setWhich] = useState(0);
  const [avl, setAvl] = useState(true);
  const [step, setStep] = useState(0);

  const keys = SEQUENCES[which].keys;
  const snaps = insertSteps(keys, avl);
  const k = Math.min(step, snaps.length - 1);
  const s = snaps[k];
  const done = k === snaps.length - 1;

  const marks = new Map<number, NodeMark>();
  for (const key of s.hot) marks.set(key, 'hot');
  if (s.fresh !== undefined) marks.set(s.fresh, 'fresh');
  const bal = balances(s.tree);
  const tags = new Map([...bal].map(([key, b]) => [key, b > 0 ? `+${b}` : b < 0 ? `−${-b}` : '0']));
  const worst = Math.max(0, ...[...bal.values()].map(Math.abs));
  const n = size(s.tree);

  const reset = (fn: () => void) => () => {
    fn();
    setStep(0);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        <DiagramButton active={!avl} onClick={reset(() => setAvl(false))}>
          обикновено дърво
        </DiagramButton>
        <DiagramButton active={avl} onClick={reset(() => setAvl(true))}>
          AVL дърво
        </DiagramButton>
      </Buttons>
      <p className="mt-2 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        под всеки възел: височина на лявото поддърво минус височина на дясното
      </p>
      <BstTreeView tree={s.tree} marks={marks} tags={tags} label={avl ? 'AVL дърво' : 'Обикновено дърво за търсене'} />

      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(snaps.length - 1, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(snaps.length - 1)}>до края</DiagramButton>
      </Buttons>
      <Buttons>
        {SEQUENCES.map((q, i) => (
          <DiagramButton key={q.label} active={i === which} onClick={reset(() => setWhich(i))}>
            {q.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'възли', value: n },
            { label: 'височина', value: n ? height(s.tree) : '–' },
            { label: 'най-голяма разлика', value: worst, tone: worst > 1 ? 'rose' : 'emerald' },
            { label: 'ротации', value: s.rotations },
          ]}
        />
      </div>
      <Note tone={done ? (worst > 1 ? 'rose' : 'emerald') : 'amber'}>
        {done
          ? avl
            ? `Готово: ${n} ключа, височина ${height(s.tree)}, ${s.rotations} ротации. Никъде разликата не надхвърля 1.`
            : worst > 1
              ? `Готово: височина ${height(s.tree)} при ${n} ключа. Никой не е оправял дървото и то е натежало на една страна. Превключи на AVL.`
              : `Готово: височина ${height(s.tree)}. Този ред на вмъкване сам е дал добре балансирано дърво.`
          : s.text}
      </Note>
    </div>
  );
}

import { useState } from 'react';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { selectionByGrade, stableByGrade, type Rec } from './simpleSortSteps';

const DATA: { label: string; recs: Rec[] }[] = [
  {
    label: 'клас А',
    recs: [
      { name: 'Ани', grade: 5 },
      { name: 'Борис', grade: 6 },
      { name: 'Вяра', grade: 5 },
      { name: 'Георги', grade: 4 },
      { name: 'Дара', grade: 6 },
      { name: 'Емил', grade: 4 },
    ],
  },
  {
    label: 'клас Б',
    recs: [
      { name: 'Асен', grade: 6 },
      { name: 'Биляна', grade: 6 },
      { name: 'Васил', grade: 3 },
      { name: 'Гергана', grade: 5 },
      { name: 'Деян', grade: 5 },
      { name: 'Ева', grade: 3 },
    ],
  },
];

const GRADE: Record<number, string> = {
  3: 'bg-sky-100 text-sky-900 dark:bg-sky-500/25 dark:text-sky-100',
  4: 'bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-100',
  5: 'bg-violet-100 text-violet-900 dark:bg-violet-500/25 dark:text-violet-100',
  6: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/25 dark:text-emerald-100',
};

type Mode = 'none' | 'stable' | 'unstable';

/** Списък по азбучен ред, сортиран по оценка с устойчив и с неустойчив алгоритъм: пазят ли равните оценки реда си? */
export default function SimpleStabilityLab() {
  const [set, setSet] = useState(0);
  const [mode, setMode] = useState<Mode>('none');
  const src = DATA[set].recs;
  const out = mode === 'stable' ? stableByGrade(src) : mode === 'unstable' ? selectionByGrade(src) : src;

  // двойки с равна оценка, чийто азбучен ред се е обърнал
  const broken = new Set<string>();
  out.forEach((r, i) => out.slice(i + 1).forEach(q => q.grade === r.grade && src.indexOf(q) < src.indexOf(r) && (broken.add(r.name), broken.add(q.name))));

  const list = (title: string, recs: Rec[], check: boolean) => (
    <div className="w-36">
      <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">{title}</p>
      <ol className="space-y-1">
        {recs.map(r => (
          <li key={r.name} className={`flex items-center justify-between rounded border px-2 py-1 text-sm ${check && broken.has(r.name) ? 'border-rose-500' : 'border-gray-200 dark:border-gray-700'}`}>
            <span className="text-gray-900 dark:text-gray-100">
              {r.name}
              {check && broken.has(r.name) ? ' ⚠' : ''}
            </span>
            <span className={`rounded px-1.5 font-mono font-bold ${GRADE[r.grade]}`}>{r.grade}</span>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-3">
        {list('по азбучен ред', src, false)}
        {list(mode === 'none' ? 'избери сортировка' : 'след сортиране по оценка', out, mode !== 'none')}
      </div>
      <Buttons>
        {DATA.map((d, i) => (
          <DiagramButton
            key={d.label}
            active={i === set}
            onClick={() => {
              setSet(i);
              setMode('none');
            }}
          >
            {d.label}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        <DiagramButton active={mode === 'stable'} onClick={() => setMode('stable')}>
          вмъкване (устойчива)
        </DiagramButton>
        <DiagramButton active={mode === 'unstable'} onClick={() => setMode('unstable')}>
          пряка селекция
        </DiagramButton>
      </Buttons>
      <Note tone={mode === 'none' ? 'gray' : broken.size ? 'rose' : 'emerald'}>
        {mode === 'none'
          ? 'Списъкът е по азбучен ред. Сортирай го по оценка и виж какво става с учениците с еднакви оценки.'
          : broken.size
            ? `Оценките са наредени, но ${[...broken].join(', ')} вече не са по азбучен ред помежду си: далечните размени са прескочили ученик със същата оценка.`
            : mode === 'stable'
              ? 'Оценките са наредени, а учениците с еднаква оценка са останали по азбучен ред – така е при всеки списък, защото сортировката е устойчива.'
              : 'Този път учениците с еднаква оценка останаха по азбучен ред – но по случайност. Пряката селекция не го обещава: опитай с клас А.'}
      </Note>
    </div>
  );
}

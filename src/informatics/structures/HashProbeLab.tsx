import { useState } from 'react';
import ArrayView, { type CellMark } from '~/informatics/ArrayView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { probeFind, probeInsert, type Slot } from './hashMath';

const M = 11;
const EMPTY: Slot[] = Array.from({ length: M }, () => null);

/** Готов пример: 22, 33 и 44 искат клетка 0; 12 и 23 – клетка 1. Получава се струпване от пет съседни клетки. */
const SAMPLE = [22, 33, 12, 44, 23, 9];
const build = (keys: number[]) => {
  const t = EMPTY.slice();
  for (const k of keys) t[probeInsert(t, k).index] = k;
  return t;
};

type Shown = { path: number[]; final: number; kind: 'insert' | 'found' | 'missing' | 'deleted' | 'full' | 'dup'; key: number };

/** Отворено адресиране с линейно пробване в таблица с 11 клетки: вмъкване, търсене и изтриване с пътя на проверките. */
export default function HashProbeLab() {
  const [table, setTable] = useState<Slot[]>(() => build(SAMPLE));
  const [draft, setDraft] = useState('34');
  const [shown, setShown] = useState<Shown | null>(null);

  const key = /^\d{1,3}$/.test(draft.trim()) ? Number(draft.trim()) : null;
  const count = table.filter(s => typeof s === 'number').length;
  const stones = table.filter(s => s === 'x').length;

  const insert = () => {
    if (key === null) return;
    const found = probeFind(table, key);
    if (found.ok) return setShown({ path: found.path, final: found.index, kind: 'dup', key });
    const p = probeInsert(table, key);
    if (!p.ok) return setShown({ path: p.path, final: -1, kind: 'full', key });
    setTable(table.map((s, i) => (i === p.index ? key : s)));
    setShown({ path: p.path, final: p.index, kind: 'insert', key });
  };
  const find = () => {
    if (key === null) return;
    const p = probeFind(table, key);
    setShown({ path: p.path, final: p.index, kind: p.ok ? 'found' : 'missing', key });
  };
  const remove = () => {
    if (key === null) return;
    const p = probeFind(table, key);
    if (!p.ok) return setShown({ path: p.path, final: p.index, kind: 'missing', key });
    setTable(table.map((s, i) => (i === p.index ? 'x' : s)));
    setShown({ path: p.path, final: p.index, kind: 'deleted', key });
  };

  const marks: Record<number, CellMark | undefined> = {};
  if (shown) {
    for (const i of shown.path) marks[i] = 'compare';
    if (shown.final >= 0) marks[shown.final] = shown.kind === 'insert' ? 'active' : shown.kind === 'found' || shown.kind === 'dup' ? 'found' : shown.kind === 'deleted' ? 'swap' : 'dim';
  }

  const text = !shown
    ? 'Напиши число и избери действие. Клетката на ключа k е k mod 11; ако е заета, проверяваме следващата.'
    : shown.kind === 'insert'
      ? `${shown.key} mod 11 = ${shown.key % M}. Проверени клетки: ${shown.path.join(' → ')}. Ключът е записан в клетка ${shown.final} след ${shown.path.length} ${shown.path.length === 1 ? 'проверка' : 'проверки'}.`
      : shown.kind === 'found'
        ? `Намерен в клетка ${shown.final} след ${shown.path.length} ${shown.path.length === 1 ? 'проверка' : 'проверки'}: ${shown.path.join(' → ')}.`
        : shown.kind === 'dup'
          ? `Ключът ${shown.key} вече е в таблицата – в клетка ${shown.final}.`
          : shown.kind === 'deleted'
            ? `Изтрит от клетка ${shown.final}. Там остава знакът ✕: клетката е свободна за нов ключ, но търсенето трябва да продължава през нея.`
            : shown.kind === 'full'
              ? 'Таблицата е пълна – няма свободна клетка.'
              : `Няма го: търсенето тръгва от клетка ${shown.key % M} и спира на първата никога незаемана клетка след ${shown.path.length} ${shown.path.length === 1 ? 'проверка' : 'проверки'}.`;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <ArrayView values={table.map(s => (s === null ? '' : s === 'x' ? '✕' : s))} marks={marks} pointers={shown && shown.path.length ? [{ index: shown.path[0], label: 'h' }] : []} />

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <input
          type="text"
          inputMode="numeric"
          value={draft}
          maxLength={3}
          aria-label="ключ – цяло число"
          onChange={e => setDraft(e.target.value)}
          className="w-20 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-center font-mono text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        />
        <DiagramButton onClick={insert}>добави</DiagramButton>
        <DiagramButton onClick={find}>търси</DiagramButton>
        <DiagramButton onClick={remove}>изтрий</DiagramButton>
      </div>
      <Buttons>
        <DiagramButton
          onClick={() => {
            setTable(build(SAMPLE));
            setShown(null);
          }}
        >
          примерът отначало
        </DiagramButton>
        <DiagramButton
          onClick={() => {
            setTable(EMPTY.slice());
            setShown(null);
          }}
        >
          празна таблица
        </DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'ключове', value: count },
            { label: 'α', value: (count / M).toLocaleString('bg-BG', { maximumFractionDigits: 2 }) },
            { label: 'изтрити ✕', value: stones },
            { label: 'проверки', value: shown ? shown.path.length : '–', tone: shown && shown.path.length > 3 ? 'rose' : 'emerald' },
          ]}
        />
      </div>
      <Note tone={!shown ? 'gray' : shown.path.length > 3 ? 'rose' : 'emerald'}>{text}</Note>
    </div>
  );
}

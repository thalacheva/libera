import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import BstTreeView, { type NodeMark } from './BstTreeView';
import { build, height, insert, remove, searchPath, size, type Tree } from './bstTree';

const MAX_NODES = 15;
const PRESETS: { label: string; keys: number[] }[] = [
  { label: 'разбъркан ред', keys: [50, 30, 70, 20, 40, 60, 80, 35, 65] },
  { label: 'подреден ред', keys: [10, 20, 30, 40, 50, 60, 70, 80] },
  { label: 'ред „средата първа“', keys: [40, 20, 60, 10, 30, 50, 70] },
];

type Tone = 'emerald' | 'amber' | 'rose' | 'gray';

/** Двоично дърво за търсене, в което ученикът вмъква, търси и трие ключове и вижда пътя на сравненията. */
export default function BstBuildLab() {
  const [tree, setTree] = useState<Tree>(() => build(PRESETS[0].keys));
  const [value, setValue] = useState('45');
  const [marks, setMarks] = useState<Map<number, NodeMark>>(new Map());
  const [note, setNote] = useState<{ text: string; tone: Tone }>({ text: 'Избери число и го вмъкни, потърси или изтрий. Докосни възел, за да вземеш ключа му.', tone: 'gray' });
  const [compares, setCompares] = useState<number | null>(null);

  const key = Number(value);
  const valid = Number.isInteger(key) && key >= 1 && key <= 99;
  const n = size(tree);

  const say = (text: string, tone: Tone, m: Map<number, NodeMark>, c: number | null) => {
    setNote({ text, tone });
    setMarks(m);
    setCompares(c);
  };
  const pathText = (path: number[]) =>
    path
      .map((p, i) => (i === path.length - 1 && p === key ? `${p} – намерен` : `${key} ${key < p ? '<' : '>'} ${p}, ${key < p ? 'наляво' : 'надясно'}`))
      .join('; ');

  const doSearch = () => {
    const { path, found } = searchPath(tree, key);
    const m = new Map<number, NodeMark>(path.map(p => [p, 'path']));
    if (found) m.set(key, 'found');
    say(n === 0 ? 'Дървото е празно – няма с какво да сравняваме.' : found ? `${pathText(path)}. Сравнения: ${path.length}.` : `${pathText(path)} – а там няма възел. ${key} го няма в дървото; сравнения: ${path.length}.`, found ? 'emerald' : 'amber', m, path.length);
  };

  const doInsert = () => {
    const { path, found } = searchPath(tree, key);
    if (found) return say(`${key} вече е в дървото – ключовете не се повтарят.`, 'amber', new Map([[key, 'found']]), path.length);
    if (n >= MAX_NODES) return say(`В чертежа се побират най-много ${MAX_NODES} възела. Изтрий някой или изчисти.`, 'rose', new Map(), null);
    const m = new Map<number, NodeMark>(path.map(p => [p, 'path']));
    m.set(key, 'fresh');
    setTree(insert(tree, key));
    say(path.length ? `${pathText(path)} – свободно място. ${key} става ново листо след ${path.length} сравнения.` : `${key} става корен на дървото.`, 'emerald', m, path.length);
  };

  const doRemove = () => {
    const { path } = searchPath(tree, key);
    const r = remove(tree, key);
    if (r.kind === 'missing') return say(`${key} го няма в дървото – няма какво да се трие.`, 'amber', new Map(path.map(p => [p, 'path'])), path.length);
    setTree(r.tree);
    const text =
      r.kind === 'leaf'
        ? `${key} е листо – просто се откача.`
        : r.kind === 'one'
          ? `${key} има едно дете – детето заема мястото му заедно с цялото си поддърво.`
          : `${key} има две деца. На негово място идва ${r.successor} – най-малкият ключ в дясното му поддърво, – а старият възел на ${r.successor} се маха.`;
    say(text, 'emerald', r.successor !== undefined ? new Map([[r.successor, 'hot']]) : new Map(), path.length);
  };

  const h = height(tree);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <BstTreeView
        tree={tree}
        marks={marks}
        label="Двоично дърво за търсене"
        onPick={k => {
          setValue(String(k));
          setMarks(new Map([[k, 'found']]));
        }}
      />

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          ключ (1–99)
          <input
            type="number"
            min={1}
            max={99}
            value={value}
            onChange={e => setValue(e.target.value)}
            className="w-20 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-center font-mono text-base text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
          />
        </label>
        <DiagramButton onClick={() => setValue(String(1 + Math.floor(Math.random() * 99)))}>случайно</DiagramButton>
      </div>
      <Buttons>
        <DiagramButton onClick={() => valid && doInsert()}>вмъкни</DiagramButton>
        <DiagramButton onClick={() => valid && doSearch()}>търси</DiagramButton>
        <DiagramButton onClick={() => valid && doRemove()}>изтрий</DiagramButton>
      </Buttons>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton
            key={p.label}
            onClick={() => {
              setTree(build(p.keys));
              say(`Вмъкнати поред: ${p.keys.join(', ')}.`, 'gray', new Map(), null);
            }}
          >
            {p.label}
          </DiagramButton>
        ))}
        <DiagramButton
          onClick={() => {
            setTree(null);
            say('Празно дърво. Вмъквай ключове в ред по свой избор.', 'gray', new Map(), null);
          }}
        >
          изчисти
        </DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'възли', value: n },
            { label: 'височина', value: n ? h : '–', tone: n > 2 && h === n - 1 ? 'rose' : undefined },
            { label: 'най-малка възможна', value: n ? Math.floor(Math.log2(n)) : '–' },
            { label: 'сравнения', value: compares ?? '–' },
          ]}
        />
      </div>
      <Note tone={valid ? note.tone : 'rose'}>{valid ? note.text : 'Ключът трябва да е цяло число от 1 до 99.'}</Note>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { buildTrie, chars, completions } from './matchSteps';

const START = ['кон', 'конец', 'кора', 'кораб', 'коте', 'кула', 'мост', 'море'];
const MAX_WORDS = 10;
const MAX_LEN = 6;
const clean = (s: string) =>
  chars(s.toLowerCase().replace(/[^а-яa-z]/g, ''))
    .slice(0, MAX_LEN)
    .join('');

const input = 'w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-center font-mono text-base text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100';

/** Префиксно дърво: добавяне на думи и довършване по въведено начало. */
export default function MatchTrieLab() {
  const [words, setWords] = useState<string[]>(START);
  const [draft, setDraft] = useState('');
  const [prefix, setPrefix] = useState('ко');

  const trie = useMemo(() => buildTrie(words), [words]);
  const found = completions(trie.root, prefix);
  const pre = chars(prefix);
  // докъде стига началото в дървото
  let reached = 0;
  {
    let node = trie.root;
    for (const ch of pre) {
      const next = node.children.find(c => c.ch === ch);
      if (!next) break;
      node = next;
      reached++;
    }
  }
  const onPath = (path: string) => path.length <= reached && prefix.startsWith(path);
  const below = (path: string) => found !== null && path.length > pre.length && path.startsWith(prefix);

  const add = () => {
    const w = clean(draft);
    if (w && !words.includes(w) && words.length < MAX_WORDS) setWords([...words, w]);
    setDraft('');
  };

  const W = 340;
  const stepY = 36;
  const H = (trie.depth + 1) * stepY + 8;
  const colW = W / trie.leaves;
  const px = (x: number) => (x + 0.5) * colW;
  const py = (d: number) => 18 + d * stepY;
  const r = trie.leaves > 9 ? 11 : 13;
  const letters = words.reduce((sum, w) => sum + chars(w).length, 0);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="mx-auto mb-2 grid max-w-md grid-cols-2 gap-2 text-center text-xs text-gray-700 sm:text-sm dark:text-gray-300">
        <label className="block">
          <span className="mb-1 block">начало за довършване</span>
          <input type="text" value={prefix} onChange={e => setPrefix(clean(e.target.value))} aria-label="Начало на дума" className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block">нова дума (до {MAX_LEN} букви)</span>
          <input
            type="text"
            value={draft}
            onChange={e => setDraft(clean(e.target.value))}
            onKeyDown={e => {
              if (e.key === 'Enter') add();
            }}
            aria-label="Нова дума"
            className={input}
          />
        </label>
      </div>
      <Buttons>
        <DiagramButton onClick={add}>добави думата</DiagramButton>
        <DiagramButton onClick={() => setWords(words.slice(0, -1))}>махни последната</DiagramButton>
        <DiagramButton
          onClick={() => {
            setWords(START);
            setPrefix('ко');
          }}
        >
          отначало
        </DiagramButton>
      </Buttons>

      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mt-2 block w-full max-w-md select-none" role="img" aria-label="Префиксно дърво на думите">
        {trie.nodes.flatMap(node =>
          node.children.map(c => {
            const hot = onPath(c.path);
            const sub = below(c.path);
            return (
              <line
                key={`e${c.id}`}
                x1={px(node.x)}
                y1={py(node.depth)}
                x2={px(c.x)}
                y2={py(c.depth)}
                className={hot ? 'stroke-lime-600 dark:stroke-lime-400' : sub ? 'stroke-sky-500' : 'stroke-gray-400 dark:stroke-gray-500'}
                strokeWidth={hot ? 3 : sub ? 2 : 1.3}
              />
            );
          })
        )}
        {trie.nodes.map(node => {
          const hot = node.depth === 0 ? true : onPath(node.path);
          const sub = below(node.path);
          const fill = hot
            ? 'fill-lime-200 stroke-lime-600 dark:fill-lime-500/30'
            : sub
              ? 'fill-sky-100 stroke-sky-500 dark:fill-sky-500/25'
              : 'fill-white stroke-gray-400 dark:fill-gray-900 dark:stroke-gray-500';
          return (
            <g key={node.id}>
              <circle cx={px(node.x)} cy={py(node.depth)} r={node.depth === 0 ? 6 : r} className={fill} strokeWidth={node.end ? 3.2 : 1.4} />
              {node.depth > 0 && (
                <text x={px(node.x)} y={py(node.depth) + 4} fontSize="12" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono font-bold pointer-events-none">
                  {node.ch}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="mb-2 text-center text-xs text-gray-500 dark:text-gray-400">Дебел контур – тук свършва дума от речника.</p>

      <Readout
        items={[
          { label: 'думи', value: words.length },
          { label: 'букви в думите общо', value: letters },
          { label: 'възли в дървото (без корена)', value: trie.nodes.length - 1 },
          { label: 'стъпки до началото', value: found !== null ? pre.length : `${reached} (после няма път)` },
        ]}
      />
      <Note tone={found === null ? 'rose' : 'emerald'}>
        {found === null
          ? `От корена се слиза по „${pre.slice(0, reached).join('')}“, но оттам няма клон с буква „${pre[reached]}“ – нито една дума не започва с „${prefix}“. Разбрахме го за ${reached + 1} ${reached + 1 === 1 ? 'стъпка' : 'стъпки'}, без да гледаме думите една по една.`
          : pre.length === 0
            ? `Всички думи: ${found.join(', ')}. Напиши начало, за да видиш как дървото довършва.`
            : `Слизаме ${pre.length} ${pre.length === 1 ? 'стъпка' : 'стъпки'} по буквите на „${prefix}“. Всичко под този възел са довършванията: ${found.join(', ')}.`}
        {words.length >= MAX_WORDS ? ` Речникът е пълен – ${MAX_WORDS} думи.` : ''}
      </Note>
    </div>
  );
}

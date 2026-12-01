import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { bitsFor, entropy, huffman, type HuffNode } from './coding';

const PRESETS = ['АБРАКАДАБРА', 'МАМА МЕЛИ МАЛИНИ', 'ААААААААААБВ', 'АБВГДЕЖЗ'];
const MAX_LEN = 40;
const MAX_SYMBOLS = 12;
const show = (s: string) => (s === ' ' ? '␣' : s);
const dec = (v: number, d = 2) => v.toLocaleString('bg-BG', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Дърво на Хъфман стъпка по стъпка: сливаме двата най-редки възела, докато остане един; после четем кодовете. */
export default function HuffmanLab() {
  const [text, setText] = useState(PRESETS[0]);
  const [step, setStep] = useState(0);

  const h = huffman(text);
  const tooMany = h !== null && h.counts.size > MAX_SYMBOLS;

  const change = (t: string) => {
    setText(t.toUpperCase().slice(0, MAX_LEN));
    setStep(0);
  };

  const input = (
    <>
      <label className="block text-center text-sm text-gray-700 dark:text-gray-300">
        <span className="mb-1 block">текст за кодиране (до {MAX_LEN} знака)</span>
        <input
          type="text"
          value={text}
          maxLength={MAX_LEN}
          onChange={e => change(e.target.value)}
          className="w-full max-w-sm rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-center font-mono text-base text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        />
      </label>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p} active={p === text} onClick={() => change(p)}>
            {p}
          </DiagramButton>
        ))}
      </Buttons>
    </>
  );

  if (!h || tooMany) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
        {input}
        <Note tone="amber">{h ? `В текста има повече от ${MAX_SYMBOLS} различни знака – дървото няма да се побере. Опитай с по-къс текст.` : 'Напиши нещо в полето.'}</Note>
      </div>
    );
  }

  const total = h.merges.length;
  const k = Math.min(step, total);
  const done = k === total;

  // места в чертежа: листата по реда им в готовото дърво, всеки родител – над средата на децата си
  const pos = new Map<number, { x: number; depth: number }>();
  let maxDepth = 0;
  const place = (n: HuffNode, depth: number): number => {
    maxDepth = Math.max(maxDepth, depth);
    const x = n.symbol !== undefined ? h.leaves.indexOf(n) : (place(n.left!, depth + 1) + place(n.right!, depth + 1)) / 2;
    pos.set(n.id, { x, depth });
    return x;
  };
  place(h.root, 0);

  const leavesN = h.leaves.length;
  const W = 340;
  const stepX = leavesN > 1 ? Math.min(46, (W - 36) / (leavesN - 1)) : 0;
  const x0 = (W - stepX * (leavesN - 1)) / 2;
  const stepY = 44;
  const H = maxDepth * stepY + 58;
  const X = (id: number) => x0 + pos.get(id)!.x * stepX;
  const Y = (id: number) => 20 + pos.get(id)!.depth * stepY;

  const inner = h.merges.slice(0, k).map(m => m.parent);
  const next = done ? null : h.merges[k];
  const hot = new Set(next ? [next.a.id, next.b.id] : []);

  const n = text.length;
  const symbols = [...h.counts].sort((a, b) => b[1] - a[1] || h.codes.get(a[0])!.length - h.codes.get(b[0])!.length);
  const huffBits = symbols.reduce((s, [sym, c]) => s + c * h.codes.get(sym)!.length, 0);
  const fixed = bitsFor(h.counts.size);
  const ent = entropy(h.counts);
  const encoded = [...text].map(ch => h.codes.get(ch)).join(' ');

  const name = (node: HuffNode) => (node.symbol !== undefined ? `„${show(node.symbol)}“ (${node.weight})` : `възел ${node.weight}`);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      {input}

      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mt-3 block w-full max-w-xl" role="img" aria-label="Дърво на Хъфман">
        {inner.map(p =>
          [p.left!, p.right!].map((c, side) => (
            <g key={`${p.id}-${side}`}>
              <line x1={X(p.id)} y1={Y(p.id)} x2={X(c.id)} y2={Y(c.id)} className="stroke-gray-400 dark:stroke-gray-500" strokeWidth="1.4" />
              <text x={(X(p.id) + X(c.id)) / 2 + (side ? 6 : -6)} y={(Y(p.id) + Y(c.id)) / 2 - 1} fontSize="10" textAnchor="middle" className="fill-amber-600 dark:fill-amber-400 font-mono font-bold">
                {side}
              </text>
            </g>
          ))
        )}
        {inner.map(p => (
          <g key={p.id}>
            <circle cx={X(p.id)} cy={Y(p.id)} r={11} className={hot.has(p.id) ? 'fill-amber-200 stroke-amber-500 dark:fill-amber-500/30' : 'fill-white stroke-gray-400 dark:fill-gray-800 dark:stroke-gray-500'} strokeWidth="1.5" />
            <text x={X(p.id)} y={Y(p.id) + 3.5} fontSize="10" textAnchor="middle" className="fill-gray-800 dark:fill-gray-100 font-mono">
              {p.weight}
            </text>
          </g>
        ))}
        {h.leaves.map(l => (
          <g key={l.id}>
            <rect x={X(l.id) - 12} y={Y(l.id) - 11} width={24} height={22} rx={5} className={hot.has(l.id) ? 'fill-amber-200 stroke-amber-500 dark:fill-amber-500/30' : 'fill-lime-100 stroke-lime-600 dark:fill-lime-500/20 dark:stroke-lime-400'} strokeWidth="1.5" />
            <text x={X(l.id)} y={Y(l.id) + 4} fontSize="12" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-bold">
              {show(l.symbol!)}
            </text>
            <text x={X(l.id)} y={Y(l.id) + 24} fontSize="10" textAnchor="middle" className="fill-gray-500 dark:fill-gray-400 font-mono">
              {l.weight}
            </text>
          </g>
        ))}
      </svg>

      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(total, k + 1))}>слей двата най-редки</DiagramButton>
        <DiagramButton onClick={() => setStep(total)}>довърши</DiagramButton>
      </Buttons>

      {done && (
        <>
          <div className="mt-3 overflow-x-auto">
            <table className="mx-auto border-collapse text-sm">
              <thead>
                <tr className="text-left">
                  {['знак', 'брой', 'код', 'бита общо'].map(t => (
                    <th key={t} className="border-b border-gray-200 px-2 py-1 font-semibold dark:border-gray-700">
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-mono">
                {symbols.map(([sym, c]) => (
                  <tr key={sym}>
                    <td className="border-b border-gray-100 px-2 py-0.5 font-bold dark:border-gray-800">{show(sym)}</td>
                    <td className="border-b border-gray-100 px-2 py-0.5 dark:border-gray-800">{c}</td>
                    <td className="border-b border-gray-100 px-2 py-0.5 text-lime-700 dark:border-gray-800 dark:text-lime-300">{h.codes.get(sym)}</td>
                    <td className="border-b border-gray-100 px-2 py-0.5 dark:border-gray-800">
                      {c} · {h.codes.get(sym)!.length} = {c * h.codes.get(sym)!.length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 break-words text-center font-mono text-xs sm:text-sm text-gray-700 dark:text-gray-300">{encoded}</p>
          <div className="mt-2">
            <Readout
              items={[
                { label: 'по 8 бита', value: n * 8 },
                { label: `по ${fixed} ${fixed === 1 ? 'бит' : 'бита'}`, value: n * fixed },
                { label: 'Хъфман', value: huffBits, tone: 'emerald' },
                { label: 'граница', value: dec(ent * n, 1) },
              ]}
            />
          </div>
        </>
      )}

      <Note tone={done ? 'emerald' : 'amber'}>
        {done
          ? h.counts.size === 1
            ? 'Има само един знак – той получава код от един бит.'
            : huffBits < n * fixed
              ? `Кодът на Хъфман харчи средно ${dec(huffBits / n)} бита на знак вместо ${fixed}. По-малко от ентропията – ${dec(ent)} бита на знак – не може.`
              : `Всички знаци са почти еднакво чести – кодът на Хъфман не печели нищо пред ${fixed} бита на знак.`
          : `Стъпка ${k + 1} от ${total}: най-редки са ${name(next!.a)} и ${name(next!.b)}. Сливат се във възел с тегло ${next!.parent.weight}.`}
      </Note>
    </div>
  );
}

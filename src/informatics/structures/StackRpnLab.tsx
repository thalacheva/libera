import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import StackPile from './StackPile';
import { evalPostfix, fmt, tokenize, toPostfix, type Token } from './stackSteps';

const PRESETS = ['(7 + 3) × (8 − 2) ÷ 4', '3 + 4 × 2', '(3 + 4) × 2', '2 × (3 + 4) − 5', '8 ÷ (5 − 5)'];
const MAX = 26;

const chip = (state: 'done' | 'now' | 'wait') =>
  `flex h-7 min-w-7 items-center justify-center rounded border-2 px-1 font-mono text-sm font-bold ${
    state === 'now'
      ? 'border-lime-600 bg-lime-200 text-lime-950 dark:bg-lime-500/30 dark:text-lime-100'
      : state === 'done'
        ? 'border-gray-200 bg-gray-50 text-gray-400 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-500'
        : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100'
  }`;

function Chips({ label, tokens, at }: { label: string; tokens: Token[]; at: number }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-1">
      <span className="mr-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400">{label}</span>
      {tokens.length === 0 && <span className="text-xs text-gray-400 dark:text-gray-500">още нищо</span>}
      {tokens.map((t, i) => (
        <span key={i} className={chip(i < at ? 'done' : i === at ? 'now' : 'wait')}>
          {t}
        </span>
      ))}
    </div>
  );
}

/** Израз в обикновен запис → обратен полски запис (стек за знаците) → пресмятане (стек за числата), стъпка по стъпка. */
export default function StackRpnLab() {
  const [text, setText] = useState(PRESETS[0]);
  const [phase, setPhase] = useState<'convert' | 'eval'>('convert');
  const [step, setStep] = useState(0);

  const change = (t: string) => {
    setText(t.slice(0, MAX));
    setStep(0);
  };
  const go = (p: 'convert' | 'eval') => {
    setPhase(p);
    setStep(0);
  };

  const tokens = tokenize(text);
  const conv = tokens && tokens.length ? toPostfix(tokens) : null;

  const input = (
    <>
      <label className="block text-center text-sm text-gray-700 dark:text-gray-300">
        <span className="mb-1 block">израз с цели числа, + − × ÷ и скоби</span>
        <input
          type="text"
          value={text}
          maxLength={MAX}
          onChange={e => change(e.target.value)}
          aria-label="Аритметичен израз"
          className="w-full max-w-xs rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-center font-mono text-base text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        />
      </label>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton key={p} active={p === text} onClick={() => change(p)}>
            <span className="font-mono">{p}</span>
          </DiagramButton>
        ))}
      </Buttons>
    </>
  );

  if (!tokens || !conv) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
        {input}
        <Note tone="amber">{text.trim() === '' ? 'Напиши израз в полето.' : 'Това не е правилен израз – провери скобите и дали между всеки две числа има знак.'}</Note>
      </div>
    );
  }

  const ev = evalPostfix(conv.output);
  const total = phase === 'convert' ? conv.steps.length + 1 : ev.steps.length;
  const k = Math.min(step, total);
  const done = k === total;

  let body: React.ReactNode;
  let note: string;
  let tone: 'amber' | 'emerald' | 'rose' = done ? 'emerald' : 'amber';
  if (phase === 'convert') {
    // последната стъпка изпразва стека със знаците в изхода
    const cur = k > 0 && k <= conv.steps.length ? conv.steps[k - 1] : null;
    const output = k > conv.steps.length ? conv.output : (cur?.output ?? []);
    const ops = k > conv.steps.length ? [] : (cur?.ops ?? []);
    body = (
      <>
        <Chips label="вход" tokens={tokens} at={k > conv.steps.length ? tokens.length : k - 1} />
        <StackPile items={ops} label="стек за знаците" />
        <Chips label="изход" tokens={output} at={-1} />
      </>
    );
    note =
      k === 0
        ? 'Числата отиват направо в изхода, а знаците изчакват на стека. Натискай „стъпка“.'
        : k > conv.steps.length
          ? `Входът свърши – останалите знаци излизат от стека. Обратен полски запис: ${conv.output.join(' ')}. Сега избери „пресмятане“.`
          : cur!.note;
  } else {
    const cur = k > 0 ? ev.steps[k - 1] : null;
    body = (
      <>
        <Chips label="запис" tokens={conv.output} at={k - 1} />
        <StackPile items={cur ? cur.stack.map(fmt) : []} label="стек за числата" hot={!!cur?.error} />
      </>
    );
    if (cur?.error) tone = 'rose';
    note = k === 0 ? 'Четем записа отляво надясно. Число – на стека; знак – взима двете горни числа.' : done && ev.ok ? `${cur!.note} На стека остана едно число – стойността на израза е ${fmt(ev.value!)}.` : cur!.note;
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      {input}
      <Buttons>
        <DiagramButton active={phase === 'convert'} onClick={() => go('convert')}>
          1. превръщане
        </DiagramButton>
        <DiagramButton active={phase === 'eval'} onClick={() => go('eval')}>
          2. пресмятане
        </DiagramButton>
      </Buttons>
      {body}
      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(total, k + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setStep(total)}>до края</DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'обратен полски запис', value: conv.output.join(' ') },
            { label: 'най-много числа в стека', value: ev.maxDepth },
          ]}
        />
      </div>
      <Note tone={tone}>{note}</Note>
    </div>
  );
}

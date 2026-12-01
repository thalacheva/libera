import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { addBits, bits, signed } from './binary';

const WIDTH = 8;

const PRESETS: { label: string; a: number; b: number; sign: boolean }[] = [
  { label: '77 + 54', a: 77, b: 54, sign: false },
  { label: '200 + 100', a: 200, b: 100, sign: false },
  { label: '127 + 1', a: 127, b: 1, sign: true },
  { label: '5 + (−3)', a: 5, b: 253, sign: true },
  { label: '(−100) + (−100)', a: 156, b: 156, sign: true },
];

const show = (v: number) => (v < 0 ? `−${-v}` : String(v));

/** Събиране на две 8-битови числа колона по колона, с преносите; едни и същи битове се четат без знак или в допълнителен код. */
export default function AddLab() {
  const [a, setA] = useState(77);
  const [b, setB] = useState(54);
  const [sign, setSign] = useState(false);
  const [step, setStep] = useState(WIDTH);

  const { carry, sum, value, carryOut } = addBits(a, b, WIDTH);
  const read = (v: number) => (sign ? signed(v, WIDTH) : v);
  const exact = read(a) + read(b);
  const done = step === WIDTH;
  const overflow = exact !== read(value);

  const cell = 'h-8 w-7 sm:w-9 flex items-center justify-center font-mono text-base sm:text-lg';
  const label = 'pr-2 text-right text-xs sm:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap';

  const row = (name: string, v: number, onToggle?: (i: number) => void) => (
    <>
      <span className={label}>{name}</span>
      <span className={cell} />
      {bits(v, WIDTH).map((bit, i) =>
        onToggle ? (
          <button
            key={i}
            type="button"
            aria-label={`${name}, бит с тегло ${2 ** (WIDTH - 1 - i)}: ${bit}`}
            onClick={() => onToggle(WIDTH - 1 - i)}
            className={`${cell} rounded border font-bold ${
              bit ? 'border-lime-600 bg-lime-400 text-lime-950' : 'border-gray-300 bg-gray-100 text-gray-400 dark:border-gray-600 dark:bg-gray-900/50 dark:text-gray-500'
            }`}
          >
            {bit}
          </button>
        ) : (
          <span key={i} className={cell}>
            {bit}
          </span>
        )
      )}
    </>
  );

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <div className="flex justify-center">
        <div className="grid items-center gap-y-1 gap-x-0.5 select-none" style={{ gridTemplateColumns: `auto repeat(${WIDTH + 1}, auto)` }}>
          <span className={label}>пренос</span>
          {Array.from({ length: WIDTH + 1 }, (_, k) => {
            // колона k отляво: k = 0 е преносът извън осемте бита, после колоните с тегла 128 … 1
            const i = WIDTH - k;
            const visible = i >= 1 && i <= step && carry[i] === 1;
            return (
              <span key={k} className={`${cell} text-sm text-amber-600 dark:text-amber-400 ${k === 0 ? 'opacity-70' : ''}`}>
                {visible ? 1 : ''}
              </span>
            );
          })}

          {row('A', a, i => setA(a ^ (1 << i)))}
          {row('B', b, i => setB(b ^ (1 << i)))}

          <span className="col-span-full my-0.5 border-t-2 border-gray-400 dark:border-gray-500" />

          <span className={label}>сбор</span>
          <span className={`${cell} ${done && carryOut ? 'text-amber-600 dark:text-amber-400 line-through' : ''}`}>{done && carryOut ? 1 : ''}</span>
          {Array.from({ length: WIDTH }, (_, k) => {
            const i = WIDTH - 1 - k;
            return (
              <span key={k} className={`${cell} font-bold ${i === step - 1 && !done ? 'rounded bg-lime-100 dark:bg-lime-500/20' : ''} text-gray-900 dark:text-gray-100`}>
                {i < step ? sum[i] : ''}
              </span>
            );
          })}
        </div>
      </div>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'A', value: show(read(a)) },
            { label: 'B', value: show(read(b)) },
            { label: 'сбор по битовете', value: done ? show(read(value)) : '…', tone: done && overflow ? 'rose' : 'emerald' },
          ]}
        />
      </div>

      <Buttons>
        <DiagramButton active={!sign} onClick={() => setSign(false)}>
          без знак (0 … 255)
        </DiagramButton>
        <DiagramButton active={sign} onClick={() => setSign(true)}>
          със знак (−128 … 127)
        </DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton onClick={() => setStep(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setStep(Math.min(WIDTH, step + 1))}>следваща колона</DiagramButton>
        <DiagramButton onClick={() => setStep(WIDTH)}>покажи всичко</DiagramButton>
      </Buttons>
      <Buttons>
        {PRESETS.map(p => (
          <DiagramButton
            key={p.label}
            onClick={() => {
              setA(p.a);
              setB(p.b);
              setSign(p.sign);
              setStep(WIDTH);
            }}
          >
            {p.label}
          </DiagramButton>
        ))}
      </Buttons>

      <Note tone={!done ? 'gray' : overflow ? 'rose' : 'emerald'}>
        {!done
          ? step === 0
            ? 'Започваме от най-дясната колона. Натискай „следваща колона“.'
            : `Колона с тегло ${2 ** (step - 1)}: ${(a >> (step - 1)) & 1} + ${(b >> (step - 1)) & 1}${carry[step - 1] ? ' + 1 (пренос)' : ''} = ${((a >> (step - 1)) & 1) + ((b >> (step - 1)) & 1) + carry[step - 1]} → пишем ${sum[step - 1]}${carry[step] ? ', пренасяме 1' : ''}.`
          : overflow
            ? `Препълване: верният сбор ${show(exact)} не се побира в 8 бита ${sign ? 'със знак' : 'без знак'}, а битовете показват ${show(read(value))}.`
            : carryOut
              ? `Сборът ${show(exact)} е верен. Преносът извън осемте бита просто се изхвърля – така работи допълнителният код.`
              : `Сборът ${show(exact)} се побира в 8 бита – няма препълване.`}
      </Note>
    </div>
  );
}

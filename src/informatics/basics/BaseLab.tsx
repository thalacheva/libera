import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note } from '~/geometry/diagram';
import { digitChar, divisionSteps, toBase } from './binary';

const BASES = [2, 3, 5, 8, 16];
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub = (n: number) => String(n).split('').map(c => SUB[Number(c)]).join('');
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => String(n).split('').map(c => SUP[Number(c)]).join('');

/** Превръщане на число в избрана бройна система с последователно деление – стъпка по стъпка, с проверка по степените. */
export default function BaseLab() {
  const [n, setN] = useState(77);
  const [base, setBase] = useState(2);

  const steps = divisionSteps(n, base);
  const text = toBase(n, base);
  const digits = steps.map(s => s.r).reverse();
  const terms = digits.map((d, i) => ({ d, p: digits.length - 1 - i })).filter(t => t.d > 0);

  const th = 'px-2 py-1.5 text-left font-semibold border-b border-gray-200 dark:border-gray-700';
  const td = 'px-2 py-1 border-b border-gray-100 dark:border-gray-800 font-mono';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {BASES.map(b => (
          <DiagramButton key={b} active={b === base} onClick={() => setBase(b)}>
            основа {b}
          </DiagramButton>
        ))}
      </Buttons>
      <Sliders>
        <Slider label="число" value={n} onChange={setN} min={0} max={1000} step={1} tone="emerald" />
      </Sliders>

      <div className="mt-3 flex flex-wrap items-start justify-center gap-x-8 gap-y-3">
        <table className="border-collapse text-sm sm:text-base">
          <thead>
            <tr>
              <th className={th}>деление</th>
              <th className={th}>частно</th>
              <th className={th}>остатък</th>
              {base > 10 && <th className={th}>цифра</th>}
            </tr>
          </thead>
          <tbody>
            {steps.map((s, i) => (
              <tr key={i}>
                <td className={td}>
                  {s.n} : {base}
                </td>
                <td className={td}>{s.q}</td>
                <td className={`${td} font-bold text-lime-700 dark:text-lime-300`}>{s.r}</td>
                {base > 10 && <td className={`${td} font-bold text-lime-700 dark:text-lime-300`}>{digitChar(s.r)}</td>}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="max-w-xs text-center">
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">остатъците, прочетени отдолу нагоре</p>
          <p className="my-1 break-all font-mono text-2xl font-bold text-lime-700 dark:text-lime-300">
            {text}
            <span className="text-base">{sub(base)}</span>
          </p>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">проверка по степените на {base}</p>
          <p className="mt-1 font-mono text-sm text-gray-800 dark:text-gray-100">
            {terms.length ? terms.map(t => `${t.d}·${base}${sup(t.p)}`).join(' + ') : '0'} = {n}
          </p>
        </div>
      </div>

      <Note tone="emerald">
        {n === 0
          ? 'Нулата се записва с цифрата 0 във всяка бройна система.'
          : `${n} има ${text.length} ${text.length === 1 ? 'цифра' : 'цифри'} при основа ${base}. Колкото по-малка е основата, толкова по-дълъг е записът.`}
      </Note>
    </div>
  );
}

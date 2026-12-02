import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { HALT_PROGRAMS, type HaltResult } from './tmMachine';

const BUDGETS = [1000, 100000, 1000000];
const fmt = (v: number) => v.toLocaleString('bg-BG').replace(/\s/g, ' ');
const VERDICT = { yes: 'спира', no: 'не спира', open: 'никой не знае' };

/** „Спира ли?“ – шест кратки програми: ученикът залага, пуска ги с ограничен брой стъпки и вижда защо пускането не е доказателство. */
export default function TmHaltLab() {
  const [id, setId] = useState('halve');
  const p = HALT_PROGRAMS.find(x => x.id === id)!;
  const [n, setN] = useState(p.param?.start ?? 0);
  const [bet, setBet] = useState<'yes' | 'no' | null>(null);
  const [result, setResult] = useState<(HaltResult & { budget: number }) | null>(null);
  const [shown, setShown] = useState(false);

  const fresh = () => {
    setBet(null);
    setResult(null);
    setShown(false);
  };
  const choose = (next: string) => {
    const q = HALT_PROGRAMS.find(x => x.id === next)!;
    setId(next);
    setN(q.param?.start ?? 0);
    fresh();
  };
  const run = (budget: number) => setResult({ ...p.run(n, budget), budget });

  const truth = p.truth(n);
  const right = bet !== null && truth === bet;

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {HALT_PROGRAMS.map(x => (
          <DiagramButton key={x.id} active={x.id === id} onClick={() => choose(x.id)}>
            {x.name}
          </DiagramButton>
        ))}
      </Buttons>

      <pre className="mx-auto mt-3 max-w-md overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100 sm:text-sm">{p.code.replace('{n}', String(n))}</pre>

      {p.param && (
        <Sliders>
          <Slider
            label="n"
            value={n}
            min={p.param.min}
            max={p.param.max}
            step={1}
            tone="emerald"
            onChange={v => {
              setN(v);
              fresh();
            }}
          />
        </Sliders>
      )}

      <p className="mt-3 text-center text-sm font-medium text-gray-800 dark:text-gray-100">1. Заложи: ще спре ли някога тази програма?</p>
      <Buttons>
        <DiagramButton active={bet === 'yes'} onClick={() => setBet('yes')}>
          спира
        </DiagramButton>
        <DiagramButton active={bet === 'no'} onClick={() => setBet('no')}>
          не спира
        </DiagramButton>
      </Buttons>

      <p className="mt-3 text-center text-sm font-medium text-gray-800 dark:text-gray-100">2. Пусни я и чакай най-много…</p>
      <Buttons>
        {BUDGETS.map(b => (
          <DiagramButton key={b} active={result?.budget === b} onClick={() => run(b)}>
            {fmt(b)} стъпки
          </DiagramButton>
        ))}
      </Buttons>

      {result && (
        <>
          <div className="mt-3">
            <Readout
              items={[
                { label: 'изпълнени стъпки', value: fmt(result.steps) },
                { label: 'резултат', value: result.halted ? 'спря' : 'още работи' },
              ]}
            />
          </div>
          <p className="mt-2 break-words text-center font-mono text-xs text-gray-600 dark:text-gray-400">n: {result.trail}</p>
          <Note tone={result.halted ? 'emerald' : 'amber'}>
            {result.halted
              ? `Спря след ${fmt(result.steps)} ${result.steps === 1 ? 'стъпка' : 'стъпки'}. „Спира“ винаги може да се потвърди с пускане – стига да дочакаме.`
              : `След ${fmt(result.steps)} стъпки още работи. Това не казва нищо: може да спре на следващата стъпка, може и никога.`}
          </Note>
        </>
      )}

      <Buttons>
        <DiagramButton onClick={() => setShown(true)}>3. покажи истината</DiagramButton>
      </Buttons>
      {shown && (
        <Note tone={truth === 'open' ? 'violet' : bet === null ? 'blue' : right ? 'emerald' : 'rose'}>
          {bet === null ? '' : truth === 'open' ? 'Залогът ти не може да се провери. ' : right ? 'Позна. ' : 'Не позна. '}
          Отговор: {VERDICT[truth]}. {p.why(n)}
        </Note>
      )}
    </div>
  );
}

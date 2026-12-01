import { useState } from 'react';
import { Slider, Sliders } from '~/functions/plot';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { bestKnapsack, greedyKnapsack, type Item } from './greedyMath';

const ITEMS: Item[] = [
  { name: 'кафе', weight: 10, value: 60 },
  { name: 'какао', weight: 20, value: 100 },
  { name: 'чай', weight: 30, value: 120 },
  { name: 'захар', weight: 15, value: 45 },
];

const dec = (v: number) => v.toLocaleString('bg-BG', { maximumFractionDigits: 1 });

/** Раница с товароносимост по избор: алчно по стойност на килограм при делими стоки (на килограм) и при неделими (цели чували). */
export default function GreedyKnapsackLab() {
  const [capacity, setCapacity] = useState(50);
  const [divisible, setDivisible] = useState(true);

  const g = greedyKnapsack(ITEMS, capacity, divisible);
  const best = divisible ? { value: g.value, names: [] as string[] } : bestKnapsack(ITEMS, capacity);
  const worse = g.value < best.value - 1e-9;

  const th = 'px-2 py-1.5 text-left font-semibold border-b border-gray-200 dark:border-gray-700';
  const td = 'px-2 py-1.5 border-b border-gray-100 dark:border-gray-800';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        <DiagramButton active={divisible} onClick={() => setDivisible(true)}>
          насипно (делими)
        </DiagramButton>
        <DiagramButton active={!divisible} onClick={() => setDivisible(false)}>
          цели чували (неделими)
        </DiagramButton>
      </Buttons>
      <Sliders>
        <Slider label="кг общо" value={capacity} onChange={setCapacity} min={10} max={75} step={5} tone="emerald" />
      </Sliders>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className={th}>стока</th>
              <th className={th}>kg</th>
              <th className={th}>€</th>
              <th className={th}>€/kg</th>
              <th className={`${th} w-2/5`}>алчният взима</th>
            </tr>
          </thead>
          <tbody>
            {g.order.map(it => {
              const part = g.taken.get(it.name) ?? 0;
              return (
                <tr key={it.name}>
                  <td className={`${td} font-medium`}>{it.name}</td>
                  <td className={`${td} font-mono`}>{it.weight}</td>
                  <td className={`${td} font-mono`}>{it.value}</td>
                  <td className={`${td} font-mono font-bold text-lime-700 dark:text-lime-300`}>{dec(it.value / it.weight)}</td>
                  <td className={td}>
                    <div className="flex items-center gap-2">
                      <div className="h-3 flex-1 overflow-hidden rounded bg-gray-200 dark:bg-gray-700">
                        <div className="h-full bg-lime-500" style={{ width: `${part * 100}%` }} />
                      </div>
                      <span className="w-12 text-right font-mono text-xs text-gray-800 dark:text-gray-100">{dec(part * it.weight)} kg</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'алчно', value: `${dec(g.value)} €`, tone: worse ? 'rose' : 'emerald' },
            { label: 'най-добро', value: `${dec(best.value)} €`, tone: 'emerald' },
            { label: 'празно място', value: `${dec(g.left)} kg` },
          ]}
        />
      </div>
      <Note tone={worse ? 'rose' : 'emerald'}>
        {divisible
          ? 'При делими стоки алчното правило винаги е най-доброто: раницата е пълна догоре и всеки килограм в нея е от най-скъпото, което е останало.'
          : worse
            ? `Алчният събира ${dec(g.value)} €, а най-доброто е ${dec(best.value)} € – с ${best.names.join(' и ')}. Чувалът с най-добра цена на килограм е оставил място, което няма с какво да се запълни.`
            : 'Тук алчният избор съвпада с най-доброто – но това е късмет, не правило. Мести плъзгача към 45 и 50 kg.'}
      </Note>
    </div>
  );
}

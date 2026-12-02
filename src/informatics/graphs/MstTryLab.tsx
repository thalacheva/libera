import { useMemo, useState } from 'react';
import type { CellMark } from '~/informatics/ArrayView';
import GraphView from '~/informatics/GraphView';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { makeSets, mst, VILLAGE_EDGES, VILLAGE_NODES } from './mstSteps';

const IDS = VILLAGE_NODES.map(n => n.id);

/** „Опитай сам“: ученикът избира пътища между седем села; лабораторията следи цена, цикли и свързаност. */
export default function MstTryLab() {
  const best = useMemo(() => mst(IDS, VILLAGE_EDGES), []);
  const [chosen, setChosen] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [shown, setShown] = useState(false);

  const sets = makeSets(IDS);
  let cycle = false;
  for (const i of chosen) if (!sets.union(VILLAGE_EDGES[i].a, VILLAGE_EDGES[i].b)) cycle = true;
  const parts = new Set(IDS.map(id => sets.find(id))).size;
  const cost = chosen.reduce((s, i) => s + VILLAGE_EDGES[i].w, 0);
  const connected = parts === 1;
  const tree = connected && !cycle;
  const optimal = tree && cost === best.total;

  const toggle = (i: number) => {
    const next = chosen.includes(i) ? chosen.filter(x => x !== i) : [...chosen, i];
    setChosen(next);
    setShown(false);
    // щом веднъж е построено дърво, най-добрият резултат вече се показва
    const s = makeSets(IDS);
    const noCycle = next.every(j => s.union(VILLAGE_EDGES[j].a, VILLAGE_EDGES[j].b));
    if (noCycle && next.length === IDS.length - 1) setSolved(true);
  };

  const edgeMarks: Record<number, CellMark | undefined> = {};
  for (const i of chosen) edgeMarks[i] = optimal || shown ? 'done' : cycle ? 'swap' : 'active';
  const nodeMarks: Record<string, CellMark | undefined> = {};
  if (connected) for (const id of IDS) nodeMarks[id] = optimal || shown ? 'done' : 'found';

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <GraphView nodes={VILLAGE_NODES} edges={VILLAGE_EDGES} nodeMarks={nodeMarks} edgeMarks={edgeMarks} onPickEdge={toggle} label="Седем села и възможните пътища между тях с цените им" />
      <Buttons>
        <DiagramButton
          onClick={() => {
            setChosen([]);
            setShown(false);
          }}
        >
          изчисти
        </DiagramButton>
        <DiagramButton
          onClick={() => {
            setChosen(best.picked);
            setShown(true);
            setSolved(true);
          }}
        >
          покажи най-евтината мрежа
        </DiagramButton>
      </Buttons>
      <div className="mt-3">
        <Readout
          items={[
            { label: 'избрани пътища', value: `${chosen.length} (трябват ${IDS.length - 1})` },
            { label: 'твоята цена', value: cost },
            { label: 'най-евтино възможно', value: solved ? best.total : '?' },
            { label: 'отделни части', value: parts },
          ]}
        />
      </div>
      <Note tone={optimal ? 'emerald' : 'amber'}>
        {shown
          ? `Това е минималното покриващо дърво – цена ${best.total}. Забележи, че това не са просто шестте най-евтини пътя: D–E (7) и A–B (9) биха затворили цикъл.`
          : chosen.length === 0
            ? 'Числата са цените на пътищата в милиони. Докосвай пътища, за да ги построиш (второ докосване го маха). Целта: от всяко село да се стига до всяко друго възможно най-евтино.'
            : cycle
              ? 'Има цикъл – между някои две села вече има два различни пътя. Един от пътищата в цикъла е излишен: махни най-скъпия и селата остават свързани.'
              : !connected
                ? `Още няма връзка между всички села – мрежата е на ${parts} отделни части.`
                : optimal
                  ? `Точно така – ${best.total} е най-малката възможна цена. По-евтина свързана мрежа няма.`
                  : `Всички села са свързани с ${chosen.length} пътя и без цикли – това е покриващо дърво с цена ${cost}. Може и по-евтино: най-добрият резултат е ${best.total}. Размени някой скъп път с по-евтин.`}
      </Note>
    </div>
  );
}

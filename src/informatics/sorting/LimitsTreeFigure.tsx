type Node = { x: number; y: number; q?: string; leaf?: string; yes?: Node; no?: Node };

const leaf = (x: number, y: number, text: string): Node => ({ x, y, leaf: text });

const TREE: Node = {
  x: 170,
  y: 20,
  q: 'a < b?',
  yes: {
    x: 88,
    y: 66,
    q: 'b < c?',
    yes: leaf(36, 112, 'a b c'),
    no: { x: 132, y: 112, q: 'a < c?', yes: leaf(100, 158, 'a c b'), no: leaf(164, 158, 'c a b') },
  },
  no: {
    x: 252,
    y: 66,
    q: 'a < c?',
    yes: leaf(206, 112, 'b a c'),
    no: { x: 288, y: 112, q: 'b < c?', yes: leaf(256, 158, 'b c a'), no: leaf(318, 158, 'c b a') },
  },
};

function Branch({ node }: { node: Node }) {
  const kids: [Node | undefined, string][] = [
    [node.yes, 'да'],
    [node.no, 'не'],
  ];
  return (
    <>
      {kids.map(([k, label], side) =>
        k ? (
          <g key={label}>
            <line x1={node.x} y1={node.y + 10} x2={k.x} y2={k.y - 11} className="stroke-gray-400 dark:stroke-gray-500" strokeWidth="1.3" />
            <text x={(node.x + k.x) / 2 + (side ? 9 : -9)} y={(node.y + k.y) / 2 + 2} fontSize="9" textAnchor="middle" className={side ? 'fill-rose-600 dark:fill-rose-400' : 'fill-emerald-700 dark:fill-emerald-400'}>
              {label}
            </text>
            <Branch node={k} />
          </g>
        ) : null
      )}
      {node.q ? (
        <>
          <rect x={node.x - 25} y={node.y - 11} width={50} height={22} rx={11} className="fill-white stroke-gray-400 dark:fill-gray-800 dark:stroke-gray-500" strokeWidth="1.3" />
          <text x={node.x} y={node.y + 4} fontSize="11" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono">
            {node.q}
          </text>
        </>
      ) : (
        <>
          <rect x={node.x - 19} y={node.y - 11} width={38} height={22} rx={5} className="fill-lime-100 stroke-lime-600 dark:fill-lime-500/20 dark:stroke-lime-400" strokeWidth="1.3" />
          <text x={node.x} y={node.y + 4} fontSize="11" textAnchor="middle" className="fill-gray-900 dark:fill-gray-100 font-mono font-bold">
            {node.leaf}
          </text>
        </>
      )}
    </>
  );
}

/** Дървото на сравненията за три елемента: 6 листа – по едно за всяка наредба (от най-малкия към най-големия). */
export default function LimitsTreeFigure() {
  return (
    <figure className="mb-6 rounded-lg bg-white p-3 sm:p-4 dark:bg-gray-800">
      <svg viewBox="0 0 340 176" className="mx-auto block w-full max-w-xl" role="img" aria-label="Дърво на сравненията за три елемента с шест листа">
        <Branch node={TREE} />
      </svg>
      <figcaption className="mt-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
        Във всяко листо е записана наредбата от най-малкия към най-големия. Най-дългият път от корена до листо е 3 въпроса.
      </figcaption>
    </figure>
  );
}

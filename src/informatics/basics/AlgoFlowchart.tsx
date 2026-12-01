/** Блок-схема на алгоритъма „сбор на числата от 1 до n“ – статична рисунка. */
export default function AlgoFlowchart() {
  const box = 'fill-white stroke-gray-500 dark:fill-gray-900 dark:stroke-gray-400';
  const txt = 'fill-gray-900 dark:fill-gray-100';
  const line = 'stroke-gray-500 dark:stroke-gray-400';
  return (
    <svg viewBox="0 0 340 330" className="mx-auto mb-4 block w-full max-w-sm" role="img" aria-label="Блок-схема: начало; s = 0, i = 1; докато i е най-много n: s = s + i, i = i + 1; изведи s; край">
      <defs>
        <marker id="algo-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="fill-gray-500 dark:fill-gray-400" />
        </marker>
      </defs>
      <g fontSize="12" textAnchor="middle" fontFamily="ui-monospace, monospace">
        <rect x="110" y="6" width="100" height="26" rx="13" className="fill-lime-100 stroke-lime-600 dark:fill-lime-500/20 dark:stroke-lime-400" strokeWidth="1.5" />
        <text x="160" y="24" className={txt} fontFamily="inherit">начало</text>
        <line x1="160" y1="32" x2="160" y2="52" className={line} strokeWidth="1.5" markerEnd="url(#algo-arrow)" />

        <rect x="100" y="54" width="120" height="30" className={box} strokeWidth="1.5" />
        <text x="160" y="74" className={txt}>s = 0, i = 1</text>
        <line x1="160" y1="84" x2="160" y2="106" className={line} strokeWidth="1.5" markerEnd="url(#algo-arrow)" />

        <path d="M160 108 L225 138 L160 168 L95 138 Z" className="fill-amber-50 stroke-amber-500 dark:fill-amber-500/15" strokeWidth="1.5" />
        <text x="160" y="142" className={txt}>{'i <= n ?'}</text>

        <line x1="160" y1="168" x2="160" y2="196" className={line} strokeWidth="1.5" markerEnd="url(#algo-arrow)" />
        <text x="174" y="186" fontSize="11" className="fill-emerald-700 dark:fill-emerald-400">да</text>
        <rect x="100" y="198" width="120" height="44" className={box} strokeWidth="1.5" />
        <text x="160" y="216" className={txt}>s = s + i</text>
        <text x="160" y="233" className={txt}>i = i + 1</text>
        <path d="M100 220 L50 220 L50 96 L158 96" fill="none" className={line} strokeWidth="1.5" markerEnd="url(#algo-arrow)" />

        <path d="M225 138 L285 138 L285 262" fill="none" className={line} strokeWidth="1.5" markerEnd="url(#algo-arrow)" />
        <text x="256" y="132" fontSize="11" className="fill-rose-700 dark:fill-rose-400">не</text>
        <path d="M240 264 L330 264 L320 292 L230 292 Z" className={box} strokeWidth="1.5" />
        <text x="280" y="283" className={txt}>изведи s</text>
        <line x1="280" y1="292" x2="280" y2="300" className={line} strokeWidth="1.5" />
        <rect x="235" y="300" width="90" height="26" rx="13" className="fill-lime-100 stroke-lime-600 dark:fill-lime-500/20 dark:stroke-lime-400" strokeWidth="1.5" />
        <text x="280" y="318" className={txt}>край</text>
      </g>
    </svg>
  );
}

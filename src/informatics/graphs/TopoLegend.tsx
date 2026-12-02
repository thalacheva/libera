/** Легенда под чертежа: коя буква какво означава. */
export default function TopoLegend({ names }: { names: Record<string, string> }) {
  return (
    <div className="mx-auto mt-2 flex max-w-md flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-gray-600 sm:text-sm dark:text-gray-300">
      {Object.entries(names).map(([id, name]) => (
        <span key={id} className="whitespace-nowrap">
          <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{id}</span> – {name}
        </span>
      ))}
    </div>
  );
}

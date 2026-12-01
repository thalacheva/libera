import { Fragment } from 'react';

const KEYWORDS = new Set([
  'and', 'as', 'assert', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'False', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'None', 'nonlocal',
  'not', 'or', 'pass', 'raise', 'return', 'True', 'try', 'while', 'with', 'yield',
]);

// коментар | низ | число | дума
const TOKEN = /(#.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\b(?:0[bB][01_]+|0[xX][0-9a-fA-F_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d+)?)\b)|([A-Za-z_]\w*)/gm;

/** Оцветява ред от Python: коментари, низове, числа и ключови думи. */
function highlight(line: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(line.slice(last, at));
    const cls = m[1] ? 'text-slate-400 italic' : m[2] ? 'text-amber-300' : m[3] ? 'text-sky-300' : KEYWORDS.has(m[0]) ? 'text-lime-300 font-semibold' : '';
    out.push(cls ? <span className={cls}>{m[0]}</span> : m[0]);
    last = at + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}

/**
 * Кратък пример на Python. `output` е това, което програмата отпечатва – показва се под кода.
 * Дългите редове се плъзгат настрани, вместо да разтягат страницата.
 */
export default function Code({ code, output, title = 'Python' }: { code: string; output?: string; title?: string }) {
  const lines = code.replace(/^\n+|\s+$/g, '').split('\n');
  return (
    <figure className="mb-6 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 text-slate-100 shadow-sm">
      <figcaption className="border-b border-slate-700 bg-slate-800 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-lime-300">{title}</figcaption>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-6 sm:text-sm">
        {/* без <code>: общият стил за code в текста би сложил светъл фон на всеки ред */}
        {lines.map((line, i) => (
          <Fragment key={i}>
            {highlight(line)}
            {'\n'}
          </Fragment>
        ))}
      </pre>
      {output !== undefined && (
        <div className="border-t border-slate-700 bg-slate-950/60 px-4 py-2">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">отпечатва</p>
          <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-slate-200 sm:text-sm">{output.replace(/^\n+|\s+$/g, '')}</pre>
        </div>
      )}
    </figure>
  );
}

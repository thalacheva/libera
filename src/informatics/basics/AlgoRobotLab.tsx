import { useState } from 'react';
import { Buttons, DiagramButton, Note, Readout } from '~/geometry/diagram';
import { flatten, ROBOT_LEVELS, runRobot, written, type RobotCmd, type RobotItem } from './algoRun';

const NAME: Record<RobotCmd, string> = { F: 'напред', L: 'наляво', R: 'надясно' };
const ICON: Record<RobotCmd, string> = { F: '↑', L: '↶', R: '↷' };
const MAX_ITEMS = 10;
const MAX_BODY = 6;
/** Завъртане на стрелката: 0 – изток, 1 – север, 2 – запад, 3 – юг. */
const ROT = [90, 0, 270, 180];

/** Робот върху решетка: ученикът сглобява програма от три команди и повторение и я изпълнява стъпка по стъпка. */
export default function AlgoRobotLab() {
  const [lv, setLv] = useState(0);
  const [items, setItems] = useState<RobotItem[]>([]);
  /** Отворено повторение – новите команди влизат в него. */
  const [open, setOpen] = useState(false);
  const [pc, setPc] = useState(0);

  const level = ROBOT_LEVELS[lv];
  const cmds = flatten(items);
  const state = runRobot(level, cmds, pc);
  const finished = state.done === cmds.length && cmds.length > 0 && !state.crashed;
  const running = cmds[state.done]?.item;

  const edit = (next: RobotItem[], stillOpen = open) => {
    setItems(next);
    setOpen(stillOpen);
    setPc(0);
  };
  const last = items[items.length - 1];
  const add = (c: RobotCmd) => {
    if (open && last?.type === 'rep') {
      if (last.body.length < MAX_BODY) edit([...items.slice(0, -1), { ...last, body: [...last.body, c] }]);
    } else if (items.length < MAX_ITEMS) edit([...items, { type: 'cmd', c }]);
  };
  const startRep = (k: number) => {
    if (!open && items.length < MAX_ITEMS) edit([...items, { type: 'rep', k, body: [] }], true);
  };
  const undo = () => {
    if (!last) return;
    if (open && last.type === 'rep' && last.body.length > 0) edit([...items.slice(0, -1), { ...last, body: last.body.slice(0, -1) }]);
    else edit(items.slice(0, -1), false);
  };
  const pick = (i: number) => {
    setLv(i);
    setItems([]);
    setOpen(false);
    setPc(0);
  };

  const onTrail = (x: number, y: number) => state.trail.some(t => t[0] === x && t[1] === y);
  const isWall = (x: number, y: number) => level.walls.some(w => w[0] === x && w[1] === y);

  return (
    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-lg mb-6">
      <Buttons>
        {ROBOT_LEVELS.map((l, i) => (
          <DiagramButton key={l.label} active={i === lv} onClick={() => pick(i)}>
            {i + 1}. {l.label}
          </DiagramButton>
        ))}
      </Buttons>

      <div className="mt-3 flex flex-wrap items-start justify-center gap-x-6 gap-y-3">
        <div className="grid gap-0.5 select-none" style={{ gridTemplateColumns: `repeat(${level.cols}, 2.4rem)` }} role="img" aria-label="Поле с робот, стени и звезда">
          {Array.from({ length: level.cols * level.rows }, (_, k) => {
            const x = k % level.cols;
            const y = Math.floor(k / level.cols);
            const robot = state.x === x && state.y === y;
            const star = level.star.x === x && level.star.y === y;
            return (
              <div
                key={k}
                className={`flex h-[2.4rem] w-[2.4rem] items-center justify-center rounded text-xl ${
                  isWall(x, y) ? 'bg-slate-700 dark:bg-slate-950' : onTrail(x, y) ? 'bg-lime-200 dark:bg-lime-500/30' : 'bg-gray-100 dark:bg-gray-900/60'
                }`}
              >
                {robot ? (
                  <span className={`inline-block font-bold ${state.crashed ? 'text-rose-600' : 'text-lime-800 dark:text-lime-200'}`} style={{ transform: `rotate(${ROT[state.dir]}deg)` }}>
                    ▲
                  </span>
                ) : star ? (
                  '⭐'
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="w-full max-w-[17rem]">
          <p className="mb-1 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">програмата</p>
          <ol className="min-h-24 space-y-1 rounded-lg border border-gray-200 p-2 text-sm dark:border-gray-700">
            {items.length === 0 && <li className="text-center text-gray-400">празна – добави команди отдолу</li>}
            {items.map((it, i) => (
              <li key={i} className={`rounded px-2 py-0.5 font-mono ${running === i && pc > 0 && !finished ? 'bg-amber-100 dark:bg-amber-500/25' : ''} text-gray-900 dark:text-gray-100`}>
                {i + 1}.{' '}
                {it.type === 'cmd' ? (
                  NAME[it.c]
                ) : (
                  <>
                    повтори {it.k} пъти [ {it.body.map(c => ICON[c]).join(' ')}
                    {open && i === items.length - 1 ? ' …' : ' ]'}
                  </>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <Buttons>
        {(['F', 'L', 'R'] as RobotCmd[]).map(c => (
          <DiagramButton key={c} onClick={() => add(c)}>
            {ICON[c]} {NAME[c]}
          </DiagramButton>
        ))}
      </Buttons>
      <Buttons>
        {open ? (
          <DiagramButton onClick={() => setOpen(false)}>] край на повторението</DiagramButton>
        ) : (
          [2, 3, 4].map(k => (
            <DiagramButton key={k} onClick={() => startRep(k)}>
              повтори {k} пъти [
            </DiagramButton>
          ))
        )}
        <DiagramButton onClick={undo}>изтрий последното</DiagramButton>
      </Buttons>
      <Buttons>
        <DiagramButton onClick={() => setPc(0)}>отначало</DiagramButton>
        <DiagramButton onClick={() => setPc(Math.min(cmds.length, state.done + 1))}>стъпка</DiagramButton>
        <DiagramButton onClick={() => setPc(cmds.length)}>изпълни</DiagramButton>
      </Buttons>

      <div className="mt-3">
        <Readout
          items={[
            { label: 'написани команди', value: written(items) },
            { label: 'изпълнени стъпки', value: `${state.done} от ${cmds.length}` },
          ]}
        />
      </div>
      <Note tone={state.crashed ? 'rose' : finished && state.atStar ? 'emerald' : 'amber'}>
        {state.crashed
          ? `Стъпка ${state.done + 1}: роботът се блъска в стена. Той не може да „се сети“ какво си имал предвид – изпълнява точно написаното.`
          : finished && state.atStar
            ? `Роботът стигна до звездата с ${written(items)} написани команди и ${cmds.length} изпълнени стъпки.${written(items) < cmds.length ? ' Повторението прави програмата по-къса от пътя.' : ' Опитай същото с повторение – програмата ще стане по-къса.'}`
            : finished
              ? 'Програмата свърши, но роботът не е на звездата. Поправи я и опитай пак.'
              : open
                ? 'Командите сега влизат в повторението. Затвори го с „] край на повторението“.'
                : level.hint}
      </Note>
    </div>
  );
}

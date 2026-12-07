import {Atom, Binary, BookA, BookMarked, Brain, ChevronDown, ChevronRight, ExternalLink, FlaskConical, Globe, Leaf, PencilLine, Sigma, Target, Telescope, TrendingUp, Trophy} from 'lucide-react';
import {useState, type ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {FRIENDS} from '~/friends';
import LessonSearch from '~/LessonSearch';
import {astronomyTopics, biologyTopics, chemistryTopics, aiTopics, geographyTopics, informaticsTopics, isWip, lessonCount, mathTopics, physicsTopics} from '~/topics';

const FEATURES = [
  {
    icon: FlaskConical,
    title: 'Лаборатории',
    text: 'Интерактивни симулации и чертежи – променяш параметрите и веднага виждаш резултата.',
  },
  {
    icon: PencilLine,
    title: 'Решени примери',
    text: 'Теореми и определения с кратко обяснение и примери, решени стъпка по стъпка.',
  },
  {
    icon: Target,
    title: 'Бърз тест',
    text: 'Въпроси един по един, резултат накрая и преглед на грешките.',
  },
  {
    icon: Trophy,
    title: 'Задачи на три нива',
    text: 'А – областен кръг, В – национален кръг, С – международна олимпиада, с подробно решение.',
  },
];

// Пълни имена на класовете, за да ги намери Tailwind.
const ACCENTS = {
  blue: {
    icon: 'text-blue-600 dark:text-blue-400',
    title: 'text-blue-700 dark:text-blue-300',
    hover: 'hover:text-blue-700 dark:hover:text-blue-300',
  },
  emerald: {
    icon: 'text-emerald-600 dark:text-emerald-400',
    title: 'text-emerald-700 dark:text-emerald-300',
    hover: 'hover:text-emerald-700 dark:hover:text-emerald-300',
  },
  purple: {
    icon: 'text-purple-600 dark:text-purple-400',
    title: 'text-purple-700 dark:text-purple-300',
    hover: 'hover:text-purple-700 dark:hover:text-purple-300',
  },
  amber: {
    icon: 'text-amber-600 dark:text-amber-400',
    title: 'text-amber-700 dark:text-amber-300',
    hover: 'hover:text-amber-700 dark:hover:text-amber-300',
  },
  rose: {
    icon: 'text-rose-600 dark:text-rose-400',
    title: 'text-rose-700 dark:text-rose-300',
    hover: 'hover:text-rose-700 dark:hover:text-rose-300',
  },
  sky: {
    icon: 'text-sky-600 dark:text-sky-400',
    title: 'text-sky-700 dark:text-sky-300',
    hover: 'hover:text-sky-700 dark:hover:text-sky-300',
  },
  lime: {
    icon: 'text-lime-600 dark:text-lime-400',
    title: 'text-lime-700 dark:text-lime-300',
    hover: 'hover:text-lime-700 dark:hover:text-lime-300',
  },
  fuchsia: {
    icon: 'text-fuchsia-600 dark:text-fuchsia-400',
    title: 'text-fuchsia-700 dark:text-fuchsia-300',
    hover: 'hover:text-fuchsia-700 dark:hover:text-fuchsia-300',
  },
};
type Accent = (typeof ACCENTS)[keyof typeof ACCENTS];

type TopicGroup = {name: string; path: string; subtopics: {name: string; path: string}[]};

const SUBJECTS = [
  {to: '/math', label: 'Математика', icon: Sigma, accent: ACCENTS.blue, topics: mathTopics},
  {to: '/physics', label: 'Физика', icon: Atom, accent: ACCENTS.emerald, topics: physicsTopics},
  {to: '/astronomy', label: 'Астрономия', icon: Telescope, accent: ACCENTS.purple, topics: astronomyTopics},
  {to: '/chemistry', label: 'Химия', icon: FlaskConical, accent: ACCENTS.amber, topics: chemistryTopics},
  {to: '/biology', label: 'Биология', icon: Leaf, accent: ACCENTS.rose, topics: biologyTopics},
  {to: '/geography', label: 'География', icon: Globe, accent: ACCENTS.sky, topics: geographyTopics},
  {to: '/informatics', label: 'Информатика', icon: Binary, accent: ACCENTS.lime, topics: informaticsTopics},
  {to: '/ai', label: 'Изкуствен интелект', icon: Brain, accent: ACCENTS.fuchsia, topics: aiTopics},
];

export function Home() {
  return (
    <main className="flex-1 overflow-y-auto px-4 pt-5 pb-12 sm:px-6 sm:pt-10 lg:px-10">
      <div className="max-w-5xl mx-auto">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-800 text-white p-5 sm:p-10 rounded-2xl mb-8 shadow-lg">
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mb-3 sm:mb-4 text-balance">
            Интерактивни уроци по математика, физика, астрономия, химия, биология, география, информатика и изкуствен интелект
          </h1>
          <p className="text-base sm:text-xl leading-relaxed text-blue-50 max-w-3xl mb-5 sm:mb-6">
            Libera е безплатен сайт на български за ученици, които искат да разберат материала, а не само да го
            запомнят – и за всички, които се готвят за олимпиада. Без регистрация: отваряш урок и започваш.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
            {SUBJECTS.map(({to, label, icon: Icon}, i) => (
              <Link
                key={to}
                to={to}
                className={
                  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-semibold transition-colors sm:justify-start ' +
                  (i === 0
                    ? `${SUBJECTS.length % 2 ? 'col-span-2 ' : ''}bg-white text-indigo-700 shadow-sm hover:bg-blue-50`
                    : 'bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25')
                }
              >
                <Icon size={18} className="flex-shrink-0" /> {label}
              </Link>
            ))}
          </div>
        </div>

        <section className="mb-8 sm:mb-10">
          <h2 className="text-xl sm:text-2xl font-semibold mb-1">Приятели на Libera</h2>
          <p className="mb-3 sm:mb-4 text-sm text-gray-600 dark:text-gray-400">Други безплатни сайтове за учене, които препоръчваме.</p>
          <div className={`grid gap-3 ${FRIENDS.length > 1 ? 'sm:grid-cols-2' : ''}`}>
            {FRIENDS.map(f => {
              const subject = SUBJECTS.find(s => s.to === `/${f.area}`);
              const Icon = subject?.icon ?? ExternalLink;
              return (
                <a
                  key={f.url}
                  href={f.url}
                  target="_blank"
                  rel="noopener"
                  className="group flex items-center gap-3 sm:gap-4 rounded-xl border border-gray-200 bg-white p-3 sm:p-4 hover:border-indigo-300 hover:shadow-sm transition dark:border-gray-800 dark:bg-gray-900 dark:hover:border-indigo-500/50"
                >
                  <div className="flex h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-800">
                    <Icon size={24} className={subject?.accent.icon} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {f.name}
                      {subject && <span className={`ml-2 text-xs font-medium ${subject.accent.title}`}>{subject.label}</span>}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{f.about}</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{new URL(f.url).hostname}</p>
                  </div>
                  <ExternalLink size={18} className="flex-shrink-0 text-gray-400 group-hover:text-indigo-500" aria-label="отваря се в нов раздел" />
                </a>
              );
            })}
          </div>
        </section>

        <section className="mb-8 sm:mb-10">
          <LessonSearch />
        </section>

        <section className="mb-8 sm:mb-10">
          <h2 className="text-xl sm:text-2xl font-semibold mb-3 sm:mb-4">Какво има във всеки урок</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {FEATURES.map(({icon: Icon, title, text}) => (
              <div
                key={title}
                className="flex gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:block dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 sm:mb-2 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <Icon size={18} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-8 sm:mb-10 grid sm:grid-cols-2 gap-3">
          <ShortcutCard
            to="/astronomy/tonight"
            icon={<span className="text-2xl">🔭</span>}
            title="Какво да наблюдавам тази вечер"
            text="Видими планети, фаза на Луната, метеорни потоци и карта на небето за твоя град."
          />
          <ShortcutCard
            to="/reference/formulas"
            icon={<BookMarked size={24} className="text-blue-600 dark:text-blue-300" />}
            title="Справочник с формули"
            text="Основните формули от всички уроци и физичните константи на едно място, с търсене."
          />
          <ShortcutCard
            to="/reference/glossary"
            icon={<BookA size={24} className="text-indigo-600 dark:text-indigo-300" />}
            title="Речник на термините"
            text="Кратко обяснение на всяко понятие от уроците, с връзка към урока."
          />
          <ShortcutCard
            to="/progress"
            icon={<TrendingUp size={24} className="text-emerald-600 dark:text-emerald-300" />}
            title="Моят напредък"
            text="Решените задачи и тестовете по всички уроци и сгрешените въпроси за преговор."
          />
        </section>

        {SUBJECTS.map(({to, label, icon, accent, topics}) => (
          <section key={to} className="mb-8 sm:mb-10">
            <SubjectHeading
              to={to}
              icon={icon}
              accent={accent}
              title={`${label} – ${lessonCount(topics.reduce((n, t) => n + t.subtopics.length, 0))}`}
              wip={isWip(to.slice(1), topics)}
            />
            <TopicGrid topics={topics} accent={accent} />
          </section>
        ))}
      </div>
    </main>
  );
}

// По-високи редове на телефон, за да се натискат лесно с пръст.
const LESSON_LINK = 'block py-1.5 text-gray-700 hover:underline sm:py-0 dark:text-gray-300';

/** Етикет за раздел, който още се пише. */
function WipBadge() {
  return <span className="flex-shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">в разработка</span>;
}

function SubjectHeading({to, icon: Icon, accent, title, wip = false}: {to: string; icon: typeof Sigma; accent: Accent; title: string; wip?: boolean}) {
  return (
    <h2 className="text-lg sm:text-2xl font-semibold mb-3 sm:mb-4 flex items-center gap-2">
      <Icon size={22} className={`flex-shrink-0 ${accent.icon}`} />
      <span className="min-w-0">{title}</span>
      {wip && <WipBadge />}
      <Link
        to={to}
        className={`ml-auto inline-flex flex-shrink-0 items-center whitespace-nowrap text-sm font-medium hover:underline ${accent.title}`}
      >
        <span className="hidden sm:inline">Към раздела</span>
        <span className="sm:hidden">Всички</span>
        <ChevronRight size={16} />
      </Link>
    </h2>
  );
}

function TopicGrid({topics, accent}: {topics: TopicGroup[]; accent: Accent}) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
      {topics.map(topic => (
        <Collapsible key={topic.name} title={topic.name} meta={lessonCount(topic.subtopics.length)} accent={accent}>
          <ul className="sm:space-y-1 text-sm">
            {topic.subtopics.map(s => (
              <li key={s.path}>
                <Link to={topic.path + s.path} className={`${LESSON_LINK} ${accent.hover}`}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </Collapsible>
      ))}
    </div>
  );
}

/** Карта, която на телефон е свита до заглавието; от sm нагоре съдържанието винаги се вижда. */
function Collapsible({title, meta, accent, children}: {title: string; meta: string; accent: Accent; children: ReactNode}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-4 py-3 text-left sm:pointer-events-none sm:pb-2 sm:pt-4"
      >
        <h3 className={`flex-1 font-semibold ${accent.title}`}>{title}</h3>
        <span className="text-xs text-gray-500 sm:hidden dark:text-gray-400">{meta}</span>
        <ChevronDown
          size={18}
          className={`text-gray-400 transition-transform sm:hidden ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div className={`px-4 pb-3 sm:block sm:pb-4 ${open ? '' : 'hidden'}`}>{children}</div>
    </div>
  );
}

function ShortcutCard({to, icon, title, text}: {to: string; icon: ReactNode; title: string; text: string}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 sm:gap-4 rounded-xl border border-gray-200 bg-white p-3 sm:p-4 hover:border-indigo-300 hover:shadow-sm transition dark:border-gray-800 dark:bg-gray-900 dark:hover:border-indigo-500/50"
    >
      <div className="flex h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-800">
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{text}</p>
      </div>
      <ChevronRight size={18} className="flex-shrink-0 text-gray-400 group-hover:text-indigo-500" />
    </Link>
  );
}

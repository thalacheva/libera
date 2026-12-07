import {ArrowRight, Atom, Binary, BookA, BookMarked, Brain, CheckCircle2, ChevronRight, ExternalLink, FlaskConical, Globe, Leaf, Sigma, Telescope} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {lessonPages} from '~/pages';
import {hasActivity, lessonProgress} from '~/progress';
import {SearchInput} from '~/LessonSearch';
import {searchLessons} from '~/lessonIndex';
import {PLANNED_LESSONS, astronomyTopics, biologyTopics, chemistryTopics, aiTopics, geographyTopics, informaticsTopics, isWip, lessonCount, mathTopics, physicsTopics} from '~/topics';

type Area = 'math' | 'physics' | 'astronomy' | 'chemistry' | 'biology' | 'geography' | 'informatics' | 'ai';
type Lesson = {path: string; name: string};
type Group = {name: string; lessons: Lesson[]};

const groupsOf = (topics: typeof mathTopics): Group[] =>
  topics.map(t => ({
    name: t.name,
    lessons: t.subtopics.map(s => ({path: t.path + s.path, name: s.name})),
  }));

const SECTIONS: Record<
  Area,
  {
    title: string;
    icon: typeof Sigma;
    intro: string;
    groups: Group[];
    hero: string;
    accent: string;
    hover: string;
  }
> = {
  math: {
    title: 'Математика',
    icon: Sigma,
    intro:
      'От дробите и уравненията до производните, интегралите и вероятностите. Всеки урок има интерактивни чертежи и графики, решени примери, бърз тест и задачи на три нива – до международна олимпиада.',
    groups: groupsOf(mathTopics),
    hero: 'from-blue-600 to-indigo-800',
    accent: 'text-blue-700 dark:text-blue-300',
    hover: 'hover:border-blue-300 dark:hover:border-blue-500/50',
  },
  physics: {
    title: 'Физика',
    icon: Atom,
    intro:
      'Курс по физика от мерните единици и законите на Нютон до фотоните, атома и ядрото. Във всеки урок има симулации, в които сам променяш параметрите, решени примери, бърз тест и олимпиадни задачи.',
    groups: groupsOf(physicsTopics),
    hero: 'from-emerald-600 to-teal-800',
    accent: 'text-emerald-700 dark:text-emerald-300',
    hover: 'hover:border-emerald-300 dark:hover:border-emerald-500/50',
  },
  chemistry: {
    title: 'Химия',
    icon: FlaskConical,
    intro:
      'Курс по химия от веществата и смесите до реакциите, органичната и ядрената химия. Във всеки урок има лаборатории, в които сам смесваш, разделяш и измерваш, решени примери, бърз тест и олимпиадни задачи.',
    groups: groupsOf(chemistryTopics),
    hero: 'from-amber-600 to-orange-800',
    accent: 'text-amber-700 dark:text-amber-300',
    hover: 'hover:border-amber-300 dark:hover:border-amber-500/50',
  },
  biology: {
    title: 'Биология',
    icon: Leaf,
    intro:
      'Курс по биология от клетката и генетиката до еволюцията, физиологията на човека и екологията. Във всеки урок има лаборатории, в които сам наблюдаваш, кръстосваш и измерваш, решени примери, бърз тест и олимпиадни задачи.',
    groups: groupsOf(biologyTopics),
    hero: 'from-rose-600 to-pink-800',
    accent: 'text-rose-700 dark:text-rose-300',
    hover: 'hover:border-rose-300 dark:hover:border-rose-500/50',
  },
  geography: {
    title: 'География',
    icon: Globe,
    intro:
      'Курс по география от картите и координатите през релефа, климата и водите до населението и стопанството. Във всеки урок има лаборатории, в които сам въртиш глобуса, чертаеш маршрути и местиш линията ден–нощ, решени примери, бърз тест и олимпиадни задачи.',
    groups: groupsOf(geographyTopics),
    hero: 'from-sky-600 to-cyan-800',
    accent: 'text-sky-700 dark:text-sky-300',
    hover: 'hover:border-sky-300 dark:hover:border-sky-500/50',
  },
  informatics: {
    title: 'Информатика',
    icon: Binary,
    intro:
      'Курс по информатика – от битовете и бройните системи през сортирането, рекурсията и динамичното програмиране до графите и границите на изчисленията. Във всеки урок има лаборатории, в които сам изпълняваш алгоритъма стъпка по стъпка, кратки примери на Python, бърз тест и задачи на три нива.',
    groups: groupsOf(informaticsTopics),
    hero: 'from-lime-600 to-green-800',
    accent: 'text-lime-700 dark:text-lime-300',
    hover: 'hover:border-lime-300 dark:hover:border-lime-500/50',
  },
  ai: {
    title: 'Изкуствен интелект',
    icon: Brain,
    intro:
      'Курс по изкуствен интелект – от въпроса на Тюринг и търсенето в игрите до невронните мрежи и езиковите модели. Във всеки урок има лаборатории, в които сам играеш срещу алгоритъма, променяш правилата и гледаш как машината стига до решението, решени примери, бърз тест и задачи на три нива.',
    groups: groupsOf(aiTopics),
    hero: 'from-fuchsia-600 to-purple-800',
    accent: 'text-fuchsia-700 dark:text-fuchsia-300',
    hover: 'hover:border-fuchsia-300 dark:hover:border-fuchsia-500/50',
  },
  astronomy: {
    title: 'Астрономия',
    icon: Telescope,
    intro:
      'Курс по астрономия от небесната сфера и Слънчевата система до звездите, галактиките и космологията. Във всеки урок има симулации, в които сам въртиш небесната сфера, пускаш спътници в орбита и проследяваш живота на звездите, решени примери, бърз тест и олимпиадни задачи.',
    groups: groupsOf(astronomyTopics),
    hero: 'from-purple-600 to-indigo-900',
    accent: 'text-purple-700 dark:text-purple-300',
    hover: 'hover:border-purple-300 dark:hover:border-purple-500/50',
  },
};

/** Външни безплатни сайтове, които препоръчваме в края на раздела – не са реклама, а приятелски връзки. */
const FRIENDS: Partial<Record<Area, {name: string; url: string; about: string}[]>> = {
  chemistry: [
    {
      name: 'ChemLabBG',
      url: 'https://chemlabbg.com',
      about: 'Безплатна платформа по химия и опазване на околната среда – уроци, аудиоуроци и онлайн тестове за 7., 8. и 9. клас.',
    },
  ],
};

const aboutOf = (path: string) => lessonPages.find(p => p.path === path)?.about;

/** Начална страница на раздел: всички уроци по групи, с кратко описание и отметка за започнатите. */
export function SectionHome({area}: {area: Area}) {
  const {title, icon: Icon, intro, groups: allGroups, hero, accent, hover} = SECTIONS[area];
  const [query, setQuery] = useState('');
  // При търсене остават само уроците от този предмет, които отговарят на думите
  const found = query.trim() ? new Set(searchLessons(query, `/${area}`).map(l => l.path)) : null;
  const groups = found ? allGroups.map(g => ({...g, lessons: g.lessons.filter(l => found.has(l.path))})).filter(g => g.lessons.length > 0) : allGroups;
  const lessons = allGroups.flatMap(g => g.lessons);
  const single = allGroups.length === 1;
  const wip = isWip(area, allGroups.map(g => ({subtopics: g.lessons})));

  // Прогресът е в localStorage – чете се след зареждане, за да съвпада с готовия HTML
  const [started, setStarted] = useState<Set<string>>(new Set());
  useEffect(() => {
    setStarted(new Set(lessons.filter(l => hasActivity(lessonProgress(l.path))).map(l => l.path)));
  }, [area]); // eslint-disable-line react-hooks/exhaustive-deps

  const first = lessons[0];
  const next = started.size ? lessons.find(l => !started.has(l.path)) : undefined;

  return (
    <main className="flex-1 overflow-y-auto px-4 pt-16 pb-12 sm:px-6 lg:px-10 lg:pt-10">
      <div className="max-w-5xl mx-auto">
        <div className={`bg-gradient-to-br ${hero} text-white p-6 sm:p-10 rounded-2xl mb-8 shadow-lg`}>
          <h1 className="flex items-center gap-3 text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            <Icon size={34} className="flex-shrink-0" />
            {title}
            {wip && <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium ring-1 ring-white/40 sm:text-sm">в разработка</span>}
          </h1>
          <p className="text-lg leading-relaxed text-white/90 max-w-3xl mb-2">{intro}</p>
          <p className="text-sm text-white/75 mb-6">
            {lessonCount(lessons.length)}
            {!single && ` в ${groups.length} теми`}
            {started.size > 0 && ` · започнати: ${started.size}`}
          </p>
          {wip && (
            <p className="-mt-3 mb-6 text-sm text-white/90">
              Курсът още се пише: готови са {lessons.length} от планираните {PLANNED_LESSONS[area]} урока. Новите се появяват тук, щом станат готови.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Link
              to={(next ?? first).path}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-gray-900 shadow-sm hover:bg-gray-100 transition-colors"
            >
              {next ? `Продължи: ${next.name}` : `Започни: ${first.name}`}
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/reference/formulas"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/25 transition-colors"
            >
              <BookMarked size={18} /> Формули
            </Link>
            <Link
              to="/reference/glossary"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/25 transition-colors"
            >
              <BookA size={18} /> Речник
            </Link>
          </div>
        </div>

        <div className="mb-8">
          <SearchInput value={query} onChange={setQuery} placeholder={`Търси урок в раздел „${title}“…`} label={`Търсене на урок в раздел ${title}`} />
          {found && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {found.size === 0 ? (
                <>
                  Няма урок с „{query.trim()}“ в този раздел. Опитай от{' '}
                  <Link to="/" className="text-indigo-600 hover:underline dark:text-indigo-300">
                    началната страница
                  </Link>{' '}
                  – там се търси във всички предмети.
                </>
              ) : (
                `Намерени: ${lessonCount(found.size)}`
              )}
            </p>
          )}
        </div>

        {area === 'astronomy' && !found && (
          <Link
            to="/astronomy/tonight"
            className={`group mb-10 flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 hover:shadow-sm transition dark:border-gray-800 dark:bg-gray-900 ${hover}`}
          >
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gray-50 text-2xl dark:bg-gray-800">
              🔭
            </div>
            <div className="flex-1">
              <h2 className="font-semibold">Какво да наблюдавам тази вечер</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Видими планети, фаза на Луната, метеорни потоци и карта на небето за твоя град.
              </p>
            </div>
            <ChevronRight size={18} className="text-gray-400 group-hover:text-purple-500" />
          </Link>
        )}

        {groups.map(group => (
          <section key={group.name} className="mb-10">
            {!single && (
              <h2 className={`text-xl sm:text-2xl font-semibold mb-4 ${accent}`}>
                {group.name}{' '}
                <span className="text-base font-normal text-gray-500 dark:text-gray-400">
                  · {lessonCount(group.lessons.length)}
                </span>
              </h2>
            )}
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {group.lessons.map(l => (
                <li key={l.path}>
                  <Link
                    to={l.path}
                    className={`group flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4 hover:shadow-sm transition dark:border-gray-800 dark:bg-gray-900 ${hover}`}
                  >
                    <h3 className="flex items-start gap-2 font-semibold text-gray-900 dark:text-gray-100">
                      <span className="flex-1">{l.name}</span>
                      {started.has(l.path) && (
                        <CheckCircle2 size={18} className="flex-shrink-0 mt-0.5 text-emerald-500" aria-label="започнат" />
                      )}
                    </h3>
                    {aboutOf(l.path) && (
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 first-letter:uppercase">{aboutOf(l.path)}</p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {!found && FRIENDS[area] && (
          <section className="mt-14 border-t border-gray-200 pt-8 dark:border-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Още места за учене</h2>
            <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">Други безплатни сайтове, които препоръчваме.</p>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {FRIENDS[area].map(f => (
                <li key={f.url}>
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noopener"
                    className={`group flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4 hover:shadow-sm transition dark:border-gray-800 dark:bg-gray-900 ${hover}`}
                  >
                    <h3 className="flex items-start gap-2 font-semibold text-gray-900 dark:text-gray-100">
                      <span className="flex-1">{f.name}</span>
                      <ExternalLink size={16} className="flex-shrink-0 mt-1 text-gray-400" aria-label="отваря се в нов раздел" />
                    </h3>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{f.about}</p>
                    <p className={`mt-2 text-xs ${accent}`}>{new URL(f.url).hostname}</p>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}

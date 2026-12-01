import {Atom, Binary, BookA, BookMarked, BookOpen, Brain, ChevronDown, Construction, ChevronRight, FlaskConical, Globe, Leaf, Mail, Sigma, Telescope, TrendingUp} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {SearchInput} from '~/LessonSearch';
import {searchLessons} from '~/lessonIndex';
import {aiTopics, astronomyTopics, biologyTopics, chemistryTopics, geographyTopics, informaticsTopics, isWip, mathTopics, physicsTopics} from '~/topics';

interface SidebarMenuProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function SidebarMenu({
  isOpen = true,
  onClose,
}: SidebarMenuProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const current = sectionOf(location.pathname);
  // Търсачка: докато в полето има текст, вместо менюто се показват намерените уроци
  const [query, setQuery] = useState('');
  const results = query.trim() ? searchLessons(query).slice(0, 12) : [];
  const open = (path: string) => {
    setQuery('');
    onClose?.();
    navigate(path);
  };
  // В началото е разгънат само разделът на отворената страница
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>(() => (current ? {[current]: true} : {}));

  // При преминаване към урок от друг раздел той се разгръща; останалите остават, както ги е оставил ученикът
  useEffect(() => {
    if (current) setExpandedSections(prev => (prev[current] ? prev : {...prev, [current]: true}));
  }, [current]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 flex-shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-y-auto transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-3 px-5 pt-16 pb-5 lg:pt-6 border-b border-gray-100 dark:border-gray-800"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-sm">
            <BookOpen size={18} />
          </div>
          <div className="leading-tight">
            <div className="font-semibold text-gray-900 dark:text-white">
              Libera
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Учи свободно
            </div>
          </div>
        </Link>

        <div className="px-3 pt-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Търси урок…" label="Търсене на урок в менюто" onEnter={() => results[0] && open(results[0].path)} />
        </div>

        {query.trim() ? (
          <div className="px-3 py-4">
            {results.length === 0 ? (
              <p className="px-3 text-sm text-gray-500 dark:text-gray-400">Няма урок с „{query.trim()}“.</p>
            ) : (
              <ul className="space-y-0.5">
                {results.map(l => (
                  <li key={l.path}>
                    <button type="button" onClick={() => open(l.path)} className="block w-full rounded-lg px-3 py-1.5 text-left hover:bg-gray-100 dark:hover:bg-gray-800">
                      <span className="block text-sm font-medium text-gray-900 dark:text-gray-100">{l.name}</span>
                      <span className="block text-xs text-gray-500 dark:text-gray-400">
                        {l.subject} · {l.group}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
        <nav className="px-3 py-4 space-y-6">
          <div className="space-y-0.5">
            <NavItem
              to="/progress"
              active={location.pathname === '/progress'}
              accent="blue"
              onClick={onClose}
            >
              <TrendingUp size={16} className="mr-2 flex-shrink-0" />
              <span className="font-medium">Моят напредък</span>
            </NavItem>
            <NavItem
              to="/reference/formulas"
              active={location.pathname === '/reference/formulas'}
              accent="blue"
              onClick={onClose}
            >
              <BookMarked size={16} className="mr-2 flex-shrink-0" />
              <span className="font-medium">Справочник с формули</span>
            </NavItem>
            <NavItem
              to="/reference/glossary"
              active={location.pathname === '/reference/glossary'}
              accent="blue"
              onClick={onClose}
            >
              <BookA size={16} className="mr-2 flex-shrink-0" />
              <span className="font-medium">Речник на термините</span>
            </NavItem>
          </div>
          {/* Математика секция */}
          <div>
            <SectionHeader
              icon={<Sigma size={16} />}
              label="Математика"
              to="/math"
              expanded={!!expandedSections.math}
              active={location.pathname === '/math'}
              onToggle={() => toggleSection('math')}
              onClose={onClose}
            />
            {expandedSections.math && (
              <TopicList topics={mathTopics} accent="blue" pathname={location.pathname} onClose={onClose} />
            )}
          </div>

          {/* Физика секция */}
          <div>
            <SectionHeader
              icon={<Atom size={16} />}
              label="Физика"
              to="/physics"
              expanded={!!expandedSections.physics}
              active={location.pathname === '/physics'}
              onToggle={() => toggleSection('physics')}
              onClose={onClose}
            />
            {expandedSections.physics && (
              <TopicList topics={physicsTopics} accent="emerald" pathname={location.pathname} onClose={onClose} />
            )}
          </div>

          {/* Астрономия секция */}
          <div>
            <SectionHeader
              icon={<Telescope size={16} />}
              label="Астрономия"
              to="/astronomy"
              expanded={!!expandedSections.astronomy}
              active={location.pathname === '/astronomy'}
              onToggle={() => toggleSection('astronomy')}
              onClose={onClose}
            />
            {expandedSections.astronomy && (
              <ul className="mt-2 space-y-0.5">
                <li className="pb-1">
                  <NavItem
                    to="/astronomy/tonight"
                    active={location.pathname === '/astronomy/tonight'}
                    accent="purple"
                    onClick={onClose}
                  >
                    <span className="w-6 flex-shrink-0">🔭</span>
                    <span className="font-medium">Тази вечер</span>
                  </NavItem>
                </li>
                <li>
                  <TopicList topics={astronomyTopics} accent="purple" pathname={location.pathname} onClose={onClose} />
                </li>
              </ul>
            )}
          </div>
          {/* Химия секция */}
          <div>
            <SectionHeader
              icon={<FlaskConical size={16} />}
              label="Химия"
              to="/chemistry"
              expanded={!!expandedSections.chemistry}
              active={location.pathname === '/chemistry'}
              onToggle={() => toggleSection('chemistry')}
              onClose={onClose}
            />
            {expandedSections.chemistry && (
              <TopicList topics={chemistryTopics} accent="amber" pathname={location.pathname} onClose={onClose} />
            )}
          </div>
          {/* Биология секция */}
          <div>
            <SectionHeader
              icon={<Leaf size={16} />}
              label="Биология"
              to="/biology"
              expanded={!!expandedSections.biology}
              active={location.pathname === '/biology'}
              onToggle={() => toggleSection('biology')}
              onClose={onClose}
            />
            {expandedSections.biology && (
              <TopicList topics={biologyTopics} accent="rose" pathname={location.pathname} onClose={onClose} />
            )}
          </div>
          {/* География секция */}
          <div>
            <SectionHeader
              icon={<Globe size={16} />}
              label="География"
              to="/geography"
              expanded={!!expandedSections.geography}
              active={location.pathname === '/geography'}
              onToggle={() => toggleSection('geography')}
              onClose={onClose}
            />
            {expandedSections.geography && (
              <TopicList topics={geographyTopics} accent="sky" pathname={location.pathname} onClose={onClose} />
            )}
          </div>
          {/* Информатика секция */}
          <div>
            <SectionHeader
              icon={<Binary size={16} />}
              label="Информатика"
              wip={isWip('informatics', informaticsTopics)}
              to="/informatics"
              expanded={!!expandedSections.informatics}
              active={location.pathname === '/informatics'}
              onToggle={() => toggleSection('informatics')}
              onClose={onClose}
            />
            {expandedSections.informatics && (
              <TopicList topics={informaticsTopics} accent="lime" pathname={location.pathname} onClose={onClose} />
            )}
          </div>
          {/* Изкуствен интелект секция */}
          <div>
            <SectionHeader
              icon={<Brain size={16} />}
              label="Изкуствен интелект"
              wip={isWip('ai', aiTopics)}
              to="/ai"
              expanded={!!expandedSections.ai}
              active={location.pathname === '/ai'}
              onToggle={() => toggleSection('ai')}
              onClose={onClose}
            />
            {expandedSections.ai && (
              <TopicList topics={aiTopics} accent="fuchsia" pathname={location.pathname} onClose={onClose} />
            )}
          </div>

        </nav>
        )}

        <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
            Контакт
          </div>
          <a
            href="mailto:info@libera-edu.bg"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-700 dark:text-gray-400 dark:hover:text-blue-300 transition-colors"
          >
            <Mail size={16} />
            info@libera-edu.bg
          </a>
          <p className="mt-3 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            © 2026 Libera · съдържание:{' '}
            <a
              href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.bg"
              target="_blank"
              rel="license noopener noreferrer"
              className="whitespace-nowrap underline underline-offset-2 hover:text-gray-900 dark:hover:text-gray-200"
            >
              CC BY-NC-SA 4.0
            </a>
            , код: MIT
          </p>
        </div>
      </aside>
    </>
  );
}

/** Разделът, към който принадлежи страницата (или null за началната, справочниците и т.н.). */
function sectionOf(pathname: string): string | null {
  const under = (prefix: string) => pathname === prefix || pathname.startsWith(prefix + '/');
  if (under('/math') || mathTopics.some(t => under(t.path))) return 'math';
  if (under('/physics')) return 'physics';
  if (under('/astronomy')) return 'astronomy';
  if (under('/chemistry')) return 'chemistry';
  if (under('/biology')) return 'biology';
  if (under('/geography')) return 'geography';
  if (under('/informatics')) return 'informatics';
  if (under('/ai')) return 'ai';
  return null;
}

function SectionHeader({
  to,
  icon,
  label,
  wip = false,
  expanded,
  active,
  onToggle,
  onClose,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  /** Разделът още се пише – след името се показва малка иконка */
  wip?: boolean;
  expanded: boolean;
  active: boolean;
  onToggle: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="flex items-center">
      <Link
        to={to}
        onClick={onClose}
        aria-current={active ? 'page' : undefined}
        className={`flex flex-1 items-center gap-2 px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
          active ? 'text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
        }`}
      >
        {icon}
        {label}
        {wip && (
          <span title="в разработка" className="text-amber-600 dark:text-amber-400">
            <Construction size={14} aria-label="в разработка" />
          </span>
        )}
      </Link>
      <button
        onClick={onToggle}
        aria-expanded={expanded}
        aria-label={expanded ? `Скрий ${label}` : `Покажи ${label}`}
        className="p-1 mr-2 rounded text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
      >
        {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>
    </div>
  );
}

const topicAccent = {
  blue: 'text-blue-700 dark:text-blue-300',
  emerald: 'text-emerald-700 dark:text-emerald-300',
  purple: 'text-purple-700 dark:text-purple-300',
  amber: 'text-amber-700 dark:text-amber-300',
  rose: 'text-rose-700 dark:text-rose-300',
  sky: 'text-sky-700 dark:text-sky-300',
  lime: 'text-lime-700 dark:text-lime-300',
  fuchsia: 'text-fuchsia-700 dark:text-fuchsia-300',
};

/** Групи уроци с подтеми – за всички раздели. */
function TopicList({
  topics,
  accent,
  pathname,
  onClose,
}: {
  topics: {name: string; path: string; subtopics: {name: string; path: string}[]}[];
  accent: keyof typeof topicAccent;
  pathname: string;
  onClose?: () => void;
}) {
  return (
    <ul className="mt-2 space-y-3">
        {topics.map(topic => {
          const defaultPath = topic.subtopics?.[0]
            ? topic.path + topic.subtopics[0].path
            : topic.path;

          const isTopicActive = topic.subtopics.some(s => pathname === topic.path + s.path);

          return (
            <li key={topic.name}>
              <Link
                to={defaultPath}
                onClick={onClose}
                className={`block px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                  isTopicActive
                    ? topicAccent[accent]
                    : 'text-gray-800 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800'
                }`}
              >
                {topic.name}
              </Link>
              {topic.subtopics && (
                <ul className="ml-3 mt-1 space-y-0.5 border-l border-gray-200 dark:border-gray-800 pl-2">
                  {topic.subtopics.map(subtopic => {
                    const fullPath = topic.path + subtopic.path;
                    return (
                      <li key={subtopic.name}>
                        <NavItem
                          to={fullPath}
                          active={pathname === fullPath}
                          accent={accent}
                          onClick={onClose}
                        >
                          {subtopic.name}
                        </NavItem>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
  );
}

const accentClasses = {
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  purple: 'bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  lime: 'bg-lime-50 text-lime-700 dark:bg-lime-500/15 dark:text-lime-300',
  fuchsia: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300',
};

function NavItem({
  to,
  active,
  accent,
  onClick,
  children,
}: {
  to: string;
  active: boolean;
  accent: keyof typeof accentClasses;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (active) ref.current?.scrollIntoView({block: 'nearest'});
  }, [active]);

  return (
    <Link
      ref={ref}
      to={to}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center px-3 py-1.5 rounded-lg text-sm transition-colors ${
        active
          ? `${accentClasses[accent]} font-medium`
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
      }`}
    >
      {children}
    </Link>
  );
}

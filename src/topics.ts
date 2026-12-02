// Темите и уроците – за менюто и за началната страница.

export const mathTopics = [
  {
    name: 'Аритметика',
    path: '/arithmetic',
    subtopics: [
      { name: 'Събиране', path: '/addition' },
      { name: 'Изваждане', path: '/subtraction' },
      { name: 'Умножение', path: '/multiplication' },
      { name: 'Деление', path: '/division' },
      { name: 'Смесени задачи', path: '/mixed' },
    ],
  },
  {
    name: 'Алгебра',
    path: '/algebra',
    subtopics: [
      { name: 'Дроби и проценти', path: '/fractions' },
      { name: 'Степени и корени', path: '/powers' },
      { name: 'Логаритми', path: '/logarithms' },
      { name: 'Линейни уравнения', path: '/linear' },
      { name: 'Квадратни уравнения', path: '/quadratic' },
      { name: 'Системи уравнения', path: '/systems' },
      { name: 'Матрици', path: '/matrices' },
      { name: 'Неравенства', path: '/inequalities' },
      { name: 'Олимпиадни неравенства', path: '/olympiad-inequalities' },
      { name: 'Прогресии', path: '/sequences' },
      { name: 'Комплексни числа', path: '/complex' },
    ],
  },
  {
    name: 'Теория на числата',
    path: '/numbers',
    subtopics: [
      { name: 'Видове числа', path: '/number-sets' },
      { name: 'Делимост и прости числа', path: '/divisibility' },
      { name: 'НОД и НОК', path: '/gcd' },
      { name: 'Остатъци и сравнения', path: '/modular' },
    ],
  },
  {
    name: 'Функции',
    path: '/functions',
    subtopics: [
      { name: 'Линейни функции', path: '/linear' },
      { name: 'Квадратни функции', path: '/quadratic' },
      { name: 'Графики на функции', path: '/grapher' },
    ],
  },
  {
    name: 'Анализ',
    path: '/analysis',
    subtopics: [
      { name: 'Граници и непрекъснатост', path: '/limits' },
      { name: 'Производни', path: '/derivatives' },
      { name: 'Интеграли', path: '/integrals' },
      { name: 'Диференциални уравнения', path: '/differential-equations' },
    ],
  },
  {
    name: 'Геометрия',
    path: '/geometry',
    subtopics: [
      { name: 'Триъгълник', path: '/triangle' },
      { name: 'Подобни триъгълници', path: '/similar' },
      { name: 'Тригонометрия', path: '/trigonometry' },
      { name: 'Вектори', path: '/vectors' },
      { name: 'Четириъгълник', path: '/quadrilateral' },
      { name: 'Многоъгълници и лица', path: '/polygons' },
      { name: 'Окръжност и кръг', path: '/circle' },
      { name: 'Стереометрия', path: '/solids' },
    ],
  },
  {
    name: 'Вероятности',
    path: '/probability',
    subtopics: [
      { name: 'Комбинаторика', path: '/combinatorics' },
      { name: 'Вероятности и статистика', path: '/basics' },
    ],
  },
];

export const physicsTopics = [
  {
    name: 'Механика',
    path: '/physics/mechanics',
    subtopics: [
      { name: 'Величини, единици и оценки', path: '/units' },
      { name: 'Праволинейно движение', path: '/linear-motion' },
      { name: 'Движение в равнина', path: '/plane-motion' },
      { name: 'Закони на Нютон', path: '/newton' },
      { name: 'Работа, енергия, мощност', path: '/energy' },
      { name: 'Импулс и удари', path: '/momentum' },
      { name: 'Въртене', path: '/rotation' },
      { name: 'Статика и флуиди', path: '/statics-fluids' },
    ],
  },
  {
    name: 'Трептения и вълни',
    path: '/physics/waves',
    subtopics: [
      { name: 'Трептения', path: '/oscillations' },
      { name: 'Вълни', path: '/waves' },
      { name: 'Звук', path: '/sound' },
    ],
  },
  {
    name: 'Топлина',
    path: '/physics/heat',
    subtopics: [
      { name: 'Температура и топлина', path: '/temperature' },
      { name: 'Идеален газ', path: '/ideal-gas' },
      { name: 'Термодинамика', path: '/thermodynamics' },
    ],
  },
  {
    name: 'Електричество и магнетизъм',
    path: '/physics/electricity',
    subtopics: [
      { name: 'Електростатика', path: '/electrostatics' },
      { name: 'Кондензатори', path: '/capacitors' },
      { name: 'Постоянен ток', path: '/direct-current' },
      { name: 'Магнитно поле', path: '/magnetic-field' },
      { name: 'Електромагнитна индукция', path: '/induction' },
      { name: 'Променлив ток и ЕМ вълни', path: '/ac-em-waves' },
    ],
  },
  {
    name: 'Оптика',
    path: '/physics/optics',
    subtopics: [
      { name: 'Отражение и пречупване', path: '/reflection-refraction' },
      { name: 'Лещи и оптични уреди', path: '/lenses' },
      { name: 'Вълнова оптика', path: '/wave-optics' },
    ],
  },
  {
    name: 'Съвременна физика',
    path: '/physics/modern',
    subtopics: [
      { name: 'Фотони и фотоефект', path: '/photons' },
      { name: 'Атомът', path: '/atom' },
      { name: 'Ядро и радиоактивност', path: '/nucleus' },
      { name: 'Вълнова функция и неопределеност', path: '/uncertainty' },
      { name: 'Частица в кутия и тунелен ефект', path: '/particle-in-box' },
      { name: 'Квантовият атом', path: '/quantum-atom' },
    ],
  },
];

// Химия: в менюто са само групите, в които вече има уроци (целият план е в README).
export const chemistryTopics = [
  {
    name: 'Строеж на веществото',
    path: '/chemistry/structure',
    subtopics: [
      { name: 'Вещества, смеси и разделяне', path: '/substances' },
      { name: 'Атоми, изотопи и периодичната система', path: '/atoms' },
      { name: 'Химична връзка', path: '/bonding' },
      { name: 'Форма на молекулите и междумолекулни сили', path: '/molecules' },
    ],
  },
  {
    name: 'Количествена химия',
    path: '/chemistry/quantities',
    subtopics: [
      { name: 'Мол и моларна маса', path: '/mole' },
      { name: 'Химични уравнения и стехиометрия', path: '/stoichiometry' },
      { name: 'Разтвори и концентрации', path: '/solutions' },
      { name: 'Газове в химията', path: '/gases' },
    ],
  },
  {
    name: 'Химични реакции',
    path: '/chemistry/reactions',
    subtopics: [
      { name: 'Енергия на реакциите', path: '/energy' },
      { name: 'Скорост на реакцията', path: '/kinetics' },
      { name: 'Химично равновесие', path: '/equilibrium' },
      { name: 'Киселини, основи и pH', path: '/acids-bases' },
      { name: 'Окисление-редукция и електрохимия', path: '/redox' },
    ],
  },
  {
    name: 'Неорганична химия',
    path: '/chemistry/inorganic',
    subtopics: [
      { name: 'Метали', path: '/metals' },
      { name: 'Неметали', path: '/nonmetals' },
      { name: 'Класове неорганични съединения', path: '/compound-classes' },
      { name: 'Йонни реакции и качествен анализ', path: '/qualitative-analysis' },
    ],
  },
  {
    name: 'Органична химия',
    path: '/chemistry/organic',
    subtopics: [
      { name: 'Въглеводороди', path: '/hydrocarbons' },
      { name: 'Функционални групи', path: '/functional-groups' },
      { name: 'Механизми на органичните реакции', path: '/mechanisms' },
      { name: 'Полимери', path: '/polymers' },
      { name: 'Химия на живота', path: '/biomolecules' },
    ],
  },
  {
    name: 'Химия и светът',
    path: '/chemistry/world',
    subtopics: [
      { name: 'Ядрена химия', path: '/nuclear' },
      { name: 'Химия на околната среда', path: '/environment' },
      { name: 'Спектроскопия и анализ', path: '/spectroscopy' },
    ],
  },
];

// Биология: в менюто са само групите, в които вече има уроци (целият план е в README).
export const biologyTopics = [
  {
    name: 'Клетката',
    path: '/biology/cell',
    subtopics: [
      { name: 'Животът и как го изучаваме', path: '/life' },
      { name: 'Строеж на клетката', path: '/structure' },
      { name: 'Мембрана и транспорт', path: '/membrane' },
      { name: 'Клетъчно делене', path: '/division' },
    ],
  },
  {
    name: 'Енергия в клетката',
    path: '/biology/energy',
    subtopics: [
      { name: 'Ензими', path: '/enzymes' },
      { name: 'Клетъчно дишане', path: '/respiration' },
      { name: 'Фотосинтеза', path: '/photosynthesis' },
    ],
  },
  {
    name: 'Генетика',
    path: '/biology/genetics',
    subtopics: [
      { name: 'ДНК, гени и синтез на белтък', path: '/dna' },
      { name: 'Законите на Мендел', path: '/mendel' },
      { name: 'Наследяване при човека', path: '/human' },
      { name: 'Генни технологии', path: '/biotech' },
    ],
  },
  {
    name: 'Еволюция и многообразие',
    path: '/biology/evolution',
    subtopics: [
      { name: 'Естествен отбор и популационна генетика', path: '/selection' },
      { name: 'Видообразуване и филогения', path: '/phylogeny' },
      { name: 'Вируси, бактерии, протисти и гъби', path: '/microbes' },
      { name: 'Систематика на растенията и животните', path: '/classification' },
    ],
  },
  {
    name: 'Растенията',
    path: '/biology/plants',
    subtopics: [
      { name: 'Строеж и транспорт', path: '/transport' },
      { name: 'Растеж, размножаване и хормони', path: '/growth' },
    ],
  },
  {
    name: 'Физиология на човека и животните',
    path: '/biology/physiology',
    subtopics: [
      { name: 'Хранене и храносмилане', path: '/digestion' },
      { name: 'Кръв и кръвообращение', path: '/circulation' },
      { name: 'Дишане и газообмен', path: '/breathing' },
      { name: 'Отделяне и хомеостаза', path: '/homeostasis' },
      { name: 'Нервна система и сетива', path: '/nerves' },
      { name: 'Хормони', path: '/hormones' },
      { name: 'Имунитет', path: '/immunity' },
      { name: 'Размножаване и развитие', path: '/reproduction' },
    ],
  },
  {
    name: 'Екология и поведение',
    path: '/biology/ecology',
    subtopics: [
      { name: 'Екосистеми и потоци на енергия', path: '/ecosystems' },
      { name: 'Популации', path: '/populations' },
      { name: 'Съобщества и биоразнообразие', path: '/biodiversity' },
      { name: 'Поведение на животните', path: '/behaviour' },
    ],
  },
];

// География: в менюто са само групите, в които вече има уроци (целият план е в README).
export const geographyTopics = [
  {
    name: 'Карти и Земята',
    path: '/geography/maps',
    subtopics: [
      { name: 'Географски координати и време', path: '/coordinates' },
      { name: 'Мащаб и картографски проекции', path: '/projections' },
      { name: 'Релефът на картата', path: '/topography' },
      { name: 'Сателити, GPS и ГИС', path: '/gis' },
    ],
  },
  {
    name: 'Литосфера',
    path: '/geography/lithosphere',
    subtopics: [
      { name: 'Строежът на Земята', path: '/interior' },
      { name: 'Тектоника на плочите', path: '/plates' },
      { name: 'Земетресения и вулкани', path: '/hazards' },
      { name: 'Външни сили и релеф', path: '/landforms' },
    ],
  },
  {
    name: 'Атмосфера и климат',
    path: '/geography/atmosphere',
    subtopics: [
      { name: 'Атмосферата и топлинният баланс', path: '/energy' },
      { name: 'Водата във въздуха', path: '/moisture' },
      { name: 'Налягане, ветрове и циркулация', path: '/circulation' },
      { name: 'Времето и прогнозата', path: '/weather' },
      { name: 'Климатите на Земята', path: '/climate' },
      { name: 'Изменението на климата', path: '/climate-change' },
    ],
  },
  {
    name: 'Води, почви и природни зони',
    path: '/geography/hydrosphere',
    subtopics: [
      { name: 'Световният океан', path: '/ocean' },
      { name: 'Реки и езера', path: '/rivers' },
      { name: 'Подземни води и ледници', path: '/groundwater' },
      { name: 'Почви и природни зони', path: '/biomes' },
    ],
  },
  {
    name: 'Население и селища',
    path: '/geography/population',
    subtopics: [
      { name: 'Населението на света', path: '/demography' },
      { name: 'Миграции', path: '/migration' },
      { name: 'Градове и урбанизация', path: '/cities' },
    ],
  },
  {
    name: 'Стопанство',
    path: '/geography/economy',
    subtopics: [
      { name: 'Природни ресурси и енергетика', path: '/resources' },
      { name: 'Селско стопанство', path: '/agriculture' },
      { name: 'Промишленост и услуги', path: '/industry' },
      { name: 'Транспорт, търговия и глобализация', path: '/globalization' },
    ],
  },
  {
    name: 'Региони',
    path: '/geography/regions',
    subtopics: [
      { name: 'Политическата карта на света', path: '/world' },
      { name: 'Европа и Европейският съюз', path: '/europe' },
      { name: 'Природата на България', path: '/bulgaria-nature' },
      { name: 'Населението и стопанството на България', path: '/bulgaria-society' },
    ],
  },
];

// Информатика: в менюто са само групите, в които вече има уроци (целият план е в README).
export const informaticsTopics = [
  {
    name: 'Информация и алгоритми',
    path: '/informatics/basics',
    subtopics: [
      { name: 'Битове и бройни системи', path: '/binary' },
      { name: 'Кодиране и компресия', path: '/information' },
      { name: 'Що е алгоритъм', path: '/algorithms' },
      { name: 'Сложност на алгоритмите', path: '/complexity' },
    ],
  },
  {
    name: 'Търсене и сортиране',
    path: '/informatics/sorting',
    subtopics: [
      { name: 'Линейно и двоично търсене', path: '/search' },
      { name: 'Прости сортировки', path: '/simple-sorts' },
      { name: 'Бързи сортировки', path: '/fast-sorts' },
      { name: 'Граници на сортирането', path: '/limits' },
    ],
  },
  {
    name: 'Подходи за решаване',
    path: '/informatics/techniques',
    subtopics: [
      { name: 'Рекурсия', path: '/recursion' },
      { name: 'Търсене с връщане', path: '/backtracking' },
      { name: 'Алчни алгоритми', path: '/greedy' },
      { name: 'Динамично програмиране', path: '/dynamic-programming' },
      { name: 'Класически задачи с ДП', path: '/dp-classics' },
    ],
  },
  {
    name: 'Структури от данни',
    path: '/informatics/structures',
    subtopics: [
      { name: 'Масиви и свързани списъци', path: '/lists' },
      { name: 'Стек, опашка и дек', path: '/stack-queue' },
      { name: 'Хеш-таблици', path: '/hashing' },
      { name: 'Двоични дървета за търсене', path: '/search-trees' },
      { name: 'Пирамида и приоритетна опашка', path: '/heap' },
      { name: 'Заявки за интервали', path: '/range-queries' },
    ],
  },
  {
    name: 'Графи',
    path: '/informatics/graphs',
    subtopics: [
      { name: 'Графи и представянето им', path: '/representation' },
      { name: 'Обхождане в ширина и дълбочина', path: '/traversal' },
      { name: 'Най-къси пътища', path: '/shortest-paths' },
      { name: 'Минимално покриващо дърво', path: '/spanning-trees' },
      { name: 'Топологично сортиране', path: '/topological' },
    ],
  },
  {
    name: 'Низове и геометрия',
    path: '/informatics/strings',
    subtopics: [
      { name: 'Търсене в текст', path: '/matching' },
      { name: 'Изчислителна геометрия', path: '/geometry' },
    ],
  },
  {
    name: 'Граници на изчисленията',
    path: '/informatics/limits',
    subtopics: [
      { name: 'Автомати и регулярни изрази', path: '/automata' },
      { name: 'Машина на Тюринг и неразрешими задачи', path: '/turing' },
      { name: 'P срещу NP', path: '/p-vs-np' },
    ],
  },
];

// Изкуствен интелект: в менюто са само групите, в които вече има уроци (целият план е в README).
/** Колко урока ще има курсът, когато е готов – докато са по-малко, разделът носи етикет „в разработка“. */
export const PLANNED_LESSONS: Record<string, number> = { informatics: 29, ai: 27 };
/** Курсът още се пише: готовите уроци са по-малко от планираните. `area` е името на раздела без наклонената черта. */
export const isWip = (area: string, topics: { subtopics: unknown[] }[]) =>
  topics.reduce((n, t) => n + t.subtopics.length, 0) < (PLANNED_LESSONS[area] ?? 0);
export const aiTopics = [
  {
    name: 'Как се стигна дотук',
    path: '/ai/history',
    subtopics: [
      { name: 'Може ли машина да мисли?', path: '/thinking-machines' },
      { name: 'Правила срещу учене', path: '/rules-vs-learning' },
      { name: 'Данни, чипове и дълбоко обучение', path: '/deep-learning-era' },
    ],
  },
  {
    name: 'Данни и модели',
    path: '/ai/models',
    subtopics: [
      { name: 'Данни и признаци', path: '/data' },
      { name: 'Линейна регресия', path: '/regression' },
      { name: 'Класификация', path: '/classification' },
      { name: 'Дървета на решенията', path: '/trees' },
      { name: 'Групиране без учител', path: '/clustering' },
      { name: 'Преобучаване и оценка на модела', path: '/evaluation' },
    ],
  },
  {
    name: 'Как се учи машина',
    path: '/ai/learning',
    subtopics: [
      { name: 'Функция на загубата', path: '/loss' },
      { name: 'Градиентно спускане', path: '/gradient-descent' },
      { name: 'Обратно разпространение', path: '/backprop' },
    ],
  },
  {
    name: 'Невронни мрежи',
    path: '/ai/networks',
    subtopics: [
      { name: 'От неврон до мрежа', path: '/neuron' },
      { name: 'Обучение на дълбоки мрежи', path: '/training' },
      { name: 'Конволюционни мрежи', path: '/convolution' },
      { name: 'Компютърно зрение', path: '/vision' },
    ],
  },
  {
    name: 'Език',
    path: '/ai/language',
    subtopics: [
      { name: 'Текстът като числа', path: '/tokens' },
      { name: 'Вграждания', path: '/embeddings' },
      { name: 'Внимание', path: '/attention' },
      { name: 'Трансформърът', path: '/transformer' },
      { name: 'Как пише езиков модел', path: '/generation' },
      { name: 'От модел до асистент', path: '/assistants' },
    ],
  },
  {
    name: 'Отвъд текста',
    path: '/ai/beyond',
    subtopics: [
      { name: 'Генериране на изображения', path: '/diffusion' },
      { name: 'Учене с подкрепление', path: '/reinforcement' },
    ],
  },
  {
    name: 'ИИ и хората',
    path: '/ai/society',
    subtopics: [
      { name: 'Грешки, халюцинации и пристрастия', path: '/failures' },
      { name: 'Какво става вътре в модела', path: '/interpretability' },
      { name: 'Безопасност и бъдеще', path: '/safety' },
    ],
  },
];

export const astronomyTopics = [
  {
    name: 'Небето и Земята',
    path: '/astronomy/sky',
    subtopics: [
      { name: 'Въведение', path: '/intro' },
      { name: 'Небесната сфера', path: '/celestial-sphere' },
      { name: 'Небесни координати', path: '/coordinates' },
      { name: 'Движение на Земята', path: '/earth-motion' },
      { name: 'Фази на Луната', path: '/moon-phases' },
      { name: 'Слънчеви затъмнения', path: '/eclipses' },
    ],
  },
  {
    name: 'Гравитация и орбити',
    path: '/astronomy/gravity',
    subtopics: [
      { name: 'Гравитация', path: '/gravitation' },
      { name: 'Закони на Кеплер', path: '/kepler' },
      { name: 'Орбити и скорости', path: '/orbits' },
    ],
  },
  {
    name: 'Светлина и наблюдения',
    path: '/astronomy/light',
    subtopics: [
      { name: 'Светлина и спектри', path: '/spectra' },
      { name: 'Телескопи', path: '/telescopes' },
      { name: 'Методи за наблюдение', path: '/observing-methods' },
    ],
  },
  {
    name: 'Слънчевата система',
    path: '/astronomy/solar-system',
    subtopics: [
      { name: 'Слънцето', path: '/sun' },
      { name: 'Слънчева активност', path: '/solar-activity' },
      { name: 'Планети от земен тип', path: '/terrestrial-planets' },
      { name: 'Газови гиганти', path: '/gas-giants' },
      { name: 'Малки тела', path: '/small-bodies' },
      { name: 'Комети и метеори', path: '/comets' },
      { name: 'Астероиди', path: '/asteroids' },
    ],
  },
  {
    name: 'Звездите',
    path: '/astronomy/stars',
    subtopics: [
      { name: 'Звезди', path: '/stars' },
      { name: 'HR диаграма', path: '/hr-diagram' },
      { name: 'Еволюция на звездите', path: '/evolution' },
      { name: 'Бели джуджета и черни дупки', path: '/compact-objects' },
      { name: 'Двойни звезди', path: '/binaries' },
      { name: 'Променливи звезди', path: '/variables' },
    ],
  },
  {
    name: 'Галактики и Вселената',
    path: '/astronomy/universe',
    subtopics: [
      { name: 'Разстояния', path: '/distances' },
      { name: 'Галактики', path: '/galaxies' },
      { name: 'Млечният път', path: '/milky-way' },
      { name: 'Големият взрив', path: '/big-bang' },
      { name: 'Разширяване на Вселената', path: '/expansion' },
      { name: 'Тъмна материя', path: '/dark-matter' },
      { name: 'Специална теория на относителността', path: '/relativity' },
    ],
  },
  {
    name: 'Живот във Вселената',
    path: '/astronomy/life',
    subtopics: [
      { name: 'Екзопланети', path: '/exoplanets' },
      { name: 'Астробиология', path: '/astrobiology' },
    ],
  },
];

/** „1 урок“, „5 урока“. */
export const lessonCount = (n: number) => `${n} ${n === 1 ? 'урок' : 'урока'}`;

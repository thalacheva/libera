// Отбелязва термините от речника в текста на уроците: <Term id="…">…</Term>.
//   node scripts/mark-terms.mjs [--write] [файлове…]   (по подразбиране – всички уроци)
// Без --write само показва кои споменавания би отбелязал.
// Във всеки урок се отбелязва само първото споменаване на термин, обяснен в ДРУГ урок,
// и само в обикновения текст (JSX), не в заглавия, <strong>, връзки, лаборатории, тестове и задачи.
// Термините с auto: false (много общи думи) се отбелязват само на ръка. Проверява и дали всички <Term id> са в речника.
import fs from 'fs';
import path from 'path';
import ts from 'typescript';

const args = process.argv.slice(2);
const write = args.includes('--write');
const only = args.filter(a => a !== '--write').map(f => path.normalize(f));

// ---------- речникът ----------
const dataSrc = fs.readFileSync('src/reference/glossaryData.ts', 'utf8');
const js = ts.transpileModule(dataSrc, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { TERMS } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));

// ---------- урок → файл (от маршрутите в App.tsx) ----------
const app = fs.readFileSync('src/App.tsx', 'utf8');
const lazyFile = new Map();
for (const m of app.matchAll(/const (\w+) = lazy\(\(\) => import\('\.\/([^']+)'\)/g)) lazyFile.set(m[1], `src/${m[2]}.tsx`);
const fileLesson = new Map();
const stack = [];
for (const line of app.split('\n')) {
  const leaf = /<Route path="([^"]+)" element={<(\w+) \/>} \/>/.exec(line);
  const open = /<Route path="([^"]+)">/.exec(line);
  if (leaf) {
    const file = lazyFile.get(leaf[2]);
    if (file) fileLesson.set(path.normalize(file), '/' + [...stack, leaf[1]].join('/'));
  } else if (open) stack.push(open[1]);
  else if (/<\/Route>/.test(line)) stack.pop();
}

const lessons = [...fileLesson].filter(([f, p]) => !p.startsWith('/reference') && !p.startsWith('/progress') && p !== '/astronomy/tonight' && p !== '/math');
const files = only.length ? lessons.filter(([f]) => only.includes(f)) : lessons;

// Споменавания в друг смисъл („съпротивление на въздуха“, „напрежение на Хъбъл“…) – не ги отбелязваме
const SKIP = {
  // „сто“ е числото, не СТО; Естер е име; община, тъкан, разтвор, ускорение, редица и равносилни са в общия смисъл
  'src/informatics/strings/StringMatching.tsx': ['wto'],
  'src/informatics/strings/CompGeometry.tsx': ['municipality', 'tissue', 'ester'],
  'src/informatics/limits/Automata.tsx': ['wto', 'combination'],
  'src/informatics/limits/TuringMachines.tsx': ['sequence', 'equivalent-transformations'],
  'src/informatics/limits/PvsNP.tsx': ['wto', 'proportion', 'acceleration', 'solution'],
  // графи: компоненти на граф, решетка от клетки, възли на мрежа, пирамидата е двоичната (не тялото), редица в общия смисъл
  'src/informatics/graphs/GraphBasics.tsx': ['sequence', 'dominance-hierarchy', 'pyramid', 'vector-components', 'standing-wave', 'diffraction-grating', 'even-function'],
  'src/informatics/graphs/GraphTraversal.tsx': ['vector-components', 'diffraction-grating', 'scale'],
  'src/informatics/graphs/ShortestPaths.tsx': ['diffraction-grating', 'standing-wave'],
  'src/informatics/graphs/SpanningTrees.tsx': ['wto', 'vector-components', 'pyramid', 'sequence', 'proportion'],
  'src/informatics/graphs/TopologicalSort.tsx': ['sequence', 'water-spring', 'pyramid', 'vector-components'],
  // географски меридиан, не небесният
  'src/geography/maps/Coordinates.tsx': ['celestial-meridian'],
  // меридианът на картата; увеличение на лицата; напречна проекция, не вълна
  'src/geography/maps/Projections.tsx': ['celestial-meridian', 'magnification', 'transverse-wave'],
  // изпъкнал склон, не многоъгълник
  'src/geography/maps/Topography.tsx': ['convex-polygon'],
  // разделителна способност на снимка, не на телескоп; буферна зона, не буферен разтвор; фотосинтезата е с връзка до урока
  'src/geography/maps/Gis.tsx': ['angular-resolution', 'buffer-solution', 'photosynthesis'],
  // пречупване на сеизмични вълни, не на светлина
  'src/geography/lithosphere/Interior.tsx': ['refraction'],
  // Средноатлантическият хребет е средноокеански хребет
  'src/geography/lithosphere/Plates.tsx': ['landform-ridge'],
  // напрежение в скалите; Каменните гъби; изригвания на вулкани, не на Слънцето
  'src/geography/lithosphere/Hazards.tsx': ['voltage', 'fungus', 'solar-flare'],
  // земни пирамиди, не геометричното тяло
  'src/geography/lithosphere/Landforms.tsx': ['pyramid'],
  // височина на Слънцето, не на триъгълник; температурната амплитуда е друг термин; радиационният, не калориметричният топлинен баланс
  'src/geography/atmosphere/HeatBalance.tsx': ['triangle-altitude', 'amplitude', 'heat-balance'],
  // устойчивост на въздуха, не на равновесие
  'src/geography/atmosphere/Moisture.tsx': ['stable-equilibrium'],
  // адаптация към климата, не биологична; оттокът на реките; топенето на ледниците
  'src/geography/atmosphere/ClimateChange.tsx': ['adaptation', 'edema', 'latent-heat-fusion'],
  // затихване на циклона, не на трептенията
  'src/geography/atmosphere/Weather.tsx': ['damping'],
  // мащабът на континент, не на картата; „котловини“ на налягането
  'src/geography/atmosphere/AirCirculation.tsx': ['scale', 'landform-basin'],
  // изпарение и топене в природата, не латентна топлина; снежната линия на ледника; „лещата“ сладка вода; „от порядъка на“
  'src/geography/hydrosphere/Rivers.tsx': ['latent-heat-vaporization', 'latent-heat-fusion'],
  'src/geography/hydrosphere/Groundwater.tsx': ['snow-line', 'lens', 'latent-heat-fusion', 'order-of-magnitude'],
  // морски утайки, не химична утайка; океанските хребети са средноокеански
  'src/geography/hydrosphere/Ocean.tsx': ['precipitate', 'landform-ridge'],
  // плодовитост на хората, не на почвата; демографска инерция; „пирамида“ е възрастовата
  'src/geography/population/Demography.tsx': ['fecundity', 'substitution-method', 'inertia', 'pyramid'],
  // държавна граница; затихването с разстоянието е отделен термин
  'src/geography/population/Migration.tsx': ['limit', 'damping'],
  // обхват на централното място; топлинният остров не е физичната топлина; „махала“ – селище, не махало; ускорен етап на урбанизацията; йерархия на градовете
  'src/geography/population/Cities.tsx': ['range', 'heat', 'simple-pendulum', 'acceleration', 'dominance-hierarchy', 'latent-heat-vaporization'],
  // мощност на централата е отделно понятие от физичната формула
  'src/geography/economy/Resources.tsx': ['power'],
  // социално неравенство, не математическо
  'src/geography/economy/Agriculture.tsx': ['inequality'],
  // икономически сектор, не кръгов сектор; топене на руда; социално неравенство
  'src/geography/economy/Industry.tsx': ['sector', 'latent-heat-fusion', 'inequality'],
  // възли на мрежата; пазарна конкуренция
  'src/geography/economy/Globalization.tsx': ['standing-wave', 'interspecific-competition'],
  // „речна артерия“, не кръвоносен съд
  'src/geography/regions/Europe.tsx': ['artery'],
  // икономическо неравенство между областите
  'src/geography/regions/BulgariaSociety.tsx': ['inequality'],
  // комбинации от битове, не съчетания от комбинаториката; обхват на числата
  'src/informatics/basics/BinaryNumbers.tsx': ['combination', 'range'],
  // решетка от пиксели; информационната ентропия, не термодинамичната; комбинация от клавиши
  'src/informatics/basics/InfoCoding.tsx': ['diffraction-grating', 'entropy', 'combination'],
  // „сто числа“; обхват на търсенето; нулите и единиците
  'src/informatics/sorting/FastSorts.tsx': ['wto'],
  // „сто милиона“; множеството като „черна кутия“; възли на дървото, не на стояща вълна
  'src/informatics/basics/Complexity.tsx': ['wto', 'black-box-model'],
  'src/informatics/sorting/SortingLimits.tsx': ['range', 'standing-wave'],
  // редици от битове/знаци; хоризонтал на дъската; „алчен избор“ не е алчното декодиране; възли на дървото; решетка от клетки; триене на знак
  'src/informatics/techniques/Backtracking.tsx': ['sequence', 'contour-line', 'greedy-decoding', 'standing-wave', 'wto', 'diffraction-grating', 'exponential-growth'],
  'src/informatics/techniques/DpClassics.tsx': ['sequence', 'diffraction-grating', 'greedy-decoding', 'friction', 'wto'],
  'src/informatics/techniques/DynamicProgramming.tsx': ['sequence', 'diffraction-grating', 'greedy-decoding', 'exponential-growth'],
  'src/informatics/techniques/Recursion.tsx': ['exponential-growth'],
  // редица от клетки/стъпки; пореден номер на байт; пирамидата като структура от данни; възли на дърво; честоти на знаци
  'src/informatics/structures/ArraysLists.tsx': ['sequence', 'atomic-number'],
  'src/informatics/structures/StackQueue.tsx': ['sequence'],
  'src/informatics/structures/HashTables.tsx': ['wto', 'sequence', 'black-box-model'],
  'src/informatics/structures/SearchTrees.tsx': ['pyramid', 'standing-wave'],
  'src/informatics/structures/HeapQueue.tsx': ['pyramid'],
  'src/informatics/structures/RangeQueries.tsx': ['wto', 'zero-of-function', 'pyramid', 'standing-wave', 'frequency'],
  'src/informatics/sorting/SearchAlgorithms.tsx': ['range', 'zero-of-function'],
  // инверсии в масив, не температурни; редици от стъпки
  'src/informatics/sorting/SimpleSorts.tsx': ['wto', 'temperature-inversion', 'sequence'],
  // „три в редица“ в морския шах
  'src/ai/history/ThinkingMachines.tsx': ['sequence'],
  // нулите на XOR, модата по експертните системи, „по подобие на“
  'src/ai/history/RulesVsLearning.tsx': ['zero-of-function', 'mode', 'similar-triangles'],
  // ускорение на обучението, неврон на мрежата, мащаб на моделите, сметка за ток, модата по дълбокото обучение, бутонът „покажи минимакс“
  'src/ai/history/DeepLearningEra.tsx': ['acceleration', 'neuron', 'scale', 'electric-current', 'mode', 'minimax'],
  // размерност на вектор, мащаб на признаците, решетка от точки, „сто пъти“, медиана на данни (отбелязана на ръка), заглавия на колони
  'src/ai/models/DataFeatures.tsx': ['dimensional-analysis', 'scale', 'diffraction-grating', 'wto', 'median-triangle', 'sepal', 'petal', 'dataset', 'machine-learning'],
  // „най-простата формула“, изкуствен неврон, меридиан на Земята, изригване на гейзер, име на урок в кавички, встъпителната кутия
  'src/ai/models/LinearRegression.tsx': ['empirical-formula', 'neuron', 'celestial-meridian', 'solar-flare', 'linear-function', 'national-park'],
  // име на урок в кавички, изкуствен неврон
  'src/ai/models/Classifiers.tsx': ['overfitting', 'neuron'],
  // встъпителната кутия, заглавие на колона, „сто дървета“
  'src/ai/models/DecisionTrees.tsx': ['myocardial-infarction', 'blood-pressure', 'entropy', 'wto'],
  // встъпителната кутия, пречупване на кривата, главни компоненти, „червена редица“ от галактики
  'src/ai/models/Clustering.tsx': ['white-dwarf', 'refraction', 'vector-components', 'sequence'],
  // „сто различни дълбочини“
  'src/ai/models/ModelEvaluation.tsx': ['wto'],
  // ентропията на информацията (отбелязана на ръка), „пропорционално“, средното и медианата в обобщението
  'src/ai/learning/LossFunction.tsx': ['entropy', 'proportion', 'arithmetic-mean', 'median-triangle'],
  // встъпителната кутия, заглавие на статия в кавички, обобщението
  'src/ai/learning/GradientDescent.tsx': ['fog', 'backpropagation', 'loss-landscape'],
  // изкуствени неврони, не нервни клетки (в „От неврон до мрежа“ първото споменаване е за истинския); „сто неврона“; дисперсия в статистиката; мащаб, магистрала, затихване и нормализиране в друг смисъл
  'src/ai/networks/DeepTraining.tsx': ['neuron', 'wto', 'dispersion', 'scale', 'motorway', 'damping', 'normalization-data', 'training-example', 'image-classification'],
  // изкуствен неврон; „кръстосана корелация“; рецептивното поле на мрежата (собствен термин receptive-field-ai); обобщението; мащаб
  'src/ai/networks/ConvNets.tsx': ['neuron', 'correlation', 'receptive-field', 'backpropagation', 'scale'],
  // встъпителната кутия; изкуствен неврон; рецептивното поле на мрежата; „малък мозък“ на гълъба; ансамбъл от модели, не от прогнози
  'src/ai/networks/ComputerVision.tsx': ['artificial-intelligence', 'neuron', 'receptive-field', 'cerebellum', 'ensemble-forecast'],
  // „сто и десет години“; изкуствен неврон; таблицата с преброяванията на буквите; несъвместими кодови таблици
  'src/ai/language/TextAsNumbers.tsx': ['wto', 'neuron', 'census', 'mutually-exclusive-events'],
  // „активност“ като измерение при Осгуд
  'src/ai/language/Embeddings.tsx': ['activity'],
  // затихване на паметта във веригата; размерност на вектора (собствен смисъл)
  'src/ai/language/Attention.tsx': ['damping', 'dimensional-analysis'],
  // встъпителната кутия; „логити“ са оценките (собствен термин logits), не логитът от класификацията; нормализиране по слой; мащаб
  'src/ai/language/TransformerLesson.tsx': ['artificial-intelligence', 'logit', 'normalization-data', 'scale'],
  // „сто и десет изречения“; семе на случайността и генератор на случайни числа, не семе на растение и електрически генератор
  'src/ai/language/TextGeneration.tsx': ['wto', 'seed', 'generator'],
  // пирамидата от кубчетата; фотосинтезата е само тема на примерния разговор; „сто милиона“
  'src/ai/language/Assistants.tsx': ['pyramid', 'photosynthesis', 'wto'],
  // зашумяване, не пренос на частици; генераторът в състезателна мрежа; семе на случайността; мащаб на числата; дисперсия и честоти в статистиката; „родословие“ на измислени художници
  'src/ai/beyond/ImageGeneration.tsx': ['diffusion', 'generator', 'seed', 'scale', 'dispersion', 'frequency', 'pedigree'],
  // „сто пъти“; лостът в кутията на Скинър; активност на невроните
  'src/ai/beyond/ReinforcementLearning.tsx': ['wto', 'lever', 'activity'],
  // „несигурна почва“; температура в софтмакса; калибриране на модел
  'src/ai/society/FailureModes.tsx': ['soil', 'temperature', 'wto', 'calibration-curve'],
  // суперпозиция и смущение между признаци, не вълни; изкуствен неврон; аблация на неврон, не на ледник; честота на признак; редици от ходове; „над сто“; „под микроскоп“ и мъгла в преносен смисъл
  'src/ai/society/Interpretability.tsx': ['superposition', 'interference', 'neuron', 'glacier-mass-balance', 'frequency', 'sequence', 'wto', 'microscope', 'fog'],
  // „сто“; подражание на глас; „струва ток“; изкуствен неврон
  'src/ai/society/SafetyFuture.tsx': ['wto', 'observational-learning', 'electric-current', 'neuron'],
  // встъпителната кутия, изкуствен неврон, обобщението
  'src/ai/learning/Backpropagation.tsx': ['neural-network', 'hidden-layer', 'neuron', 'chain-rule'],
  // диафрагмата на микроскопа, не дихателният мускул
  'src/biology/cell/Life.tsx': ['diaphragm'],
  // мицели от жлъчни соли, не мицел на гъбите
  'src/biology/physiology/Digestion.tsx': ['mycelium', 'activity'],
  // реабсорбция в капилярите и съпротивление на съдовете, не в нефрона и не електрично
  'src/biology/physiology/Circulation.tsx': ['tubular-reabsorption', 'resistance'],
  // увеличение на PCO₂, не на микроскопа
  'src/biology/physiology/Breathing.tsx': ['magnification'],
  // точка на кипене, синтез на продукт, плазмен ток през бъбрека
  'src/biology/physiology/Homeostasis.tsx': ['latent-heat-vaporization', 'nuclear-fusion', 'electric-current'],
  // нервният импулс, не импулсът в механиката; „непропорционални“ области на кората
  'src/biology/physiology/Nerves.tsx': ['momentum', 'proportion'],
  // СПИН, не спинът в квантовата физика; лимфните възли, не възлите на стоящата вълна
  'src/biology/physiology/Immunity.tsx': ['spin', 'standing-wave'],
  // яйчникът на цвета, не на животното
  'src/biology/plants/PlantGrowth.tsx': ['ovary-animal'],
  // „семената“ на галактиките, не на растенията
  // и полуживотът на свободните неутрони, не на хормон
  // звездни популации; времето за удвояване на масата на черна дупка
  'src/astronomy/MilkyWay.tsx': ['population'],
  'src/astronomy/Galaxies.tsx': ['doubling-time'],
  // екологичната пирамида, не геометричната
  'src/biology/ecology/Ecosystems.tsx': ['pyramid'],
  // увеличение на числеността, не на микроскопа
  'src/biology/ecology/Populations.tsx': ['magnification'],
  // активност на животното и честота на завоите, не химична активност и трептения
  'src/biology/ecology/Behaviour.tsx': ['activity', 'frequency'],
  'src/astronomy/BigBang.tsx': ['seed', 'biological-half-life'],
  // редици от клетки, не числова редица; ендодермата на корена, не зародишният лист
  'src/biology/plants/PlantTransport.tsx': ['sequence', 'germ-layers', 'electric-potential'],
  // колба с „тясно гърло“, не ефектът на тясното гърло
  'src/chemistry/quantities/Solutions.tsx': ['bottleneck-effect'],
  // честотите на алелите, не на трептенията
  'src/biology/evolution/Selection.tsx': ['frequency'],
  // възлите на дървото, не на стоящата вълна
  'src/biology/evolution/Phylogeny.tsx': ['standing-wave'],
  // устойчивост на антибиотици, не на равновесието
  'src/biology/evolution/Microbes.tsx': ['stable-equilibrium'],
  // хордата на хордовите, не на окръжността
  'src/biology/evolution/Classification.tsx': ['chord'],
  // топенето и кипенето като явления (не топлината им) и компонентите на смес
  'src/chemistry/structure/Substances.tsx': ['latent-heat-fusion', 'latent-heat-vaporization', 'vector-components'],
  // енергия на химичната връзка и резонансни структури, не ядрената енергия на връзката и резонансът
  // + кристалната решетка, не дифракционната
  'src/chemistry/structure/Bonding.tsx': ['binding-energy', 'resonance', 'diffraction-grating'],
  'src/chemistry/structure/AtomsTable.tsx': ['electric-charge'],
  // „количеството вещество“ в смисъл на маса, не на мол
  'src/astronomy/Gravitation.tsx': ['amount-of-substance'],
  'src/chemistry/structure/Molecules.tsx': ['latent-heat-fusion', 'latent-heat-vaporization', 'diffraction-grating'],
  'src/analysis/Derivatives.tsx': ['average-speed'],
  // кристалната решетка, не дифракционната
  'src/chemistry/reactions/ReactionEnergy.tsx': ['diffraction-grating'],
  // компонентите на буфера, не на вектор; „провежда слабо ток“
  'src/chemistry/reactions/AcidsBases.tsx': ['vector-components', 'electric-current'],
  // средната скорост на реакцията и синтезът на амоняк, не на движението и ядреният синтез
  'src/chemistry/reactions/Kinetics.tsx': ['average-speed', 'nuclear-fusion'],
  // „от порядъка на“ в разговорен смисъл
  'src/chemistry/reactions/Equilibrium.tsx': ['order-of-magnitude'],
  // редът на активност на металите, не радиоактивността
  'src/chemistry/inorganic/Metals.tsx': ['activity'],
  // синтезът на амоняк, не ядреният синтез
  'src/chemistry/inorganic/Nonmetals.tsx': ['nuclear-fusion'],
  // кипенето като явление, не топлината му
  'src/chemistry/inorganic/QualitativeAnalysis.tsx': ['latent-heat-vaporization'],
  // органичен синтез, кипене/топене като явления, „по-силна киселина“, „производни на амоняка“
  'src/chemistry/organic/FunctionalGroups.tsx': ['nuclear-fusion', 'latent-heat-vaporization', 'strong-acid', 'derivative'],
  // температура на топене/кипене и „дясната ръка“ като образ за хиралност
  'src/chemistry/organic/Biomolecules.tsx': ['latent-heat-fusion', 'latent-heat-vaporization', 'right-hand-rule'],
  // заместване на халоген (не методът), кипене и топене като явления
  'src/chemistry/organic/Hydrocarbons.tsx': ['substitution-method', 'latent-heat-vaporization', 'latent-heat-fusion'],
  // „комбинации“ на условия, химично заместване и синтез на лекарства
  'src/chemistry/organic/Mechanisms.tsx': ['combination', 'substitution-method', 'nuclear-fusion'],
  // „степен на окисление“, не самото окисление
  'src/chemistry/inorganic/CompoundClasses.tsx': ['oxidation'],
  // ядрен магнитен резонанс и ppm на честотата в ЯМР, не механичният резонанс и концентрацията
  'src/chemistry/world/Spectroscopy.tsx': ['resonance', 'ppm'],
  // медицинският ЯМР томограф, не спектроскопията
  'src/physics/electricity/DirectCurrent.tsx': ['nmr-spectroscopy'],
  'src/physics/electricity/MagneticField.tsx': ['nmr-spectroscopy'],
  // законът на Фарадей за електролизата, не за индукцията
  'src/chemistry/reactions/Redox.tsx': ['electromagnetic-induction'],
  // анод и катод на вакуумна фотоклетка, не на електролизна вана
  'src/physics/modern/Photons.tsx': ['anode', 'cathode'],
  // заместване на x в израза и „увеличение“ на графиката, не методът за системи и оптичното увеличение
  'src/analysis/Limits.tsx': ['substitution-method', 'magnification'],
  // лупа и увеличение върху числовата ос, не оптичните
  'src/numbers/NumberSets.tsx': ['magnifier', 'magnification'],
  // хипотезата за пчелната пита е математическа хипотеза (твърдение без доказателство), не научната
  'src/geometry/Polygons.tsx': ['hypothesis'],
  // синтез на белтъци, опит „импулс и гонене“, нуклеинови киселини
  'src/biology/cell/Structure.tsx': ['nuclear-fusion', 'momentum', 'acid', 'atomic-nucleus'],
  // „неполярни молекули“ – обратното на термина
  'src/biology/cell/Membrane.tsx': ['polar-molecule'],
  // „спектър на действие“ е биологичното понятие; „верига от преносители“ на електрони, не мембранни белтъци
  'src/biology/energy/Photosynthesis.tsx': ['spectrum', 'carrier-protein'],
  // „синтез“ на молекули; „ускорение“ на реакцията от ензима; полуразпадане на реакция без ензим
  'src/biology/energy/Enzymes.tsx': ['nuclear-fusion', 'acceleration', 'half-life'],
  'src/biology/energy/Respiration.tsx': ['nuclear-fusion'],
  // „полимеразна верижна реакция“, „устойчивост на антибиотик“, „редица страни“, „честота на местата за рязане“, „логаритмичен мащаб“
  'src/biology/genetics/Biotech.tsx': ['chain-reaction', 'stable-equilibrium', 'sequence', 'frequency', 'scale'],
  // матрична верига на ДНК; решетка на Пънет; хромозомна аномалия
  'src/biology/genetics/Dna.tsx': ['matrix'],
  'src/biology/genetics/Mendel.tsx': ['diffraction-grating'],
  'src/biology/genetics/HumanGenetics.tsx': ['water-anomaly'],
  'src/physics/mechanics/PlaneMotion.tsx': ['resistance'],
  'src/physics/mechanics/StaticsFluids.tsx': ['solar-corona'],
  'src/physics/waves/Oscillations.tsx': ['resistance'],
  'src/physics/waves/Waves.tsx': ['momentum'],
  'src/physics/optics/WaveOptics.tsx': ['refraction'],
  'src/geometry/Vectors.tsx': ['combination'],
  'src/probability/Probability.tsx': ['frequency', 'median-triangle'],
  // „момент на импулса“, неравенството на Бел, квантовите суперпозиция и амплитуди
  'src/physics/modern/Uncertainty.tsx': ['amplitude'],
  // тунелният микроскоп, не оптичният
  'src/physics/modern/ParticleInBox.tsx': ['microscope'],
  'src/physics/modern/QuantumAtom.tsx': ['momentum', 'superposition', 'inequality', 'amplitude'],
  'src/astronomy/SolarEclipses.tsx': ['activity'],
  'src/astronomy/Orbits.tsx': ['momentum'],
  'src/astronomy/Telescopes.tsx': ['magnification'],
  'src/astronomy/SolarActivity.tsx': ['activity'],
  // орбитален резонанс, не резонанс при трептенията
  'src/astronomy/RockyPlanets.tsx': ['resonance'],
  'src/astronomy/GasGiants.tsx': ['resonance'],
  'src/astronomy/SmallBodies.tsx': ['resonance'],
  'src/astronomy/Asteroids.tsx': ['resonance'],
  // желязната „матрица“ на метеорита, ПЗС матриците на камерите
  'src/astronomy/Comets.tsx': ['matrix'],
  'src/astronomy/ObservingMethods.tsx': ['matrix'],
  'src/astronomy/CosmicDistances.tsx': ['voltage'],
  'src/astronomy/CosmicExpansion.tsx': ['voltage'],
  'src/astronomy/DarkMatter.tsx': ['coma'],
};

// ---------- търсене ----------
const SKIP_TAGS = new Set([
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'a', 'Link', 'Term', 'button', 'code', 'svg', 'text', 'tspan', 'title',
  'Quiz', 'Task', 'TaskBoard', 'TaskLevel', 'WordProblems', 'Trainer', 'Theorem',
]);
const L = '[\\p{L}\\p{N}]';
const patterns = TERMS.filter(t => t.auto !== false).flatMap(t =>
  (t.forms.length ? t.forms : [t.term.toLowerCase()]).map(form => ({
    t,
    re: new RegExp(`(?<!${L})${form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}(?!${L})`, 'giu'),
  }))
);

const tagName = n => (ts.isJsxElement(n) ? n.openingElement.tagName.getText() : null);

// JSX маха интервал, който е в края на ред преди елемент или в началото на ред след него:
// „от\n<Term>фотосферата</Term>“ се показва като „отфотосферата“. Там слагаме {' '}.
function lostSpaces(src, file) {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const at = [];
  const visit = n => {
    if (tagName(n) === 'Term') {
      const kids = n.parent.children ?? [];
      const i = kids.indexOf(n);
      const [prev, next] = [kids[i - 1], kids[i + 1]];
      if (prev && ts.isJsxText(prev) && /\S[ \t]*\n\s*$/.test(prev.text)) at.push(prev.end - /[ \t]*\n\s*$/.exec(prev.text)[0].length);
      if (next && ts.isJsxText(next) && /^\s*\n\s*\S/.test(next.text)) at.push(n.end);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return at;
}

let total = 0;
for (const [file, lesson] of files) {
  let src = fs.readFileSync(file, 'utf8');
  // вече отбелязаните термини не се отбелязват втори път
  const marked = new Set([...src.matchAll(/<Term id="([^"]+)"/g)].map(m => m[1]));
  for (const id of SKIP[file] ?? []) marked.add(id);
  for (const id of marked) if (!TERMS.some(t => t.id === id)) console.log(`!! ${file}: няма термин „${id}“ в речника`);
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const texts = [];
  const visit = (n, skip) => {
    const tag = tagName(n);
    const s = skip || (tag && (SKIP_TAGS.has(tag) || /Lab$/.test(tag)));
    if (ts.isJsxText(n) && !s) texts.push(n);
    ts.forEachChild(n, c => visit(c, s));
  };
  visit(sf, false);

  // първото споменаване на всеки термин (в реда на текста)
  const found = new Map();
  const own = [];
  for (const node of texts) {
    const start = node.getStart(sf);
    const text = src.slice(start, node.end);
    for (const { t, re } of patterns) {
      for (const m of text.matchAll(re)) {
        const at = start + m.index;
        const hit = { t, at, end: at + m[0].length, text: m[0] };
        // термините от самия урок не се отбелязват, но пазят думите си: „показател на пречупване“ не става „показател“
        if (t.lesson === lesson) own.push(hit);
        else if (!marked.has(t.id)) found.set(t.id, [...(found.get(t.id) ?? []), hit]);
      }
    }
  }
  const covered = h => own.some(o => o.at <= h.at && h.end <= o.end && o.end - o.at > h.end - h.at);
  // първото незакрито споменаване; при застъпване – по-дългото
  const picks = [...found.values()]
    .map(hits => hits.filter(h => !covered(h)).sort((a, b) => a.at - b.at)[0])
    .filter(Boolean)
    .sort((a, b) => a.at - b.at || b.end - a.end);
  const chosen = [];
  for (const p of picks) if (!chosen.length || p.at >= chosen.at(-1).end) chosen.push(p);
  total += chosen.length;
  if (chosen.length) {
    console.log(`\n${file} (${lesson}) – ${chosen.length}`);
    for (const c of chosen) {
      const line = src.slice(0, c.at).split('\n').length;
      const ctx = `${src.slice(Math.max(0, c.at - 35), c.at)}[${c.text}]${src.slice(c.end, c.end + 25)}`.replace(/\s+/g, ' ');
      console.log(`  ${String(line).padStart(4)}  ${c.t.id.padEnd(26)} ${ctx}`);
    }
  }
  if (write && chosen.length) {
    for (const c of [...chosen].reverse()) {
      src = `${src.slice(0, c.at)}<Term id="${c.t.id}">${src.slice(c.at, c.end)}</Term>${src.slice(c.end)}`;
    }
    if (!/^import Term from '~\/Term';/m.test(src)) {
      const imports = [...src.matchAll(/^import [^;]+;$/gms)];
      const last = imports.at(-1);
      const pos = last.index + last[0].length;
      src = `${src.slice(0, pos)}\nimport Term from '~/Term';${src.slice(pos)}`;
    }
  }
  const spaces = lostSpaces(src, file);
  if (spaces.length) {
    console.log(`\n${file}: ${spaces.length} изгубени интервала около <Term>${write ? ' – оправени' : ''}`);
    for (const a of spaces) console.log(`  ${String(src.slice(0, a).split('\n').length).padStart(4)}  …${src.slice(Math.max(0, a - 30), a + 30).replace(/\s+/g, ' ')}…`);
    if (write) for (const a of [...spaces].sort((x, y) => y - x)) src = `${src.slice(0, a)}{' '}${src.slice(a)}`;
  }
  if (write && (chosen.length || spaces.length)) fs.writeFileSync(file, src);
}
console.log(`\n${total} споменавания в ${files.length} урока${write ? ' – записани' : ''}`);

import {Menu, X} from 'lucide-react';
import {lazy, Suspense, useEffect, useState} from 'react';
import {Navigate, Route, Routes} from 'react-router-dom';
import {OLD_ASTRONOMY_PATHS} from './progress';
import Seo from '~/Seo';
import DevBanner from './DevBanner';
import SidebarMenu from '~/SidebarMenu';

// Всеки урок се зарежда отделно, едва когато се отвори.
const Home = lazy(() => import('./Home').then(m => ({default: m.Home})));
const NotFound = lazy(() => import('./NotFound').then(m => ({default: m.NotFound})));
const SectionHome = lazy(() => import('./SectionHome').then(m => ({default: m.SectionHome})));
const Fractions = lazy(() => import('./algebra/Fractions').then(m => ({default: m.Fractions})));
const Inequalities = lazy(() => import('./algebra/Inequalities').then(m => ({default: m.Inequalities})));
const LinearEquations = lazy(() => import('./algebra/LinearEquations').then(m => ({default: m.LinearEquations})));
const Logarithms = lazy(() => import('./algebra/Logarithms').then(m => ({default: m.Logarithms})));
const Powers = lazy(() => import('./algebra/Powers').then(m => ({default: m.Powers})));
const QuadraticEquations = lazy(() => import('./algebra/QuadraticEquations').then(m => ({default: m.QuadraticEquations})));
const Sequences = lazy(() => import('./algebra/Sequences').then(m => ({default: m.Sequences})));
const SystemsOfEquations = lazy(() => import('./algebra/SystemsOfEquations').then(m => ({default: m.SystemsOfEquations})));
const FunctionGraph = lazy(() => import('./functions/FunctionGraph').then(m => ({default: m.FunctionGraph})));
const LinearFunctions = lazy(() => import('./functions/LinearFunctions').then(m => ({default: m.LinearFunctions})));
const QuadraticFunctions = lazy(() => import('./functions/QuadraticFunctions').then(m => ({default: m.QuadraticFunctions})));
const Limits = lazy(() => import('./analysis/Limits').then(m => ({default: m.Limits})));
const Matrices = lazy(() => import('./algebra/Matrices').then(m => ({default: m.Matrices})));
const OlympiadInequalities = lazy(() => import('./algebra/OlympiadInequalities').then(m => ({default: m.OlympiadInequalities})));
const Derivatives = lazy(() => import('./analysis/Derivatives').then(m => ({default: m.Derivatives})));
const Integrals = lazy(() => import('./analysis/Integrals').then(m => ({default: m.Integrals})));
const DifferentialEquations = lazy(() => import('./analysis/DifferentialEquations').then(m => ({default: m.DifferentialEquations})));
const ComplexNumbers = lazy(() => import('./algebra/ComplexNumbers').then(m => ({default: m.ComplexNumbers})));
const Addition = lazy(() => import('./arithmetic/Addition').then(m => ({default: m.Addition})));
const Subtraction = lazy(() => import('./arithmetic/Subtraction').then(m => ({default: m.Subtraction})));
const Multiplication = lazy(() => import('./arithmetic/Multiplication').then(m => ({default: m.Multiplication})));
const ArithmeticDivision = lazy(() => import('./arithmetic/Division').then(m => ({default: m.Division})));
const Mixed = lazy(() => import('./arithmetic/Mixed').then(m => ({default: m.Mixed})));
const NumberSets = lazy(() => import('./numbers/NumberSets').then(m => ({default: m.NumberSets})));
const Divisibility = lazy(() => import('./numbers/Divisibility').then(m => ({default: m.Divisibility})));
const Gcd = lazy(() => import('./numbers/Gcd').then(m => ({default: m.Gcd})));
const PlaneMotion = lazy(() => import('./physics/mechanics/PlaneMotion').then(m => ({default: m.PlaneMotion})));
const Newton = lazy(() => import('./physics/mechanics/Newton').then(m => ({default: m.Newton})));
const Energy = lazy(() => import('./physics/mechanics/Energy').then(m => ({default: m.Energy})));
const Momentum = lazy(() => import('./physics/mechanics/Momentum').then(m => ({default: m.Momentum})));
const Rotation = lazy(() => import('./physics/mechanics/Rotation').then(m => ({default: m.Rotation})));
const StaticsFluids = lazy(() => import('./physics/mechanics/StaticsFluids').then(m => ({default: m.StaticsFluids})));
const Oscillations = lazy(() => import('./physics/waves/Oscillations').then(m => ({default: m.Oscillations})));
const Waves = lazy(() => import('./physics/waves/Waves').then(m => ({default: m.Waves})));
const Sound = lazy(() => import('./physics/waves/Sound').then(m => ({default: m.Sound})));
const Temperature = lazy(() => import('./physics/heat/Temperature').then(m => ({default: m.Temperature})));
const IdealGas = lazy(() => import('./physics/heat/IdealGas').then(m => ({default: m.IdealGas})));
const Thermodynamics = lazy(() => import('./physics/heat/Thermodynamics').then(m => ({default: m.Thermodynamics})));
const Electrostatics = lazy(() => import('./physics/electricity/Electrostatics').then(m => ({default: m.Electrostatics})));
const Capacitors = lazy(() => import('./physics/electricity/Capacitors').then(m => ({default: m.Capacitors})));
const DirectCurrent = lazy(() => import('./physics/electricity/DirectCurrent').then(m => ({default: m.DirectCurrent})));
const MagneticField = lazy(() => import('./physics/electricity/MagneticField').then(m => ({default: m.MagneticField})));
const Induction = lazy(() => import('./physics/electricity/Induction').then(m => ({default: m.Induction})));
const AcEmWaves = lazy(() => import('./physics/electricity/AcEmWaves').then(m => ({default: m.AcEmWaves})));
const ReflectionRefraction = lazy(() => import('./physics/optics/ReflectionRefraction').then(m => ({default: m.ReflectionRefraction})));
const Lenses = lazy(() => import('./physics/optics/Lenses').then(m => ({default: m.Lenses})));
const WaveOptics = lazy(() => import('./physics/optics/WaveOptics').then(m => ({default: m.WaveOptics})));
const Photons = lazy(() => import('./physics/modern/Photons').then(m => ({default: m.Photons})));
const Atom = lazy(() => import('./physics/modern/Atom').then(m => ({default: m.Atom})));
const Nucleus = lazy(() => import('./physics/modern/Nucleus').then(m => ({default: m.Nucleus})));
const Uncertainty = lazy(() => import('./physics/modern/Uncertainty').then(m => ({default: m.Uncertainty})));
const ParticleInBox = lazy(() => import('./physics/modern/ParticleInBox').then(m => ({default: m.ParticleInBox})));
const QuantumAtom = lazy(() => import('./physics/modern/QuantumAtom').then(m => ({default: m.QuantumAtom})));
const LinearMotion = lazy(() => import('./physics/mechanics/LinearMotion').then(m => ({default: m.LinearMotion})));
const AtomsTable = lazy(() => import('./chemistry/structure/AtomsTable').then(m => ({default: m.AtomsTable})));
const Bonding = lazy(() => import('./chemistry/structure/Bonding').then(m => ({default: m.Bonding})));
const Molecules = lazy(() => import('./chemistry/structure/Molecules').then(m => ({default: m.Molecules})));
const Mole = lazy(() => import('./chemistry/quantities/Mole').then(m => ({default: m.Mole})));
const Stoichiometry = lazy(() => import('./chemistry/quantities/Stoichiometry').then(m => ({default: m.Stoichiometry})));
const Solutions = lazy(() => import('./chemistry/quantities/Solutions').then(m => ({default: m.Solutions})));
const Gases = lazy(() => import('./chemistry/quantities/Gases').then(m => ({default: m.Gases})));
const ReactionEnergy = lazy(() => import('./chemistry/reactions/ReactionEnergy').then(m => ({default: m.ReactionEnergy})));
const Kinetics = lazy(() => import('./chemistry/reactions/Kinetics').then(m => ({default: m.Kinetics})));
const Equilibrium = lazy(() => import('./chemistry/reactions/Equilibrium').then(m => ({default: m.Equilibrium})));
const AcidsBases = lazy(() => import('./chemistry/reactions/AcidsBases').then(m => ({default: m.AcidsBases})));
const Redox = lazy(() => import('./chemistry/reactions/Redox').then(m => ({default: m.Redox})));
const Metals = lazy(() => import('./chemistry/inorganic/Metals').then(m => ({default: m.Metals})));
const Nonmetals = lazy(() => import('./chemistry/inorganic/Nonmetals').then(m => ({default: m.Nonmetals})));
const CompoundClasses = lazy(() => import('./chemistry/inorganic/CompoundClasses').then(m => ({default: m.CompoundClasses})));
const QualitativeAnalysis = lazy(() => import('./chemistry/inorganic/QualitativeAnalysis').then(m => ({default: m.QualitativeAnalysis})));
const Hydrocarbons = lazy(() => import('./chemistry/organic/Hydrocarbons').then(m => ({default: m.Hydrocarbons})));
const FunctionalGroups = lazy(() => import('./chemistry/organic/FunctionalGroups').then(m => ({default: m.FunctionalGroups})));
const Mechanisms = lazy(() => import('./chemistry/organic/Mechanisms').then(m => ({default: m.Mechanisms})));
const Polymers = lazy(() => import('./chemistry/organic/Polymers').then(m => ({default: m.Polymers})));
const Biomolecules = lazy(() => import('./chemistry/organic/Biomolecules').then(m => ({default: m.Biomolecules})));
const NuclearChemistry = lazy(() => import('./chemistry/world/NuclearChemistry').then(m => ({default: m.NuclearChemistry})));
const Environment = lazy(() => import('./chemistry/world/Environment').then(m => ({default: m.Environment})));
const Spectroscopy = lazy(() => import('./chemistry/world/Spectroscopy').then(m => ({default: m.Spectroscopy})));
const Substances = lazy(() => import('./chemistry/structure/Substances').then(m => ({default: m.Substances})));
const Structure = lazy(() => import('./biology/cell/Structure').then(m => ({default: m.Structure})));
const Membrane = lazy(() => import('./biology/cell/Membrane').then(m => ({default: m.Membrane})));
const Division = lazy(() => import('./biology/cell/Division').then(m => ({default: m.Division})));
const Life = lazy(() => import('./biology/cell/Life').then(m => ({default: m.Life})));
const Enzymes = lazy(() => import('./biology/energy/Enzymes').then(m => ({default: m.Enzymes})));
const Respiration = lazy(() => import('./biology/energy/Respiration').then(m => ({default: m.Respiration})));
const Photosynthesis = lazy(() => import('./biology/energy/Photosynthesis').then(m => ({default: m.Photosynthesis})));
const Dna = lazy(() => import('./biology/genetics/Dna').then(m => ({default: m.Dna})));
const Mendel = lazy(() => import('./biology/genetics/Mendel').then(m => ({default: m.Mendel})));
const HumanGenetics = lazy(() => import('./biology/genetics/HumanGenetics').then(m => ({default: m.HumanGenetics})));
const Biotech = lazy(() => import('./biology/genetics/Biotech').then(m => ({default: m.Biotech})));
const Selection = lazy(() => import('./biology/evolution/Selection').then(m => ({default: m.Selection})));
const Phylogeny = lazy(() => import('./biology/evolution/Phylogeny').then(m => ({default: m.Phylogeny})));
const Microbes = lazy(() => import('./biology/evolution/Microbes').then(m => ({default: m.Microbes})));
const Classification = lazy(() => import('./biology/evolution/Classification').then(m => ({default: m.Classification})));
const PlantTransport = lazy(() => import('./biology/plants/PlantTransport').then(m => ({default: m.PlantTransport})));
const PlantGrowth = lazy(() => import('./biology/plants/PlantGrowth').then(m => ({default: m.PlantGrowth})));
const Digestion = lazy(() => import('./biology/physiology/Digestion').then(m => ({default: m.Digestion})));
const Circulation = lazy(() => import('./biology/physiology/Circulation').then(m => ({default: m.Circulation})));
const Breathing = lazy(() => import('./biology/physiology/Breathing').then(m => ({default: m.Breathing})));
const Homeostasis = lazy(() => import('./biology/physiology/Homeostasis').then(m => ({default: m.Homeostasis})));
const Nerves = lazy(() => import('./biology/physiology/Nerves').then(m => ({default: m.Nerves})));
const Hormones = lazy(() => import('./biology/physiology/Hormones').then(m => ({default: m.Hormones})));
const Immunity = lazy(() => import('./biology/physiology/Immunity').then(m => ({default: m.Immunity})));
const Reproduction = lazy(() => import('./biology/physiology/Reproduction').then(m => ({default: m.Reproduction})));
const Ecosystems = lazy(() => import('./biology/ecology/Ecosystems').then(m => ({default: m.Ecosystems})));
const Populations = lazy(() => import('./biology/ecology/Populations').then(m => ({default: m.Populations})));
const Biodiversity = lazy(() => import('./biology/ecology/Biodiversity').then(m => ({default: m.Biodiversity})));
const Behaviour = lazy(() => import('./biology/ecology/Behaviour').then(m => ({default: m.Behaviour})));
const Coordinates = lazy(() => import('./geography/maps/Coordinates').then(m => ({default: m.Coordinates})));
const Projections = lazy(() => import('./geography/maps/Projections').then(m => ({default: m.Projections})));
const Topography = lazy(() => import('./geography/maps/Topography').then(m => ({default: m.Topography})));
const Gis = lazy(() => import('./geography/maps/Gis').then(m => ({default: m.Gis})));
const Interior = lazy(() => import('./geography/lithosphere/Interior').then(m => ({default: m.Interior})));
const Plates = lazy(() => import('./geography/lithosphere/Plates').then(m => ({default: m.Plates})));
const Hazards = lazy(() => import('./geography/lithosphere/Hazards').then(m => ({default: m.Hazards})));
const Landforms = lazy(() => import('./geography/lithosphere/Landforms').then(m => ({default: m.Landforms})));
const HeatBalance = lazy(() => import('./geography/atmosphere/HeatBalance').then(m => ({default: m.HeatBalance})));
const Moisture = lazy(() => import('./geography/atmosphere/Moisture').then(m => ({default: m.Moisture})));
const AirCirculation = lazy(() => import('./geography/atmosphere/AirCirculation').then(m => ({default: m.AirCirculation})));
const Weather = lazy(() => import('./geography/atmosphere/Weather').then(m => ({default: m.Weather})));
const Climate = lazy(() => import('./geography/atmosphere/Climate').then(m => ({default: m.Climate})));
const ClimateChange = lazy(() => import('./geography/atmosphere/ClimateChange').then(m => ({default: m.ClimateChange})));
const Ocean = lazy(() => import('./geography/hydrosphere/Ocean').then(m => ({default: m.Ocean})));
const Rivers = lazy(() => import('./geography/hydrosphere/Rivers').then(m => ({default: m.Rivers})));
const Groundwater = lazy(() => import('./geography/hydrosphere/Groundwater').then(m => ({default: m.Groundwater})));
const Biomes = lazy(() => import('./geography/hydrosphere/Biomes').then(m => ({default: m.Biomes})));
const Demography = lazy(() => import('./geography/population/Demography').then(m => ({default: m.Demography})));
const Migration = lazy(() => import('./geography/population/Migration').then(m => ({default: m.Migration})));
const Cities = lazy(() => import('./geography/population/Cities').then(m => ({default: m.Cities})));
const Resources = lazy(() => import('./geography/economy/Resources').then(m => ({default: m.Resources})));
const Agriculture = lazy(() => import('./geography/economy/Agriculture').then(m => ({default: m.Agriculture})));
const Industry = lazy(() => import('./geography/economy/Industry').then(m => ({default: m.Industry})));
const Globalization = lazy(() => import('./geography/economy/Globalization').then(m => ({default: m.Globalization})));
const PoliticalMap = lazy(() => import('./geography/regions/PoliticalMap').then(m => ({default: m.PoliticalMap})));
const Europe = lazy(() => import('./geography/regions/Europe').then(m => ({default: m.Europe})));
const BulgariaNature = lazy(() => import('./geography/regions/BulgariaNature').then(m => ({default: m.BulgariaNature})));
const BulgariaSociety = lazy(() => import('./geography/regions/BulgariaSociety').then(m => ({default: m.BulgariaSociety})));
const BinaryNumbers = lazy(() => import('./informatics/basics/BinaryNumbers').then(m => ({default: m.BinaryNumbers})));
const InfoCoding = lazy(() => import('./informatics/basics/InfoCoding').then(m => ({default: m.InfoCoding})));
const WhatIsAlgorithm = lazy(() => import('./informatics/basics/WhatIsAlgorithm').then(m => ({default: m.WhatIsAlgorithm})));
const Complexity = lazy(() => import('./informatics/basics/Complexity').then(m => ({default: m.Complexity})));
const SearchAlgorithms = lazy(() => import('./informatics/sorting/SearchAlgorithms').then(m => ({default: m.SearchAlgorithms})));
const SimpleSorts = lazy(() => import('./informatics/sorting/SimpleSorts').then(m => ({default: m.SimpleSorts})));
const FastSorts = lazy(() => import('./informatics/sorting/FastSorts').then(m => ({default: m.FastSorts})));
const SortingLimits = lazy(() => import('./informatics/sorting/SortingLimits').then(m => ({default: m.SortingLimits})));
const Recursion = lazy(() => import('./informatics/techniques/Recursion').then(m => ({default: m.Recursion})));
const Backtracking = lazy(() => import('./informatics/techniques/Backtracking').then(m => ({default: m.Backtracking})));
const GreedyAlgorithms = lazy(() => import('./informatics/techniques/GreedyAlgorithms').then(m => ({default: m.GreedyAlgorithms})));
const DynamicProgramming = lazy(() => import('./informatics/techniques/DynamicProgramming').then(m => ({default: m.DynamicProgramming})));
const DpClassics = lazy(() => import('./informatics/techniques/DpClassics').then(m => ({default: m.DpClassics})));
const ArraysLists = lazy(() => import('./informatics/structures/ArraysLists').then(m => ({default: m.ArraysLists})));
const StackQueue = lazy(() => import('./informatics/structures/StackQueue').then(m => ({default: m.StackQueue})));
const HashTables = lazy(() => import('./informatics/structures/HashTables').then(m => ({default: m.HashTables})));
const SearchTrees = lazy(() => import('./informatics/structures/SearchTrees').then(m => ({default: m.SearchTrees})));
const HeapQueue = lazy(() => import('./informatics/structures/HeapQueue').then(m => ({default: m.HeapQueue})));
const RangeQueries = lazy(() => import('./informatics/structures/RangeQueries').then(m => ({default: m.RangeQueries})));
const GraphBasics = lazy(() => import('./informatics/graphs/GraphBasics').then(m => ({default: m.GraphBasics})));
const GraphTraversal = lazy(() => import('./informatics/graphs/GraphTraversal').then(m => ({default: m.GraphTraversal})));
const ShortestPaths = lazy(() => import('./informatics/graphs/ShortestPaths').then(m => ({default: m.ShortestPaths})));
const SpanningTrees = lazy(() => import('./informatics/graphs/SpanningTrees').then(m => ({default: m.SpanningTrees})));
const TopologicalSort = lazy(() => import('./informatics/graphs/TopologicalSort').then(m => ({default: m.TopologicalSort})));
const StringMatching = lazy(() => import('./informatics/strings/StringMatching').then(m => ({default: m.StringMatching})));
const CompGeometry = lazy(() => import('./informatics/strings/CompGeometry').then(m => ({default: m.CompGeometry})));
const Automata = lazy(() => import('./informatics/limits/Automata').then(m => ({default: m.Automata})));
const TuringMachines = lazy(() => import('./informatics/limits/TuringMachines').then(m => ({default: m.TuringMachines})));
const PvsNP = lazy(() => import('./informatics/limits/PvsNP').then(m => ({default: m.PvsNP})));
const ThinkingMachines = lazy(() => import('./ai/history/ThinkingMachines').then(m => ({default: m.ThinkingMachines})));
const RulesVsLearning = lazy(() => import('./ai/history/RulesVsLearning').then(m => ({default: m.RulesVsLearning})));
const DeepLearningEra = lazy(() => import('./ai/history/DeepLearningEra').then(m => ({default: m.DeepLearningEra})));
const DataFeatures = lazy(() => import('./ai/models/DataFeatures').then(m => ({default: m.DataFeatures})));
const LinearRegression = lazy(() => import('./ai/models/LinearRegression').then(m => ({default: m.LinearRegression})));
const Classifiers = lazy(() => import('./ai/models/Classifiers').then(m => ({default: m.Classifiers})));
const DecisionTrees = lazy(() => import('./ai/models/DecisionTrees').then(m => ({default: m.DecisionTrees})));
const Clustering = lazy(() => import('./ai/models/Clustering').then(m => ({default: m.Clustering})));
const ModelEvaluation = lazy(() => import('./ai/models/ModelEvaluation').then(m => ({default: m.ModelEvaluation})));
const LossFunction = lazy(() => import('./ai/learning/LossFunction').then(m => ({default: m.LossFunction})));
const GradientDescent = lazy(() => import('./ai/learning/GradientDescent').then(m => ({default: m.GradientDescent})));
const Backpropagation = lazy(() => import('./ai/learning/Backpropagation').then(m => ({default: m.Backpropagation})));
const NeuronToNetwork = lazy(() => import('./ai/networks/NeuronToNetwork').then(m => ({default: m.NeuronToNetwork})));
const DeepTraining = lazy(() => import('./ai/networks/DeepTraining').then(m => ({default: m.DeepTraining})));
const ConvNets = lazy(() => import('./ai/networks/ConvNets').then(m => ({default: m.ConvNets})));
const ComputerVision = lazy(() => import('./ai/networks/ComputerVision').then(m => ({default: m.ComputerVision})));
const TextAsNumbers = lazy(() => import('./ai/language/TextAsNumbers').then(m => ({default: m.TextAsNumbers})));
const Embeddings = lazy(() => import('./ai/language/Embeddings').then(m => ({default: m.Embeddings})));
const Attention = lazy(() => import('./ai/language/Attention').then(m => ({default: m.Attention})));
const TransformerLesson = lazy(() => import('./ai/language/TransformerLesson').then(m => ({default: m.TransformerLesson})));
const TextGeneration = lazy(() => import('./ai/language/TextGeneration').then(m => ({default: m.TextGeneration})));
const Assistants = lazy(() => import('./ai/language/Assistants').then(m => ({default: m.Assistants})));
const ImageGeneration = lazy(() => import('./ai/beyond/ImageGeneration').then(m => ({default: m.ImageGeneration})));
const ReinforcementLearning = lazy(() => import('./ai/beyond/ReinforcementLearning').then(m => ({default: m.ReinforcementLearning})));
const FailureModes = lazy(() => import('./ai/society/FailureModes').then(m => ({default: m.FailureModes})));
const Interpretability = lazy(() => import('./ai/society/Interpretability').then(m => ({default: m.Interpretability})));
const SafetyFuture = lazy(() => import('./ai/society/SafetyFuture').then(m => ({default: m.SafetyFuture})));
const Units = lazy(() => import('./physics/mechanics/Units').then(m => ({default: m.Units})));
const Modular = lazy(() => import('./numbers/Modular').then(m => ({default: m.Modular})));
const MyProgress = lazy(() => import('./MyProgress').then(m => ({default: m.MyProgress})));
const Circle = lazy(() => import('./geometry/Circle').then(m => ({default: m.Circle})));
const Polygons = lazy(() => import('./geometry/Polygons').then(m => ({default: m.Polygons})));
const Quadrangle = lazy(() => import('./geometry/Quadrangle').then(m => ({default: m.Quadrangle})));
const Similarity = lazy(() => import('./geometry/Similarity').then(m => ({default: m.Similarity})));
const Solids = lazy(() => import('./geometry/Solids').then(m => ({default: m.Solids})));
const Triangle = lazy(() => import('./geometry/Triangle').then(m => ({default: m.Triangle})));
const Trigonometry = lazy(() => import('./geometry/Trigonometry').then(m => ({default: m.Trigonometry})));
const Vectors = lazy(() => import('./geometry/Vectors').then(m => ({default: m.Vectors})));
const Combinatorics = lazy(() => import('./probability/Combinatorics').then(m => ({default: m.Combinatorics})));
const Probability = lazy(() => import('./probability/Probability').then(m => ({default: m.Probability})));
const Formulas = lazy(() => import('./reference/Formulas').then(m => ({default: m.Formulas})));
const Glossary = lazy(() => import('./reference/Glossary').then(m => ({default: m.Glossary})));
const AstronomyIntro = lazy(() => import('./astronomy/Intro').then(m => ({default: m.Intro})));
const Tonight = lazy(() => import('./tonight/Tonight').then(m => ({default: m.Tonight})));
const SkySphere = lazy(() => import('./astronomy/SkySphere'));
const SkyCoordinates = lazy(() => import('./astronomy/SkyCoordinates'));
const EarthMotion = lazy(() => import('./astronomy/EarthMotion'));
const LunarPhases = lazy(() => import('./astronomy/LunarPhases'));
const SolarEclipses = lazy(() => import('./astronomy/SolarEclipses'));
const Gravitation = lazy(() => import('./astronomy/Gravitation'));
const KeplerLaws = lazy(() => import('./astronomy/KeplerLaws'));
const Orbits = lazy(() => import('./astronomy/Orbits'));
const LightSpectra = lazy(() => import('./astronomy/LightSpectra'));
const Telescopes = lazy(() => import('./astronomy/Telescopes'));
const TheSun = lazy(() => import('./astronomy/TheSun'));
const SolarActivity = lazy(() => import('./astronomy/SolarActivity'));
const RockyPlanets = lazy(() => import('./astronomy/RockyPlanets'));
const GasGiants = lazy(() => import('./astronomy/GasGiants'));
const SmallBodies = lazy(() => import('./astronomy/SmallBodies'));
const Comets = lazy(() => import('./astronomy/Comets'));
const Asteroids = lazy(() => import('./astronomy/Asteroids'));
const Stars = lazy(() => import('./astronomy/Stars'));
const HertzsprungRussell = lazy(() => import('./astronomy/HertzsprungRussell'));
const StellarEvolution = lazy(() => import('./astronomy/StellarEvolution'));
const CompactObjects = lazy(() => import('./astronomy/CompactObjects'));
const BinaryStars = lazy(() => import('./astronomy/BinaryStars'));
const VariableStars = lazy(() => import('./astronomy/VariableStars'));
const CosmicDistances = lazy(() => import('./astronomy/CosmicDistances'));
const Galaxies = lazy(() => import('./astronomy/Galaxies'));
const MilkyWay = lazy(() => import('./astronomy/MilkyWay'));
const BigBang = lazy(() => import('./astronomy/BigBang'));
const CosmicExpansion = lazy(() => import('./astronomy/CosmicExpansion'));
const DarkMatter = lazy(() => import('./astronomy/DarkMatter'));
const Exoplanets = lazy(() => import('./astronomy/Exoplanets'));
const Astrobiology = lazy(() => import('./astronomy/Astrobiology'));
const ObservingMethods = lazy(() => import('./astronomy/ObservingMethods'));
const SpecialRelativity = lazy(() => import('./astronomy/SpecialRelativity'));

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gray-50 text-gray-800 dark:bg-gray-950 dark:text-gray-100">
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-3 left-3 z-[60] p-2 rounded-xl bg-white/90 dark:bg-gray-800/90 backdrop-blur shadow-sm border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
        aria-label="Toggle menu"
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      <Seo />
      <DevBanner />
      <div className="flex flex-1 overflow-hidden">
        <SidebarMenu
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="progress" element={<MyProgress />} />
            <Route path="math" element={<SectionHome area="math" />} />
            <Route path="arithmetic">
              <Route path="addition" element={<Addition />} />
              <Route path="subtraction" element={<Subtraction />} />
              <Route path="multiplication" element={<Multiplication />} />
              <Route path="division" element={<ArithmeticDivision />} />
              <Route path="mixed" element={<Mixed />} />
            </Route>
            <Route path="algebra">
              <Route path="fractions" element={<Fractions />} />
              <Route path="powers" element={<Powers />} />
              <Route path="logarithms" element={<Logarithms />} />
              <Route path="linear" element={<LinearEquations />} />
              <Route path="quadratic" element={<QuadraticEquations />} />
              <Route path="systems" element={<SystemsOfEquations />} />
              <Route path="matrices" element={<Matrices />} />
              <Route path="inequalities" element={<Inequalities />} />
              <Route path="olympiad-inequalities" element={<OlympiadInequalities />} />
              <Route path="sequences" element={<Sequences />} />
              <Route path="complex" element={<ComplexNumbers />} />
            </Route>
            <Route path="numbers">
              <Route path="number-sets" element={<NumberSets />} />
              <Route path="divisibility" element={<Divisibility />} />
              <Route path="gcd" element={<Gcd />} />
              <Route path="modular" element={<Modular />} />
            </Route>
            <Route path="functions">
              <Route path="linear" element={<LinearFunctions />} />
              <Route path="quadratic" element={<QuadraticFunctions />} />
              <Route path="grapher" element={<FunctionGraph />} />
            </Route>
            <Route path="analysis">
              <Route path="limits" element={<Limits />} />
              <Route path="derivatives" element={<Derivatives />} />
              <Route path="integrals" element={<Integrals />} />
              <Route path="differential-equations" element={<DifferentialEquations />} />
            </Route>
            <Route path="physics">
              <Route index element={<SectionHome area="physics" />} />
              <Route path="mechanics">
                <Route path="units" element={<Units />} />
                <Route path="linear-motion" element={<LinearMotion />} />
                <Route path="plane-motion" element={<PlaneMotion />} />
                <Route path="newton" element={<Newton />} />
                <Route path="energy" element={<Energy />} />
                <Route path="momentum" element={<Momentum />} />
                <Route path="rotation" element={<Rotation />} />
                <Route path="statics-fluids" element={<StaticsFluids />} />
              </Route>
              <Route path="waves">
                <Route path="oscillations" element={<Oscillations />} />
                <Route path="waves" element={<Waves />} />
                <Route path="sound" element={<Sound />} />
              </Route>
              <Route path="heat">
                <Route path="temperature" element={<Temperature />} />
                <Route path="ideal-gas" element={<IdealGas />} />
                <Route path="thermodynamics" element={<Thermodynamics />} />
              </Route>
              <Route path="electricity">
                <Route path="electrostatics" element={<Electrostatics />} />
                <Route path="capacitors" element={<Capacitors />} />
                <Route path="direct-current" element={<DirectCurrent />} />
                <Route path="magnetic-field" element={<MagneticField />} />
                <Route path="induction" element={<Induction />} />
                <Route path="ac-em-waves" element={<AcEmWaves />} />
              </Route>
              <Route path="optics">
                <Route path="reflection-refraction" element={<ReflectionRefraction />} />
                <Route path="lenses" element={<Lenses />} />
                <Route path="wave-optics" element={<WaveOptics />} />
              </Route>
              <Route path="modern">
                <Route path="photons" element={<Photons />} />
                <Route path="atom" element={<Atom />} />
                <Route path="nucleus" element={<Nucleus />} />
                <Route path="uncertainty" element={<Uncertainty />} />
                <Route path="particle-in-box" element={<ParticleInBox />} />
                <Route path="quantum-atom" element={<QuantumAtom />} />
              </Route>
            </Route>
            <Route path="chemistry">
              <Route index element={<SectionHome area="chemistry" />} />
              <Route path="structure">
                <Route path="substances" element={<Substances />} />
                <Route path="atoms" element={<AtomsTable />} />
                <Route path="bonding" element={<Bonding />} />
                <Route path="molecules" element={<Molecules />} />
              </Route>
              <Route path="quantities">
                <Route path="mole" element={<Mole />} />
                <Route path="stoichiometry" element={<Stoichiometry />} />
                <Route path="solutions" element={<Solutions />} />
                <Route path="gases" element={<Gases />} />
              </Route>
              <Route path="reactions">
                <Route path="energy" element={<ReactionEnergy />} />
                <Route path="kinetics" element={<Kinetics />} />
                <Route path="equilibrium" element={<Equilibrium />} />
                <Route path="acids-bases" element={<AcidsBases />} />
                <Route path="redox" element={<Redox />} />
              </Route>
              <Route path="inorganic">
                <Route path="metals" element={<Metals />} />
                <Route path="nonmetals" element={<Nonmetals />} />
                <Route path="compound-classes" element={<CompoundClasses />} />
                <Route path="qualitative-analysis" element={<QualitativeAnalysis />} />
              </Route>
              <Route path="organic">
                <Route path="hydrocarbons" element={<Hydrocarbons />} />
                <Route path="functional-groups" element={<FunctionalGroups />} />
                <Route path="mechanisms" element={<Mechanisms />} />
                <Route path="polymers" element={<Polymers />} />
                <Route path="biomolecules" element={<Biomolecules />} />
              </Route>
              <Route path="world">
                <Route path="nuclear" element={<NuclearChemistry />} />
                <Route path="environment" element={<Environment />} />
                <Route path="spectroscopy" element={<Spectroscopy />} />
              </Route>
            </Route>
            <Route path="biology">
              <Route index element={<SectionHome area="biology" />} />
              <Route path="cell">
                <Route path="life" element={<Life />} />
                <Route path="structure" element={<Structure />} />
                <Route path="membrane" element={<Membrane />} />
                <Route path="division" element={<Division />} />
              </Route>
              <Route path="energy">
                <Route path="enzymes" element={<Enzymes />} />
                <Route path="respiration" element={<Respiration />} />
                <Route path="photosynthesis" element={<Photosynthesis />} />
              </Route>
              <Route path="genetics">
                <Route path="dna" element={<Dna />} />
                <Route path="mendel" element={<Mendel />} />
                <Route path="human" element={<HumanGenetics />} />
                <Route path="biotech" element={<Biotech />} />
              </Route>
              <Route path="evolution">
                <Route path="selection" element={<Selection />} />
                <Route path="phylogeny" element={<Phylogeny />} />
                <Route path="microbes" element={<Microbes />} />
                <Route path="classification" element={<Classification />} />
              </Route>
              <Route path="plants">
                <Route path="transport" element={<PlantTransport />} />
                <Route path="growth" element={<PlantGrowth />} />
              </Route>
              <Route path="physiology">
                <Route path="digestion" element={<Digestion />} />
                <Route path="circulation" element={<Circulation />} />
                <Route path="breathing" element={<Breathing />} />
                <Route path="homeostasis" element={<Homeostasis />} />
                <Route path="nerves" element={<Nerves />} />
                <Route path="hormones" element={<Hormones />} />
                <Route path="immunity" element={<Immunity />} />
                <Route path="reproduction" element={<Reproduction />} />
              </Route>
              <Route path="ecology">
                <Route path="ecosystems" element={<Ecosystems />} />
                <Route path="populations" element={<Populations />} />
                <Route path="biodiversity" element={<Biodiversity />} />
                <Route path="behaviour" element={<Behaviour />} />
              </Route>
            </Route>
            <Route path="geography">
              <Route index element={<SectionHome area="geography" />} />
              <Route path="maps">
                <Route path="coordinates" element={<Coordinates />} />
                <Route path="projections" element={<Projections />} />
                <Route path="topography" element={<Topography />} />
                <Route path="gis" element={<Gis />} />
              </Route>
              <Route path="lithosphere">
                <Route path="interior" element={<Interior />} />
                <Route path="plates" element={<Plates />} />
                <Route path="hazards" element={<Hazards />} />
                <Route path="landforms" element={<Landforms />} />
              </Route>
              <Route path="atmosphere">
                <Route path="energy" element={<HeatBalance />} />
                <Route path="moisture" element={<Moisture />} />
                <Route path="circulation" element={<AirCirculation />} />
                <Route path="weather" element={<Weather />} />
                <Route path="climate" element={<Climate />} />
                <Route path="climate-change" element={<ClimateChange />} />
              </Route>
              <Route path="hydrosphere">
                <Route path="ocean" element={<Ocean />} />
                <Route path="rivers" element={<Rivers />} />
                <Route path="groundwater" element={<Groundwater />} />
                <Route path="biomes" element={<Biomes />} />
              </Route>
              <Route path="population">
                <Route path="demography" element={<Demography />} />
                <Route path="migration" element={<Migration />} />
                <Route path="cities" element={<Cities />} />
              </Route>
              <Route path="economy">
                <Route path="resources" element={<Resources />} />
                <Route path="agriculture" element={<Agriculture />} />
                <Route path="industry" element={<Industry />} />
                <Route path="globalization" element={<Globalization />} />
              </Route>
              <Route path="regions">
                <Route path="world" element={<PoliticalMap />} />
                <Route path="europe" element={<Europe />} />
                <Route path="bulgaria-nature" element={<BulgariaNature />} />
                <Route path="bulgaria-society" element={<BulgariaSociety />} />
              </Route>
            </Route>
            <Route path="informatics">
              <Route index element={<SectionHome area="informatics" />} />
              <Route path="basics">
                <Route path="binary" element={<BinaryNumbers />} />
                <Route path="information" element={<InfoCoding />} />
                <Route path="algorithms" element={<WhatIsAlgorithm />} />
                <Route path="complexity" element={<Complexity />} />
              </Route>
              <Route path="sorting">
                <Route path="search" element={<SearchAlgorithms />} />
                <Route path="simple-sorts" element={<SimpleSorts />} />
                <Route path="fast-sorts" element={<FastSorts />} />
                <Route path="limits" element={<SortingLimits />} />
              </Route>
              <Route path="techniques">
                <Route path="recursion" element={<Recursion />} />
                <Route path="backtracking" element={<Backtracking />} />
                <Route path="greedy" element={<GreedyAlgorithms />} />
                <Route path="dynamic-programming" element={<DynamicProgramming />} />
                <Route path="dp-classics" element={<DpClassics />} />
              </Route>
              <Route path="structures">
                <Route path="lists" element={<ArraysLists />} />
                <Route path="stack-queue" element={<StackQueue />} />
                <Route path="hashing" element={<HashTables />} />
                <Route path="search-trees" element={<SearchTrees />} />
                <Route path="heap" element={<HeapQueue />} />
                <Route path="range-queries" element={<RangeQueries />} />
              </Route>
              <Route path="graphs">
                <Route path="representation" element={<GraphBasics />} />
                <Route path="traversal" element={<GraphTraversal />} />
                <Route path="shortest-paths" element={<ShortestPaths />} />
                <Route path="spanning-trees" element={<SpanningTrees />} />
                <Route path="topological" element={<TopologicalSort />} />
              </Route>
              <Route path="strings">
                <Route path="matching" element={<StringMatching />} />
                <Route path="geometry" element={<CompGeometry />} />
              </Route>
              <Route path="limits">
                <Route path="automata" element={<Automata />} />
                <Route path="turing" element={<TuringMachines />} />
                <Route path="p-vs-np" element={<PvsNP />} />
              </Route>
            </Route>
            <Route path="ai">
              <Route index element={<SectionHome area="ai" />} />
              <Route path="history">
                <Route path="thinking-machines" element={<ThinkingMachines />} />
                <Route path="rules-vs-learning" element={<RulesVsLearning />} />
                <Route path="deep-learning-era" element={<DeepLearningEra />} />
              </Route>
              <Route path="models">
                <Route path="data" element={<DataFeatures />} />
                <Route path="regression" element={<LinearRegression />} />
                <Route path="classification" element={<Classifiers />} />
                <Route path="trees" element={<DecisionTrees />} />
                <Route path="clustering" element={<Clustering />} />
                <Route path="evaluation" element={<ModelEvaluation />} />
              </Route>
              <Route path="learning">
                <Route path="loss" element={<LossFunction />} />
                <Route path="gradient-descent" element={<GradientDescent />} />
                <Route path="backprop" element={<Backpropagation />} />
              </Route>
              <Route path="networks">
                <Route path="neuron" element={<NeuronToNetwork />} />
                <Route path="training" element={<DeepTraining />} />
                <Route path="convolution" element={<ConvNets />} />
                <Route path="vision" element={<ComputerVision />} />
              </Route>
              <Route path="language">
                <Route path="tokens" element={<TextAsNumbers />} />
                <Route path="embeddings" element={<Embeddings />} />
                <Route path="attention" element={<Attention />} />
                <Route path="transformer" element={<TransformerLesson />} />
                <Route path="generation" element={<TextGeneration />} />
                <Route path="assistants" element={<Assistants />} />
              </Route>
              <Route path="beyond">
                <Route path="diffusion" element={<ImageGeneration />} />
                <Route path="reinforcement" element={<ReinforcementLearning />} />
              </Route>
              <Route path="society">
                <Route path="failures" element={<FailureModes />} />
                <Route path="interpretability" element={<Interpretability />} />
                <Route path="safety" element={<SafetyFuture />} />
              </Route>
            </Route>
            <Route path="geometry">
              <Route path="triangle" element={<Triangle />} />
              <Route path="similar" element={<Similarity />} />
              <Route path="trigonometry" element={<Trigonometry />} />
              <Route path="vectors" element={<Vectors />} />
              <Route path="quadrilateral" element={<Quadrangle />} />
              <Route path="polygons" element={<Polygons />} />
              <Route path="circle" element={<Circle />} />
              <Route path="solids" element={<Solids />} />
            </Route>
            <Route path="probability">
              <Route path="combinatorics" element={<Combinatorics />} />
              <Route path="basics" element={<Probability />} />
            </Route>
            <Route path="reference">
              <Route path="formulas" element={<Formulas />} />
              <Route path="glossary" element={<Glossary />} />
            </Route>
            <Route path="astronomy">
              <Route index element={<SectionHome area="astronomy" />} />
              <Route path="tonight" element={<Tonight />} />
              <Route path="sky">
                <Route path="intro" element={<AstronomyIntro />} />
                <Route path="celestial-sphere" element={<SkySphere />} />
                <Route path="coordinates" element={<SkyCoordinates />} />
                <Route path="earth-motion" element={<EarthMotion />} />
                <Route path="moon-phases" element={<LunarPhases />} />
                <Route path="eclipses" element={<SolarEclipses />} />
              </Route>
              <Route path="gravity">
                <Route path="gravitation" element={<Gravitation />} />
                <Route path="kepler" element={<KeplerLaws />} />
                <Route path="orbits" element={<Orbits />} />
              </Route>
              <Route path="light">
                <Route path="spectra" element={<LightSpectra />} />
                <Route path="telescopes" element={<Telescopes />} />
                <Route path="observing-methods" element={<ObservingMethods />} />
              </Route>
              <Route path="solar-system">
                <Route path="sun" element={<TheSun />} />
                <Route path="solar-activity" element={<SolarActivity />} />
                <Route path="terrestrial-planets" element={<RockyPlanets />} />
                <Route path="gas-giants" element={<GasGiants />} />
                <Route path="small-bodies" element={<SmallBodies />} />
                <Route path="comets" element={<Comets />} />
                <Route path="asteroids" element={<Asteroids />} />
              </Route>
              <Route path="stars">
                <Route path="stars" element={<Stars />} />
                <Route path="hr-diagram" element={<HertzsprungRussell />} />
                <Route path="evolution" element={<StellarEvolution />} />
                <Route path="compact-objects" element={<CompactObjects />} />
                <Route path="binaries" element={<BinaryStars />} />
                <Route path="variables" element={<VariableStars />} />
              </Route>
              <Route path="universe">
                <Route path="distances" element={<CosmicDistances />} />
                <Route path="galaxies" element={<Galaxies />} />
                <Route path="milky-way" element={<MilkyWay />} />
                <Route path="big-bang" element={<BigBang />} />
                <Route path="expansion" element={<CosmicExpansion />} />
                <Route path="dark-matter" element={<DarkMatter />} />
                <Route path="relativity" element={<SpecialRelativity />} />
              </Route>
              <Route path="life">
                <Route path="exoplanets" element={<Exoplanets />} />
                <Route path="astrobiology" element={<Astrobiology />} />
              </Route>
              {/* Старите адреси /astronomy/lectureNN и /astronomy/intro – пренасочват към новите (на сървъра това прави vercel.json) */}
              {Object.entries(OLD_ASTRONOMY_PATHS).map(([from, to]) => (
                <Route key={from} path={from.replace('/astronomy/', '')} element={<Navigate to={to} replace />} />
              ))}
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
    </div>
  );
}

function PageLoading() {
  return (
    <main className="flex-1 flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">
      Зареждане…
    </main>
  );
}

export default App;

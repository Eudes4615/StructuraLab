import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Cpu,
  FolderSearch,
  Layers,
  Microscope,
  ShieldAlert,
} from 'lucide-react';
import { StructuraLabLogo } from '../components/StructuraLabLogo';
import {
  COURSE_TOPICS,
  DISCOVERY_PATH,
  GUIDE_TOC,
  LAB_GUIDE_PROFILES,
  SIMULATION_PIPELINE,
  type CourseTopicEntry,
  type LabGuideProfile,
} from './guide/guideData';
import {
  AiTutorPipelineIllustration,
  LibraryWorkflowIllustration,
  SimulationVsVisualIllustration,
} from './guide/GuideVisuals';

const PLATFORM_PILLARS = [
  {
    title: 'Cours & références scientifiques',
    detail:
      'Fiches d’équations intégrées (Labs 1, 2 et 4) et archive documentaire de 150 PDF vérifiés dans le dossier /bibliotheque/ du dépôt.',
    icon: BookOpen,
  },
  {
    title: 'Cinq laboratoires interactifs',
    detail:
      'Structures 2D (Lab 1), Géotechnique/Hydraulique/Matériaux (Lab 2), Apprentissage adaptatif & 5 mini-labos (Lab 3), V&V NAFEMS (Lab 4), Gouvernance (Lab 5).',
    icon: Layers,
  },
  {
    title: 'Simulation & solveurs numériques',
    detail:
      'Calculez des structures dans votre navigateur (Lab 1), étudiez le sol, l’eau et les matériaux (Lab 2), puis entraînez-vous sur la poutre guidée avec ses unités.',
    icon: Cpu,
  },
  {
    title: 'Visualisation 2D & diagrammes',
    detail:
      'Tracés des efforts internes N, V, M, flèches amplifiées, enveloppes de Mohr-Coulomb, profils hydrauliques et courbes de convergence.',
    icon: Microscope,
  },
  {
    title: 'Assistance pédagogique par IA',
    detail:
      'Tuteur IA contextuel (/lab1/ai-tutor) alimenté par les résultats chiffrés de votre simulation et les fiches citées.',
    icon: Bot,
  },
];

function AvailabilityBadge({ entry }: { entry: CourseTopicEntry }) {
  const toneClass =
    entry.availability === 'available'
      ? 'text-light-secondary dark:text-dark-secondary border-light-secondary/35 dark:border-dark-secondary/35 bg-light-secondary/10 dark:bg-dark-secondary/10'
      : entry.availability === 'partial'
        ? 'text-light-tertiary dark:text-dark-tertiary border-light-tertiary/35 dark:border-dark-tertiary/35 bg-light-tertiary/10 dark:bg-dark-tertiary/10'
        : 'text-red-700 dark:text-red-400 border-red-500/35 bg-red-500/10';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border font-mono text-[11px] font-semibold ${toneClass}`}>
      {entry.availability === 'available' ? (
        <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
      ) : (
        <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
      )}
      <span>{entry.availabilityLabel}</span>
    </span>
  );
}

export function GuidePage() {
  const [selectedLabId, setSelectedLabId] = useState<LabGuideProfile['id']>('lab1');
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('all');

  const activeLab =
    LAB_GUIDE_PROFILES.find((lab) => lab.id === selectedLabId) ?? LAB_GUIDE_PROFILES[0];

  const visibleTopics =
    selectedTopicFilter === 'all'
      ? COURSE_TOPICS
      : COURSE_TOPICS.filter((item) => item.id === selectedTopicFilter);

  return (
    <main className="min-h-[calc(100vh-3rem)] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Hero */}
        <header className="pb-8 mb-8 border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[12px] tracking-wide text-light-primary dark:text-dark-primary mb-2">
              <StructuraLabLogo className="h-5 w-5 shrink-0" />
              <span>Guide de l’étudiant · ce que chaque laboratoire vous permet d’apprendre</span>
            </p>
            <h1 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight">
              Guide d’utilisation
            </h1>
            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Parcourez les cinq laboratoires, retrouvez les fiches de cours, apprenez à lire les
              efforts et les déformations, puis utilisez le tuteur pour comprendre vos résultats
              sans les confondre avec le calcul lui-même.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/lab1/lab-structural"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <span>Démarrer dans le Lab 1</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/mvp"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-[13px] font-medium whitespace-nowrap transition-colors"
            >
              <span>Ouvrir l’exercice guidé</span>
            </Link>
          </div>
        </header>

        {/* Mobile Quick Jump */}
        <nav
          aria-label="Sommaire rapide mobile"
          className="lg:hidden mb-8 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-3"
        >
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
            Sommaire du guide
          </p>
          <div className="flex flex-wrap gap-1.5">
            {GUIDE_TOC.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-label text-[12px] hover:border-light-primary dark:hover:border-dark-primary"
              >
                <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
                  {item.number}
                </span>
                <span>{item.shortTitle}</span>
              </a>
            ))}
          </div>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sticky TOC */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-16">
            <nav
              aria-label="Sommaire du guide d’utilisation"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 space-y-3"
            >
              <p className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Plan du guide
              </p>
              <ul className="space-y-1">
                {GUIDE_TOC.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                    >
                      <span className="font-mono text-[11px] font-semibold text-light-primary dark:text-dark-primary">
                        {item.number}
                      </span>
                      <span>{item.title}</span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-1.5">
                <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Raccourcis directs
                </p>
                <div className="flex flex-col gap-1 text-[12.5px] font-label">
                  <Link to="/lab1/library" className="text-light-primary dark:text-dark-primary hover:underline">
                    → Bibliothèque Lab 1
                  </Link>
                  <Link to="/lab1/ai-tutor" className="text-light-primary dark:text-dark-primary hover:underline">
                    → Tuteur IA (Lab 1)
                  </Link>
                  <Link to="/lab4/docs" className="text-light-primary dark:text-dark-primary hover:underline">
                    → Conventions SI & V&V (Lab 4)
                  </Link>
                </div>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-14 min-w-0">
            {/* SECTION 01: Présentation générale */}
            <section id="presentation" className="scroll-mt-16 space-y-6">
              <div className="border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
                <p className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                  01 · PRÉSENTATION GÉNÉRALE & DÉCOUVERTE
                </p>
                <h2 className="font-headline text-2xl font-bold mt-1">
                  Qu’est-ce que StructuraLab et comment débuter ?
                </h2>
              </div>

              <p className="text-[15px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                StructuraLab est une plateforme d’apprentissage et d’exploration scientifique dédiée au génie civil
                et à la mécanique des structures. Elle réunit dans une interface unique cinq laboratoires complémentaires,
                un laboratoire poutre connecté au serveur (<code className="font-mono text-[13px]">/mvp</code>), des fiches de cours
                et une assistance pédagogique par intelligence artificielle.
              </p>

              {/* 5 capabilities */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {PLATFORM_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-4"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                        <h3 className="font-headline text-[14.5px] font-bold">{pillar.title}</h3>
                      </div>
                      <p className="text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {pillar.detail}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Discovery path */}
              <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-5 space-y-4">
                <h3 className="font-headline text-[17px] font-bold">
                  Parcours de découverte en 4 étapes pour un nouvel utilisateur
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {DISCOVERY_PATH.map((item) => (
                    <div
                      key={item.step}
                      className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <span className="font-mono text-[11.5px] font-bold text-light-primary dark:text-dark-primary">
                          ÉTAPE {item.step}
                        </span>
                        <h4 className="font-headline text-[15px] font-bold mt-1">{item.title}</h4>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {item.description}
                        </p>
                      </div>
                      <div>
                        <Link
                          to={item.to}
                          className="inline-flex items-center gap-1.5 font-label text-[12.5px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
                        >
                          <span>{item.actionLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 02: Comment utiliser les 5 Labs */}
            <section id="cinq-labs" className="scroll-mt-16 space-y-6">
              <div className="border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
                <p className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                  02 · MODE D’EMPLOI DES LABORATOIRES
                </p>
                <h2 className="font-headline text-2xl font-bold mt-1">
                  Comment utiliser les cinq Labs (et le MVP v1.0)
                </h2>
              </div>

              <p className="text-[14.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Chaque module possède une navigation secondaire dédiée une fois ouvert, tout en conservant la barre
                globale en haut pour basculer d’un laboratoire à l’autre. Sélectionnez un laboratoire ci-dessous
                pour consulter ses fonctionnalités réelles, les grandeurs à saisir et les précautions scientifiques.
              </p>

              {/* Quick comparison table */}
              <div className="overflow-x-auto rounded-lg border border-light-outline-variant dark:border-dark-outline-variant">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead className="bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant font-label">
                    <tr>
                      <th className="py-2.5 px-3.5 font-semibold">Module</th>
                      <th className="py-2.5 px-3.5 font-semibold">Focus principal</th>
                      <th className="py-2.5 px-3.5 font-semibold">Calcul exécuté</th>
                      <th className="py-2.5 px-3.5 font-semibold">Route</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
                    <tr>
                      <td className="py-2.5 px-3.5 font-mono font-semibold text-light-primary dark:text-dark-primary">LAB 1</td>
                      <td className="py-2.5 px-3.5">Portiques 2D, bibliothèque, tuteur IA, 5 mini-labos</td>
                      <td className="py-2.5 px-3.5">Matrice de rigidité 2D côté client</td>
                      <td className="py-2.5 px-3.5 font-mono text-[12px]">/lab1/lab-structural</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3.5 font-mono font-semibold text-light-secondary dark:text-dark-secondary">LAB 2</td>
                      <td className="py-2.5 px-3.5">Géotechnique, Hydraulique, Matériaux & équations</td>
                      <td className="py-2.5 px-3.5">Modèles paramétriques temps réel (client)</td>
                      <td className="py-2.5 px-3.5 font-mono text-[12px]">/lab2/geotech</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3.5 font-mono font-semibold text-light-tertiary dark:text-dark-tertiary">LAB 3</td>
                      <td className="py-2.5 px-3.5">Apprentissage adaptatif, enseignant, 5 simulateurs</td>
                      <td className="py-2.5 px-3.5">Correction SI + RK4/Krylov/IK locaux</td>
                      <td className="py-2.5 px-3.5 font-mono text-[12px]">/lab3/adaptive-hub</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3.5 font-mono font-semibold text-light-primary dark:text-dark-primary">LAB 4</td>
                      <td className="py-2.5 px-3.5">Validation NAFEMS, historique, I/O, docs SI</td>
                      <td className="py-2.5 px-3.5">Benchmarks V&V + convertisseur SI</td>
                      <td className="py-2.5 px-3.5 font-mono text-[12px]">/lab4/dashboard</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3.5 font-mono font-semibold text-light-tertiary dark:text-dark-tertiary">LAB 5</td>
                      <td className="py-2.5 px-3.5">Sobol/LHS, FAIR, devoirs, gouvernance IA</td>
                      <td className="py-2.5 px-3.5">Cockpit de gouvernance & simulation locale</td>
                      <td className="py-2.5 px-3.5 font-mono text-[12px]">/lab5/researcher-dashboard</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3.5 font-mono font-semibold text-light-secondary dark:text-dark-secondary">MVP v1.0</td>
                      <td className="py-2.5 px-3.5">Poutre SI stricte & exercice à trous (P4-A2)</td>
                      <td className="py-2.5 px-3.5">API serveur réelle POST /simulate</td>
                      <td className="py-2.5 px-3.5 font-mono text-[12px]">/mvp</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Interactive Lab Selector */}
              <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
                <div
                  role="tablist"
                  aria-label="Sélectionner un laboratoire à documenter"
                  className="flex flex-wrap gap-1.5 p-3 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container"
                >
                  {LAB_GUIDE_PROFILES.map((lab) => {
                    const active = lab.id === activeLab.id;
                    return (
                      <button
                        key={lab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedLabId(lab.id)}
                        className={`px-3 py-1.5 rounded-md font-label text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                            : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                        }`}
                      >
                        {lab.tabLabel}
                      </button>
                    );
                  })}
                </div>

                <div role="tabpanel" className="p-5 sm:p-6 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[11.5px] font-bold text-light-primary dark:text-dark-primary">
                        {activeLab.badge} · {activeLab.route}
                      </span>
                      <h3 className="font-headline text-xl font-bold mt-1">{activeLab.title}</h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {activeLab.objective}
                      </p>
                    </div>
                    <Link
                      to={activeLab.route}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12.5px] font-semibold hover:opacity-90 whitespace-nowrap"
                    >
                      <span>Ouvrir {activeLab.badge}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-4 space-y-2.5">
                      <h4 className="font-headline text-[14px] font-bold">Fonctionnalités disponibles</h4>
                      <ul className="space-y-2 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant list-disc pl-4">
                        {activeLab.features.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-4 space-y-2.5">
                      <h4 className="font-headline text-[14px] font-bold">Étapes d’utilisation</h4>
                      <ol className="space-y-2 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant list-decimal pl-4">
                        {activeLab.workflowSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-4 space-y-2.5">
                      <h4 className="font-headline text-[14px] font-bold">Données à renseigner</h4>
                      <ul className="space-y-2 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant list-disc pl-4">
                        {activeLab.inputs.map((inp) => (
                          <li key={inp}>{inp}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-4 space-y-3">
                      <div>
                        <h4 className="font-headline text-[14px] font-bold mb-1">
                          Lancer la simulation / l’expérience
                        </h4>
                        <p className="text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {activeLab.howToRun}
                        </p>
                      </div>
                      <div className="pt-2.5 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                        <h4 className="font-headline text-[14px] font-bold mb-1">
                          Interpréter les résultats
                        </h4>
                        <p className="text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {activeLab.howToReadResults}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Scientific precautions */}
                  <div className="rounded-md border border-light-tertiary/40 dark:border-dark-tertiary/40 bg-light-tertiary/5 dark:bg-dark-tertiary/5 p-4 space-y-2">
                    <div className="flex items-center gap-2 font-headline text-[14px] font-bold text-light-tertiary dark:text-dark-tertiary">
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Précautions scientifiques & limites d’usage</span>
                    </div>
                    <ul className="space-y-1.5 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant list-disc pl-5">
                      {activeLab.precautions.map((prec) => (
                        <li key={prec}>{prec}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Direct sub-links */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="font-mono text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
                      Accès directs :
                    </span>
                    {activeLab.directLinks.map((link) => (
                      <Link
                        key={link.to}
                        to={link.to}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:border-light-primary dark:hover:border-dark-primary font-label text-[12px] font-medium transition-colors"
                      >
                        <span>{link.label}</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 03: Retrouver les cours */}
            <section id="bibliotheque" className="scroll-mt-16 space-y-6">
              <div className="border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
                <p className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                  03 · BIBLIOTHÈQUE SCIENTIFIQUE & COURS
                </p>
                <h2 className="font-headline text-2xl font-bold mt-1">
                  Comment retrouver, consulter et exploiter les cours
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 space-y-2">
                  <h3 className="font-headline text-[15px] font-bold">
                    1. Où accéder aux ressources dans l’interface web ?
                  </h3>
                  <ul className="space-y-1.5 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant list-disc pl-4">
                    <li>
                      <Link to="/lab1/library" className="text-light-primary dark:text-dark-primary font-medium hover:underline">
                        /lab1/library
                      </Link>{' '}
                      : 6 fiches synthétiques filtrables par catégorie et recherchables via la barre du haut du Lab 1, avec copie BibTeX et bouton « Explain with AI Tutor ».
                    </li>
                    <li>
                      <Link to="/lab2/library" className="text-light-primary dark:text-dark-primary font-medium hover:underline">
                        /lab2/library
                      </Link>{' '}
                      : catalogue d’équations constitutives (Mohr-Coulomb, Manning, Ramberg-Osgood) évaluées en direct.
                    </li>
                    <li>
                      <Link to="/lab4/docs" className="text-light-primary dark:text-dark-primary font-medium hover:underline">
                        /lab4/docs
                      </Link>{' '}
                      : 5 notes techniques MEF / conventions de signe SI / V&V + convertisseur d’unités.
                    </li>
                    <li>
                      <Link to="/lab3/courses" className="text-light-primary dark:text-dark-primary font-medium hover:underline">
                        /lab3/courses
                      </Link>{' '}
                      : gestionnaire enseignant de séances UE-GC302 (et non une bibliothèque PDF étudiant).
                    </li>
                  </ul>
                </div>

                <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 space-y-2">
                  <h3 className="font-headline text-[15px] font-bold">
                    2. Comment consulter les 150 PDF de /bibliotheque/ ?
                  </h3>
                  <p className="text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Le dépôt contient 150 documents PDF classés en 17 dossiers thématiques sous{' '}
                    <code className="font-mono text-[12px]">bibliotheque/</code>, recensés dans{' '}
                    <code className="font-mono text-[12px]">bibliotheque/00_Catalogue_General/StructuraLab_Catalogue_General.csv</code>{' '}
                    (avec titre, niveau, format et langue). Il n’existe pas encore de moteur de recherche PDF intégré
                    dans l’application web : pour lire un polycopié complet (ex. RDM Biskra ou MIT 2.080J), ouvrez directement
                    le fichier PDF depuis votre explorateur ou le dépôt GitHub.
                  </p>
                </div>
              </div>

              <LibraryWorkflowIllustration />

              {/* Sub-section: Je cherche un cours sur... */}
              <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FolderSearch className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                    <div>
                      <h3 className="font-headline text-[17px] font-bold">
                        Je cherche un cours sur…
                      </h3>
                      <p className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        État exact des ressources disponibles (audit du répertoire /bibliotheque/ et des 5 Labs)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Filter buttons */}
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par thème scientifique">
                  <button
                    type="button"
                    onClick={() => setSelectedTopicFilter('all')}
                    className={`px-3 py-1.5 rounded-md font-label text-[12px] font-medium cursor-pointer transition-colors ${
                      selectedTopicFilter === 'all'
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:border-light-primary dark:hover:border-dark-primary'
                    }`}
                  >
                    Tous les thèmes ({COURSE_TOPICS.length})
                  </button>
                  {COURSE_TOPICS.map((item) => {
                    const active = selectedTopicFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedTopicFilter(item.id)}
                        className={`px-3 py-1.5 rounded-md font-label text-[12px] font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold'
                            : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:border-light-primary dark:hover:border-dark-primary'
                        }`}
                      >
                        {item.topic}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  {visibleTopics.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-headline text-[15.5px] font-bold">{entry.topic}</h4>
                        <AvailabilityBadge entry={entry} />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <div>
                          <p className="font-label text-[11.5px] font-semibold uppercase tracking-wide text-light-on-surface dark:text-dark-on-surface mb-0.5">
                            Dans /bibliotheque/
                          </p>
                          <p>{entry.repoStatus}</p>
                        </div>
                        <div>
                          <p className="font-label text-[11.5px] font-semibold uppercase tracking-wide text-light-on-surface dark:text-dark-on-surface mb-0.5">
                            Dans l’application web
                          </p>
                          <p>{entry.frontendAccess}</p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
                        <div className="space-y-1">
                          <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                              Comment l’exploiter :
                            </span>{' '}
                            {entry.howToUse}
                          </p>
                          <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {entry.exactPaths.map((path) => (
                              <code
                                key={path}
                                className="px-2 py-0.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/70 dark:border-dark-outline-variant/70 break-all"
                              >
                                {path}
                              </code>
                            ))}
                          </div>
                        </div>

                        {entry.targetLink ? (
                          <Link
                            to={entry.targetLink.to}
                            className="inline-flex items-center gap-1.5 font-label text-[12.5px] font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
                          >
                            <span>{entry.targetLink.label}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 04: Comprendre les simulations */}
            <section id="simulations" className="scroll-mt-16 space-y-6">
              <div className="border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
                <p className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                  04 · MÉTHODOLOGIE DE SIMULATION STRUCTURELLE
                </p>
                <h2 className="font-headline text-2xl font-bold mt-1">
                  Comprendre et lancer une simulation pas à pas
                </h2>
              </div>

              {/* 6 pipeline steps */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SIMULATION_PIPELINE.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 space-y-1.5"
                  >
                    <span className="font-mono text-[11.5px] font-bold text-light-primary dark:text-dark-primary">
                      PHASE 0{item.step}
                    </span>
                    <h3 className="font-headline text-[15px] font-bold">{item.title}</h3>
                    <p className="text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Diagram reading strip */}
              <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 sm:p-5 space-y-3">
                <h3 className="font-headline text-[15.5px] font-bold">
                  Comment lire les diagrammes N, V, M et les déplacements
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3">
                    <p className="font-mono font-bold text-light-on-surface dark:text-dark-on-surface mb-1">
                      Effort normal N
                    </p>
                    <p>Traction ou compression axiale dans les poteaux et traverses (kN dans Lab 1).</p>
                  </div>
                  <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3">
                    <p className="font-mono font-bold text-light-on-surface dark:text-dark-on-surface mb-1">
                      Effort tranchant V(x)
                    </p>
                    <p>Saute au droit des appuis et charges ponctuelles ; nul aux extrema du moment fléchissant.</p>
                  </div>
                  <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3">
                    <p className="font-mono font-bold text-light-on-surface dark:text-dark-on-surface mb-1">
                      Moment fléchissant M(x)
                    </p>
                    <p>Sur /mvp, M = P·L/4 au centre d’une travée bi-appuyée ou −w·L²/2 à l’encastrement.</p>
                  </div>
                  <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3">
                    <p className="font-mono font-bold text-light-on-surface dark:text-dark-on-surface mb-1">
                      Flèche v(x) / δ_z
                    </p>
                    <p>Vérifiez le déplacement réel en m (/mvp) ou mm (Lab 1) face au critère de flèche L/250 ou L/300.</p>
                  </div>
                </div>
              </div>

              <SimulationVsVisualIllustration />
            </section>

            {/* SECTION 05: Utiliser le tuteur IA */}
            <section id="tuteur-ia" className="scroll-mt-16 space-y-6">
              <div className="border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
                <p className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                  05 · ASSISTANCE PÉDAGOGIQUE PAR IA
                </p>
                <h2 className="font-headline text-2xl font-bold mt-1">
                  Utiliser efficacement le tuteur IA
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 space-y-2.5">
                  <h3 className="font-headline text-[15px] font-bold">
                    Comment obtenir des réponses utiles et vérifiables
                  </h3>
                  <ol className="space-y-2 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant list-decimal pl-4">
                    <li>
                      Exécutez d’abord votre modèle dans le Lab 1 (<code className="font-mono text-[12px]">/lab1/lab-structural</code>) :
                      le Tuteur IA reçoit automatiquement le résumé chiffré du solveur (statut, M_max, V_max, flèche, λcr).
                    </li>
                    <li>
                      Si vous travaillez sur une notion théorique précise, ouvrez d’abord sa fiche dans{' '}
                      <Link to="/lab1/library" className="text-light-primary dark:text-dark-primary font-medium hover:underline">
                        /lab1/library
                      </Link>{' '}
                      et cliquez sur « Explain with AI Tutor » pour l’épingler au contexte.
                    </li>
                    <li>
                      Posez des questions ciblées (« Pourquoi la matrice [K] est-elle singulière ? », « Comment vérifier la flèche L/300 sur la travée 1 ? »).
                    </li>
                    <li>
                      Dépliez les 3 indices progressifs avant de conclure, puis contrôlez les équations citées face aux résultats du solveur.
                    </li>
                  </ol>
                </div>

                <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 space-y-2.5">
                  <h3 className="font-headline text-[15px] font-bold">
                    Prérequis techniques & limites du tuteur IA
                  </h3>
                  <ul className="space-y-2 text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant list-disc pl-4">
                    <li>
                      Le service serveur <code className="font-mono text-[12px]">POST /api/tutor</code> exige la variable
                      d’environnement <code className="font-mono text-[12px]">GEMINI_API_KEY</code> configurée sur le backend (sinon l’API renvoie HTTP 503).
                    </li>
                    <li>
                      L’historique envoyé par requête conserve les 6 derniers échanges pour préserver le fil pédagogique.
                    </li>
                    <li>
                      La réponse IA n’effectue pas de recalcul éléments finis : en cas de doute sur une valeur numérique, fiez-vous exclusivement aux sorties du solveur et aux benchmarks NAFEMS du Lab 4.
                    </li>
                  </ul>
                </div>
              </div>

              <AiTutorPipelineIllustration />
            </section>

            {/* SECTION 06: Précautions & limites identifiées */}
            <section id="vigilance" className="scroll-mt-16 space-y-5">
              <div className="border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
                <p className="font-mono text-[12px] font-semibold text-light-tertiary dark:text-dark-tertiary">
                  06 · TRANSPARENCE & ÉTAT ACTUEL DE LA PLATEFORME
                </p>
                <h2 className="font-headline text-2xl font-bold mt-1">
                  Précautions scientifiques et fonctionnalités absentes identifiées
                </h2>
              </div>

              <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-5 space-y-3">
                <div className="flex items-center gap-2 font-headline text-[15.5px] font-bold">
                  <ShieldAlert className="w-5 h-5 text-light-tertiary dark:text-dark-tertiary shrink-0" aria-hidden="true" />
                  <span>Ce qu’il faut savoir avant d’exploiter vos résultats</span>
                </div>
                <ul className="space-y-2 text-[13.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant list-disc pl-5">
                  <li>
                    <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Persistance locale navigateur :
                    </span>{' '}
                    les scénarios sauvegardés dans le Lab 2, les progressions/cohortes du Lab 3, l’historique du Lab 4 et les états de gouvernance du Lab 5 sont stockés dans le{' '}
                    <code className="font-mono text-[12px]">localStorage</code> du navigateur (pas de base de données multi-utilisateurs distante).
                  </li>
                  <li>
                    <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Bibliothèque PDF vs interface web :
                    </span>{' '}
                    les 150 PDF de <code className="font-mono text-[12px]">/bibliotheque/</code> ne disposent pas encore d’une visionneuse ni d’une recherche plein texte directement dans le frontend.
                  </li>
                  <li>
                    <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Thèmes non couverts :
                    </span>{' '}
                    aucun cours de <strong>Béton armé</strong> (Eurocode 2 / BAEL) ni de norme complète protégée (Eurocode 3) n’est présent dans <code className="font-mono text-[12px]">/bibliotheque/</code>.
                  </li>
                  <li>
                    <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Portée des solveurs :
                    </span>{' '}
                    seule la route <code className="font-mono text-[12px]">/mvp</code> interroge un solveur poutre backend (<code className="font-mono text-[12px]">POST /simulate</code>) ; le Lab 1 exécute un solveur portique 2D Euler-Bernoulli côté client, et le Lab 5 simule l’interface d’administration MPI/FAIR sans cluster HPC connecté.
                  </li>
                </ul>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Copy,
  Database,
  FileText,
  FolderOpen,
  Search,
  Sparkles,
} from 'lucide-react';

interface PreviewDoc {
  id: string;
  code: string;
  category: string;
  title: string;
  authors: string;
  equation: string;
  equationLabel: string;
  bibtex: string;
  note: string;
}

const LIBRARY_PREVIEW_DOCS: readonly PreviewDoc[] = [
  {
    id: 'sl-note-042',
    code: 'SL-NOTE-042',
    category: 'Structural Mechanics',
    title: 'Matrix Stiffness Method for Planar Frames (Euler-Bernoulli)',
    authors: 'StructuraLab Engineering Reference',
    equation: 'k_e = (E·I / L³) · [12, 6L, ... ; 6L, 4L², ...]   |   K · u = F',
    equationLabel: 'Assemblage matriciel 2D',
    bibtex: '@techreport{structuralab2025slnote042, title={Matrix Stiffness Method}, ...}',
    note: 'Utilisé par le solveur du Lab 1 (/lab1/lab-structural).',
  },
  {
    id: 'en-1993',
    code: 'EN 1993-1-1',
    category: 'Eurocodes',
    title: 'Eurocode 3 §6.2.5 — Moment résistant plastique Mc,Rd (Extrait démo)',
    authors: 'CEN / Fiche synthétique Lab 1',
    equation: 'M_c,Rd = (W_pl,y · f_y) / γ_M0',
    equationLabel: 'Vérification section Classe 1 & 2',
    bibtex: '@techreport{cen2005eurocode3, title={EN 1993-1-1}, year={2005}}',
    note: 'Extrait pédagogique uniquement : la norme complète protégée est absente du dépôt.',
  },
];

export function LibraryWorkflowIllustration() {
  const [selectedDocId, setSelectedDocId] = useState<string>('sl-note-042');
  const activeDoc =
    LIBRARY_PREVIEW_DOCS.find((doc) => doc.id === selectedDocId) ?? LIBRARY_PREVIEW_DOCS[0];

  return (
    <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
      <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
          <span className="font-headline text-[13.5px] font-semibold">
            Aperçu réel : parcours d’une fiche dans /lab1/library vs archive PDF du dépôt
          </span>
        </div>
        <Link
          to="/lab1/library"
          className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
        >
          <span>Ouvrir /lab1/library</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Annotated 3-zone schematic mirroring /lab1/library */}
        <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80">
            <div className="flex items-center gap-2 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="px-1.5 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-semibold text-light-on-surface dark:text-dark-on-surface">
                1. Filtrer / Rechercher
              </span>
              <span>Onglets par domaine + barre de recherche dans l’en-tête du Lab 1</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-[11.5px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <Search className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>ex: Timoshenko, Terzaghi, SL-NOTE-042</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Column 1: Document cards */}
            <div className="lg:col-span-5 space-y-2">
              <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                2. Sélectionner une fiche de référence :
              </p>
              {LIBRARY_PREVIEW_DOCS.map((doc) => {
                const selected = doc.id === activeDoc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full text-left p-3 rounded-md border transition-colors cursor-pointer ${
                      selected
                        ? 'border-light-primary dark:border-dark-primary bg-light-surface-container dark:bg-dark-surface-container'
                        : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] mb-1">
                      <span className="font-semibold text-light-primary dark:text-dark-primary">
                        {doc.code}
                      </span>
                      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {doc.category}
                      </span>
                    </div>
                    <p className="font-label text-[12.5px] font-semibold leading-snug text-light-on-surface dark:text-dark-on-surface">
                      {doc.title}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Column 2: Preview & AI Tutor handoff */}
            <div className="lg:col-span-7 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-3.5 flex flex-col justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5">
                  3. Inspecter l’équation & envoyer vers le Tuteur IA :
                </p>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-headline text-[13.5px] font-bold">{activeDoc.title}</span>
                </div>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2.5">
                  {activeDoc.authors}
                </p>

                <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-2.5 mb-2.5">
                  <p className="font-mono text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                    {activeDoc.equationLabel}
                  </p>
                  <p className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary break-words">
                    {activeDoc.equation}
                  </p>
                </div>

                <p className="text-[12px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeDoc.note}
                </p>
              </div>

              <div className="pt-2.5 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <Copy className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Copy BibTeX</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary font-label text-[11.5px] font-semibold">
                  <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Explain with AI Tutor → /lab1/ai-tutor</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Contrast strip: Repo PDF archive vs Frontend libraries */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3">
            <div className="flex items-center gap-2 mb-1">
              <FolderOpen className="w-4 h-4 text-light-tertiary dark:text-dark-tertiary shrink-0" aria-hidden="true" />
              <span className="font-headline text-[13px] font-bold">
                Archive dépôt : /bibliotheque/ (150 PDF)
              </span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Polycopiés complets (RDM Biskra, MIT 2.080J, MEF CMAP/MIT 2.092, Analyse numérique) + index{' '}
              <code className="font-mono text-[11.5px]">StructuraLab_Catalogue_General.csv</code>.
              Consultable sur le dépôt ou le poste local (aucun lecteur PDF intégré dans le web).
            </p>
          </div>

          <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
              <span className="font-headline text-[13px] font-bold">
                Bibliothèques web intégrées (Labs 1, 2 & 4)
              </span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Fiches synthétiques dans <code className="font-mono text-[11.5px]">/lab1/library</code>,
              équations évaluées en direct dans <code className="font-mono text-[11.5px]">/lab2/library</code> et
              conventions SI / V&V dans <code className="font-mono text-[11.5px]">/lab4/docs</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SimPreset {
  id: 'ss' | 'cantilever';
  label: string;
  config: string;
  solverValues: Array<{ name: string; value: string; note: string }>;
  amplificationLabel: string;
  signNote: string;
}

const SIM_PRESETS: readonly SimPreset[] = [
  {
    id: 'ss',
    label: 'Poutre sur 2 appuis (L = 6 m, P = 12 kN au centre)',
    config: 'E = 200e9 Pa · I = 8.0e-5 m⁴ · Force ponctuelle P = 12 000 N en x = 3,0 m',
    solverValues: [
      { name: 'Réactions R_A, R_B', value: '6 000 N', note: 'Vers le haut (équilibre statique)' },
      { name: 'Effort tranchant |V|_max', value: '6 000 N', note: 'Saut de +6 kN à −6 kN en x = 3 m' },
      { name: 'Moment fléchissant |M|_max', value: '18 000 N·m', note: 'M = P·L / 4 à mi-travée' },
      { name: 'Flèche max |v|_max', value: '0,003375 m', note: 'Soit 3,375 mm (v = P·L³ / 48EI)' },
    ],
    amplificationLabel: 'Déformée tracée avec facteur ×100 à ×250',
    signNote: 'Convention /mvp : v > 0 vers le bas. La courbe affichée est amplifiée visuellement.',
  },
  {
    id: 'cantilever',
    label: 'Console encastrée à gauche (L = 4 m, w = 5 kN/m)',
    config: 'E = 200e9 Pa · I = 8.0e-5 m⁴ · Charge répartie w = 5 000 N/m sur [0, 4 m]',
    solverValues: [
      { name: 'Réaction d’appui R_A', value: '20 000 N', note: 'Moment d’encastrement |M_A| = 40 000 N·m' },
      { name: 'Effort tranchant |V|_max', value: '20 000 N', note: 'Maximal à l’encastrement x = 0' },
      { name: 'Moment fléchissant |M|_max', value: '40 000 N·m', note: 'M = −w·L² / 2 en x = 0 (fibre sup. tendue)' },
      { name: 'Flèche en bout v(L)', value: '0,02000 m', note: 'Soit 20,0 mm (v = w·L⁴ / 8EI)' },
    ],
    amplificationLabel: 'Déformée amplifiée à l’écran pour rendre la courbure lisible',
    signNote: 'Ne jamais mesurer la flèche à la règle sur le schéma : lire |v|_max en mètres.',
  },
];

export function SimulationVsVisualIllustration() {
  const [presetId, setPresetId] = useState<'ss' | 'cantilever'>('ss');
  const preset = SIM_PRESETS.find((p) => p.id === presetId) ?? SIM_PRESETS[0];

  return (
    <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
      <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-headline text-[13.5px] font-semibold">
            Distinguer grandeurs calculées (SI) et visualisation pédagogique amplifiée
          </p>
          <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {preset.config}
          </p>
        </div>

        <div className="inline-flex rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-0.5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
          {SIM_PRESETS.map((item) => {
            const active = item.id === preset.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPresetId(item.id)}
                className={`px-2.5 py-1 rounded text-[11.5px] font-label font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {item.id === 'ss' ? '2 appuis' : 'Console'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Deterministic Solver Results */}
        <div className="lg:col-span-6 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 font-headline text-[13px] font-bold text-light-secondary dark:text-dark-secondary">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>1. Sorties déterministes du solveur</span>
              </span>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Calcul exact
              </span>
            </div>

            <div className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant/70">
              {preset.solverValues.map((row) => (
                <div key={row.name} className="py-2.5 flex items-baseline justify-between gap-3">
                  <div>
                    <p className="font-label text-[12.5px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {row.name}
                    </p>
                    <p className="text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {row.note}
                    </p>
                  </div>
                  <span className="font-mono text-[13px] font-bold tabular-nums text-light-primary dark:text-dark-primary shrink-0">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 flex flex-wrap items-center justify-between gap-2">
            <Link
              to="/mvp"
              className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
            >
              <span>Tester ce cas sur /mvp</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/lab1/lab-structural"
              className="inline-flex items-center gap-1.5 font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              <span>Version portique Lab 1</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Right: Pedagogical SVG Visualization */}
        <div className="lg:col-span-6 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-headline text-[13px] font-bold text-light-on-surface dark:text-dark-on-surface">
                2. Visualisation pédagogique (déformée amplifiée)
              </span>
              <span className="font-mono text-[11px] text-light-tertiary dark:text-dark-tertiary">
                {preset.id === 'ss' ? '×150 visuel' : '×25 visuel'}
              </span>
            </div>

            <svg
              viewBox="0 0 360 150"
              role="img"
              aria-label={`Schéma de poutre et déformée amplifiée pour ${preset.label}`}
              className="w-full h-auto rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low dark:bg-dark-surface-container-low my-2"
            >
              {/* Reference axis */}
              <line
                x1="40"
                y1="56"
                x2="320"
                y2="56"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {preset.id === 'ss' ? (
                <>
                  {/* Load arrow at midspan */}
                  <line x1="180" y1="16" x2="180" y2="50" stroke="#EF4444" strokeWidth="2" />
                  <polygon points="180,54 175,44 185,44" fill="#EF4444" />
                  <text x="190" y="30" fill="#EF4444" fontSize="10" fontFamily="monospace">
                    P = 12 kN
                  </text>
                  {/* Supports */}
                  <polygon points="40,56 32,70 48,70" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <polygon points="320,56 312,70 328,70" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  {/* Amplified deflected curve */}
                  <path
                    d="M 40 56 Q 180 128 320 56"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.5"
                  />
                  <line x1="180" y1="56" x2="180" y2="92" stroke="#3B82F6" strokeWidth="1" strokeDasharray="2 2" />
                  <text x="186" y="106" fill="#3B82F6" fontSize="10" fontFamily="monospace">
                    v_max = 3,38 mm (amplifié)
                  </text>
                </>
              ) : (
                <>
                  {/* Fixed wall */}
                  <line x1="40" y1="30" x2="40" y2="88" stroke="currentColor" strokeWidth="3" />
                  <line x1="30" y1="36" x2="40" y2="46" stroke="currentColor" strokeWidth="1.2" />
                  <line x1="30" y1="50" x2="40" y2="60" stroke="currentColor" strokeWidth="1.2" />
                  <line x1="30" y1="64" x2="40" y2="74" stroke="currentColor" strokeWidth="1.2" />
                  {/* Uniform load arrows */}
                  {[70, 120, 170, 220, 270, 315].map((x) => (
                    <g key={x}>
                      <line x1={x} y1="24" x2={x} y2="50" stroke="#EF4444" strokeWidth="1.5" />
                      <polygon points={`${x},54 ${x - 3.5},47 ${x + 3.5},47`} fill="#EF4444" />
                    </g>
                  ))}
                  <line x1="40" y1="24" x2="320" y2="24" stroke="#EF4444" strokeWidth="1.5" />
                  <text x="130" y="17" fill="#EF4444" fontSize="10" fontFamily="monospace">
                    w = 5 kN/m
                  </text>
                  {/* Cantilever amplified curve */}
                  <path
                    d="M 40 56 C 140 56, 230 78, 320 116"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2.5"
                  />
                  <line x1="320" y1="56" x2="320" y2="116" stroke="#3B82F6" strokeWidth="1" strokeDasharray="2 2" />
                  <text x="180" y="134" fill="#3B82F6" fontSize="10" fontFamily="monospace">
                    v(L) = 20,0 mm (amplifié)
                  </text>
                </>
              )}
            </svg>
          </div>

          <div className="space-y-1.5 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <p className="font-medium text-light-on-surface dark:text-dark-on-surface">
              {preset.amplificationLabel}
            </p>
            <p>{preset.signNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AiTutorPipelineIllustration() {
  const stages = [
    {
      step: '01',
      title: 'Solveur déterministe',
      detail: 'Le modèle structurel calcule d’abord [K]·u = F, N/V/M, δmax et λcr dans le Lab 1.',
      icon: Database,
    },
    {
      step: '02',
      title: 'Injection du contexte',
      detail: 'Le frontend sérialise le résumé chiffré (buildSolverContextSummary) + l’éventuelle fiche /lab1/library.',
      icon: FileText,
    },
    {
      step: '03',
      title: 'Requête POST /api/tutor',
      detail: 'Le serveur Express appelle le modèle (si GEMINI_API_KEY est configurée) avec garde-fous pédagogiques.',
      icon: Bot,
    },
    {
      step: '04',
      title: 'Réponse structurée',
      detail: 'Explication physique, équations de rappel, 3 indices gradués et citations vérifiables.',
      icon: Sparkles,
    },
  ];

  return (
    <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-headline text-[13.5px] font-semibold">
          Chaîne réelle du Tuteur IA dans StructuraLab (/lab1/ai-tutor)
        </p>
        <Link
          to="/lab1/ai-tutor"
          className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
        >
          <span>Ouvrir le Tuteur IA (Lab 1)</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {stages.map((stage) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.step}
              className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3.5 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-light-primary dark:text-dark-primary">
                  ÉTAPE {stage.step}
                </span>
                <Icon className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
              </div>
              <p className="font-headline text-[13px] font-bold text-light-on-surface dark:text-dark-on-surface">
                {stage.title}
              </p>
              <p className="text-[12px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {stage.detail}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-3.5 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-light-tertiary dark:text-dark-tertiary mt-0.5 shrink-0" aria-hidden="true" />
        <div className="text-[12.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
            Séparation des rôles :
          </span>{' '}
          le tuteur IA aide à interpréter vos résultats et à retrouver les formules ; il ne remplace jamais le solveur déterministe ni une note de calcul réglementaire. Côté serveur, la route contractuelle{' '}
          <code className="font-mono text-[11.5px]">POST /tutor/ask</code> existe également pour le MVP v1.0, mais la page <code className="font-mono text-[11.5px]">/mvp</code> ne dispose pas encore d’interface de chat reliée.
        </div>
      </div>
    </div>
  );
}

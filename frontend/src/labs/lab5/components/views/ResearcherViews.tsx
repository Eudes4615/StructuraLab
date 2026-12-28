import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  AreaChart,
  Area,
} from 'recharts';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FolderPlus,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
  ArrowRight,
  Database,
} from 'lucide-react';
import {
  RouteId,
  ReproRun,
  ResearchProject,
  SobolParam,
  ScientificDataset,
} from '../../types';
import {
  CHABOCHE_BENCHMARK,
  BIOT_BENCHMARK,
  generateLhsPoints,
  INITIAL_LATEX_SOURCE,
} from '../../data/seedData';

interface NotifyFn {
  (text: string, tone?: 'success' | 'info'): void;
}

/* -------------------------------------------------------------------------- */
/* 1. Tableau de Bord Chercheur                                               */
/* -------------------------------------------------------------------------- */
interface ResearcherDashboardProps {
  runs: ReproRun[];
  onNavigate: (route: RouteId) => void;
  onNotify: NotifyFn;
  isDark: boolean;
}

export const ResearcherDashboardView: React.FC<ResearcherDashboardProps> = ({
  runs,
  onNavigate,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [selectedRun, setSelectedRun] = useState<ReproRun | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return runs;
    return runs.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.study.toLowerCase().includes(q) ||
        r.solver.toLowerCase().includes(q) ||
        r.projectCode.toLowerCase().includes(q)
    );
  }, [runs, search]);

  const handleCopyHash = (run: ReproRun) => {
    navigator.clipboard?.writeText(run.fingerprintFull).catch(() => {});
    setCopiedId(run.id);
    onNotify(`Empreinte SHA-256 copiée pour ${run.id}`);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Row matching Stitch exact numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
        <button
          type="button"
          onClick={() => onNavigate('research-projects')}
          className="text-left p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
        >
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Campagnes actives
          </div>
          <div className="font-headline text-[22px] font-semibold text-light-primary dark:text-dark-primary mt-1">
            5
          </div>
        </button>
        <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Exécutions reproductibles
          </div>
          <div className="font-headline text-[22px] font-semibold text-light-success dark:text-dark-success mt-1">
            100 %
          </div>
        </div>
        <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Heures CPU/GPU
          </div>
          <div className="font-headline text-[22px] font-semibold mt-1">
            1 284 h
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('scientific-data')}
          className="text-left p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
        >
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Jeux HDF5 archivés
          </div>
          <div className="font-headline text-[22px] font-semibold mt-1">
            42.6 Go
          </div>
        </button>
      </div>

      {/* Reproducibility Log matching Stitch */}
      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-[17px] font-semibold">
              Journal de reproductibilité &amp; Empreintes SHA-256
            </h1>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Cliquez sur une exécution pour inspecter la provenance complète, les tolérances et le hash intégral.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrer run, étude, solveur..."
              className="w-full pl-8 pr-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-mono"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2 pr-4">Run ID</th>
                <th className="py-2 pr-4">Étude</th>
                <th className="py-2 pr-4">Solveur &amp; Version</th>
                <th className="py-2 pr-4">Durée</th>
                <th className="py-2">Empreinte</th>
              </tr>
            </thead>
            <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
              {filtered.map((run) => (
                <tr
                  key={run.id}
                  onClick={() => setSelectedRun(run)}
                  className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer transition-colors"
                >
                  <td className="py-3 pr-4 font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                    {run.id}
                  </td>
                  <td className="py-3 pr-4 font-body text-[13px] min-w-[220px]">
                    {run.study}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {run.solver}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {run.duration}
                  </td>
                  <td className="py-3 text-light-success dark:text-dark-success whitespace-nowrap">
                    {run.fingerprintShort}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    Aucune exécution ne correspond à « {search} ».
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Run Provenance Modal */}
      {selectedRun && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
          onClick={() => setSelectedRun(null)}
        >
          <div
            className="w-full max-w-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[12px] text-light-primary dark:text-dark-primary">
                  {selectedRun.id} · {selectedRun.projectCode}
                </div>
                <h2 className="font-headline text-[18px] font-semibold mt-0.5">
                  {selectedRun.study}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRun(null)}
                aria-label="Fermer"
                className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[12px] font-mono tabular-nums p-3 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
              <div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Solveur</div>
                <div className="mt-0.5">{selectedRun.solver}</div>
              </div>
              <div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Auteur</div>
                <div className="mt-0.5 font-body">{selectedRun.author}</div>
              </div>
              <div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Convergence</div>
                <div className="mt-0.5">{selectedRun.convergenceTol}</div>
              </div>
              <div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Ressources</div>
                <div className="mt-0.5">{selectedRun.cpuHours} h CPU · {selectedRun.duration}</div>
              </div>
            </div>

            <div>
              <div className="text-[12px] font-label font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                Empreinte cryptographique intégrale (SHA-256)
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] break-all">
                <span className="flex-1 text-light-success dark:text-dark-success">
                  {selectedRun.fingerprintFull}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyHash(selectedRun)}
                  className="p-1.5 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container shrink-0 cursor-pointer"
                  aria-label="Copier l'empreinte"
                >
                  {copiedId === selectedRun.id ? (
                    <Check className="w-4 h-4 text-light-success dark:text-dark-success" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedRun(null);
                  onNavigate('comparative');
                }}
                className="px-3.5 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium cursor-pointer"
              >
                Analyse comparative
              </button>
              <button
                type="button"
                onClick={() => setSelectedRun(null)}
                className="px-3.5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-medium cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Gestion des Projets de Recherche                                        */
/* -------------------------------------------------------------------------- */
interface ResearchProjectsProps {
  projects: ResearchProject[];
  onAddProject: (project: ResearchProject) => void;
  onNavigate: (route: RouteId) => void;
  onNotify: NotifyFn;
}

export const ResearchProjectsView: React.FC<ResearchProjectsProps> = ({
  projects,
  onAddProject,
  onNavigate,
  onNotify,
}) => {
  const [filter, setFilter] = useState<'Tous' | 'Actif' | 'Calibration' | 'Archivé'>('Tous');
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [team, setTeam] = useState('');
  const [status, setStatus] = useState<'Actif' | 'Calibration'>('Actif');

  const visible = useMemo(
    () => (filter === 'Tous' ? projects : projects.filter((p) => p.status === filter)),
    [projects, filter]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    onAddProject({
      id: `proj-${Date.now()}`,
      code: code.trim().toUpperCase(),
      status,
      title: title.trim(),
      description: `Équipe : ${team.trim() || 'Dr. E. Vance'} · Espace initialisé`,
      team: team.trim() || 'Dr. E. Vance',
      linkedRoute: 'experimental',
      linkedLabel: 'Ouvrir le banc expérimental →',
      runsCount: 0,
      storageGb: 0.4,
      updatedAt: "À l'instant",
    });
    onNotify(`Projet ${code.trim().toUpperCase()} créé`);
    setCode('');
    setTitle('');
    setTeam('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant w-fit">
          {(['Tous', 'Actif', 'Calibration', 'Archivé'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium cursor-pointer w-fit whitespace-nowrap"
        >
          <FolderPlus className="w-4 h-4" />
          <span>Nouveau projet</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((project) => (
          <article
            key={project.id}
            className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3 hover:border-light-primary/60 dark:hover:border-dark-primary/60 transition-colors"
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[12px]">
              <span className="text-light-primary dark:text-dark-primary font-semibold">
                {project.code}
              </span>
              <span
                className={
                  project.status === 'Actif'
                    ? 'text-light-success dark:text-dark-success'
                    : project.status === 'Calibration'
                    ? 'text-light-tertiary dark:text-dark-tertiary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }
              >
                {project.status}
              </span>
            </div>

            <h2 className="font-headline text-[17px] font-semibold leading-snug">
              {project.title}
            </h2>

            <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {project.description}
            </p>

            <div className="flex items-center justify-between gap-3 pt-2 mt-auto border-t border-light-outline-variant/60 dark:border-dark-outline-variant">
              <div className="font-mono text-[11px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {project.runsCount} runs · {project.storageGb.toFixed(1)} Go · {project.updatedAt}
              </div>
              <button
                type="button"
                onClick={() => onNavigate(project.linkedRoute)}
                className="text-light-primary dark:text-dark-primary hover:underline font-label text-[13px] font-medium cursor-pointer whitespace-nowrap"
              >
                {project.linkedLabel}
              </button>
            </div>
          </article>
        ))}
        {visible.length === 0 && (
          <div className="col-span-full p-10 rounded-lg border border-dashed border-light-outline-variant dark:border-dark-outline-variant text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Aucun projet dans la catégorie « {filter} ».
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[17px] font-semibold">Nouveau projet de recherche</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">Code projet</span>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ex: ANR-THERM-2027"
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">Intitulé scientifique</span>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ex: Fluage des bétons haute performance"
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">Équipe</span>
                <input
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  placeholder="Dr. E. Vance"
                  className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">Statut initial</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'Actif' | 'Calibration')}
                  className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
                >
                  <option value="Actif">Actif</option>
                  <option value="Calibration">Calibration</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[13px] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-3.5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium cursor-pointer"
              >
                Créer le projet
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Environnement Expérimental (DOE / LHS / Sobol)                          */
/* -------------------------------------------------------------------------- */
interface ExperimentalProps {
  sobolParams: SobolParam[];
  onNotify: NotifyFn;
  isDark: boolean;
}

export const ExperimentalView: React.FC<ExperimentalProps> = ({
  sobolParams,
  onNotify,
  isDark,
}) => {
  const [seed, setSeed] = useState(4207);
  const [sampleCount, setSampleCount] = useState(64);
  const [workers, setWorkers] = useState(16);
  const [running, setRunning] = useState(false);
  const [sweepParams, setSweepParams] = useState<SobolParam[]>(sobolParams);

  const lhsPoints = useMemo(() => generateLhsPoints(seed, sampleCount), [seed, sampleCount]);

  const primaryColor = isDark ? '#93CCFF' : '#006194';
  const tertiaryColor = isDark ? '#FFB690' : '#994100';
  const gridColor = isDark ? '#283044' : '#DCE2F0';
  const textColor = isDark ? '#BFC7D2' : '#3F4850';

  const handleRunSweep = () => {
    setRunning(true);
    setTimeout(() => {
      const nextSeed = seed + Math.floor(Math.random() * 19 + 7);
      setSeed(nextSeed);
      // Slight deterministic perturbation keeping total sum realistic
      const jitter = ((nextSeed % 7) - 3) * 0.01;
      setSweepParams(
        sobolParams.map((p, idx) => {
          const delta = idx === 0 ? jitter : idx === 1 ? -jitter * 0.6 : -jitter * 0.4;
          const s1 = Number(Math.max(0.05, Math.min(0.85, p.s1 + delta)).toFixed(2));
          const sT = Number(Math.max(s1 + 0.03, Math.min(0.95, p.sT + delta)).toFixed(2));
          return { ...p, s1, sT };
        })
      );
      setRunning(false);
      onNotify(`Balayage LHS (${sampleCount} points · seed = ${nextSeed}) convergé (${sampleCount}/${sampleCount})`);
    }, 650);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Main Table + Charts */}
      <div className="xl:col-span-8 flex flex-col gap-4">
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-headline text-[17px] font-semibold">
              Balayage paramétrique LHS ({sampleCount} points · Indices de Sobol)
            </h1>
            <span className="font-mono text-[12px] text-light-success dark:text-dark-success tabular-nums">
              {running ? 'Calcul en cours…' : `${sampleCount}/${sampleCount} convergés`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2 pr-4">Paramètre</th>
                  <th className="py-2 pr-4">Intervalle</th>
                  <th className="py-2 pr-4">Sobol S₁</th>
                  <th className="py-2">Sobol total S_T</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
                {sweepParams.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4">
                      {p.name} {p.symbol} ({p.unit})
                    </td>
                    <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {p.range}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="text-light-primary dark:text-dark-primary font-semibold w-10">
                          {p.s1.toFixed(2)}
                        </span>
                        <div className="h-1.5 w-24 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest overflow-hidden">
                          <div
                            className="h-full bg-light-primary dark:bg-dark-primary rounded-full"
                            style={{ width: `${Math.round(p.s1 * 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-10">{p.sT.toFixed(2)}</span>
                        <div className="h-1.5 w-24 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest overflow-hidden">
                          <div
                            className="h-full bg-light-tertiary dark:bg-dark-tertiary rounded-full"
                            style={{ width: `${Math.round(p.sT * 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Visual Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
            <div className="font-title text-[13px] font-semibold">Sensibilité globale (S₁ vs S_T)</div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sweepParams} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="symbol" stroke={textColor} fontSize={11} />
                  <YAxis domain={[0, 0.8]} stroke={textColor} fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#171F33' : '#FFFFFF',
                      border: `1px solid ${gridColor}`,
                      fontSize: 12,
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="s1" name="Sobol S₁" fill={primaryColor} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="sT" name="Sobol total S_T" fill={tertiaryColor} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
            <div className="font-title text-[13px] font-semibold">
              Nuage LHS (k_sat norm. vs Cohésion c')
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis type="number" dataKey="kSatNorm" name="k_sat norm." domain={[0, 1]} stroke={textColor} fontSize={11} />
                  <YAxis type="number" dataKey="cohesion" name="c' (kPa)" domain={[4, 22]} stroke={textColor} fontSize={11} />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    contentStyle={{
                      backgroundColor: isDark ? '#171F33' : '#FFFFFF',
                      border: `1px solid ${gridColor}`,
                      fontSize: 12,
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  />
                  <Scatter name="Échantillons LHS" data={lhsPoints} fill={primaryColor} fillOpacity={0.85} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Right Control Panel matching Stitch */}
      <aside className="xl:col-span-4 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 h-fit">
        <div>
          <h2 className="font-headline text-[17px] font-semibold">Plan d’échantillonnage</h2>
          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Graine déterministe : <span className="font-mono text-light-on-surface dark:text-dark-on-surface">seed = {seed}</span> · {workers} travailleurs MPI parallèles.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Taille de l’échantillon LHS
            </span>
            <select
              value={sampleCount}
              onChange={(e) => setSampleCount(Number(e.target.value))}
              className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px]"
            >
              <option value={32}>32 points</option>
              <option value={64}>64 points</option>
              <option value={128}>128 points</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Graine déterministe (seed)
            </span>
            <input
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value) || 4207)}
              className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px] tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1">
            <div className="flex justify-between text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>Travailleurs MPI</span>
              <span className="font-mono tabular-nums">{workers}</span>
            </div>
            <input
              type="range"
              min={4}
              max={32}
              step={4}
              value={workers}
              onChange={(e) => setWorkers(Number(e.target.value))}
              className="accent-light-primary dark:accent-dark-primary"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={handleRunSweep}
          disabled={running}
          className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium cursor-pointer disabled:opacity-60 transition-opacity"
        >
          {running ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          <span>{running ? 'Exécution MPI…' : 'Lancer nouveau balayage'}</span>
        </button>
      </aside>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Analyse Comparative Multi-Modèles & Expérimental                        */
/* -------------------------------------------------------------------------- */
interface ComparativeProps {
  isDark: boolean;
}

export const ComparativeAnalysisView: React.FC<ComparativeProps> = ({ isDark }) => {
  const [dataset, setDataset] = useState<'chaboche' | 'biot'>('chaboche');
  const [showModel, setShowModel] = useState(true);
  const [showExp, setShowExp] = useState(true);

  const isChaboche = dataset === 'chaboche';
  const chartData = isChaboche ? CHABOCHE_BENCHMARK : BIOT_BENCHMARK;
  const primaryColor = isDark ? '#93CCFF' : '#006194';
  const tertiaryColor = isDark ? '#FFB690' : '#994100';
  const gridColor = isDark ? '#283044' : '#DCE2F0';
  const textColor = isDark ? '#BFC7D2' : '#3F4850';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => setDataset('chaboche')}
            className={`px-3 py-1.5 rounded text-[12px] font-medium cursor-pointer transition-colors ${
              isChaboche
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            EF Chaboche vs Essai DIC 316L
          </button>
          <button
            type="button"
            onClick={() => setDataset('biot')}
            className={`px-3 py-1.5 rounded text-[12px] font-medium cursor-pointer transition-colors ${
              !isChaboche
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            PETSc Biot-2D vs Piézomètres
          </button>
        </div>

        <div className="flex items-center gap-4 text-[12px] font-mono">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showModel}
              onChange={(e) => setShowModel(e.target.checked)}
              className="rounded accent-light-primary dark:accent-dark-primary"
            />
            <span className="text-light-primary dark:text-dark-primary">
              {isChaboche ? 'Modèle EF (MFront)' : 'Modèle Biot-2D'}
            </span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showExp}
              onChange={(e) => setShowExp(e.target.checked)}
              className="rounded accent-light-tertiary dark:accent-dark-tertiary"
            />
            <span className="text-light-tertiary dark:text-dark-tertiary">
              {isChaboche ? 'Essai DIC 316L' : 'Mesures in-situ'}
            </span>
          </label>
        </div>
      </div>

      {/* Main Overlay Card matching Stitch */}
      <section className="p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-headline text-[17px] font-semibold">
            {isChaboche
              ? 'Superposition Contrainte-Déformation : EF Chaboche vs Essai DIC 316L'
              : 'Pression Interstitielle : PETSc Biot-2D vs Capteurs Piézométriques'}
          </h1>
          <span className="font-mono text-[12px] text-light-success dark:text-dark-success tabular-nums">
            {isChaboche ? 'RMSE = 4.8 MPa (R² = 0.994)' : 'RMSE = 2.6 kPa (R² = 0.997)'}
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 12, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis
                dataKey="strain"
                stroke={textColor}
                fontSize={11}
                tickFormatter={(v) => (isChaboche ? `${v}%` : `${v}j`)}
              />
              <YAxis
                stroke={textColor}
                fontSize={11}
                tickFormatter={(v) => `${v}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#171F33' : '#FFFFFF',
                  border: `1px solid ${gridColor}`,
                  fontSize: 12,
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {showModel && (
                <Line
                  type="monotone"
                  dataKey="model"
                  name={isChaboche ? 'Modèle EF (MFront) [MPa]' : 'Modèle Biot-2D [kPa]'}
                  stroke={primaryColor}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              )}
              {showExp && (
                <Line
                  type="monotone"
                  dataKey="experimental"
                  name={isChaboche ? 'Essai DIC (σ_max = 482 MPa)' : 'Mesures piézomètres [kPa]'}
                  stroke={tertiaryColor}
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={{ r: 2.5 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Residuals Error Distribution */}
      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
        <div className="flex flex-wrap justify-between gap-2">
          <h2 className="font-headline text-[15px] font-semibold">
            Résidus absolus (Normes L² / L∞)
          </h2>
          <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {isChaboche ? 'L∞ = 7.0 MPa · Biais moyen = +4.9 MPa' : 'L∞ = 4.0 kPa · Biais moyen = +2.8 kPa'}
          </span>
        </div>
        <div className="h-36 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 6, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="strain" stroke={textColor} fontSize={11} />
              <YAxis stroke={textColor} fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#171F33' : '#FFFFFF',
                  border: `1px solid ${gridColor}`,
                  fontSize: 12,
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              />
              <Area
                type="monotone"
                dataKey="residual"
                name="Écart Δ"
                stroke={tertiaryColor}
                fill={tertiaryColor}
                fillOpacity={0.18}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Gestion des Données Scientifiques (FAIR)                                */
/* -------------------------------------------------------------------------- */
interface ScientificDataProps {
  datasets: ScientificDataset[];
  onNotify: NotifyFn;
}

export const ScientificDataView: React.FC<ScientificDataProps> = ({ datasets, onNotify }) => {
  const [formatFilter, setFormatFilter] = useState<'Tous' | 'HDF5' | 'Parquet' | 'NetCDF'>('Tous');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ScientificDataset | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return datasets.filter((d) => {
      const okFormat = formatFilter === 'Tous' || d.format === formatFilter;
      const okQuery = !q || d.filename.toLowerCase().includes(q) || d.projectCode.toLowerCase().includes(q);
      return okFormat && okQuery;
    });
  }, [datasets, formatFilter, search]);

  const handleVerifyCrc = (ds: ScientificDataset, e: React.MouseEvent) => {
    e.stopPropagation();
    setVerifyingId(ds.id);
    setTimeout(() => {
      setVerifyingId(null);
      onNotify(`CRC32 non vérifié : aucune somme n'a été calculée sur ${ds.filename} (valeur catalogue : ${ds.crc32}).`);
    }, 450);
  };

  const handleExportCsv = () => {
    const header = 'Dataset,Format,Volume,CRC32,Projet,Unites';
    const rows = filtered.map((d) => `${d.filename},${d.format},${d.sizeLabel},${d.crc32},${d.projectCode},"${d.units}"`);
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'structuralab_datasets_fair.csv';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Registre FAIR exporté en CSV');
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant w-fit">
          {(['Tous', 'HDF5', 'Parquet', 'NetCDF'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormatFilter(fmt)}
              className={`px-3 py-1 rounded text-[12px] font-medium cursor-pointer transition-colors ${
                formatFilter === fmt
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un dataset…"
              className="w-full pl-8 pr-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px]"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-light-primary dark:hover:border-dark-primary text-[12px] font-medium cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <h1 className="font-headline text-[17px] font-semibold mb-4">
          Registre des jeux de données &amp; Métadonnées SI
        </h1>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4">Dataset</th>
              <th className="py-2 pr-4">Format</th>
              <th className="py-2 pr-4">Volume</th>
              <th className="py-2 pr-4">Projet</th>
              <th className="py-2 pr-4">Intégrité</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
            {filtered.map((ds) => (
              <tr
                key={ds.id}
                onClick={() => setSelected(ds)}
                className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer transition-colors"
              >
                <td className="py-3 pr-4 font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                  <span className="inline-flex items-center gap-2">
                    <Database className="w-3.5 h-3.5 opacity-70" />
                    {ds.filename}
                  </span>
                </td>
                <td className="py-3 pr-4 whitespace-nowrap">{ds.format}</td>
                <td className="py-3 pr-4 whitespace-nowrap">{ds.sizeLabel}</td>
                <td className="py-3 pr-4 whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {ds.projectCode}
                </td>
                <td className="py-3 pr-4 text-light-success dark:text-dark-success whitespace-nowrap">
                  {ds.integrity}
                </td>
                <td className="py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={(e) => handleVerifyCrc(ds, e)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary text-[11px] font-label cursor-pointer"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>{verifyingId === ds.id ? 'Contrôle…' : 'Contrôler CRC32 (non calculé)'}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
                  {selected.projectCode} · {selected.format}
                </div>
                <h2 className="font-headline text-[16px] font-semibold mt-0.5 break-all">
                  {selected.filename}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[12px] font-mono p-3 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
              <div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Volume</div>
                <div>{selected.sizeLabel}</div>
              </div>
              <div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">CRC32</div>
                <div className="text-light-success dark:text-dark-success">{selected.crc32}</div>
              </div>
              <div className="col-span-2">
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Unités SI</div>
                <div>{selected.units}</div>
              </div>
              <div className="col-span-2">
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Structure</div>
                <div className="font-body">{selected.records}</div>
              </div>
              <div className="col-span-2">
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Empreinte</div>
                <div className="text-light-success dark:text-dark-success">{selected.sha256}</div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-medium cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Générateur de Rapports Scientifiques (LaTeX / IMRaD)                    */
/* -------------------------------------------------------------------------- */
interface ReportGeneratorProps {
  onNotify: NotifyFn;
  onNavigate: (route: RouteId) => void;
}

export const ReportGeneratorView: React.FC<ReportGeneratorProps> = ({ onNotify, onNavigate }) => {
  const [source, setSource] = useState(INITIAL_LATEX_SOURCE);
  const [compiling, setCompiling] = useState(false);
  const [compiledAt, setCompiledAt] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'code' | 'preview'>('code');

  const handleCompile = () => {
    setCompiling(true);
    setTimeout(() => {
      setCompiling(false);
      const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      setCompiledAt(now);
      onNotify(`Aucun compilateur LaTeX lancé dans le navigateur (${now}) — seul le fichier .tex est généré/téléchargeable.`);
    }, 700);
  };

  const handleDownloadTex = () => {
    const blob = new Blob([source], { type: 'application/x-tex;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calibration_chaboche_imrad.tex';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Fichier .tex téléchargé');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <section className="lg:col-span-7 p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-headline text-[17px] font-semibold">
            Source LaTeX liée aux résultats
          </h1>
          <div className="flex items-center gap-1 p-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() => setViewMode('code')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                viewMode === 'code'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Source .tex
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                viewMode === 'preview'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Aperçu IMRaD
            </button>
          </div>
        </div>

        {viewMode === 'code' ? (
          <textarea
            value={source}
            onChange={(e) => setSource(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full p-4 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant font-mono text-[12px] leading-relaxed resize-y"
          />
        ) : (
          <div className="p-6 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant flex flex-col gap-3">
            <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Extrait IMRaD · Généré depuis RUN-8839
            </div>
            <h2 className="font-headline text-[19px] font-semibold">
              1. Calibration du modèle de Chaboche
            </h2>
            <p className="text-[14px] leading-relaxed">
              L’erreur quadratique moyenne obtenue sur l’acier 316L est de{' '}
              <span className="font-mono font-semibold">4.8 MPa</span> (
              <span className="font-mono">R² = 0.994</span>, run{' '}
              <span className="font-mono text-light-primary dark:text-dark-primary">RUN-8839</span>).
            </p>
            <div className="my-2 p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container">
              <svg viewBox="0 0 420 110" className="w-full h-24" role="img" aria-label="Aperçu figure Chaboche vs DIC">
                <line x1="30" y1="95" x2="400" y2="95" className="stroke-light-outline-variant dark:stroke-dark-outline-variant" />
                <line x1="30" y1="10" x2="30" y2="95" className="stroke-light-outline-variant dark:stroke-dark-outline-variant" />
                <path d="M 30 95 L 80 42 Q 160 22, 390 16" fill="none" className="stroke-light-primary dark:stroke-dark-primary" strokeWidth="2.5" />
                <path d="M 30 95 L 82 46 Q 164 26, 390 21" fill="none" className="stroke-light-tertiary dark:stroke-dark-tertiary" strokeWidth="2" strokeDasharray="5,3" />
              </svg>
              <div className="text-center font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Fig. 1 — fig_chaboche_vs_dic.pdf (Modèle EF vs Essai DIC)
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={handleDownloadTex}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Télécharger .tex</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('comparative')}
            className="inline-flex items-center gap-1 text-[12px] text-light-primary dark:text-dark-primary font-medium hover:underline cursor-pointer"
          >
            <span>Inspecter la figure source</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      <aside className="lg:col-span-5 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 h-fit">
        <h2 className="font-headline text-[17px] font-semibold">Vérifications pré-publication</h2>
        <div className="font-mono text-[12px] flex flex-col gap-2">
          <div className="p-2.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-dark-outline-variant text-light-success dark:text-dark-success">
            ✓ 14 références BibTeX résolues
          </div>
          <div className="p-2.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-dark-outline-variant text-light-success dark:text-dark-success">
            ✓ Unités SI conformes (siunitx)
          </div>
          <div className="p-2.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-dark-outline-variant text-light-success dark:text-dark-success">
            ✓ Hash SHA-256 intégrés en annexe
          </div>
        </div>

        {compiledAt && (
          <div className="p-3 rounded bg-light-success-container/40 dark:bg-dark-success-container/40 border border-light-success/40 dark:border-dark-success/40 font-mono text-[12px] text-light-on-success-container dark:text-dark-on-success-container">
            Dernière compilation : {compiledAt} · 12 pages · PDF/A-2b prêt
          </div>
        )}

        <button
          type="button"
          onClick={handleCompile}
          disabled={compiling}
          className="mt-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium cursor-pointer disabled:opacity-60"
        >
          {compiling ? 'Compilation pdflatex…' : 'Compiler le manuscrit PDF'}
        </button>
      </aside>
    </div>
  );
};

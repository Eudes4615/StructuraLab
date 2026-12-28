import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowUpDown,
  Download,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ExperimentRun, ExperimentStatus, UserProfile } from '../../types/structuralab';
import { buildExportContent, formatMetricValue, triggerFileDownload } from '../../utils/scientific';
import { ConvergenceChart } from '../ConvergenceChart';

interface HistoryViewProps {
  experiments: ExperimentRun[];
  profile: UserProfile;
  initialSelectedId?: string | null;
  onRerunExperiment: (run: ExperimentRun) => void;
  onDeleteExperiment: (id: string) => void;
  onCreateExperiment: (payload: {
    labName: string;
    title: string;
    solver: string;
    meshNodes: number;
  }) => void;
  onNotify: (message: string, tone?: 'success' | 'warning' | 'info') => void;
}

type SortKey = 'id' | 'labName' | 'durationSec' | 'status';

export const HistoryView: React.FC<HistoryViewProps> = ({
  experiments,
  profile,
  initialSelectedId,
  onRerunExperiment,
  onDeleteExperiment,
  onCreateExperiment,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ExperimentStatus>('all');
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId ?? null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newLab, setNewLab] = useState('01 · Mécanique des Structures (EF)');
  const [newTitle, setNewTitle] = useState('');
  const [newSolver, setNewSolver] = useState(profile.defaultSolver);
  const [newNodes, setNewNodes] = useState(4800);

  useEffect(() => {
    if (initialSelectedId) setSelectedId(initialSelectedId);
  }, [initialSelectedId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...experiments]
      .filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter))
      .filter((r) =>
        q
          ? r.id.toLowerCase().includes(q) ||
            r.labName.toLowerCase().includes(q) ||
            r.title.toLowerCase().includes(q) ||
            r.solver.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        if (typeof av === 'number' && typeof bv === 'number') {
          return sortAsc ? av - bv : bv - av;
        }
        return sortAsc
          ? String(av).localeCompare(String(bv))
          : String(bv).localeCompare(String(av));
      });
  }, [experiments, query, statusFilter, sortKey, sortAsc]);

  const selected = experiments.find((r) => r.id === selectedId) ?? null;

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(key === 'labName');
    }
  };

  const handleDownloadJson = (run: ExperimentRun) => {
    const { content, mime, ext } = buildExportContent('json', run, profile.unitSystem);
    triggerFileDownload(`${run.id.toLowerCase()}_snapshot.${ext}`, content, mime);
    onNotify(`Snapshot ${run.id} téléchargé (.json).`, 'success');
  };

  const handleDownloadCsv = (run: ExperimentRun) => {
    const { content, mime, ext } = buildExportContent('csv', run, profile.unitSystem);
    triggerFileDownload(`${run.id.toLowerCase()}_convergence.${ext}`, content, mime);
    onNotify(`Courbe de convergence ${run.id} exportée (.csv).`, 'success');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateExperiment({
      labName: newLab,
      title: newTitle.trim(),
      solver: newSolver,
      meshNodes: newNodes,
    });
    setNewTitle('');
    setShowNewForm(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un Run ID, labo, solveur…"
              className="w-full pl-9 pr-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-body text-[13px] focus:outline-2"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            {(['all', 'Convergé', 'Limite', 'Divergé'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-2.5 py-1 rounded text-[12px] font-label font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  statusFilter === s
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {s === 'all' ? 'Tous' : s}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm(!showNewForm)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Nouvelle fiche (non calculée)</span>
        </button>
      </div>

      {/* Inline New Simulation Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary/60 dark:border-dark-primary/60 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <label className="md:col-span-3 flex flex-col gap-1">
            <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Laboratoire
            </span>
            <select
              value={newLab}
              onChange={(e) => setNewLab(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12.5px]"
            >
              <option>01 · Mécanique des Structures (EF)</option>
              <option>02 · Géotechnique (Bishop)</option>
              <option>04 · Hydraulique (Bélanger)</option>
              <option>05 · Matériaux (Chaboche)</option>
              <option>07 · Robotique (6-DDL)</option>
              <option>08 · Calcul Scientifique (GMRES)</option>
            </select>
          </label>
          <label className="md:col-span-4 flex flex-col gap-1">
            <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Titre de la simulation
            </span>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="ex. Plaque perforée traction uniaxiale"
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
            />
          </label>
          <label className="md:col-span-2 flex flex-col gap-1">
            <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Solveur
            </span>
            <select
              value={newSolver}
              onChange={(e) => setNewSolver(e.target.value as UserProfile['defaultSolver'])}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px]"
            >
              <option value="PETSc GMRES">PETSc GMRES</option>
              <option value="MUMPS Direct">MUMPS Direct</option>
              <option value="CG Precond. ICC">CG Precond. ICC</option>
              <option value="Newton-Raphson">Newton-Raphson</option>
            </select>
          </label>
          <label className="md:col-span-1 flex flex-col gap-1">
            <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Nœuds
            </span>
            <input
              type="number"
              min={100}
              max={500000}
              value={newNodes}
              onChange={(e) => setNewNodes(Number(e.target.value))}
              className="px-2 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] tabular-nums"
            />
          </label>
          <div className="md:col-span-2 flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 px-3 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12.5px] font-medium cursor-pointer"
            >
              Exécuter
            </button>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-2.5 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12.5px] cursor-pointer"
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* Main Table + Reproducible Run Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div
          className={`${
            selected ? 'xl:col-span-7' : 'xl:col-span-12'
          } p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h1 className="font-headline text-[16px] font-semibold">
              Journal des exécutions reproductibles
            </h1>
            <span className="font-mono text-[11.5px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {filtered.length} affichée{filtered.length > 1 ? 's' : ''}
            </span>
          </div>

          <table className="w-full text-left border-collapse min-w-[540px]">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2 pr-4 font-medium">
                  <button type="button" onClick={() => toggleSort('id')} className="inline-flex items-center gap-1 cursor-pointer hover:text-light-on-surface dark:hover:text-dark-on-surface">
                    <span>Run ID</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2 pr-4 font-medium">
                  <button type="button" onClick={() => toggleSort('labName')} className="inline-flex items-center gap-1 cursor-pointer hover:text-light-on-surface dark:hover:text-dark-on-surface">
                    <span>Laboratoire</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2 pr-4 font-medium text-right">
                  <button type="button" onClick={() => toggleSort('durationSec')} className="inline-flex items-center gap-1 cursor-pointer hover:text-light-on-surface dark:hover:text-dark-on-surface">
                    <span>Durée</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2 pr-4 font-medium text-right">Résultat clé</th>
                <th className="py-2 font-medium text-right">
                  <button type="button" onClick={() => toggleSort('status')} className="inline-flex items-center gap-1 cursor-pointer hover:text-light-on-surface dark:hover:text-dark-on-surface">
                    <span>Statut</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filtered.map((run) => {
                const isSelected = selected?.id === run.id;
                return (
                  <tr
                    key={run.id}
                    onClick={() => setSelectedId(run.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
                        : 'hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <td className="py-3 pr-4 whitespace-nowrap font-semibold text-light-primary dark:text-dark-primary">
                      {run.id}
                    </td>
                    <td className="py-3 pr-4 font-body text-[12.5px]">
                      <div className="font-medium text-light-on-surface dark:text-dark-on-surface">
                        {run.labName}
                      </div>
                      <div className="text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate max-w-[260px]">
                        {run.title}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-right whitespace-nowrap">
                      {run.durationSec.toFixed(2)} s
                    </td>
                    <td className="py-3 pr-4 text-right whitespace-nowrap">
                      {formatMetricValue(
                        run.primaryMetricValueSi,
                        run.primaryMetricKind,
                        profile.unitSystem,
                        profile.significantDigits
                      )}
                    </td>
                    <td
                      className={`py-3 text-right whitespace-nowrap ${
                        run.status === 'Convergé'
                          ? 'text-light-success dark:text-dark-success'
                          : run.status === 'Limite'
                          ? 'text-light-tertiary dark:text-dark-tertiary'
                          : run.status === 'Brouillon'
                          ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'text-light-error dark:text-dark-error'
                      }`}
                    >
                      {run.status === 'Limite' || run.status === 'Brouillon' ? run.statusNote : run.status}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Aucune exécution ne correspond aux critères de recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Detail Drawer / Inspector */}
        {selected && (
          <aside className="xl:col-span-5 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 sticky top-20">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div className="min-w-0">
                <div className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
                  {selected.id} · {selected.executedAt} · SHA {selected.checksum}
                </div>
                <h2 className="mt-1 font-headline text-[16px] font-semibold leading-snug">
                  {selected.title}
                </h2>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {selected.labName} — {selected.solver}
                </p>
              </div>
              <button
                type="button"
                aria-label="Fermer l’inspecteur"
                onClick={() => setSelectedId(null)}
                className="p-1 rounded hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Key stats strip */}
            <div className="grid grid-cols-3 gap-2 font-mono text-[12px] tabular-nums">
              <div className="p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                <span className="block text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Nœuds / Élém.
                </span>
                <span className="font-semibold">
                  {selected.meshNodes.toLocaleString('fr-FR')}
                </span>
              </div>
              <div className="p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                <span className="block text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Itérations
                </span>
                <span className="font-semibold">{selected.iterations}</span>
              </div>
              <div className="p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                <span className="block text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Résidu final
                </span>
                <span className="font-semibold">{selected.finalResidual.toExponential(1)}</span>
              </div>
            </div>

            {/* Convergence Chart */}
            <ConvergenceChart
              series={selected.convergence.map((p) => ({ x: p.step, y: p.residual }))}
              referenceSeries={selected.convergence.map((p) => ({ x: p.step, y: p.reference ?? p.residual }))}
              xLabel="Itérations"
              yLabel="Résidu"
              logScale
              height={175}
              primaryLabel="Résidu relatif"
              referenceLabel="Cible 10⁻⁸"
            />

            {/* Parameters list */}
            <div className="flex flex-col gap-1.5">
              <div className="font-label text-[11.5px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Paramètres d&apos;entrée
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[12px] font-mono">
                {Object.entries(selected.parameters).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2 py-1 border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">{k}</span>
                    <span className="text-right tabular-nums shrink-0">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => onRerunExperiment(selected)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-medium hover:opacity-90 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Dupliquer en brouillon</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadJson(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadCsv(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                aria-label="Supprimer l’exécution"
                onClick={() => {
                  onDeleteExperiment(selected.id);
                  setSelectedId(null);
                }}
                className="ml-auto p-2 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

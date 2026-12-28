import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  Trash2,
  Search,
  FolderOpen,
  BookOpen,
  Mountain,
  Waves,
  Atom,
  Play,
} from 'lucide-react';
import {
  GeotechParams,
  GeotechResult,
  HydraulicsParams,
  HydraulicsResult,
  LabId,
  MaterialsParams,
  MaterialsResult,
  SavedRun,
  WorkspaceSection,
} from '../types';
import { SCIENTIFIC_EQUATIONS } from '../data/presets';

interface DashboardViewProps {
  geotechParams: GeotechParams;
  geotechResult: GeotechResult;
  hydraulicsParams: HydraulicsParams;
  hydraulicsResult: HydraulicsResult;
  materialsParams: MaterialsParams;
  materialsResult: MaterialsResult;
  savedRuns: SavedRun[];
  onOpenLab: (lab: LabId) => void;
  onOpenSection: (section: WorkspaceSection) => void;
  onLoadRun: (run: SavedRun) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  geotechParams,
  geotechResult,
  hydraulicsParams,
  hydraulicsResult,
  materialsParams: _materialsParams,
  materialsResult,
  savedRuns,
  onOpenLab,
  onOpenSection,
  onLoadRun,
}) => {
  const fosStatusColor =
    geotechResult.bishopFos >= 1.5
      ? 'text-light-success dark:text-dark-success'
      : geotechResult.bishopFos >= 1.3
      ? 'text-light-primary dark:text-dark-primary'
      : geotechResult.bishopFos >= 1.1
      ? 'text-light-tertiary dark:text-dark-tertiary'
      : 'text-light-error dark:text-dark-error';

  const freeboardColor =
    hydraulicsResult.freeboard >= 0.6
      ? 'text-light-success dark:text-dark-success'
      : hydraulicsResult.freeboard >= 0.25
      ? 'text-light-tertiary dark:text-dark-tertiary'
      : 'text-light-error dark:text-dark-error';

  const labCards: {
    id: LabId;
    code: string;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    primaryLabel: string;
    primaryValue: string;
    primaryClass: string;
    metrics: { label: string; value: string }[];
  }[] = [
    {
      id: 'geotech',
      code: 'LAB 01',
      title: 'Geotechnical Engineering',
      subtitle: 'Slope stability, Bishop slices (SSR value is a derived estimate, not a FEM run)',
      icon: <Mountain className="w-5 h-5 text-light-primary dark:text-dark-primary" />,
      primaryLabel: 'Bishop FoS',
      primaryValue: geotechResult.bishopFos.toFixed(2),
      primaryClass: fosStatusColor,
      metrics: [
        { label: 'SSR estimate (derived)', value: geotechResult.femSsr.toFixed(2) },
        { label: 'Slope H', value: `${geotechParams.slopeHeight.toFixed(1)} m` },
        { label: 'Max Δ', value: `${geotechResult.deltaMaxMm.toFixed(1)} mm` },
      ],
    },
    {
      id: 'hydraulics',
      code: 'LAB 02',
      title: 'Hydraulics & Fluid Mechanics',
      subtitle: 'Open-channel profile, weir rating & hydraulic jump momentum',
      icon: <Waves className="w-5 h-5 text-light-primary dark:text-dark-primary" />,
      primaryLabel: 'Normal Depth y_n',
      primaryValue: `${hydraulicsResult.normalDepth.toFixed(2)} m`,
      primaryClass: freeboardColor,
      metrics: [
        { label: 'Q_peak', value: `${hydraulicsParams.peakDischarge.toFixed(1)} m³/s` },
        { label: 'Chute Fr₁', value: hydraulicsResult.chuteFroude.toFixed(2) },
        { label: 'CFL', value: hydraulicsResult.cfl.toFixed(2) },
      ],
    },
    {
      id: 'materials',
      code: 'LAB 03',
      title: 'Materials Science',
      subtitle: 'Tensile FEA, Ramberg-Osgood hardening & J₂ yield locus',
      icon: <Atom className="w-5 h-5 text-light-primary dark:text-dark-primary" />,
      primaryLabel: 'Ultimate Tensile',
      primaryValue: `${materialsResult.effectiveUtsMPa} MPa`,
      primaryClass: 'text-light-primary dark:text-dark-primary',
      metrics: [
        { label: 'σ_0.2', value: `${materialsResult.effectiveYieldMPa.toFixed(0)} MPa` },
        { label: 'ε_f', value: `${materialsResult.fractureStrainPct.toFixed(1)}%` },
        { label: 'U_T', value: `${materialsResult.toughnessMjM3.toFixed(1)} MJ/m³` },
      ],
    },
  ];

  return (
    <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-[24px] font-bold tracking-tight">
            Engineering Workbench Overview
          </h1>
          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Live SI-unit state across all three active simulation laboratories. Select a module to inspect or modify parameters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onOpenSection('projects')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Saved Runs ({savedRuns.length})</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenSection('library')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Equation Library</span>
          </button>
        </div>
      </div>

      {/* Active Labs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        {labCards.map((card) => (
          <div
            key={card.id}
            className="flex flex-col justify-between gap-gutter-md p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {card.code}
                </span>
                {card.icon}
              </div>
              <div>
                <h2 className="font-headline text-[17px] font-bold">{card.title}</h2>
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {card.subtitle}
                </p>
              </div>
              <div className="py-gutter-sm border-y border-light-outline-variant dark:border-dark-outline-variant flex items-baseline justify-between gap-2">
                <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {card.primaryLabel}
                </span>
                <span className={`font-mono text-[22px] font-bold tabular-nums ${card.primaryClass}`}>
                  {card.primaryValue}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-gutter-xs font-mono text-[11px] tabular-nums">
                {card.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="p-2 rounded bg-light-surface-container dark:bg-dark-surface-container"
                  >
                    <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant text-[10px]">
                      {m.label}
                    </div>
                    <div className="font-medium mt-0.5">{m.value}</div>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenLab(card.id)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-medium hover:opacity-90 cursor-pointer"
            >
              <span>Open Laboratory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Recent Saved Runs */}
      <section className="p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-[15px] font-semibold">Recent Saved Runs</h2>
          <button
            type="button"
            onClick={() => onOpenSection('projects')}
            className="font-mono text-[12px] text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
          >
            Manage all →
          </button>
        </div>

        {savedRuns.length === 0 ? (
          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant py-gutter-md">
            No saved runs yet. Open any laboratory and save a snapshot from Stage 5 (Compare).
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12px] min-w-[600px]">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2 pr-3 font-medium">Run Name</th>
                  <th className="py-2 px-3 font-medium">Discipline</th>
                  <th className="py-2 px-3 font-medium">Key Metric</th>
                  <th className="py-2 px-3 font-medium">Saved</th>
                  <th className="py-2 pl-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {savedRuns.slice(0, 5).map((run) => (
                  <tr
                    key={run.id}
                    className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 last:border-b-0"
                  >
                    <td className="py-2.5 pr-3 font-medium">{run.name}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {run.lab}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums">
                      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {run.primaryMetricLabel}:{' '}
                      </span>
                      <span className="font-semibold text-light-primary dark:text-dark-primary">
                        {run.primaryMetricValue}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {run.timestamp}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => onLoadRun(run)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-[11px] font-medium hover:text-light-primary dark:hover:text-dark-primary cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        <span>Load</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

interface ProjectsViewProps {
  savedRuns: SavedRun[];
  onLoadRun: (run: SavedRun) => void;
  onDeleteRun: (id: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  savedRuns,
  onLoadRun,
  onDeleteRun,
}) => {
  const [filter, setFilter] = useState<'all' | LabId>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedRuns.filter((run) => {
      if (filter !== 'all' && run.lab !== filter) return false;
      if (!q) return true;
      return (
        run.name.toLowerCase().includes(q) ||
        run.secondaryNote.toLowerCase().includes(q) ||
        run.lab.toLowerCase().includes(q)
      );
    });
  }, [savedRuns, filter, query]);

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    triggerDownload(
      'structuralab-saved-runs.json',
      JSON.stringify(filtered, null, 2),
      'application/json'
    );
  };

  const handleExportCsv = () => {
    const header = ['ID', 'Lab', 'Name', 'Timestamp', 'Metric', 'Value', 'Notes'];
    const escapeCell = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const rows = filtered.map((r) =>
      [r.id, r.lab, r.name, r.timestamp, r.primaryMetricLabel, r.primaryMetricValue, r.secondaryNote]
        .map(escapeCell)
        .join(',')
    );
    triggerDownload(
      'structuralab-saved-runs.csv',
      [header.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  return (
    <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-[22px] font-bold tracking-tight">
            Saved Projects &amp; Runs
          </h1>
          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Stored locally in your browser. Reload any parameter snapshot or export your run registry.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-medium disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {(
            [
              { id: 'all', label: 'All Disciplines' },
              { id: 'geotech', label: 'Geotechnical' },
              { id: 'hydraulics', label: 'Hydraulics' },
              { id: 'materials', label: 'Materials' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-gutter-md py-1.5 rounded text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter saved runs..."
            className="w-full pl-8 pr-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-[12px] focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
        </div>
      </div>

      {/* Run Cards */}
      {filtered.length === 0 ? (
        <div className="p-gutter-xl rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No matching saved runs found. Save a scenario from any laboratory Compare tab.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
          {filtered.map((run) => (
            <div
              key={run.id}
              className="flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase text-light-primary dark:text-dark-primary">
                    {run.lab}
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {run.timestamp}
                  </span>
                </div>
                <h2 className="font-headline text-[16px] font-bold leading-snug">{run.name}</h2>
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {run.secondaryNote}
                </p>
              </div>
              <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                <div className="font-mono text-[12px] tabular-nums">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {run.primaryMetricLabel}:{' '}
                  </span>
                  <span className="font-bold">{run.primaryMetricValue}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onLoadRun(run)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[11px] font-medium hover:opacity-90 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>Load</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRun(run.id)}
                    aria-label={`Delete ${run.name}`}
                    className="inline-flex items-center justify-center p-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface LibraryViewProps {
  geotechParams: GeotechParams;
  geotechResult: GeotechResult;
  hydraulicsParams: HydraulicsParams;
  hydraulicsResult: HydraulicsResult;
  materialsParams: MaterialsParams;
  materialsResult: MaterialsResult;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  geotechParams,
  geotechResult,
  hydraulicsParams,
  hydraulicsResult,
  materialsParams,
  materialsResult,
}) => {
  const [filter, setFilter] = useState<'all' | LabId>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCIENTIFIC_EQUATIONS.filter((eq) => {
      if (filter !== 'all' && eq.discipline !== filter) return false;
      if (!q) return true;
      return (
        eq.title.toLowerCase().includes(q) ||
        eq.formula.toLowerCase().includes(q) ||
        eq.description.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  return (
    <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-[22px] font-bold tracking-tight">
          Scientific Equation Library
        </h1>
        <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Governing constitutive equations evaluated live against your current laboratory parameters.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {(
            [
              { id: 'all', label: 'All Equations' },
              { id: 'geotech', label: 'Geotechnical' },
              { id: 'hydraulics', label: 'Hydraulics' },
              { id: 'materials', label: 'Materials' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-gutter-md py-1.5 rounded text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search equations..."
            className="w-full pl-8 pr-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-[12px] focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {filtered.map((eq) => (
          <article
            key={eq.id}
            className="flex flex-col gap-gutter-md p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] uppercase text-light-primary dark:text-dark-primary">
                  {eq.discipline}
                </span>
                <h2 className="font-headline text-[17px] font-bold mt-0.5">{eq.title}</h2>
              </div>
            </div>

            <div className="p-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px] overflow-x-auto whitespace-nowrap">
              {eq.formula}
            </div>

            <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              {eq.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[12px]">
              {eq.variables.map((v) => (
                <div
                  key={v.sym}
                  className="flex items-center gap-2 px-2 py-1 rounded bg-light-surface-container dark:bg-dark-surface-container"
                >
                  <span className="font-mono font-semibold text-light-primary dark:text-dark-primary shrink-0">
                    {v.sym}
                  </span>
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {v.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] text-light-secondary dark:text-dark-secondary tabular-nums">
              Live: {eq.evaluate(geotechParams, geotechResult, hydraulicsParams, hydraulicsResult, materialsParams, materialsResult)}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

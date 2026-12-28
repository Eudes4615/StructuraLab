import React, { useState, useRef } from 'react';
import { Folder, FolderPlus, Upload, X, Trash2 } from 'lucide-react';
import { createBaselinePortalFrame } from '../data/catalog';
import type { AppRoute, ProjectFolder, ProjectRecord, StructuralModel, StructuralStage } from '../types';
import { StatusBadge } from './Badges';

interface ProjectsViewProps {
  folders: ProjectFolder[];
  projects: ProjectRecord[];
  searchQuery: string;
  onAddProject: (project: ProjectRecord) => void;
  onDeleteProject: (id: string) => void;
  onOpenProject: (project: ProjectRecord, stage?: StructuralStage) => void;
  onNavigate: (route: AppRoute) => void;
}

export function ProjectsView({
  folders,
  projects,
  searchQuery,
  onAddProject,
  onDeleteProject,
  onOpenProject,
}: ProjectsViewProps) {
  const [activeFolderId, setActiveFolderId] = useState<string>('steel');
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newEngine, setNewEngine] = useState('Structural Mechanics');
  const [newFolderId, setNewFolderId] = useState('steel');
  const [newSummary, setNewSummary] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [collaborators, setCollaborators] = useState([
    { initials: 'EV', name: 'Dr. Elena Vance', role: 'Principal Investigator', access: 'Owner', primary: true },
    { initials: 'MK', name: 'Marcus Klein', role: 'Structural PhD', access: 'Editor', primary: false },
    { initials: 'SL', name: 'Sofia Lin', role: 'Teaching Assistant', access: 'Reviewer', primary: false },
  ]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('Editor');

  const [unitSystem, setUnitSystem] = useState('SI (kN, m, MPa)');
  const [tolerance, setTolerance] = useState('1.0e-8');
  const [designCode, setDesignCode] = useState('Eurocode 3 (EN 1993)');

  const activeFolder = folders.find((f) => f.id === activeFolderId) || folders[0];
  const q = searchQuery.trim().toLowerCase();

  const filteredProjects = projects.filter((p) => {
    const matchesFolder = q ? true : p.folderId === activeFolderId;
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.engine.toLowerCase().includes(q);
    return matchesFolder && matchesQuery;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const num = 205 + projects.length;
    const code = `PRJ-${num}`;
    const preset: StructuralModel = {
      ...createBaselinePortalFrame(),
      id: code.toLowerCase(),
      code,
      name: newTitle.trim(),
    };
    const created: ProjectRecord = {
      id: code.toLowerCase(),
      code,
      title: newTitle.trim(),
      version: 'v1.0',
      lastRun: 'Run #01',
      folderId: newFolderId,
      engine: newEngine,
      status: 'converged',
      statusLabel: 'Ready',
      summary: newSummary.trim() || 'Newly initialized engineering model configured in SI units.',
      updatedAgo: 'Just now',
      actionLabel: 'Open Lab',
      modelPreset: preset,
    };
    onAddProject(created);
    setActiveFolderId(newFolderId);
    setNewTitle('');
    setNewSummary('');
    setShowNewModal(false);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<StructuralModel>;
      if (!parsed.name || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.members)) {
        setImportError('Invalid model JSON: expected name, nodes[], and members[].');
        return;
      }
      const code = `PRJ-${210 + projects.length}`;
      const model: StructuralModel = {
        ...createBaselinePortalFrame(),
        ...parsed,
        id: code.toLowerCase(),
        code,
        name: parsed.name,
      };
      onAddProject({
        id: model.id,
        code,
        title: model.name,
        version: 'v1.0',
        lastRun: 'Imported',
        folderId: activeFolderId,
        engine: 'Structural Mechanics',
        status: 'converged',
        statusLabel: 'Imported',
        summary: `Imported model JSON with ${model.nodes.length} nodes and ${model.members.length} members.`,
        updatedAgo: 'Just now',
        actionLabel: 'Open Lab',
        modelPreset: model,
      });
    } catch {
      setImportError('Could not parse JSON file. Please select a valid StructuraLab model export.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim()) return;
    const initials = inviteName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');
    setCollaborators((prev) => [
      ...prev,
      {
        initials: initials || 'NA',
        name: inviteName.trim(),
        role: 'Collaborator',
        access: inviteRole,
        primary: false,
      },
    ]);
    setInviteName('');
    setInviteOpen(false);
  };

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
      {/* Header & Project Creation */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-[28px] md:text-[36px] leading-tight font-bold tracking-tight">
              Projects &amp; Saved Models
            </h1>
            <StatusBadge variant="neutral" label={`${projects.length} Saved Models`} />
          </div>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Organize simulation folders, manage reproducible model versions, review experiment runs, and configure solver tolerances.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4" />
            <span>New Project</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportJson}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>Import Model</span>
          </button>
        </div>
      </section>

      {importError && (
        <div className="p-3 rounded border border-light-error dark:border-dark-error bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-xs flex items-center justify-between">
          <span>{importError}</span>
          <button type="button" onClick={() => setImportError(null)} aria-label="Dismiss error">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main 12-Col Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 8 cols */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Folders */}
          <div className="flex flex-col gap-3">
            <h2 className="font-headline text-xl font-semibold">Project Folders</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {folders.map((folder) => {
                const count = projects.filter((p) => p.folderId === folder.id).length;
                const active = activeFolderId === folder.id;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => setActiveFolderId(folder.id)}
                    className={`text-left p-3.5 rounded-md border flex flex-col gap-2 transition-colors ${
                      active
                        ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Folder
                        className={`w-5 h-5 ${
                          active
                            ? 'text-light-primary dark:text-dark-primary'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      />
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          active
                            ? 'text-light-primary dark:text-dark-primary'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {count} {count === 1 ? 'Model' : 'Models'}
                      </span>
                    </div>
                    <span className="text-sm font-semibold">{folder.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Saved Models Table */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-xl font-semibold">Saved Models &amp; Experiment History</h2>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {q ? `Search: "${searchQuery}"` : `Folder: ${activeFolder?.name}`}
              </span>
            </div>

            <div className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <tr>
                    <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Model &amp; Version
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Engine
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Last Run Status
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {filteredProjects.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        No saved models match this folder or filter. Create a new project to begin.
                      </td>
                    </tr>
                  ) : (
                    filteredProjects.map((p) => (
                      <tr
                        key={p.id}
                        className="hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold">{p.title}</span>
                            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {p.code} · {p.version} · {p.lastRun}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {p.engine}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`font-mono text-xs ${
                              p.status === 'converged'
                                ? 'text-light-success dark:text-dark-success'
                                : p.status === 'warning'
                                ? 'text-light-tertiary dark:text-dark-tertiary'
                                : 'text-light-error dark:text-dark-error'
                            }`}
                          >
                            {p.status === 'converged'
                              ? 'CONVERGED'
                              : p.status === 'warning'
                              ? p.statusLabel.toUpperCase()
                              : 'UNSTABLE (DOF)'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => onOpenProject(p, p.status === 'unstable' ? 'model' : 'viewport')}
                              className="text-xs font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                            >
                              {p.status === 'unstable' ? 'Inspect' : 'Open Lab'}
                            </button>
                            {p.id !== 'prj-204' && (
                              <button
                                type="button"
                                onClick={() => onDeleteProject(p.id)}
                                aria-label={`Delete ${p.title}`}
                                className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 4 cols */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          {/* Collaborators */}
          <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-base font-semibold">Collaborators</h2>
              <button
                type="button"
                onClick={() => setInviteOpen((v) => !v)}
                className="text-xs font-medium text-light-primary dark:text-dark-primary hover:underline"
              >
                {inviteOpen ? 'Cancel' : 'Invite'}
              </button>
            </div>

            {inviteOpen && (
              <form onSubmit={handleInvite} className="flex flex-col gap-2 pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <input
                  type="text"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Full name (e.g. Dr. Maya Patel)"
                  className="px-2.5 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-xs focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="flex-1 px-2 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-xs"
                  >
                    <option value="Editor">Editor</option>
                    <option value="Reviewer">Reviewer</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
              </form>
            )}

            <ul className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {collaborators.map((c) => (
                <li key={c.name} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-headline text-xs font-bold shrink-0 ${
                        c.primary
                          ? 'bg-light-primary-container dark:bg-dark-primary-container text-white'
                          : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {c.initials}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-medium truncate">{c.name}</span>
                      <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {c.role}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-xs shrink-0 ${
                      c.primary
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {c.access}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Project Settings */}
          <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <h2 className="font-headline text-base font-semibold">Project Settings</h2>
            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="unit-system" className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Unit System
                </label>
                <select
                  id="unit-system"
                  value={unitSystem}
                  onChange={(e) => setUnitSystem(e.target.value)}
                  className="font-mono text-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded px-2 py-1"
                >
                  <option>SI (kN, m, MPa)</option>
                  <option>SI (N, mm, MPa)</option>
                </select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="tol-select" className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Convergence Tolerance
                </label>
                <select
                  id="tol-select"
                  value={tolerance}
                  onChange={(e) => setTolerance(e.target.value)}
                  className="font-mono text-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded px-2 py-1"
                >
                  <option>1.0e-8</option>
                  <option>1.0e-10</option>
                  <option>1.0e-6</option>
                </select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Reproducibility Hash
                </span>
                <span className="font-mono text-xs text-light-success dark:text-dark-success">
                  SHA-256 Locked
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="code-select" className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Design Code
                </label>
                <select
                  id="code-select"
                  value={designCode}
                  onChange={(e) => setDesignCode(e.target.value)}
                  className="font-mono text-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded px-2 py-1"
                >
                  <option>Eurocode 3 (EN 1993)</option>
                  <option>AISC 360-22 (LRFD)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Project Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-project-title"
        >
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="new-project-title" className="font-headline text-lg font-semibold">
                Create New Engineering Project
              </h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                aria-label="Close dialog"
                className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="prj-title" className="text-xs font-medium">
                Model Title
              </label>
              <input
                id="prj-title"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Steel Mezzanine Portal Frame"
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="prj-folder" className="text-xs font-medium">
                  Folder
                </label>
                <select
                  id="prj-folder"
                  value={newFolderId}
                  onChange={(e) => setNewFolderId(e.target.value)}
                  className="px-2.5 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-xs"
                >
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="prj-engine" className="text-xs font-medium">
                  Laboratory Engine
                </label>
                <select
                  id="prj-engine"
                  value={newEngine}
                  onChange={(e) => setNewEngine(e.target.value)}
                  className="px-2.5 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-xs"
                >
                  <option>Structural Mechanics</option>
                  <option>Geotechnical Eng.</option>
                  <option>Hydraulics</option>
                  <option>Materials Science</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="prj-summary" className="text-xs font-medium">
                Description
              </label>
              <textarea
                id="prj-summary"
                rows={3}
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Span dimensions, section profile, loading conditions..."
                className="px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-light-primary dark:focus:border-dark-primary resize-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium hover:opacity-90"
              >
                Create Project
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

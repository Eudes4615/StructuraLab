import { useEffect, useMemo, useState } from 'react';
import { AppShell, type NotificationItem } from './components/AppShell';
import { AiTutorView } from './components/AiTutorView';
import { DashboardView } from './components/DashboardView';
import { LibraryView } from './components/LibraryView';
import { PlatformSectionsView } from './components/PlatformSectionsView';
import { ProjectsView } from './components/ProjectsView';
import { SecondaryLabsView } from './components/SecondaryLabsView';
import { StructuralLabView } from './components/StructuralLabView';
import {
  INITIAL_FOLDERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  LIBRARY_DOCUMENTS,
  createBaselinePortalFrame,
} from './data/catalog';
import {
  getMaterial,
  getSection,
  solveStructuralModel,
} from './lib/structuralSolver';
import type {
  AppRoute,
  LibraryDocument,
  LoadDef,
  MemberDef,
  NodeDef,
  ProjectRecord,
  SolverRunRecord,
  StructuralModel,
  StructuralStage,
} from './types';

const STORAGE_KEYS = {
  theme: 'structuralab-theme',
  projects: 'structuralab-projects-v1',
  runHistory: 'structuralab-runs-v1',
  citedIds: 'structuralab-cited-v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function nowTimeLabel(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export interface Lab1AppProps {
  isDark?: boolean;
  onToggleTheme?: () => void;
  activeRoute?: AppRoute;
  onNavigateRoute?: (route: AppRoute) => void;
}

export default function App({
  isDark: controlledDark,
  onToggleTheme: controlledToggleTheme,
  activeRoute: controlledRoute,
  onNavigateRoute,
}: Lab1AppProps = {}) {
  const [internalRoute, setInternalRoute] = useState<AppRoute>(controlledRoute ?? 'dashboard');
  const route = controlledRoute ?? internalRoute;
  const setRoute = (next: AppRoute) => {
    setInternalRoute(next);
    onNavigateRoute?.(next);
  };
  const [stage, setStage] = useState<StructuralStage>('viewport');
  const [searchQuery, setSearchQuery] = useState('');

  const [internalDark, setInternalDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const isDark = controlledDark ?? internalDark;
  const handleToggleTheme = controlledToggleTheme ?? (() => setInternalDark((prev) => !prev));

  const [projects, setProjects] = useState<ProjectRecord[]>(() =>
    loadJson<ProjectRecord[]>(STORAGE_KEYS.projects, INITIAL_PROJECTS)
  );

  const [model, setModel] = useState<StructuralModel>(() =>
    createBaselinePortalFrame()
  );

  const [runHistory, setRunHistory] = useState<SolverRunRecord[]>(() => {
    const fallback: SolverRunRecord[] = [
      {
        id: 'run-12',
        runNumber: 12,
        timestamp: '15:48',
        status: 'converged',
        sectionName: 'IPE 300',
        materialName: 'Steel S355',
        maxMomentKNm: 105.0,
        maxDeflectionMm: 11.4,
        utilizationPct: 58.2,
        note: 'Baseline rigid 2-span portal frame (SLS).',
      },
      {
        id: 'run-11',
        runNumber: 11,
        timestamp: '15:22',
        status: 'converged',
        sectionName: 'IPE 330',
        materialName: 'Steel S355',
        maxMomentKNm: 106.4,
        maxDeflectionMm: 8.6,
        utilizationPct: 45.8,
        note: 'Stiffened girder sensitivity comparison.',
      },
    ];
    return loadJson<SolverRunRecord[]>(STORAGE_KEYS.runHistory, fallback);
  });

  const [citedIds, setCitedIds] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.citedIds, ['en-1993'])
  );

  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [attachedDoc, setAttachedDoc] = useState<LibraryDocument | null>(null);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (controlledDark !== undefined) return;
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors
    }
  }, [controlledDark, isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // Ignore storage errors
    }
  }, [projects]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.runHistory, JSON.stringify(runHistory));
    } catch {
      // Ignore storage errors
    }
  }, [runHistory]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.citedIds, JSON.stringify(citedIds));
    } catch {
      // Ignore storage errors
    }
  }, [citedIds]);

  const solverResult = useMemo(() => solveStructuralModel(model), [model]);
  const latestRunNumber = runHistory[0]?.runNumber ?? 12;

  const pushNotification = (kind: NotificationItem['kind'], text: string) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        kind,
        text,
        time: 'Just now',
        unread: true,
      },
      ...prev.slice(0, 9),
    ]);
  };

  const handleUpdateModel = (patch: Partial<StructuralModel>) => {
    setModel((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateNode = (nodeId: string, patch: Partial<NodeDef>) => {
    setModel((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch } : n)),
    }));
  };

  const handleUpdateMember = (memberId: string, patch: Partial<MemberDef>) => {
    setModel((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, ...patch } : m
      ),
    }));
  };

  const handleAddBayNode = () => {
    setModel((prev) => {
      const baseNodes = prev.nodes.filter((n) => n.z === 0);
      const topNodes = prev.nodes.filter((n) => n.z > 0);
      const maxX = Math.max(...prev.nodes.map((n) => n.x), 0);
      const nextX = maxX + 6.0;
      const topZ = topNodes[0]?.z ?? 4.5;
      const nextIdx = prev.nodes.length + 1;
      const baseId = `N${nextIdx}`;
      const topId = `N${nextIdx + 1}`;
      const lastTop = topNodes.reduce((a, b) => (b.x > a.x ? b : a), topNodes[0]);
      const colId = `C${prev.members.filter((m) => m.kind === 'column').length + 1}`;
      const beamId = `B${prev.members.filter((m) => m.kind === 'beam').length + 1}`;

      const newNodes: NodeDef[] = [
        ...prev.nodes,
        { id: baseId, x: nextX, z: 0, uxLocked: false, uyLocked: true, rzLocked: false },
        { id: topId, x: nextX, z: topZ, uxLocked: false, uyLocked: false, rzLocked: false },
      ];
      const newMembers: MemberDef[] = [
        ...prev.members,
        {
          id: colId,
          name: `Column ${colId}`,
          kind: 'column',
          startNodeId: baseId,
          endNodeId: topId,
          startRelease: 'rigid',
          endRelease: 'rigid',
        },
      ];
      if (lastTop) {
        newMembers.push({
          id: beamId,
          name: `Beam ${beamId}`,
          kind: 'beam',
          startNodeId: lastTop.id,
          endNodeId: topId,
          startRelease: 'rigid',
          endRelease: 'rigid',
        });
      }
      if (baseNodes.length === 0) return prev;
      return { ...prev, nodes: newNodes, members: newMembers };
    });
  };

  const handleAddLoad = (load: LoadDef) => {
    setModel((prev) => ({ ...prev, loads: [...prev.loads, load] }));
  };

  const handleUpdateLoad = (loadId: string, patch: Partial<LoadDef>) => {
    setModel((prev) => ({
      ...prev,
      loads: prev.loads.map((l) => (l.id === loadId ? { ...l, ...patch } : l)),
    }));
  };

  const handleDeleteLoad = (loadId: string) => {
    setModel((prev) => ({
      ...prev,
      loads: prev.loads.filter((l) => l.id !== loadId),
    }));
  };

  const handleRerunSolver = () => {
    const res = solveStructuralModel(model);
    const sec = getSection(model.sectionId);
    const mat = getMaterial(model.materialId);
    const nextRun = (runHistory[0]?.runNumber ?? 0) + 1;
    const record: SolverRunRecord = {
      id: `run-${Date.now()}`,
      runNumber: nextRun,
      timestamp: nowTimeLabel(),
      status: res.status,
      sectionName: sec.name,
      materialName: mat.name,
      maxMomentKNm: Number(res.maxMomentKNm.toFixed(1)),
      maxDeflectionMm: Number(res.maxDeflectionMm.toFixed(1)),
      utilizationPct: res.utilizationRatioPct,
      note: `${model.combination.toUpperCase()} · ${res.statusMessage}`,
    };
    setRunHistory((prev) => [record, ...prev.slice(0, 19)]);
    setProjects((prev) =>
      prev.map((p) =>
        p.id === model.id
          ? {
              ...p,
              lastRun: `Run #${nextRun}`,
              updatedAgo: 'Just now',
              status: res.status === 'error' ? 'unstable' : res.status,
              statusLabel:
                res.status === 'unstable'
                  ? 'Unstable Model'
                  : res.status === 'warning'
                  ? 'Check Limits'
                  : 'Validated',
            }
          : p
      )
    );
    pushNotification(
      res.status === 'converged' ? 'success' : 'warning',
      `${model.code} Run #${nextRun}: ${res.status.toUpperCase()} (Mz=${res.maxMomentSignedKNm.toFixed(1)} kN·m).`
    );
  };

  const handleOpenProject = (project: ProjectRecord, targetStage?: StructuralStage) => {
    if (project.engine === 'Geotechnical Eng.') {
      setRoute('lab-geotech');
      return;
    }
    if (project.engine === 'Hydraulics') {
      setRoute('lab-hydraulics');
      return;
    }
    if (project.engine === 'Materials Science') {
      setRoute('lab-materials');
      return;
    }
    if (project.modelPreset) {
      setModel(project.modelPreset);
    }
    setStage(targetStage ?? (project.status === 'unstable' ? 'model' : 'viewport'));
    setRoute('lab-structural');
  };

  const handleOpenStructuralStage = (
    targetStage: StructuralStage,
    project?: ProjectRecord
  ) => {
    if (project) {
      handleOpenProject(project, targetStage);
      return;
    }
    setStage(targetStage);
    setRoute('lab-structural');
  };

  const handleCreateExperiment = () => {
    setModel(createBaselinePortalFrame());
    setStage('model');
    setRoute('lab-structural');
  };

  const handleAddProject = (project: ProjectRecord) => {
    setProjects((prev) => [project, ...prev]);
    pushNotification('success', `Project ${project.code} created.`);
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleOpenAiTutor = (prompt?: string) => {
    if (prompt) setPendingTutorPrompt(prompt);
    setRoute('ai-tutor');
  };

  const handleCiteDocument = (doc: LibraryDocument) => {
    setCitedIds((prev) => (prev.includes(doc.id) ? prev : [...prev, doc.id]));
    pushNotification('info', `Cited ${doc.code} in ${model.code}.`);
  };

  const handleExplainWithTutor = (doc: LibraryDocument) => {
    setAttachedDoc(doc);
    setPendingTutorPrompt(
      `Explain ${doc.code} (${doc.previewTitle}) using equation ${doc.equationFormula} and relate it to our active ${model.code} frame results.`
    );
    setRoute('ai-tutor');
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const breadcrumb = useMemo(() => {
    switch (route) {
      case 'dashboard':
        return { title: 'Dashboard', context: 'Workspace Overview' };
      case 'projects':
        return { title: 'Projects', context: 'Saved Models & History' };
      case 'library':
        return { title: 'Scientific Library', context: 'Papers, Standards & Notes' };
      case 'ai-tutor':
        return { title: 'AI Scientific Tutor', context: `Linked to ${model.code} · Run #${latestRunNumber}` };
      case 'lab-structural':
        return { title: 'Structural Mechanics Lab', context: `${model.code} · ${model.name}` };
      case 'lab-geotech':
        return { title: 'Geotechnical Engineering', context: 'PRJ-198 · Mohr-Coulomb' };
      case 'lab-hydraulics':
        return { title: 'Hydraulics Lab', context: 'PRJ-179 · Hardy-Cross' };
      case 'lab-materials':
        return { title: 'Materials Science', context: 'Tensile Coupon Explorer' };
      case 'lab-math':
        return { title: 'Math & Physics', context: 'Beam ODE Plotter' };
      case 'lab-robotics':
        return { title: 'Robotics & Systems', context: '2-DOF Inverse Kinematics' };
      case 'learning':
        return { title: 'Learning Path', context: 'CE-302 Curriculum' };
      case 'research':
        return { title: 'Research', context: 'Decks & Reproducibility' };
      case 'teacher':
        return { title: 'Teacher', context: 'Course Submissions' };
      case 'admin':
        return { title: 'Administration', context: 'Solver Registry' };
    }
  }, [route, model.code, model.name, latestRunNumber]);

  const footerMeta = useMemo(() => {
    if (route === 'ai-tutor') {
      return { left: `Context: Run #${latestRunNumber}`, right: 'Verified', status: 'ai' as const };
    }
    if (route === 'library') {
      return { left: `${LIBRARY_DOCUMENTS.length} References`, right: 'Indexed', status: 'converged' as const };
    }
    return {
      left:
        solverResult.status === 'unstable'
          ? 'Singular [K]'
          : `Euler-Bernoulli · ${solverResult.runtimeMs.toFixed(1)} ms`,
      right: `${solverResult.dofTotal} DOFs`,
      status: solverResult.status,
    };
  }, [route, latestRunNumber, solverResult.status, solverResult.runtimeMs, solverResult.dofTotal]);

  return (
    <AppShell
      route={route}
      onNavigate={setRoute}
      isDark={isDark}
      onToggleTheme={handleToggleTheme}
      breadcrumbTitle={breadcrumb.title}
      breadcrumbContext={breadcrumb.context}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={notifications}
      onMarkAllRead={handleMarkAllRead}
      footerLeft={footerMeta.left}
      footerRight={footerMeta.right}
      footerStatus={footerMeta.status}
    >
      {route === 'dashboard' && (
        <DashboardView
          projects={projects}
          searchQuery={searchQuery}
          runHistory={runHistory}
          notifications={notifications}
          onNavigate={setRoute}
          onOpenStructuralStage={handleOpenStructuralStage}
          onCreateExperiment={handleCreateExperiment}
        />
      )}

      {route === 'projects' && (
        <ProjectsView
          folders={INITIAL_FOLDERS}
          projects={projects}
          searchQuery={searchQuery}
          onAddProject={handleAddProject}
          onDeleteProject={handleDeleteProject}
          onOpenProject={handleOpenProject}
          onNavigate={setRoute}
        />
      )}

      {route === 'library' && (
        <LibraryView
          documents={LIBRARY_DOCUMENTS}
          searchQuery={searchQuery}
          activeProjectCode={model.code}
          citedIds={citedIds}
          onCiteDocument={handleCiteDocument}
          onExplainWithTutor={handleExplainWithTutor}
        />
      )}

      {route === 'ai-tutor' && (
        <AiTutorView
          model={model}
          result={solverResult}
          runNumber={latestRunNumber}
          attachedDoc={attachedDoc}
          pendingPrompt={pendingTutorPrompt}
          onClearPendingPrompt={() => setPendingTutorPrompt(null)}
          onDetachDoc={() => setAttachedDoc(null)}
          onOpenLibrary={() => setRoute('library')}
          onReturnToLab={() => setRoute('lab-structural')}
        />
      )}

      {route === 'lab-structural' && (
        <StructuralLabView
          model={model}
          result={solverResult}
          stage={stage}
          runHistory={runHistory}
          onStageChange={setStage}
          onUpdateModel={handleUpdateModel}
          onUpdateNode={handleUpdateNode}
          onUpdateMember={handleUpdateMember}
          onAddBayNode={handleAddBayNode}
          onAddLoad={handleAddLoad}
          onUpdateLoad={handleUpdateLoad}
          onDeleteLoad={handleDeleteLoad}
          onRerunSolver={handleRerunSolver}
          onOpenAiTutor={handleOpenAiTutor}
        />
      )}

      {(route === 'lab-geotech' ||
        route === 'lab-hydraulics' ||
        route === 'lab-materials' ||
        route === 'lab-math' ||
        route === 'lab-robotics') && (
        <SecondaryLabsView lab={route} onAskTutor={handleOpenAiTutor} />
      )}

      {(route === 'learning' ||
        route === 'research' ||
        route === 'teacher' ||
        route === 'admin') && (
        <PlatformSectionsView
          section={route}
          model={model}
          result={solverResult}
          onNavigate={setRoute}
          onOpenStage={(st) => {
            setStage(st);
            setRoute('lab-structural');
          }}
        />
      )}
    </AppShell>
  );
}

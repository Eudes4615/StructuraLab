import { useCallback, useEffect, useState } from 'react';
import {
  RouteId,
  ResearchProject,
  AssignmentItem,
  PlatformUser,
  PluginExtension,
  ScientificEngine,
  AIPolicyItem,
} from './types';
import {
  ROUTES,
  INITIAL_RUNS,
  INITIAL_PROJECTS,
  INITIAL_SOBOL_PARAMS,
  INITIAL_DATASETS,
  INITIAL_ASSIGNMENTS,
  INITIAL_QUOTAS,
  INITIAL_SYSTEM_LOGS,
  INITIAL_USERS,
  INITIAL_PLUGINS,
  INITIAL_ENGINES,
  INITIAL_LICENSES,
  INITIAL_AI_POLICIES,
  INITIAL_AI_AUDIT,
} from './data/seedData';
import { Layout } from './components/Layout';
import { Toast, ToastMessage } from './components/Toast';
import { MainDashboardView } from './components/views/MainDashboard';
import {
  ResearcherDashboardView,
  ResearchProjectsView,
  ExperimentalView,
  ComparativeAnalysisView,
  ScientificDataView,
  ReportGeneratorView,
} from './components/views/ResearcherViews';
import {
  AssignmentCreatorView,
  PedagogicalReportsView,
} from './components/views/TeacherViews';
import {
  PlatformAdminView,
  UsersRolesView,
  PluginsCenterView,
  ScientificEnginesView,
  SourcesLicensesView,
  ObservabilityView,
  AIGovernanceView,
} from './components/views/AdminViews';

const VALID_ROUTE_IDS = new Set<string>(ROUTES.map((r) => r.id));

function readInitialRoute(): RouteId {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (VALID_ROUTE_IDS.has(hash)) return hash as RouteId;
  return 'researcher-dashboard';
}

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export interface Lab5AppProps {
  isDark?: boolean;
  onToggleTheme?: () => void;
  activeRoute?: RouteId;
  onNavigateRoute?: (route: RouteId) => void;
}

export default function App({
  isDark: controlledDark,
  onToggleTheme: controlledToggleTheme,
  activeRoute: controlledRoute,
  onNavigateRoute,
}: Lab5AppProps = {}) {
  const [internalRoute, setInternalRoute] = useState<RouteId>(() =>
    controlledRoute ?? readInitialRoute()
  );
  const activeRoute = controlledRoute ?? internalRoute;
  const [internalDark, setInternalDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('structuralab-theme');
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
    } catch {
      // ignore
    }
    return true;
  });
  const isDark = controlledDark ?? internalDark;
  const handleToggleTheme = controlledToggleTheme ?? (() => setInternalDark((prev) => !prev));

  const [projects, setProjects] = useState<ResearchProject[]>(() =>
    loadState('structuralab-projects', INITIAL_PROJECTS)
  );
  const [assignments, setAssignments] = useState<AssignmentItem[]>(() =>
    loadState('structuralab-assignments', INITIAL_ASSIGNMENTS)
  );
  const [users, setUsers] = useState<PlatformUser[]>(() =>
    loadState('structuralab-users', INITIAL_USERS)
  );
  const [plugins, setPlugins] = useState<PluginExtension[]>(() =>
    loadState('structuralab-plugins', INITIAL_PLUGINS)
  );
  const [engines, setEngines] = useState<ScientificEngine[]>(() =>
    loadState('structuralab-engines', INITIAL_ENGINES)
  );
  const [aiPolicies, setAiPolicies] = useState<AIPolicyItem[]>(() =>
    loadState('structuralab-ai-policies', INITIAL_AI_POLICIES)
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Sync dark mode class on <html> when standalone
  useEffect(() => {
    if (controlledDark !== undefined) return;
    const html = document.documentElement;
    if (isDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    try {
      localStorage.setItem('structuralab-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [controlledDark, isDark]);

  // Sync route with URL hash only when running standalone
  useEffect(() => {
    if (onNavigateRoute) return;
    const onHashChange = () => {
      const next = window.location.hash.replace(/^#\/?/, '').trim();
      if (VALID_ROUTE_IDS.has(next)) {
        setInternalRoute(next as RouteId);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [onNavigateRoute]);

  // Persist mutable collections
  useEffect(() => {
    try {
      localStorage.setItem('structuralab-projects', JSON.stringify(projects));
      localStorage.setItem('structuralab-assignments', JSON.stringify(assignments));
      localStorage.setItem('structuralab-users', JSON.stringify(users));
      localStorage.setItem('structuralab-plugins', JSON.stringify(plugins));
      localStorage.setItem('structuralab-engines', JSON.stringify(engines));
      localStorage.setItem('structuralab-ai-policies', JSON.stringify(aiPolicies));
    } catch {
      // ignore
    }
  }, [projects, assignments, users, plugins, engines, aiPolicies]);

  const notify = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const handleNavigate = useCallback(
    (route: RouteId) => {
      setInternalRoute(route);
      if (onNavigateRoute) {
        onNavigateRoute(route);
      } else {
        window.location.hash = `#/${route}`;
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [onNavigateRoute]
  );

  const handleTogglePlugin = useCallback(
    (id: string) => {
      setPlugins((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const enabled = !p.enabled;
          notify(`${p.name} ${enabled ? 'activé' : 'désactivé'}`, enabled ? 'success' : 'info');
          return { ...p, enabled, status: enabled ? 'Actif' : 'Désactivé' };
        })
      );
    },
    [notify]
  );

  const handleUpdateWorkers = useCallback((id: string, delta: number) => {
    setEngines((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;
        const workers = Math.max(2, Math.min(e.maxWorkers, e.workers + delta));
        const allocation = e.gpuEnabled ? `En ligne (${workers} GPU)` : `En ligne (${workers} MPI)`;
        return { ...e, workers, allocation };
      })
    );
  }, []);

  const handleTogglePolicy = useCallback(
    (id: string) => {
      setAiPolicies((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const enabled = !p.enabled;
          notify(`Politique « ${p.label} » ${enabled ? 'activée' : 'désactivée'}`, enabled ? 'success' : 'info');
          return { ...p, enabled };
        })
      );
    },
    [notify]
  );

  const renderView = () => {
    switch (activeRoute) {
      case 'main-dashboard':
        return (
          <MainDashboardView
            onNavigate={handleNavigate}
            runs={INITIAL_RUNS}
            projects={projects}
            activePluginsCount={plugins.filter((p) => p.enabled).length}
            activePoliciesCount={aiPolicies.filter((p) => p.enabled).length}
            totalPoliciesCount={aiPolicies.length}
          />
        );
      case 'researcher-dashboard':
        return (
          <ResearcherDashboardView
            runs={INITIAL_RUNS}
            onNavigate={handleNavigate}
            onNotify={notify}
            isDark={isDark}
          />
        );
      case 'research-projects':
        return (
          <ResearchProjectsView
            projects={projects}
            onAddProject={(proj) => setProjects((prev) => [proj, ...prev])}
            onNavigate={handleNavigate}
            onNotify={notify}
          />
        );
      case 'experimental':
        return (
          <ExperimentalView
            sobolParams={INITIAL_SOBOL_PARAMS}
            onNotify={notify}
            isDark={isDark}
          />
        );
      case 'comparative':
        return <ComparativeAnalysisView isDark={isDark} />;
      case 'scientific-data':
        return <ScientificDataView datasets={INITIAL_DATASETS} onNotify={notify} />;
      case 'report-generator':
        return <ReportGeneratorView onNotify={notify} onNavigate={handleNavigate} />;
      case 'assignment-creator':
        return (
          <AssignmentCreatorView
            assignments={assignments}
            onPublish={(item) => setAssignments((prev) => [item, ...prev])}
            onNotify={notify}
          />
        );
      case 'pedagogical-reports':
        return <PedagogicalReportsView onNotify={notify} isDark={isDark} />;
      case 'platform-admin':
        return <PlatformAdminView quotas={INITIAL_QUOTAS} logs={INITIAL_SYSTEM_LOGS} />;
      case 'users-roles':
        return (
          <UsersRolesView
            users={users}
            onAddUser={(user) => setUsers((prev) => [user, ...prev])}
            onNotify={notify}
          />
        );
      case 'plugins-center':
        return <PluginsCenterView plugins={plugins} onTogglePlugin={handleTogglePlugin} />;
      case 'scientific-engines':
        return (
          <ScientificEnginesView
            engines={engines}
            onUpdateWorkers={handleUpdateWorkers}
            onNotify={notify}
          />
        );
      case 'sources-licenses':
        return <SourcesLicensesView licenses={INITIAL_LICENSES} onNotify={notify} />;
      case 'observability':
        return <ObservabilityView isDark={isDark} />;
      case 'ai-governance':
        return (
          <AIGovernanceView
            policies={aiPolicies}
            onTogglePolicy={handleTogglePolicy}
            auditEntries={INITIAL_AI_AUDIT}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Layout
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      >
        {renderView()}
      </Layout>
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

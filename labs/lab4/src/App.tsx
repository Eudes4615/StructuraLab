import { useEffect, useState } from 'react';
import {
  INITIAL_DOCS,
  INITIAL_EXPERIMENTS,
  INITIAL_EXPORTS,
  INITIAL_IMPORTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILE,
  INITIAL_VALIDATION_CASES,
} from './data/seedData';
import {
  ExperimentRun,
  ExportRecord,
  ImportRecord,
  NotificationItem,
  UserProfile,
  ValidationCase,
  ViewId,
} from './types/structuralab';
import { ShellLayout } from './components/ShellLayout';
import { DashboardView } from './components/views/DashboardView';
import { ProfileView } from './components/views/ProfileView';
import { NotificationsView } from './components/views/NotificationsView';
import { HistoryView } from './components/views/HistoryView';
import { ImportExportView } from './components/views/ImportExportView';
import { ValidationView } from './components/views/ValidationView';
import { DocumentationView } from './components/views/DocumentationView';

const STORAGE_KEY = 'structuralab_transversal_v1';

interface PersistedState {
  profile: UserProfile;
  notifications: NotificationItem[];
  experiments: ExperimentRun[];
  imports: ImportRecord[];
  exports: ExportRecord[];
  validationCases: ValidationCase[];
  baseArchivedCount: number;
  isDark: boolean;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        profile: parsed.profile ?? INITIAL_PROFILE,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        experiments: parsed.experiments ?? INITIAL_EXPERIMENTS,
        imports: parsed.imports ?? INITIAL_IMPORTS,
        exports: parsed.exports ?? INITIAL_EXPORTS,
        validationCases: parsed.validationCases ?? INITIAL_VALIDATION_CASES,
        baseArchivedCount:
          typeof parsed.baseArchivedCount === 'number' ? parsed.baseArchivedCount : 180,
        isDark: typeof parsed.isDark === 'boolean' ? parsed.isDark : true,
      };
    }
  } catch {
    // Fallback to seed data if storage is unavailable
  }
  return {
    profile: INITIAL_PROFILE,
    notifications: INITIAL_NOTIFICATIONS,
    experiments: INITIAL_EXPERIMENTS,
    imports: INITIAL_IMPORTS,
    exports: INITIAL_EXPORTS,
    validationCases: INITIAL_VALIDATION_CASES,
    baseArchivedCount: 180, // 180 + 6 seed runs = 186 exécutions archivées (exact Stitch footer!)
    isDark: true,
  };
}

export interface Lab4AppProps {
  isDark?: boolean;
  onToggleTheme?: () => void;
  activeView?: ViewId;
  onSelectView?: (view: ViewId) => void;
}

export default function App({
  isDark: controlledDark,
  onToggleTheme: controlledToggleTheme,
  activeView: controlledView,
  onSelectView,
}: Lab4AppProps = {}) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [internalView, setInternalView] = useState<ViewId>(controlledView ?? 'dashboard');
  const activeView = controlledView ?? internalView;
  const setActiveView = (next: ViewId) => {
    setInternalView(next);
    onSelectView?.(next);
  };
  const [selectedRefId, setSelectedRefId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'warning' | 'info';
  } | null>(null);

  const effectiveDark = controlledDark ?? state.isDark;
  const handleToggleTheme =
    controlledToggleTheme ??
    (() => setState((prev) => ({ ...prev, isDark: !prev.isDark })));

  // Sync Tailwind v4 class-based dark mode on <html> when standalone
  useEffect(() => {
    if (controlledDark !== undefined) return;
    const root = document.documentElement;
    if (state.isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [controlledDark, state.isDark]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = (
    message: string,
    tone: 'success' | 'warning' | 'info' = 'info'
  ) => {
    setToast({ message, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleNavigate = (view: ViewId, refId?: string) => {
    setActiveView(view);
    setSelectedRefId(refId ?? null);
  };

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const totalArchivedCount = state.baseArchivedCount + state.experiments.length;

  // Dynamic contextual footer matching each Stitch HTML page exactly
  const sidebarFooterText = (() => {
    switch (activeView) {
      case 'profile':
        return state.profile.fullName;
      case 'notifications':
        return `${unreadCount} non lue${unreadCount > 1 ? 's' : ''}`;
      case 'history':
        return `${totalArchivedCount} exécutions archivées`;
      case 'io':
        return 'STEP · Gmsh · VTK · HDF5';
      case 'validation':
        return 'Suite V&V · NAFEMS';
      case 'docs':
        return 'Docs · SI';
      default:
        return state.profile.unitSystem === 'si_strict'
          ? 'Espace Transversal · SI Strict'
          : 'Espace Transversal · SI Ingénieur';
    }
  })();

  const handleSaveProfile = (next: UserProfile) => {
    setState((prev) => ({ ...prev, profile: next }));
    showToast('Profil et préférences SI enregistrés.', 'success');
  };

  const handleResetProfile = () => {
    setState((prev) => ({ ...prev, profile: INITIAL_PROFILE }));
    showToast('Préférences réinitialisées aux valeurs par défaut.', 'info');
  };

  const handleToggleNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: !n.read } : n
      ),
    }));
  };

  const handleMarkAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('Toutes les notifications ont été marquées comme lues.', 'success');
  };

  const handleDeleteNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  /**
   * Duplication locale d'une fiche existante. Aucun solveur n'est exécuté
   * dans l'espace transversal : la copie est donc marquée « Brouillon »,
   * conserve les métriques d'origine sans les modifier et ne génère
   * aucune courbe de convergence. Pour un vrai rejeu, relancer le calcul
   * dans le labo d'origine (Lab 1 ou MVP poutre).
   */
  const handleRerunExperiment = (source: ExperimentRun) => {
    const nextNum = 9043 + state.experiments.length;
    const newRun: ExperimentRun = {
      ...source,
      id: `EXP-${nextNum}`,
      executedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Brouillon',
      statusNote: `Copie de ${source.id} — aucun solveur exécuté ici`,
      convergence: [],
      parameters: {
        ...source.parameters,
        copie_de: source.id,
        recalcul: 'Non exécuté (espace transversal)',
      },
    };
    setState((prev) => ({
      ...prev,
      experiments: [newRun, ...prev.experiments],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          category: 'solver',
          sourceLabel: 'FICHE DUPLIQUÉE',
          timestampLabel: 'À L’INSTANT',
          createdAt: new Date().toISOString(),
          title: `Copie ${newRun.id} créée depuis ${source.id}`,
          summary: 'Aucun solveur exécuté : fiche en brouillon, métriques reprises de la source.',
          details: `Pour obtenir un résultat recalculé, relancer le modèle dans son labo d'origine (${source.labName}).`,
          severity: 'info',
          read: false,
          targetView: 'history',
          targetRefId: newRun.id,
        },
        ...prev.notifications,
      ],
    }));
    setSelectedRefId(newRun.id);
    showToast(
      `Copie ${newRun.id} enregistrée en brouillon (aucun calcul exécuté).`,
      'info'
    );
  };

  /**
   * Crée une fiche « Brouillon » : le formulaire ne lance aucun moteur
   * scientifique, donc aucune métrique ni courbe n'est inventée.
   * Les champs numériques restent à 0 et la métrique principale est
   * explicitement « non calculée ».
   */
  const handleCreateExperiment = (payload: {
    labName: string;
    title: string;
    solver: string;
    meshNodes: number;
  }) => {
    const nextNum = 9043 + state.experiments.length;
    const labCode = payload.labName.slice(0, 2);
    const newRun: ExperimentRun = {
      id: `EXP-${nextNum}`,
      labCode,
      labName: payload.labName,
      module: 'Fiche manuelle (non calculée)',
      title: payload.title,
      solver: payload.solver,
      meshNodes: payload.meshNodes,
      meshElements: 0,
      durationSec: 0,
      iterations: 0,
      finalResidual: 0,
      status: 'Brouillon',
      statusNote: 'Non calculée — aucun solveur exécuté',
      primaryMetricLabel: 'Non calculée',
      primaryMetricValueSi: 0,
      primaryMetricKind: 'stress',
      executedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      author: state.profile.fullName,
      parameters: {
        maillage: `${payload.meshNodes} nœuds`,
        tolerance: state.profile.defaultTolerance,
        solveur: payload.solver,
        calcul: 'Non exécuté',
      },
      convergence: [],
      checksum: '',
    };
    setState((prev) => ({
      ...prev,
      experiments: [newRun, ...prev.experiments],
    }));
    setSelectedRefId(newRun.id);
    showToast(
      `Fiche ${newRun.id} enregistrée en brouillon (aucun calcul exécuté).`,
      'info'
    );
  };

  const handleDeleteExperiment = (id: string) => {
    setState((prev) => ({
      ...prev,
      experiments: prev.experiments.filter((r) => r.id !== id),
    }));
    showToast(`Exécution ${id} supprimée de la session.`, 'info');
  };

  /**
   * La suite V&V NAFEMS n'est PAS exécutée depuis l'espace transversal :
   * aucun solveur n'est lancé et aucun écart n'est modifié. Cette action
   * se contente d'ouvrir la vue de validation et de le signaler.
   */
  const handleRunValidationSuite = () => {
    setActiveView('validation');
    showToast(
      'Suite V&V non exécutée depuis cet espace : les écarts affichés sont les valeurs archivées des cas, à vérifier dans les labos sources.',
      'warning'
    );
  };

  return (
    <ShellLayout
      activeView={activeView}
      onNavigate={handleNavigate}
      isDark={effectiveDark}
      onToggleTheme={handleToggleTheme}
      sidebarFooterText={sidebarFooterText}
      unreadCount={unreadCount}
      toast={toast}
      onDismissToast={() => setToast(null)}
    >
      {activeView === 'dashboard' && (
        <DashboardView
          profile={state.profile}
          experiments={state.experiments}
          totalArchivedCount={totalArchivedCount}
          validationCases={state.validationCases}
          notifications={state.notifications}
          exports={state.exports}
          onNavigate={handleNavigate}
          onRunValidationSuite={handleRunValidationSuite}
        />
      )}

      {activeView === 'profile' && (
        <ProfileView
          profile={state.profile}
          onSaveProfile={handleSaveProfile}
          onResetProfile={handleResetProfile}
        />
      )}

      {activeView === 'notifications' && (
        <NotificationsView
          notifications={state.notifications}
          onToggleRead={handleToggleNotificationRead}
          onMarkAllRead={handleMarkAllRead}
          onDelete={handleDeleteNotification}
          onNavigate={handleNavigate}
        />
      )}

      {activeView === 'history' && (
        <HistoryView
          experiments={state.experiments}
          profile={state.profile}
          initialSelectedId={selectedRefId}
          onRerunExperiment={handleRerunExperiment}
          onDeleteExperiment={handleDeleteExperiment}
          onCreateExperiment={handleCreateExperiment}
          onNotify={showToast}
        />
      )}

      {activeView === 'io' && (
        <ImportExportView
          imports={state.imports}
          exports={state.exports}
          experiments={state.experiments}
          profile={state.profile}
          onAddImport={(rec) =>
            setState((prev) => ({ ...prev, imports: [rec, ...prev.imports] }))
          }
          onDeleteImport={(id) =>
            setState((prev) => ({
              ...prev,
              imports: prev.imports.filter((i) => i.id !== id),
            }))
          }
          onAddExport={(rec) =>
            setState((prev) => ({ ...prev, exports: [rec, ...prev.exports] }))
          }
          onNotify={showToast}
        />
      )}

      {activeView === 'validation' && (
        <ValidationView
          cases={state.validationCases}
          profile={state.profile}
          initialSelectedId={selectedRefId}
          onRunSuite={handleRunValidationSuite}
          onNotify={showToast}
        />
      )}

      {activeView === 'docs' && (
        <DocumentationView
          docs={INITIAL_DOCS}
          initialSelectedId={selectedRefId}
          onNotify={showToast}
        />
      )}
    </ShellLayout>
  );
}

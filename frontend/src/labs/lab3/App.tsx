import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { AdaptiveHubView } from './components/learning/AdaptiveHubView';
import { DiagnosticView } from './components/learning/DiagnosticView';
import { EvaluationView } from './components/learning/EvaluationView';
import { ExercisesView } from './components/learning/ExercisesView';
import { KnowledgeGraphView } from './components/learning/KnowledgeGraphView';
import { ProgressView } from './components/learning/ProgressView';
import { ClassesView } from './components/teacher/ClassesView';
import { CoursesView } from './components/teacher/CoursesView';
import { StudentsView } from './components/teacher/StudentsView';
import { TeacherDashboardView } from './components/teacher/TeacherDashboardView';
import { GeneralMechanicsLabView } from './components/labs/GeneralMechanicsLabView';
import { MathLabView } from './components/labs/MathLabView';
import { PhysicsLabView } from './components/labs/PhysicsLabView';
import { RoboticsLabView } from './components/labs/RoboticsLabView';
import { ScientificComputingLabView } from './components/labs/ScientificComputingLabView';
import {
  INITIAL_CLASSES,
  INITIAL_COGNITIVE_DOMAINS,
  INITIAL_COURSES,
  INITIAL_EXERCISES,
  INITIAL_LAB_PROGRESS,
  INITIAL_RETENTION_ITEMS,
  INITIAL_STUDENTS,
} from './data/mockData';
import type {
  ClassCohort,
  CognitiveDomain,
  CourseModule,
  ExerciseItem,
  RetentionItem,
  ScreenId,
} from './types';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export interface Lab3AppProps {
  isDark?: boolean;
  onToggleTheme?: () => void;
  activeScreen?: ScreenId;
  onSelectScreen?: (screen: ScreenId) => void;
}

export default function App({
  isDark: controlledDark,
  onToggleTheme: controlledToggleTheme,
  activeScreen: controlledScreen,
  onSelectScreen,
}: Lab3AppProps = {}) {
  const [internalScreen, setInternalScreen] = useState<ScreenId>(controlledScreen ?? 'adaptive-hub');
  const activeScreen = controlledScreen ?? internalScreen;
  const setActiveScreen = (next: ScreenId) => {
    setInternalScreen(next);
    onSelectScreen?.(next);
  };
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Theme state synced with <html class="dark">
  const [internalDark, setInternalDark] = useState<boolean>(() =>
    loadStored('structuralab_dark_mode', true),
  );
  const isDark = controlledDark ?? internalDark;
  const handleToggleTheme = controlledToggleTheme ?? (() => setInternalDark((d) => !d));

  // Persisted domain datasets
  const [retentionItems, setRetentionItems] = useState<RetentionItem[]>(() =>
    loadStored('structuralab_retention', INITIAL_RETENTION_ITEMS),
  );
  const [domains, setDomains] = useState<CognitiveDomain[]>(() =>
    loadStored('structuralab_domains', INITIAL_COGNITIVE_DOMAINS),
  );
  const [exercises, setExercises] = useState<ExerciseItem[]>(() =>
    loadStored('structuralab_exercises', INITIAL_EXERCISES),
  );
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(
    INITIAL_EXERCISES[0].id,
  );
  const [classes, setClasses] = useState<ClassCohort[]>(() =>
    loadStored('structuralab_classes', INITIAL_CLASSES),
  );
  const [courseModules, setCourseModules] = useState<CourseModule[]>(() =>
    loadStored('structuralab_courses', INITIAL_COURSES),
  );

  useEffect(() => {
    if (controlledDark !== undefined) return;
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem('structuralab_dark_mode', JSON.stringify(isDark));
    } catch {
      // Ignore storage errors
    }
  }, [controlledDark, isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem('structuralab_retention', JSON.stringify(retentionItems));
    } catch {
      // Ignore
    }
  }, [retentionItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem('structuralab_domains', JSON.stringify(domains));
    } catch {
      // Ignore
    }
  }, [domains]);

  useEffect(() => {
    try {
      window.localStorage.setItem('structuralab_exercises', JSON.stringify(exercises));
    } catch {
      // Ignore
    }
  }, [exercises]);

  useEffect(() => {
    try {
      window.localStorage.setItem('structuralab_classes', JSON.stringify(classes));
    } catch {
      // Ignore
    }
  }, [classes]);

  useEffect(() => {
    try {
      window.localStorage.setItem('structuralab_courses', JSON.stringify(courseModules));
    } catch {
      // Ignore
    }
  }, [courseModules]);

  // Global mastery calculated live from domains
  const globalMastery = useMemo(() => {
    if (domains.length === 0) return 78;
    const sum = domains.reduce((acc, d) => acc + d.mastery, 0);
    return Math.round(sum / domains.length);
  }, [domains]);

  const totalStudents = useMemo(
    () => classes.reduce((acc, c) => acc + c.count, 0),
    [classes],
  );

  const handleReviewRetention = (id: string) => {
    setRetentionItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextRetention = Math.min(99, item.retention + 12);
        return {
          ...item,
          retention: nextRetention,
          schedule: nextRetention >= 85 ? 'J+14' : 'J+5',
          status: nextRetention >= 85 ? 'success' : 'primary',
          lastReviewed: new Date().toISOString(),
        };
      }),
    );
  };

  const handleAnswerDomain = (domainId: string, correct: boolean) => {
    setDomains((prev) =>
      prev.map((domain) => {
        if (domain.id !== domainId) return domain;
        // Heuristique de démonstration (+8/−4) : aucun modèle psychométrique n'est implémenté.
        const delta = correct ? 8 : -4;
        const nextVal = Math.max(10, Math.min(99, domain.mastery + delta));
        const nextStatus: CognitiveDomain['status'] =
          nextVal >= 85 ? 'success' : nextVal >= 60 ? 'tertiary' : 'error';
        return { ...domain, mastery: nextVal, status: nextStatus };
      }),
    );
  };

  const handleOpenExercise = (exerciseId: string) => {
    setSelectedExerciseId(exerciseId);
    setActiveScreen('evaluation');
  };

  const handleAddExercise = (ex: ExerciseItem) => {
    setExercises((prev) => [ex, ...prev]);
  };

  const handleAddClass = (cohort: ClassCohort) => {
    setClasses((prev) => [...prev, cohort]);
  };

  const handleAddModule = (mod: CourseModule) => {
    setCourseModules((prev) => [...prev, mod]);
  };

  const handleToggleModuleLock = (id: string) => {
    setCourseModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, locked: !m.locked } : m)),
    );
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'adaptive-hub':
        return (
          <AdaptiveHubView
            retentionItems={retentionItems}
            onReviewRetention={handleReviewRetention}
            onNavigate={setActiveScreen}
            onOpenExercise={handleOpenExercise}
          />
        );
      case 'diagnostic':
        return (
          <DiagnosticView
            domains={domains}
            onAnswerDomain={handleAnswerDomain}
            onResetDiagnostic={() => setDomains(INITIAL_COGNITIVE_DOMAINS)}
          />
        );
      case 'exercises':
        return (
          <ExercisesView
            exercises={exercises}
            onOpenExercise={handleOpenExercise}
            onAddExercise={handleAddExercise}
          />
        );
      case 'evaluation':
        return (
          <EvaluationView
            exercises={exercises}
            selectedExerciseId={selectedExerciseId}
            onSelectExercise={setSelectedExerciseId}
            onNavigate={setActiveScreen}
          />
        );
      case 'knowledge-graph':
        return <KnowledgeGraphView onNavigate={setActiveScreen} />;
      case 'progress':
        return (
          <ProgressView
            labRows={INITIAL_LAB_PROGRESS}
            globalMastery={globalMastery}
            onNavigate={setActiveScreen}
          />
        );
      case 'teacher-dashboard':
        return (
          <TeacherDashboardView
            studentCount={totalStudents}
            onNavigate={setActiveScreen}
          />
        );
      case 'classes':
        return <ClassesView classes={classes} onAddClass={handleAddClass} />;
      case 'courses':
        return (
          <CoursesView
            modules={courseModules}
            onAddModule={handleAddModule}
            onToggleLock={handleToggleModuleLock}
            onNavigate={setActiveScreen}
          />
        );
      case 'students':
        return <StudentsView students={INITIAL_STUDENTS} />;
      case 'lab-math':
        return <MathLabView />;
      case 'lab-physics':
        return <PhysicsLabView />;
      case 'lab-robotics':
        return <RoboticsLabView />;
      case 'lab-hpc':
        return <ScientificComputingLabView />;
      case 'lab-mechanics':
        return <GeneralMechanicsLabView />;
      default:
        return (
          <AdaptiveHubView
            retentionItems={retentionItems}
            onReviewRetention={handleReviewRetention}
            onNavigate={setActiveScreen}
            onOpenExercise={handleOpenExercise}
          />
        );
    }
  };

  return (
    <AppShell
      activeScreen={activeScreen}
      onSelectScreen={setActiveScreen}
      isDark={isDark}
      onToggleTheme={handleToggleTheme}
      mobileNavOpen={mobileNavOpen}
      onSetMobileNavOpen={setMobileNavOpen}
      globalMastery={globalMastery}
      classCount={classes.length}
      studentCount={totalStudents}
      exerciseCount={138 + exercises.length}
    >
      {renderScreen()}
    </AppShell>
  );
}

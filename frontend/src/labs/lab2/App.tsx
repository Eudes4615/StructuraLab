/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { WorkflowNav } from './components/WorkflowNav';
import { GeotechLab } from './labs/GeotechLab';
import { HydraulicsLab } from './labs/HydraulicsLab';
import { MaterialsLab } from './labs/MaterialsLab';
import { DashboardView, LibraryView, ProjectsView } from './views/PlatformViews';
import {
  DEFAULT_GEOTECH_PARAMS,
  DEFAULT_HYDRAULICS_PARAMS,
  DEFAULT_MATERIALS_PARAMS,
} from './data/presets';
import { solveGeotech, solveHydraulics, solveMaterials } from './physics/solvers';
import {
  GeotechParams,
  HydraulicsParams,
  LabId,
  MaterialsParams,
  SavedRun,
  StageIndex,
  WorkspaceSection,
} from './types';

const STORAGE_THEME_KEY = 'structuralab_theme';
const STORAGE_RUNS_KEY = 'structuralab_saved_runs';

const GEOTECH_STAGES: { index: StageIndex; label: string }[] = [
  { index: 1, label: 'Stratigraphy' },
  { index: 2, label: 'Soil & Pore' },
  { index: 3, label: 'Solver' },
  { index: 4, label: 'Slip Surface' },
  { index: 5, label: 'Compare' },
];

const HYDRAULICS_STAGES: { index: StageIndex; label: string }[] = [
  { index: 1, label: 'Channel' },
  { index: 2, label: 'Fluid & BC' },
  { index: 3, label: 'Mass Balance' },
  { index: 4, label: 'Water Surface' },
  { index: 5, label: 'Compare' },
];

const MATERIALS_STAGES: { index: StageIndex; label: string }[] = [
  { index: 1, label: 'Specimen' },
  { index: 2, label: 'Constitutive' },
  { index: 3, label: 'Convergence' },
  { index: 4, label: 'Stress-Strain' },
  { index: 5, label: 'Compare' },
];

function createSeedRuns(): SavedRun[] {
  const geoRes = solveGeotech(DEFAULT_GEOTECH_PARAMS);
  const hydRes = solveHydraulics(DEFAULT_HYDRAULICS_PARAMS);
  const matRes = solveMaterials(DEFAULT_MATERIALS_PARAMS);
  return [
    {
      id: 'seed-geo-1',
      lab: 'geotech',
      name: 'Baseline Unreinforced 1.5H:1V',
      timestamp: 'Baseline',
      primaryMetricLabel: 'FoS',
      primaryMetricValue: geoRes.bishopFos.toFixed(2),
      secondaryNote: 'H = 8.0 m · r_u = 0.12 · 25 kPa surcharge',
      geotechParams: { ...DEFAULT_GEOTECH_PARAMS },
    },
    {
      id: 'seed-hyd-1',
      lab: 'hydraulics',
      name: '10-Year Design Storm Reach',
      timestamp: 'Baseline',
      primaryMetricLabel: 'y_n',
      primaryMetricValue: `${hydRes.normalDepth.toFixed(2)} m`,
      secondaryNote: 'Q = 24.5 m³/s · n = 0.014 · Fr₁ = ' + hydRes.chuteFroude.toFixed(2),
      hydraulicsParams: { ...DEFAULT_HYDRAULICS_PARAMS },
    },
    {
      id: 'seed-mat-1',
      lab: 'materials',
      name: 'Ti-6Al-4V Mill-Annealed Reference',
      timestamp: 'Baseline',
      primaryMetricLabel: 'UTS',
      primaryMetricValue: `${matRes.effectiveUtsMPa} MPa`,
      secondaryNote: 'E = 113.8 GPa · σ_0.2 = 885 MPa · ε_f = 14.2%',
      materialsParams: { ...DEFAULT_MATERIALS_PARAMS },
    },
  ];
}

function loadInitialRuns(): SavedRun[] {
  try {
    const raw = localStorage.getItem(STORAGE_RUNS_KEY);
    if (!raw) return createSeedRuns();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Ignore storage read errors
  }
  return createSeedRuns();
}

export interface Lab2AppProps {
  isDark?: boolean;
  onToggleTheme?: () => void;
  activeSection?: WorkspaceSection;
  onSelectSection?: (section: WorkspaceSection) => void;
}

export default function App({
  isDark: controlledDark,
  onToggleTheme: controlledToggleTheme,
  activeSection: controlledSection,
  onSelectSection,
}: Lab2AppProps = {}) {
  const [internalDark, setInternalDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'light') return false;
    } catch {
      // Ignore storage read errors
    }
    return true;
  });
  const isDark = controlledDark ?? internalDark;
  const handleToggleTheme = controlledToggleTheme ?? (() => setInternalDark((prev) => !prev));

  const [internalSection, setInternalSection] = useState<WorkspaceSection>(
    controlledSection ?? 'geotech'
  );
  const activeSection = controlledSection ?? internalSection;
  const setActiveSection = (next: WorkspaceSection) => {
    setInternalSection(next);
    onSelectSection?.(next);
  };
  const [geotechStage, setGeotechStage] = useState<StageIndex>(1);
  const [hydraulicsStage, setHydraulicsStage] = useState<StageIndex>(1);
  const [materialsStage, setMaterialsStage] = useState<StageIndex>(1);

  const [geotechParams, setGeotechParams] = useState<GeotechParams>(DEFAULT_GEOTECH_PARAMS);
  const [hydraulicsParams, setHydraulicsParams] = useState<HydraulicsParams>(
    DEFAULT_HYDRAULICS_PARAMS
  );
  const [materialsParams, setMaterialsParams] = useState<MaterialsParams>(
    DEFAULT_MATERIALS_PARAMS
  );

  const [savedRuns, setSavedRuns] = useState<SavedRun[]>(loadInitialRuns);

  useEffect(() => {
    if (controlledDark !== undefined) return;
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage write errors
    }
  }, [controlledDark, isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RUNS_KEY, JSON.stringify(savedRuns));
    } catch {
      // Ignore storage write errors
    }
  }, [savedRuns]);

  const geotechResult = useMemo(() => solveGeotech(geotechParams), [geotechParams]);
  const hydraulicsResult = useMemo(() => solveHydraulics(hydraulicsParams), [hydraulicsParams]);
  const materialsResult = useMemo(() => solveMaterials(materialsParams), [materialsParams]);

  const formatTimestamp = () => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSaveGeotechRun = (name: string) => {
    const run: SavedRun = {
      id: `geo-${Date.now()}`,
      lab: 'geotech',
      name,
      timestamp: formatTimestamp(),
      primaryMetricLabel: 'FoS',
      primaryMetricValue: geotechResult.bishopFos.toFixed(2),
      secondaryNote: `H = ${geotechParams.slopeHeight.toFixed(1)} m · r_u = ${geotechParams.ru.toFixed(2)} · q = ${geotechParams.surchargeQ.toFixed(0)} kPa`,
      geotechParams: {
        ...geotechParams,
        layers: geotechParams.layers.map((l) => ({ ...l })),
      },
    };
    setSavedRuns((prev) => [run, ...prev]);
  };

  const handleSaveHydraulicsRun = (name: string) => {
    const run: SavedRun = {
      id: `hyd-${Date.now()}`,
      lab: 'hydraulics',
      name,
      timestamp: formatTimestamp(),
      primaryMetricLabel: 'y_n',
      primaryMetricValue: `${hydraulicsResult.normalDepth.toFixed(2)} m`,
      secondaryNote: `Q = ${hydraulicsParams.peakDischarge.toFixed(1)} m³/s · n = ${hydraulicsParams.manningsN.toFixed(3)} · Fr₁ = ${hydraulicsResult.chuteFroude.toFixed(2)}`,
      hydraulicsParams: { ...hydraulicsParams },
    };
    setSavedRuns((prev) => [run, ...prev]);
  };

  const handleSaveMaterialsRun = (name: string) => {
    const run: SavedRun = {
      id: `mat-${Date.now()}`,
      lab: 'materials',
      name,
      timestamp: formatTimestamp(),
      primaryMetricLabel: 'UTS',
      primaryMetricValue: `${materialsResult.effectiveUtsMPa} MPa`,
      secondaryNote: `${materialsParams.alloyName} · T = ${materialsParams.temperatureK.toFixed(0)} K · ε_f = ${materialsParams.maxStrainPct.toFixed(1)}%`,
      materialsParams: { ...materialsParams },
    };
    setSavedRuns((prev) => [run, ...prev]);
  };

  const handleLoadRun = (run: SavedRun) => {
    if (run.lab === 'geotech' && run.geotechParams) {
      setGeotechParams({
        ...run.geotechParams,
        layers: run.geotechParams.layers.map((l) => ({ ...l })),
      });
      setGeotechStage(4);
      setActiveSection('geotech');
    } else if (run.lab === 'hydraulics' && run.hydraulicsParams) {
      setHydraulicsParams({ ...run.hydraulicsParams });
      setHydraulicsStage(4);
      setActiveSection('hydraulics');
    } else if (run.lab === 'materials' && run.materialsParams) {
      setMaterialsParams({ ...run.materialsParams });
      setMaterialsStage(4);
      setActiveSection('materials');
    }
  };

  const handleDeleteRun = (id: string) => {
    setSavedRuns((prev) => prev.filter((r) => r.id !== id));
  };

  const handleOpenLab = (lab: LabId) => {
    setActiveSection(lab);
  };

  // Header & Footer metadata
  let breadcrumbLab = 'StructuraLab';
  let breadcrumbStage = 'Overview';
  let footerLeft = `${savedRuns.length} Saved Runs`;
  let footerRight = 'SI Ready';
  let footerOk = true;
  let subNav: React.ReactNode = undefined;
  let showSampleBadge = false;

  if (activeSection === 'dashboard') {
    breadcrumbLab = 'Platform';
    breadcrumbStage = 'Dashboard';
  } else if (activeSection === 'projects') {
    breadcrumbLab = 'Platform';
    breadcrumbStage = 'Projects';
  } else if (activeSection === 'library') {
    breadcrumbLab = 'Platform';
    breadcrumbStage = 'Scientific Library';
  } else if (activeSection === 'geotech') {
    breadcrumbLab = '01 Geotechnical Engineering';
    breadcrumbStage = GEOTECH_STAGES[geotechStage - 1].label;
    footerLeft = `Bishop FoS ${geotechResult.bishopFos.toFixed(2)}`;
    footerRight = geotechResult.bishopFos >= 1.3 ? 'STABLE' : 'CHECK';
    footerOk = geotechResult.bishopFos >= 1.3;
    showSampleBadge = true;
    subNav = (
      <WorkflowNav
        stages={GEOTECH_STAGES}
        activeStage={geotechStage}
        onSelectStage={setGeotechStage}
        ariaLabel="Geotechnical laboratory stages"
      />
    );
  } else if (activeSection === 'hydraulics') {
    breadcrumbLab = '02 Hydraulics';
    breadcrumbStage = HYDRAULICS_STAGES[hydraulicsStage - 1].label;
    footerLeft = `y_n ${hydraulicsResult.normalDepth.toFixed(2)} m · Fr₁ ${hydraulicsResult.chuteFroude.toFixed(2)}`;
    footerRight = hydraulicsResult.freeboard >= 0.4 ? 'OK' : 'LOW FB';
    footerOk = hydraulicsResult.freeboard >= 0.4;
    showSampleBadge = true;
    subNav = (
      <WorkflowNav
        stages={HYDRAULICS_STAGES}
        activeStage={hydraulicsStage}
        onSelectStage={setHydraulicsStage}
        ariaLabel="Hydraulics laboratory stages"
      />
    );
  } else if (activeSection === 'materials') {
    breadcrumbLab = '03 Materials Science';
    breadcrumbStage = MATERIALS_STAGES[materialsStage - 1].label;
    footerLeft = `UTS ${materialsResult.effectiveUtsMPa} MPa`;
    footerRight = `ε_u ${materialsResult.considereStrainPct.toFixed(1)}%`;
    footerOk = true;
    showSampleBadge = true;
    subNav = (
      <WorkflowNav
        stages={MATERIALS_STAGES}
        activeStage={materialsStage}
        onSelectStage={setMaterialsStage}
        ariaLabel="Materials science laboratory stages"
      />
    );
  }

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      breadcrumbLab={breadcrumbLab}
      breadcrumbStage={breadcrumbStage}
      footerLeft={footerLeft}
      footerRight={footerRight}
      footerOk={footerOk}
      isDark={isDark}
      onToggleTheme={handleToggleTheme}
      subNav={subNav}
      showSampleBadge={showSampleBadge}
    >
      {activeSection === 'dashboard' && (
        <DashboardView
          geotechParams={geotechParams}
          geotechResult={geotechResult}
          hydraulicsParams={hydraulicsParams}
          hydraulicsResult={hydraulicsResult}
          materialsParams={materialsParams}
          materialsResult={materialsResult}
          savedRuns={savedRuns}
          onOpenLab={handleOpenLab}
          onOpenSection={setActiveSection}
          onLoadRun={handleLoadRun}
        />
      )}
      {activeSection === 'projects' && (
        <ProjectsView
          savedRuns={savedRuns}
          onLoadRun={handleLoadRun}
          onDeleteRun={handleDeleteRun}
        />
      )}
      {activeSection === 'library' && (
        <LibraryView
          geotechParams={geotechParams}
          geotechResult={geotechResult}
          hydraulicsParams={hydraulicsParams}
          hydraulicsResult={hydraulicsResult}
          materialsParams={materialsParams}
          materialsResult={materialsResult}
        />
      )}
      {activeSection === 'geotech' && (
        <GeotechLab
          stage={geotechStage}
          onChangeStage={setGeotechStage}
          params={geotechParams}
          onChangeParams={setGeotechParams}
          result={geotechResult}
          isDark={isDark}
          onSaveRun={handleSaveGeotechRun}
        />
      )}
      {activeSection === 'hydraulics' && (
        <HydraulicsLab
          stage={hydraulicsStage}
          onChangeStage={setHydraulicsStage}
          params={hydraulicsParams}
          onChangeParams={setHydraulicsParams}
          result={hydraulicsResult}
          isDark={isDark}
          onSaveRun={handleSaveHydraulicsRun}
        />
      )}
      {activeSection === 'materials' && (
        <MaterialsLab
          stage={materialsStage}
          onChangeStage={setMaterialsStage}
          params={materialsParams}
          onChangeParams={setMaterialsParams}
          result={materialsResult}
          isDark={isDark}
          onSaveRun={handleSaveMaterialsRun}
        />
      )}
    </AppShell>
  );
}

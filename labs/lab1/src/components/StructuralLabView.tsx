import React, { useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { getMaterial, getSection } from '../lib/structuralSolver';
import type {
  LoadDef,
  MemberDef,
  NodeDef,
  SolverResult,
  SolverRunRecord,
  StructuralModel,
  StructuralStage,
} from '../types';
import { StatusBadge } from './Badges';
import { DeflectionStressStage } from './structural/DeflectionStressStage';
import { LoadsMaterialsStage } from './structural/LoadsMaterialsStage';
import { ModelSupportsStage } from './structural/ModelSupportsStage';
import { ScenarioComparisonStage } from './structural/ScenarioComparisonStage';
import { SolverDiagnosticsStage } from './structural/SolverDiagnosticsStage';
import { ViewportStage } from './structural/ViewportStage';

interface StructuralLabViewProps {
  model: StructuralModel;
  result: SolverResult;
  stage: StructuralStage;
  runHistory: SolverRunRecord[];
  onStageChange: (stage: StructuralStage) => void;
  onUpdateModel: (patch: Partial<StructuralModel>) => void;
  onUpdateNode: (nodeId: string, patch: Partial<NodeDef>) => void;
  onUpdateMember: (memberId: string, patch: Partial<MemberDef>) => void;
  onAddBayNode: () => void;
  onAddLoad: (load: LoadDef) => void;
  onUpdateLoad: (loadId: string, patch: Partial<LoadDef>) => void;
  onDeleteLoad: (loadId: string) => void;
  onRerunSolver: () => void;
  onOpenAiTutor: (prompt?: string) => void;
}

const STAGES: Array<{ id: StructuralStage; label: string }> = [
  { id: 'model', label: '1. Model & Supports' },
  { id: 'loads', label: '2. Loads & Materials' },
  { id: 'solver', label: '3. Solver & Diagnostics' },
  { id: 'viewport', label: '4. N/V/M & Reactions' },
  { id: 'stress', label: '5. Deflection & Stress' },
  { id: 'compare', label: '6. Compare' },
];

export function StructuralLabView({
  model,
  result,
  stage,
  runHistory,
  onStageChange,
  onUpdateModel,
  onUpdateNode,
  onUpdateMember,
  onAddBayNode,
  onAddLoad,
  onUpdateLoad,
  onDeleteLoad,
  onRerunSolver,
  onOpenAiTutor,
}: StructuralLabViewProps) {
  const [selectedNodeId, setSelectedNodeId] = useState('N1');
  const [selectedMemberId, setSelectedMemberId] = useState('B1');
  const [inspectorTab, setInspectorTab] = useState<'props' | 'ai' | 'history'>('props');

  const section = getSection(model.sectionId);
  const material = getMaterial(model.materialId);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Workflow Sub-Navigation */}
      <nav
        aria-label="Structural Mechanics workflow stages"
        className="px-4 lg:px-6 py-2.5 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {STAGES.map((st) => {
            const active = stage === st.id;
            return (
              <button
                key={st.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onStageChange(st.id)}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>
        <StatusBadge
          variant={
            result.status === 'converged'
              ? 'success'
              : result.status === 'warning'
              ? 'warning'
              : 'error'
          }
          label={
            result.status === 'converged'
              ? 'Converged'
              : result.status === 'warning'
              ? 'Check Warnings'
              : 'Unstable Model'
          }
        />
      </nav>

      {/* Action & Solver Header on Viewport stage */}
      {stage === 'viewport' && (
        <section className="px-4 lg:px-6 py-3 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-lg font-semibold">
              {model.name} — {section.name} ({material.name.replace('Steel ', '')})
            </h1>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {model.code}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="analysis-type-select">
              Analysis Type
            </label>
            <select
              id="analysis-type-select"
              value={model.analysisType}
              onChange={(e) =>
                onUpdateModel({
                  analysisType: e.target.value as StructuralModel['analysisType'],
                })
              }
              className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium"
            >
              <option value="static">Static Linear (1st Order)</option>
              <option value="buckling">Buckling Eigenvalue (λcr)</option>
              <option value="mesh">2D Frame FEA Mesh</option>
            </select>

            <button
              type="button"
              onClick={onRerunSolver}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium hover:opacity-90 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Solver</span>
            </button>

            <button
              type="button"
              onClick={() => setInspectorTab('ai')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium hover:opacity-90 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </section>
      )}

      {/* Stage Content */}
      {stage === 'model' && (
        <ModelSupportsStage
          model={model}
          result={result}
          selectedNodeId={selectedNodeId}
          selectedMemberId={selectedMemberId}
          onSelectNode={setSelectedNodeId}
          onSelectMember={setSelectedMemberId}
          onUpdateNode={onUpdateNode}
          onUpdateMember={onUpdateMember}
          onAddBayNode={onAddBayNode}
          onStageChange={onStageChange}
        />
      )}
      {stage === 'loads' && (
        <LoadsMaterialsStage
          model={model}
          result={result}
          onUpdateModel={onUpdateModel}
          onAddLoad={onAddLoad}
          onUpdateLoad={onUpdateLoad}
          onDeleteLoad={onDeleteLoad}
          onStageChange={onStageChange}
        />
      )}
      {stage === 'solver' && (
        <SolverDiagnosticsStage
          model={model}
          result={result}
          onRerunSolver={onRerunSolver}
          onStageChange={onStageChange}
        />
      )}
      {stage === 'viewport' && (
        <ViewportStage
          model={model}
          result={result}
          runHistory={runHistory}
          selectedMemberId={selectedMemberId}
          onSelectMember={setSelectedMemberId}
          onStageChange={onStageChange}
          onOpenAiTutor={onOpenAiTutor}
          inspectorTab={inspectorTab}
          onInspectorTabChange={setInspectorTab}
        />
      )}
      {stage === 'stress' && (
        <DeflectionStressStage
          model={model}
          result={result}
          onStageChange={onStageChange}
        />
      )}
      {stage === 'compare' && (
        <ScenarioComparisonStage
          model={model}
          onOpenAiTutor={onOpenAiTutor}
        />
      )}
    </div>
  );
}

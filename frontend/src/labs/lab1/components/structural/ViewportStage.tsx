import { useState } from 'react';
import {
  ArrowDown,
  Circle,
  Columns,
  Grid3x3,
  Minus,
  RotateCw,
  Square,
  Triangle,
} from 'lucide-react';
import { getMaterial, getSection } from '../../lib/structuralSolver';
import type {
  SolverResult,
  SolverRunRecord,
  StructuralModel,
  StructuralStage,
} from '../../types';
import { StatusBadge } from '../Badges';

interface ViewportStageProps {
  model: StructuralModel;
  result: SolverResult;
  runHistory: SolverRunRecord[];
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
  onStageChange: (stage: StructuralStage) => void;
  onOpenAiTutor: (prompt?: string) => void;
  inspectorTab: 'props' | 'ai' | 'history';
  onInspectorTabChange: (tab: 'props' | 'ai' | 'history') => void;
}

type DiagramMode = 'mz' | 'vy' | 'n' | 'deflection';

export function ViewportStage({
  model,
  result,
  runHistory,
  selectedMemberId,
  onSelectMember,
  onStageChange,
  onOpenAiTutor,
  inspectorTab,
  onInspectorTabChange,
}: ViewportStageProps) {
  const [diagram, setDiagram] = useState<DiagramMode>('mz');
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [scale, setScale] = useState<number>(1.0);
  const [showMesh, setShowMesh] = useState<boolean>(false);

  const section = getSection(model.sectionId);
  const material = getMaterial(model.materialId);
  const selectedMember = model.members.find((m) => m.id === selectedMemberId) || model.members.find((m) => m.kind === 'beam') || model.members[0];
  const selectedMemberRes = selectedMember ? result.memberResults[selectedMember.id] : undefined;

  const nodeMap = new Map(model.nodes.map((n) => [n.id, n]));
  const maxX = Math.max(12, ...model.nodes.map((n) => n.x));
  const maxZ = Math.max(4.5, ...model.nodes.map((n) => n.z));

  const project = (x: number, z: number) => {
    if (viewMode === '2d') {
      return {
        sx: 120 + (x / maxX) * 520,
        sy: 236 - (z / maxZ) * 144,
      };
    }
    // Isometric 3D projection hint
    const nx = x / maxX;
    const nz = z / maxZ;
    return {
      sx: 130 + nx * 460 + (1 - nz) * 44,
      sy: 244 - nz * 140 - nx * 24,
    };
  };

  const beams = model.members.filter((m) => m.kind === 'beam');
  const columns = model.members.filter((m) => m.kind === 'column');

  const overlayLabelMap: Record<DiagramMode, string> = {
    mz: 'Overlay: Bending Moment Mz (kN·m)',
    vy: 'Overlay: Shear Force Vy (kN)',
    n: 'Overlay: Axial Force N (kN)',
    deflection: 'Overlay: Deflection δz (mm)',
  };

  const mScaleFactor = result.maxMomentKNm > 0.1 ? (52 * scale) / result.maxMomentKNm : 0;
  const vScaleFactor = result.maxShearKN > 0.1 ? (36 * scale) / result.maxShearKN : 0;
  const nScaleFactor = result.maxAxialCompressionKN > 0.1 ? (20 * scale) / result.maxAxialCompressionKN : 0;
  const dScaleFactor = result.maxDeflectionMm > 0.1 ? (38 * scale) / result.maxDeflectionMm : 0;

  return (
    <main className="flex-1 grid grid-cols-1 xl:grid-cols-12 bg-light-surface dark:bg-dark-surface">
      {/* Left Modeling Tool Palette */}
      <aside
        aria-label="Structural modeling tools"
        className="xl:col-span-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex flex-col gap-5"
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
            Elements
          </span>
          <div className="grid grid-cols-2 xl:grid-cols-1 gap-1.5">
            <button
              type="button"
              onClick={() => onStageChange('model')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary text-xs font-medium"
            >
              <Minus className="w-4 h-4 shrink-0" />
              <span>Beam Member</span>
            </button>
            <button
              type="button"
              onClick={() => onStageChange('model')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs font-medium"
            >
              <Columns className="w-4 h-4 shrink-0" />
              <span>Column</span>
            </button>
            <button
              type="button"
              onClick={() => onStageChange('model')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs font-medium"
            >
              <Square className="w-4 h-4 shrink-0" />
              <span>Portal Frame</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
            Supports
          </span>
          <div className="grid grid-cols-3 xl:grid-cols-1 gap-1.5">
            <button
              type="button"
              onClick={() => onStageChange('model')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs font-medium"
            >
              <Triangle className="w-3.5 h-3.5 shrink-0" />
              <span>Pinned</span>
            </button>
            <button
              type="button"
              onClick={() => onStageChange('model')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs font-medium"
            >
              <Circle className="w-3.5 h-3.5 shrink-0" />
              <span>Roller</span>
            </button>
            <button
              type="button"
              onClick={() => onStageChange('model')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs font-medium"
            >
              <Square className="w-3.5 h-3.5 shrink-0" />
              <span>Fixed</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
            Loads &amp; Mesh
          </span>
          <div className="grid grid-cols-2 xl:grid-cols-1 gap-1.5">
            <button
              type="button"
              onClick={() => onStageChange('loads')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-tertiary dark:text-dark-tertiary border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs font-medium"
            >
              <ArrowDown className="w-4 h-4 shrink-0" />
              <span>Point Load (P)</span>
            </button>
            <button
              type="button"
              onClick={() => onStageChange('loads')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-tertiary dark:text-dark-tertiary border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs font-medium"
            >
              <Minus className="w-4 h-4 shrink-0" />
              <span>Distributed (q)</span>
            </button>
            <button
              type="button"
              onClick={() => onStageChange('loads')}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-tertiary dark:text-dark-tertiary border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs font-medium"
            >
              <RotateCw className="w-4 h-4 shrink-0" />
              <span>Moment (M)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowMesh((v) => !v)}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded border text-xs font-medium transition-colors ${
                showMesh
                  ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <Grid3x3 className="w-4 h-4 shrink-0" />
              <span>{showMesh ? 'Mesh On' : 'FEA Mesh'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Center 2D/3D Viewport + Bottom Results Dock */}
      <section className="xl:col-span-7 flex flex-col min-w-0">
        {/* Visualization Toolbar */}
        <div className="px-4 py-2 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Diagram overlays">
            {[
              { id: 'mz' as const, label: 'Bending Mz' },
              { id: 'vy' as const, label: 'Shear Vy' },
              { id: 'n' as const, label: 'Axial N' },
              { id: 'deflection' as const, label: 'Deflection δ' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={diagram === item.id}
                onClick={() => setDiagram(item.id)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  diagram === item.id
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('2d')}
                className={`px-2 py-0.5 rounded font-mono text-[11px] ${
                  viewMode === '2d'
                    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                2D
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`px-2 py-0.5 rounded font-mono text-[11px] ${
                  viewMode === '3d'
                    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                3D
              </button>
            </div>
            <label className="flex items-center gap-1.5 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>Scale</span>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-16 accent-light-primary dark:accent-dark-primary"
              />
              <span className="tabular-nums">{scale.toFixed(1)}x</span>
            </label>
          </div>
        </div>

        {/* Interactive Structural Viewport */}
        <div className="relative bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between min-h-[360px]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-xs">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Viewport: {viewMode === '2d' ? 'XZ Plane (m)' : '3D Isometric'} · Snap 0.25 m
            </span>
            <span className="text-light-primary dark:text-dark-primary">
              {overlayLabelMap[diagram]}
            </span>
          </div>

          {result.status === 'unstable' ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-12 text-center">
              <StatusBadge variant="error" label="Singular Stiffness Matrix [K]" />
              <p className="text-sm max-w-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {result.statusMessage}
              </p>
              <button
                type="button"
                onClick={() => onStageChange('model')}
                className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium"
              >
                Open Stage 1 to Fix Supports
              </button>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 760 300"
                className="w-full h-auto max-h-[300px]"
                role="img"
                aria-label={`${model.name} structural model with ${diagram} diagram`}
              >
                <defs>
                  <pattern id="vpGridPattern" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path
                      d="M 30 0 L 0 0 0 30"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.08"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect
                  width="760"
                  height="300"
                  fill="url(#vpGridPattern)"
                  className="text-light-on-surface dark:text-dark-on-surface"
                />

                {/* Ground Datum */}
                <line
                  x1="60"
                  y1="238"
                  x2="700"
                  y2="238"
                  stroke="currentColor"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* 3D depth ghost frame when in 3D mode */}
                {viewMode === '3d' && (
                  <g stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" strokeLinecap="round" className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {model.members.map((m) => {
                      const n1 = nodeMap.get(m.startNodeId);
                      const n2 = nodeMap.get(m.endNodeId);
                      if (!n1 || !n2) return null;
                      const p1 = project(n1.x, n1.z);
                      const p2 = project(n2.x, n2.z);
                      return (
                        <g key={`3d-${m.id}`}>
                          <line x1={p1.sx + 28} y1={p1.sy - 16} x2={p2.sx + 28} y2={p2.sy - 16} />
                          <line x1={p1.sx} y1={p1.sy} x2={p1.sx + 28} y2={p1.sy - 16} strokeWidth="1.5" strokeDasharray="3 3" />
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* Diagram Overlays */}
                {diagram === 'mz' &&
                  beams.map((m) => {
                    const mr = result.memberResults[m.id];
                    if (!mr) return null;
                    const pts = mr.samples.map((sp) => {
                      const p = project(sp.x, sp.z);
                      return `${p.sx.toFixed(1)},${(p.sy + sp.M * mScaleFactor).toFixed(1)}`;
                    });
                    const pStart = project(mr.samples[0].x, mr.samples[0].z);
                    const pEnd = project(
                      mr.samples[mr.samples.length - 1].x,
                      mr.samples[mr.samples.length - 1].z
                    );
                    const d = `M ${pStart.sx.toFixed(1)} ${pStart.sy.toFixed(1)} L ${pts.join(' L ')} L ${pEnd.sx.toFixed(1)} ${pEnd.sy.toFixed(1)} Z`;
                    const peakSample = mr.samples.reduce((best, s) =>
                      Math.abs(s.M) > Math.abs(best.M) ? s : best
                    );
                    const peakP = project(peakSample.x, peakSample.z);
                    return (
                      <g key={`mz-${m.id}`}>
                        <path
                          d={d}
                          fill="currentColor"
                          fillOpacity="0.18"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="text-light-primary dark:text-dark-primary"
                        />
                        <text
                          x={peakP.sx}
                          y={peakP.sy + peakSample.M * mScaleFactor + (peakSample.M >= 0 ? 13 : -7)}
                          textAnchor="middle"
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                          fill="currentColor"
                          className="text-light-primary dark:text-dark-primary"
                        >
                          {peakSample.M >= 0 ? '+' : ''}
                          {peakSample.M.toFixed(1)} kN·m
                        </text>
                      </g>
                    );
                  })}

                {diagram === 'vy' &&
                  beams.map((m) => {
                    const mr = result.memberResults[m.id];
                    if (!mr) return null;
                    const pts = mr.samples.map((sp) => {
                      const p = project(sp.x, sp.z);
                      return `${p.sx.toFixed(1)},${(p.sy - sp.V * vScaleFactor).toFixed(1)}`;
                    });
                    const pStart = project(mr.samples[0].x, mr.samples[0].z);
                    const pEnd = project(
                      mr.samples[mr.samples.length - 1].x,
                      mr.samples[mr.samples.length - 1].z
                    );
                    const d = `M ${pStart.sx.toFixed(1)} ${pStart.sy.toFixed(1)} L ${pts.join(' L ')} L ${pEnd.sx.toFixed(1)} ${pEnd.sy.toFixed(1)} Z`;
                    return (
                      <g key={`vy-${m.id}`}>
                        <path
                          d={d}
                          fill="currentColor"
                          fillOpacity="0.2"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="text-light-primary dark:text-dark-primary"
                        />
                        <text
                          x={(pStart.sx + pEnd.sx) / 2}
                          y={pStart.sy - 36 * scale}
                          textAnchor="middle"
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                          fill="currentColor"
                          className="text-light-primary dark:text-dark-primary"
                        >
                          Vmax = {mr.maxAbsV.toFixed(1)} kN
                        </text>
                      </g>
                    );
                  })}

                {diagram === 'n' &&
                  columns.map((m) => {
                    const mr = result.memberResults[m.id];
                    const n1 = nodeMap.get(m.startNodeId);
                    const n2 = nodeMap.get(m.endNodeId);
                    if (!mr || !n1 || !n2) return null;
                    const p1 = project(n1.x, n1.z);
                    const p2 = project(n2.x, n2.z);
                    const w = Math.max(4, Math.abs(mr.nStart) * nScaleFactor);
                    return (
                      <g key={`n-${m.id}`}>
                        <rect
                          x={p1.sx}
                          y={Math.min(p1.sy, p2.sy)}
                          width={w}
                          height={Math.abs(p1.sy - p2.sy)}
                          fill="currentColor"
                          fillOpacity="0.24"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          className="text-light-primary dark:text-dark-primary"
                        />
                        <text
                          x={p1.sx + w + 5}
                          y={(p1.sy + p2.sy) / 2}
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                          fill="currentColor"
                          className="text-light-primary dark:text-dark-primary"
                        >
                          {mr.samples[0].N.toFixed(1)} kN
                        </text>
                      </g>
                    );
                  })}

                {diagram === 'deflection' &&
                  beams.map((m) => {
                    const mr = result.memberResults[m.id];
                    if (!mr) return null;
                    const pts = mr.samples.map((sp) => {
                      const p = project(sp.x, sp.z);
                      return `${p.sx.toFixed(1)},${(p.sy - sp.uGlobalZ * dScaleFactor).toFixed(1)}`;
                    });
                    const mid = mr.samples[Math.floor(mr.samples.length / 2)];
                    const mp = project(mid.x, mid.z);
                    return (
                      <g key={`def-${m.id}`}>
                        <polyline
                          points={pts.join(' ')}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeDasharray="6 4"
                          className="text-light-success dark:text-dark-success"
                        />
                        <text
                          x={mp.sx}
                          y={mp.sy - mid.uGlobalZ * dScaleFactor + 16}
                          textAnchor="middle"
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                          fill="currentColor"
                          className="text-light-success dark:text-dark-success"
                        >
                          δ = {mr.maxDeflMm.toFixed(1)} mm
                        </text>
                      </g>
                    );
                  })}

                {/* Applied Load Indicators */}
                <g stroke="currentColor" fill="currentColor" className="text-light-tertiary dark:text-dark-tertiary">
                  {model.loads.map((ld) => {
                    if (ld.targetType !== 'member') return null;
                    const m = model.members.find((mm) => mm.id === ld.targetId);
                    const n1 = m ? nodeMap.get(m.startNodeId) : undefined;
                    const n2 = m ? nodeMap.get(m.endNodeId) : undefined;
                    if (!n1 || !n2) return null;
                    const p1 = project(n1.x, n1.z);
                    const p2 = project(n2.x, n2.z);
                    if (ld.kind === 'udl') {
                      const yLine = Math.min(p1.sy, p2.sy) - 24;
                      return (
                        <g key={`ld-${ld.id}`}>
                          <line x1={p1.sx} y1={yLine} x2={p2.sx} y2={yLine} strokeWidth="1.5" />
                          {[0.15, 0.38, 0.62, 0.85].map((t) => {
                            const ax = p1.sx + (p2.sx - p1.sx) * t;
                            const ay = p1.sy + (p2.sy - p1.sy) * t;
                            return (
                              <g key={t}>
                                <line x1={ax} y1={yLine} x2={ax} y2={ay - 6} strokeWidth="1.2" />
                                <polygon points={`${ax - 3.5},${ay - 10} ${ax + 3.5},${ay - 10} ${ax},${ay - 3}`} />
                              </g>
                            );
                          })}
                          <text
                            x={(p1.sx + p2.sx) / 2}
                            y={yLine - 6}
                            textAnchor="middle"
                            stroke="none"
                            fontFamily="JetBrains Mono, monospace"
                            fontSize="10"
                          >
                            q = {Math.abs(ld.magnitude).toFixed(1)} kN/m
                          </text>
                        </g>
                      );
                    }
                    const ratio = ld.positionRatio ?? 0.5;
                    const px = p1.sx + (p2.sx - p1.sx) * ratio;
                    const py = p1.sy + (p2.sy - p1.sy) * ratio;
                    return (
                      <g key={`ld-${ld.id}`}>
                        <line x1={px} y1={py - 40} x2={px} y2={py - 6} strokeWidth="2.5" />
                        <polygon points={`${px - 5},${py - 10} ${px + 5},${py - 10} ${px},${py - 2}`} />
                        <text
                          x={px}
                          y={py - 46}
                          textAnchor="middle"
                          stroke="none"
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                        >
                          P = {Math.abs(ld.magnitude).toFixed(1)} kN
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Frame Members */}
                {model.members.map((m) => {
                  const n1 = nodeMap.get(m.startNodeId);
                  const n2 = nodeMap.get(m.endNodeId);
                  if (!n1 || !n2) return null;
                  const p1 = project(n1.x, n1.z);
                  const p2 = project(n2.x, n2.z);
                  const isSel = m.id === selectedMember?.id;
                  return (
                    <g key={m.id} onClick={() => onSelectMember(m.id)} className="cursor-pointer">
                      <line x1={p1.sx} y1={p1.sy} x2={p2.sx} y2={p2.sy} stroke="transparent" strokeWidth="14" />
                      <line
                        x1={p1.sx}
                        y1={p1.sy}
                        x2={p2.sx}
                        y2={p2.sy}
                        stroke="currentColor"
                        strokeWidth={isSel ? 5 : 4}
                        strokeLinecap="round"
                        className={
                          isSel
                            ? 'text-light-primary dark:text-dark-primary'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }
                      />
                      {showMesh &&
                        [0.2, 0.4, 0.6, 0.8].map((t) => (
                          <circle
                            key={t}
                            cx={p1.sx + (p2.sx - p1.sx) * t}
                            cy={p1.sy + (p2.sy - p1.sy) * t}
                            r="2.5"
                            fill="currentColor"
                            className="text-light-secondary dark:text-dark-secondary"
                          />
                        ))}
                    </g>
                  );
                })}

                {/* Nodes */}
                {model.nodes.map((n) => {
                  const p = project(n.x, n.z);
                  return (
                    <g key={n.id}>
                      <circle
                        cx={p.sx}
                        cy={p.sy}
                        r="4.5"
                        fill="currentColor"
                        className="text-light-primary dark:text-dark-primary"
                      />
                      {n.z > 0 && (
                        <text
                          x={p.sx + 6}
                          y={p.sy - 8}
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                          fill="currentColor"
                          className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          {n.id}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Support Reactions */}
                {result.reactions.map((r) => {
                  const p = project(r.x, r.z);
                  return (
                    <g key={`rx-${r.nodeId}`}>
                      {r.constraint === 'Fixed' ? (
                        <rect
                          x={p.sx - 13}
                          y={p.sy + 3}
                          width="26"
                          height="6"
                          fill="currentColor"
                          className="text-light-on-surface dark:text-dark-on-surface"
                        />
                      ) : r.constraint === 'Pinned' ? (
                        <polygon
                          points={`${p.sx},${p.sy + 2} ${p.sx - 11},${p.sy + 14} ${p.sx + 11},${p.sy + 14}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="text-light-on-surface dark:text-dark-on-surface"
                        />
                      ) : (
                        <g stroke="currentColor" strokeWidth="2" fill="none" className="text-light-on-surface dark:text-dark-on-surface">
                          <polygon points={`${p.sx},${p.sy + 2} ${p.sx - 11},${p.sy + 13} ${p.sx + 11},${p.sy + 13}`} />
                          <line x1={p.sx - 13} y1={p.sy + 17} x2={p.sx + 13} y2={p.sy + 17} />
                        </g>
                      )}
                      <text
                        x={p.sx}
                        y={p.sy + 31}
                        textAnchor="middle"
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="10"
                        fill="currentColor"
                        className="text-light-success dark:text-dark-success"
                      >
                        R{r.nodeId.slice(1)}y = {r.ry.toFixed(1)} kN
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {/* Legend Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-light-primary dark:bg-dark-primary" />
                Diagrams (N/V/M)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-light-tertiary dark:bg-dark-tertiary" />
                Applied Loads
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-light-success dark:bg-dark-success" />
                Verified Reactions
              </span>
            </div>
            <span>
              {model.nodes.length} Nodes · {model.members.length} Elements
            </span>
          </div>
        </div>

        {/* Bottom Results & Analysis Area */}
        <div className="p-4 flex flex-col gap-4 bg-light-surface dark:bg-dark-surface">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-base font-semibold">Validated Solver Results</h2>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Equilibrium Residual: {result.equilibriumResidualKN.toExponential(1)} kN
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Max Moment (Mz)
              </span>
              <span className="font-mono text-base font-semibold tabular-nums text-light-primary dark:text-dark-primary">
                {result.maxMomentKNm.toFixed(1)} kN·m
              </span>
            </div>
            <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Max Shear (Vy)
              </span>
              <span className="font-mono text-base font-semibold tabular-nums">
                {result.maxShearKN.toFixed(1)} kN
              </span>
            </div>
            <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Max Deflection (δz)
              </span>
              <span className="font-mono text-base font-semibold tabular-nums text-light-success dark:text-dark-success">
                {result.maxDeflectionMm.toFixed(1)} mm
              </span>
            </div>
            <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Buckling Factor (λcr)
              </span>
              <span className="font-mono text-base font-semibold tabular-nums text-light-success dark:text-dark-success">
                {result.bucklingFactor.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Nodal Reactions Table */}
          <div className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="px-3 py-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Support Node
                  </th>
                  <th className="px-3 py-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Constraint
                  </th>
                  <th className="px-3 py-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Rx (kN)
                  </th>
                  <th className="px-3 py-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Ry (kN)
                  </th>
                  <th className="px-3 py-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Mz (kN·m)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-mono text-xs">
                {result.reactions.map((r) => (
                  <tr key={r.nodeId}>
                    <td className="px-3 py-2">
                      {r.nodeId} ({r.x.toFixed(1)}, {r.z.toFixed(1)})
                    </td>
                    <td className="px-3 py-2 font-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {r.constraint}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.rx.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.ry.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.mz.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Right Properties, AI Tutor & History Inspector */}
      <aside
        aria-label="Properties and AI Tutor inspector"
        className="xl:col-span-3 bg-light-surface-container-low dark:bg-dark-surface-container-low border-t xl:border-t-0 xl:border-l border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-4"
      >
        <div
          role="tablist"
          aria-label="Inspector panels"
          className="grid grid-cols-3 gap-1 p-1 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <button
            type="button"
            role="tab"
            aria-selected={inspectorTab === 'props'}
            onClick={() => onInspectorTabChange('props')}
            className={`px-2 py-1.5 rounded text-xs font-medium ${
              inspectorTab === 'props'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Properties
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={inspectorTab === 'ai'}
            onClick={() => onInspectorTabChange('ai')}
            className={`px-2 py-1.5 rounded text-xs font-medium ${
              inspectorTab === 'ai'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-secondary dark:text-dark-secondary'
                : 'text-light-secondary dark:text-dark-secondary'
            }`}
          >
            AI Tutor
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={inspectorTab === 'history'}
            onClick={() => onInspectorTabChange('history')}
            className={`px-2 py-1.5 rounded text-xs font-medium ${
              inspectorTab === 'history'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            History
          </button>
        </div>

        {inspectorTab === 'props' && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5 pb-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
                SELECTED: {selectedMember?.name.toUpperCase()} ({selectedMember?.startNodeId} → {selectedMember?.endNodeId})
              </span>
              <span className="text-sm font-semibold">
                {material.name} · {section.name}
              </span>
            </div>

            <div className="flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Span Length (L)
                </span>
                <span className="font-mono tabular-nums">
                  {(selectedMemberRes?.length ?? 6).toFixed(2)} m
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Elastic Modulus (E)
                </span>
                <span className="font-mono tabular-nums">
                  {(material.E_MPa / 1000).toFixed(1)} GPa
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Moment of Inertia (Iy)
                </span>
                <span className="font-mono tabular-nums">
                  {section.iyCm4.toLocaleString()} cm⁴
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Yield Strength (fy)
                </span>
                <span className="font-mono tabular-nums">{material.fy_MPa} MPa</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Member Max |Mz|
                </span>
                <span className="font-mono tabular-nums text-light-tertiary dark:text-dark-tertiary">
                  {(selectedMemberRes?.maxAbsM ?? 0).toFixed(1)} kN·m
                </span>
              </div>
            </div>

            <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
              <span className="text-xs font-semibold">Solver Assumptions</span>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Euler-Bernoulli beam theory, isotropic linear-elastic {material.name}, direct stiffness matrix assembly.
              </p>
            </div>
          </div>
        )}

        {inspectorTab === 'ai' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <StatusBadge variant="ai" label="AI Interpretation" />
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Run #{runHistory[0]?.runNumber || 1}
              </span>
            </div>

            <div className="p-3.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-secondary dark:border-dark-secondary flex flex-col gap-2">
              <span className="text-sm font-semibold">
                Why is peak Mz at {result.maxMomentNodeOrMember}?
              </span>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                The continuous rigid joint restrains rotation across adjacent spans, producing a governing bending moment of{' '}
                <strong className="font-mono">{result.maxMomentSignedKNm.toFixed(1)} kN·m</strong> and Von Mises utilization of{' '}
                <strong className="font-mono">{result.utilizationRatioPct.toFixed(1)}%</strong>.
              </p>
              <button
                type="button"
                onClick={() =>
                  onOpenAiTutor(
                    `Explain why the peak bending moment (${result.maxMomentSignedKNm.toFixed(1)} kN·m) occurs at ${result.maxMomentNodeOrMember} and evaluate whether ${section.name} is optimal.`
                  )
                }
                className="mt-1 px-3 py-2 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium hover:opacity-90"
              >
                Open Full AI Scientific Tutor
              </button>
            </div>
          </div>
        )}

        {inspectorTab === 'history' && (
          <div className="flex flex-col gap-2">
            {runHistory.map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex flex-col min-w-0">
                  <span
                    className={`font-mono ${
                      item.status === 'converged'
                        ? 'text-light-success dark:text-dark-success'
                        : item.status === 'warning'
                        ? 'text-light-tertiary dark:text-dark-tertiary'
                        : 'text-light-error dark:text-dark-error'
                    }`}
                  >
                    Run #{item.runNumber} · {item.status.toUpperCase()}
                  </span>
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {item.sectionName} · Mz = {item.maxMomentKNm.toFixed(1)} kN·m
                  </span>
                </div>
                <span className="font-mono text-[11px] shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.timestamp}
                </span>
              </div>
            ))}
          </div>
        )}
      </aside>
    </main>
  );
}

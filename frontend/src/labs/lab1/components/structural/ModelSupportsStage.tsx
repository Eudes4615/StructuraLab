import { useState } from 'react';
import {
  ArrowRight,
  Circle,
  Minus,
  MousePointerClick,
  PlusCircle,
} from 'lucide-react';
import type { MemberDef, NodeDef, SolverResult, StructuralModel, StructuralStage } from '../../types';

interface ModelSupportsStageProps {
  model: StructuralModel;
  result: SolverResult;
  selectedNodeId: string;
  selectedMemberId: string;
  onSelectNode: (id: string) => void;
  onSelectMember: (id: string) => void;
  onUpdateNode: (nodeId: string, patch: Partial<NodeDef>) => void;
  onUpdateMember: (memberId: string, patch: Partial<MemberDef>) => void;
  onAddBayNode: () => void;
  onStageChange: (stage: StructuralStage) => void;
}

type ToolMode = 'select' | 'add-node' | 'member' | 'hinge';

export function ModelSupportsStage({
  model,
  result,
  selectedNodeId,
  selectedMemberId,
  onSelectNode,
  onSelectMember,
  onUpdateNode,
  onUpdateMember,
  onAddBayNode,
  onStageChange,
}: ModelSupportsStageProps) {
  const [activeTool, setActiveTool] = useState<ToolMode>('select');

  const selectedNode = model.nodes.find((n) => n.id === selectedNodeId) || model.nodes[0];
  const selectedMember = model.members.find((m) => m.id === selectedMemberId) || model.members[0];

  const xs = model.nodes.map((n) => n.x);
  const zs = model.nodes.map((n) => n.z);
  const maxX = Math.max(12, ...xs);
  const maxZ = Math.max(4.5, ...zs);
  const padL = 100;
  const padR = 80;
  const padT = 65;
  const padB = 60;
  const svgW = 760;
  const svgH = 290;
  const toSvgX = (x: number) => padL + (x / maxX) * (svgW - padL - padR);
  const toSvgY = (z: number) => svgH - padB - (z / maxZ) * (svgH - padT - padB);

  const nodeMap = new Map(model.nodes.map((n) => [n.id, n]));

  const applyPreset = (preset: 'fixed' | 'pinned' | 'roller' | 'spring') => {
    if (!selectedNode) return;
    if (preset === 'fixed') {
      onUpdateNode(selectedNode.id, { uxLocked: true, uyLocked: true, rzLocked: true, springKz: 0 });
    } else if (preset === 'pinned') {
      onUpdateNode(selectedNode.id, { uxLocked: true, uyLocked: true, rzLocked: false, springKz: 0 });
    } else if (preset === 'roller') {
      onUpdateNode(selectedNode.id, { uxLocked: false, uyLocked: true, rzLocked: false, springKz: 0 });
    } else {
      onUpdateNode(selectedNode.id, { uxLocked: false, uyLocked: true, rzLocked: false, springKz: 25000 });
    }
  };

  const getConstraintLabel = (n: NodeDef) => {
    if (n.uxLocked && n.uyLocked && n.rzLocked) return 'Fixed [1, 1, 1]';
    if (n.springKz && n.springKz > 0) return `Spring [kz=${Math.round(n.springKz / 1000)} MN/m]`;
    if (n.uxLocked && n.uyLocked) return 'Pinned [1, 1, 0]';
    if (n.uyLocked) return 'Roller [0, 1, 0]';
    return 'Free [0, 0, 0]';
  };

  return (
    <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
      {/* Left Construction & Support Palette */}
      <aside className="xl:col-span-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
            Geometry Tools
          </span>
          <button
            type="button"
            onClick={() => setActiveTool('select')}
            className={`flex items-center gap-2 px-2.5 py-2 rounded text-xs font-medium border transition-colors ${
              activeTool === 'select'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <MousePointerClick className="w-4 h-4 shrink-0" />
            <span>Select Node / Member</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTool('add-node');
              onAddBayNode();
            }}
            className="flex items-center gap-2 px-2.5 py-2 rounded text-xs font-medium bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span>Add Span Bay</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('member')}
            className={`flex items-center gap-2 px-2.5 py-2 rounded text-xs font-medium border transition-colors ${
              activeTool === 'member'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <Minus className="w-4 h-4 shrink-0" />
            <span>Beam / Column</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTool('hinge');
              if (selectedMember) {
                onUpdateMember(selectedMember.id, {
                  endRelease: selectedMember.endRelease === 'hinge' ? 'rigid' : 'hinge',
                });
              }
            }}
            className={`flex items-center gap-2 px-2.5 py-2 rounded text-xs font-medium border transition-colors ${
              activeTool === 'hinge'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-tertiary dark:text-dark-tertiary border-light-tertiary dark:border-dark-tertiary'
                : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <Circle className="w-4 h-4 shrink-0" />
            <span>Toggle Moment Hinge</span>
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
            Boundary Supports
          </span>
          <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Apply to selected {selectedNode?.id}:
          </p>
          {[
            { id: 'fixed' as const, label: 'Fixed', code: 'Ux,Uy,Rz' },
            { id: 'pinned' as const, label: 'Pinned', code: 'Ux,Uy' },
            { id: 'roller' as const, label: 'Roller', code: 'Uy' },
            { id: 'spring' as const, label: 'Elastic Spring', code: 'kz' },
          ].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="flex items-center justify-between px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary text-xs font-medium transition-colors"
            >
              <span>{preset.label}</span>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {preset.code}
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* Center CAD Grid Viewport + Connectivity Table */}
      <section className="xl:col-span-7 flex flex-col min-w-0">
        <div className="px-4 py-2.5 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-light-primary dark:text-dark-primary">
            CAD Snap Grid: 0.25 m · Selected: {selectedNode?.id} &amp; {selectedMember?.id}
          </span>
          <div className="flex items-center gap-2">
            <span>DOF Count: {result.dofTotal}</span>
            <span>·</span>
            <span
              className={
                result.status === 'unstable'
                  ? 'text-light-error dark:text-dark-error'
                  : 'text-light-success dark:text-dark-success'
              }
            >
              {result.status === 'unstable'
                ? 'Unstable Mechanism'
                : result.determinacyDeg > 0
                ? `Indeterminate (deg ${result.determinacyDeg})`
                : result.determinacyDeg === 0
                ? 'Statically Determinate'
                : `Hypostatic (deg ${result.determinacyDeg})`}
            </span>
          </div>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant p-4">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto max-h-[300px]"
            role="img"
            aria-label="Interactive structural frame geometry construction viewport"
          >
            <defs>
              <pattern id="cadGridPattern" width="25" height="25" patternUnits="userSpaceOnUse">
                <path
                  d="M 25 0 L 0 0 0 25"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.09"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect
              width={svgW}
              height={svgH}
              fill="url(#cadGridPattern)"
              className="text-light-on-surface dark:text-dark-on-surface"
            />

            {/* Origin Axes */}
            <line
              x1="44"
              y1="242"
              x2="92"
              y2="242"
              stroke="currentColor"
              strokeWidth="2"
              className="text-light-error dark:text-dark-error"
            />
            <line
              x1="44"
              y1="242"
              x2="44"
              y2="194"
              stroke="currentColor"
              strokeWidth="2"
              className="text-light-success dark:text-dark-success"
            />
            <text x="96" y="246" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="currentColor" className="text-light-error dark:text-dark-error">
              X (m)
            </text>
            <text x="32" y="186" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="currentColor" className="text-light-success dark:text-dark-success">
              Z (m)
            </text>

            {/* Members */}
            {model.members.map((m) => {
              const n1 = nodeMap.get(m.startNodeId);
              const n2 = nodeMap.get(m.endNodeId);
              if (!n1 || !n2) return null;
              const x1 = toSvgX(n1.x);
              const y1 = toSvgY(n1.z);
              const x2 = toSvgX(n2.x);
              const y2 = toSvgY(n2.z);
              const isSelected = m.id === selectedMemberId;
              const L = Math.hypot(n2.x - n1.x, n2.z - n1.z);
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2;

              return (
                <g
                  key={m.id}
                  onClick={() => onSelectMember(m.id)}
                  className="cursor-pointer"
                >
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="18" />
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="currentColor"
                    strokeWidth={isSelected ? 5 : 4}
                    strokeLinecap="round"
                    className={
                      isSelected
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }
                  />
                  {/* Moment hinges if released */}
                  {m.startRelease === 'hinge' && (
                    <circle
                      cx={x1 + (x2 - x1) * 0.08}
                      cy={y1 + (y2 - y1) * 0.08}
                      r="5"
                      fill="var(--color-dark-surface-container-lowest)"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-light-tertiary dark:text-dark-tertiary"
                    />
                  )}
                  {m.endRelease === 'hinge' && (
                    <circle
                      cx={x2 - (x2 - x1) * 0.08}
                      cy={y2 - (y2 - y1) * 0.08}
                      r="5"
                      fill="var(--color-dark-surface-container-lowest)"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-light-tertiary dark:text-dark-tertiary"
                    />
                  )}
                  <text
                    x={m.kind === 'beam' ? mx : mx + 12}
                    y={m.kind === 'beam' ? my - 12 : my}
                    textAnchor={m.kind === 'beam' ? 'middle' : 'start'}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                    fill="currentColor"
                    className={
                      isSelected
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }
                  >
                    {m.id} ({L.toFixed(2)} m){isSelected ? ' [SEL]' : ''}
                  </text>
                </g>
              );
            })}

            {/* Support Symbols + Nodes */}
            {model.nodes.map((n) => {
              const cx = toSvgX(n.x);
              const cy = toSvgY(n.z);
              const isSelected = n.id === selectedNodeId;
              const isFixed = n.uxLocked && n.uyLocked && n.rzLocked;
              const isPinned = n.uxLocked && n.uyLocked && !n.rzLocked;
              const isRoller = !n.uxLocked && n.uyLocked && !(n.springKz && n.springKz > 0);
              const isSpring = Boolean(n.springKz && n.springKz > 0);

              return (
                <g key={n.id} onClick={() => onSelectNode(n.id)} className="cursor-pointer">
                  {isFixed && (
                    <rect
                      x={cx - 14}
                      y={cy + 3}
                      width="28"
                      height="6"
                      fill="currentColor"
                      className="text-light-on-surface dark:text-dark-on-surface"
                    />
                  )}
                  {isPinned && (
                    <polygon
                      points={`${cx},${cy + 2} ${cx - 11},${cy + 16} ${cx + 11},${cy + 16}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-light-on-surface dark:text-dark-on-surface"
                    />
                  )}
                  {isRoller && (
                    <g stroke="currentColor" strokeWidth="2" fill="none" className="text-light-on-surface dark:text-dark-on-surface">
                      <polygon points={`${cx},${cy + 2} ${cx - 11},${cy + 14} ${cx + 11},${cy + 14}`} />
                      <line x1={cx - 13} y1={cy + 19} x2={cx + 13} y2={cy + 19} />
                    </g>
                  )}
                  {isSpring && (
                    <path
                      d={`M ${cx} ${cy + 2} l -7 5 l 14 5 l -14 5 l 7 5`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-light-secondary dark:text-dark-secondary"
                    />
                  )}

                  <circle cx={cx} cy={cy} r="14" fill="transparent" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 7 : 5}
                    fill="currentColor"
                    stroke={isSelected ? '#FFFFFF' : 'none'}
                    strokeWidth={isSelected ? 2 : 0}
                    className={
                      isSelected
                        ? 'text-light-tertiary dark:text-dark-tertiary'
                        : 'text-light-primary dark:text-dark-primary'
                    }
                  />
                  <text
                    x={cx}
                    y={n.z === 0 ? cy + 32 : cy - 12}
                    textAnchor="middle"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                    fill="currentColor"
                    className="text-light-on-surface dark:text-dark-on-surface"
                  >
                    {n.id} {n.z === 0 ? `(${n.x.toFixed(1)}, ${n.z.toFixed(1)})` : ''}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Nodal Coordinates & Support Constraints Table */}
        <div className="p-4 flex flex-col gap-3">
          <h2 className="font-headline text-base font-semibold">
            Nodal Coordinates &amp; Support Constraints
          </h2>
          <div className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="px-3 py-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Node
                  </th>
                  <th className="px-3 py-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    X (m)
                  </th>
                  <th className="px-3 py-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Z (m)
                  </th>
                  <th className="px-3 py-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Restraints (Ux, Uy, Rz)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-mono text-xs">
                {model.nodes.map((n) => {
                  const selected = n.id === selectedNodeId;
                  return (
                    <tr
                      key={n.id}
                      onClick={() => onSelectNode(n.id)}
                      className={`cursor-pointer transition-colors ${
                        selected
                          ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
                          : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                      }`}
                    >
                      <td className={`px-3 py-2 ${selected ? 'text-light-primary dark:text-dark-primary font-semibold' : ''}`}>
                        {n.id}{selected ? ' (Selected)' : ''}
                      </td>
                      <td className="px-3 py-2 tabular-nums">{n.x.toFixed(2)}</td>
                      <td className="px-3 py-2 tabular-nums">{n.z.toFixed(2)}</td>
                      <td
                        className={`px-3 py-2 ${
                          n.uxLocked && n.uyLocked && n.rzLocked
                            ? 'text-light-success dark:text-dark-success'
                            : n.uxLocked && n.uyLocked
                            ? 'text-light-primary dark:text-dark-primary'
                            : ''
                        }`}
                      >
                        {getConstraintLabel(n)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Right Boundary Condition Inspector */}
      <aside className="xl:col-span-3 bg-light-surface-container-low dark:bg-dark-surface-container-low border-t xl:border-t-0 xl:border-l border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-5">
        <div className="flex flex-col gap-0.5 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
            INSPECTOR · SUPPORT {selectedNode?.id}
          </span>
          <h2 className="font-headline text-base font-semibold">Boundary Condition Editor</h2>
        </div>

        {selectedNode && (
          <div className="flex flex-col gap-2">
            <label className="flex items-center justify-between p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium cursor-pointer">
              <span>Translation Ux (Locked)</span>
              <input
                type="checkbox"
                checked={selectedNode.uxLocked}
                onChange={(e) => onUpdateNode(selectedNode.id, { uxLocked: e.target.checked })}
                className="rounded accent-light-primary dark:accent-dark-primary w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium cursor-pointer">
              <span>Translation Uy (Locked)</span>
              <input
                type="checkbox"
                checked={selectedNode.uyLocked}
                onChange={(e) => onUpdateNode(selectedNode.id, { uyLocked: e.target.checked })}
                className="rounded accent-light-primary dark:accent-dark-primary w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium cursor-pointer">
              <span>Rotation Rz (Locked)</span>
              <input
                type="checkbox"
                checked={selectedNode.rzLocked}
                onChange={(e) => onUpdateNode(selectedNode.id, { rzLocked: e.target.checked })}
                className="rounded accent-light-primary dark:accent-dark-primary w-4 h-4"
              />
            </label>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <label className="flex flex-col gap-1 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>X Coord (m)</span>
                <input
                  type="number"
                  step="0.5"
                  value={selectedNode.x}
                  onChange={(e) =>
                    onUpdateNode(selectedNode.id, { x: Number(e.target.value) || 0 })
                  }
                  className="font-mono text-xs px-2 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>Z Coord (m)</span>
                <input
                  type="number"
                  step="0.25"
                  value={selectedNode.z}
                  onChange={(e) =>
                    onUpdateNode(selectedNode.id, { z: Number(e.target.value) || 0 })
                  }
                  className="font-mono text-xs px-2 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
            </div>
          </div>
        )}

        {selectedMember && (
          <div className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
              SELECTED MEMBER: {selectedMember.id} ({selectedMember.startNodeId} → {selectedMember.endNodeId})
            </span>
            <div className="flex items-center justify-between text-xs">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Start Release ({selectedMember.startNodeId})
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateMember(selectedMember.id, {
                    startRelease: selectedMember.startRelease === 'rigid' ? 'hinge' : 'rigid',
                  })
                }
                className="font-mono text-xs px-2 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary"
              >
                {selectedMember.startRelease === 'rigid' ? 'Rigid' : 'Hinge'}
              </button>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                End Release ({selectedMember.endNodeId})
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateMember(selectedMember.id, {
                    endRelease: selectedMember.endRelease === 'rigid' ? 'hinge' : 'rigid',
                  })
                }
                className="font-mono text-xs px-2 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary"
              >
                {selectedMember.endRelease === 'rigid' ? 'Rigid' : 'Hinge'}
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => onStageChange('loads')}
          className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity"
        >
          <span>Next: Loads &amp; Materials</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </aside>
    </main>
  );
}

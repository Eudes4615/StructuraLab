import React, { useState } from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { LOAD_COMBINATIONS, MATERIAL_GRADES, STEEL_SECTIONS } from '../../data/catalog';
import { getMaterial, getSection } from '../../lib/structuralSolver';
import type {
  LoadCombinationId,
  LoadDef,
  LoadKind,
  SolverResult,
  StructuralModel,
  StructuralStage,
} from '../../types';

interface LoadsMaterialsStageProps {
  model: StructuralModel;
  result: SolverResult;
  onUpdateModel: (patch: Partial<StructuralModel>) => void;
  onAddLoad: (load: LoadDef) => void;
  onUpdateLoad: (loadId: string, patch: Partial<LoadDef>) => void;
  onDeleteLoad: (loadId: string) => void;
  onStageChange: (stage: StructuralStage) => void;
}

export function LoadsMaterialsStage({
  model,
  result,
  onUpdateModel,
  onAddLoad,
  onUpdateLoad,
  onDeleteLoad,
  onStageChange,
}: LoadsMaterialsStageProps) {
  const [selectedLoadId, setSelectedLoadId] = useState<string>(model.loads[0]?.id || '');
  const [addingLoad, setAddingLoad] = useState(false);
  const [newKind, setNewKind] = useState<LoadKind>('udl');
  const [newTarget, setNewTarget] = useState<string>('B2');
  const [newMagnitude, setNewMagnitude] = useState<number>(-15);

  const section = getSection(model.sectionId);
  const material = getMaterial(model.materialId);
  const combo = LOAD_COMBINATIONS[model.combination];

  const handleCreateLoad = (e: React.FormEvent) => {
    e.preventDefault();
    const idx = model.loads.length + 1;
    const isNode = newKind === 'moment';
    const created: LoadDef = {
      id: `ld-${Date.now()}`,
      code: newKind === 'udl' ? `UDL-0${idx}` : newKind === 'point' ? `PT-0${idx}` : `MOM-0${idx}`,
      kind: newKind,
      targetType: isNode ? 'node' : 'member',
      targetId: newTarget,
      magnitude: newMagnitude,
      positionRatio: newKind === 'point' ? 0.5 : undefined,
      direction: isNode ? 'moment-y' : 'global-z',
      label: newKind === 'udl' ? 'Distributed (q)' : newKind === 'point' ? 'Point Load (P)' : 'Nodal Moment (M)',
    };
    onAddLoad(created);
    setSelectedLoadId(created.id);
    setAddingLoad(false);
  };

  // Vector preview mapping
  const maxX = Math.max(12, ...model.nodes.map((n) => n.x));
  const maxZ = Math.max(4.5, ...model.nodes.map((n) => n.z));
  const toX = (x: number) => 50 + (x / maxX) * 320;
  const toY = (z: number) => 220 - (z / maxZ) * 130;
  const nodeMap = new Map(model.nodes.map((n) => [n.id, n]));

  return (
    <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
      {/* Left Load Cases & Actions */}
      <section className="xl:col-span-4 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant p-4 lg:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-headline text-base font-semibold">Load Cases &amp; Actions</h1>
          <button
            type="button"
            onClick={() => {
              setAddingLoad((v) => !v);
              setNewTarget(model.members.find((m) => m.kind === 'beam')?.id || 'B1');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-light-tertiary-container dark:bg-dark-tertiary-container text-white text-xs font-medium hover:opacity-90"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{addingLoad ? 'Cancel' : 'Add Load'}</span>
          </button>
        </div>

        {addingLoad && (
          <form
            onSubmit={handleCreateLoad}
            className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-tertiary dark:border-dark-tertiary flex flex-col gap-2.5 text-xs"
          >
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span>Type</span>
                <select
                  value={newKind}
                  onChange={(e) => {
                    const k = e.target.value as LoadKind;
                    setNewKind(k);
                    setNewTarget(k === 'moment' ? 'N4' : model.members.find((m) => m.kind === 'beam')?.id || 'B1');
                    setNewMagnitude(k === 'udl' ? -12 : k === 'point' ? -30 : 20);
                  }}
                  className="px-2 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                >
                  <option value="udl">Distributed (q)</option>
                  <option value="point">Point Load (P)</option>
                  <option value="moment">Moment (M)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span>Target</span>
                <select
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="px-2 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                >
                  {newKind === 'moment'
                    ? model.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          Node {n.id}
                        </option>
                      ))
                    : model.members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span>Magnitude ({newKind === 'udl' ? 'kN/m' : newKind === 'point' ? 'kN' : 'kN·m'})</span>
              <input
                type="number"
                step="1"
                value={newMagnitude}
                onChange={(e) => setNewMagnitude(Number(e.target.value))}
                className="px-2 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono tabular-nums"
              />
            </label>
            <button
              type="submit"
              className="px-3 py-1.5 rounded bg-light-tertiary-container dark:bg-dark-tertiary-container text-white font-medium"
            >
              Apply Load to Model
            </button>
          </form>
        )}

        <div className="flex flex-col gap-2.5">
          {model.loads.map((ld) => {
            const active = ld.id === selectedLoadId;
            return (
              <div
                key={ld.id}
                onClick={() => setSelectedLoadId(ld.id)}
                className={`p-3 rounded border flex flex-col gap-2 cursor-pointer transition-colors ${
                  active
                    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high border-light-tertiary dark:border-dark-tertiary'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-light-tertiary dark:text-dark-tertiary">
                    {ld.code} · {ld.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span>
                      {ld.targetType === 'node' ? `Node ${ld.targetId}` : `Member ${ld.targetId}`}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteLoad(ld.id);
                      }}
                      aria-label={`Remove ${ld.code}`}
                      className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <input
                    type="range"
                    min={ld.kind === 'moment' ? -60 : -80}
                    max={ld.kind === 'moment' ? 60 : 0}
                    step={ld.kind === 'udl' ? 1 : 2}
                    value={ld.magnitude}
                    onChange={(e) => onUpdateLoad(ld.id, { magnitude: Number(e.target.value) })}
                    className="flex-1 accent-light-tertiary dark:accent-dark-tertiary"
                    aria-label={`${ld.code} magnitude`}
                  />
                  <span className="font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                    {ld.kind === 'udl'
                      ? `q = ${ld.magnitude.toFixed(1)} kN/m`
                      : ld.kind === 'point'
                      ? `P = ${ld.magnitude.toFixed(1)} kN`
                      : `My = ${ld.magnitude >= 0 ? '+' : ''}${ld.magnitude.toFixed(1)} kN·m`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Eurocode Combination */}
        <div className="p-3.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
          <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Active Eurocode Combination
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['sls', 'uls', 'wind'] as LoadCombinationId[]).map((cid) => (
              <button
                key={cid}
                type="button"
                onClick={() => onUpdateModel({ combination: cid })}
                className={`px-2 py-1.5 rounded text-xs font-mono uppercase transition-colors ${
                  model.combination === cid
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                {cid}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
            {combo.equation}
          </span>
          <label className="flex items-center justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer pt-1">
            <span>Include self-weight ({material.density_kNm3} kN/m³)</span>
            <input
              type="checkbox"
              checked={model.includeSelfWeight}
              onChange={(e) => onUpdateModel({ includeSelfWeight: e.target.checked })}
              className="rounded accent-light-primary dark:accent-dark-primary w-4 h-4"
            />
          </label>
        </div>
      </section>

      {/* Center Load Vector Preview */}
      <section className="xl:col-span-4 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant p-4 lg:p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="text-light-tertiary dark:text-dark-tertiary">LOAD VECTOR PREVIEW (SI)</span>
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">XZ Plane</span>
        </div>

        <svg
          viewBox="0 0 420 260"
          className="w-full h-auto"
          role="img"
          aria-label="Live structural load vector preview"
        >
          {/* Frame members */}
          <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="text-light-on-surface dark:text-dark-on-surface">
            {model.members.map((m) => {
              const n1 = nodeMap.get(m.startNodeId);
              const n2 = nodeMap.get(m.endNodeId);
              if (!n1 || !n2) return null;
              return (
                <line
                  key={m.id}
                  x1={toX(n1.x)}
                  y1={toY(n1.z)}
                  x2={toX(n2.x)}
                  y2={toY(n2.z)}
                />
              );
            })}
          </g>

          {/* Dynamic Load Arrows */}
          <g stroke="currentColor" fill="currentColor" className="text-light-tertiary dark:text-dark-tertiary">
            {model.loads.map((ld) => {
              if (ld.targetType === 'member') {
                const m = model.members.find((mm) => mm.id === ld.targetId);
                const n1 = m ? nodeMap.get(m.startNodeId) : undefined;
                const n2 = m ? nodeMap.get(m.endNodeId) : undefined;
                if (!n1 || !n2) return null;
                const x1 = toX(n1.x);
                const x2 = toX(n2.x);
                const y = toY(n1.z);
                if (ld.kind === 'udl') {
                  const arr = [0.12, 0.35, 0.58, 0.82];
                  return (
                    <g key={ld.id}>
                      <line x1={x1} y1={y - 30} x2={x2} y2={y - 30} strokeWidth="1.5" />
                      {arr.map((t) => {
                        const ax = x1 + (x2 - x1) * t;
                        return (
                          <g key={t}>
                            <line x1={ax} y1={y - 30} x2={ax} y2={y - 7} strokeWidth="1.5" />
                            <polygon points={`${ax - 4},${y - 11} ${ax + 4},${y - 11} ${ax},${y - 3}`} />
                          </g>
                        );
                      })}
                      <text x={(x1 + x2) / 2} y={y - 38} textAnchor="middle" stroke="none" fontFamily="JetBrains Mono, monospace" fontSize="10">
                        q = {Math.abs(ld.magnitude).toFixed(1)} kN/m
                      </text>
                    </g>
                  );
                }
                const ratio = ld.positionRatio ?? 0.5;
                const px = x1 + (x2 - x1) * ratio;
                return (
                  <g key={ld.id}>
                    <line x1={px} y1={y - 46} x2={px} y2={y - 7} strokeWidth="2.5" />
                    <polygon points={`${px - 5},${y - 11} ${px + 5},${y - 11} ${px},${y - 2}`} />
                    <text x={px} y={y - 53} textAnchor="middle" stroke="none" fontFamily="JetBrains Mono, monospace" fontSize="10">
                      P = {Math.abs(ld.magnitude).toFixed(1)} kN
                    </text>
                  </g>
                );
              }
              const node = nodeMap.get(ld.targetId);
              if (!node) return null;
              const cx = toX(node.x);
              const cy = toY(node.z);
              return (
                <g key={ld.id}>
                  <path d={`M ${cx - 12} ${cy - 12} A 14 14 0 1 1 ${cx + 12} ${cy - 12}`} fill="none" strokeWidth="2" />
                  <text x={cx} y={cy + 24} textAnchor="middle" stroke="none" fontFamily="JetBrains Mono, monospace" fontSize="9">
                    M={ld.magnitude.toFixed(0)} kN·m
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between font-mono text-xs">
          <span>Total Vertical Load (ΣFz):</span>
          <span className="text-light-tertiary dark:text-dark-tertiary tabular-nums font-semibold">
            {result.totalVerticalLoadKN.toFixed(1)} kN ({model.combination.toUpperCase()})
          </span>
        </div>
      </section>

      {/* Right Material & Cross-Section Properties */}
      <aside className="xl:col-span-4 bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 lg:p-5 flex flex-col gap-5">
        <div className="flex flex-col gap-1 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
            MATERIAL &amp; SECTION
          </span>
          <h2 className="font-headline text-base font-semibold">
            {material.name} · Profile {section.name}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="flex flex-col gap-1">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Profile Section
            </span>
            <select
              value={model.sectionId}
              onChange={(e) => onUpdateModel({ sectionId: e.target.value })}
              className="px-2.5 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono"
            >
              {STEEL_SECTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Material Grade
            </span>
            <select
              value={model.materialId}
              onChange={(e) => onUpdateModel({ materialId: e.target.value })}
              className="px-2.5 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono"
            >
              {MATERIAL_GRADES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Cross-Section SVG */}
        <div className="flex items-center gap-4 p-3.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <svg
            viewBox="0 0 90 100"
            className="w-20 h-24 shrink-0 text-light-primary dark:text-dark-primary"
            role="img"
            aria-label={`${section.name} cross-section`}
          >
            {(() => {
              const flangeW = Math.min(76, Math.max(36, (section.b / 300) * 76));
              const flangeH = Math.min(13, Math.max(7, (section.tf / 19) * 13));
              const webW = Math.min(14, Math.max(6, (section.tw / 11) * 14));
              const h = Math.min(82, Math.max(58, (section.h / 360) * 82));
              const yTop = (100 - h) / 2;
              const xF = (90 - flangeW) / 2;
              const xW = (90 - webW) / 2;
              return (
                <>
                  <rect x={xF} y={yTop} width={flangeW} height={flangeH} fill="currentColor" />
                  <rect x={xW} y={yTop + flangeH} width={webW} height={h - flangeH * 2} fill="currentColor" />
                  <rect x={xF} y={yTop + h - flangeH} width={flangeW} height={flangeH} fill="currentColor" />
                </>
              );
            })()}
          </svg>
          <div className="flex flex-col gap-1 font-mono text-xs tabular-nums">
            <span>
              h = {section.h} mm · b = {section.b} mm
            </span>
            <span>
              tw = {section.tw} mm · tf = {section.tf} mm
            </span>
            <span className="text-light-primary dark:text-dark-primary font-semibold">
              A = {section.areaCm2} cm² · Iy = {section.iyCm4.toLocaleString()} cm⁴
            </span>
            <span>Wpl,y = {section.wplYCm3} cm³</span>
          </div>
        </div>

        <div className="flex flex-col gap-1 font-mono text-xs">
          {[
            { label: "Young's Modulus (E)", value: `${material.E_MPa.toLocaleString()} MPa` },
            { label: 'Shear Modulus (G)', value: `${material.G_MPa.toLocaleString()} MPa` },
            { label: "Poisson's Ratio (ν)", value: material.nu.toFixed(2) },
            { label: 'Yield Strength (fy)', value: `${material.fy_MPa} MPa` },
            { label: 'Estimated Frame Mass', value: `${Math.round(result.steelMassKg).toLocaleString()} kg` },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between py-2 border-b border-light-outline-variant dark:border-dark-outline-variant"
            >
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {row.label}
              </span>
              <span className="tabular-nums">{row.value}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onStageChange('solver')}
          className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity"
        >
          <span>Next: Solver &amp; Diagnostics</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </aside>
    </main>
  );
}

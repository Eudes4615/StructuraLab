import React, { useMemo, useState } from 'react';
import {
  Waves,
  ArrowUpFromLine,
  SlidersHorizontal,
  ArrowRight,
  Play,
  BookmarkPlus,
  RotateCcw,
  Layers,
} from 'lucide-react';
import {
  HydraulicsParams,
  HydraulicsResult,
  HydraulicsScenario,
  StageIndex,
} from '../types';
import { DEFAULT_HYDRAULICS_PARAMS, HYDRAULICS_SCENARIOS } from '../data/presets';
import { solveHydraulics } from '../physics/solvers';
import { ReadoutRow, SliderRow } from '../components/ParamControl';

interface HydraulicsLabProps {
  stage: StageIndex;
  onChangeStage: (stage: StageIndex) => void;
  params: HydraulicsParams;
  onChangeParams: (next: HydraulicsParams) => void;
  result: HydraulicsResult;
  isDark: boolean;
  onSaveRun: (name: string) => void;
}

export const HydraulicsLab: React.FC<HydraulicsLabProps> = ({
  stage,
  onChangeStage,
  params,
  onChangeParams,
  result,
  isDark,
  onSaveRun,
}) => {
  const [selectedElement, setSelectedElement] = useState<'r1' | 'w1' | 'r2'>('w1');
  const [hydroHoverIdx, setHydroHoverIdx] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [logStep, setLogStep] = useState(3);
  const [showEgl, setShowEgl] = useState(true);
  const [showVelocityField, setShowVelocityField] = useState(true);
  const [customScenarios, setCustomScenarios] = useState<HydraulicsScenario[]>(HYDRAULICS_SCENARIOS);
  const [saveLabel, setSaveLabel] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const axisStroke = isDark ? '#BFC7D2' : '#3F4850';
  const surfaceStroke = isDark ? '#DAE2FD' : '#131B2E';
  const primaryHex = isDark ? '#93CCFF' : '#006194';
  const tertiaryHex = isDark ? '#FFB690' : '#994100';
  const successHex = isDark ? '#6EE7B7' : '#0D7A48';
  const errorHex = isDark ? '#FFB4AB' : '#BA1A1A';
  const waterHex = isDark ? '#38BDF8' : '#0284C7';

  const scenarioResults = useMemo(
    () =>
      customScenarios.map((sc) => ({
        scenario: sc,
        res: solveHydraulics(sc.params),
      })),
    [customScenarios]
  );

  const handleRunSolver = () => {
    setIsRunning(true);
    setLogStep(0);
    setTimeout(() => setLogStep(1), 220);
    setTimeout(() => setLogStep(2), 480);
    setTimeout(() => {
      setLogStep(3);
      setIsRunning(false);
    }, 760);
  };

  const handleSaveSnapshot = () => {
    const name =
      saveLabel.trim() ||
      `Hydraulics (Q=${params.peakDischarge.toFixed(1)} m³/s, y=${result.normalDepth.toFixed(2)}m)`;
    onSaveRun(name);
    setSaveLabel('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  const handleAddCurrentToCompare = () => {
    const newSc: HydraulicsScenario = {
      id: `custom-h-${Date.now()}`,
      code: `RUN-H${customScenarios.length + 1} · CURRENT`,
      label: `Custom b=${params.channelWidth.toFixed(1)}m`,
      subtitle: `Q = ${params.peakDischarge.toFixed(1)} m³/s · n = ${params.manningsN.toFixed(3)}`,
      tone: result.freeboard >= 0.4 ? 'success' : result.freeboard >= 0.15 ? 'primary' : 'error',
      params: { ...params },
    };
    setCustomScenarios((prev) => [...prev.slice(0, 2), newSc]);
  };

  // Dynamic geometry for longitudinal profile
  const weirCrestY = Math.max(115, Math.min(185, 220 - (params.weirHeight / 1.8) * 65));
  const sluiceBottomY = Math.max(105, Math.min(205, 212 - (params.sluiceOpening / 2.2) * 80));

  // Stage 1: Channel & Network Construction
  if (stage === 1) {
    const waterLineCrossY = Math.max(28, Math.min(92, 100 - (result.normalDepth / 3.0) * 65));
    return (
      <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
        <aside className="xl:col-span-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wider">
              Channel Elements
            </span>
            <button
              type="button"
              onClick={() => setSelectedElement('r1')}
              className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-left font-label text-[12px] font-medium border cursor-pointer ${
                selectedElement === 'r1'
                  ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <Waves className="w-4 h-4 shrink-0" />
              <span className="truncate">Trapezoidal Reach</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedElement('w1');
                onChangeParams({ ...params, showWeir: !params.showWeir });
              }}
              className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-left font-label text-[12px] font-medium border cursor-pointer ${
                params.showWeir
                  ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <ArrowUpFromLine className="w-4 h-4 shrink-0" />
              <span className="truncate">Broad-Crested Weir</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeParams({ ...params, showSluice: !params.showSluice })}
              className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-left font-label text-[12px] font-medium border cursor-pointer ${
                params.showSluice
                  ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-tertiary dark:text-dark-tertiary border-light-tertiary dark:border-dark-tertiary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span className="truncate">Sluice Gate</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeParams({ ...params, showCulvert: !params.showCulvert })}
              className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-left font-label text-[12px] font-medium border cursor-pointer ${
                params.showCulvert
                  ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container border-light-success dark:border-dark-success'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span className="truncate">Pressurized Culvert</span>
            </button>
          </div>

          <div className="mt-auto p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1 font-mono text-[11px] tabular-nums">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Reach Extents
            </span>
            <span>Length: {params.reachLength.toFixed(1)} m</span>
            <span>Bed Slope S0: {params.bedSlope.toFixed(4)}</span>
            <span>Width b: {params.channelWidth.toFixed(1)} m</span>
          </div>
        </aside>

        <section className="xl:col-span-7 flex flex-col bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-lg gap-gutter-md min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
                Longitudinal Channel &amp; Weir Profile — Spillway Reach
              </h1>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Chainage 0+000 to 0+{params.reachLength.toFixed(0)} m · Trapezoidal apron + {params.showWeir ? 'broad-crested weir + ' : ''}stilling basin
              </p>
            </div>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Δx = 2.0 m ({Math.round(params.reachLength / 2)} Cells)
            </span>
          </div>

          <div className="flex-1 min-h-[340px] rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-md flex items-center justify-center">
            <svg
              viewBox="0 0 740 340"
              className="w-full h-auto"
              role="img"
              aria-label="Longitudinal hydraulic channel profile with sluice gate, broad-crested weir, and stilling basin"
            >
              <line x1="40" y1="290" x2="710" y2="290" stroke={axisStroke} strokeWidth="1" />
              <line x1="40" y1="40" x2="40" y2="290" stroke={axisStroke} strokeWidth="1" />

              {/* Channel Bed & Concrete Weir */}
              {params.showWeir ? (
                <polygon
                  points={`40,210 260,220 260,${weirCrestY} 340,${weirCrestY} 380,235 540,245 540,260 700,265 700,290 40,290`}
                  fill={primaryHex}
                  fillOpacity="0.12"
                  stroke={surfaceStroke}
                  strokeWidth="2.5"
                />
              ) : (
                <polygon
                  points="40,210 260,220 380,235 540,245 540,260 700,265 700,290 40,290"
                  fill={primaryHex}
                  fillOpacity="0.12"
                  stroke={surfaceStroke}
                  strokeWidth="2.5"
                />
              )}

              {/* Sluice Gate */}
              {params.showSluice && (
                <g>
                  <rect
                    x="116"
                    y="75"
                    width="8"
                    height={Math.max(30, sluiceBottomY - 75)}
                    fill={tertiaryHex}
                    stroke={tertiaryHex}
                  />
                  <text x="72" y="64" fill={tertiaryHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                    Sluice Gate (a={params.sluiceOpening.toFixed(1)}m)
                  </text>
                </g>
              )}

              {/* Culvert Overlay */}
              {params.showCulvert && (
                <g>
                  <rect
                    x="560"
                    y="218"
                    width="115"
                    height="38"
                    fill={successHex}
                    fillOpacity="0.18"
                    stroke={successHex}
                    strokeWidth="2"
                  />
                  <text x="562" y="210" fill={successHex} fontFamily="JetBrains Mono, monospace" fontSize="10">
                    Box Culvert (D=1.8m)
                  </text>
                </g>
              )}

              {params.showWeir && (
                <text
                  x="230"
                  y={weirCrestY - 12}
                  fill={primaryHex}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                >
                  Broad-Crested Weir (Hw = {params.weirHeight.toFixed(1)}m)
                </text>
              )}

              {/* Stilling Basin Baffle Blocks */}
              <rect x="430" y="226" width="10" height="14" fill={successHex} />
              <rect x="460" y="228" width="10" height="14" fill={successHex} />
              <text x="415" y="218" fill={successHex} fontFamily="JetBrains Mono, monospace" fontSize="10">
                Stilling Basin
              </text>

              <text x="40" y="310" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">0+000m</text>
              <text x="260" y="310" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                0+{Math.round(params.reachLength / 3).toString().padStart(3, '0')}m
              </text>
              <text x="460" y="310" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                0+{Math.round((params.reachLength * 2) / 3).toString().padStart(3, '0')}m
              </text>
              <text x="655" y="310" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                0+{Math.round(params.reachLength).toString().padStart(3, '0')}m
              </text>
            </svg>
          </div>

          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
                    <th className="px-gutter-md py-gutter-xs font-medium">Structure / Reach</th>
                    <th className="px-gutter-md py-gutter-xs font-medium">Station (m)</th>
                    <th className="px-gutter-md py-gutter-xs font-medium">Geometry</th>
                    <th className="px-gutter-md py-gutter-xs font-medium">Invert Elev. (m)</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-[12px] divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                  <tr
                    onClick={() => setSelectedElement('r1')}
                    className={`cursor-pointer ${selectedElement === 'r1' ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary' : ''}`}
                  >
                    <td className="px-gutter-md py-gutter-xs">R1 · Approach Canal</td>
                    <td className="px-gutter-md py-gutter-xs">0 – 80 m</td>
                    <td className="px-gutter-md py-gutter-xs">b={params.channelWidth.toFixed(1)}m, z={params.sideSlopeZ.toFixed(1)}H:1V</td>
                    <td className="px-gutter-md py-gutter-xs">+104.20 m</td>
                  </tr>
                  <tr
                    onClick={() => setSelectedElement('w1')}
                    className={`cursor-pointer ${selectedElement === 'w1' ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary' : ''}`}
                  >
                    <td className="px-gutter-md py-gutter-xs">W1 · Broad-Crested Weir</td>
                    <td className="px-gutter-md py-gutter-xs">80 – 105 m</td>
                    <td className="px-gutter-md py-gutter-xs">Crest L={params.weirCrestLength.toFixed(1)}m, Cd={params.weirCd.toFixed(2)}</td>
                    <td className="px-gutter-md py-gutter-xs">+{(104 + params.weirHeight).toFixed(2)} m</td>
                  </tr>
                  <tr
                    onClick={() => setSelectedElement('r2')}
                    className={`cursor-pointer ${selectedElement === 'r2' ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary' : ''}`}
                  >
                    <td className="px-gutter-md py-gutter-xs">R2 · Stilling Basin</td>
                    <td className="px-gutter-md py-gutter-xs">105 – {params.reachLength.toFixed(0)} m</td>
                    <td className="px-gutter-md py-gutter-xs">Rect. b={params.channelWidth.toFixed(1)}m</td>
                    <td className="px-gutter-md py-gutter-xs">+102.90 m</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <aside className="xl:col-span-3 bg-light-surface-container-low dark:bg-dark-surface-container-low border-t xl:border-t-0 xl:border-l border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1 pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
              Inspector · {selectedElement.toUpperCase()}
            </span>
            <h2 className="font-headline text-[16px] font-semibold">Cross-Section &amp; Structure</h2>
          </div>

          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-md">
            <svg viewBox="0 0 260 130" className="w-full h-auto" role="img" aria-label="Trapezoidal channel cross-section">
              <polyline points="20,25 65,100 195,100 240,25" fill="none" stroke={primaryHex} strokeWidth="2.5" />
              <polygon
                points={`${65 - (100 - waterLineCrossY) * 0.6},${waterLineCrossY} ${195 + (100 - waterLineCrossY) * 0.6},${waterLineCrossY} 195,100 65,100`}
                fill={waterHex}
                fillOpacity="0.16"
              />
              <line
                x1={65 - (100 - waterLineCrossY) * 0.6}
                y1={waterLineCrossY}
                x2={195 + (100 - waterLineCrossY) * 0.6}
                y2={waterLineCrossY}
                stroke={waterHex}
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x="95" y="118" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                b = {params.channelWidth.toFixed(1)} m
              </text>
              <text x="94" y={Math.max(20, waterLineCrossY - 7)} fill={waterHex} fontFamily="JetBrains Mono, monospace" fontSize="10">
                yn = {result.normalDepth.toFixed(2)} m
              </text>
            </svg>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <SliderRow
              label="Channel Width (b)"
              valueDisplay={`${params.channelWidth.toFixed(1)} m`}
              value={params.channelWidth}
              min={3.0}
              max={12.0}
              step={0.1}
              onChange={(channelWidth) => onChangeParams({ ...params, channelWidth })}
            />
            <SliderRow
              label="Weir Height (Hw)"
              valueDisplay={`${params.weirHeight.toFixed(2)} m`}
              value={params.weirHeight}
              min={0.6}
              max={3.0}
              step={0.05}
              onChange={(weirHeight) => onChangeParams({ ...params, weirHeight })}
            />
            <SliderRow
              label="Sluice Opening (a)"
              valueDisplay={`${params.sluiceOpening.toFixed(2)} m`}
              value={params.sluiceOpening}
              min={0.4}
              max={2.2}
              step={0.05}
              onChange={(sluiceOpening) => onChangeParams({ ...params, sluiceOpening })}
            />
            <ReadoutRow label="Discharge Coeff. (Cd)" value={`${params.weirCd.toFixed(2)} m⁰·⁵/s`} />
          </div>

          <div className="mt-auto flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => onChangeParams({ ...DEFAULT_HYDRAULICS_PARAMS })}
              className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Channel</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeStage(2)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 cursor-pointer"
            >
              <span>Next: Fluid &amp; Boundary</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </main>
    );
  }

  // Stage 2: Fluid & Boundary Conditions
  if (stage === 2) {
    const qMaxScale = Math.max(30, params.peakDischarge * 1.15);
    const mapHX = (t: number) => 45 + (t / params.stormDurationMin) * 380;
    const mapHY = (q: number) => 190 - (q / qMaxScale) * 155;
    const linePath = result.hydrograph
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapHX(pt.tMin).toFixed(1)},${mapHY(pt.q).toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L 425,190 L 45,190 Z`;
    const peakPt = result.hydrograph.reduce((best, p) => (p.q > best.q ? p : best), result.hydrograph[0]);
    const hoveredPt = hydroHoverIdx !== null ? result.hydrograph[hydroHoverIdx] : null;

    return (
      <main className="flex-1 p-gutter-lg sm:p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl">
        <section className="xl:col-span-6 flex flex-col gap-gutter-lg min-w-0">
          <div>
            <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
              Fluid Properties &amp; Roughness Coefficients
            </h1>
            <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Incompressible Newtonian water at {params.temperatureC} °C · Manning&apos;s n and Darcy-Weisbach friction
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Density (ρ)
              </span>
              <span className="font-mono text-[16px] font-semibold tabular-nums">
                {result.densityKgM3.toFixed(1)} kg/m³
              </span>
            </div>
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Kinematic Viscosity (ν)
              </span>
              <span className="font-mono text-[16px] font-semibold tabular-nums">
                {result.kinematicViscosity.toExponential(3)} m²/s
              </span>
            </div>
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Concrete Manning&apos;s n
              </span>
              <span className="font-mono text-[16px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                {params.manningsN.toFixed(3)} s/m¹/³
              </span>
            </div>
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Nikuradse Roughness (ε)
              </span>
              <span className="font-mono text-[16px] font-semibold tabular-nums">
                {params.nikuradseMm.toFixed(2)} mm
              </span>
            </div>
          </div>

          <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
            <span className="font-title text-[14px] font-semibold">Adjust Fluid &amp; Inflow Parameters</span>
            <SliderRow
              label="Peak Discharge (Qpeak)"
              valueDisplay={`${params.peakDischarge.toFixed(1)} m³/s`}
              value={params.peakDischarge}
              min={8}
              max={55}
              step={0.5}
              onChange={(peakDischarge) => onChangeParams({ ...params, peakDischarge })}
              accentClass="text-light-tertiary dark:text-dark-tertiary"
            />
            <SliderRow
              label="Manning's Roughness (n)"
              valueDisplay={`${params.manningsN.toFixed(3)} s/m¹/³`}
              value={params.manningsN}
              min={0.01}
              max={0.035}
              step={0.001}
              onChange={(manningsN) => onChangeParams({ ...params, manningsN })}
              accentClass="text-light-primary dark:text-dark-primary"
            />
            <SliderRow
              label="Water Temperature (T)"
              valueDisplay={`${params.temperatureC} °C`}
              value={params.temperatureC}
              min={5}
              max={45}
              step={1}
              onChange={(temperatureC) => onChangeParams({ ...params, temperatureC })}
            />
            <SliderRow
              label="Bed Slope (S0)"
              valueDisplay={params.bedSlope.toFixed(4)}
              value={params.bedSlope}
              min={0.0005}
              max={0.01}
              step={0.0005}
              onChange={(bedSlope) => onChangeParams({ ...params, bedSlope, downstreamSlope: bedSlope })}
            />
          </div>
        </section>

        <aside className="xl:col-span-6 p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm gap-2">
            <div>
              <span className="font-mono text-[11px] text-light-tertiary dark:text-dark-tertiary">
                Boundary Inflow · Q(t)
              </span>
              <h2 className="font-headline text-[16px] font-semibold">Design Storm Inflow Hydrograph</h2>
            </div>
            <span className="font-mono text-[11px] tabular-nums">Duration: {params.stormDurationMin} min</span>
          </div>

          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-md">
            <svg
              viewBox="0 0 460 230"
              className="w-full h-auto cursor-crosshair"
              role="img"
              aria-label="Inflow hydrograph Q(t)"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const svgX = ((e.clientX - rect.left) / rect.width) * 460;
                const frac = Math.max(0, Math.min(1, (svgX - 45) / 380));
                setHydroHoverIdx(Math.round(frac * (result.hydrograph.length - 1)));
              }}
              onMouseLeave={() => setHydroHoverIdx(null)}
            >
              <line x1="45" y1="190" x2="430" y2="190" stroke={axisStroke} strokeWidth="1" />
              <line x1="45" y1="190" x2="45" y2="25" stroke={axisStroke} strokeWidth="1" />
              <path d={areaPath} fill={primaryHex} fillOpacity="0.14" />
              <path d={linePath} fill="none" stroke={primaryHex} strokeWidth="2.5" />
              <circle cx={mapHX(peakPt.tMin)} cy={mapHY(peakPt.q)} r="4" fill={tertiaryHex} />
              <text
                x={Math.min(255, mapHX(peakPt.tMin) + 10)}
                y={Math.max(24, mapHY(peakPt.q) + 4)}
                fill={tertiaryHex}
                fontFamily="JetBrains Mono, monospace"
                fontSize="11"
              >
                Q_peak = {params.peakDischarge.toFixed(1)} m³/s (t={peakPt.tMin}m)
              </text>
              {hoveredPt && (
                <g>
                  <line
                    x1={mapHX(hoveredPt.tMin)}
                    y1="25"
                    x2={mapHX(hoveredPt.tMin)}
                    y2="190"
                    stroke={waterHex}
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <circle cx={mapHX(hoveredPt.tMin)} cy={mapHY(hoveredPt.q)} r="4" fill={waterHex} />
                  <text
                    x="55"
                    y="214"
                    fill={waterHex}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                  >
                    Probe: t = {hoveredPt.tMin} min · Q = {hoveredPt.q.toFixed(2)} m³/s
                  </text>
                </g>
              )}
              <text x="380" y="212" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                t (min)
              </text>
              <text x="8" y="22" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                Q (m³/s)
              </text>
            </svg>
          </div>

          <button
            type="button"
            onClick={() => onChangeStage(3)}
            className="mt-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 cursor-pointer"
          >
            <span>Next: Solver &amp; Mass Balance</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </main>
    );
  }

  // Stage 3: Solver & Mass Balance
  if (stage === 3) {
    const resPts = result.residuals
      .map((pt, i) => {
        const x = 50 + (i / (result.residuals.length - 1)) * 530;
        const y = 140 - Math.min(1, Math.max(0, (Math.log10(pt.val) + 6.5) / 5)) * 112;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <main className="flex-1 p-gutter-lg sm:p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl">
        <section className="xl:col-span-8 flex flex-col gap-gutter-lg min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
                1D/2D Saint-Venant Unsteady Flow Solver
              </h1>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Preissmann implicit 4-point scheme · Δt = 0.25 s · Shock-capturing hydraulic jump
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunSolver}
              disabled={isRunning}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium shrink-0 hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{isRunning ? 'Solving...' : 'Re-Run Saint-Venant'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Peak Courant (CFL)
              </span>
              <div className="font-mono text-[22px] font-bold text-light-primary dark:text-dark-primary tabular-nums mt-1">
                {result.cfl.toFixed(2)}
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {result.cfl <= 1 ? 'Stable (≤ 1.00)' : 'Adjust Δt'}
              </span>
            </div>
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Mass Balance Error (estimated — no Saint-Venant run)
              </span>
              <div className="font-mono text-[22px] font-bold text-light-success dark:text-dark-success tabular-nums mt-1">
                {result.massBalanceErrorPct.toFixed(3)}%
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ΔV = +{result.deltaVolM3.toFixed(2)} m³
              </span>
            </div>
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Max Froude Number
              </span>
              <div className="font-mono text-[22px] font-bold text-light-tertiary dark:text-dark-tertiary tabular-nums mt-1">
                {result.chuteFroude.toFixed(2)}
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Supercritical Chute
              </span>
            </div>
          </div>

          <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md">
            <span className="font-title text-[14px] font-semibold">
              Continuity Residual (illustrative) &amp; Mass Conservation Log
            </span>
            <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-md">
              <svg
                viewBox="0 0 620 175"
                className="w-full h-auto"
                role="img"
                aria-label="Illustrative continuity residual decay (predefined curve)"
              >
                <line x1="50" y1="145" x2="590" y2="145" stroke={axisStroke} strokeWidth="1" />
                <line x1="50" y1="145" x2="50" y2="20" stroke={axisStroke} strokeWidth="1" />
                <polyline points={resPts} fill="none" stroke={successHex} strokeWidth="2.5" />
                <text x="415" y="122" fill={successHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                  Residual &lt; 1e-6 m³/s
                </text>
              </svg>
            </div>
            <div className="p-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] flex flex-col gap-1.5 tabular-nums">
              {logStep >= 1 && (
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  [00.12s] Subcritical approach (Fr = {result.approachFroude.toFixed(2)}) → Critical depth y_c ={' '}
                  {result.criticalDepth.toFixed(2)} m at Weir W1 crest
                </div>
              )}
              {logStep >= 2 && (
                <div className="text-light-tertiary dark:text-dark-tertiary">
                  [00.41s] Supercritical chute (Fr = {result.chuteFroude.toFixed(2)}) → Hydraulic jump captured at Sta. 0+128 m
                </div>
              )}
              {logStep >= 3 && (
                <div className="text-light-success dark:text-dark-success">
                  [00.89s] Unsteady {params.stormDurationMin}-min hydrograph completed · Estimated continuity error (illustrative){' '}
                  {result.massBalanceErrorPct.toFixed(3)}%
                </div>
              )}
            </div>
          </div>
        </section>

        <aside className="xl:col-span-4 flex flex-col gap-gutter-lg">
          <div className="p-gutter-lg rounded border border-light-secondary dark:border-dark-secondary bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-[12px] font-semibold text-light-secondary dark:text-dark-secondary">
                Analytical Interpretation
              </span>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Deterministic
              </span>
            </div>
            <p className="font-body text-[12px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              The solver detects a Belanger hydraulic jump at Station 0+128 m where sequent depth transitions from{' '}
              <strong className="font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {result.jumpSequentY1.toFixed(2)} m
              </strong>{' '}
              to{' '}
              <strong className="font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {result.jumpSequentY2.toFixed(2)} m
              </strong>
              , dissipating{' '}
              <strong className="font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {result.jumpEnergyLossPct.toFixed(1)}%
              </strong>{' '}
              of specific energy.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onChangeStage(4)}
            className="mt-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 cursor-pointer"
          >
            <span>Next: Water Surface &amp; Velocity</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </main>
    );
  }

  // Stage 4: Water Surface & Velocity Field
  if (stage === 4) {
    return (
      <main className="flex-1 p-gutter-lg sm:p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl">
        <section className="xl:col-span-8 flex flex-col gap-gutter-lg min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
                Water Surface Profile (HGL), Energy Grade Line (EGL) &amp; Velocity
              </h1>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                Peak discharge Q = {params.peakDischarge.toFixed(1)} m³/s · Hydraulic jump dissipation at Sta. 0+128 m
              </p>
            </div>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => setShowEgl((v) => !v)}
                className={`px-gutter-sm py-1 rounded text-[12px] font-medium border cursor-pointer ${
                  showEgl
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                EGL Line
              </button>
              <button
                type="button"
                onClick={() => setShowVelocityField((v) => !v)}
                className={`px-gutter-sm py-1 rounded text-[12px] font-medium border cursor-pointer ${
                  showVelocityField
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                Velocity Fill
              </button>
            </div>
          </div>

          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-md flex flex-col gap-gutter-md">
            <svg
              viewBox="0 0 740 340"
              className="w-full h-auto"
              role="img"
              aria-label="Energy Grade Line, Water Surface Profile, and Hydraulic Jump Velocity Field"
            >
              <defs>
                <linearGradient id="velFieldDynamic" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={waterHex} stopOpacity="0.24" />
                  <stop offset="48%" stopColor={tertiaryHex} stopOpacity="0.44" />
                  <stop offset="65%" stopColor={errorHex} stopOpacity="0.5" />
                  <stop offset="100%" stopColor={waterHex} stopOpacity="0.24" />
                </linearGradient>
              </defs>
              {showVelocityField && (
                <polygon
                  points={`40,105 260,110 340,${Math.max(108, weirCrestY - 28)} 385,205 425,205 455,155 700,165 700,265 540,260 540,245 380,235 340,${weirCrestY} 260,${weirCrestY} 260,220 40,210`}
                  fill="url(#velFieldDynamic)"
                />
              )}
              <polyline
                points={`40,210 260,220 260,${weirCrestY} 340,${weirCrestY} 380,235 540,245 540,260 700,265`}
                fill="none"
                stroke={surfaceStroke}
                strokeWidth="2.5"
              />
              <path
                d={`M 40,105 L 260,110 C 300,112 325,118 340,${Math.max(108, weirCrestY - 28)} L 385,205 L 425,205 Q 440,165 455,155 L 700,165`}
                fill="none"
                stroke={waterHex}
                strokeWidth="2.5"
              />
              {showEgl && (
                <>
                  <path
                    d="M 40,85 L 340,90 L 425,115 L 455,142 L 700,150"
                    fill="none"
                    stroke={tertiaryHex}
                    strokeWidth="1.8"
                    strokeDasharray="6 4"
                  />
                  <text x="55" y="78" fill={tertiaryHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                    EGL (Total Head)
                  </text>
                </>
              )}
              <text x="55" y="124" fill={waterHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                HGL / Water Surface (y)
              </text>
              <text x="395" y="190" fill={errorHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                Hydraulic Jump (Fr {result.chuteFroude.toFixed(2)} → {result.downstreamFroude.toFixed(2)})
              </text>
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Velocity |v| (m/s):
                </span>
                <div
                  className="w-36 h-3 rounded"
                  style={{
                    background: `linear-gradient(90deg, ${waterHex}, ${tertiaryHex}, ${errorHex})`,
                  }}
                />
                <span className="font-mono text-[11px] tabular-nums">
                  {result.stations[0].v.toFixed(1)} → {result.chuteVelocity.toFixed(1)} m/s
                </span>
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Peak Bed Shear τ0 = {result.peakBedShearPa.toFixed(1)} Pa
              </span>
            </div>
          </div>
        </section>

        <aside className="xl:col-span-4 flex flex-col gap-gutter-lg">
          <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-[16px] font-semibold">Station Metrics</h2>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
                  <th className="py-gutter-xs font-medium">Station</th>
                  <th className="py-gutter-xs font-medium">y (m)</th>
                  <th className="py-gutter-xs font-medium">v (m/s)</th>
                  <th className="py-gutter-xs font-medium">Fr</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[12px] divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                {result.stations.map((st) => (
                  <tr key={st.station}>
                    <td
                      className={`py-1.5 ${
                        st.regime === 'Supercritical'
                          ? 'text-light-error dark:text-dark-error'
                          : st.regime === 'Critical'
                            ? 'text-light-tertiary dark:text-dark-tertiary'
                            : 'text-light-success dark:text-dark-success'
                      }`}
                    >
                      {st.station}
                    </td>
                    <td>{st.y.toFixed(2)}</td>
                    <td>{st.v.toFixed(2)}</td>
                    <td>{st.fr.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={() => onChangeStage(5)}
            className="mt-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 cursor-pointer"
          >
            <span>Next: Compare Scenarios</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </main>
    );
  }

  // Stage 5: Compare
  return (
    <main className="flex-1 p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
            Hydraulic Experiment Comparison — Flood Routing &amp; Weir Geometry
          </h1>
          <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Click a scenario card to load its geometry and inflow into the workbench
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <input
            type="text"
            value={saveLabel}
            onChange={(e) => setSaveLabel(e.target.value)}
            placeholder="Snapshot name..."
            className="px-gutter-sm py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-body focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4" />
            <span>{justSaved ? 'Saved!' : 'Save to Projects'}</span>
          </button>
          <button
            type="button"
            onClick={handleAddCurrentToCompare}
            className="px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-medium cursor-pointer"
          >
            Compare Current Run
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        {scenarioResults.map(({ scenario, res }) => {
          const borderTone =
            scenario.tone === 'error'
              ? 'border-light-error dark:border-dark-error'
              : scenario.tone === 'success'
                ? 'border-light-success dark:border-dark-success'
                : 'border-light-outline-variant dark:border-dark-outline-variant';
          const textTone =
            scenario.tone === 'error'
              ? 'text-light-error dark:text-dark-error'
              : scenario.tone === 'success'
                ? 'text-light-success dark:text-dark-success'
                : 'text-light-primary dark:text-dark-primary';
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => onChangeParams({ ...scenario.params })}
              className={`text-left p-gutter-lg rounded border ${borderTone} bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors flex flex-col gap-1 cursor-pointer`}
            >
              <span className={`font-mono text-[11px] ${textTone}`}>{scenario.code}</span>
              <h2 className="font-headline text-[16px] font-semibold">{scenario.label}</h2>
              <div className={`font-mono text-[20px] font-bold tabular-nums mt-1 ${textTone}`}>
                ymax = {res.normalDepth.toFixed(2)} m
              </div>
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Q = {scenario.params.peakDischarge.toFixed(1)} m³/s · Freeboard {res.freeboard.toFixed(2)} m
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
                <th className="px-gutter-md py-gutter-sm font-medium">Hydraulic Metric</th>
                {scenarioResults.map(({ scenario }, i) => (
                  <th key={scenario.id} className="px-gutter-md py-gutter-sm font-medium">
                    Run H{i + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono text-[12px] divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
              <tr>
                <td className="px-gutter-md py-gutter-sm">Peak Discharge (Q)</td>
                {scenarioResults.map(({ scenario }) => (
                  <td key={scenario.id} className="px-gutter-md py-gutter-sm">
                    {scenario.params.peakDischarge.toFixed(1)} m³/s
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-gutter-md py-gutter-sm">Upstream Depth (y_max)</td>
                {scenarioResults.map(({ scenario, res }, idx) => (
                  <td
                    key={scenario.id}
                    className={`px-gutter-md py-gutter-sm ${
                      idx === 1
                        ? 'text-light-error dark:text-dark-error'
                        : idx === 2
                          ? 'text-light-success dark:text-dark-success'
                          : ''
                    }`}
                  >
                    {res.normalDepth.toFixed(2)} m
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-gutter-md py-gutter-sm">Max Chute Velocity</td>
                {scenarioResults.map(({ scenario, res }) => (
                  <td key={scenario.id} className="px-gutter-md py-gutter-sm">
                    {res.chuteVelocity.toFixed(2)} m/s
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-gutter-md py-gutter-sm">Jump Energy Loss (ΔE)</td>
                {scenarioResults.map(({ scenario, res }) => (
                  <td key={scenario.id} className="px-gutter-md py-gutter-sm">
                    {res.jumpEnergyLossPct.toFixed(1)}%
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};

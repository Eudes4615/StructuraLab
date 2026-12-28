import React, { useMemo, useState } from 'react';
import {
  Atom,
  Play,
  RotateCcw,
  ArrowRight,
  BookmarkPlus,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import {
  MaterialsParams,
  MaterialsResult,
  MaterialsScenario,
  SpecimenType,
  StageIndex,
} from '../types';
import {
  DEFAULT_MATERIALS_PARAMS,
  MATERIALS_PRESETS,
  MATERIALS_SCENARIOS,
} from '../data/presets';
import { solveMaterials } from '../physics/solvers';
import { ReadoutRow, SliderRow } from '../components/ParamControl';

interface MaterialsLabProps {
  stage: StageIndex;
  onChangeStage: (stage: StageIndex) => void;
  params: MaterialsParams;
  onChangeParams: (next: MaterialsParams) => void;
  result: MaterialsResult;
  isDark: boolean;
  onSaveRun: (name: string) => void;
}

const STRAIN_RATES = [
  { label: '1e-4', value: 1e-4 },
  { label: '1e-3', value: 1e-3 },
  { label: '1e-2', value: 1e-2 },
  { label: '1e-1', value: 1e-1 },
  { label: '1.0', value: 1.0 },
];

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function buildGrainCells(
  width: number,
  height: number,
  cols: number,
  rows: number,
  alphaFractionPct: number
) {
  const cw = width / cols;
  const ch = height / rows;
  const cells: { points: string; isAlpha: boolean; shade: number }[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const cx = (c + 0.5) * cw + (seededNoise(idx * 3 + 1) - 0.5) * cw * 0.42;
      const cy = (r + 0.5) * ch + (seededNoise(idx * 3 + 2) - 0.5) * ch * 0.42;
      const rx = cw * (0.42 + seededNoise(idx * 5 + 4) * 0.24);
      const ry = ch * (0.42 + seededNoise(idx * 5 + 7) * 0.24);
      const sides = 6;
      const pts: string[] = [];
      for (let s = 0; s < sides; s++) {
        const ang = (s / sides) * Math.PI * 2 + seededNoise(idx * 7 + s) * 0.42;
        const radScale = 0.78 + seededNoise(idx * 11 + s) * 0.36;
        const px = Math.max(0, Math.min(width, cx + Math.cos(ang) * rx * radScale));
        const py = Math.max(0, Math.min(height, cy + Math.sin(ang) * ry * radScale));
        pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      }
      const isAlpha = seededNoise(idx * 17 + 9) * 100 < alphaFractionPct;
      cells.push({
        points: pts.join(' '),
        isAlpha,
        shade: seededNoise(idx * 19 + 3),
      });
    }
  }
  return cells;
}

export const MaterialsLab: React.FC<MaterialsLabProps> = ({
  stage,
  onChangeStage,
  params,
  onChangeParams,
  result,
  isDark,
  onSaveRun,
}) => {
  const [flowHoverIdx, setFlowHoverIdx] = useState<number | null>(null);
  const [probeIdx, setProbeIdx] = useState<number>(Math.min(28, result.neckingStep));
  const [isRunning, setIsRunning] = useState(false);
  const [logStep, setLogStep] = useState(4);
  const [showTrueCurve, setShowTrueCurve] = useState(true);
  const [showEngCurve, setShowEngCurve] = useState(true);
  const [customScenarios, setCustomScenarios] =
    useState<MaterialsScenario[]>(MATERIALS_SCENARIOS);
  const [visibleScenarioIds, setVisibleScenarioIds] = useState<Record<string, boolean>>({
    'run-m1': true,
    'run-m2': true,
    'run-m3': true,
  });
  const [saveLabel, setSaveLabel] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const axisStroke = isDark ? '#BFC7D2' : '#3F4850';
  const surfaceStroke = isDark ? '#DAE2FD' : '#131B2E';
  const gridStroke = isDark ? '#283044' : '#D2D9F4';
  const primaryHex = isDark ? '#93CCFF' : '#006194';
  const secondaryHex = isDark ? '#D0BCFF' : '#6B38D4';
  const tertiaryHex = isDark ? '#FFB690' : '#994100';
  const successHex = isDark ? '#6EE7B7' : '#0D7A48';
  const errorHex = isDark ? '#FFB4AB' : '#BA1A1A';

  const safeProbeIdx = Math.max(0, Math.min(result.curve.length - 1, probeIdx));
  const activePoint = result.curve[safeProbeIdx] ?? result.curve[0];

  const scenarioResults = useMemo(
    () =>
      customScenarios.map((sc) => ({
        scenario: sc,
        res: solveMaterials(sc.params),
      })),
    [customScenarios]
  );

  const baselineUts = scenarioResults[1]?.res.effectiveUtsMPa ?? scenarioResults[0]?.res.effectiveUtsMPa ?? 1;

  const grainCols = Math.max(5, Math.min(11, Math.round(145 / Math.max(10, params.meanGrainUm))));
  const grainRows = Math.max(4, Math.min(8, Math.round(grainCols * 0.65)));

  const insetCells = useMemo(
    () => buildGrainCells(220, 120, Math.max(5, grainCols - 1), Math.max(4, grainRows - 1), params.alphaFractionPct),
    [grainCols, grainRows, params.alphaFractionPct]
  );

  const mainVoronoiCells = useMemo(
    () => buildGrainCells(520, 260, grainCols + 2, grainRows + 1, params.alphaFractionPct),
    [grainCols, grainRows, params.alphaFractionPct]
  );

  const handleRunSolver = () => {
    setIsRunning(true);
    setLogStep(0);
    setTimeout(() => setLogStep(1), 180);
    setTimeout(() => setLogStep(2), 380);
    setTimeout(() => setLogStep(3), 580);
    setTimeout(() => {
      setLogStep(4);
      setIsRunning(false);
    }, 820);
  };

  const handleApplyPreset = (presetKey: string) => {
    const preset = MATERIALS_PRESETS[presetKey];
    if (!preset) return;
    onChangeParams({ ...params, ...preset });
  };

  const handleAddCurrentToCompare = () => {
    const id = 'run-current';
    const snapshot: MaterialsScenario = {
      id,
      code: 'CURRENT · ACTIVE',
      label: `${params.alloyName}`,
      subtitle: `${params.temperatureK.toFixed(0)} K · ε̇ = ${params.strainRate.toExponential(0)} s⁻¹`,
      tone: 'primary',
      params: { ...params },
    };
    setCustomScenarios((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = snapshot;
        return next;
      }
      return [...prev, snapshot];
    });
    setVisibleScenarioIds((prev) => ({ ...prev, [id]: true }));
  };

  const handleSaveSnapshot = () => {
    const name =
      saveLabel.trim() || `${params.alloyName} (${result.effectiveUtsMPa} MPa UTS)`;
    onSaveRun(name);
    setSaveLabel('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  const thermalRatio = (params.temperatureK - 293.15) / 800;
  const thermalFactor = Math.max(0.45, Math.min(1.12, 1 - thermalRatio * 0.42));
  const rateFactor = Math.max(
    0.88,
    Math.min(1.22, 1 + 0.028 * Math.log10(Math.max(1e-5, params.strainRate) / 1e-3))
  );

  // Derived color for specimen contour necking
  const stressRatio = Math.min(
    1.15,
    (activePoint?.trueStressMPa ?? 0) / Math.max(100, result.effectiveYieldMPa)
  );
  const neckFactor =
    safeProbeIdx > result.neckingStep
      ? Math.min(
          0.42,
          ((safeProbeIdx - result.neckingStep) /
            Math.max(1, result.curve.length - 1 - result.neckingStep)) *
            0.38
        )
      : 0;
  const stretchPx = ((activePoint?.engStrainPct ?? 0) / Math.max(1, params.maxStrainPct)) * 38;

  const contourColor =
    stressRatio < 0.65
      ? primaryHex
      : stressRatio < 0.95
      ? successHex
      : stressRatio < 1.08
      ? tertiaryHex
      : errorHex;

  // Shared SVG scales for Stage 2 & Stage 4 curves
  const renderStressStrainSvg = (
    interactiveMode: 'hover' | 'probe',
    heightPx = 300
  ) => {
    const W = 640;
    const H = heightPx;
    const padL = 58;
    const padR = 24;
    const padT = 22;
    const padB = 42;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxX = Math.max(5, Math.ceil(params.maxStrainPct * 1.05));
    const maxYRaw = Math.max(
      result.peakTrueStressMPa,
      result.effectiveUtsMPa,
      result.effectiveYieldMPa * 1.15
    );
    const maxY = Math.ceil((maxYRaw * 1.14) / 100) * 100;

    const toX = (epsPct: number) => padL + (epsPct / maxX) * plotW;
    const toY = (sig: number) => padT + plotH - (sig / maxY) * plotH;

    const engPath = result.curve
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.engStrainPct).toFixed(1)},${toY(p.engStressMPa).toFixed(1)}`)
      .join(' ');
    const truePath = result.curve
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.engStrainPct).toFixed(1)},${toY(p.trueStressMPa).toFixed(1)}`)
      .join(' ');

    // 0.2% offset line
    const offsetSlope = params.youngsModulusGPa * 10; // MPa per 1% strain
    const offsetEndStrain = Math.min(maxX, 0.2 + (maxY * 0.92) / Math.max(1, offsetSlope));
    const offsetEndStress = (offsetEndStrain - 0.2) * offsetSlope;

    const activeIdx =
      interactiveMode === 'hover'
        ? flowHoverIdx
        : safeProbeIdx;
    const pt = activeIdx !== null ? result.curve[activeIdx] : null;
    const neckPt = result.curve[result.neckingStep];

    const yTicks = 5;
    const xTicks = 5;

    const handlePointer = (e: React.MouseEvent<SVGSVGElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width) * W;
      const pct = ((relX - padL) / plotW) * maxX;
      let nearest = 0;
      let bestDist = Infinity;
      result.curve.forEach((p, idx) => {
        const d = Math.abs(p.engStrainPct - pct);
        if (d < bestDist) {
          bestDist = d;
          nearest = idx;
        }
      });
      if (interactiveMode === 'hover') {
        setFlowHoverIdx(nearest);
      } else {
        setProbeIdx(nearest);
      }
    };

    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto select-none cursor-crosshair"
        onMouseMove={handlePointer}
        onClick={interactiveMode === 'probe' ? handlePointer : undefined}
        onMouseLeave={() => interactiveMode === 'hover' && setFlowHoverIdx(null)}
        role="img"
        aria-label="Stress-Strain curve chart"
      >
        {/* Grid lines */}
        {Array.from({ length: yTicks + 1 }).map((_, i) => {
          const val = (maxY / yTicks) * i;
          const y = toY(val);
          return (
            <g key={`y-${i}`}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke={gridStroke} strokeWidth="1" />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fill={axisStroke}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {Math.round(val)}
              </text>
            </g>
          );
        })}
        {Array.from({ length: xTicks + 1 }).map((_, i) => {
          const val = (maxX / xTicks) * i;
          const x = toX(val);
          return (
            <g key={`x-${i}`}>
              <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke={gridStroke} strokeWidth="1" />
              <text
                x={x}
                y={H - 22}
                textAnchor="middle"
                fill={axisStroke}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {val.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={axisStroke} strokeWidth="1.5" />
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke={axisStroke} strokeWidth="1.5" />

        {/* Axis titles */}
        <text
          x={padL + plotW / 2}
          y={H - 4}
          textAnchor="middle"
          fill={axisStroke}
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
        >
          Engineering Strain ε (%)
        </text>
        <text
          x={14}
          y={padT + plotH / 2}
          textAnchor="middle"
          fill={axisStroke}
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
          transform={`rotate(-90 14 ${padT + plotH / 2})`}
        >
          Stress σ (MPa)
        </text>

        {/* 0.2% offset line */}
        <line
          x1={toX(0.2)}
          y1={toY(0)}
          x2={toX(offsetEndStrain)}
          y2={toY(Math.min(maxY * 0.94, offsetEndStress))}
          stroke={secondaryHex}
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />

        {/* Considere necking vertical marker */}
        {neckPt && (
          <g>
            <line
              x1={toX(neckPt.engStrainPct)}
              y1={padT}
              x2={toX(neckPt.engStrainPct)}
              y2={padT + plotH}
              stroke={tertiaryHex}
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <text
              x={toX(neckPt.engStrainPct) + 5}
              y={padT + 14}
              fill={tertiaryHex}
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              ε_u={result.considereStrainPct.toFixed(1)}%
            </text>
          </g>
        )}

        {/* Curves */}
        {(interactiveMode === 'hover' || showTrueCurve) && (
          <path d={truePath} fill="none" stroke={secondaryHex} strokeWidth="2.2" strokeDasharray={interactiveMode === 'hover' ? '6 4' : undefined} />
        )}
        {(interactiveMode === 'hover' || showEngCurve) && (
          <path d={engPath} fill="none" stroke={primaryHex} strokeWidth="2.5" />
        )}

        {/* Active hover / probe marker */}
        {pt && (
          <g>
            <line
              x1={toX(pt.engStrainPct)}
              y1={padT}
              x2={toX(pt.engStrainPct)}
              y2={padT + plotH}
              stroke={surfaceStroke}
              strokeWidth="1"
              strokeOpacity="0.45"
            />
            {(interactiveMode === 'hover' || showEngCurve) && (
              <circle
                cx={toX(pt.engStrainPct)}
                cy={toY(pt.engStressMPa)}
                r="5"
                fill={primaryHex}
                stroke={isDark ? '#0B1326' : '#FFFFFF'}
                strokeWidth="2"
              />
            )}
            {(interactiveMode === 'hover' || showTrueCurve) && (
              <circle
                cx={toX(pt.engStrainPct)}
                cy={toY(pt.trueStressMPa)}
                r="4.5"
                fill={secondaryHex}
                stroke={isDark ? '#0B1326' : '#FFFFFF'}
                strokeWidth="2"
              />
            )}
          </g>
        )}
      </svg>
    );
  };

  // ==================== STAGE 1: SPECIMEN & MICROSTRUCTURE ====================
  if (stage === 1) {
    const specTypes: { id: SpecimenType; label: string }[] = [
      { id: 'astm_e8', label: 'ASTM E8 Dogbone' },
      { id: 'voronoi', label: 'Voronoi Grain RVE' },
      { id: 'cfrp', label: 'CFRP Laminate' },
    ];

    return (
      <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        {/* Header bar */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-[22px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              Specimen &amp; Microstructure
            </h1>
            <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {params.alloyName} · Configure gauge geometry, phase fraction, and representative grain scale.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => onChangeParams({ ...DEFAULT_MATERIALS_PARAMS })}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeStage(2)}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-medium transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Constitutive &amp; Thermal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Main 2-column grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
          {/* Left Canvas */}
          <section className="xl:col-span-8 flex flex-col gap-gutter-md p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs flex-wrap">
                {specTypes.map((st) => {
                  const active = params.specimenType === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onChangeParams({ ...params, specimenType: st.id })}
                      className={`px-gutter-md py-1.5 rounded text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                A₀ = {result.areaMm2.toFixed(1)} mm² · ρ = {params.density} kg/m³
              </span>
            </div>

            <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
              {params.specimenType === 'astm_e8' && (
                <svg viewBox="0 0 640 280" className="w-full h-auto" role="img" aria-label="ASTM E8 tensile specimen schematic">
                  <defs>
                    <pattern id="matMesh" width="16" height="16" patternUnits="userSpaceOnUse">
                      <path d="M 16 0 L 0 0 0 16" fill="none" stroke={gridStroke} strokeWidth="0.8" />
                    </pattern>
                  </defs>
                  <rect x="0" y="0" width="640" height="280" fill="url(#matMesh)" />

                  {/* Grip Jaws */}
                  <rect x="28" y="62" width="62" height="156" rx="2" fill={isDark ? '#171F33' : '#E2E7FF'} stroke={axisStroke} strokeWidth="1.2" strokeDasharray="4 3" />
                  <rect x="550" y="62" width="62" height="156" rx="2" fill={isDark ? '#171F33' : '#E2E7FF'} stroke={axisStroke} strokeWidth="1.2" strokeDasharray="4 3" />

                  {/* Load arrows */}
                  <g stroke={tertiaryHex} strokeWidth="2.2" fill={tertiaryHex}>
                    <line x1="60" y1="140" x2="18" y2="140" />
                    <polygon points="18,140 28,134 28,146" />
                    <line x1="580" y1="140" x2="622" y2="140" />
                    <polygon points="622,140 612,134 612,146" />
                  </g>
                  <text x="16" y="126" fill={tertiaryHex} fontSize="11" fontFamily="JetBrains Mono, monospace">P</text>
                  <text x="612" y="126" fill={tertiaryHex} fontSize="11" fontFamily="JetBrains Mono, monospace">P</text>

                  {/* Dogbone specimen silhouette */}
                  <path
                    d={`M 60 76 L 152 76 C 190 76 196 ${140 - params.gaugeWidth * 2.1} 226 ${140 - params.gaugeWidth * 2.1} L 414 ${140 - params.gaugeWidth * 2.1} C 444 ${140 - params.gaugeWidth * 2.1} 450 76 488 76 L 580 76 L 580 204 L 488 204 C 450 204 444 ${140 + params.gaugeWidth * 2.1} 414 ${140 + params.gaugeWidth * 2.1} L 226 ${140 + params.gaugeWidth * 2.1} C 196 ${140 + params.gaugeWidth * 2.1} 190 204 152 204 L 60 204 Z`}
                    fill={isDark ? 'rgba(147, 204, 255, 0.16)' : 'rgba(0, 97, 148, 0.14)'}
                    stroke={primaryHex}
                    strokeWidth="2.2"
                  />

                  {/* Gauge region internal mesh */}
                  {Array.from({ length: 11 }).map((_, idx) => {
                    const x = 230 + idx * 18;
                    return (
                      <line
                        key={idx}
                        x1={x}
                        y1={140 - params.gaugeWidth * 2.1}
                        x2={x}
                        y2={140 + params.gaugeWidth * 2.1}
                        stroke={primaryHex}
                        strokeOpacity="0.28"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {/* Gauge length dimension L0 */}
                  <line x1="226" y1="232" x2="414" y2="232" stroke={surfaceStroke} strokeWidth="1.2" />
                  <line x1="226" y1="222" x2="226" y2="242" stroke={surfaceStroke} strokeWidth="1.2" />
                  <line x1="414" y1="222" x2="414" y2="242" stroke={surfaceStroke} strokeWidth="1.2" />
                  <text x="320" y="250" textAnchor="middle" fill={surfaceStroke} fontSize="11" fontFamily="JetBrains Mono, monospace">
                    L₀ = {params.gaugeLength.toFixed(1)} mm (Gauge Length)
                  </text>

                  {/* Width dimension w */}
                  <line x1="320" y1={140 - params.gaugeWidth * 2.1} x2="320" y2={140 + params.gaugeWidth * 2.1} stroke={tertiaryHex} strokeWidth="1.2" strokeDasharray="3 2" />
                  <text x="326" y="144" fill={tertiaryHex} fontSize="11" fontFamily="JetBrains Mono, monospace">
                    w = {params.gaugeWidth.toFixed(1)} mm
                  </text>

                  {/* Fillet callout */}
                  <text x="195" y="64" textAnchor="middle" fill={axisStroke} fontSize="10" fontFamily="JetBrains Mono, monospace">
                    R12.5 · K_t = {result.ktFillet.toFixed(2)}
                  </text>
                  <text x="320" y="40" textAnchor="middle" fill={axisStroke} fontSize="11" fontFamily="JetBrains Mono, monospace">
                    t = {params.thickness.toFixed(1)} mm · Subsize Flat Plate (ASTM E8/E8M)
                  </text>
                </svg>
              )}

              {params.specimenType === 'voronoi' && (
                <svg viewBox="0 0 520 260" className="w-full h-auto" role="img" aria-label="Voronoi polycrystalline dual-phase grain RVE">
                  {mainVoronoiCells.map((cell, i) => {
                    const fill = cell.isAlpha
                      ? isDark
                        ? `rgba(147, 204, 255, ${(0.22 + cell.shade * 0.28).toFixed(2)})`
                        : `rgba(0, 97, 148, ${(0.18 + cell.shade * 0.26).toFixed(2)})`
                      : isDark
                      ? `rgba(255, 182, 144, ${(0.35 + cell.shade * 0.35).toFixed(2)})`
                      : `rgba(153, 65, 0, ${(0.32 + cell.shade * 0.32).toFixed(2)})`;
                    return (
                      <polygon
                        key={i}
                        points={cell.points}
                        fill={fill}
                        stroke={isDark ? '#0B1326' : '#FFFFFF'}
                        strokeWidth="1.4"
                      />
                    );
                  })}
                  <rect x="14" y="218" width="160" height="28" rx="3" fill={isDark ? 'rgba(6,14,32,0.85)' : 'rgba(255,255,255,0.9)'} stroke={gridStroke} />
                  <line x1="26" y1="234" x2="86" y2="234" stroke={surfaceStroke} strokeWidth="2.5" />
                  <text x="94" y="238" fill={surfaceStroke} fontSize="11" fontFamily="JetBrains Mono, monospace">
                    {Math.round(params.meanGrainUm * 2)} μm
                  </text>
                </svg>
              )}

              {params.specimenType === 'cfrp' && (
                <svg viewBox="0 0 640 280" className="w-full h-auto" role="img" aria-label="CFRP cross-ply composite laminate layup">
                  {[
                    { deg: '0° Ply', color: primaryHex, opacity: 0.35, hatch: 'horiz' },
                    { deg: '+45° Ply', color: secondaryHex, opacity: 0.28, hatch: 'diagP' },
                    { deg: '90° Ply', color: tertiaryHex, opacity: 0.28, hatch: 'vert' },
                    { deg: '-45° Ply', color: secondaryHex, opacity: 0.28, hatch: 'diagN' },
                    { deg: '-45° Ply', color: secondaryHex, opacity: 0.28, hatch: 'diagN' },
                    { deg: '90° Ply', color: tertiaryHex, opacity: 0.28, hatch: 'vert' },
                    { deg: '+45° Ply', color: secondaryHex, opacity: 0.28, hatch: 'diagP' },
                    { deg: '0° Ply', color: primaryHex, opacity: 0.35, hatch: 'horiz' },
                  ].map((ply, idx) => {
                    const y = 36 + idx * 26;
                    return (
                      <g key={idx}>
                        <rect
                          x="84"
                          y={y}
                          width="460"
                          height="22"
                          fill={ply.color}
                          fillOpacity={ply.opacity}
                          stroke={ply.color}
                          strokeWidth="1"
                        />
                        {ply.hatch === 'horiz' && (
                          <line x1="94" y1={y + 11} x2="534" y2={y + 11} stroke={ply.color} strokeWidth="1" strokeDasharray="16 6" />
                        )}
                        {ply.hatch === 'vert' &&
                          Array.from({ length: 24 }).map((_, k) => (
                            <circle key={k} cx={102 + k * 18} cy={y + 11} r="2.2" fill={ply.color} fillOpacity="0.8" />
                          ))}
                        {ply.hatch === 'diagP' &&
                          Array.from({ length: 18 }).map((_, k) => (
                            <line key={k} x1={96 + k * 24} y1={y + 20} x2={114 + k * 24} y2={y + 2} stroke={ply.color} strokeWidth="1" />
                          ))}
                        {ply.hatch === 'diagN' &&
                          Array.from({ length: 18 }).map((_, k) => (
                            <line key={k} x1={114 + k * 24} y1={y + 20} x2={96 + k * 24} y2={y + 2} stroke={ply.color} strokeWidth="1" />
                          ))}
                        <text x="76" y={y + 15} textAnchor="end" fill={axisStroke} fontSize="10" fontFamily="JetBrains Mono, monospace">
                          P{idx + 1}
                        </text>
                        <text x="556" y={y + 15} fill={surfaceStroke} fontSize="10" fontFamily="JetBrains Mono, monospace">
                          {ply.deg}
                        </text>
                      </g>
                    );
                  })}
                  <text x="314" y="264" textAnchor="middle" fill={axisStroke} fontSize="11" fontFamily="JetBrains Mono, monospace">
                    Symmetric Layup [0° / ±45° / 90°]_s · Total t = {params.thickness.toFixed(1)} mm
                  </text>
                </svg>
              )}
            </div>

            {/* Bottom geometry summary strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              <ReadoutRow label="Area A₀" value={`${result.areaMm2.toFixed(1)} mm²`} />
              <ReadoutRow label="Fillet K_t" value={result.ktFillet.toFixed(2)} />
              <ReadoutRow label="α-Phase" value={`${params.alphaFractionPct}%`} valueClass="text-light-primary dark:text-dark-primary" />
              <ReadoutRow label="β-Phase" value={`${100 - params.alphaFractionPct}%`} valueClass="text-light-tertiary dark:text-dark-tertiary" />
            </div>
          </section>

          {/* Right Inspector */}
          <aside className="xl:col-span-4 flex flex-col gap-gutter-md p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center gap-2">
              <Atom className="w-4 h-4 text-light-primary dark:text-dark-primary" />
              <h2 className="font-title text-[14px] font-semibold">Geometry &amp; Grain Controls</h2>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <SliderRow
                label="Gauge Length L₀"
                valueDisplay={`${params.gaugeLength.toFixed(1)} mm`}
                value={params.gaugeLength}
                min={25}
                max={80}
                step={0.5}
                onChange={(val) => onChangeParams({ ...params, gaugeLength: val })}
              />
              <SliderRow
                label="Gauge Width w"
                valueDisplay={`${params.gaugeWidth.toFixed(1)} mm`}
                value={params.gaugeWidth}
                min={6}
                max={20}
                step={0.5}
                onChange={(val) => onChangeParams({ ...params, gaugeWidth: val })}
              />
              <SliderRow
                label="Plate Thickness t"
                valueDisplay={`${params.thickness.toFixed(1)} mm`}
                value={params.thickness}
                min={1}
                max={8}
                step={0.2}
                onChange={(val) => onChangeParams({ ...params, thickness: val })}
              />
              <SliderRow
                label="Mean Grain Size d"
                valueDisplay={`${params.meanGrainUm.toFixed(1)} μm`}
                value={params.meanGrainUm}
                min={5}
                max={50}
                step={0.5}
                onChange={(val) => onChangeParams({ ...params, meanGrainUm: val })}
              />
              <SliderRow
                label="Primary α-Phase Fraction"
                valueDisplay={`${params.alphaFractionPct}%`}
                value={params.alphaFractionPct}
                min={40}
                max={96}
                step={1}
                onChange={(val) => onChangeParams({ ...params, alphaFractionPct: val })}
              />
            </div>

            {/* Dual-phase Voronoi Inset */}
            <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Dual-Phase Grain Inset (α + β)
                </span>
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  d = {params.meanGrainUm.toFixed(1)} μm
                </span>
              </div>
              <div className="rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
                <svg viewBox="0 0 220 120" className="w-full h-auto block" role="img" aria-label="Voronoi grain microstructure inset">
                  {insetCells.map((cell, i) => {
                    const fill = cell.isAlpha
                      ? isDark
                        ? `rgba(147, 204, 255, ${(0.22 + cell.shade * 0.25).toFixed(2)})`
                        : `rgba(0, 97, 148, ${(0.18 + cell.shade * 0.24).toFixed(2)})`
                      : isDark
                      ? `rgba(255, 182, 144, ${(0.4 + cell.shade * 0.3).toFixed(2)})`
                      : `rgba(153, 65, 0, ${(0.35 + cell.shade * 0.3).toFixed(2)})`;
                    return (
                      <polygon
                        key={i}
                        points={cell.points}
                        fill={fill}
                        stroke={isDark ? '#0B1326' : '#FFFFFF'}
                        strokeWidth="1"
                      />
                    );
                  })}
                </svg>
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: primaryHex }} />
                  α-phase ({params.alphaFractionPct}%)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: tertiaryHex }} />
                  β-phase ({100 - params.alphaFractionPct}%)
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ==================== STAGE 2: CONSTITUTIVE & THERMAL ====================
  if (stage === 2) {
    const hoverPt = flowHoverIdx !== null ? result.curve[flowHoverIdx] : null;
    return (
      <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-[22px] font-bold tracking-tight">
              Constitutive &amp; Thermal Parameters
            </h1>
            <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Ramberg-Osgood isotropic hardening law coupled with thermal softening and strain-rate sensitivity.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangeStage(3)}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-medium hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Solver &amp; Convergence</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Alloy Preset Strip */}
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {Object.keys(MATERIALS_PRESETS).map((key) => {
            const active = params.alloyName === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleApplyPreset(key)}
                className={`px-gutter-md py-1.5 rounded text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
          {/* Flow Curve SVG */}
          <section className="xl:col-span-8 flex flex-col gap-gutter-md p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-[14px] font-semibold">
                  Ramberg-Osgood Flow Curve
                </h2>
                <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ε = σ / E + 0.002 · (σ / σ_0.2)^(1/n)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-md font-mono text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 inline-block" style={{ backgroundColor: primaryHex }} />
                  Engineering
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 inline-block border-t border-dashed" style={{ borderColor: secondaryHex }} />
                  True
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 inline-block border-t border-dashed" style={{ borderColor: secondaryHex }} />
                  0.2% Offset
                </span>
              </div>
            </div>

            <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm">
              {renderStressStrainSvg('hover', 320)}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              <ReadoutRow
                label="Hover ε"
                value={hoverPt ? `${hoverPt.engStrainPct.toFixed(2)}%` : 'Move cursor'}
              />
              <ReadoutRow
                label="σ_eng"
                value={hoverPt ? `${hoverPt.engStressMPa.toFixed(1)} MPa` : `${result.effectiveUtsMPa} peak`}
                valueClass="text-light-primary dark:text-dark-primary"
              />
              <ReadoutRow
                label="σ_true"
                value={hoverPt ? `${hoverPt.trueStressMPa.toFixed(1)} MPa` : `${result.peakTrueStressMPa} max`}
                valueClass="text-light-secondary dark:text-dark-secondary"
              />
              <ReadoutRow
                label="Thermal / Rate"
                value={`×${(thermalFactor * rateFactor).toFixed(2)}`}
                valueClass="text-light-tertiary dark:text-dark-tertiary"
              />
            </div>
          </section>

          {/* Parameter Sliders */}
          <aside className="xl:col-span-4 flex flex-col gap-gutter-sm p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <h2 className="font-title text-[14px] font-semibold pb-1">
              Elasto-Plastic &amp; Thermal Inputs
            </h2>
            <SliderRow
              label="Young's Modulus E"
              valueDisplay={`${params.youngsModulusGPa.toFixed(1)} GPa`}
              value={params.youngsModulusGPa}
              min={40}
              max={220}
              step={0.5}
              onChange={(val) => onChangeParams({ ...params, youngsModulusGPa: val })}
            />
            <SliderRow
              label="Poisson's Ratio ν"
              valueDisplay={params.poissonsRatio.toFixed(3)}
              value={params.poissonsRatio}
              min={0.22}
              max={0.42}
              step={0.002}
              onChange={(val) => onChangeParams({ ...params, poissonsRatio: val })}
            />
            <SliderRow
              label="0.2% Proof Stress σ_0.2"
              valueDisplay={`${params.yield02MPa.toFixed(0)} MPa`}
              value={params.yield02MPa}
              min={180}
              max={1350}
              step={5}
              onChange={(val) => onChangeParams({ ...params, yield02MPa: val })}
            />
            <SliderRow
              label="Strength Coeff. K"
              valueDisplay={`${params.strengthCoeffK.toFixed(0)} MPa`}
              value={params.strengthCoeffK}
              min={400}
              max={1800}
              step={5}
              onChange={(val) => onChangeParams({ ...params, strengthCoeffK: val })}
            />
            <SliderRow
              label="Hardening Exponent n"
              valueDisplay={params.hardeningN.toFixed(3)}
              value={params.hardeningN}
              min={0.03}
              max={0.4}
              step={0.002}
              onChange={(val) => onChangeParams({ ...params, hardeningN: val })}
            />
            <SliderRow
              label="Temperature T"
              valueDisplay={`${params.temperatureK.toFixed(1)} K (${(params.temperatureK - 273.15).toFixed(0)} °C)`}
              value={params.temperatureK}
              min={150}
              max={850}
              step={5}
              onChange={(val) => onChangeParams({ ...params, temperatureK: val })}
            />
            <SliderRow
              label="Fracture Strain Limit ε_f"
              valueDisplay={`${params.maxStrainPct.toFixed(1)}%`}
              value={params.maxStrainPct}
              min={4}
              max={42}
              step={0.2}
              onChange={(val) => onChangeParams({ ...params, maxStrainPct: val })}
            />

            <div className="flex flex-col gap-1.5 p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Strain Rate ε̇ (s⁻¹)
                </span>
                <span className="font-mono text-[12px] tabular-nums">
                  {params.strainRate.toExponential(0)} s⁻¹
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {STRAIN_RATES.map((sr) => {
                  const active = Math.abs(params.strainRate - sr.value) < sr.value * 0.1;
                  return (
                    <button
                      key={sr.label}
                      type="button"
                      onClick={() => onChangeParams({ ...params, strainRate: sr.value })}
                      className={`py-1 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {sr.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ==================== STAGE 3: SOLVER & CONVERGENCE ====================
  if (stage === 3) {
    const resW = 600;
    const resH = 220;
    const padL = 52;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = resW - padL - padR;
    const plotH = resH - padT - padB;
    const toRX = (step: number) => padL + ((step - 1) / 4) * plotW;
    const toRY = (logVal: number) => padT + ((-logVal) / 10) * plotH;

    const visibleRes = result.residuals.slice(0, Math.max(1, logStep + 1));
    const resPath = visibleRes
      .map((r, i) => `${i === 0 ? 'M' : 'L'}${toRX(r.step).toFixed(1)},${toRY(r.logRes).toFixed(1)}`)
      .join(' ');

    const ductilityClass =
      params.maxStrainPct >= 12
        ? 'Ductile (cup-and-cone necking)'
        : params.maxStrainPct >= 8
        ? 'Moderately ductile'
        : 'Limited ductility (early localization)';

    return (
      <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-[22px] font-bold tracking-tight">
              Solver &amp; Convergence Diagnostics
            </h1>
            <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Implicit Newton-Raphson return mapping · {result.steps} load increments up to ε_f = {params.maxStrainPct.toFixed(1)}%.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleRunSolver}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-medium hover:opacity-90 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isRunning ? 'Solving...' : 'Re-Run Tensile FEA'}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeStage(4)}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Stress-Strain &amp; Yield</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Force Residual Norm
            </div>
            <div className="font-mono text-[20px] font-bold tabular-nums text-light-success dark:text-dark-success mt-1">
              {result.forceResidual.toExponential(1)}
            </div>
            <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tolerance ≤ 1.0e-8
            </div>
          </div>
          <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Considère Necking ε_u
            </div>
            <div className="font-mono text-[20px] font-bold tabular-nums text-light-tertiary dark:text-dark-tertiary mt-1">
              {result.considereStrainPct.toFixed(1)}%
            </div>
            <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Step #{result.neckingStep} peak load
            </div>
          </div>
          <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Avg Iterations / Step
            </div>
            <div className="font-mono text-[20px] font-bold tabular-nums text-light-primary dark:text-dark-primary mt-1">
              {result.avgIterPerStep.toFixed(1)}
            </div>
            <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Quadratic convergence
            </div>
          </div>
          <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Wall-Clock Runtime
            </div>
            <div className="font-mono text-[20px] font-bold tabular-nums mt-1">
              {result.runtimeSec.toFixed(2)} s
            </div>
            <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {result.steps} increments solved
            </div>
          </div>
        </div>

        {/* Main diagnostic grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
          <div className="xl:col-span-8 flex flex-col gap-gutter-md">
            {/* Residual chart */}
            <section className="p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center justify-between mb-gutter-sm">
                <h2 className="font-title text-[14px] font-semibold">
                  Newton-Raphson Residual Decay
                </h2>
                <span className="font-mono text-[11px] text-light-success dark:text-dark-success">
                  {logStep >= 4 ? 'CONVERGED' : `ITERATING (${logStep + 1}/5)`}
                </span>
              </div>
              <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm">
                <svg viewBox={`0 0 ${resW} ${resH}`} className="w-full h-auto" role="img" aria-label="Newton-Raphson log residual convergence chart">
                  {[0, -2, -4, -6, -8, -10].map((v) => (
                    <g key={v}>
                      <line x1={padL} y1={toRY(v)} x2={resW - padR} y2={toRY(v)} stroke={gridStroke} strokeWidth="1" />
                      <text x={padL - 8} y={toRY(v) + 4} textAnchor="end" fill={axisStroke} fontSize="11" fontFamily="JetBrains Mono, monospace">
                        1e{v}
                      </text>
                    </g>
                  ))}
                  {/* Tolerance threshold */}
                  <line x1={padL} y1={toRY(-8)} x2={resW - padR} y2={toRY(-8)} stroke={successHex} strokeWidth="1.2" strokeDasharray="5 4" />
                  <text x={resW - padR - 4} y={toRY(-8) - 5} textAnchor="end" fill={successHex} fontSize="10" fontFamily="JetBrains Mono, monospace">
                    tol = 1e-8
                  </text>

                  {[1, 2, 3, 4, 5].map((s) => (
                    <text key={s} x={toRX(s)} y={resH - 10} textAnchor="middle" fill={axisStroke} fontSize="11" fontFamily="JetBrains Mono, monospace">
                      Iter {s}
                    </text>
                  ))}
                  <path d={resPath} fill="none" stroke={primaryHex} strokeWidth="2.5" />
                  {visibleRes.map((r) => (
                    <circle
                      key={r.step}
                      cx={toRX(r.step)}
                      cy={toRY(r.logRes)}
                      r="4.5"
                      fill={primaryHex}
                      stroke={isDark ? '#0B1326' : '#FFFFFF'}
                      strokeWidth="1.5"
                    />
                  ))}
                </svg>
              </div>
            </section>

            {/* Iteration Log */}
            <section className="p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              <h2 className="font-title text-[14px] font-semibold mb-gutter-sm">
                Increment Equilibrium Trace
              </h2>
              <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md font-mono text-[12px] flex flex-col gap-1.5 tabular-nums">
                <div className="flex justify-between gap-2">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Step 01 · Elastic stiffness assembly (E = {params.youngsModulusGPa.toFixed(1)} GPa)
                  </span>
                  <span className="text-light-primary dark:text-dark-primary">OK</span>
                </div>
                {logStep >= 1 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Step {String(result.firstYieldStep).padStart(2, '0')} · Initial J₂ yielding (σ_0.2 = {result.effectiveYieldMPa.toFixed(0)} MPa)
                    </span>
                    <span className="text-light-tertiary dark:text-dark-tertiary">PLASTIC</span>
                  </div>
                )}
                {logStep >= 2 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Step {String(result.neckingStep).padStart(2, '0')} · Considère instability (UTS = {result.effectiveUtsMPa} MPa)
                    </span>
                    <span className="text-light-tertiary dark:text-dark-tertiary">ε_u={result.considereStrainPct.toFixed(1)}%</span>
                  </div>
                )}
                {logStep >= 3 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Step {result.steps} · Final elongation ΔL = {result.finalDeltaLMm.toFixed(2)} mm
                    </span>
                    <span className="text-light-success dark:text-dark-success">‖R‖={result.forceResidual.toExponential(1)}</span>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Violet-accent Analytical Interpretation Card */}
          <aside className="xl:col-span-4 flex flex-col gap-gutter-md">
            <div className="p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-secondary/40 dark:border-dark-secondary/40 flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-2 text-light-secondary dark:text-dark-secondary">
                <Layers className="w-4 h-4" />
                <h2 className="font-title text-[14px] font-semibold">
                  Analytical Interpretation
                </h2>
              </div>
              <p className="font-body text-[13px] leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                Under the Considère criterion (<span className="font-mono text-[12px]">dσ_T/dε_T = σ_T</span>), uniform elongation terminates at{' '}
                <span className="font-mono font-medium tabular-nums">ε_u = {result.considereStrainPct.toFixed(1)}%</span>{' '}
                where hardening exponent <span className="font-mono tabular-nums">n = {params.hardeningN.toFixed(3)}</span> can no longer compensate cross-sectional area reduction.
              </p>
              <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                At <span className="font-mono tabular-nums">{params.temperatureK.toFixed(0)} K</span> and{' '}
                <span className="font-mono tabular-nums">ε̇ = {params.strainRate.toExponential(0)} s⁻¹</span>, effective yield shifts to{' '}
                <span className="font-mono tabular-nums">{result.effectiveYieldMPa.toFixed(0)} MPa</span> with a peak true stress of{' '}
                <span className="font-mono tabular-nums">{result.peakTrueStressMPa} MPa</span>.
              </p>
              <div className="pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-[12px]">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Failure mode
                </span>
                <span className="font-mono font-medium text-light-secondary dark:text-dark-secondary">
                  {ductilityClass.split(' ')[0]}
                </span>
              </div>
            </div>

            <div className="p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
              <h3 className="font-title text-[14px] font-semibold">Constitutive Checks</h3>
              {[
                {
                  label: 'Tangent Consistency',
                  ok: true,
                  detail: 'PASS',
                },
                {
                  label: 'Isotropic Volume Conservation',
                  ok: params.poissonsRatio >= 0.25 && params.poissonsRatio <= 0.45,
                  detail: `ν = ${params.poissonsRatio.toFixed(3)}`,
                },
                {
                  label: 'Ductility Margin (ε_f > ε_u)',
                  ok: params.maxStrainPct > result.considereStrainPct + 1,
                  detail: `+${(params.maxStrainPct - result.considereStrainPct).toFixed(1)}%`,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <span className="flex items-center gap-1.5 text-[12px]">
                    {item.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-light-success dark:text-dark-success shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-light-tertiary dark:text-dark-tertiary shrink-0" />
                    )}
                    <span>{item.label}</span>
                  </span>
                  <span className={`font-mono text-[11px] tabular-nums ${item.ok ? 'text-light-success dark:text-dark-success' : 'text-light-tertiary dark:text-dark-tertiary'}`}>
                    {item.detail}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ==================== STAGE 4: STRESS-STRAIN & YIELD ====================
  if (stage === 4) {
    // Von Mises ellipse in normalized coordinates (sig1, sig2) with semi-major along sig1=sig2
    const ellW = 300;
    const ellH = 220;
    const cx = 150;
    const cy = 114;
    const ellScale = 64; // 1.0 * sigma_y = 64 px
    const ellPts: string[] = [];
    for (let i = 0; i <= 72; i++) {
      const th = (i / 72) * Math.PI * 2;
      // Rotate 45 deg: a = sqrt(2), b = sqrt(2/3)
      const u = Math.SQRT2 * Math.cos(th) * ellScale * 0.85;
      const v = Math.sqrt(2 / 3) * Math.sin(th) * ellScale * 0.85;
      const rx = (u - v) / Math.SQRT2;
      const ry = (u + v) / Math.SQRT2;
      ellPts.push(`${(cx + rx).toFixed(1)},${(cy - ry).toFixed(1)}`);
    }
    const probeNorm = Math.min(
      1.18,
      (activePoint?.trueStressMPa ?? 0) / Math.max(100, result.effectiveYieldMPa)
    );
    const probeDotX = cx + probeNorm * ellScale * 0.85;
    const probeDotY = cy;

    return (
      <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-[22px] font-bold tracking-tight">
              Stress-Strain &amp; Yield Visualization
            </h1>
            <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Click or drag along the curve to scrub uniaxial loading state through elastic, hardening, and localized necking.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowEngCurve((v) => !v)}
              className={`px-gutter-md py-1.5 rounded text-[12px] font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
                showEngCurve
                  ? 'bg-light-primary/15 dark:bg-dark-primary/15 border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Engineering σ_e
            </button>
            <button
              type="button"
              onClick={() => setShowTrueCurve((v) => !v)}
              className={`px-gutter-md py-1.5 rounded text-[12px] font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
                showTrueCurve
                  ? 'bg-light-secondary/15 dark:bg-dark-secondary/15 border-light-secondary dark:border-dark-secondary text-light-secondary dark:text-dark-secondary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              True σ_T
            </button>
            <button
              type="button"
              onClick={() => onChangeStage(5)}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-medium hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Compare Scenarios</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <ReadoutRow label="Toughness U_T" value={`${result.toughnessMjM3.toFixed(1)} MJ/m³`} valueClass="text-light-primary dark:text-dark-primary font-semibold" />
          <ReadoutRow label="Reduction of Area Z" value={`${result.reductionOfAreaPct.toFixed(1)}%`} valueClass="text-light-tertiary dark:text-dark-tertiary font-semibold" />
          <ReadoutRow label="Final Elongation ΔL" value={`${result.finalDeltaLMm.toFixed(2)} mm`} valueClass="text-light-success dark:text-dark-success font-semibold" />
          <ReadoutRow label="Peak True Stress" value={`${result.peakTrueStressMPa} MPa`} valueClass="text-light-secondary dark:text-dark-secondary font-semibold" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
          {/* Curve + Scrubber */}
          <section className="xl:col-span-7 flex flex-col gap-gutter-md p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-[14px] font-semibold">
                Engineering vs. True Stress-Strain
              </h2>
              <span className="font-mono text-[11px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ε = {activePoint.engStrainPct.toFixed(2)}% · σ_e = {activePoint.engStressMPa.toFixed(1)} · σ_T = {activePoint.trueStressMPa.toFixed(1)} MPa
              </span>
            </div>

            <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm">
              {renderStressStrainSvg('probe', 300)}
            </div>

            <SliderRow
              label={`Strain Scrubber (${safeProbeIdx >= result.neckingStep ? 'Post-Necking' : safeProbeIdx >= result.firstYieldStep ? 'Strain Hardening' : 'Elastic'})`}
              valueDisplay={`ε = ${activePoint.engStrainPct.toFixed(2)}%`}
              value={safeProbeIdx}
              min={0}
              max={result.curve.length - 1}
              step={1}
              onChange={(val) => setProbeIdx(Math.round(val))}
              accentClass={safeProbeIdx >= result.neckingStep ? 'text-light-error dark:text-dark-error' : 'text-light-primary dark:text-dark-primary'}
            />
          </section>

          {/* Right: Necking Contour + Von Mises Ellipse */}
          <div className="xl:col-span-5 flex flex-col gap-gutter-md">
            <section className="p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-[14px] font-semibold">
                  Specimen Necking Von Mises Contour
                </h2>
                <span className="font-mono text-[11px] tabular-nums" style={{ color: contourColor }}>
                  σ_vM = {activePoint.trueStressMPa.toFixed(0)} MPa
                </span>
              </div>
              <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm">
                <svg viewBox="0 0 380 120" className="w-full h-auto" role="img" aria-label="Specimen necking Von Mises stress contour">
                  <defs>
                    <linearGradient id="vmGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor={primaryHex} stopOpacity="0.4" />
                      <stop offset="50%" stopColor={contourColor} stopOpacity="0.95" />
                      <stop offset="100%" stopColor={primaryHex} stopOpacity="0.4" />
                    </linearGradient>
                  </defs>
                  {/* Elongating necked bar */}
                  <path
                    d={`M ${24 - stretchPx * 0.25} 30 L ${80 - stretchPx * 0.15} 30 C 125 30 145 ${30 + 22 * neckFactor} 190 ${30 + 28 * neckFactor} C 235 ${30 + 22 * neckFactor} 255 30 ${300 + stretchPx * 0.15} 30 L ${356 + stretchPx * 0.25} 30 L ${356 + stretchPx * 0.25} 90 L ${300 + stretchPx * 0.15} 90 C 255 90 235 ${90 - 22 * neckFactor} 190 ${90 - 28 * neckFactor} C 145 ${90 - 22 * neckFactor} 125 90 ${80 - stretchPx * 0.15} 90 L ${24 - stretchPx * 0.25} 90 Z`}
                    fill="url(#vmGrad)"
                    stroke={surfaceStroke}
                    strokeWidth="1.5"
                  />
                  <line x1="190" y1="16" x2="190" y2="104" stroke={contourColor} strokeWidth="1" strokeDasharray="3 3" />
                  <text x="190" y="114" textAnchor="middle" fill={axisStroke} fontSize="10" fontFamily="JetBrains Mono, monospace">
                    {neckFactor > 0.02
                      ? `Localized Neck (-${(neckFactor * 100).toFixed(1)}% width)`
                      : 'Uniform Gauge Deformation'}
                  </text>
                </svg>
              </div>
            </section>

            <section className="p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-[14px] font-semibold">
                  Von Mises J₂ Yield Ellipse (σ₁ vs. σ₂)
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  σ_y = {result.effectiveYieldMPa.toFixed(0)} MPa
                </span>
              </div>
              <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm">
                <svg viewBox={`0 0 ${ellW} ${ellH}`} className="w-full h-auto" role="img" aria-label="Von Mises yield envelope in plane stress">
                  {/* Axes */}
                  <line x1="26" y1={cy} x2={ellW - 22} y2={cy} stroke={axisStroke} strokeWidth="1.1" />
                  <line x1={cx} y1="14" x2={cx} y2={ellH - 18} stroke={axisStroke} strokeWidth="1.1" />
                  <text x={ellW - 18} y={cy + 4} fill={axisStroke} fontSize="10" fontFamily="JetBrains Mono, monospace">σ₁</text>
                  <text x={cx + 6} y="20" fill={axisStroke} fontSize="10" fontFamily="JetBrains Mono, monospace">σ₂</text>

                  {/* Tresca inner hexagon */}
                  <polygon
                    points={`${cx + ellScale * 0.85},${cy} ${cx + ellScale * 0.85},${cy - ellScale * 0.85} ${cx},${cy - ellScale * 0.85} ${cx - ellScale * 0.85},${cy} ${cx - ellScale * 0.85},${cy + ellScale * 0.85} ${cx},${cy + ellScale * 0.85}`}
                    fill="none"
                    stroke={axisStroke}
                    strokeOpacity="0.35"
                    strokeDasharray="3 3"
                  />

                  {/* Von Mises ellipse */}
                  <polygon
                    points={ellPts.join(' ')}
                    fill={isDark ? 'rgba(208, 188, 255, 0.14)' : 'rgba(107, 56, 212, 0.10)'}
                    stroke={secondaryHex}
                    strokeWidth="2"
                  />

                  {/* Uniaxial loading path */}
                  <line x1={cx} y1={cy} x2={probeDotX} y2={probeDotY} stroke={contourColor} strokeWidth="2" />
                  <circle cx={probeDotX} cy={probeDotY} r="5" fill={contourColor} stroke={isDark ? '#0B1326' : '#FFFFFF'} strokeWidth="1.5" />
                  <text x={Math.min(ellW - 58, probeDotX + 6)} y={cy - 10} fill={contourColor} fontSize="10" fontFamily="JetBrains Mono, monospace">
                    {(probeNorm).toFixed(2)}·σ_y
                  </text>
                </svg>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  // ==================== STAGE 5: SCENARIO COMPARISON ====================
  const compW = 680;
  const compH = 290;
  const cPadL = 58;
  const cPadR = 24;
  const cPadT = 22;
  const cPadB = 40;
  const cPlotW = compW - cPadL - cPadR;
  const cPlotH = compH - cPadT - cPadB;

  const maxCompX = Math.max(
    12,
    ...scenarioResults.map(({ scenario }) => scenario.params.maxStrainPct * 1.05)
  );
  const maxCompY =
    Math.ceil(
      (Math.max(1000, ...scenarioResults.map(({ res }) => res.effectiveUtsMPa)) * 1.15) / 100
    ) * 100;

  const toCX = (x: number) => cPadL + (x / maxCompX) * cPlotW;
  const toCY = (y: number) => cPadT + cPlotH - (y / maxCompY) * cPlotH;

  const toneHex = (tone: MaterialsScenario['tone']) =>
    tone === 'success' ? successHex : tone === 'tertiary' ? tertiaryHex : primaryHex;

  return (
    <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-[22px] font-bold tracking-tight">
            Scenario Comparison
          </h1>
          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Click any heat-treatment or alloy scenario card to load it into the active workspace, or save your current run.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleAddCurrentToCompare}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Compare Current Run</span>
          </button>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={saveLabel}
              onChange={(e) => setSaveLabel(e.target.value)}
              placeholder="Run label (optional)"
              className="px-gutter-sm py-1.5 w-44 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-[12px] focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
            <button
              type="button"
              onClick={handleSaveSnapshot}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-medium hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{justSaved ? 'Saved' : 'Save to Projects'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        {scenarioResults.map(({ scenario, res }) => {
          const isCurrentMatch =
            params.alloyName === scenario.params.alloyName &&
            Math.abs(params.yield02MPa - scenario.params.yield02MPa) < 1;
          const color = toneHex(scenario.tone);
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => onChangeParams({ ...scenario.params })}
              className={`text-left p-gutter-lg rounded border transition-colors cursor-pointer ${
                isCurrentMatch
                  ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-mono text-[11px]" style={{ color }}>
                  {scenario.code}
                </span>
                {isCurrentMatch && (
                  <span className="font-mono text-[10px] text-light-primary dark:text-dark-primary">
                    ACTIVE
                  </span>
                )}
              </div>
              <div className="font-headline text-[16px] font-bold">{scenario.label}</div>
              <div className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-sm">
                {scenario.subtitle}
              </div>
              <div className="flex items-center gap-gutter-lg font-mono text-[12px] tabular-nums pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span>UTS: {res.effectiveUtsMPa} MPa</span>
                <span>ε_f: {res.fractureStrainPct.toFixed(1)}%</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Overlaid curves */}
      <section className="p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-[14px] font-semibold">
            Overlaid Engineering Stress-Strain Curves
          </h2>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            {scenarioResults.map(({ scenario }) => {
              const visible = visibleScenarioIds[scenario.id] !== false;
              const color = toneHex(scenario.tone);
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() =>
                    setVisibleScenarioIds((prev) => ({ ...prev, [scenario.id]: !visible }))
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                    visible
                      ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-light-outline-variant dark:border-dark-outline-variant'
                      : 'opacity-45 border-transparent'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
                  <span>{scenario.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm">
          <svg viewBox={`0 0 ${compW} ${compH}`} className="w-full h-auto" role="img" aria-label="Overlaid engineering stress-strain scenario comparison">
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const val = maxCompY * f;
              return (
                <g key={`cy-${f}`}>
                  <line x1={cPadL} y1={toCY(val)} x2={compW - cPadR} y2={toCY(val)} stroke={gridStroke} />
                  <text x={cPadL - 8} y={toCY(val) + 4} textAnchor="end" fill={axisStroke} fontSize="11" fontFamily="JetBrains Mono, monospace">
                    {Math.round(val)}
                  </text>
                </g>
              );
            })}
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const val = maxCompX * f;
              return (
                <g key={`cx-${f}`}>
                  <line x1={toCX(val)} y1={cPadT} x2={toCX(val)} y2={cPadT + cPlotH} stroke={gridStroke} />
                  <text x={toCX(val)} y={compH - 18} textAnchor="middle" fill={axisStroke} fontSize="11" fontFamily="JetBrains Mono, monospace">
                    {val.toFixed(1)}%
                  </text>
                </g>
              );
            })}
            <line x1={cPadL} y1={cPadT} x2={cPadL} y2={cPadT + cPlotH} stroke={axisStroke} strokeWidth="1.5" />
            <line x1={cPadL} y1={cPadT + cPlotH} x2={compW - cPadR} y2={cPadT + cPlotH} stroke={axisStroke} strokeWidth="1.5" />

            {scenarioResults.map(({ scenario, res }) => {
              if (visibleScenarioIds[scenario.id] === false) return null;
              const d = res.curve
                .map(
                  (p, idx) =>
                    `${idx === 0 ? 'M' : 'L'}${toCX(p.engStrainPct).toFixed(1)},${toCY(p.engStressMPa).toFixed(1)}`
                )
                .join(' ');
              return (
                <path
                  key={scenario.id}
                  d={d}
                  fill="none"
                  stroke={toneHex(scenario.tone)}
                  strokeWidth="2.4"
                />
              );
            })}
          </svg>
        </div>
      </section>

      {/* SI Property Delta Matrix */}
      <section className="p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <h2 className="font-title text-[14px] font-semibold mb-gutter-sm">
          SI Property Delta Matrix
        </h2>
        <table className="w-full text-left border-collapse font-mono text-[12px] tabular-nums min-w-[680px]">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4 font-medium">Scenario</th>
              <th className="py-2 px-2 font-medium">E (GPa)</th>
              <th className="py-2 px-2 font-medium">σ_0.2 (MPa)</th>
              <th className="py-2 px-2 font-medium">UTS (MPa)</th>
              <th className="py-2 px-2 font-medium">ε_u (%)</th>
              <th className="py-2 px-2 font-medium">ε_f (%)</th>
              <th className="py-2 px-2 font-medium">U_T (MJ/m³)</th>
              <th className="py-2 pl-2 font-medium text-right">Δ UTS</th>
            </tr>
          </thead>
          <tbody>
            {scenarioResults.map(({ scenario, res }) => {
              const deltaPct = ((res.effectiveUtsMPa - baselineUts) / baselineUts) * 100;
              return (
                <tr
                  key={scenario.id}
                  className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 last:border-b-0"
                >
                  <td className="py-2.5 pr-4 font-sans font-medium text-light-on-surface dark:text-dark-on-surface">
                    {scenario.label}
                  </td>
                  <td className="py-2.5 px-2">{scenario.params.youngsModulusGPa.toFixed(1)}</td>
                  <td className="py-2.5 px-2">{res.effectiveYieldMPa.toFixed(0)}</td>
                  <td className="py-2.5 px-2 font-bold">{res.effectiveUtsMPa}</td>
                  <td className="py-2.5 px-2">{res.considereStrainPct.toFixed(1)}</td>
                  <td className="py-2.5 px-2">{res.fractureStrainPct.toFixed(1)}</td>
                  <td className="py-2.5 px-2">{res.toughnessMjM3.toFixed(1)}</td>
                  <td
                    className={`py-2.5 pl-2 text-right font-medium ${
                      deltaPct > 0.5
                        ? 'text-light-success dark:text-dark-success'
                        : deltaPct < -0.5
                        ? 'text-light-tertiary dark:text-dark-tertiary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {deltaPct >= 0 ? `+${deltaPct.toFixed(1)}%` : `${deltaPct.toFixed(1)}%`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
};

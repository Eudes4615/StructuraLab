import React, { useMemo, useState } from 'react';
import {
  Layers,
  Mountain,
  Droplets,
  ArrowDownToLine,
  Columns2,
  Anchor,
  ArrowRight,
  Play,
  BookmarkPlus,
  RotateCcw,
} from 'lucide-react';
import {
  GeotechParams,
  GeotechResult,
  GeotechScenario,
  StageIndex,
} from '../types';
import { DEFAULT_GEOTECH_PARAMS, GEOTECH_SCENARIOS } from '../data/presets';
import { solveGeotech } from '../physics/solvers';
import { ReadoutRow, SliderRow } from '../components/ParamControl';

interface GeotechLabProps {
  stage: StageIndex;
  onChangeStage: (stage: StageIndex) => void;
  params: GeotechParams;
  onChangeParams: (next: GeotechParams) => void;
  result: GeotechResult;
  isDark: boolean;
  onSaveRun: (name: string) => void;
}

type GeotechTool = 'stratum' | 'slope' | 'phreatic' | 'borehole' | 'pile' | 'nail';
type StressLayer = 'effective' | 'pore' | 'shear';

export const GeotechLab: React.FC<GeotechLabProps> = ({
  stage,
  onChangeStage,
  params,
  onChangeParams,
  result,
  isDark,
  onSaveRun,
}) => {
  const [activeTool, setActiveTool] = useState<GeotechTool>('stratum');
  const [selectedLayerId, setSelectedLayerId] = useState<string>('l2');
  const [showBoreholes, setShowBoreholes] = useState(true);
  const [stressField, setStressField] = useState<StressLayer>('effective');
  const [selectedSliceIdx, setSelectedSliceIdx] = useState<number>(11);
  const [isRunning, setIsRunning] = useState(false);
  const [solverStep, setSolverStep] = useState(3);
  const [customScenarios, setCustomScenarios] = useState<GeotechScenario[]>(GEOTECH_SCENARIOS);
  const [visibleRuns, setVisibleRuns] = useState<Record<string, boolean>>({
    'run-a': true,
    'run-b': true,
    'run-c': true,
  });
  const [mohrHoverX, setMohrHoverX] = useState<number | null>(null);
  const [saveLabel, setSaveLabel] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const selectedLayer = useMemo(
    () => params.layers.find((l) => l.id === selectedLayerId) ?? params.layers[1],
    [params.layers, selectedLayerId]
  );

  const scenarioResults = useMemo(
    () =>
      customScenarios.map((sc) => ({
        scenario: sc,
        res: solveGeotech(sc.params),
      })),
    [customScenarios]
  );

  const axisStroke = isDark ? '#BFC7D2' : '#3F4850';
  const surfaceStroke = isDark ? '#DAE2FD' : '#131B2E';
  const primaryHex = isDark ? '#93CCFF' : '#006194';
  const tertiaryHex = isDark ? '#FFB690' : '#994100';
  const successHex = isDark ? '#6EE7B7' : '#0D7A48';
  const errorHex = isDark ? '#FFB4AB' : '#BA1A1A';
  const waterHex = isDark ? '#38BDF8' : '#0284C7';
  const gridOpacity = isDark ? 0.08 : 0.1;

  const updateLayer = (id: string, patch: Partial<(typeof params.layers)[0]>) => {
    onChangeParams({
      ...params,
      layers: params.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    });
  };

  const handleRunSolver = () => {
    setIsRunning(true);
    setSolverStep(0);
    setTimeout(() => setSolverStep(1), 220);
    setTimeout(() => setSolverStep(2), 480);
    setTimeout(() => {
      setSolverStep(3);
      setIsRunning(false);
    }, 760);
  };

  const handleSaveSnapshot = () => {
    const name =
      saveLabel.trim() ||
      `Geotech Run (H=${params.slopeHeight.toFixed(1)}m, FoS=${result.bishopFos.toFixed(2)})`;
    onSaveRun(name);
    setSaveLabel('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  const handleLoadScenarioToCompare = () => {
    const runId = `custom-${Date.now()}`;
    const newSc: GeotechScenario = {
      id: runId,
      code: `RUN-${String.fromCharCode(65 + customScenarios.length)} · CURRENT`,
      label: `${params.soilNailCount > 0 ? `${params.soilNailCount}× Nails` : 'Unreinforced'} ${params.slopeBatterDeg.toFixed(1)}°`,
      subtitle: `WT ${params.crestWaterDepth.toFixed(1)}m · q = ${params.surchargeQ.toFixed(0)} kPa`,
      tone: result.bishopFos >= 1.5 ? 'success' : result.bishopFos >= 1.3 ? 'primary' : 'error',
      params: { ...params, layers: params.layers.map((l) => ({ ...l })) },
    };
    setCustomScenarios((prev) => [...prev.slice(0, 2), newSc]);
    setVisibleRuns((prev) => ({ ...prev, [runId]: true }));
  };

  // Compute dynamic slope geometry coordinates for SVG viewBox 760x400
  const slopeRatioH = 1 / Math.max(0.4, Math.tan((params.slopeBatterDeg * Math.PI) / 180));
  const crestY = Math.max(60, Math.min(165, 215 - (params.slopeHeight / 8) * 120));
  const toeX = Math.max(365, Math.min(590, 270 + (215 - crestY) * Math.min(2.2, slopeRatioH * 1.0)));
  const wtLeftY = Math.max(crestY + 12, Math.min(210, crestY + (params.crestWaterDepth / params.slopeHeight) * (215 - crestY) * 1.15));
  const wtMidY = Math.min(215, wtLeftY + 12);
  const wtRightY = params.toeDrainActive ? 238 : 222;

  // Stage 1: Stratigraphy & Geometry
  if (stage === 1) {
    const tools: { id: GeotechTool; label: string; icon: React.ReactNode; onClick?: () => void }[] = [
      { id: 'stratum', label: 'Define Soil Stratum', icon: <Layers className="w-4 h-4 shrink-0" /> },
      { id: 'slope', label: 'Cut / Embankment Slope', icon: <Mountain className="w-4 h-4 shrink-0" /> },
      { id: 'phreatic', label: 'Phreatic Line (WT)', icon: <Droplets className="w-4 h-4 shrink-0" /> },
      {
        id: 'borehole',
        label: showBoreholes ? 'Hide Borehole Logs' : 'Add Borehole Log',
        icon: <ArrowDownToLine className="w-4 h-4 shrink-0" />,
        onClick: () => setShowBoreholes((b) => !b),
      },
    ];

    return (
      <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
        {/* Left Construction Palette */}
        <aside className="xl:col-span-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wider">
              Domain Tools
            </span>
            {tools.map((t) => {
              const active = activeTool === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTool(t.id);
                    if (t.onClick) t.onClick();
                  }}
                  className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-left font-label text-[12px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  {t.icon}
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-gutter-xs pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-label text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wider">
              Reinforcement
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveTool('pile');
                onChangeParams({ ...params, hasSheetPile: !params.hasSheetPile });
              }}
              className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-left font-label text-[12px] font-medium border transition-colors cursor-pointer ${
                params.hasSheetPile
                  ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container border-light-success dark:border-dark-success'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
              }`}
            >
              <Columns2 className="w-4 h-4 shrink-0" />
              <span className="truncate">Sheet Pile Wall</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTool('nail');
                onChangeParams({
                  ...params,
                  soilNailCount: params.soilNailCount === 0 ? 3 : 0,
                });
              }}
              className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-left font-label text-[12px] font-medium border transition-colors cursor-pointer ${
                params.soilNailCount > 0
                  ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container border-light-success dark:border-dark-success'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
              }`}
            >
              <Anchor className="w-4 h-4 shrink-0" />
              <span className="truncate">
                Soil Nails {params.soilNailCount > 0 ? `(${params.soilNailCount}×)` : ''}
              </span>
            </button>
          </div>

          <div className="mt-auto p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1 font-mono text-[11px] tabular-nums">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Domain Extents
            </span>
            <span>X: 0.0 to 42.0 m</span>
            <span>Z: -12.0 to +{(4 + params.slopeHeight).toFixed(1)} m</span>
            <span>
              Batter: {slopeRatioH.toFixed(1)}H : 1V ({params.slopeBatterDeg.toFixed(1)}°)
            </span>
          </div>
        </aside>

        {/* Center 2D Cross-Section CAD Viewport */}
        <section className="xl:col-span-7 flex flex-col bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-lg gap-gutter-md min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
                2D Stratigraphic Cross-Section — Highway Cut Slope
              </h1>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                3 soil horizons · {showBoreholes ? '2 SPT boreholes (BH-01, BH-02)' : 'Boreholes hidden'} · Phreatic surface defined
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>Plane Strain · 2D</span>
              <span aria-hidden="true">/</span>
              <span>Mesh {params.meshTargetSize.toFixed(2)} m</span>
            </div>
          </div>

          {/* Interactive SVG Canvas */}
          <div className="flex-1 min-h-[340px] rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest relative overflow-hidden flex items-center justify-center p-gutter-md">
            <svg
              viewBox="0 0 760 400"
              className="w-full h-auto max-h-[420px]"
              role="img"
              aria-label="2D Geotechnical Cross-Section showing soil strata, slope batter, boreholes, and phreatic water table"
            >
              <defs>
                <pattern id="geoGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke={surfaceStroke}
                    strokeOpacity={gridOpacity}
                    strokeWidth="1"
                  />
                </pattern>
                <pattern id="clayHatch" width="12" height="12" patternUnits="userSpaceOnUse">
                  <path
                    d="M0 6 H12 M3 0 V12"
                    stroke={tertiaryHex}
                    strokeOpacity={isDark ? 0.2 : 0.25}
                    strokeWidth="1"
                  />
                </pattern>
                <pattern id="bedrockHatch" width="16" height="16" patternUnits="userSpaceOnUse">
                  <path
                    d="M0 16 L16 0 M-4 4 L4 -4 M12 20 L20 12"
                    stroke={primaryHex}
                    strokeOpacity={isDark ? 0.16 : 0.22}
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="760" height="400" fill="url(#geoGrid)" />

              {/* Bedrock Stratum 3 */}
              <polygon
                points="40,285 720,270 720,365 40,365"
                fill="url(#bedrockHatch)"
                stroke={selectedLayerId === 'l3' ? successHex : primaryHex}
                strokeOpacity={selectedLayerId === 'l3' ? 0.95 : 0.45}
                strokeWidth={selectedLayerId === 'l3' ? 2.5 : 1.5}
                className="cursor-pointer transition-all"
                onClick={() => setSelectedLayerId('l3')}
              />
              {/* Stratum 2 */}
              <polygon
                points={`40,185 300,185 ${toeX},245 720,245 720,270 40,285`}
                fill="url(#clayHatch)"
                stroke={tertiaryHex}
                strokeOpacity={selectedLayerId === 'l2' ? 0.95 : 0.55}
                strokeWidth={selectedLayerId === 'l2' ? 2.5 : 1.5}
                className="cursor-pointer transition-all"
                onClick={() => setSelectedLayerId('l2')}
              />
              {/* Stratum 1 */}
              <polygon
                points={`40,${crestY} 270,${crestY} ${toeX},215 720,215 720,245 ${toeX},245 300,185 40,185`}
                fill={primaryHex}
                fillOpacity={selectedLayerId === 'l1' ? 0.2 : 0.1}
                stroke={primaryHex}
                strokeWidth={selectedLayerId === 'l1' ? 2.5 : 1.75}
                className="cursor-pointer transition-all"
                onClick={() => setSelectedLayerId('l1')}
              />

              {/* Ground Surface Profile */}
              <polyline
                points={`40,${crestY} 270,${crestY} ${toeX},215 720,215`}
                fill="none"
                stroke={surfaceStroke}
                strokeWidth="2.5"
              />

              {/* Phreatic Surface */}
              <path
                d={`M 40,${wtLeftY} Q 250,${wtMidY} ${toeX - 5},215 L 720,${wtRightY}`}
                fill="none"
                stroke={waterHex}
                strokeWidth={activeTool === 'phreatic' ? 3 : 2}
                strokeDasharray="7 4"
              />
              <polygon
                points={`340,${(wtMidY + 215) / 2 - 4} 346,${(wtMidY + 215) / 2 - 13} 334,${(wtMidY + 215) / 2 - 13}`}
                fill={waterHex}
              />
              <text
                x="352"
                y={(wtMidY + 215) / 2 - 10}
                fill={waterHex}
                fontFamily="JetBrains Mono, monospace"
                fontSize="11"
              >
                WT (Phreatic)
              </text>

              {/* Boreholes */}
              {showBoreholes && (
                <>
                  <line x1="160" y1={crestY - 10} x2="160" y2="335" stroke={successHex} strokeWidth="2" />
                  <rect x="155" y={crestY} width="10" height={Math.max(20, 185 - crestY)} fill={primaryHex} fillOpacity="0.35" />
                  <rect x="155" y="185" width="10" height="96" fill={tertiaryHex} fillOpacity="0.35" />
                  <rect x="155" y="281" width="10" height="54" fill={successHex} fillOpacity="0.35" />
                  <text x="142" y={crestY - 16} fill={successHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                    BH-01
                  </text>

                  <line x1="560" y1="205" x2="560" y2="345" stroke={successHex} strokeWidth="2" />
                  <rect x="555" y="215" width="10" height="30" fill={primaryHex} fillOpacity="0.35" />
                  <rect x="555" y="245" width="10" height="29" fill={tertiaryHex} fillOpacity="0.35" />
                  <rect x="555" y="274" width="10" height="71" fill={successHex} fillOpacity="0.35" />
                  <text x="542" y="196" fill={successHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                    BH-02
                  </text>
                </>
              )}

              {/* Sheet Pile Wall Overlay */}
              {params.hasSheetPile && (
                <g>
                  <rect
                    x={toeX + 18}
                    y={195}
                    width="8"
                    height="98"
                    fill={successHex}
                    fillOpacity="0.7"
                    stroke={surfaceStroke}
                    strokeWidth="1"
                  />
                  <text
                    x={toeX + 32}
                    y={202}
                    fill={successHex}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                  >
                    Sheet Pile
                  </text>
                </g>
              )}

              {/* Soil Nails Overlay */}
              {params.soilNailCount > 0 && (
                <g>
                  {Array.from({ length: params.soilNailCount }).map((_, idx) => {
                    const frac = (idx + 1) / (params.soilNailCount + 1);
                    const nx = 270 + frac * (toeX - 270);
                    const ny = crestY + frac * (215 - crestY);
                    return (
                      <line
                        key={idx}
                        x1={nx}
                        y1={ny}
                        x2={nx - 85}
                        y2={ny + 28}
                        stroke={successHex}
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    );
                  })}
                  <text
                    x={278}
                    y={crestY + 12}
                    fill={successHex}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                  >
                    {params.soilNailCount}× Soil Nails
                  </text>
                </g>
              )}

              {/* Slope Angle Callout */}
              <path
                d={`M 330,${crestY + 40} A 45,45 0 0,1 355,${crestY + 56}`}
                fill="none"
                stroke={tertiaryHex}
                strokeWidth="1.5"
              />
              <text
                x="364"
                y={crestY + 44}
                fill={tertiaryHex}
                fontFamily="JetBrains Mono, monospace"
                fontSize="11"
              >
                β = {params.slopeBatterDeg.toFixed(1)}° ({slopeRatioH.toFixed(1)}H:1V)
              </text>

              {/* Stratum Labels */}
              <text x="58" y={crestY + 26} fill={primaryHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                L1: Sandy Silt Fill (H = 5.5 m)
              </text>
              <text x="58" y="235" fill={tertiaryHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                L2: Stiff Silty Clay (H = 6.0 m)
              </text>
              <text x="58" y="330" fill={successHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                L3: Weathered Basalt Bedrock (Rigid Base)
              </text>

              {/* Elevation Axis */}
              <line x1="28" y1={crestY} x2="28" y2="365" stroke={axisStroke} strokeWidth="1" />
              <text x="4" y={crestY + 5} fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                +{(4 + params.slopeHeight).toFixed(0)}m
              </text>
              <text x="6" y="220" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                +4m
              </text>
              <text x="6" y="365" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                -10m
              </text>
            </svg>
          </div>

          {/* Borehole & Layer Table */}
          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
            <div className="px-gutter-md py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
              <span className="font-title text-[14px] font-semibold">
                Stratigraphic Horizons &amp; Borehole Correlation
              </span>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Datum: MSL +0.0 m
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
                    <th className="px-gutter-md py-gutter-xs font-medium">Layer ID</th>
                    <th className="px-gutter-md py-gutter-xs font-medium">USCS Class</th>
                    <th className="px-gutter-md py-gutter-xs font-medium">Top Elev. (m)</th>
                    <th className="px-gutter-md py-gutter-xs font-medium">SPT N60</th>
                    <th className="px-gutter-md py-gutter-xs font-medium">Base Boundary</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-[12px] divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                  {params.layers.map((layer) => {
                    const active = layer.id === selectedLayerId;
                    const textTone =
                      layer.id === 'l1'
                        ? 'text-light-primary dark:text-dark-primary'
                        : layer.id === 'l2'
                          ? 'text-light-tertiary dark:text-dark-tertiary'
                          : 'text-light-success dark:text-dark-success';
                    return (
                      <tr
                        key={layer.id}
                        onClick={() => setSelectedLayerId(layer.id)}
                        className={`cursor-pointer transition-colors ${
                          active
                            ? 'bg-light-surface-container dark:bg-dark-surface-container'
                            : 'hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60'
                        }`}
                      >
                        <td className={`px-gutter-md py-gutter-xs font-medium ${textTone}`}>
                          {layer.code} · {layer.name}
                        </td>
                        <td className="px-gutter-md py-gutter-xs">{layer.uscs}</td>
                        <td className="px-gutter-md py-gutter-xs">+{layer.topElev.toFixed(1)} m</td>
                        <td className="px-gutter-md py-gutter-xs">{layer.sptN60}</td>
                        <td className="px-gutter-md py-gutter-xs">{layer.dipLabel}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Right Inspector */}
        <aside className="xl:col-span-3 bg-light-surface-container-low dark:bg-dark-surface-container-low border-t xl:border-t-0 xl:border-l border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1 pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
              Inspector · Slope &amp; {selectedLayer.code} ({selectedLayer.name})
            </span>
            <h2 className="font-headline text-[16px] font-semibold">Geometry &amp; Boundary Editor</h2>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <SliderRow
              label="Slope Height (H)"
              valueDisplay={`${params.slopeHeight.toFixed(2)} m`}
              value={params.slopeHeight}
              min={4.5}
              max={12.0}
              step={0.1}
              onChange={(slopeHeight) => onChangeParams({ ...params, slopeHeight })}
            />
            <SliderRow
              label="Slope Batter (β)"
              valueDisplay={`${params.slopeBatterDeg.toFixed(1)}°`}
              value={params.slopeBatterDeg}
              min={20}
              max={55}
              step={0.1}
              onChange={(slopeBatterDeg) => onChangeParams({ ...params, slopeBatterDeg })}
            />
            <SliderRow
              label="Crest Water Depth"
              valueDisplay={`${params.crestWaterDepth.toFixed(2)} m`}
              value={params.crestWaterDepth}
              min={0.5}
              max={6.5}
              step={0.1}
              onChange={(crestWaterDepth) => onChangeParams({ ...params, crestWaterDepth })}
            />
            <SliderRow
              label="Mesh Target Size"
              valueDisplay={`${params.meshTargetSize.toFixed(2)} m (Tri-6)`}
              value={params.meshTargetSize}
              min={0.25}
              max={1.25}
              step={0.05}
              onChange={(meshTargetSize) => onChangeParams({ ...params, meshTargetSize })}
            />
          </div>

          <div className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2 text-[12px]">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Boundary Conditions
            </span>
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Lateral Sides (X=0, 42)
              </span>
              <span className="font-mono text-[11px]">Roller (Ux=0)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Bedrock Base (Z=-10)
              </span>
              <span className="font-mono text-[11px]">Pinned (Ux, Uy=0)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Seepage Toe Drain
              </span>
              <button
                type="button"
                onClick={() => onChangeParams({ ...params, toeDrainActive: !params.toeDrainActive })}
                className={`font-mono text-[11px] underline underline-offset-2 cursor-pointer ${
                  params.toeDrainActive
                    ? 'text-light-success dark:text-dark-success'
                    : 'text-light-primary dark:text-dark-primary'
                }`}
              >
                {params.toeDrainActive ? 'Active (h = +2.5m)' : 'Off (h = +4.0m)'}
              </button>
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => onChangeParams({ ...DEFAULT_GEOTECH_PARAMS, layers: DEFAULT_GEOTECH_PARAMS.layers.map((l) => ({ ...l })) })}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Geometry</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeStage(2)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              <span>Next: Soil &amp; Pore Pressure</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </main>
    );
  }

  // Stage 2: Soil & Pore Pressure
  if (stage === 2) {
    const phiRad = (selectedLayer.frictionAngle * Math.PI) / 180;
    const c = selectedLayer.cohesion;
    const tauAt120 = c + 120 * Math.tan(phiRad);
    const tauAt75 = c + 75 * Math.tan(phiRad);
    const pctDrop = Math.round(((tauAt120 - tauAt75) / Math.max(1, tauAt120)) * 100);

    // SVG mapping for Mohr-Coulomb (sigma' 0..320 kPa -> x 40..395; tau 0..240 kPa -> y 220..25)
    const mapX = (sig: number) => 40 + (sig / 320) * 355;
    const mapY = (tau: number) => 220 - Math.min(235, tau) * (195 / 240);
    const envEndTau = c + 320 * Math.tan(phiRad);
    const hoverSigma = mohrHoverX !== null ? Math.max(0, Math.min(320, mohrHoverX)) : null;
    const hoverTau = hoverSigma !== null ? c + hoverSigma * Math.tan(phiRad) : null;

    return (
      <main className="flex-1 p-gutter-lg sm:p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl">
        <section className="xl:col-span-7 flex flex-col gap-gutter-lg min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
                Constitutive Soil &amp; Seepage Parameters
              </h1>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Effective-stress Mohr-Coulomb shear strength (c′, φ′), unit weight γ, and hydraulic conductivity k
              </p>
            </div>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Effective Stress (CD)
            </span>
          </div>

          {/* Soil Layer Table */}
          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
                    <th className="px-gutter-md py-gutter-sm font-medium">Stratum</th>
                    <th className="px-gutter-md py-gutter-sm font-medium">γ<sub>sat</sub> (kN/m³)</th>
                    <th className="px-gutter-md py-gutter-sm font-medium">c′ (kPa)</th>
                    <th className="px-gutter-md py-gutter-sm font-medium">φ′ (°)</th>
                    <th className="px-gutter-md py-gutter-sm font-medium">E<sub>ref</sub> (MPa)</th>
                    <th className="px-gutter-md py-gutter-sm font-medium">k<sub>x</sub> (m/s)</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-[12px] divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                  {params.layers.map((layer) => {
                    const active = layer.id === selectedLayerId;
                    const textTone =
                      layer.id === 'l1'
                        ? 'text-light-primary dark:text-dark-primary'
                        : layer.id === 'l2'
                          ? 'text-light-tertiary dark:text-dark-tertiary'
                          : 'text-light-success dark:text-dark-success';
                    return (
                      <tr
                        key={layer.id}
                        onClick={() => setSelectedLayerId(layer.id)}
                        className={`cursor-pointer transition-colors ${
                          active
                            ? 'bg-light-surface-container dark:bg-dark-surface-container'
                            : 'hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60'
                        }`}
                      >
                        <td className={`px-gutter-md py-gutter-sm font-medium ${textTone}`}>
                          {layer.code} · {layer.name}
                        </td>
                        <td className="px-gutter-md py-gutter-sm">{layer.gammaSat.toFixed(1)}</td>
                        <td className="px-gutter-md py-gutter-sm">{layer.cohesion.toFixed(1)}</td>
                        <td className="px-gutter-md py-gutter-sm">{layer.frictionAngle.toFixed(1)}°</td>
                        <td className="px-gutter-md py-gutter-sm">{layer.eRef.toFixed(1)}</td>
                        <td className="px-gutter-md py-gutter-sm">{layer.kx}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Stratum Shear Strength Editor */}
          <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-title text-[14px] font-semibold">
                Edit Strength Parameters — {selectedLayer.code} · {selectedLayer.name}
              </span>
              <span className="font-mono text-[11px] text-light-tertiary dark:text-dark-tertiary">
                Updates FoS Live
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <SliderRow
                label="Cohesion (c′)"
                valueDisplay={`${selectedLayer.cohesion.toFixed(1)} kPa`}
                value={selectedLayer.cohesion}
                min={0}
                max={selectedLayer.id === 'l3' ? 300 : 60}
                step={0.5}
                onChange={(cohesion) => updateLayer(selectedLayer.id, { cohesion })}
              />
              <SliderRow
                label="Friction Angle (φ′)"
                valueDisplay={`${selectedLayer.frictionAngle.toFixed(1)}°`}
                value={selectedLayer.frictionAngle}
                min={10}
                max={48}
                step={0.5}
                onChange={(frictionAngle) => updateLayer(selectedLayer.id, { frictionAngle })}
              />
              <SliderRow
                label="Unit Weight (γsat)"
                valueDisplay={`${selectedLayer.gammaSat.toFixed(1)} kN/m³`}
                value={selectedLayer.gammaSat}
                min={15}
                max={27}
                step={0.2}
                onChange={(gammaSat) => updateLayer(selectedLayer.id, { gammaSat })}
              />
            </div>
          </div>

          {/* Pore Pressure & Surcharge Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-title text-[14px] font-semibold">Pore Water Pressure Model</span>
                <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
                  Phreatic + r_u
                </span>
              </div>
              <ReadoutRow label="Unit Weight of Water (γw)" value="9.81 kN/m³" />
              <SliderRow
                label="Excess Pore Ratio (ru)"
                valueDisplay={params.ru.toFixed(2)}
                value={params.ru}
                min={0}
                max={0.45}
                step={0.01}
                onChange={(ru) => onChangeParams({ ...params, ru })}
              />
              <ReadoutRow
                label="Peak Hydrostatic uw"
                value={`${result.peakUw.toFixed(1)} kPa`}
                valueClass="text-light-primary dark:text-dark-primary"
              />
            </div>

            <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-title text-[14px] font-semibold">Surface Surcharge &amp; Seismic</span>
                <span className="font-mono text-[11px] text-light-tertiary dark:text-dark-tertiary">
                  Active Load
                </span>
              </div>
              <SliderRow
                label="Crest Highway Surcharge (q)"
                valueDisplay={`${params.surchargeQ.toFixed(1)} kPa`}
                value={params.surchargeQ}
                min={0}
                max={80}
                step={1}
                onChange={(surchargeQ) => onChangeParams({ ...params, surchargeQ })}
                accentClass="text-light-tertiary dark:text-dark-tertiary"
              />
              <SliderRow
                label="Pseudo-Static kh"
                valueDisplay={`${params.seismicKh.toFixed(2)} g`}
                value={params.seismicKh}
                min={0}
                max={0.2}
                step={0.01}
                onChange={(seismicKh) => onChangeParams({ ...params, seismicKh })}
              />
              <ReadoutRow label="Load Extent (X)" value="2.0 to 12.0 m" />
            </div>
          </div>
        </section>

        {/* Right: Mohr-Coulomb Failure Envelope */}
        <aside className="xl:col-span-5 p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm gap-2">
            <div>
              <span className="font-mono text-[11px] text-light-tertiary dark:text-dark-tertiary">
                Stratum {selectedLayer.code} · {selectedLayer.name}
              </span>
              <h2 className="font-headline text-[16px] font-semibold">
                Mohr-Coulomb Envelope (τ vs. σ′)
              </h2>
            </div>
            <span className="font-mono text-[11px] tabular-nums shrink-0">
              c′={c.toFixed(0)} · φ′={selectedLayer.frictionAngle.toFixed(0)}°
            </span>
          </div>

          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-md">
            <svg
              viewBox="0 0 420 260"
              className="w-full h-auto cursor-crosshair"
              role="img"
              aria-label="Mohr-Coulomb failure envelope and effective stress Mohr circles"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const svgX = ((e.clientX - rect.left) / rect.width) * 420;
                const sigma = ((svgX - 40) / 355) * 320;
                setMohrHoverX(Math.max(0, Math.min(320, sigma)));
              }}
              onMouseLeave={() => setMohrHoverX(null)}
            >
              <line x1="40" y1="220" x2="395" y2="220" stroke={axisStroke} strokeWidth="1.5" />
              <line x1="40" y1="220" x2="40" y2="25" stroke={axisStroke} strokeWidth="1.5" />
              <text x="340" y="242" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="11">
                σ′ (kPa)
              </text>
              <text x="12" y="22" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="11">
                τ (kPa)
              </text>

              {/* Failure Envelope */}
              <line
                x1={mapX(0)}
                y1={mapY(c)}
                x2={mapX(320)}
                y2={mapY(envEndTau)}
                stroke={tertiaryHex}
                strokeWidth="2.5"
              />
              <text x="145" y={Math.max(40, mapY(c + 160 * Math.tan(phiRad)) - 12)} fill={tertiaryHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                τf = {c.toFixed(0)} + σ′ tan({selectedLayer.frictionAngle.toFixed(0)}°)
              </text>

              {/* Mohr Circles */}
              <path
                d={`M ${mapX(50)},220 A ${((160 - 50) / 2) * (355 / 320)},${((160 - 50) / 2) * (355 / 320)} 0 0,1 ${mapX(160)},220`}
                fill={primaryHex}
                fillOpacity="0.14"
                stroke={primaryHex}
                strokeWidth="2"
              />
              <path
                d={`M ${mapX(100)},220 A ${((265 - 100) / 2) * (355 / 320)},${((265 - 100) / 2) * (355 / 320)} 0 0,1 ${mapX(265)},220`}
                fill={successHex}
                fillOpacity="0.12"
                stroke={successHex}
                strokeWidth="2"
              />

              <circle cx={mapX(0)} cy={mapY(c)} r="3.5" fill={tertiaryHex} />
              <text x="48" y={Math.min(212, mapY(c) + 12)} fill={tertiaryHex} fontFamily="JetBrains Mono, monospace" fontSize="10">
                c′ = {c.toFixed(0)} kPa
              </text>
              <text x={mapX(50) - 8} y="236" fill={primaryHex} fontFamily="JetBrains Mono, monospace" fontSize="10">50</text>
              <text x={mapX(160) - 10} y="236" fill={primaryHex} fontFamily="JetBrains Mono, monospace" fontSize="10">160</text>
              <text x={mapX(265) - 10} y="236" fill={successHex} fontFamily="JetBrains Mono, monospace" fontSize="10">265</text>

              {/* Crosshair Probe */}
              {hoverSigma !== null && hoverTau !== null && (
                <g>
                  <line
                    x1={mapX(hoverSigma)}
                    y1="25"
                    x2={mapX(hoverSigma)}
                    y2="220"
                    stroke={primaryHex}
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <circle cx={mapX(hoverSigma)} cy={mapY(hoverTau)} r="4" fill={primaryHex} />
                  <rect
                    x={Math.min(255, mapX(hoverSigma) + 8)}
                    y="28"
                    width="136"
                    height="36"
                    rx="4"
                    fill={isDark ? '#060E20' : '#FFFFFF'}
                    stroke={primaryHex}
                    strokeWidth="1"
                  />
                  <text
                    x={Math.min(263, mapX(hoverSigma) + 16)}
                    y="43"
                    fill={surfaceStroke}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                  >
                    σ′ = {hoverSigma.toFixed(0)} kPa
                  </text>
                  <text
                    x={Math.min(263, mapX(hoverSigma) + 16)}
                    y="57"
                    fill={tertiaryHex}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                  >
                    τf = {hoverTau.toFixed(1)} kPa
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Derived Shear Resistance
            </span>
            <div className="flex items-center justify-between text-[12px]">
              <span>At σ′v = 120 kPa</span>
              <span className="font-mono text-light-success dark:text-dark-success tabular-nums">
                τf = {tauAt120.toFixed(1)} kPa
              </span>
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <span>With uw = 45 kPa (σ′v = 75 kPa)</span>
              <span className="font-mono text-light-tertiary dark:text-dark-tertiary tabular-nums">
                τf = {tauAt75.toFixed(1)} kPa (−{pctDrop}%)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeStage(3)}
            className="mt-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 cursor-pointer"
          >
            <span>Next: Solver &amp; Diagnostics</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </main>
    );
  }

  // Stage 3: Solver & Diagnostics
  if (stage === 3) {
    const maxDisp = Math.max(40, ...result.srfCurve.map((p) => p.dispMm));
    const minSrf = result.srfCurve[0]?.srf ?? 1.0;
    const maxSrf = result.srfCurve[result.srfCurve.length - 1]?.srf ?? 1.4;
    const pointsStr = result.srfCurve
      .map((p) => {
        const x = 55 + ((p.srf - minSrf) / Math.max(0.05, maxSrf - minSrf)) * 480;
        const y = 152 - (p.dispMm / maxDisp) * 116;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    const lastPt = result.srfCurve[result.srfCurve.length - 1];
    const critX = 535;
    const critY = 152 - ((lastPt?.dispMm ?? 38) / maxDisp) * 116;

    return (
      <main className="flex-1 p-gutter-lg sm:p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl">
        <section className="xl:col-span-8 flex flex-col gap-gutter-lg min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
                Geotech Solver (demonstration) — Bishop Simplified
              </h1>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Limit Equilibrium Method (24 slices, 400-center grid). No FEM/SSR calculation is performed — see derived estimate below.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunSolver}
              disabled={isRunning}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium shrink-0 hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{isRunning ? 'Solving...' : 'Re-Run Stability Solver'}</span>
            </button>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Bishop FoS
              </span>
              <div
                className={`font-mono text-[22px] font-bold tabular-nums mt-1 ${
                  result.bishopFos >= 1.3
                    ? 'text-light-success dark:text-dark-success'
                    : 'text-light-error dark:text-dark-error'
                }`}
              >
                {result.bishopFos.toFixed(2)}
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Target Min: 1.30
              </span>
            </div>
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                SSR Estimate (derived from Bishop FoS)
              </span>
              <div className="font-mono text-[22px] font-bold text-light-primary dark:text-dark-primary tabular-nums mt-1">
                {result.femSsr.toFixed(2)}
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Not a FEM result — FoS − 0.03
              </span>
            </div>
            <div className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Moment Residual
              </span>
              <div className="font-mono text-[22px] font-bold text-light-success dark:text-dark-success tabular-nums mt-1">
                {result.momentResidual.toExponential(1)}
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {result.iterations} Iterations · {result.runtimeSec.toFixed(2)} s
              </span>
            </div>
          </div>

          {/* Convergence Chart + Solver Log */}
          <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-title text-[14px] font-semibold">
                Illustrative SRF Curve (analytical shape — no FEM run)
              </span>
              <span className="font-mono text-[12px] text-light-success dark:text-dark-success tabular-nums">
                Estimated SRF = {result.femSsr.toFixed(2)} (derived)
              </span>
            </div>
            <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-md">
              <svg
                viewBox="0 0 640 190"
                className="w-full h-auto"
                role="img"
                aria-label="Illustrative strength reduction curve (not a FEM result)"
              >
                <line x1="55" y1="155" x2="600" y2="155" stroke={axisStroke} strokeWidth="1" />
                <line x1="55" y1="155" x2="55" y2="20" stroke={axisStroke} strokeWidth="1" />
                <polyline points={pointsStr} fill="none" stroke={primaryHex} strokeWidth="2.5" />
                <line
                  x1={critX}
                  y1="20"
                  x2={critX}
                  y2="155"
                  stroke={successHex}
                  strokeWidth="1.5"
                  strokeDasharray="5 3"
                />
                <circle cx={critX} cy={critY} r="4.5" fill={successHex} />
                <text x="430" y="30" fill={successHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                  Estimated SRF = {result.femSsr.toFixed(2)}
                </text>
                <text x="546" y="172" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                  SRF
                </text>
                <text x="10" y="25" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                  δmax
                </text>
                <text x="50" y="172" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                  {minSrf.toFixed(2)}
                </text>
                <text x="285" y="172" fill={axisStroke} fontFamily="JetBrains Mono, monospace" fontSize="10">
                  {((minSrf + maxSrf) / 2).toFixed(2)}
                </text>
                <text x="518" y="172" fill={successHex} fontFamily="JetBrains Mono, monospace" fontSize="10">
                  {result.femSsr.toFixed(2)}
                </text>
              </svg>
            </div>

            <div className="p-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] flex flex-col gap-1.5 tabular-nums">
              {solverStep >= 1 && (
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Note: no seepage Laplace field is solved in this demonstration module.
                </div>
              )}
              {solverStep >= 2 && (
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  [00.28s] Bishop Simplified grid search: 400 trial centers evaluated, min FoS ={' '}
                  {result.bishopFos.toFixed(2)}
                </div>
              )}
              {solverStep >= 3 && (
                <div className="text-light-success dark:text-dark-success">
                  [{result.runtimeSec.toFixed(2)}s] Derived SSR estimate (no FEM run) · Estimated SRF ={' '}
                  {result.femSsr.toFixed(2)} · δ_max = {result.deltaMaxMm.toFixed(1)} mm
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right: Validation Checklist & Analytical Summary */}
        <aside className="xl:col-span-4 flex flex-col gap-gutter-lg">
          <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md">
            <h2 className="font-headline text-[16px] font-semibold">Geotechnical Validation Checks</h2>
            <div className="flex flex-col gap-gutter-sm">
              {result.validation.map((check) => (
                <div
                  key={check.label}
                  className="flex items-center justify-between gap-2 p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container"
                >
                  <span className="font-body text-[12px]">{check.label}</span>
                  <span
                    className={`font-mono text-[11px] font-medium shrink-0 ${
                      check.status === 'PASS'
                        ? 'text-light-success dark:text-dark-success'
                        : check.status === 'WARN'
                          ? 'text-light-tertiary dark:text-dark-tertiary'
                          : 'text-light-error dark:text-dark-error'
                    }`}
                  >
                    {check.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>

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
              The critical slip surface governs through{' '}
              <strong className="text-light-on-surface dark:text-dark-on-surface font-medium">
                {result.governingLayer}
              </strong>
              , where peak pore water pressure ({result.peakUw.toFixed(1)} kPa) lowers effective normal
              stress σ′.{' '}
              {params.soilNailCount > 0 || params.hasSheetPile || params.toeDrainActive
                ? 'Active reinforcement and drainage raise shear margin against circular failure.'
                : 'Adding soil nails or a toe drain can raise FoS above the 1.50 permanent code target.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onChangeStage(4)}
            className="mt-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 cursor-pointer"
          >
            <span>Next: Slip Surface &amp; Stress</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </main>
    );
  }

  // Stage 4: Slip Surface & Stress
  if (stage === 4) {
    const activeSlice =
      result.slices.find((s) => s.index === selectedSliceIdx) ?? result.slices[10];
    const gradStops =
      stressField === 'effective'
        ? [primaryHex, tertiaryHex, errorHex]
        : stressField === 'pore'
          ? [isDark ? '#0EA5E9' : '#BAE6FD', isDark ? '#38BDF8' : '#0284C7', isDark ? '#1D4ED8' : '#1E3A8A']
          : [successHex, tertiaryHex, errorHex];
    const legendLabel =
      stressField === 'effective'
        ? `σ′v (kPa): 0 → ${Math.round(result.peakUw * 2.85)} kPa`
        : stressField === 'pore'
          ? `uw (kPa): 0 → ${result.peakUw.toFixed(1)} kPa`
          : `Shear Strain εs: 0.0% → ${(result.deltaMaxMm / 12).toFixed(1)}%`;

    return (
      <main className="flex-1 p-gutter-lg sm:p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl">
        <section className="xl:col-span-8 flex flex-col gap-gutter-lg min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
                Critical Slip Surface &amp; Effective Stress Field
              </h1>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Bishop Simplified critical arc (FoS = {result.bishopFos.toFixed(2)}) — schematic stress field
              </p>
            </div>
            <div className="flex items-center gap-gutter-xs">
              {(
                [
                  { id: 'effective', label: "Slip Arc + σ′v" },
                  { id: 'pore', label: 'Pore uw' },
                  { id: 'shear', label: 'Shear Strain' },
                ] as { id: StressLayer; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStressField(tab.id)}
                  className={`px-gutter-sm py-1 rounded text-[12px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    stressField === tab.id
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-md flex flex-col gap-gutter-md">
            <svg
              viewBox="0 0 740 360"
              className="w-full h-auto"
              role="img"
              aria-label="Critical circular slip surface with vertical slices and stress contour"
            >
              <defs>
                <linearGradient id="stressFieldDynamic" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={gradStops[0]} stopOpacity="0.16" />
                  <stop offset="55%" stopColor={gradStops[1]} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={gradStops[2]} stopOpacity="0.4" />
                </linearGradient>
              </defs>
              <polygon
                points="40,85 260,85 450,210 700,210 700,320 40,320"
                fill="url(#stressFieldDynamic)"
                stroke={surfaceStroke}
                strokeWidth="2"
              />
              <line x1="40" y1="175" x2="700" y2="235" stroke={axisStroke} strokeWidth="1" strokeDasharray="4 4" />
              <path
                d="M 40,125 Q 240,138 445,210 L 700,218"
                fill="none"
                stroke={waterHex}
                strokeWidth="2"
                strokeDasharray="6 3"
              />
              <circle cx="385" cy="40" r="4" fill={errorHex} />
              <line x1="385" y1="40" x2="185" y2="85" stroke={errorHex} strokeWidth="1" strokeDasharray="3 3" />
              <line x1="385" y1="40" x2="455" y2="210" stroke={errorHex} strokeWidth="1" strokeDasharray="3 3" />
              <text x="395" y="44" fill={errorHex} fontFamily="JetBrains Mono, monospace" fontSize="11">
                Center ({result.criticalCenter.x}, {result.criticalCenter.z}) · R = {result.criticalRadiusM} m
              </text>

              <path
                d="M 185,85 A 205,205 0 0,0 455,210"
                fill={errorHex}
                fillOpacity="0.16"
                stroke={errorHex}
                strokeWidth="3"
              />

              {/* Interactive vertical slices */}
              {[215, 245, 275, 305, 335, 365, 395, 425].map((sx, idx) => {
                const sliceNum = idx * 3 + 2;
                const bottomYs = [148, 182, 205, 220, 228, 231, 228, 220];
                const topYs = [85, 85, 95, 115, 135, 155, 175, 194];
                const active = Math.abs(selectedSliceIdx - sliceNum) <= 1;
                return (
                  <g
                    key={sx}
                    className="cursor-pointer"
                    onClick={() => setSelectedSliceIdx(sliceNum)}
                  >
                    <line
                      x1={sx}
                      y1={topYs[idx]}
                      x2={sx}
                      y2={bottomYs[idx]}
                      stroke={active ? successHex : surfaceStroke}
                      strokeOpacity={active ? 1 : 0.45}
                      strokeWidth={active ? 2.5 : 1.2}
                    />
                  </g>
                );
              })}

              <rect
                x="255"
                y="138"
                width="124"
                height="26"
                rx="4"
                fill={isDark ? '#060E20' : '#FFFFFF'}
                stroke={result.bishopFos >= 1.3 ? successHex : errorHex}
              />
              <text
                x="268"
                y="155"
                fill={result.bishopFos >= 1.3 ? successHex : errorHex}
                fontFamily="JetBrains Mono, monospace"
                fontSize="12"
              >
                FoS = {result.bishopFos.toFixed(2)}
              </text>
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <div
                  className="w-36 h-3 rounded"
                  style={{
                    background: `linear-gradient(90deg, ${gradStops[0]}, ${gradStops[1]}, ${gradStops[2]})`,
                  }}
                />
                <span className="font-mono text-[11px] tabular-nums">{legendLabel}</span>
              </div>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Slice #{String(activeSlice.index).padStart(2, '0')}: τmob = {activeSlice.tauMob.toFixed(1)} kPa
              </span>
            </div>
          </div>
        </section>

        <aside className="xl:col-span-4 flex flex-col gap-gutter-lg">
          <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-[16px] font-semibold">Slice Equilibrium Summary</h2>
            <ReadoutRow label="Total Sliding Weight (ΣW)" value={`${result.totalWeight.toLocaleString()} kN/m`} />
            <ReadoutRow
              label="Resisting Moment (MR)"
              value={`${result.resistingMoment.toLocaleString()} kN·m/m`}
              valueClass="text-light-success dark:text-dark-success"
            />
            <ReadoutRow
              label="Driving Moment (MD)"
              value={`${result.drivingMoment.toLocaleString()} kN·m/m`}
              valueClass="text-light-tertiary dark:text-dark-tertiary"
            />
            <ReadoutRow label="Max Pore Force (uw·b)" value={`${result.maxPoreForce.toFixed(1)} kN/m`} />
          </div>

          <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
            <h3 className="font-title text-[14px] font-semibold">Critical Slices (Click to Inspect)</h3>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
                  <th className="py-gutter-xs font-medium">Slice</th>
                  <th className="py-gutter-xs font-medium">W (kN/m)</th>
                  <th className="py-gutter-xs font-medium">σ′n (kPa)</th>
                  <th className="py-gutter-xs font-medium">uw (kPa)</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[12px] divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                {[5, 10, 15, 19].map((i) => {
                  const sl = result.slices[i];
                  if (!sl) return null;
                  const active = sl.index === selectedSliceIdx;
                  return (
                    <tr
                      key={sl.index}
                      onClick={() => setSelectedSliceIdx(sl.index)}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary' : ''
                      }`}
                    >
                      <td className="py-1.5">#{String(sl.index).padStart(2, '0')}</td>
                      <td>{sl.weight.toFixed(1)}</td>
                      <td>{sl.sigmaN.toFixed(1)}</td>
                      <td>{sl.uw.toFixed(1)}</td>
                    </tr>
                  );
                })}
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
  const baseFos = scenarioResults[0]?.res.bishopFos || 1.42;

  return (
    <main className="flex-1 p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-[20px] leading-[26px] font-semibold">
            Geotechnical Experiment Comparison — Cut-Slope Mitigation
          </h1>
          <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Click any scenario card to load its parameters into the active workbench, or save your current run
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
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium hover:border-light-primary dark:hover:border-dark-primary cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4" />
            <span>{justSaved ? 'Saved!' : 'Save to Projects'}</span>
          </button>
          <button
            type="button"
            onClick={handleLoadScenarioToCompare}
            className="px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-medium hover:opacity-90 cursor-pointer"
          >
            Compare Current Run
          </button>
        </div>
      </div>

      {/* 3 Scenario Cards */}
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
          const deltaPct = ((res.bishopFos - baseFos) / baseFos) * 100;
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => onChangeParams({ ...scenario.params, layers: scenario.params.layers.map((l) => ({ ...l })) })}
              className={`text-left p-gutter-lg rounded border ${borderTone} bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors flex flex-col gap-1 cursor-pointer`}
            >
              <span className={`font-mono text-[11px] ${textTone}`}>{scenario.code}</span>
              <h2 className="font-headline text-[16px] font-semibold">{scenario.label}</h2>
              <div className={`font-mono text-[20px] font-bold tabular-nums mt-1 ${textTone}`}>
                FoS = {res.bishopFos.toFixed(2)}
              </div>
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {scenario.subtitle}
                {scenario.id !== scenarioResults[0].scenario.id && (
                  <> · {deltaPct >= 0 ? `+${deltaPct.toFixed(1)}%` : `${deltaPct.toFixed(1)}%`}</>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Overlaid Slip Arcs + Delta Matrix */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl">
        <div className="xl:col-span-6 p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-title text-[14px] font-semibold">Overlaid Critical Slip Arcs</span>
            <div className="flex items-center gap-gutter-sm font-mono text-[11px]">
              {scenarioResults.map(({ scenario }, idx) => {
                const active = visibleRuns[scenario.id] !== false;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() =>
                      setVisibleRuns((prev) => ({ ...prev, [scenario.id]: !active }))
                    }
                    className={`underline underline-offset-2 cursor-pointer ${
                      active ? 'opacity-100' : 'opacity-40 line-through'
                    }`}
                  >
                    Run {String.fromCharCode(65 + idx)}
                  </button>
                );
              })}
            </div>
          </div>

          <svg
            viewBox="0 0 520 260"
            className="w-full h-auto"
            role="img"
            aria-label="Overlaid critical slip arcs for compared geotechnical scenarios"
          >
            <polyline points="20,60 180,60 320,165 490,165" fill="none" stroke={surfaceStroke} strokeWidth="2" />
            {visibleRuns[scenarioResults[1]?.scenario.id] !== false && (
              <path d="M 120,60 A 150,150 0 0,0 325,165" fill="none" stroke={errorHex} strokeWidth="2.5" />
            )}
            {visibleRuns[scenarioResults[0]?.scenario.id] !== false && (
              <path
                d="M 140,60 A 135,135 0 0,0 315,165"
                fill="none"
                stroke={primaryHex}
                strokeWidth="2"
                strokeDasharray="5 3"
              />
            )}
            {visibleRuns[scenarioResults[2]?.scenario.id] !== false && (
              <>
                <path d="M 95,60 A 190,190 0 0,0 355,165" fill="none" stroke={successHex} strokeWidth="2" />
                <line x1="215" y1="86" x2="145" y2="108" stroke={successHex} strokeWidth="2.5" />
                <line x1="245" y1="109" x2="175" y2="131" stroke={successHex} strokeWidth="2.5" />
                <line x1="275" y1="132" x2="205" y2="154" stroke={successHex} strokeWidth="2.5" />
              </>
            )}
            {scenarioResults.map(({ res }, idx) => {
              const color = idx === 0 ? primaryHex : idx === 1 ? errorHex : successHex;
              return (
                <text
                  key={idx}
                  x="345"
                  y={55 + idx * 20}
                  fill={color}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                >
                  Run {String.fromCharCode(65 + idx)}: FoS {res.bishopFos.toFixed(2)}
                </text>
              );
            })}
          </svg>
        </div>

        <div className="xl:col-span-6 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-title text-[14px] font-semibold">Quantitative Delta Matrix</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
                  <th className="px-gutter-md py-gutter-sm font-medium">Metric</th>
                  {scenarioResults.map((_, idx) => (
                    <th key={idx} className="px-gutter-md py-gutter-sm font-medium">
                      Run {String.fromCharCode(65 + idx)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-mono text-[12px] divide-y divide-light-outline-variant dark:divide-dark-outline-variant tabular-nums">
                <tr>
                  <td className="px-gutter-md py-gutter-sm">Bishop FoS</td>
                  {scenarioResults.map(({ res, scenario }, idx) => (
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
                      {res.bishopFos.toFixed(2)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-gutter-md py-gutter-sm">SSR estimate (derived)</td>
                  {scenarioResults.map(({ res, scenario }) => (
                    <td key={scenario.id} className="px-gutter-md py-gutter-sm">
                      {res.femSsr.toFixed(2)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-gutter-md py-gutter-sm">Max δslope</td>
                  {scenarioResults.map(({ res, scenario }) => (
                    <td key={scenario.id} className="px-gutter-md py-gutter-sm">
                      {res.deltaMaxMm.toFixed(1)} mm
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-gutter-md py-gutter-sm">Peak uw</td>
                  {scenarioResults.map(({ res, scenario }) => (
                    <td key={scenario.id} className="px-gutter-md py-gutter-sm">
                      {res.peakUw.toFixed(1)} kPa
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-gutter-md py-gutter-sm">Code Target (1.50)</td>
                  {scenarioResults.map(({ res, scenario }) => (
                    <td
                      key={scenario.id}
                      className={`px-gutter-md py-gutter-sm ${
                        res.bishopFos >= 1.5
                          ? 'text-light-success dark:text-dark-success'
                          : 'text-light-tertiary dark:text-dark-tertiary'
                      }`}
                    >
                      {res.bishopFos >= 1.5 ? 'PASS' : 'BELOW'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
};

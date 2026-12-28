import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Layers,
  Mountain,
  Play,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { StatusBadge } from '../Badges';

type GeotechStage = 'stratigraphy' | 'soil' | 'solver' | 'slip' | 'compare';
type OverlayMode = 'effective' | 'pore' | 'shear';

interface Stratum {
  id: string;
  name: string;
  uscs: string;
  topElev: number;
  spt: string;
  boundary: string;
  gammaSat: number;
  cohesion: number;
  phiDeg: number;
  eRef: number;
  kx: string;
}

const INITIAL_STRATA: Stratum[] = [
  {
    id: 'L1',
    name: 'L1 · Sandy Silt',
    uscs: 'ML / SM',
    topElev: 12.0,
    spt: '14 blows',
    boundary: 'Dip 0.0°',
    gammaSat: 19.2,
    cohesion: 6.0,
    phiDeg: 29.5,
    eRef: 24.0,
    kx: '1.4e-5',
  },
  {
    id: 'L2',
    name: 'L2 · Silty Clay',
    uscs: 'CL',
    topElev: 6.5,
    spt: '22 blows',
    boundary: 'Dip 1.8° E',
    gammaSat: 18.6,
    cohesion: 18.0,
    phiDeg: 24.0,
    eRef: 16.5,
    kx: '3.2e-8',
  },
  {
    id: 'L3',
    name: 'L3 · Basalt Rock',
    uscs: 'R3 (Weathered)',
    topElev: 0.5,
    spt: '>50 (Refusal)',
    boundary: 'Fixed (Ux, Uy)',
    gammaSat: 24.8,
    cohesion: 220.0,
    phiDeg: 41.0,
    eRef: 850.0,
    kx: '5.0e-9',
  },
];

const STAGES: Array<{ id: GeotechStage; label: string }> = [
  { id: 'stratigraphy', label: '1. Stratigraphy & Geometry' },
  { id: 'soil', label: '2. Soil & Pore Pressure' },
  { id: 'solver', label: '3. Solver & Diagnostics' },
  { id: 'slip', label: '4. Slip Surface & Stress' },
  { id: 'compare', label: '5. Compare' },
];

function computeGeotechResult(params: {
  slopeHeight: number;
  slopeBatterDeg: number;
  crestWaterDepth: number;
  ru: number;
  surchargeKpa: number;
  kh: number;
  soilNails: number;
  toeDrain: boolean;
  l2Cohesion: number;
  l2PhiDeg: number;
  l2Gamma: number;
}) {
  const {
    slopeHeight,
    slopeBatterDeg,
    crestWaterDepth,
    ru,
    surchargeKpa,
    kh,
    soilNails,
    toeDrain,
    l2Cohesion,
    l2PhiDeg,
    l2Gamma,
  } = params;

  const betaRad = (slopeBatterDeg * Math.PI) / 180;
  const phiRad = (l2PhiDeg * Math.PI) / 180;
  const effectiveRu = Math.max(0.02, ru * (toeDrain ? 0.58 : 1.0) + Math.max(0, 2.8 - crestWaterDepth) * 0.04);
  const nailBonusKNm = soilNails * 145;
  const totalSlidingWeight = Math.round(
    1120 + slopeHeight * 38 + surchargeKpa * 3.1 + (slopeBatterDeg - 28) * 14
  );
  const radius = Math.max(9.5, slopeHeight * 1.48);
  const slipLength = radius * (1.18 + (slopeBatterDeg - 30) * 0.008);
  const drivingMoment = Math.round(
    totalSlidingWeight * radius * (Math.sin(betaRad) * 0.85 + kh * 1.35) + surchargeKpa * 42
  );
  const avgNormal = Math.max(25, (totalSlidingWeight / slipLength) * Math.cos(betaRad));
  const peakPoreUw = Math.round(9.81 * Math.max(1.5, slopeHeight + 2.5 - crestWaterDepth) * (toeDrain ? 0.58 : 1.0));
  const avgPoreUw = avgNormal * effectiveRu;
  const shearResistance = Math.max(
    12,
    l2Cohesion + Math.max(5, avgNormal - avgPoreUw) * Math.tan(phiRad)
  );
  const resistingMoment = Math.round(shearResistance * slipLength * radius * 1.16 + nailBonusKNm * radius * 0.42);
  const bishopFos = Number(Math.min(2.6, Math.max(0.55, resistingMoment / Math.max(1, drivingMoment))).toFixed(2));
  const femSsr = Number(Math.max(0.5, bishopFos - 0.03).toFixed(2));
  const maxDispMm = Number(
    Math.min(240, Math.max(9.5, 58 / Math.pow(Math.max(0.75, bishopFos), 1.9))).toFixed(1)
  );

  const slices = [
    { id: '#06', w: Number((totalSlidingWeight * 0.036).toFixed(1)), sigmaN: Number((avgNormal * 0.72).toFixed(1)), uw: Number((peakPoreUw * 0.16).toFixed(1)) },
    { id: '#11', w: Number((totalSlidingWeight * 0.060).toFixed(1)), sigmaN: Number((avgNormal * 1.02).toFixed(1)), uw: Number((peakPoreUw * 0.49).toFixed(1)) },
    { id: '#16', w: Number((totalSlidingWeight * 0.048).toFixed(1)), sigmaN: Number((avgNormal * 0.87).toFixed(1)), uw: Number((peakPoreUw * 0.42).toFixed(1)) },
  ];

  return {
    bishopFos,
    femSsr,
    totalSlidingWeight,
    resistingMoment,
    drivingMoment,
    peakPoreUw,
    maxDispMm,
    maxPoreForce: Number((peakPoreUw * 0.72).toFixed(1)),
    tauAt120: Number((l2Cohesion + 120 * Math.tan(phiRad)).toFixed(1)),
    tauAt75: Number((l2Cohesion + 75 * Math.tan(phiRad)).toFixed(1)),
    slices,
    effectiveRu,
    l2Gamma,
    momentResidual: bishopFos < 0.8 ? '3.8e-4' : '1.4e-7',
  };
}

export function GeotechLabView({
  onAskTutor,
}: {
  onAskTutor: (prompt: string) => void;
}) {
  const [stage, setStage] = useState<GeotechStage>('stratigraphy');
  const [strata, setStrata] = useState<Stratum[]>(INITIAL_STRATA);
  const [activeTool, setActiveTool] = useState('stratum');
  const [slopeHeight, setSlopeHeight] = useState(8.0);
  const [slopeBatterDeg, setSlopeBatterDeg] = useState(33.7);
  const [crestWaterDepth, setCrestWaterDepth] = useState(2.6);
  const [ru, setRu] = useState(0.12);
  const [surchargeKpa, setSurchargeKpa] = useState(25.0);
  const [kh, setKh] = useState(0.05);
  const [soilNails, setSoilNails] = useState(0);
  const [toeDrain, setToeDrain] = useState(false);
  const [overlay, setOverlay] = useState<OverlayMode>('effective');
  const [solving, setSolving] = useState(false);
  const [runCount, setRunCount] = useState(6);

  const l2 = strata[1];

  const result = useMemo(
    () =>
      computeGeotechResult({
        slopeHeight,
        slopeBatterDeg,
        crestWaterDepth,
        ru,
        surchargeKpa,
        kh,
        soilNails,
        toeDrain,
        l2Cohesion: l2.cohesion,
        l2PhiDeg: l2.phiDeg,
        l2Gamma: l2.gammaSat,
      }),
    [slopeHeight, slopeBatterDeg, crestWaterDepth, ru, surchargeKpa, kh, soilNails, toeDrain, l2]
  );

  const compareRuns = useMemo(() => {
    const base = computeGeotechResult({
      slopeHeight,
      slopeBatterDeg,
      crestWaterDepth: 2.6,
      ru: 0.12,
      surchargeKpa: 25,
      kh: 0.05,
      soilNails: 0,
      toeDrain: false,
      l2Cohesion: l2.cohesion,
      l2PhiDeg: l2.phiDeg,
      l2Gamma: l2.gammaSat,
    });
    const storm = computeGeotechResult({
      slopeHeight,
      slopeBatterDeg,
      crestWaterDepth: 0.8,
      ru: 0.34,
      surchargeKpa: 45,
      kh: 0.08,
      soilNails: 0,
      toeDrain: false,
      l2Cohesion: l2.cohesion,
      l2PhiDeg: l2.phiDeg,
      l2Gamma: l2.gammaSat,
    });
    const mitigated = computeGeotechResult({
      slopeHeight,
      slopeBatterDeg,
      crestWaterDepth: 3.4,
      ru: 0.08,
      surchargeKpa: 25,
      kh: 0.05,
      soilNails: 3,
      toeDrain: true,
      l2Cohesion: l2.cohesion,
      l2PhiDeg: l2.phiDeg,
      l2Gamma: l2.gammaSat,
    });
    return { base, storm, mitigated };
  }, [slopeHeight, slopeBatterDeg, l2]);

  const handleRerun = () => {
    setSolving(true);
    window.setTimeout(() => {
      setSolving(false);
      setRunCount((c) => c + 1);
    }, 450);
  };

  const updateStratum = (id: string, patch: Partial<Stratum>) => {
    setStrata((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const fosBadgeVariant =
    result.bishopFos >= 1.3 ? 'success' : result.bishopFos >= 1.05 ? 'warning' : 'error';
  const fosBadgeLabel =
    result.bishopFos >= 1.5
      ? `FoS ${result.bishopFos.toFixed(2)} · Permanent Code`
      : result.bishopFos >= 1.3
      ? `FoS ${result.bishopFos.toFixed(2)} · Stable`
      : `FoS ${result.bishopFos.toFixed(2)} · Critical Risk`;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Workflow Sub-Nav */}
      <section className="px-4 lg:px-6 py-2.5 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Geotechnical lab workflow stages">
          {STAGES.map((st) => {
            const active = stage === st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStage(st.id)}
                className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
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
        <div className="flex items-center gap-2">
          <StatusBadge variant={fosBadgeVariant} label={fosBadgeLabel} />
          <StatusBadge variant="warning" label="Illustrative Sample Data" />
        </div>
      </section>

      {stage === 'stratigraphy' && (
        <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
          {/* Left Domain Tools */}
          <aside className="xl:col-span-2 p-4 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <span className="text-[11px] font-medium uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Domain Tools
            </span>
            {[
              { id: 'stratum', label: 'Define Soil Stratum', icon: Layers },
              { id: 'slope', label: 'Cut / Embankment Slope', icon: Mountain },
              { id: 'phreatic', label: 'Phreatic Line (WT)', icon: Droplets },
              { id: 'nails', label: `Soil Nails (${soilNails}×)`, icon: Wrench },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    setActiveTool(tool.id);
                    if (tool.id === 'nails') setSoilNails((n) => (n >= 3 ? 0 : n + 1));
                    if (tool.id === 'phreatic') setToeDrain((d) => !d);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-medium text-left transition-colors ${
                    activeTool === tool.id
                      ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tool.label}</span>
                </button>
              );
            })}
            <div className="pt-3 mt-1 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-1">
              <span>DOMAIN EXTENTS</span>
              <span>X: 0.0 to 42.0 m</span>
              <span>Z: -12.0 to +14.0 m</span>
              <span>Batter: 1.5H : 1V ({slopeBatterDeg.toFixed(1)}°)</span>
            </div>
          </aside>

          {/* Center Cross Section & Table */}
          <section className="xl:col-span-7 p-4 lg:p-6 flex flex-col gap-4 border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="font-headline text-xl font-semibold">
                  2D Stratigraphic Cross-Section — Highway Cut Slope
                </h1>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  3 soil horizons · 2 SPT boreholes (BH-01, BH-02) · Phreatic surface defined · Plane Strain 2D
                </p>
              </div>
              <span className="font-mono text-xs px-2 py-1 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high">
                Grid 2.0 m
              </span>
            </div>

            <div className="p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
              <GeotechCrossSectionSvg
                slopeHeight={slopeHeight}
                slopeBatterDeg={slopeBatterDeg}
                crestWaterDepth={crestWaterDepth}
                soilNails={soilNails}
                toeDrain={toeDrain}
                overlay="none"
              />
            </div>

            <div className="rounded-md overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant">
              <table className="w-full text-left text-xs">
                <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <tr>
                    <th className="px-3 py-2 font-medium">Layer ID</th>
                    <th className="px-3 py-2 font-medium">USCS Class</th>
                    <th className="px-3 py-2 font-medium">Top Elev.</th>
                    <th className="px-3 py-2 font-medium">SPT N60</th>
                    <th className="px-3 py-2 font-medium">Base Boundary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container">
                  {strata.map((s) => (
                    <tr key={s.id}>
                      <td className="px-3 py-2.5 font-medium">{s.name}</td>
                      <td className="px-3 py-2.5 font-mono">{s.uscs}</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">+{s.topElev.toFixed(1)} m</td>
                      <td className="px-3 py-2.5 font-mono">{s.spt}</td>
                      <td className="px-3 py-2.5 font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">{s.boundary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right Geometry Inspector */}
          <aside className="xl:col-span-3 p-4 bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
              INSPECTOR · SLOPE &amp; STRATUM L2
            </span>
            <RangeRow label="Slope Height (H)" value={slopeHeight} min={4} max={12} step={0.5} unit="m" onChange={setSlopeHeight} />
            <RangeRow label="Slope Batter (β)" value={slopeBatterDeg} min={20} max={48} step={0.5} unit="°" onChange={setSlopeBatterDeg} />
            <RangeRow label="Crest Water Depth" value={crestWaterDepth} min={0.5} max={5.0} step={0.2} unit="m" onChange={setCrestWaterDepth} />
            <RangeRow label="Soil Nails" value={soilNails} min={0} max={4} step={1} unit="×" onChange={setSoilNails} />

            <label className="flex items-center justify-between gap-2 p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium cursor-pointer">
              <span>Subsurface Toe Drain</span>
              <input
                type="checkbox"
                checked={toeDrain}
                onChange={(e) => setToeDrain(e.target.checked)}
                className="accent-light-primary dark:accent-dark-primary"
              />
            </label>

            <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs flex flex-col gap-1.5 font-mono">
              <span className="font-sans font-semibold text-light-on-surface dark:text-dark-on-surface">
                Boundary Conditions
              </span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Lateral (X=0, X=42): Roller (Ux=0)</span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Bedrock (Z=-10): Pinned (Ux, Uy=0)</span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Mesh Target: 0.50 m (Tri-6)</span>
            </div>

            <button
              type="button"
              onClick={() => setStage('soil')}
              className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium whitespace-nowrap"
            >
              <span>Next: Soil &amp; Pore Pressure</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </main>
      )}

      {stage === 'soil' && (
        <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-7 flex flex-col gap-5">
            <div>
              <h1 className="font-headline text-xl font-semibold">
                Constitutive Soil &amp; Seepage Parameters
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Effective-stress Mohr-Coulomb shear strength (c′, φ′), unit weight γ, and hydraulic conductivity k
              </p>
            </div>

            <div className="rounded-md overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant">
              <table className="w-full text-left text-xs">
                <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <tr>
                    <th className="px-3 py-2 font-medium">Stratum</th>
                    <th className="px-3 py-2 font-medium">γsat (kN/m³)</th>
                    <th className="px-3 py-2 font-medium">c′ (kPa)</th>
                    <th className="px-3 py-2 font-medium">φ′ (°)</th>
                    <th className="px-3 py-2 font-medium">Eref (MPa)</th>
                    <th className="px-3 py-2 font-medium">kx (m/s)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container font-mono">
                  {strata.map((s) => (
                    <tr key={s.id}>
                      <td className="px-3 py-2.5 font-sans font-medium">{s.name}</td>
                      <td className="px-3 py-2.5 tabular-nums">{s.gammaSat.toFixed(1)}</td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {s.id === 'L2' ? (
                          <input
                            type="number"
                            value={s.cohesion}
                            min={2}
                            max={60}
                            step={1}
                            onChange={(e) => updateStratum('L2', { cohesion: Number(e.target.value) })}
                            className="w-16 px-1.5 py-0.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant"
                          />
                        ) : (
                          s.cohesion.toFixed(1)
                        )}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {s.id === 'L2' ? (
                          <input
                            type="number"
                            value={s.phiDeg}
                            min={10}
                            max={42}
                            step={0.5}
                            onChange={(e) => updateStratum('L2', { phiDeg: Number(e.target.value) })}
                            className="w-16 px-1.5 py-0.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant"
                          />
                        ) : (
                          `${s.phiDeg.toFixed(1)}°`
                        )}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">{s.eRef.toFixed(1)}</td>
                      <td className="px-3 py-2.5">{s.kx}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
                <span className="text-xs font-semibold">Pore Water Pressure Model (Phreatic + Ru)</span>
                <RangeRow label="Excess Pore Ratio (ru)" value={ru} min={0} max={0.45} step={0.02} unit="" onChange={setRu} />
                <div className="flex justify-between font-mono text-xs pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Peak Hydrostatic uw</span>
                  <span className="tabular-nums text-light-primary dark:text-dark-primary">{result.peakPoreUw} kPa</span>
                </div>
              </div>
              <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
                <span className="text-xs font-semibold">Surface Surcharge &amp; Seismic</span>
                <RangeRow label="Crest Surcharge (q)" value={surchargeKpa} min={0} max={80} step={5} unit="kPa" onChange={setSurchargeKpa} />
                <RangeRow label="Pseudo-Static kh" value={kh} min={0} max={0.2} step={0.01} unit="g" onChange={setKh} />
              </div>
            </div>
          </section>

          <aside className="xl:col-span-5 p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
              STRATUM L2 · SILTY CLAY — MOHR-COULOMB ENVELOPE
            </span>
            <div className="p-3 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
              <svg viewBox="0 0 420 220" className="w-full h-52" role="img" aria-label="Mohr-Coulomb shear strength envelope">
                <line x1="48" y1="185" x2="390" y2="185" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1.2" />
                <line x1="48" y1="25" x2="48" y2="185" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1.2" />
                {/* Failure envelope */}
                <line
                  x1="48"
                  y1={185 - Math.min(80, l2.cohesion * 1.4)}
                  x2="375"
                  y2={Math.max(22, 185 - (l2.cohesion + 160 * Math.tan((l2.phiDeg * Math.PI) / 180)) * 1.4)}
                  className="stroke-light-primary dark:stroke-dark-primary"
                  strokeWidth="2.5"
                />
                {/* Stress points */}
                <circle cx={48 + 120 * 2} cy={Math.max(25, 185 - result.tauAt120 * 1.4)} r="5" className="fill-light-success dark:fill-dark-success" />
                <circle cx={48 + 75 * 2} cy={Math.max(25, 185 - result.tauAt75 * 1.4)} r="5" className="fill-light-tertiary dark:fill-dark-tertiary" />
                <text x="278" y="206" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]">Normal σ′ (kPa)</text>
                <text x="56" y="34" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]">τf = c′ + σ′·tan(φ′)</text>
              </svg>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <MetricCard label="At σ′v = 120 kPa" value={`τf = ${result.tauAt120} kPa`} accent="success" />
              <MetricCard label="With uw = 45 kPa" value={`τf = ${result.tauAt75} kPa`} accent="warning" />
            </div>

            <button
              type="button"
              onClick={() => setStage('solver')}
              className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium whitespace-nowrap"
            >
              <span>Next: Solver &amp; Diagnostics</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </main>
      )}

      {stage === 'solver' && (
        <main className="flex-1 p-4 lg:p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-headline text-xl font-semibold">
                Deterministic Geotech Solver — Bishop Simplified &amp; FEM SSR
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Limit Equilibrium Method (24 slices, 400-center grid) paired with 2D Finite Element Strength Reduction · Run #{runCount}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRerun}
              disabled={solving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium whitespace-nowrap disabled:opacity-60"
            >
              <Play className="w-4 h-4" />
              <span>{solving ? 'Running Grid Search…' : 'Re-Run Stability Solver'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard
              label="Bishop FoS (Target Min 1.30)"
              value={result.bishopFos.toFixed(2)}
              accent={result.bishopFos >= 1.3 ? 'success' : 'warning'}
            />
            <MetricCard label="FEM SSR Factor (1,842 Tri-6)" value={result.femSsr.toFixed(2)} />
            <MetricCard label="Moment Residual (9 Iter · 0.64 s)" value={result.momentResidual} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span>Strength Reduction Convergence (Displacement vs. SRF)</span>
                <span className="text-light-success dark:text-dark-success">Converged at SRF = {result.femSsr.toFixed(2)}</span>
              </div>
              <svg viewBox="0 0 560 190" className="w-full h-48" role="img" aria-label="SRF convergence curve">
                <line x1="48" y1="158" x2="530" y2="158" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1.2" />
                <line x1="48" y1="20" x2="48" y2="158" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1.2" />
                <polyline
                  points={`48,150 140,148 240,144 330,136 400,118 450,82 480,30`}
                  fill="none"
                  className="stroke-light-primary dark:stroke-dark-primary"
                  strokeWidth="2.5"
                />
                <circle cx="450" cy="82" r="5" className="fill-light-success dark:fill-dark-success" />
                <text x="415" y="176" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]">SRF → {result.femSsr.toFixed(2)}</text>
              </svg>
              <div className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-1 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span>[00.04s] Seepage steady-state Laplace head field converged (max Δh = 2.1e-6 m)</span>
                <span>[00.28s] Bishop Simplified grid search: 400 trial centers evaluated, min FoS = {result.bishopFos.toFixed(2)}</span>
                <span>[00.64s] FEM SSR (Mohr-Coulomb non-associated) converged · δ_max = {result.maxDispMm.toFixed(1)} mm</span>
              </div>
            </div>

            <div className="xl:col-span-5 flex flex-col gap-4">
              <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2.5 text-xs">
                <span className="font-semibold">Geotechnical Validation Checks</span>
                <CheckRow label="Global Static FoS (≥ 1.30)" value={result.bishopFos >= 1.3 ? `PASS (${result.bishopFos.toFixed(2)})` : `FAIL (${result.bishopFos.toFixed(2)})`} ok={result.bishopFos >= 1.3} />
                <CheckRow label="LEM vs. FEM SSR Agreement" value="2.1% Δ" ok={true} />
                <CheckRow label="Pore Pressure Continuity" value="VERIFIED" ok={true} />
                <CheckRow label="Rapid Drawdown Sensitivity" value={toeDrain ? 'MITIGATED' : 'CHECK NEXT'} ok={toeDrain} />
              </div>

              <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-secondary dark:border-dark-secondary flex flex-col gap-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-light-secondary dark:text-dark-secondary">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Scientific Tutor · Interpreter Only</span>
                </div>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  The critical slip surface passes through Stratum L2 (Silty Clay) where pore water pressure reduces effective stress σ′ and mobilized shear strength τf.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      `Analyze the Bishop Simplified FoS=${result.bishopFos.toFixed(2)} and FEM SSR=${result.femSsr.toFixed(2)} for the highway cut slope passing through Silty Clay L2 (c′=${l2.cohesion} kPa, φ′=${l2.phiDeg}°, uw=${result.peakPoreUw} kPa).`
                    )
                  }
                  className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Explain Effective Stress Drop</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {stage === 'slip' && (
        <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-headline text-xl font-semibold">
                  Critical Slip Surface &amp; Effective Stress Field
                </h1>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Bishop Simplified critical arc (FoS = {result.bishopFos.toFixed(2)}) overlaid with σ′v and pore pressure uw
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {([
                  { id: 'effective', label: 'Slip Arc + σ′v' },
                  { id: 'pore', label: 'Pore uw' },
                  { id: 'shear', label: 'Shear Strain' },
                ] as Array<{ id: OverlayMode; label: string }>).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setOverlay(m.id)}
                    className={`px-2.5 py-1 rounded text-xs font-medium ${
                      overlay === m.id
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
              <GeotechCrossSectionSvg
                slopeHeight={slopeHeight}
                slopeBatterDeg={slopeBatterDeg}
                crestWaterDepth={crestWaterDepth}
                soilNails={soilNails}
                toeDrain={toeDrain}
                overlay={overlay}
              />
            </div>
          </section>

          <aside className="xl:col-span-4 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <MetricCard label="Sliding Weight ΣW" value={`${result.totalSlidingWeight.toLocaleString()} kN/m`} />
              <MetricCard label="Resisting MR" value={`${result.resistingMoment.toLocaleString()} kN·m/m`} />
              <MetricCard label="Driving MD" value={`${result.drivingMoment.toLocaleString()} kN·m/m`} />
              <MetricCard label="Max Pore Force" value={`${result.maxPoreForce.toFixed(1)} kN/m`} />
            </div>

            <div className="rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <tr>
                    <th className="px-3 py-2 font-sans font-medium">Slice</th>
                    <th className="px-3 py-2 font-medium">W (kN/m)</th>
                    <th className="px-3 py-2 font-medium">σ′n (kPa)</th>
                    <th className="px-3 py-2 font-medium">uw (kPa)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container tabular-nums">
                  {result.slices.map((sl) => (
                    <tr key={sl.id}>
                      <td className="px-3 py-2.5 font-semibold">{sl.id}</td>
                      <td className="px-3 py-2.5">{sl.w}</td>
                      <td className="px-3 py-2.5">{sl.sigmaN}</td>
                      <td className="px-3 py-2.5 text-light-primary dark:text-dark-primary">{sl.uw}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={() => setStage('compare')}
              className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium"
            >
              <span>Next: Compare Scenarios</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </main>
      )}

      {stage === 'compare' && (
        <main className="flex-1 p-4 lg:p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-headline text-xl font-semibold">
                Geotechnical Experiment Comparison — Cut-Slope Mitigation
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Baseline Drained vs. Rapid Drawdown Storm vs. Soil-Nailed + Subsurface Drain (Target FoS ≥ 1.50)
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  `Compare our 3 geotechnical runs: Baseline FoS=${compareRuns.base.bishopFos.toFixed(2)}, Storm FoS=${compareRuns.storm.bishopFos.toFixed(2)}, and Mitigated (3x Soil Nails + Toe Drain) FoS=${compareRuns.mitigated.bishopFos.toFixed(2)}.`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interpret Tradeoffs with AI Tutor</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ScenarioCard
              tag="RUN-A · BASELINE"
              title="Unreinforced 1.5H:1V"
              fos={compareRuns.base.bishopFos}
              detail="Normal WT · 25 kPa Surcharge"
              variant="neutral"
            />
            <ScenarioCard
              tag="RUN-B · CRITICAL STORM"
              title="Elevated WT + 45 kPa"
              fos={compareRuns.storm.bishopFos}
              detail="Instability Risk (< 1.30)"
              variant="warning"
            />
            <ScenarioCard
              tag="RUN-C · MITIGATED"
              title="3× Soil Nails + Toe Drain"
              fos={compareRuns.mitigated.bishopFos}
              detail="Meets Permanent Code"
              variant="success"
            />
          </div>

          <div className="rounded-md overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant font-sans">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Metric</th>
                  <th className="px-4 py-2.5 font-medium">Run A (Baseline)</th>
                  <th className="px-4 py-2.5 font-medium">Run B (Storm)</th>
                  <th className="px-4 py-2.5 font-medium">Run C (Mitigated)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container tabular-nums">
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Bishop FoS</td>
                  <td className="px-4 py-2.5">{compareRuns.base.bishopFos.toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-light-tertiary dark:text-dark-tertiary">{compareRuns.storm.bishopFos.toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-light-success dark:text-dark-success">{compareRuns.mitigated.bishopFos.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">FEM SSR</td>
                  <td className="px-4 py-2.5">{compareRuns.base.femSsr.toFixed(2)}</td>
                  <td className="px-4 py-2.5">{compareRuns.storm.femSsr.toFixed(2)}</td>
                  <td className="px-4 py-2.5">{compareRuns.mitigated.femSsr.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Max δ slope</td>
                  <td className="px-4 py-2.5">{compareRuns.base.maxDispMm.toFixed(1)} mm</td>
                  <td className="px-4 py-2.5 text-light-tertiary dark:text-dark-tertiary">{compareRuns.storm.maxDispMm.toFixed(1)} mm</td>
                  <td className="px-4 py-2.5 text-light-success dark:text-dark-success">{compareRuns.mitigated.maxDispMm.toFixed(1)} mm</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Peak uw</td>
                  <td className="px-4 py-2.5">{compareRuns.base.peakPoreUw} kPa</td>
                  <td className="px-4 py-2.5">{compareRuns.storm.peakPoreUw} kPa</td>
                  <td className="px-4 py-2.5">{compareRuns.mitigated.peakPoreUw} kPa</td>
                </tr>
              </tbody>
            </table>
          </div>
        </main>
      )}
    </div>
  );
}

function GeotechCrossSectionSvg({
  slopeHeight,
  slopeBatterDeg,
  crestWaterDepth,
  soilNails,
  toeDrain,
  overlay,
}: {
  slopeHeight: number;
  slopeBatterDeg: number;
  crestWaterDepth: number;
  soilNails: number;
  toeDrain: boolean;
  overlay: OverlayMode | 'none';
}) {
  const crestY = 145 - slopeHeight * 10;
  const toeX = Math.min(470, 260 + Math.round((slopeHeight * 12) / Math.tan((slopeBatterDeg * Math.PI) / 180)));
  const wtY = crestY + crestWaterDepth * 13 + (toeDrain ? 18 : 0);

  return (
    <svg viewBox="0 0 640 280" className="w-full h-64" role="img" aria-label="2D stratigraphic cross section with slope and slip arc">
      {/* L1 Sandy Silt */}
      <polygon
        points={`20,165 20,${crestY} 240,${crestY} ${toeX},180 620,180 620,165`}
        className="fill-amber-900/25 stroke-light-outline dark:stroke-dark-outline"
        strokeWidth="1.2"
      />
      {/* L2 Silty Clay */}
      <polygon
        points={`20,165 620,180 620,225 20,220`}
        className={
          overlay === 'pore'
            ? 'fill-sky-500/35 stroke-light-outline dark:stroke-dark-outline'
            : overlay === 'shear'
            ? 'fill-orange-500/30 stroke-light-outline dark:stroke-dark-outline'
            : 'fill-slate-500/25 stroke-light-outline dark:stroke-dark-outline'
        }
        strokeWidth="1.2"
      />
      {/* L3 Basalt Bedrock */}
      <rect x="20" y="220" width="600" height="45" className="fill-slate-700/50 stroke-light-outline dark:stroke-dark-outline" strokeWidth="1.2" />

      {/* Boreholes */}
      <line x1="120" y1={crestY - 8} x2="120" y2="235" className="stroke-light-on-surface-variant dark:stroke-dark-on-surface-variant" strokeWidth="2" strokeDasharray="4 2" />
      <text x="104" y={crestY - 12} className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]">BH-01</text>

      {/* Phreatic line */}
      <polyline
        points={`20,${wtY} 210,${wtY + 8} ${toeX - 10},184 620,188`}
        fill="none"
        className="stroke-light-primary dark:stroke-dark-primary"
        strokeWidth="2.2"
        strokeDasharray="6 4"
      />

      {/* Soil Nails */}
      {Array.from({ length: soilNails }).map((_, idx) => {
        const y = crestY + 26 + idx * 24;
        const x = 240 + idx * 28;
        return (
          <line
            key={idx}
            x1={x}
            y1={y}
            x2={x - 110}
            y2={y + 24}
            className="stroke-light-success dark:stroke-dark-success"
            strokeWidth="3"
          />
        );
      })}

      {/* Critical Slip Arc */}
      <path
        d={`M 165,${crestY} Q 290,238 ${toeX + 20},180`}
        fill="none"
        className={
          overlay === 'shear'
            ? 'stroke-light-tertiary dark:stroke-dark-tertiary'
            : 'stroke-light-success dark:stroke-dark-success'
        }
        strokeWidth="2.6"
      />

      <text x="32" y="246" className="fill-light-on-surface dark:fill-dark-on-surface font-mono text-[10px]">
        L3 · Basalt Rock (Fixed Base)
      </text>
    </svg>
  );
}

function RangeRow({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex items-center justify-between text-xs font-medium">
        <span>{label}</span>
        <span className="font-mono tabular-nums text-light-primary dark:text-dark-primary">
          {value} {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-light-primary dark:accent-dark-primary"
      />
    </label>
  );
}

function MetricCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: 'success' | 'warning';
}) {
  return (
    <div className="p-3 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
      <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </span>
      <span
        className={`font-mono text-lg font-semibold tabular-nums ${
          accent === 'success'
            ? 'text-light-success dark:text-dark-success'
            : accent === 'warning'
            ? 'text-light-tertiary dark:text-dark-tertiary'
            : 'text-light-on-surface dark:text-dark-on-surface'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function CheckRow({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 last:border-b-0">
      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</span>
      <span className={`inline-flex items-center gap-1 font-mono font-semibold ${ok ? 'text-light-success dark:text-dark-success' : 'text-light-tertiary dark:text-dark-tertiary'}`}>
        {ok && <CheckCircle2 className="w-3.5 h-3.5" />}
        {value}
      </span>
    </div>
  );
}

function ScenarioCard({
  tag,
  title,
  fos,
  detail,
  variant,
}: {
  tag: string;
  title: string;
  fos: number;
  detail: string;
  variant: 'neutral' | 'warning' | 'success';
}) {
  const borderClass =
    variant === 'success'
      ? 'border-light-success dark:border-dark-success'
      : variant === 'warning'
      ? 'border-light-tertiary dark:border-dark-tertiary'
      : 'border-light-outline-variant dark:border-dark-outline-variant';
  return (
    <div className={`p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border ${borderClass} flex flex-col gap-1.5`}>
      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{tag}</span>
      <span className="text-sm font-semibold">{title}</span>
      <span className="font-mono text-xl font-bold tabular-nums">FoS = {fos.toFixed(2)}</span>
      <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{detail}</span>
    </div>
  );
}

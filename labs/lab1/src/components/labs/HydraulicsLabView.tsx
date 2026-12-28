import React, { useMemo, useState } from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { StatusBadge } from '../Badges';

type HydraulicsStage = 'network' | 'boundary' | 'solver' | 'profile' | 'compare';

const STAGES: Array<{ id: HydraulicsStage; label: string }> = [
  { id: 'network', label: '1. Channel & Network' },
  { id: 'boundary', label: '2. Fluid & Boundary' },
  { id: 'solver', label: '3. Solver & Mass Balance' },
  { id: 'profile', label: '4. Water Surface & Velocity' },
  { id: 'compare', label: '5. Compare' },
];

function solveOpenChannel(params: {
  dischargeQ: number;
  widthB: number;
  crestElev: number;
  cd: number;
  manningN: number;
  slopeSf: number;
}) {
  const { dischargeQ, widthB, crestElev, cd, manningN, slopeSf } = params;
  const g = 9.81;
  const qUnit = dischargeQ / Math.max(1, widthB);
  // Critical depth over broad-crested weir
  const yc = Math.pow((qUnit * qUnit) / g, 1 / 3);
  const vCrit = dischargeQ / (widthB * yc);
  // Head above weir crest: Q = Cd * b * H^1.5
  const weirHead = Math.pow(dischargeQ / Math.max(0.1, cd * widthB), 2 / 3);
  const yUpstream = Number(Math.max(1.1, weirHead * 0.85 + 0.55).toFixed(2));
  const vUpstream = Number((dischargeQ / (widthB * yUpstream)).toFixed(2));
  const frUpstream = Number((vUpstream / Math.sqrt(g * yUpstream)).toFixed(2));

  // Supercritical chute velocity & depth at toe of weir drop
  const dropH = Math.max(0.8, crestElev - 102.9);
  const vChute = Number(Math.sqrt(vCrit * vCrit + 2 * g * dropH * 0.82).toFixed(2));
  const yChute = Number(Math.max(0.22, qUnit / vChute).toFixed(2));
  const frChute = Number((vChute / Math.sqrt(g * yChute)).toFixed(2));

  // Belanger sequent depth for hydraulic jump
  const ySequent = Number(((yChute / 2) * (Math.sqrt(1 + 8 * frChute * frChute) - 1)).toFixed(2));
  const vDown = Number((qUnit / ySequent).toFixed(2));
  const frDown = Number((vDown / Math.sqrt(g * ySequent)).toFixed(2));

  // Energy loss ratio across jump
  const e1 = yChute + (vChute * vChute) / (2 * g);
  const e2 = ySequent + (vDown * vDown) / (2 * g);
  const energyLossPct = Number(Math.max(0, ((e1 - e2) / Math.max(0.1, e1)) * 100).toFixed(1));

  // Courant estimate & bed shear
  const cfl = Number(Math.min(0.98, ((vChute + Math.sqrt(g * yChute)) * 0.14) / 2.0).toFixed(2));
  const bedShearPa = Number((998.2 * g * Math.pow(manningN * vChute, 2) / Math.pow(yChute, 1 / 3)).toFixed(1));
  const freeboard = Number(Math.max(0, 2.8 - yUpstream).toFixed(2));

  const stations = [
    { station: '0+040m', y: yUpstream, v: vUpstream, fr: frUpstream },
    { station: '0+095m', y: Number(yc.toFixed(2)), v: Number(vCrit.toFixed(2)), fr: 1.0 },
    { station: '0+125m', y: yChute, v: vChute, fr: frChute },
    { station: '0+180m', y: ySequent, v: vDown, fr: frDown },
  ];

  return {
    yc: Number(yc.toFixed(2)),
    yUpstream,
    vUpstream,
    vChute,
    yChute,
    frChute,
    ySequent,
    energyLossPct,
    cfl,
    bedShearPa,
    freeboard,
    massErrorPct: Number((0.006 + slopeSf * 0.8).toFixed(3)),
    stations,
  };
}

export function HydraulicsLabView({
  onAskTutor,
}: {
  onAskTutor: (prompt: string) => void;
}) {
  const [stage, setStage] = useState<HydraulicsStage>('network');
  const [widthB, setWidthB] = useState(6.0);
  const [crestElev, setCrestElev] = useState(105.8);
  const [cd, setCd] = useState(1.68);
  const [sluiceOpening, setSluiceOpening] = useState(1.1);
  const [manningN, setManningN] = useState(0.014);
  const [dischargeQ, setDischargeQ] = useState(24.5);
  const [slopeSf, setSlopeSf] = useState(0.0025);
  const [solving, setSolving] = useState(false);

  const solved = useMemo(
    () => solveOpenChannel({ dischargeQ, widthB, crestElev, cd, manningN, slopeSf }),
    [dischargeQ, widthB, crestElev, cd, manningN, slopeSf]
  );

  const compareRuns = useMemo(() => {
    return {
      base: solveOpenChannel({ dischargeQ: 24.5, widthB: 6.0, crestElev, cd, manningN, slopeSf }),
      flood: solveOpenChannel({ dischargeQ: 41.0, widthB: 6.0, crestElev, cd, manningN, slopeSf }),
      widened: solveOpenChannel({ dischargeQ: 41.0, widthB: 9.0, crestElev, cd, manningN, slopeSf }),
    };
  }, [crestElev, cd, manningN, slopeSf]);

  const handleRerun = () => {
    setSolving(true);
    window.setTimeout(() => setSolving(false), 450);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <section className="px-4 lg:px-6 py-2.5 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Hydraulics lab stages">
          {STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={stage === st.id}
              onClick={() => setStage(st.id)}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                stage === st.id
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge variant={solved.cfl <= 1 ? 'success' : 'warning'} label={`CFL ${solved.cfl.toFixed(2)} · Fr ${solved.frChute.toFixed(2)}`} />
          <StatusBadge variant="warning" label="Illustrative Sample Data" />
        </div>
      </section>

      {stage === 'network' && (
        <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
          <section className="xl:col-span-8 p-4 lg:p-6 flex flex-col gap-4 border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <h1 className="font-headline text-xl font-semibold">
                Channel &amp; Spillway Network — Broad-Crested Weir
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Trapezoidal approach apron + broad-crested weir + stilling basin · Δx = 2.0 m (120 Cells)
              </p>
            </div>

            <div className="p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
              <WaterProfileSvg solved={solved} showHgl={false} />
            </div>

            <div className="rounded-md overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant">
              <table className="w-full text-left text-xs">
                <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <tr>
                    <th className="px-3 py-2 font-medium">Structure / Reach</th>
                    <th className="px-3 py-2 font-medium">Station (m)</th>
                    <th className="px-3 py-2 font-medium">Geometry</th>
                    <th className="px-3 py-2 font-medium">Invert Elev.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container font-mono">
                  <tr>
                    <td className="px-3 py-2.5 font-sans font-medium">R1 · Approach Canal</td>
                    <td className="px-3 py-2.5">0 – 80 m</td>
                    <td className="px-3 py-2.5">b={widthB.toFixed(1)}m, z=1.5H:1V</td>
                    <td className="px-3 py-2.5">+104.20 m</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-sans font-medium">W1 · Broad-Crested Weir</td>
                    <td className="px-3 py-2.5">80 – 105 m</td>
                    <td className="px-3 py-2.5">L=8.0m, Cd={cd.toFixed(2)}</td>
                    <td className="px-3 py-2.5">+{crestElev.toFixed(2)} m</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-sans font-medium">R2 · Stilling Basin</td>
                    <td className="px-3 py-2.5">105 – 240 m</td>
                    <td className="px-3 py-2.5">Rect. b={widthB.toFixed(1)}m</td>
                    <td className="px-3 py-2.5">+102.90 m</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <aside className="xl:col-span-4 p-4 bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
              INSPECTOR · WEIR W1
            </span>
            <Slider label="Crest Elevation" value={crestElev} min={104.8} max={107.0} step={0.1} unit="m" onChange={setCrestElev} />
            <Slider label="Channel Width (b)" value={widthB} min={4.0} max={12.0} step={0.5} unit="m" onChange={setWidthB} />
            <Slider label="Discharge Coeff. (Cd)" value={cd} min={1.35} max={1.95} step={0.02} unit="" onChange={setCd} />
            <Slider label="Sluice Opening (a)" value={sluiceOpening} min={0.4} max={2.0} step={0.05} unit="m" onChange={setSluiceOpening} />

            <button
              type="button"
              onClick={() => setStage('boundary')}
              className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium"
            >
              <span>Next: Fluid &amp; Boundary</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </main>
      )}

      {stage === 'boundary' && (
        <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-6 flex flex-col gap-4">
            <div>
              <h1 className="font-headline text-xl font-semibold">
                Fluid Properties &amp; Roughness Coefficients
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Incompressible Newtonian water at 20 °C · Manning&apos;s n and Darcy-Weisbach friction
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <Metric label="Density (ρ)" value="998.2 kg/m³" />
              <Metric label="Kin. Viscosity (ν)" value="1.004e-6 m²/s" />
              <Metric label="Manning's n" value={`${manningN.toFixed(3)} s/m¹/³`} />
              <Metric label="Nikuradse ε" value="1.50 mm" />
            </div>
            <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
              <Slider label="Peak Discharge Q(t)" value={dischargeQ} min={10} max={55} step={0.5} unit="m³/s" onChange={setDischargeQ} />
              <Slider label="Concrete Manning's n" value={manningN} min={0.01} max={0.03} step={0.001} unit="" onChange={setManningN} />
              <Slider label="Downstream Slope Sf" value={slopeSf} min={0.001} max={0.008} step={0.0005} unit="" onChange={setSlopeSf} />
            </div>
          </section>

          <aside className="xl:col-span-6 p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
              BOUNDARY INFLOW · Q(t) DESIGN STORM HYDROGRAPH (120 min)
            </span>
            <div className="p-3 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
              <svg viewBox="0 0 500 200" className="w-full h-52" role="img" aria-label="Inflow hydrograph Q(t)">
                <line x1="40" y1="168" x2="475" y2="168" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1.2" />
                <line x1="40" y1="20" x2="40" y2="168" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1.2" />
                <path
                  d={`M 40,162 Q 120,150 180,${Math.max(25, 165 - dischargeQ * 2.5)} T 470,158`}
                  fill="none"
                  className="stroke-light-primary dark:stroke-dark-primary"
                  strokeWidth="2.8"
                />
                <text x="152" y="28" className="fill-light-primary dark:fill-dark-primary font-mono text-[11px]">
                  Peak Q = {dischargeQ.toFixed(1)} m³/s
                </text>
              </svg>
            </div>
            <button
              type="button"
              onClick={() => setStage('solver')}
              className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium"
            >
              <span>Next: Solver &amp; Mass Balance</span>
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
                1D/2D Saint-Venant Unsteady Flow Solver
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Preissmann implicit 4-point scheme · Δt = 0.25 s · Shock-capturing hydraulic jump
              </p>
            </div>
            <button
              type="button"
              onClick={handleRerun}
              disabled={solving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium disabled:opacity-60"
            >
              <Play className="w-4 h-4" />
              <span>{solving ? 'Solving…' : 'Re-Run Saint-Venant'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Metric label="Peak Courant (CFL ≤ 1.00)" value={solved.cfl.toFixed(2)} ok />
            <Metric label="Mass Balance Error" value={`${solved.massErrorPct.toFixed(3)}%`} ok />
            <Metric label="Max Froude Number (Chute)" value={solved.frChute.toFixed(2)} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs flex flex-col gap-2">
              <span className="font-sans font-semibold text-light-on-surface dark:text-dark-on-surface">
                Continuity Residual &amp; Mass Conservation Log
              </span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                [00.12s] Subcritical approach (Fr = {solved.stations[0].fr.toFixed(2)}) → Critical depth yc = {solved.yc.toFixed(2)} m at Weir W1 crest
              </span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                [00.41s] Supercritical chute (Fr = {solved.frChute.toFixed(2)}) → Hydraulic jump captured at Sta. 0+128 m
              </span>
              <span className="text-light-success dark:text-dark-success">
                [00.89s] Unsteady 120-min hydrograph completed · Continuity error {solved.massErrorPct.toFixed(3)}%
              </span>
            </div>

            <div className="xl:col-span-5 p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-secondary dark:border-dark-secondary flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-light-secondary dark:text-dark-secondary">
                <Sparkles className="w-4 h-4" />
                <span>AI Scientific Tutor · Interpreter Only</span>
              </div>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                The solver detects a Belanger hydraulic jump at Station 0+128 m where sequent depth transitions from {solved.yChute.toFixed(2)} m to {solved.ySequent.toFixed(2)} m, dissipating {solved.energyLossPct.toFixed(1)}% of specific energy.
              </p>
              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    `Explain the Belanger hydraulic jump energy loss ΔE=${solved.energyLossPct.toFixed(1)}% for Q=${dischargeQ} m³/s transitioning from Fr=${solved.frChute.toFixed(2)} (y=${solved.yChute.toFixed(2)} m) to sequent depth y2=${solved.ySequent.toFixed(2)} m.`
                  )
                }
                className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Explain Hydraulic Jump Loss</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {stage === 'profile' && (
        <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-8 flex flex-col gap-4">
            <div>
              <h1 className="font-headline text-xl font-semibold">
                Water Surface Profile (HGL), Energy Grade Line (EGL) &amp; Velocity
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Peak discharge Q = {dischargeQ.toFixed(1)} m³/s · Peak bed shear τ0 = {solved.bedShearPa.toFixed(1)} Pa
              </p>
            </div>
            <div className="p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
              <WaterProfileSvg solved={solved} showHgl />
            </div>
          </section>
          <aside className="xl:col-span-4 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <Metric label="Jump Loss ΔE" value={`${solved.energyLossPct.toFixed(1)}%`} />
              <Metric label="Bed Shear τ0" value={`${solved.bedShearPa.toFixed(1)} Pa`} />
            </div>
            <div className="rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <tr>
                    <th className="px-3 py-2 font-sans font-medium">Station</th>
                    <th className="px-3 py-2 font-medium">y (m)</th>
                    <th className="px-3 py-2 font-medium">v (m/s)</th>
                    <th className="px-3 py-2 font-medium">Fr</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container tabular-nums">
                  {solved.stations.map((s) => (
                    <tr key={s.station}>
                      <td className="px-3 py-2.5">{s.station}</td>
                      <td className="px-3 py-2.5">{s.y.toFixed(2)}</td>
                      <td className="px-3 py-2.5">{s.v.toFixed(2)}</td>
                      <td className={`px-3 py-2.5 font-semibold ${s.fr > 1 ? 'text-light-tertiary dark:text-dark-tertiary' : 'text-light-primary dark:text-dark-primary'}`}>
                        {s.fr.toFixed(2)}
                      </td>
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
                Hydraulic Experiment Comparison — Flood Routing &amp; Weir Geometry
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Q_10yr Base Flow vs. Q_100yr Flood Event vs. Widened Spillway Crest (b = 9.0 m)
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  `Compare hydraulic flood routing across Run H1 (Q=24.5, y=${compareRuns.base.yUpstream}m), H2 (Q=41.0, y=${compareRuns.flood.yUpstream}m), and H3 Widened (Q=41.0, b=9.0m, y=${compareRuns.widened.yUpstream}m).`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interpret with AI Tutor</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Metric label="RUN-H1 · Q_10YR BASE" value={`y_max = ${compareRuns.base.yUpstream} m`} ok />
            <Metric label="RUN-H2 · Q_100YR FLOOD" value={`y_max = ${compareRuns.flood.yUpstream} m`} />
            <Metric label="RUN-H3 · WIDENED CREST" value={`y_max = ${compareRuns.widened.yUpstream} m`} ok />
          </div>

          <div className="rounded-md overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant font-sans">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Hydraulic Metric</th>
                  <th className="px-4 py-2.5 font-medium">Run H1 (10-yr)</th>
                  <th className="px-4 py-2.5 font-medium">Run H2 (100-yr)</th>
                  <th className="px-4 py-2.5 font-medium">Run H3 (Widened)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container tabular-nums">
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Peak Discharge (Q)</td>
                  <td className="px-4 py-2.5">24.5 m³/s</td>
                  <td className="px-4 py-2.5">41.0 m³/s</td>
                  <td className="px-4 py-2.5">41.0 m³/s</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Upstream Depth (y_max)</td>
                  <td className="px-4 py-2.5">{compareRuns.base.yUpstream.toFixed(2)} m</td>
                  <td className="px-4 py-2.5 text-light-tertiary dark:text-dark-tertiary">{compareRuns.flood.yUpstream.toFixed(2)} m</td>
                  <td className="px-4 py-2.5 text-light-success dark:text-dark-success">{compareRuns.widened.yUpstream.toFixed(2)} m</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Max Chute Velocity</td>
                  <td className="px-4 py-2.5">{compareRuns.base.vChute.toFixed(2)} m/s</td>
                  <td className="px-4 py-2.5">{compareRuns.flood.vChute.toFixed(2)} m/s</td>
                  <td className="px-4 py-2.5">{compareRuns.widened.vChute.toFixed(2)} m/s</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Jump Energy Loss (ΔE)</td>
                  <td className="px-4 py-2.5">{compareRuns.base.energyLossPct.toFixed(1)}%</td>
                  <td className="px-4 py-2.5">{compareRuns.flood.energyLossPct.toFixed(1)}%</td>
                  <td className="px-4 py-2.5">{compareRuns.widened.energyLossPct.toFixed(1)}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </main>
      )}
    </div>
  );
}

function WaterProfileSvg({
  solved,
  showHgl,
}: {
  solved: ReturnType<typeof solveOpenChannel>;
  showHgl: boolean;
}) {
  return (
    <svg viewBox="0 0 640 240" className="w-full h-56" role="img" aria-label="Open channel weir and hydraulic jump longitudinal profile">
      {/* Concrete bed + broad-crested weir */}
      <polygon
        points="20,175 215,175 235,135 285,135 320,200 620,200 620,225 20,225"
        className="fill-slate-600/40 stroke-light-outline dark:stroke-dark-outline"
        strokeWidth="1.4"
      />
      {showHgl && (
        <>
          {/* Water body */}
          <path
            d={`M 20,${175 - solved.yUpstream * 30} L 210,${175 - solved.yUpstream * 26} Q 255,${135 - solved.yc * 28} 305,${200 - solved.yChute * 28} L 345,${200 - solved.yChute * 26} Q 375,${185 - solved.ySequent * 20} 410,${200 - solved.ySequent * 28} L 620,${200 - solved.ySequent * 28} L 620,200 L 320,200 L 285,135 L 235,135 L 215,175 L 20,175 Z`}
            className="fill-sky-500/35 stroke-light-primary dark:stroke-dark-primary"
            strokeWidth="2.2"
          />
          {/* EGL dashed */}
          <polyline
            points={`20,${155 - solved.yUpstream * 30} 230,${145 - solved.yUpstream * 26} 310,${138 - solved.yc * 20} 395,${185 - solved.ySequent * 28} 620,${187 - solved.ySequent * 28}`}
            fill="none"
            className="stroke-light-tertiary dark:stroke-dark-tertiary"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />
        </>
      )}
      <text x="235" y="152" className="fill-light-on-surface dark:fill-dark-on-surface font-mono text-[10px]">Weir W1</text>
      <text x="348" y="218" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]">Sta. 0+128 m (Hydraulic Jump)</text>
    </svg>
  );
}

function Slider({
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

function Metric({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <div className="p-3 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
      <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </span>
      <span className={`font-mono text-base font-semibold tabular-nums ${ok ? 'text-light-success dark:text-dark-success' : 'text-light-on-surface dark:text-dark-on-surface'}`}>
        {value}
      </span>
    </div>
  );
}

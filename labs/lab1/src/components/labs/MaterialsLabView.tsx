import React, { useMemo, useState } from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { StatusBadge } from '../Badges';

type MaterialsStage = 'specimen' | 'constitutive' | 'solver' | 'stress' | 'compare';
type SpecimenKind = 'astm' | 'voronoi' | 'cfrp';

const STAGES: Array<{ id: MaterialsStage; label: string }> = [
  { id: 'specimen', label: '1. Specimen & Microstructure' },
  { id: 'constitutive', label: '2. Constitutive & Thermal' },
  { id: 'solver', label: '3. Solver & Convergence' },
  { id: 'stress', label: '4. Stress-Strain & Yield' },
  { id: 'compare', label: '5. Compare' },
];

const HEAT_TREATMENTS = {
  asCast: { label: 'As-Cast', E: 110.2, sigma02: 810, K: 1055, n: 0.088, el: 9.5, ut: 78.4 },
  annealed: { label: 'Mill-Annealed', E: 113.8, sigma02: 885, K: 1145, n: 0.082, el: 14.2, ut: 124.6 },
  sta: { label: 'STA (Aged)', E: 116.5, sigma02: 1065, K: 1320, n: 0.068, el: 10.4, ut: 108.9 },
};

function computeTensileCurve(E_GPa: number, K_MPa: number, n: number, elPct: number) {
  const E_MPa = E_GPa * 1000;
  const engPts: Array<{ eps: number; sigma: number }> = [];
  const truePts: Array<{ epsT: number; sigmaT: number }> = [];
  const maxEps = elPct / 100;
  const steps = 36;
  let uts = 0;

  for (let i = 0; i <= steps; i++) {
    const eps = (i / steps) * maxEps;
    const epsT = Math.log(1 + eps);
    // Invert Ramberg-Osgood approximation cleanly
    const sigmaLinear = eps * E_MPa;
    const sigmaPlastic = K_MPa * Math.pow(Math.max(1e-6, epsT), n);
    const sigmaT = Math.min(sigmaLinear, sigmaPlastic);
    const sigmaEng = sigmaT / (1 + eps);
    uts = Math.max(uts, sigmaEng);
    engPts.push({ eps, sigma: sigmaEng });
    truePts.push({ epsT, sigmaT });
  }

  return { engPts, truePts, uts: Number(uts.toFixed(0)), neckingEpsPct: Number((n * 100).toFixed(1)) };
}

export function MaterialsLabView({
  onAskTutor,
}: {
  onAskTutor: (prompt: string) => void;
}) {
  const [stage, setStage] = useState<MaterialsStage>('specimen');
  const [specimenKind, setSpecimenKind] = useState<SpecimenKind>('astm');
  const [E, setE] = useState(113.8);
  const [sigma02, setSigma02] = useState(885);
  const [K, setK] = useState(1145);
  const [nExp, setNExp] = useState(0.082);
  const [tempK, setTempK] = useState(293.15);
  const [solving, setSolving] = useState(false);

  const curve = useMemo(() => computeTensileCurve(E, K, nExp, 14.2), [E, K, nExp]);
  const toughness = useMemo(
    () => Number(((curve.uts * 0.142) * 0.92).toFixed(1)),
    [curve.uts]
  );

  const handleRerun = () => {
    setSolving(true);
    window.setTimeout(() => setSolving(false), 450);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <section className="px-4 lg:px-6 py-2.5 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Materials science lab stages">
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
          <StatusBadge variant="success" label="Ti-6Al-4V · J2 Plasticity" />
          <StatusBadge variant="warning" label="Illustrative Sample Data" />
        </div>
      </section>

      {stage === 'specimen' && (
        <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
          <section className="xl:col-span-8 p-4 lg:p-6 flex flex-col gap-4 border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-headline text-xl font-semibold">
                  ASTM E8 Dog-Bone Specimen &amp; α+β Microstructure
                </h1>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Ti-6Al-4V Grade 5 · Gauge length L0 = 50.0 mm · 4,280 Hex8 Elements
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {([
                  { id: 'astm', label: 'ASTM E8' },
                  { id: 'voronoi', label: 'Voronoi' },
                  { id: 'cfrp', label: 'CFRP' },
                ] as Array<{ id: SpecimenKind; label: string }>).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSpecimenKind(item.id)}
                    className={`px-2.5 py-1 rounded text-xs font-medium ${
                      specimenKind === item.id
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
                <svg viewBox="0 0 360 160" className="w-full h-40" role="img" aria-label="ASTM E8 tensile specimen geometry">
                  <path
                    d="M 25,35 L 95,35 Q 115,35 125,58 L 235,58 Q 245,35 265,35 L 335,35 L 335,125 L 265,125 Q 245,125 235,102 L 125,102 Q 115,125 95,125 L 25,125 Z"
                    className="fill-sky-500/25 stroke-light-primary dark:stroke-dark-primary"
                    strokeWidth="2"
                  />
                  <line x1="125" y1="138" x2="235" y2="138" className="stroke-light-on-surface-variant dark:stroke-dark-on-surface-variant" strokeWidth="1.2" />
                  <text x="148" y="152" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]">L0 = 50.0 mm</text>
                  <text x="35" y="25" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]">Fixed Grip</text>
                  <text x="275" y="25" className="fill-light-tertiary dark:fill-dark-tertiary font-mono text-[10px]">Axial u →</text>
                </svg>
              </div>
              <div className="p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between">
                <svg viewBox="0 0 240 120" className="w-full h-28" role="img" aria-label="Alpha and beta polycrystal grain microstructure">
                  <polygon points="10,10 68,14 82,58 32,74 8,42" className="fill-sky-500/25 stroke-light-outline dark:stroke-dark-outline" />
                  <polygon points="68,14 145,8 158,52 82,58" className="fill-violet-500/25 stroke-light-outline dark:stroke-dark-outline" />
                  <polygon points="145,8 230,18 226,64 158,52" className="fill-sky-500/30 stroke-light-outline dark:stroke-dark-outline" />
                  <polygon points="32,74 82,58 118,112 24,114" className="fill-emerald-500/25 stroke-light-outline dark:stroke-dark-outline" />
                  <polygon points="82,58 158,52 178,108 118,112" className="fill-sky-500/20 stroke-light-outline dark:stroke-dark-outline" />
                  <polygon points="158,52 226,64 232,114 178,108" className="fill-violet-500/20 stroke-light-outline dark:stroke-dark-outline" />
                </svg>
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  α (HCP) + β (BCC) · Mean d = 18.4 μm · 88% α / 12% β
                </span>
              </div>
            </div>
          </section>

          <aside className="xl:col-span-4 p-4 bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3">
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
              INSPECTOR · TI-6AL-4V
            </span>
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <Metric label="Gauge L0" value="50.00 mm" />
              <Metric label="Width w" value="12.50 mm" />
              <Metric label="Thickness t" value="3.20 mm" />
              <Metric label="Area A0" value="40.0 mm²" />
              <Metric label="Density ρ" value="4,430 kg/m³" />
              <Metric label="Fillet Kt" value="1.04" />
            </div>
            <button
              type="button"
              onClick={() => setStage('constitutive')}
              className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium"
            >
              <span>Next: Constitutive &amp; Thermal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </main>
      )}

      {stage === 'constitutive' && (
        <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-5 flex flex-col gap-4">
            <div>
              <h1 className="font-headline text-xl font-semibold">
                Elasto-Plastic Constitutive &amp; Thermal Parameters
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Ramberg-Osgood isotropic hardening: ε = σ/E + (σ/K)^(1/n)
              </p>
            </div>
            <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
              <Slider label="Young's Modulus (E)" value={E} min={68} max={210} step={0.5} unit="GPa" onChange={setE} />
              <Slider label="0.2% Yield (σ0.2)" value={sigma02} min={275} max={1150} step={5} unit="MPa" onChange={setSigma02} />
              <Slider label="Strength Coeff. (K)" value={K} min={500} max={1450} step={5} unit="MPa" onChange={setK} />
              <Slider label="Hardening Exponent (n)" value={nExp} min={0.04} max={0.18} step={0.002} unit="" onChange={setNExp} />
              <Slider label="Test Temperature (T)" value={tempK} min={250} max={700} step={5} unit="K" onChange={setTempK} />
            </div>
          </section>

          <aside className="xl:col-span-7 p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
              RAMBERG-OSGOOD FLOW CURVE · σ vs. ε
            </span>
            <StressStrainSvg curve={curve} />
            <button
              type="button"
              onClick={() => setStage('solver')}
              className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium"
            >
              <span>Next: Solver &amp; Convergence</span>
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
                Incremental Newton-Raphson Return-Mapping Solver
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Nonlinear J2 plasticity with consistent algorithmic tangent · 48 displacement increments up to ε = 14.2%
              </p>
            </div>
            <button
              type="button"
              onClick={handleRerun}
              disabled={solving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium disabled:opacity-60"
            >
              <Play className="w-4 h-4" />
              <span>{solving ? 'Solving J2…' : 'Re-Run Tensile FEA'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Metric label="Force Residual Norm" value="4.2e-9" ok />
            <Metric label="Considère Necking (εu)" value={`${curve.neckingEpsPct}%`} />
            <Metric label="Runtime (4,280 Hex8)" value="2.14 s" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs flex flex-col gap-2">
              <span className="font-sans font-semibold text-light-on-surface dark:text-dark-on-surface">
                Newton-Raphson Iteration Log
              </span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                [Step 08] First yield detected at gauge center · σ_vM = {sigma02} MPa
              </span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                [Step 29] Considère necking criterion reached (ε_true = {nExp.toFixed(3)}, dσT/dεT = σT)
              </span>
              <span className="text-light-success dark:text-dark-success">
                [Step 48] Completed ΔL = 7.10 mm · UTS = {curve.uts} MPa · Residual = 4.2e-9
              </span>
            </div>

            <div className="xl:col-span-5 p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-secondary dark:border-dark-secondary flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-light-secondary dark:text-dark-secondary">
                <Sparkles className="w-4 h-4" />
                <span>AI Scientific Tutor · Interpreter Only</span>
              </div>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Beyond Step 29 (εu = {curve.neckingEpsPct}%), geometric cross-section softening outpaces strain hardening, localizing plastic strain into the central necking band.
              </p>
              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    `Explain the Considère necking criterion (dσT/dεT = σT) for Ti-6Al-4V with Ramberg-Osgood exponent n=${nExp.toFixed(3)}, K=${K} MPa, and UTS=${curve.uts} MPa.`
                  )
                }
                className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Explain Considère Criterion</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {stage === 'stress' && (
        <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-8 flex flex-col gap-4">
            <div>
              <h1 className="font-headline text-xl font-semibold">
                Engineering vs. True Stress-Strain &amp; Necking Contour
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                True stress σT = σ(1+ε), True strain εT = ln(1+ε)
              </p>
            </div>
            <StressStrainSvg curve={curve} />
          </section>

          <aside className="xl:col-span-4 flex flex-col gap-4">
            <div className="p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
                VON MISES YIELD ELLIPSE (σ1 vs. σ2)
              </span>
              <svg viewBox="0 0 240 200" className="w-full h-44" role="img" aria-label="Von Mises J2 yield ellipse">
                <line x1="20" y1="100" x2="220" y2="100" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1" />
                <line x1="120" y1="15" x2="120" y2="185" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1" />
                <ellipse
                  cx="120"
                  cy="100"
                  rx="72"
                  ry="42"
                  transform="rotate(-45 120 100)"
                  className="fill-violet-500/15 stroke-light-secondary dark:stroke-dark-secondary"
                  strokeWidth="2.4"
                />
                <circle cx="170" cy="100" r="4.5" className="fill-light-primary dark:fill-dark-primary" />
                <text x="176" y="96" className="fill-light-primary dark:fill-dark-primary font-mono text-[10px]">σ0.2</text>
              </svg>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <Metric label="Toughness UT" value={`${toughness} MJ/m³`} ok />
              <Metric label="Reduction Area Z" value="36.4%" />
            </div>

            <button
              type="button"
              onClick={() => setStage('compare')}
              className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium"
            >
              <span>Next: Compare Heat Treatments</span>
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
                Materials Experiment Comparison — Ti-6Al-4V Heat Treatments
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Comparing As-Cast, Mill-Annealed, and Solution-Treated &amp; Aged (STA) mechanical response
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  'Compare strength vs ductility tradeoffs between As-Cast (UTS 895 MPa, El 9.5%), Mill-Annealed (UTS 952 MPa, El 14.2%), and STA Aged (UTS 1,140 MPa, El 10.4%) Ti-6Al-4V.'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interpret Tradeoffs with AI Tutor</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Metric label="RUN-M1 · AS-CAST" value="UTS = 895 MPa" />
            <Metric label="RUN-M2 · MILL-ANNEALED" value="UTS = 952 MPa" ok />
            <Metric label="RUN-M3 · STA (AGED)" value="UTS = 1,140 MPa" ok />
          </div>

          <div className="rounded-md overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant font-sans">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Property (SI)</th>
                  <th className="px-4 py-2.5 font-medium">As-Cast</th>
                  <th className="px-4 py-2.5 font-medium">Mill-Annealed</th>
                  <th className="px-4 py-2.5 font-medium">STA (Aged)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container tabular-nums">
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">0.2% Yield (σ0.2)</td>
                  <td className="px-4 py-2.5">{HEAT_TREATMENTS.asCast.sigma02} MPa</td>
                  <td className="px-4 py-2.5">{HEAT_TREATMENTS.annealed.sigma02} MPa</td>
                  <td className="px-4 py-2.5 text-light-success dark:text-dark-success">{HEAT_TREATMENTS.sta.sigma02} MPa (+20%)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Ultimate Tensile (UTS)</td>
                  <td className="px-4 py-2.5">895 MPa</td>
                  <td className="px-4 py-2.5">952 MPa</td>
                  <td className="px-4 py-2.5 text-light-success dark:text-dark-success">1,140 MPa (+20%)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Elongation at Fracture</td>
                  <td className="px-4 py-2.5">9.5%</td>
                  <td className="px-4 py-2.5 text-light-success dark:text-dark-success">14.2%</td>
                  <td className="px-4 py-2.5">10.4%</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium">Toughness (UT)</td>
                  <td className="px-4 py-2.5">78.4 MJ/m³</td>
                  <td className="px-4 py-2.5 text-light-success dark:text-dark-success">124.6 MJ/m³</td>
                  <td className="px-4 py-2.5">108.9 MJ/m³</td>
                </tr>
              </tbody>
            </table>
          </div>
        </main>
      )}
    </div>
  );
}

function StressStrainSvg({
  curve,
}: {
  curve: ReturnType<typeof computeTensileCurve>;
}) {
  const maxS = Math.max(1200, ...curve.truePts.map((p) => p.sigmaT)) * 1.1;
  const engPoly = curve.engPts
    .map((p) => `${(48 + (p.eps / 0.15) * 480).toFixed(1)},${(195 - (p.sigma / maxS) * 165).toFixed(1)}`)
    .join(' ');
  const truePoly = curve.truePts
    .map((p) => `${(48 + (p.epsT / 0.15) * 480).toFixed(1)},${(195 - (p.sigmaT / maxS) * 165).toFixed(1)}`)
    .join(' ');

  return (
    <div className="p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
      <svg viewBox="0 0 560 225" className="w-full h-56" role="img" aria-label="Engineering vs true stress strain diagram">
        <line x1="48" y1="195" x2="536" y2="195" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1.2" />
        <line x1="48" y1="20" x2="48" y2="195" className="stroke-light-outline dark:stroke-dark-outline" strokeWidth="1.2" />
        <polyline points={truePoly} fill="none" className="stroke-light-secondary dark:stroke-dark-secondary" strokeWidth="2.2" strokeDasharray="6 4" />
        <polyline points={engPoly} fill="none" className="stroke-light-primary dark:stroke-dark-primary" strokeWidth="2.6" />
        <text x="360" y="34" className="fill-light-secondary dark:fill-dark-secondary font-mono text-[10px]">-- True σT</text>
        <text x="445" y="34" className="fill-light-primary dark:fill-dark-primary font-mono text-[10px]">— Eng. σ</text>
        <text x="430" y="214" className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]">Strain ε (0–15%)</text>
      </svg>
    </div>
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

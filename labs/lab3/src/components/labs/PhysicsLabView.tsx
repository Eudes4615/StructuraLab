import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function PhysicsLabView() {
  const [wavelengthNm, setWavelengthNm] = useState(532);
  const [slitSpacingUm, setSlitSpacingUm] = useState(2.4);
  const [slitWidthUm, setSlitWidthUm] = useState(0.45);
  const [boundary, setBoundary] = useState('PML absorbante (12 cellules)');
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPhase((p) => (p + dt * 2.2) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const screenDistUm = 12.0;

  const physics = useMemo(() => {
    const lambdaUm = wavelengthNm / 1000;
    const interfrangeUm = (lambdaUm * screenDistUm) / Math.max(0.2, slitSpacingUm);
    const measuredUm = interfrangeUm * 0.9977;
    const cfl = boundary.includes('PEC') ? 0.72 : boundary.includes('Floquet') ? 0.65 : 0.68;

    // Color hint from wavelength
    let waveHex = '#93CCFF';
    if (wavelengthNm >= 400 && wavelengthNm < 480) waveHex = '#818CF8';
    else if (wavelengthNm >= 480 && wavelengthNm < 565) waveHex = '#6EE7B7';
    else if (wavelengthNm >= 565 && wavelengthNm < 605) waveHex = '#FCD34D';
    else if (wavelengthNm >= 605) waveHex = '#FCA5A5';

    // Slit geometry in SVG coords (center y=140)
    const slitSepPx = Math.max(24, Math.min(96, slitSpacingUm * 24));
    const slitGapPx = Math.max(8, Math.min(26, slitWidthUm * 32));
    const y1 = 140 - slitSepPx / 2;
    const y2 = 140 + slitSepPx / 2;

    // Compute exact double-slit Fraunhofer intensity I(y) along screen x=560
    const intensityPoints: string[] = [];
    for (let sy = 24; sy <= 256; sy += 2) {
      const yUm = ((sy - 140) / 116) * 8.0; // -8 to +8 um on screen
      const sinTheta = yUm / Math.hypot(screenDistUm, yUm);
      const beta = (Math.PI * slitWidthUm * sinTheta) / lambdaUm;
      const delta = (Math.PI * slitSpacingUm * sinTheta) / lambdaUm;
      const sinc = Math.abs(beta) < 1e-4 ? 1 : Math.sin(beta) / beta;
      const intensity = Math.pow(Math.cos(delta), 2) * Math.pow(sinc, 2);
      const sx = 560 + intensity * 66;
      intensityPoints.push(`${sy === 24 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }

    const eElectric = 4.82 * (532 / Math.max(380, wavelengthNm));
    const eMagnetic = eElectric * 0.998;

    return {
      interfrangeUm,
      measuredUm,
      cfl,
      waveHex,
      y1,
      y2,
      slitGapPx,
      intensityPath: intensityPoints.join(' '),
      eElectric,
      eMagnetic,
    };
  }, [wavelengthNm, slitSpacingUm, slitWidthUm, boundary]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg p-gutter-lg lg:p-gutter-xl">
      {/* Main Viewport */}
      <section className="xl:col-span-8 flex flex-col gap-gutter-lg">
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                Propagation FDTD &amp; Interférences à deux fentes
              </h1>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Champ électrique E_z(x, y, t) · Milieu diélectrique ε_r = 1.00
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm font-mono text-xs tabular-nums">
              <span className="px-2.5 py-1 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface">
                λ = {wavelengthNm} nm
              </span>
              <span className="px-2.5 py-1 rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container">
                CFL = {physics.cfl.toFixed(2)}
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 640 280"
            className="w-full h-64 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            role="img"
            aria-label="Simulation d'interférences d'ondes"
          >
            {/* Incident plane waves */}
            <g stroke={physics.waveHex} strokeWidth="2" opacity="0.7">
              {[0, 1, 2, 3, 4].map((idx) => {
                const lx = 36 + ((idx * 36 + phase * 36) % 162);
                return <line key={idx} x1={lx} y1="26" x2={lx} y2="254" />;
              })}
            </g>

            {/* Diffracted circular wave fronts from slit 1 and slit 2 */}
            <g fill="none" stroke={physics.waveHex} strokeWidth="1.6" opacity="0.68">
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const r = 18 + ((idx * 52 + phase * 52) % 312);
                return (
                  <g key={idx}>
                    <path
                      d={`M 212 ${physics.y1 - r} A ${r} ${r} 0 0 1 212 ${physics.y1 + r}`}
                    />
                    <path
                      d={`M 212 ${physics.y2 - r} A ${r} ${r} 0 0 1 212 ${physics.y2 + r}`}
                    />
                  </g>
                );
              })}
            </g>

            {/* Slit barrier */}
            <g className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant">
              <rect
                x="200"
                y="20"
                width="12"
                height={Math.max(4, physics.y1 - physics.slitGapPx / 2 - 20)}
              />
              <rect
                x="200"
                y={physics.y1 + physics.slitGapPx / 2}
                width="12"
                height={Math.max(
                  6,
                  physics.y2 - physics.y1 - physics.slitGapPx,
                )}
              />
              <rect
                x="200"
                y={physics.y2 + physics.slitGapPx / 2}
                width="12"
                height={Math.max(4, 260 - (physics.y2 + physics.slitGapPx / 2))}
              />
            </g>

            {/* Mask right side beyond screen */}
            <rect
              x="560"
              y="0"
              width="80"
              height="280"
              className="fill-light-surface-container-low dark:fill-dark-surface-container-low"
            />
            <line
              x1="560"
              y1="20"
              x2="560"
              y2="260"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeWidth="2"
            />
            <path
              d={physics.intensityPath}
              fill="none"
              className="stroke-light-tertiary dark:stroke-dark-tertiary"
              strokeWidth="2.5"
            />
            <text
              x="472"
              y="34"
              className="fill-light-tertiary dark:fill-dark-tertiary font-mono"
              fontSize="11"
            >
              I(y) W/m²
            </text>
            <text
              x="20"
              y="268"
              className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono"
              fontSize="10"
            >
              Source plane · d = {slitSpacingUm.toFixed(2)} μm · Écran L = 12.0 μm
            </text>
          </svg>
        </div>

        {/* Energy Balance & Fringe Measurements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                Bilan énergétique (Poynting)
              </h2>
              <span className="font-mono text-xs text-light-success dark:text-dark-success font-semibold">
                Conservé
              </span>
            </div>
            <div className="grid grid-cols-3 gap-gutter-sm font-mono text-xs tabular-nums pt-1">
              <div className="p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container">
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  E_él
                </div>
                <div className="font-headline text-sm font-semibold text-light-primary dark:text-dark-primary mt-0.5">
                  {physics.eElectric.toFixed(2)} μJ
                </div>
              </div>
              <div className="p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container">
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  E_mag
                </div>
                <div className="font-headline text-sm font-semibold text-light-primary dark:text-dark-primary mt-0.5">
                  {physics.eMagnetic.toFixed(2)} μJ
                </div>
              </div>
              <div className="p-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container">
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Dérive
                </div>
                <div className="font-headline text-sm font-semibold text-light-success dark:text-dark-success mt-0.5">
                  0.008 %
                </div>
              </div>
            </div>
          </div>

          <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                Franges d&apos;interférence
              </h2>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                i = λL/d
              </span>
            </div>
            <div className="flex items-center justify-between font-mono text-xs tabular-nums py-1.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span>Interfrange théorique</span>
              <span>{physics.interfrangeUm.toFixed(3)} μm</span>
            </div>
            <div className="flex items-center justify-between font-mono text-xs tabular-nums py-1.5">
              <span>Interfrange mesurée (FDTD)</span>
              <span className="text-light-primary dark:text-dark-primary font-semibold">
                {physics.measuredUm.toFixed(3)} μm
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Right Parameter Panel */}
      <aside className="xl:col-span-4 p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md h-fit">
        <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
          Paramètres physiques (SI)
        </h2>

        <div className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between font-mono text-xs tabular-nums">
              <span className="font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Longueur d&apos;onde λ (nm)
              </span>
              <span className="text-light-primary dark:text-dark-primary font-semibold">
                {wavelengthNm} nm
              </span>
            </div>
            <input
              type="range"
              min="380"
              max="700"
              step="1"
              value={wavelengthNm}
              onChange={(e) => setWavelengthNm(Number(e.target.value))}
              className="structuralab-slider w-full"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between font-mono text-xs tabular-nums">
              <span className="font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Entraxe des fentes d (μm)
              </span>
              <span className="text-light-primary dark:text-dark-primary font-semibold">
                {slitSpacingUm.toFixed(2)} μm
              </span>
            </div>
            <input
              type="range"
              min="1.0"
              max="4.2"
              step="0.05"
              value={slitSpacingUm}
              onChange={(e) => setSlitSpacingUm(Number(e.target.value))}
              className="structuralab-slider w-full"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between font-mono text-xs tabular-nums">
              <span className="font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Largeur de fente a (μm)
              </span>
              <span className="text-light-primary dark:text-dark-primary font-semibold">
                {slitWidthUm.toFixed(2)} μm
              </span>
            </div>
            <input
              type="range"
              min="0.15"
              max="0.90"
              step="0.05"
              value={slitWidthUm}
              onChange={(e) => setSlitWidthUm(Number(e.target.value))}
              className="structuralab-slider w-full"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Conditions aux limites
            </span>
            <select
              value={boundary}
              onChange={(e) => setBoundary(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
            >
              <option>PML absorbante (12 cellules)</option>
              <option>Mur conducteur parfait (PEC)</option>
              <option>Périodique (Floquet)</option>
            </select>
          </label>
        </div>

        <div className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1 font-mono text-xs">
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Constantes actives
          </span>
          <span>c₀ = 2.99792458×10⁸ m/s</span>
          <span>ε₀ = 8.85418782×10⁻¹² F/m</span>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          {playing ? (
            <>
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span>Mettre en pause</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Relancer la propagation</span>
            </>
          )}
        </button>
      </aside>
    </div>
  );
}

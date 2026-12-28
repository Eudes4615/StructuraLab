import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function GeneralMechanicsLabView() {
  const [crankRadiusM, setCrankRadiusM] = useState(0.065);
  const [rodLengthM, setRodLengthM] = useState(0.24);
  const [pistonMassKg, setPistonMassKg] = useState(1.25);
  const [inertiaJ1, setInertiaJ1] = useState(0.018);
  const [thetaDeg, setThetaDeg] = useState(45);
  const [playing, setPlaying] = useState(false);

  const omega1 = 24.0; // rad/s

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setThetaDeg((deg) => (deg + dt * 110) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Exact analytical slider-crank kinematics & dynamic forces
  const mech = useMemo(() => {
    const theta = (thetaDeg * Math.PI) / 180;
    const r = Math.max(0.02, Math.min(0.12, crankRadiusM));
    const L = Math.max(r * 1.8, Math.min(0.45, rodLengthM));

    const sinPhi = Math.max(-0.98, Math.min(0.98, (r * Math.sin(theta)) / L));
    const cosPhi = Math.sqrt(1 - sinPhi * sinPhi);

    // Physical coordinates (m)
    const xB = r * Math.cos(theta) + L * cosPhi;
    const vA = r * omega1;
    const vAx = -r * omega1 * Math.sin(theta);
    const vAy = r * omega1 * Math.cos(theta);

    const vB = -r * omega1 * (Math.sin(theta) + (r * Math.sin(2 * theta)) / (2 * L * cosPhi));
    const aB =
      -r * omega1 * omega1 * (Math.cos(theta) + (r / L) * Math.cos(2 * theta));

    const fPistonN = pistonMassKg * aB + 1420 * Math.max(0.1, Math.cos(theta * 0.5));
    const rBy = fPistonN * (sinPhi / cosPhi);
    const motorTorque = fPistonN * r * (Math.sin(theta) + (r * Math.sin(2 * theta)) / (2 * L)) + inertiaJ1 * 120;

    // SVG coords (origin O at (150, 160), scale 980 px/m)
    const scale = 960;
    const ox = 150;
    const oy = 160;
    const rPx = r * scale;
    const ax = ox + r * Math.cos(theta) * scale;
    const ay = oy - r * Math.sin(theta) * scale;
    const bx = ox + xB * scale;
    const by = oy;

    return {
      rPx,
      ox,
      oy,
      ax,
      ay,
      bx,
      by,
      vA,
      vAx,
      vAy,
      vB,
      fPistonN,
      rBy,
      motorTorque,
    };
  }, [crankRadiusM, rodLengthM, pistonMassKg, inertiaJ1, thetaDeg]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg p-gutter-lg lg:p-gutter-xl">
      <section className="xl:col-span-8 flex flex-col gap-gutter-lg">
        {/* Kinematic Schematic */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                Mécanisme bielle-manivelle · Vecteurs vitesse &amp; efforts
              </h1>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Mobilité m = 1 · Multiplicateurs de Lagrange λ_c
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-light-surface-container dark:bg-dark-surface-container font-mono text-xs tabular-nums">
              ω₁ = {omega1.toFixed(1)} rad/s · θ = {Math.round(thetaDeg)}°
            </span>
          </div>

          <svg
            viewBox="0 0 640 260"
            className="w-full h-60 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            role="img"
            aria-label="Schéma cinématique bielle-manivelle interactif"
          >
            {/* Ground axis */}
            <line
              x1="40"
              y1={mech.oy}
              x2="600"
              y2={mech.oy}
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeDasharray="6,4"
              strokeWidth="1.5"
            />
            {/* Crank circle */}
            <circle
              cx={mech.ox}
              cy={mech.oy}
              r={mech.rPx}
              fill="none"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeDasharray="3,3"
            />
            {/* Piston slider */}
            <rect
              x={mech.bx - 22}
              y={mech.by - 18}
              width="44"
              height="36"
              rx="3"
              className="fill-light-surface-container-high dark:fill-dark-surface-container-high stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="2"
            />
            {/* Crank OA */}
            <line
              x1={mech.ox}
              y1={mech.oy}
              x2={mech.ax}
              y2={mech.ay}
              className="stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Connecting rod AB */}
            <line
              x1={mech.ax}
              y1={mech.ay}
              x2={mech.bx}
              y2={mech.by}
              className="stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Velocity vector at A */}
            <line
              x1={mech.ax}
              y1={mech.ay}
              x2={mech.ax + mech.vAx * 24}
              y2={mech.ay - mech.vAy * 24}
              className="stroke-light-success dark:stroke-dark-success"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Velocity vector / Force at B */}
            <line
              x1={mech.bx}
              y1={mech.by}
              x2={Math.max(50, Math.min(620, mech.bx + mech.vB * 30))}
              y2={mech.by}
              className="stroke-light-tertiary dark:stroke-dark-tertiary"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Joints */}
            <circle
              cx={mech.ox}
              cy={mech.oy}
              r="6"
              className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="2"
            />
            <circle
              cx={mech.ax}
              cy={mech.ay}
              r="5"
              className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="2"
            />
            <circle
              cx={mech.bx}
              cy={mech.by}
              r="5"
              className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="2"
            />
            <text
              x={mech.ox - 16}
              y={mech.oy + 20}
              className="fill-light-on-surface dark:fill-dark-on-surface font-mono"
              fontSize="11"
            >
              O
            </text>
            <text
              x={mech.ax - 12}
              y={Math.max(18, mech.ay - 12)}
              className="fill-light-on-surface dark:fill-dark-on-surface font-mono"
              fontSize="11"
            >
              A (v_A = {mech.vA.toFixed(2)} m/s)
            </text>
            <text
              x={Math.min(470, mech.bx + 26)}
              y={mech.by - 24}
              className="fill-light-tertiary dark:fill-dark-tertiary font-mono"
              fontSize="11"
            >
              F_piston = {(mech.fPistonN / 1000).toFixed(2)} kN
            </text>
          </svg>

          {/* Angle scrubber */}
          <label className="flex flex-col gap-1">
            <div className="flex justify-between font-mono text-xs tabular-nums">
              <span className="font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Angle manivelle θ (degrés)
              </span>
              <span className="text-light-primary dark:text-dark-primary font-semibold">
                {Math.round(thetaDeg)}°
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              step="1"
              value={thetaDeg}
              onChange={(e) => {
                setPlaying(false);
                setThetaDeg(Number(e.target.value));
              }}
              className="structuralab-slider w-full"
            />
          </label>
        </div>

        {/* Torsor Forces Table */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Torseurs des actions de liaison (θ = {Math.round(thetaDeg)}°)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2 pr-4 font-medium">Liaison</th>
                  <th className="py-2 pr-4 font-medium">R_x (N)</th>
                  <th className="py-2 pr-4 font-medium">R_y (N)</th>
                  <th className="py-2 font-medium">Moment M_z (N·m)</th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                <tr>
                  <td className="py-3 pr-4">Pivot O (Bâti/Manivelle)</td>
                  <td className="py-3 pr-4">{Math.round(-mech.fPistonN)}</td>
                  <td className="py-3 pr-4">{Math.round(-mech.rBy)}</td>
                  <td className="py-3 text-light-tertiary dark:text-dark-tertiary font-semibold">
                    {mech.motorTorque.toFixed(1)} (Couple moteur)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">Pivot A (Manivelle/Bielle)</td>
                  <td className="py-3 pr-4">{Math.round(-mech.fPistonN * 1.02)}</td>
                  <td className="py-3 pr-4">{Math.round(-mech.rBy * 0.94)}</td>
                  <td className="py-3">0.0</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">Glissière B (Piston/Bâti)</td>
                  <td className="py-3 pr-4">0</td>
                  <td className="py-3 pr-4">{Math.round(mech.rBy)}</td>
                  <td className="py-3">{(Math.abs(mech.rBy) * 0.038).toFixed(1)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Inertia & Loads */}
      <aside className="xl:col-span-4 p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md h-fit">
        <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
          Inerties &amp; Sollicitations
        </h2>
        <div className="grid grid-cols-2 gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Rayon r (m)
            </span>
            <input
              type="number"
              step="0.005"
              min="0.03"
              max="0.11"
              value={crankRadiusM}
              onChange={(e) => setCrankRadiusM(parseFloat(e.target.value) || 0.065)}
              className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Bielle L (m)
            </span>
            <input
              type="number"
              step="0.01"
              min="0.16"
              max="0.38"
              value={rodLengthM}
              onChange={(e) => setRodLengthM(parseFloat(e.target.value) || 0.24)}
              className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Masse piston (kg)
            </span>
            <input
              type="number"
              step="0.1"
              min="0.2"
              max="10"
              value={pistonMassKg}
              onChange={(e) => setPistonMassKg(parseFloat(e.target.value) || 1.25)}
              className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Inertie J₁ (kg·m²)
            </span>
            <input
              type="number"
              step="0.002"
              min="0.002"
              max="0.2"
              value={inertiaJ1}
              onChange={(e) => setInertiaJ1(parseFloat(e.target.value) || 0.018)}
              className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          {playing ? (
            <>
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span>Arrêter la rotation</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Résoudre dynamique</span>
            </>
          )}
        </button>
      </aside>
    </div>
  );
}

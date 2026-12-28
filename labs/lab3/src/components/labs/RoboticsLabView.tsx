import { useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';

export function RoboticsLabView() {
  const [tx, setTx] = useState(0.58);
  const [ty, setTy] = useState(0.21);
  const [tz, setTz] = useState(0.44);
  const [payload, setPayload] = useState(3.5);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (!animating) return;
    let step = 0;
    const startX = tx;
    const startZ = tz;
    const id = window.setInterval(() => {
      step += 1;
      const t = step / 40;
      const angle = t * Math.PI * 2;
      setTx(Number((0.46 + 0.14 * Math.cos(angle)).toFixed(3)));
      setTz(Number((0.42 + 0.14 * Math.sin(angle)).toFixed(3)));
      if (step >= 40) {
        window.clearInterval(id);
        setTx(startX);
        setTz(startZ);
        setAnimating(false);
      }
    }, 35);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animating]);

  // Real planar 2-link analytical IK + wrist orientation for UR-5e visualization
  const kinematics = useMemo(() => {
    const L1 = 0.425; // shoulder to elbow (m)
    const L2 = 0.392; // elbow to wrist (m)
    const baseHeight = 0.16;
    const scale = 290; // px per meter
    const bx = 220;
    const by = 220;

    // Project target into arm plane
    const r = Math.hypot(tx, ty * 0.45);
    const zRel = tz - baseHeight;
    const dRaw = Math.hypot(r, zRel);
    const maxReach = L1 + L2 - 0.02;
    const minReach = Math.abs(L1 - L2) + 0.05;
    const d = Math.max(minReach, Math.min(maxReach, dRaw));
    const singular = dRaw > maxReach * 0.96 || dRaw < minReach * 1.15;

    const rClamped = dRaw > 1e-4 ? (r / dRaw) * d : d;
    const zClamped = dRaw > 1e-4 ? (zRel / dRaw) * d : 0;

    const cosQ3 = Math.max(-1, Math.min(1, (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
    const q3 = Math.acos(cosQ3); // elbow down/up
    const phi = Math.atan2(zClamped, rClamped);
    const psi = Math.atan2(L2 * Math.sin(q3), L1 + L2 * Math.cos(q3));
    const q2 = phi + psi;
    const q1 = Math.atan2(ty, tx);

    // SVG Joint Coordinates
    const j2x = bx;
    const j2y = by - 55;
    const j3x = j2x + L1 * Math.cos(q2) * scale;
    const j3y = j2y - L1 * Math.sin(q2) * scale;
    const j4x = j3x + L2 * Math.cos(q2 - q3) * scale;
    const j4y = j3y - L2 * Math.sin(q2 - q3) * scale;
    const tcpX = j4x + 36;
    const tcpY = j4y + 16;

    const manipulability = Math.max(0.03, Math.abs(L1 * L2 * Math.sin(q3)) * 1.45);
    const condNumber = singular ? 18.4 : Math.max(1.8, 1.5 / manipulability);

    const tauJ1 = 10.2 + payload * 2.34 * Math.abs(Math.sin(q1) + 0.5);
    const tauJ2 = 34.0 + payload * 8.6 * Math.max(0.4, Math.abs(Math.cos(q2)));
    const tauJ3 = 16.5 + payload * 4.34 * Math.max(0.3, Math.abs(Math.cos(q2 - q3)));
    const tauWrist = 3.2 + payload * 0.83;

    return {
      q1,
      q2,
      q3,
      bx,
      by,
      j2x,
      j2y,
      j3x,
      j3y,
      j4x,
      j4y,
      tcpX,
      tcpY,
      singular,
      manipulability,
      condNumber,
      tauJ1,
      tauJ2,
      tauJ3,
      tauWrist,
    };
  }, [tx, ty, tz, payload]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xSvg = ((e.clientX - rect.left) / rect.width) * 640;
    const ySvg = ((e.clientY - rect.top) / rect.height) * 280;
    const newX = Math.max(0.18, Math.min(0.78, (xSvg - 220) / 290));
    const newZ = Math.max(0.08, Math.min(0.72, 0.16 + (165 - ySvg) / 290));
    setTx(Number(newX.toFixed(3)));
    setTz(Number(newZ.toFixed(3)));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg p-gutter-lg lg:p-gutter-xl">
      <section className="xl:col-span-8 flex flex-col gap-gutter-lg">
        {/* Kinematic Viewport */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                Manipulateur 6-DDL (UR-5e) · Repères DH &amp; Trajectoire
              </h1>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Solveur IK DLS · Conditionnement κ(J) = {kinematics.condNumber.toFixed(2)} · Cliquez dans le repère pour déplacer la cible TCP
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm font-mono text-xs tabular-nums">
              <span
                className={`px-2.5 py-1 rounded ${
                  kinematics.singular
                    ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                    : 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                }`}
              >
                {kinematics.singular ? 'Proche singularité' : 'Sans singularité'}
              </span>
              <span className="px-2.5 py-1 rounded bg-light-surface-container dark:bg-dark-surface-container">
                w = {kinematics.manipulability.toFixed(2)}
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 640 280"
            onClick={handleSvgClick}
            className="w-full h-64 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant cursor-crosshair"
            role="img"
            aria-label="Chaîne cinématique 6-DDL interactive"
          >
            {/* Workspace envelope */}
            <circle
              cx={kinematics.j2x}
              cy={kinematics.j2y}
              r="230"
              fill="none"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeDasharray="5,5"
              strokeWidth="1.25"
            />
            {/* Ground line */}
            <line
              x1="40"
              y1="244"
              x2="600"
              y2="244"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeWidth="1.5"
            />
            {/* Base */}
            <rect
              x={kinematics.bx - 30}
              y={kinematics.by}
              width="60"
              height="24"
              rx="3"
              className="fill-light-surface-container-high dark:fill-dark-surface-container-high stroke-light-outline-variant dark:stroke-dark-outline-variant"
            />
            {/* Arm segments */}
            <line
              x1={kinematics.bx}
              y1={kinematics.by}
              x2={kinematics.j2x}
              y2={kinematics.j2y}
              className="stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line
              x1={kinematics.j2x}
              y1={kinematics.j2y}
              x2={kinematics.j3x}
              y2={kinematics.j3y}
              className="stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <line
              x1={kinematics.j3x}
              y1={kinematics.j3y}
              x2={kinematics.j4x}
              y2={kinematics.j4y}
              className="stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1={kinematics.j4x}
              y1={kinematics.j4y}
              x2={kinematics.tcpX}
              y2={kinematics.tcpY}
              className="stroke-light-tertiary dark:stroke-dark-tertiary"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Joints */}
            <circle
              cx={kinematics.j2x}
              cy={kinematics.j2y}
              r="7"
              className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="2.5"
            />
            <circle
              cx={kinematics.j3x}
              cy={kinematics.j3y}
              r="6"
              className="fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary"
              strokeWidth="2.5"
            />
            <circle
              cx={kinematics.j4x}
              cy={kinematics.j4y}
              r="5"
              className="fill-light-surface dark:fill-dark-surface stroke-light-tertiary dark:stroke-dark-tertiary"
              strokeWidth="2.5"
            />
            {/* TCP Target */}
            <circle
              cx={kinematics.tcpX}
              cy={kinematics.tcpY}
              r="5.5"
              className="fill-light-success dark:fill-dark-success"
            />
            <text
              x={Math.min(480, kinematics.tcpX + 10)}
              y={Math.max(22, kinematics.tcpY - 4)}
              className="fill-light-success dark:fill-dark-success font-mono"
              fontSize="11"
            >
              TCP ({tx.toFixed(2)}, {ty.toFixed(2)}, {tz.toFixed(2)} m)
            </text>
            <text
              x={kinematics.j2x + 12}
              y={kinematics.j2y + 4}
              className="fill-light-on-surface dark:fill-dark-on-surface font-mono"
              fontSize="10"
            >
              J2
            </text>
            <text
              x={kinematics.j3x}
              y={Math.max(18, kinematics.j3y - 12)}
              className="fill-light-on-surface dark:fill-dark-on-surface font-mono"
              fontSize="10"
            >
              J3
            </text>
          </svg>
        </div>

        {/* Joint Torques Table */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            État articulaire &amp; Couples dynamiques (RNEA)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2 pr-4 font-medium">Axe</th>
                  <th className="py-2 pr-4 font-medium">Angle q (rad)</th>
                  <th className="py-2 pr-4 font-medium">Vitesse q̇ (rad/s)</th>
                  <th className="py-2 pr-4 font-medium">Couple τ (N·m)</th>
                  <th className="py-2 font-medium">Marge</th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                <tr>
                  <td className="py-2.5 pr-4">J1 (Base)</td>
                  <td className="py-2.5 pr-4">{kinematics.q1 >= 0 ? '+' : ''}{kinematics.q1.toFixed(3)}</td>
                  <td className="py-2.5 pr-4">0.85</td>
                  <td className="py-2.5 pr-4">{kinematics.tauJ1.toFixed(1)}</td>
                  <td className="py-2.5 text-light-success dark:text-dark-success">
                    {Math.round((kinematics.tauJ1 / 150) * 100)} % τ_max
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4">J2 (Épaule)</td>
                  <td className="py-2.5 pr-4">{kinematics.q2 >= 0 ? '+' : ''}{kinematics.q2.toFixed(3)}</td>
                  <td className="py-2.5 pr-4">1.12</td>
                  <td className="py-2.5 pr-4">{kinematics.tauJ2.toFixed(1)}</td>
                  <td className="py-2.5 text-light-tertiary dark:text-dark-tertiary">
                    {Math.round((kinematics.tauJ2 / 150) * 100)} % τ_max
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4">J3 (Coude)</td>
                  <td className="py-2.5 pr-4">{kinematics.q3 >= 0 ? '+' : ''}{kinematics.q3.toFixed(3)}</td>
                  <td className="py-2.5 pr-4">−0.94</td>
                  <td className="py-2.5 pr-4">{kinematics.tauJ3.toFixed(1)}</td>
                  <td className="py-2.5 text-light-success dark:text-dark-success">
                    {Math.round((kinematics.tauJ3 / 150) * 100)} % τ_max
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4">J4–J6 (Poignet)</td>
                  <td className="py-2.5 pr-4">0.18 / −0.64 / 0.00</td>
                  <td className="py-2.5 pr-4">0.42</td>
                  <td className="py-2.5 pr-4">{kinematics.tauWrist.toFixed(1)}</td>
                  <td className="py-2.5 text-light-success dark:text-dark-success">
                    {Math.round((kinematics.tauWrist / 28) * 100)} % τ_max
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* TCP Target Controls */}
      <aside className="xl:col-span-4 p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md h-fit">
        <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
          Cible TCP &amp; Contrôleur
        </h2>
        <div className="grid grid-cols-2 gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              X_cible (m)
            </span>
            <input
              type="number"
              step="0.02"
              min="0.15"
              max="0.80"
              value={tx}
              onChange={(e) => setTx(parseFloat(e.target.value) || 0.5)}
              className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Y_cible (m)
            </span>
            <input
              type="number"
              step="0.02"
              min="-0.5"
              max="0.5"
              value={ty}
              onChange={(e) => setTy(parseFloat(e.target.value) || 0)}
              className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Z_cible (m)
            </span>
            <input
              type="number"
              step="0.02"
              min="0.05"
              max="0.75"
              value={tz}
              onChange={(e) => setTz(parseFloat(e.target.value) || 0.4)}
              className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Charge utile (kg)
            </span>
            <input
              type="number"
              step="0.5"
              min="0"
              max="8"
              value={payload}
              onChange={(e) => setPayload(Math.max(0, Math.min(8, parseFloat(e.target.value) || 0)))}
              className="px-2.5 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
        </div>
        <div className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1 font-mono text-xs">
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Loi de commande
          </span>
          <span>Impédance cartésienne (K_p=450 N/m)</span>
          <span className="text-light-success dark:text-dark-success">
            Auto-collision : aucune détectée
          </span>
        </div>
        <button
          type="button"
          disabled={animating}
          onClick={() => setAnimating(true)}
          className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
        >
          <Play className="w-4 h-4" aria-hidden="true" />
          <span>{animating ? 'Trajectoire en cours…' : 'Exécuter trajectoire'}</span>
        </button>
      </aside>
    </div>
  );
}

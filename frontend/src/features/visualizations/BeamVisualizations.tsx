import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { VisualizationData } from "../../services/api";
import {
  autoAmplification,
  diagramBounds,
  formatSi,
  prepareDeflection,
  scaleSeries,
  type ScaledPoint,
} from "./visualizationModel";

/**
 * Visualisations P2-A3.
 *
 * Toutes les valeurs affichées proviennent strictement de `VisualizationData`
 * retourné par le backend et traité par `visualizationModel.ts`.
 */

interface DiagramProps {
  title: string;
  subtitle: string;
  points: ScaledPoint[];
  bounds: ReturnType<typeof diagramBounds>;
  strokeClass: string;
  fillClass: string;
  dotClass: string;
}

function Diagram({
  title,
  subtitle,
  points,
  bounds,
  strokeClass,
  fillClass,
  dotClass,
}: DiagramProps) {
  if (!bounds || points.length === 0) {
    return (
      <figure className="mvp-card">
        <figcaption className="font-headline text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
          {title}
        </figcaption>
        <p className="mt-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Aucune donnée pour ce diagramme.
        </p>
      </figure>
    );
  }

  const width = 680;
  const height = 210;
  const padL = 76;
  const padR = 24;
  const padT = 22;
  const padB = 32;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const zeroY = padT + plotH / 2;

  const toSvgX = (x: number) => padL + x * plotW;
  const toSvgY = (value: number) => zeroY - value * (plotH / 2 - 4);

  const linePath = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${toSvgX(point.x).toFixed(2)} ${toSvgY(point.value).toFixed(2)}`,
    )
    .join(" ");

  const firstX = toSvgX(points[0].x).toFixed(2);
  const lastX = toSvgX(points[points.length - 1].x).toFixed(2);
  const areaPath = `${linePath} L ${lastX} ${zeroY.toFixed(2)} L ${firstX} ${zeroY.toFixed(2)} Z`;

  const amplitude = Math.max(Math.abs(bounds.minValue), Math.abs(bounds.maxValue));
  const peakPoint = points.reduce<ScaledPoint | null>((best, pt) => {
    if (!best || Math.abs(pt.value) > Math.abs(best.value)) return pt;
    return best;
  }, null);

  return (
    <figure className="mvp-card flex flex-col gap-3">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-col gap-0.5">
          <span className="font-headline text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
            {title}
          </span>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {subtitle} — axe x : {bounds.unitX} ; ordonnée : {bounds.unit}
          </span>
        </div>
        <div className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
          min {formatSi(bounds.minValue, bounds.unit)} · max {formatSi(bounds.maxValue, bounds.unit)}
        </div>
      </figcaption>

      <div className="w-full overflow-hidden rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/80 dark:border-dark-outline-variant/80 p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={title}
          className="w-full h-auto block"
        >
          {/* Horizontal gridlines */}
          {[-1, -0.5, 0.5, 1].map((level) => (
            <line
              key={`h-${level}`}
              x1={padL}
              y1={toSvgY(level)}
              x2={width - padR}
              y2={toSvgY(level)}
              className="stroke-light-outline-variant/50 dark:stroke-dark-outline-variant/60"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
          ))}

          {/* Vertical span gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => (
            <line
              key={`v-${frac}`}
              x1={toSvgX(frac)}
              y1={padT}
              x2={toSvgX(frac)}
              y2={height - padB}
              className="stroke-light-outline-variant/50 dark:stroke-dark-outline-variant/60"
              strokeWidth="1"
            />
          ))}

          {/* Zero datum axis */}
          <line
            x1={padL}
            y1={zeroY}
            x2={width - padR}
            y2={zeroY}
            className="stroke-light-outline dark:stroke-dark-outline"
            strokeWidth="1.25"
          />

          {/* Shaded area under curve */}
          <path d={areaPath} className={fillClass} stroke="none" />

          {/* Main curve */}
          <path
            d={linePath}
            fill="none"
            className={strokeClass}
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Peak marker */}
          {peakPoint && Math.abs(peakPoint.value) > 0 && (
            <circle
              cx={toSvgX(peakPoint.x)}
              cy={toSvgY(peakPoint.value)}
              r="4"
              className={dotClass}
            />
          )}

          {/* Y-axis ticks */}
          <text
            x={padL - 8}
            y={toSvgY(1) + 4}
            textAnchor="end"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] tabular-nums"
          >
            {amplitude > 0 ? `+${amplitude.toLocaleString("fr-FR", { maximumFractionDigits: 2 })}` : "0"}
          </text>
          <text
            x={padL - 8}
            y={zeroY + 4}
            textAnchor="end"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] tabular-nums"
          >
            0
          </text>
          <text
            x={padL - 8}
            y={toSvgY(-1) + 4}
            textAnchor="end"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] tabular-nums"
          >
            {amplitude > 0 ? `-${amplitude.toLocaleString("fr-FR", { maximumFractionDigits: 2 })}` : "0"}
          </text>

          {/* Unit caption top right */}
          <text
            x={width - padR}
            y={padT - 7}
            textAnchor="end"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
          >
            [{bounds.unit}]
          </text>

          {/* X-axis endpoints */}
          <text
            x={padL}
            y={height - 10}
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] tabular-nums"
          >
            {formatSi(bounds.minX, bounds.unitX)}
          </text>
          <text
            x={padL + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] tabular-nums"
          >
            {formatSi((bounds.minX + bounds.maxX) / 2, bounds.unitX)}
          </text>
          <text
            x={width - padR}
            y={height - 10}
            textAnchor="end"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] tabular-nums"
          >
            {formatSi(bounds.maxX, bounds.unitX)}
          </text>
        </svg>
      </div>
    </figure>
  );
}

export interface BeamVisualizationsProps {
  data: VisualizationData;
}

export function BeamVisualizations({ data }: BeamVisualizationsProps) {
  const [manualAmplification, setManualAmplification] = useState<string>("");
  const auto = useMemo(() => autoAmplification(data.deflection), [data.deflection]);
  const manualValue = Number(manualAmplification);
  const amplification =
    manualAmplification.trim() !== "" && Number.isFinite(manualValue) && manualValue > 0
      ? manualValue
      : auto;

  const shearScaled = useMemo(() => scaleSeries(data.shearForce), [data.shearForce]);
  const momentScaled = useMemo(() => scaleSeries(data.bendingMoment), [data.bendingMoment]);
  const deflectionPoints = useMemo(
    () => prepareDeflection(data.deflection, amplification),
    [data.deflection, amplification],
  );

  const width = 680;
  const height = 220;
  const padL = 76;
  const padR = 24;
  const padT = 26;
  const padB = 34;
  const plotW = width - padL - padR;
  const initialY = padT + (height - padT - padB) * 0.34;
  const toSvgX = (x: number) => padL + x * plotW;

  const deformedPath = deflectionPoints
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${toSvgX(point.x).toFixed(2)} ${(initialY + point.y * (height / 2)).toFixed(2)}`,
    )
    .join(" ");

  const deformedAreaPath =
    deflectionPoints.length > 0
      ? `${deformedPath} L ${toSvgX(deflectionPoints[deflectionPoints.length - 1].x).toFixed(2)} ${initialY.toFixed(2)} L ${toSvgX(deflectionPoints[0].x).toFixed(2)} ${initialY.toFixed(2)} Z`
      : "";

  const shearBounds = diagramBounds(data.shearForce);
  const momentBounds = diagramBounds(data.bendingMoment);
  const deflectionBounds = diagramBounds(data.deflection);

  const maxAbsShear = shearBounds
    ? Math.max(Math.abs(shearBounds.minValue), Math.abs(shearBounds.maxValue))
    : null;
  const maxAbsMoment = momentBounds
    ? Math.max(Math.abs(momentBounds.minValue), Math.abs(momentBounds.maxValue))
    : null;
  const maxAbsDeflection = deflectionBounds
    ? Math.max(Math.abs(deflectionBounds.minValue), Math.abs(deflectionBounds.maxValue))
    : null;

  const isValid = data.validationState === "valid";
  const isWarning = data.validationState === "numerical_warning";

  return (
    <section aria-labelledby="visualizations-title" className="flex flex-col gap-5">
      {/* Header & Simulation Telemetry */}
      <div className="mvp-card flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2
              id="visualizations-title"
              className="font-headline text-xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface"
            >
              Résultats de la simulation
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Simulation <code className="font-mono text-light-primary dark:text-dark-primary">{data.simulationId}</code> — état de validation :{" "}
              <strong className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface">
                {data.validationState}
              </strong>
              .
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-mono text-xs font-medium ${
              isValid
                ? "bg-light-success/10 dark:bg-dark-success/15 text-light-success dark:text-dark-success border-light-success/30 dark:border-dark-success/30"
                : isWarning
                  ? "bg-light-tertiary/10 dark:bg-dark-tertiary/15 text-light-tertiary dark:text-dark-tertiary border-light-tertiary/30 dark:border-dark-tertiary/30"
                  : "bg-light-error/10 dark:bg-dark-error/15 text-light-error dark:text-dark-error border-light-error/30 dark:border-dark-error/30"
            }`}
          >
            {isValid ? (
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : isWarning ? (
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{data.validationState}</span>
          </span>
        </div>

        {/* Key Extremum Readouts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2.5">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Effort tranchant max |V|
            </span>
            <p className="mt-1 font-mono text-base font-semibold tabular-nums text-sky-600 dark:text-sky-400">
              {maxAbsShear !== null && shearBounds ? formatSi(maxAbsShear, shearBounds.unit) : "—"}
            </p>
          </div>
          <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2.5">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Moment fléchissant max |M|
            </span>
            <p className="mt-1 font-mono text-base font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {maxAbsMoment !== null && momentBounds ? formatSi(maxAbsMoment, momentBounds.unit) : "—"}
            </p>
          </div>
          <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2.5">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Flèche maximale |v|
            </span>
            <p className="mt-1 font-mono text-base font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {maxAbsDeflection !== null && deflectionBounds
                ? formatSi(maxAbsDeflection, deflectionBounds.unit)
                : "—"}
            </p>
          </div>
        </div>
      </div>

      {data.warnings.length > 0 ? (
        <div
          role="alert"
          className="rounded-lg border border-light-tertiary/40 dark:border-dark-tertiary/40 bg-light-tertiary/10 dark:bg-dark-tertiary/10 px-4 py-3 text-sm text-light-on-surface dark:text-dark-on-surface"
        >
          <div className="flex items-center gap-2 font-medium text-light-tertiary dark:text-dark-tertiary">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <strong>Avertissements du solveur :</strong>
          </div>
          <ul className="mt-1.5 list-disc pl-6 space-y-1 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {data.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Shear & Bending Moment Diagrams */}
      <div className="grid grid-cols-1 gap-4">
        <Diagram
          title="Effort tranchant V(x)"
          subtitle="Distribution le long de la fibre neutre"
          points={shearScaled}
          bounds={shearBounds}
          strokeClass="stroke-sky-600 dark:stroke-sky-400"
          fillClass="fill-sky-600/12 dark:fill-sky-400/15"
          dotClass="fill-sky-600 dark:fill-sky-400"
        />
        <Diagram
          title="Moment fléchissant M(x)"
          subtitle="Sollicitation de flexion en section droite"
          points={momentScaled}
          bounds={momentBounds}
          strokeClass="stroke-amber-600 dark:stroke-amber-400"
          fillClass="fill-amber-600/12 dark:fill-amber-400/15"
          dotClass="fill-amber-600 dark:fill-amber-400"
        />
      </div>

      {/* Amplified Deflection */}
      <figure className="mvp-card flex flex-col gap-3">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex flex-col gap-0.5">
            <span className="font-headline text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Déformée amplifiée v(x)
            </span>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Déformée — géométrie initiale (trait gris) comparée à la déformée amplifiée (trait vert).
            </span>
          </div>
          {deflectionBounds ? (
            <span className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Flèche : min {formatSi(deflectionBounds.minValue, "m")}, max {formatSi(deflectionBounds.maxValue, "m")} (positive vers le bas).
            </span>
          ) : null}
        </figcaption>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2.5 text-xs">
          <label className="flex flex-wrap items-center gap-2 text-light-on-surface dark:text-dark-on-surface font-medium">
            <span>
              Facteur d’amplification (auto :{" "}
              <span className="font-mono tabular-nums">
                {Number.isFinite(auto) ? auto.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : "1"}
              </span>
              )
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={manualAmplification}
              placeholder="Automatique"
              onChange={(event) => setManualAmplification(event.currentTarget.value)}
              className="mvp-input w-32 font-mono tabular-nums"
            />
          </label>
          <span className="font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {" "}
            — facteur appliqué : {amplification.toLocaleString("fr-FR", { maximumFractionDigits: 2 })}
          </span>
        </div>

        {deflectionPoints.length === 0 ? (
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Aucune donnée de déformée.
          </p>
        ) : (
          <div className="w-full overflow-hidden rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/80 dark:border-dark-outline-variant/80 p-2">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label="Déformée amplifiée comparée à la géométrie initiale"
              className="w-full h-auto block"
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => (
                <line
                  key={`dv-${frac}`}
                  x1={toSvgX(frac)}
                  y1={padT}
                  x2={toSvgX(frac)}
                  y2={height - padB}
                  className="stroke-light-outline-variant/50 dark:stroke-dark-outline-variant/60"
                  strokeWidth="1"
                />
              ))}

              {/* Shaded deflection envelope */}
              {deformedAreaPath && (
                <path
                  d={deformedAreaPath}
                  className="fill-emerald-600/12 dark:fill-emerald-400/15"
                  stroke="none"
                />
              )}

              {/* Initial undeformed axis */}
              <line
                x1={padL}
                y1={initialY}
                x2={width - padR}
                y2={initialY}
                className="stroke-light-outline dark:stroke-dark-outline"
                strokeWidth="1.75"
                strokeDasharray="6 4"
              />

              {/* Deformed curve */}
              <path
                d={deformedPath}
                fill="none"
                className="stroke-emerald-600 dark:stroke-emerald-400"
                strokeWidth="2.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Span end markers */}
              <circle
                cx={padL}
                cy={initialY}
                r="3.5"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant"
              />
              <circle
                cx={width - padR}
                cy={initialY}
                r="3.5"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant"
              />

              {/* Labels */}
              <text
                x={padL}
                y={initialY - 10}
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
              >
                Géométrie initiale
              </text>
              <text
                x={width - padR}
                y={initialY - 10}
                textAnchor="end"
                className="fill-emerald-600 dark:fill-emerald-400 font-mono text-[10px]"
              >
                Déformée amplifiée (×{amplification.toLocaleString("fr-FR", { maximumFractionDigits: 1 })})
              </text>
              <text
                x={padL}
                y={height - 10}
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
              >
                x ({deflectionBounds?.unitX ?? "m"}) — flèche en m, positive vers le bas
              </text>
            </svg>
          </div>
        )}
      </figure>
    </section>
  );
}

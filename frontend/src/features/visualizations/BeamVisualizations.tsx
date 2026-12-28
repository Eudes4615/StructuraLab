import { useMemo, useState } from "react";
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
 * Coordination v0 : la proposition isolée `origin/v0/p2-a3-visualization-components`
 * (Next.js, données de démonstration) n'est pas intégrée ; cette implémentation
 * suit le contrat v1.0 via `mapSimulationResult` et n'affiche que des résultats
 * réellement renvoyés par le backend. Aucune fixture n'est présentée comme résultat.
 */

interface DiagramProps {
  title: string;
  points: ScaledPoint[];
  bounds: ReturnType<typeof diagramBounds>;
  stroke: string;
}

function Diagram({ title, points, bounds, stroke }: DiagramProps) {
  if (!bounds || points.length === 0) {
    return (
      <figure>
        <figcaption>{title}</figcaption>
        <p>Aucune donnée pour ce diagramme.</p>
      </figure>
    );
  }
  const width = 640;
  const height = 180;
  const padX = 48;
  const padY = 24;
  const zeroY = padY + height / 2;
  const toSvgX = (x: number) => padX + x * (width - 2 * padX);
  const toSvgY = (value: number) => zeroY - value * (height / 2 - padY);
  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${toSvgX(point.x).toFixed(2)} ${toSvgY(point.value).toFixed(2)}`)
    .join(" ");

  return (
    <figure>
      <figcaption>
        {title} — axe x : {bounds.unitX} ; ordonnée : {bounds.unit}
        {" "}(min {formatSi(bounds.minValue, bounds.unit)}, max {formatSi(bounds.maxValue, bounds.unit)})
      </figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title} width="100%">
        <line x1={padX} y1={zeroY} x2={width - padX} y2={zeroY} stroke="#9aa5b1" strokeWidth="1" />
        <line x1={padX} y1={padY} x2={padX} y2={height - padY} stroke="#9aa5b1" strokeWidth="1" />
        <path d={path} fill="none" stroke={stroke} strokeWidth="2" />
        <text x={padX} y={height - 4} fontSize="11">{formatSi(bounds.minX, bounds.unitX)}</text>
        <text x={width - padX - 48} y={height - 4} fontSize="11">{formatSi(bounds.maxX, bounds.unitX)}</text>
        <text x={width - padX - 48} y={padY} fontSize="11">{bounds.unit}</text>
      </svg>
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
  const amplification = manualAmplification.trim() !== "" && Number.isFinite(manualValue) && manualValue > 0 ? manualValue : auto;

  const shearScaled = useMemo(() => scaleSeries(data.shearForce), [data.shearForce]);
  const momentScaled = useMemo(() => scaleSeries(data.bendingMoment), [data.bendingMoment]);
  const deflectionPoints = useMemo(() => prepareDeflection(data.deflection, amplification), [data.deflection, amplification]);

  const width = 640;
  const height = 200;
  const padX = 48;
  const padY = 28;
  const initialY = padY + height / 3;
  const toSvgX = (x: number) => padX + x * (width - 2 * padX);
  const deformedPath = deflectionPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${toSvgX(point.x).toFixed(2)} ${(initialY + point.y * (height / 2)).toFixed(2)}`)
    .join(" ");

  const shearBounds = diagramBounds(data.shearForce);
  const momentBounds = diagramBounds(data.bendingMoment);
  const deflectionBounds = diagramBounds(data.deflection);

  return (
    <section aria-labelledby="visualizations-title">
      <h2 id="visualizations-title">Résultats de la simulation</h2>
      <p>
        Simulation <code>{data.simulationId}</code> — état de validation : <strong>{data.validationState}</strong>.
      </p>
      {data.warnings.length > 0 ? (
        <div role="alert">
          <strong>Avertissements du solveur :</strong>
          <ul>{data.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
        </div>
      ) : null}

      <Diagram title="Effort tranchant V(x)" points={shearScaled} bounds={shearBounds} stroke="#2563eb" />
      <Diagram title="Moment fléchissant M(x)" points={momentScaled} bounds={momentBounds} stroke="#b45309" />

      <figure>
        <figcaption>
          Déformée — géométrie initiale (trait gris) comparée à la déformée amplifiée (trait vert).
          {deflectionBounds ? ` Flèche : min ${formatSi(deflectionBounds.minValue, "m")}, max ${formatSi(deflectionBounds.maxValue, "m")} (positive vers le bas).` : ""}
        </figcaption>
        <div>
          <label>
            Facteur d’amplification (auto : {Number.isFinite(auto) ? auto.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : "1"}){" "}
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={manualAmplification}
              placeholder="Automatique"
              onChange={(event) => setManualAmplification(event.currentTarget.value)}
            />
          </label>
          <span> — facteur appliqué : {amplification.toLocaleString("fr-FR", { maximumFractionDigits: 2 })}</span>
        </div>
        {deflectionPoints.length === 0 ? (
          <p>Aucune donnée de déformée.</p>
        ) : (
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Déformée amplifiée comparée à la géométrie initiale" width="100%">
            <line x1={padX} y1={initialY} x2={width - padX} y2={initialY} stroke="#9aa5b1" strokeWidth="2" strokeDasharray="6 4" />
            <path d={deformedPath} fill="none" stroke="#15803d" strokeWidth="2" />
            <text x={padX} y={initialY - 8} fontSize="11">Géométrie initiale</text>
            <text x={padX} y={height - 4} fontSize="11">x ({deflectionBounds?.unitX ?? "m"}) — flèche en m, positive vers le bas</text>
          </svg>
        )}
      </figure>
    </section>
  );
}

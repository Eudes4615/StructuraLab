export type SupportConfiguration = "simply_supported" | "cantilever";

export const SUPPORT_CONFIGURATIONS: ReadonlyArray<{
  value: SupportConfiguration;
  label: string;
  description: string;
  arrangement: string;
}> = [
  {
    value: "simply_supported",
    label: "Poutre simplement appuyée",
    description: "Un appui articulé (pin) à gauche et un appui roulant (roller) à droite.",
    arrangement: "pin + roller",
  },
  {
    value: "cantilever",
    label: "Poutre en porte-à-faux",
    description: "Encastrement (fixed) à gauche et extrémité droite libre.",
    arrangement: "fixed + extrémité libre",
  },
];

export interface Quantity {
  value: number;
  unit: "m" | "N" | "N/m";
}

export interface PointForce {
  id: string;
  type: "point_force";
  magnitude: Quantity & { unit: "N" };
  position: Quantity & { unit: "m" };
}

export interface UniformlyDistributedLoad {
  id: string;
  type: "uniformly_distributed_load";
  magnitude: Quantity & { unit: "N/m" };
  start_position: Quantity & { unit: "m" };
  end_position: Quantity & { unit: "m" };
}

export type BeamLoad = PointForce | UniformlyDistributedLoad;

export interface LoadValidationIssue {
  code: "invalid_length" | "no_loads" | "duplicate_id" | "invalid_id" | "non_finite" | "out_of_bounds" | "invalid_interval";
  message: string;
  loadId?: string;
}

/** Vérifications de l’éditeur basées sur le contrat v1.0 et les bornes de la poutre. */
export function validateBeamLoads(loads: readonly BeamLoad[], beamLength: number): LoadValidationIssue[] {
  const issues: LoadValidationIssue[] = [];

  if (!Number.isFinite(beamLength) || beamLength <= 0) {
    issues.push({ code: "invalid_length", message: "La longueur de la poutre doit être un nombre fini strictement positif." });
    return issues;
  }

  if (loads.length === 0) {
    issues.push({ code: "no_loads", message: "Ajoutez au moins une charge avant de lancer une simulation." });
  }

  const ids = new Set<string>();
  for (const load of loads) {
    if (!load.id.trim()) {
      issues.push({ code: "invalid_id", message: "Chaque charge doit avoir un identifiant.", loadId: load.id });
    } else if (ids.has(load.id)) {
      issues.push({ code: "duplicate_id", message: `L’identifiant « ${load.id} » est utilisé plusieurs fois.`, loadId: load.id });
    }
    ids.add(load.id);

    const quantities = load.type === "point_force"
      ? [load.magnitude.value, load.position.value]
      : [load.magnitude.value, load.start_position.value, load.end_position.value];
    if (!quantities.every(Number.isFinite)) {
      issues.push({ code: "non_finite", message: "Les valeurs de charge et de position doivent être finies.", loadId: load.id });
      continue;
    }

    const positions = load.type === "point_force"
      ? [load.position.value]
      : [load.start_position.value, load.end_position.value];
    if (positions.some((position) => position < 0 || position > beamLength)) {
      issues.push({ code: "out_of_bounds", message: `Les positions doivent rester entre 0 et ${beamLength} m.`, loadId: load.id });
    }
    if (load.type === "uniformly_distributed_load" && load.start_position.value >= load.end_position.value) {
      issues.push({ code: "invalid_interval", message: "Le début de la charge répartie doit précéder sa fin.", loadId: load.id });
    }
  }

  return issues;
}

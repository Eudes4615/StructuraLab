"""Reproductible scale sweep for the four Phase 1 analytical reference cases.

Repeats the 448-scenario study documented in PR #12 (four cases x seven
lengths x four Young moduli x four second moments of area) against the
current solver, with references evaluated in Decimal at 70-digit precision
from the exact binary values transmitted to the solver.

Usage (from the repository root):
    PYTHONPATH=. python3 scientific_engine/validation/scale_sweep.py

The load magnitudes are derived from d = 1e-4 * L so that the maximum
deflection is d for the cantilever cases, d/16 for SS-01 and 5d/48 for
SS-02. Each solve uses 201 sample points. The script prints a Markdown
table and per-check residual maxima; it does not modify any tolerance.
"""

from __future__ import annotations

import sys
from decimal import Decimal, getcontext
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scientific_engine.analytical.beam_solver import solve  # noqa: E402

getcontext().prec = 70

LENGTHS = [1e-3, 1e-2, 1e-1, 1.0, 1e1, 1e2, 1e3]
YOUNG_MODULI = [1e6, 1e9, 200e9, 1e12]
INERTIAS = [1e-12, 1e-8, 8e-5, 1e-2]
SAMPLE_COUNT = 201


def _request(support: str, load: dict, length: float, young: float, inertia: float) -> dict:
    return {
        "schema_version": "1.0",
        "simulation_id": "scale-sweep",
        "model": {
            "type": "beam_2d_euler_bernoulli",
            "support_configuration": support,
            "geometry": {"length": {"value": length, "unit": "m"}},
            "material": {"young_modulus": {"value": young, "unit": "Pa"}},
            "section": {"second_moment_of_area": {"value": inertia, "unit": "m^4"}},
        },
        "loads": [load],
        "solver": {"method": "analytical", "sample_count": SAMPLE_COUNT, "relative_tolerance": 1e-6},
    }


def _dec(value: float) -> Decimal:
    """Exact Decimal value of the binary float transmitted to the solver."""
    return Decimal(value)


def run_case(case: str, length: float, young: float, inertia: float) -> dict:
    """Run one scenario and compare extrema to Decimal references."""
    L, E, I = _dec(length), _dec(young), _dec(inertia)
    EI = E * I
    d = Decimal("1e-4") * L

    if case == "SS-01":
        support = "simply_supported"
        force = float(3 * EI * d / L ** 3 * 16)  # PL^3/(48EI) = d/16
        load = {"id": "P", "type": "point_force",
                "magnitude": {"value": force, "unit": "N"},
                "position": {"value": length / 2, "unit": "m"}}
        ref_m = _dec(force) * L / 4
        ref_v = _dec(force) * L ** 3 / (48 * EI)
    elif case == "SS-02":
        support = "simply_supported"
        # w chosen so that 5wL^4/(384EI) = 5d/48.
        w = float((Decimal(5) * d / Decimal(48)) * 384 * EI / (5 * L ** 4))
        load = {"id": "W", "type": "uniformly_distributed_load",
                "magnitude": {"value": w, "unit": "N/m"},
                "start_position": {"value": 0.0, "unit": "m"},
                "end_position": {"value": length, "unit": "m"}}
        ref_m = _dec(w) * L ** 2 / 8
        ref_v = Decimal(5) * _dec(w) * L ** 4 / (384 * EI)
    elif case == "C-01":
        support = "cantilever"
        force = float(3 * EI * d / L ** 3)
        load = {"id": "P", "type": "point_force",
                "magnitude": {"value": force, "unit": "N"},
                "position": {"value": length, "unit": "m"}}
        ref_m = _dec(force) * L
        ref_v = _dec(force) * L ** 3 / (3 * EI)
    else:  # C-02
        support = "cantilever"
        w = float(8 * EI * d / L ** 4)
        load = {"id": "W", "type": "uniformly_distributed_load",
                "magnitude": {"value": w, "unit": "N/m"},
                "start_position": {"value": 0.0, "unit": "m"},
                "end_position": {"value": length, "unit": "m"}}
        ref_m = _dec(w) * L ** 2 / 2
        ref_v = _dec(w) * L ** 4 / (8 * EI)

    result = solve(_request(support, load, length, young, inertia))
    if result.get("status") != "ok":
        raise RuntimeError(f"{case} L={length} E={young} I={inertia}: {result.get('error')}")

    got_m = Decimal(result["extrema"]["max_abs_moment"]["value"])
    got_v = Decimal(result["extrema"]["max_abs_deflection"]["value"])
    checks = {c["name"]: c for c in result["validation"]["checks"]}
    return {
        "case": case,
        "state": result["validation"]["state"],
        "rel_m": float(abs(got_m - ref_m) / ref_m) if ref_m else 0.0,
        "rel_v": float(abs(got_v - ref_v) / ref_v) if ref_v else 0.0,
        "abs_m": float(abs(got_m - ref_m)),
        "abs_v": float(abs(got_v - ref_v)),
        "force_residual": checks["vertical_force_equilibrium"]["absolute_error"],
        "moment_residual": checks["moment_equilibrium"]["absolute_error"],
        "boundary_passed": checks["support_boundary_conditions"]["passed"],
    }


def main() -> int:
    rows = []
    for case in ("SS-01", "SS-02", "C-01", "C-02"):
        for length in LENGTHS:
            for young in YOUNG_MODULI:
                for inertia in INERTIAS:
                    rows.append(run_case(case, length, young, inertia))

    print("| Cas | Scénarios | Erreur relative max. M | Erreur relative max. v | "
          "Erreur absolue max. M (N·m) | Erreur absolue max. v (m) | Résultat du solveur |")
    print("|---|---:|---:|---:|---:|---:|---|")
    for case in ("SS-01", "SS-02", "C-01", "C-02"):
        subset = [r for r in rows if r["case"] == case]
        valid = sum(1 for r in subset if r["state"] == "valid")
        print(f"| {case} | {len(subset)} | {max(r['rel_m'] for r in subset):.3e} | "
              f"{max(r['rel_v'] for r in subset):.3e} | {max(r['abs_m'] for r in subset):.3e} | "
              f"{max(r['abs_v'] for r in subset):.3e} | {valid} `valid` / "
              f"{len(subset) - valid} `numerical_warning` |")

    print(f"\nTotal scenarios: {len(rows)}")
    print(f"Max vertical force equilibrium residual: {max(r['force_residual'] for r in rows):.3e} N")
    print(f"Max moment equilibrium residual: {max(r['moment_residual'] for r in rows):.3e} N·m")
    print(f"Boundary check failures: {sum(1 for r in rows if not r['boundary_passed'])}")
    print(f"Scenarios not in state 'valid': {sum(1 for r in rows if r['state'] != 'valid')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

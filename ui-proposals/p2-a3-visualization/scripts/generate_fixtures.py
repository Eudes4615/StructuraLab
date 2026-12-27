"""Generate SimulationResult fixtures by calling the real analytical engine.

Run from the repository root:
    python3 ui-proposals/p2-a3-visualization/scripts/generate_fixtures.py

Every numeric value in the generated files comes from
`scientific_engine.analytical.solve`. Nothing is hand-written.
"""

import json
import pathlib
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(REPO_ROOT))

from scientific_engine.analytical import SOLVER_VERSION, solve  # noqa: E402

OUT_DIR = pathlib.Path(__file__).resolve().parents[1] / "fixtures"

E = {"value": 200e9, "unit": "Pa"}
I = {"value": 8.0e-5, "unit": "m^4"}
L = 6.0


def request(case_id, support, load):
    return {
        "schema_version": "1.0",
        "simulation_id": case_id,
        "model": {
            "type": "beam_2d_euler_bernoulli",
            "support_configuration": support,
            "geometry": {"length": {"value": L, "unit": "m"}},
            "material": {"young_modulus": E},
            "section": {"second_moment_of_area": I},
        },
        "loads": [load],
        "solver": {"method": "analytical", "sample_count": 121, "relative_tolerance": 1e-6},
        "metadata": {"source": "v0-p2-a3-fixture", "client_version": "0.1"},
    }


POINT_MID = {"id": "P1", "type": "point_force", "magnitude": {"value": 12000, "unit": "N"},
             "position": {"value": L / 2, "unit": "m"}}
POINT_END = {"id": "P1", "type": "point_force", "magnitude": {"value": 12000, "unit": "N"},
             "position": {"value": L, "unit": "m"}}
UDL = {"id": "q1", "type": "uniformly_distributed_load", "magnitude": {"value": 5000, "unit": "N/m"},
       "start_position": {"value": 0.0, "unit": "m"}, "end_position": {"value": L, "unit": "m"}}

CASES = {
    "ss-01": request("SS-01", "simply_supported", POINT_MID),
    "ss-02": request("SS-02", "simply_supported", UDL),
    "c-01": request("C-01", "cantilever", POINT_END),
    "c-02": request("C-02", "cantilever", UDL),
}

INVALID = request("ERR-INVALID-GEOMETRY", "simply_supported", POINT_MID)
INVALID["model"]["geometry"]["length"]["value"] = -1.0
CASES["err-invalid-geometry"] = INVALID


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    index = []
    for key, req in CASES.items():
        result = solve(req)
        payload = {"request": req, "result": result,
                   "provenance": {"generator": "scientific_engine.analytical.solve",
                                  "solver_version": SOLVER_VERSION}}
        (OUT_DIR / f"{key}.json").write_text(json.dumps(payload, indent=2))
        index.append((key, result["status"]))
        print(f"{key}: status={result['status']}"
              + (f" code={result['error']['code']}" if result["status"] == "error" else
                 f" state={result['validation']['state']}"))
    return index


if __name__ == "__main__":
    main()

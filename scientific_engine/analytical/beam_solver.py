"""Analytical Euler-Bernoulli beam solver for the Phase 1 reference cases."""

from __future__ import annotations

import math
import uuid
from typing import Any, Dict, Iterable, List, Mapping, Optional, Tuple


SOLVER_VERSION = "0.1.1"
SCHEMA_VERSION = "1.0"
ABS_TOLERANCE = 1e-9


class SimulationError(Exception):
    """A contract-level simulation refusal."""

    def __init__(self, code: str, message: str, details: Optional[Mapping[str, Any]] = None) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.details = details


def _quantity(request: Mapping[str, Any], path: Iterable[str], unit: str) -> float:
    current: Any = request
    for key in path:
        if not isinstance(current, Mapping) or key not in current:
            raise KeyError(".".join(path))
        current = current[key]
    if not isinstance(current, Mapping):
        raise SimulationError("INVALID_LOAD", "A quantity must be an object.", {"field": ".".join(path)})
    value = current.get("value")
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise SimulationError("INVALID_LOAD", "A quantity value must be a finite number.", {"field": ".".join(path)})
    if not math.isfinite(float(value)):
        raise SimulationError("INVALID_LOAD", "A quantity value must be finite.", {"field": ".".join(path)})
    if current.get("unit") != unit:
        raise SimulationError("INVALID_LOAD", f"Expected unit {unit}.", {"field": ".".join(path), "constraint": f"unit == {unit}"})
    return float(value)


def _finite_optional(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(float(value))


def validate_request(request: Mapping[str, Any]) -> Dict[str, Any]:
    """Validate structure and physical data, returning normalized scalar values."""
    if not isinstance(request, Mapping):
        raise SimulationError("INVALID_REQUEST", "SimulationRequest must be an object.")

    known_top_level = {"schema_version", "simulation_id", "model", "loads", "solver", "metadata"}
    if set(request) - known_top_level:
        unknown = sorted(set(request) - known_top_level)[0]
        raise SimulationError("INVALID_REQUEST", "Unknown field in SimulationRequest.", {"field": unknown, "constraint": "additionalProperties: false"})
    if request.get("schema_version") != SCHEMA_VERSION:
        raise SimulationError("INVALID_REQUEST", "schema_version must be exactly 1.0.", {"field": "schema_version", "constraint": "1.0"})

    model = request.get("model")
    if not isinstance(model, Mapping):
        raise SimulationError("INSUFFICIENT_SUPPORTS", "The beam model is missing.", {"field": "model", "constraint": "required"})

    known_model_fields = {"type", "support_configuration", "geometry", "material", "section"}
    if set(model) - known_model_fields:
        unknown = sorted(set(model) - known_model_fields)[0]
        raise SimulationError("INVALID_REQUEST", "Unknown field in model.", {"field": unknown, "constraint": "additionalProperties: false"})

    model_type = model.get("type")
    if not isinstance(model_type, str) or not model_type:
        raise SimulationError("INVALID_REQUEST", "model.type must be a non-empty string.", {"field": "model.type"})
    if model_type != "beam_2d_euler_bernoulli":
        raise SimulationError("UNSUPPORTED_MODEL", "The requested beam model is not implemented.", {"field": "model.type", "constraint": "beam_2d_euler_bernoulli"})

    support = model.get("support_configuration")
    if support is None:
        raise SimulationError("INSUFFICIENT_SUPPORTS", "A support configuration is missing.", {"field": "model.support_configuration", "constraint": "required"})
    if support not in ("simply_supported", "cantilever"):
        raise SimulationError("UNSTABLE", "The support configuration is unknown or unstable.", {"field": "model.support_configuration"})

    geometry = model.get("geometry")
    if not isinstance(geometry, Mapping):
        raise SimulationError("INVALID_GEOMETRY", "Beam geometry is missing.", {"field": "model.geometry"})
    if set(geometry) - {"length"}:
        raise SimulationError("INVALID_REQUEST", "Unknown field in model.geometry.", {"field": sorted(set(geometry) - {"length"})[0], "constraint": "additionalProperties: false"})
    if "length" not in geometry:
        raise SimulationError("INVALID_GEOMETRY", "Beam length is missing.", {"field": "model.geometry.length"})
    try:
        length = _quantity(request, ("model", "geometry", "length"), "m")
    except KeyError:
        raise SimulationError("INVALID_GEOMETRY", "Beam length is missing.", {"field": "model.geometry.length"})
    if length <= 0:
        raise SimulationError("INVALID_GEOMETRY", "Beam length must be strictly positive.", {"field": "model.geometry.length.value", "constraint": "> 0"})

    material = model.get("material")
    if not isinstance(material, Mapping):
        raise SimulationError("MISSING_MATERIAL", "The Young modulus is required.", {"field": "model.material.young_modulus", "constraint": "required"})
    if set(material) - {"young_modulus"}:
        raise SimulationError("INVALID_REQUEST", "Unknown field in model.material.", {"field": sorted(set(material) - {"young_modulus"})[0], "constraint": "additionalProperties: false"})
    if "young_modulus" not in material:
        raise SimulationError("MISSING_MATERIAL", "The Young modulus is required.", {"field": "model.material.young_modulus", "constraint": "required"})
    try:
        young_modulus = _quantity(request, ("model", "material", "young_modulus"), "Pa")
    except KeyError:
        raise SimulationError("MISSING_MATERIAL", "The Young modulus is required.", {"field": "model.material.young_modulus", "constraint": "required"})
    if young_modulus <= 0:
        raise SimulationError("INVALID_GEOMETRY", "Young modulus must be strictly positive.", {"field": "model.material.young_modulus.value", "constraint": "> 0"})

    section = model.get("section")
    if not isinstance(section, Mapping):
        raise SimulationError("MISSING_MATERIAL", "The second moment of area is required.", {"field": "model.section.second_moment_of_area", "constraint": "required"})
    if set(section) - {"second_moment_of_area"}:
        raise SimulationError("INVALID_REQUEST", "Unknown field in model.section.", {"field": sorted(set(section) - {"second_moment_of_area"})[0], "constraint": "additionalProperties: false"})
    if "second_moment_of_area" not in section:
        raise SimulationError("MISSING_MATERIAL", "The second moment of area is required.", {"field": "model.section.second_moment_of_area", "constraint": "required"})
    try:
        inertia = _quantity(request, ("model", "section", "second_moment_of_area"), "m^4")
    except KeyError:
        raise SimulationError("MISSING_MATERIAL", "The second moment of area is required.", {"field": "model.section.second_moment_of_area", "constraint": "required"})
    if inertia <= 0:
        raise SimulationError("INVALID_GEOMETRY", "Second moment of area must be strictly positive.", {"field": "model.section.second_moment_of_area.value", "constraint": "> 0"})

    loads = request.get("loads")
    if not isinstance(loads, list) or not loads:
        raise SimulationError("INVALID_LOAD", "At least one load is required.", {"field": "loads", "constraint": "minItems 1"})

    normalized_loads: List[Dict[str, Any]] = []
    ids = set()
    point_count = 0
    for load in loads:
        if not isinstance(load, Mapping):
            raise SimulationError("INVALID_LOAD", "Each load must be an object.")
        load_type = load.get("type")
        if load_type == "point_force":
            known_load_fields = {"id", "type", "magnitude", "position"}
        elif load_type == "uniformly_distributed_load":
            known_load_fields = {"id", "type", "magnitude", "start_position", "end_position"}
        else:
            raise SimulationError("INVALID_LOAD", "Unknown load type.", {"field": "loads[].type"})
        if set(load) - known_load_fields:
            raise SimulationError("INVALID_REQUEST", "Unknown field in load.", {"field": sorted(set(load) - known_load_fields)[0], "constraint": "additionalProperties: false"})

        load_id = load.get("id")
        if not isinstance(load_id, str) or not load_id or load_id in ids:
            raise SimulationError("INVALID_LOAD", "Load identifiers must be unique non-empty strings.", {"field": "loads[].id"})
        ids.add(load_id)

        load_type = load.get("type")
        if load_type == "point_force":
            if "position" not in load or "start_position" in load or "end_position" in load:
                raise SimulationError("INVALID_LOAD", "A point force requires only position and magnitude.", {"field": "loads[]"})
            try:
                magnitude = _quantity(load, ("magnitude",), "N")
                position = _quantity(load, ("position",), "m")
            except KeyError:
                raise SimulationError("INVALID_LOAD", "Point-force magnitude or position is missing.", {"field": "loads[]"})
            if not _finite_optional(magnitude):
                raise SimulationError("INVALID_LOAD", "Force magnitude must be finite.", {"field": "loads[].magnitude.value"})
            if position < 0 or position > length:
                raise SimulationError("INVALID_GEOMETRY", "Point-force position is outside [0,L].", {"field": "loads[].position.value", "constraint": "0 <= position <= L"})
            point_count += 1
            normalized_loads.append({"type": load_type, "magnitude": magnitude, "position": position})
        elif load_type == "uniformly_distributed_load":
            if "start_position" not in load or "end_position" not in load or "position" in load:
                raise SimulationError("INVALID_LOAD", "A distributed load requires start_position and end_position.", {"field": "loads[]"})
            try:
                magnitude = _quantity(load, ("magnitude",), "N/m")
                start = _quantity(load, ("start_position",), "m")
                end = _quantity(load, ("end_position",), "m")
            except KeyError:
                raise SimulationError("INVALID_LOAD", "Distributed-load fields are missing.", {"field": "loads[]"})
            if not (_finite_optional(magnitude) and _finite_optional(start) and _finite_optional(end)):
                raise SimulationError("INVALID_LOAD", "Distributed-load values must be finite.", {"field": "loads[]"})
            if start < 0 or end > length or start >= end:
                raise SimulationError("INVALID_GEOMETRY", "Distributed-load interval is invalid for [0,L].", {"field": "loads[]", "constraint": "0 <= start < end <= L"})
            normalized_loads.append({"type": load_type, "magnitude": magnitude, "start": start, "end": end})
        else:
            raise SimulationError("INVALID_LOAD", "Unknown load type.", {"field": "loads[].type"})

    solver = request.get("solver") or {}
    if not isinstance(solver, Mapping):
        raise SimulationError("INVALID_REQUEST", "Solver settings must be an object.", {"field": "solver"})
    if set(solver) - {"method", "sample_count", "relative_tolerance"}:
        raise SimulationError("INVALID_REQUEST", "Unknown field in solver.", {"field": sorted(set(solver) - {"method", "sample_count", "relative_tolerance"})[0], "constraint": "additionalProperties: false"})
    if solver.get("method", "analytical") != "analytical":
        raise SimulationError("INVALID_LOAD", "Only the analytical method is supported.", {"field": "solver.method"})
    sample_count = solver.get("sample_count", 201)
    relative_tolerance = solver.get("relative_tolerance", 1e-6)
    if isinstance(sample_count, bool) or not isinstance(sample_count, int) or not 2 <= sample_count <= 10001:
        raise SimulationError("INVALID_LOAD", "sample_count must be an integer in [2,10001].", {"field": "solver.sample_count"})
    if isinstance(relative_tolerance, bool) or not isinstance(relative_tolerance, (int, float)) or not math.isfinite(float(relative_tolerance)) or float(relative_tolerance) <= 0:
        raise SimulationError("INVALID_LOAD", "relative_tolerance must be strictly positive and finite.", {"field": "solver.relative_tolerance"})

    if not (point_count == 1 and len(normalized_loads) == 1):
        # The implementation can accept combinations, but the P0 result model is limited to reference cases.
        is_udl_full_span = len(normalized_loads) == 1 and normalized_loads[0]["type"] == "uniformly_distributed_load"
        if not is_udl_full_span:
            raise SimulationError("INVALID_LOAD", "Only one point load or one full-span uniformly distributed load is supported in Phase 1.", {"field": "loads"})

    return {"length": length, "young_modulus": young_modulus, "inertia": inertia, "support": support,
            "loads": normalized_loads, "sample_count": sample_count,
            "relative_tolerance": float(relative_tolerance)}


def _rotation_from_deflection(deflection: List[Tuple[float, float]]) -> List[Tuple[float, float]]:
    """Compute the slope theta=dv/dx from an analytical deflection series."""
    if len(deflection) < 2:
        return []
    rotations: List[Tuple[float, float]] = []
    for i, (x, value) in enumerate(deflection):
        if i == 0 and len(deflection) >= 3:
            # One-sided second-order difference: the first-order forward
            # difference overestimates the fixed-end slope (v'(0)=0) by
            # O(h), which alone could exceed the 1e-6 rad check on C-01.
            x1, v1 = deflection[1]
            x2, v2 = deflection[2]
            h1 = x1 - x
            h2 = x2 - x
            theta = (-v2 * h1 / (h2 * (h2 - h1))
                     + v1 * h2 / (h1 * (h2 - h1))
                     - value * (h2 + h1) / (h1 * h2))
        elif i == len(deflection) - 1 and len(deflection) >= 3:
            x1, v1 = deflection[i - 1]
            x2, v2 = deflection[i - 2]
            h1 = x - x1
            h2 = x - x2
            theta = (v2 * h1 / (h2 * (h2 - h1))
                     - v1 * h2 / (h1 * (h2 - h1))
                     + value * (h2 + h1) / (h1 * h2))
        elif i == 0:
            next_x, next_value = deflection[i + 1]
            theta = (next_value - value) / (next_x - x)
        elif i == len(deflection) - 1:
            prev_x, prev_value = deflection[i - 1]
            theta = (value - prev_value) / (x - prev_x)
        else:
            prev_x, prev_value = deflection[i - 1]
            next_x, next_value = deflection[i + 1]
            theta = (next_value - prev_value) / (next_x - prev_x)
        rotations.append((x, theta))
    return rotations


def simply_supported_point(length: float, force: float, young_modulus: float, inertia: float,
                           position: float, sample_count: int = 201) -> Dict[str, Any]:
    """Solve a simply supported beam with one point force, retaining the supplied convention."""
    if position != length / 2:
        raise SimulationError("INVALID_LOAD", "The Phase 1 simply-supported point-load reference requires a midspan load.", {"field": "loads[].position"})
    EI = young_modulus * inertia
    reaction = force / 2.0
    xs = [length * i / (sample_count - 1) for i in range(sample_count)]
    shear: List[Tuple[float, float]] = []
    moment: List[Tuple[float, float]] = []
    deflection: List[Tuple[float, float]] = []
    for x in xs:
        if x < position:
            vval = reaction
            mval = reaction * x
        else:
            vval = -reaction
            mval = reaction * (length - x)
        shear.append((x, vval))
        moment.append((x, mval))
        if x <= position:
            w = force * x * (3 * length * length - 4 * x * x) / (48 * EI)
        else:
            xp = length - x
            w = force * xp * (3 * length * length - 4 * xp * xp) / (48 * EI)
        deflection.append((x, w))

    return {"reactions": {"A": reaction, "B": reaction}, "shear": shear, "moment": moment,
            "deflection": deflection, "EI": EI}


def simply_supported_udl(length: float, load: float, young_modulus: float, inertia: float,
                         sample_count: int = 201) -> Dict[str, Any]:
    """Solve a simply supported beam under full-span uniform load."""
    EI = young_modulus * inertia
    reaction = load * length / 2
    xs = [length * i / (sample_count - 1) for i in range(sample_count)]
    shear = [(x, reaction - load * x) for x in xs]
    moment = [(x, reaction * x - load * x * x / 2) for x in xs]
    deflection = [(x, load * x * (length ** 3 - 2 * length * x * x + x ** 3) / (24 * EI)) for x in xs]
    return {"reactions": {"A": reaction, "B": reaction}, "shear": shear, "moment": moment,
            "deflection": deflection, "EI": EI}


def cantilever_point(length: float, force: float, young_modulus: float, inertia: float,
                     position: float, sample_count: int = 201) -> Dict[str, Any]:
    """Solve a cantilever beam with a point force at its free end."""
    if position != length:
        raise SimulationError("INVALID_LOAD", "The Phase 1 cantilever reference requires the point force at x=L.", {"field": "loads[].position"})
    EI = young_modulus * inertia
    xs = [length * i / (sample_count - 1) for i in range(sample_count)]
    shear = [(x, force) for x in xs]
    moment = [(x, -force * (length - x)) for x in xs]
    deflection = [(x, force * x * x * (3 * length - x) / (6 * EI)) for x in xs]
    reaction_moment = force * length
    return {"reactions": {"A": force, "MA": reaction_moment}, "shear": shear, "moment": moment,
            "deflection": deflection, "EI": EI}


def cantilever_udl(length: float, load: float, young_modulus: float, inertia: float,
                   sample_count: int = 201) -> Dict[str, Any]:
    """Solve a cantilever beam under a full-span uniformly distributed load."""
    EI = young_modulus * inertia
    xs = [length * i / (sample_count - 1) for i in range(sample_count)]
    shear = [(x, load * (length - x)) for x in xs]
    moment = [(x, -load * (length - x) ** 2 / 2) for x in xs]
    deflection = [(x, load * x * x * (6 * length * length - 4 * length * x + x * x) / (24 * EI))
                  for x in xs]
    return {"reactions": {"A": load * length, "MA": load * length ** 2 / 2},
            "shear": shear, "moment": moment, "deflection": deflection, "EI": EI}


def _extremum(points: Iterable[Tuple[float, float]]) -> Dict[str, Any]:
    points = list(points)
    x, value = max(points, key=lambda item: abs(item[1]))
    return {"value": abs(value), "position": {"value": x, "unit": "m"}}


def _check(name: str, passed: bool, tolerance: float, absolute_error: float = 0.0,
           relative_error: Optional[float] = None, message: str = "") -> Dict[str, Any]:
    result: Dict[str, Any] = {"name": name, "passed": bool(passed), "tolerance": tolerance,
                              "absolute_error": absolute_error}
    if relative_error is not None:
        result["relative_error"] = relative_error
    if message:
        result["message"] = message
    return result


def solve(request: Mapping[str, Any]) -> Dict[str, Any]:
    """Validate and solve a conforming request, or return a strict contract error response."""
    simulation_id = request.get("simulation_id") if isinstance(request, Mapping) else None
    if not isinstance(simulation_id, str) or not (1 <= len(simulation_id) <= 128):
        simulation_id = str(uuid.uuid4())

    try:
        normalized = validate_request(request)
    except SimulationError as exc:
        error: Dict[str, Any] = {"code": exc.code, "message": exc.message}
        if exc.details:
            error["details"] = dict(exc.details)
        return {"schema_version": SCHEMA_VERSION, "simulation_id": simulation_id,
                "status": "error", "error": error}

    length = normalized["length"]
    E = normalized["young_modulus"]
    I = normalized["inertia"]
    tolerance = normalized["relative_tolerance"]
    count = normalized["sample_count"]
    support = normalized["support"]
    load = normalized["loads"][0]

    try:
        if support == "simply_supported":
            if load["type"] == "point_force":
                solution = simply_supported_point(length, load["magnitude"], E, I, load["position"], count)
            else:
                if load["start"] != 0 or load["end"] != length:
                    raise SimulationError("INVALID_LOAD", "The Phase 1 simply-supported UDL reference requires a full-span load.", {"field": "loads[]"})
                solution = simply_supported_udl(length, load["magnitude"], E, I, count)
        else:
            if load["type"] == "point_force":
                solution = cantilever_point(length, load["magnitude"], E, I, load["position"], count)
            else:
                if load["start"] != 0 or load["end"] != length:
                    raise SimulationError("INVALID_LOAD", "The Phase 1 cantilever UDL reference requires a full-span load.", {"field": "loads[]"})
                solution = cantilever_udl(length, load["magnitude"], E, I, count)
    except SimulationError as exc:
        error = {"code": exc.code, "message": exc.message}
        if exc.details:
            error["details"] = dict(exc.details)
        return {"schema_version": SCHEMA_VERSION, "simulation_id": simulation_id,
                "status": "error", "error": error}

    reactions: List[Dict[str, Any]] = []
    if support == "simply_supported":
        reactions = [
            {"support_id": "A", "position": {"value": 0.0, "unit": "m"}, "component": "vertical_force", "value": solution["reactions"]["A"], "unit": "N"},
            {"support_id": "B", "position": {"value": length, "unit": "m"}, "component": "vertical_force", "value": solution["reactions"]["B"], "unit": "N"},
        ]
    else:
        reactions = [
            {"support_id": "A", "position": {"value": 0.0, "unit": "m"}, "component": "vertical_force", "value": solution["reactions"]["A"], "unit": "N"},
            {"support_id": "A", "position": {"value": 0.0, "unit": "m"}, "component": "moment", "value": solution["reactions"]["MA"], "unit": "N.m"},
        ]

    shear_series: List[Dict[str, Any]] = []
    for x, value in solution["shear"]:
        if support == "simply_supported" and load["type"] == "point_force" and abs(x - load["position"]) <= ABS_TOLERANCE:
            left_value = load["magnitude"] / 2
            right_value = -load["magnitude"] / 2
            shear_series.append({"x": {"value": x, "unit": "m"}, "left_value": left_value,
                                "right_value": right_value, "unit": "N"})
        else:
            shear_series.append({"x": {"value": x, "unit": "m"}, "value": value, "unit": "N"})
    moment_series = [{"x": {"value": x, "unit": "m"}, "value": value, "unit": "N.m"}
                     for x, value in solution["moment"]]
    deflection_series = [{"x": {"value": x, "unit": "m"}, "value": value, "unit": "m"}
                         for x, value in solution["deflection"]]

    shear_ext = _extremum(solution["shear"])
    shear_ext["unit"] = "N"
    moment_ext = _extremum(solution["moment"])
    moment_ext["unit"] = "N.m"
    deflection_ext = _extremum(solution["deflection"])
    deflection_ext["unit"] = "m"

    if support == "simply_supported":
        if load["type"] == "point_force":
            total_load = load["magnitude"]
            reaction_moment = solution["reactions"]["B"] * length
            load_moment = total_load * load["position"]
        else:
            total_load = load["magnitude"] * (load["end"] - load["start"])
            start = load["start"]
            end = load["end"]
            load_moment = load["magnitude"] * (end * end - start * start) / 2
            reaction_moment = solution["reactions"]["B"] * length
        force_error = abs(solution["reactions"]["A"] + solution["reactions"]["B"] - total_load)
        moment_error = abs(reaction_moment - load_moment)
        if load["type"] == "point_force":
            reference_m = abs(load["magnitude"] * length / 4)
            reference_w = abs(load["magnitude"] * length ** 3 / (48 * E * I))
        else:
            reference_m = abs(load["magnitude"] * length ** 2 / 8)
            reference_w = abs(5 * load["magnitude"] * length ** 4 / (384 * E * I))
    else:
        if load["type"] == "point_force":
            total_load = load["magnitude"]
            load_moment = total_load * length
            reference_m = abs(total_load * length)
            reference_w = abs(total_load * length ** 3 / (3 * E * I))
        else:
            total_load = load["magnitude"] * length
            load_moment = load["magnitude"] * length ** 2 / 2
            reference_m = abs(load_moment)
            reference_w = abs(load["magnitude"] * length ** 4 / (8 * E * I))
        force_error = abs(solution["reactions"]["A"] - total_load)
        moment_error = abs(solution["reactions"]["MA"] - load_moment)

    moment_calc = max(abs(v) for _, v in solution["moment"])
    deflection_calc = max(abs(v) for _, v in solution["deflection"])

    def relative_error(actual: float, reference: float) -> float:
        return abs(actual - reference) / max(abs(reference), ABS_TOLERANCE)

    # Conditions aux limites (docs/scientific/conventions.md §5) :
    # - simplement appuyée : v(0)=0 et v(L)=0 ;
    # - console encastrée en x=0 : v(0)=0 et v'(0)=0 uniquement. L'extrémité
    #   libre x=L est une condition naturelle (M(L)=0, et V(L)=0 seulement en
    #   l'absence d'action terminale), jamais v(L)=0 : y imposer une flèche
    #   nulle faisait passer toutes les consoles en numerical_warning.
    deflection_by_x = dict(solution["deflection"])
    moment_by_x = dict(solution["moment"])
    shear_by_x = dict(solution["shear"])
    if support == "cantilever":
        fixed_rotation = abs(_rotation_from_deflection(solution["deflection"])[0][1])
        boundary_ok = (
            abs(deflection_by_x.get(0.0, math.inf)) <= ABS_TOLERANCE
            and fixed_rotation <= 1e-6
            and abs(moment_by_x.get(length, math.inf)) <= ABS_TOLERANCE
        )
        # C-01 applique la force à l'extrémité libre : V(L)=P, pas 0 (§5.2).
        # C-02 (charge répartie pleine portée) n'a pas d'action ponctuelle
        # terminale : V(L)=0 doit alors être respecté.
        if load["type"] != "point_force":
            boundary_ok = boundary_ok and abs(shear_by_x.get(length, math.inf)) <= ABS_TOLERANCE
        boundary_error = max(
            abs(deflection_by_x.get(0.0, 0.0)),
            abs(moment_by_x.get(length, 0.0)),
        )
    else:
        boundary_ok = all(
            abs(value) <= ABS_TOLERANCE
            for x, value in solution["deflection"]
            if x in (0.0, length)
        )
        boundary_error = max(
            abs(deflection_by_x.get(0.0, 0.0)),
            abs(deflection_by_x.get(length, 0.0)),
        )

    checks = [
        _check("vertical_force_equilibrium", force_error <= max(ABS_TOLERANCE, tolerance * max(abs(total_load), 1.0)),
               tolerance, force_error),
        _check("moment_equilibrium", moment_error <= max(ABS_TOLERANCE, tolerance * max(reference_m, 1.0)),
               tolerance, moment_error),
        _check("support_boundary_conditions", boundary_ok, tolerance, boundary_error),
        _check("analytical_reference_Mmax", relative_error(moment_calc, reference_m) <= tolerance,
               tolerance, relative_error=relative_error(moment_calc, reference_m)),
        _check("analytical_reference_vmax", relative_error(deflection_calc, reference_w) <= tolerance,
               tolerance, relative_error=relative_error(deflection_calc, reference_w)),
    ]

    if not all(check["passed"] for check in checks):
        state = "numerical_warning"
        warnings = ["One or more scientific validation checks did not pass."]
    else:
        state = "valid"
        warnings = []

    assumptions = ["Euler-Bernoulli", "linear_elastic", "small_displacements", "constant_E",
                   "constant_I", "static", "self_weight_excluded"]

    return {
        "schema_version": SCHEMA_VERSION,
        "simulation_id": simulation_id,
        "status": "ok",
        "model": {"type": "beam_2d_euler_bernoulli" if False else "beam_2d_euler_bernoulli", "assumptions": assumptions},
        "units": {"length": "m", "force": "N", "moment": "N.m", "distributed_load": "N/m",
                  "stress": "Pa", "deflection": "m", "rotation": "rad"},
        "reactions": reactions,
        "diagrams": {"shear_force": shear_series, "bending_moment": moment_series, "deflection": deflection_series},
        "extrema": {"max_abs_shear": shear_ext, "max_abs_moment": moment_ext, "max_abs_deflection": deflection_ext},
        "validation": {"state": state, "checks": checks},
        "warnings": warnings,
        "solver": {"method": "analytical", "version": SOLVER_VERSION},
    }

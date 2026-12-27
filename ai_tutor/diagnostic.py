"""Deterministic, evidence-based pedagogical diagnostics for StructuraLab.

This module never solves a beam problem. Expected values, units, tolerances and
reference directions must be supplied by a trusted exercise/engine result.
"""
from __future__ import annotations

from dataclasses import dataclass
from math import isfinite
from typing import Any


@dataclass(frozen=True)
class Diagnostic:
    rule_id: str
    message: str
    evidence: str


def _finite_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and isfinite(value)


def diagnose_reaction(
    learner_value: Any, expected_value: Any, tolerance: Any
) -> Diagnostic | None:
    """D01: compare a learner reaction with an exercise-supplied reference."""
    if not all(_finite_number(v) for v in (learner_value, expected_value, tolerance)):
        return None
    if tolerance < 0:
        return None
    if abs(learner_value - expected_value) > tolerance:
        return Diagnostic(
            "D01",
            "La réaction ne correspond pas à la référence. Reprends le diagramme de corps libre et vérifie l’équilibre des forces et des moments.",
            f"valeur_apprenant={learner_value}; référence={expected_value}; tolérance={tolerance}",
        )
    return None


def diagnose_v_m_confusion(
    learner_quantity: str, learner_unit: str, expected_quantity: str, expected_unit: str
) -> Diagnostic | None:
    """D02: identify V/M label-unit mismatches using explicit expected metadata."""
    if not all(isinstance(v, str) and v.strip() for v in (
        learner_quantity, learner_unit, expected_quantity, expected_unit
    )):
        return None
    q = learner_quantity.strip().upper()
    expected_q = expected_quantity.strip().upper()
    if q not in {"V", "M"} or expected_q not in {"V", "M"}:
        return None
    if q != expected_q or learner_unit.strip() != expected_unit.strip():
        return Diagnostic(
            "D02",
            "V désigne un effort tranchant et M un moment fléchissant. Vérifie la grandeur demandée et son unité.",
            f"réponse={q} [{learner_unit}]; attendu={expected_q} [{expected_unit}]",
        )
    return None


def diagnose_unit(learner_unit: str, expected_unit: str) -> Diagnostic | None:
    """D03: compare units literally; conversion is deliberately not attempted."""
    if not isinstance(learner_unit, str) or not isinstance(expected_unit, str):
        return None
    if not learner_unit.strip() or not expected_unit.strip():
        return None
    if learner_unit.strip() != expected_unit.strip():
        return Diagnostic(
            "D03",
            "L’unité ne correspond pas à celle attendue. Vérifie la conversion avant de comparer les valeurs.",
            f"unité_apprenant={learner_unit}; unité_attendue={expected_unit}",
        )
    return None


def diagnose_sign(
    learner_value: Any, expected_value: Any, tolerance: Any
) -> Diagnostic | None:
    """D04: detect opposite signs only when magnitudes agree within tolerance."""
    if not all(_finite_number(v) for v in (learner_value, expected_value, tolerance)):
        return None
    if tolerance < 0 or abs(abs(learner_value) - abs(expected_value)) > tolerance:
        return None
    if learner_value * expected_value < 0:
        return Diagnostic(
            "D04",
            "Le signe est opposé à la référence. Reviens à la convention de signe indiquée dans l’exercice.",
            f"valeur_apprenant={learner_value}; référence={expected_value}; tolérance={tolerance}",
        )
    return None


def diagnose_deflection_direction(
    learner_direction: str, expected_direction: str
) -> Diagnostic | None:
    """D05: compare directions supplied by the exercise; does not infer them."""
    allowed = {"up", "down", "zero"}
    if learner_direction not in allowed or expected_direction not in allowed:
        return None
    if learner_direction != expected_direction:
        return Diagnostic(
            "D05",
            "Le sens de la déformée ne correspond pas à la référence. Vérifie le sens positif du déplacement et le point étudié.",
            f"sens_apprenant={learner_direction}; sens_attendu={expected_direction}",
        )
    return None


__all__ = [
    "Diagnostic",
    "diagnose_reaction",
    "diagnose_v_m_confusion",
    "diagnose_unit",
    "diagnose_sign",
    "diagnose_deflection_direction",
]

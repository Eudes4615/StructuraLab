"""Two-node Euler-Bernoulli beam finite element formulation.

Degrees of freedom per element:
    u_e = [v_1, theta_1, v_2, theta_2]^T

Sign conventions (StructuraLab, docs/scientific/conventions.md):
    - Global/local axis x goes left to right on [0, L_e].
    - Transverse deflection v(x) is positive downward.
    - Cross-section rotation theta(x) = dv/dx is positive clockwise.
    - Transverse load w(x) is positive downward.
    - Bending moment M(x) is positive sagging (bottom fiber in tension).
    - Shear force V(x) is positive on the right face of a left segment (downward).
    - Governing differential equations:
          dV/dx = -w(x)
          dM/dx =  V(x)
          EI * v''(x) = -M(x)
          EI * v''''(x) = w(x)

With xi = x_local / L_e in [0, 1], the cubic Hermite shape functions are:
    N_1(xi) = 1 - 3*xi^2 + 2*xi^3
    N_2(xi) = L_e * (xi - 2*xi^2 + xi^3)
    N_3(xi) = 3*xi^2 - 2*xi^3
    N_4(xi) = L_e * (-xi^2 + xi^3)

Integrating the weak form gives the symmetric 4x4 element stiffness matrix:
    K_e = (EI / L_e^3) * [
        [ 12,      6*L_e,  -12,      6*L_e   ],
        [  6*L_e,  4*L_e^2, -6*L_e,  2*L_e^2 ],
        [-12,     -6*L_e,   12,     -6*L_e   ],
        [  6*L_e,  2*L_e^2, -6*L_e,  4*L_e^2 ],
    ]
"""

from __future__ import annotations

from typing import Dict

import numpy as np

from .types import FEMError


def _validate_element_params(E: float, I: float, L_e: float) -> None:
    if not (np.isfinite(E) and E > 0.0):
        raise FEMError(
            "INVALID_GEOMETRY",
            "Element Young modulus E must be finite and strictly positive.",
            {"field": "young_modulus", "constraint": "> 0"},
        )
    if not (np.isfinite(I) and I > 0.0):
        raise FEMError(
            "INVALID_GEOMETRY",
            "Element second moment of area I must be finite and strictly positive.",
            {"field": "inertia", "constraint": "> 0"},
        )
    if not (np.isfinite(L_e) and L_e > 0.0):
        raise FEMError(
            "INVALID_GEOMETRY",
            "Element length L_e must be finite and strictly positive.",
            {"field": "element_length", "constraint": "> 0"},
        )


def element_stiffness_matrix(E: float, I: float, L_e: float) -> np.ndarray:
    """Return the 4x4 Euler-Bernoulli stiffness matrix K_e for [v1, theta1, v2, theta2]."""
    _validate_element_params(E, I, L_e)
    ei = E * I
    l2 = L_e * L_e
    l3 = l2 * L_e
    factor = ei / l3
    return factor * np.array(
        [
            [12.0, 6.0 * L_e, -12.0, 6.0 * L_e],
            [6.0 * L_e, 4.0 * l2, -6.0 * L_e, 2.0 * l2],
            [-12.0, -6.0 * L_e, 12.0, -6.0 * L_e],
            [6.0 * L_e, 2.0 * l2, -6.0 * L_e, 4.0 * l2],
        ],
        dtype=np.float64,
    )


def hermite_shape_functions(xi: float, L_e: float) -> np.ndarray:
    """Evaluate cubic Hermite shape functions N(xi) at dimensionless coordinate xi in [0, 1]."""
    xi2 = xi * xi
    xi3 = xi2 * xi
    return np.array(
        [
            1.0 - 3.0 * xi2 + 2.0 * xi3,
            L_e * (xi - 2.0 * xi2 + xi3),
            3.0 * xi2 - 2.0 * xi3,
            L_e * (-xi2 + xi3),
        ],
        dtype=np.float64,
    )


def hermite_shape_first_derivatives(xi: float, L_e: float) -> np.ndarray:
    """Evaluate dN/dx (with respect to local coordinate x = xi * L_e)."""
    xi2 = xi * xi
    return np.array(
        [
            (-6.0 * xi + 6.0 * xi2) / L_e,
            1.0 - 4.0 * xi + 3.0 * xi2,
            (6.0 * xi - 6.0 * xi2) / L_e,
            -2.0 * xi + 3.0 * xi2,
        ],
        dtype=np.float64,
    )


def hermite_shape_second_derivatives(xi: float, L_e: float) -> np.ndarray:
    """Evaluate d^2N/dx^2 (curvature basis, with respect to local coordinate x = xi * L_e)."""
    l2 = L_e * L_e
    return np.array(
        [
            (-6.0 + 12.0 * xi) / l2,
            (-4.0 + 6.0 * xi) / L_e,
            (6.0 - 12.0 * xi) / l2,
            (-2.0 + 6.0 * xi) / L_e,
        ],
        dtype=np.float64,
    )


def hermite_shape_third_derivatives(xi: float, L_e: float) -> np.ndarray:
    """Evaluate d^3N/dx^3 (constant on a cubic element, w.r.t. local coordinate x)."""
    _ = xi  # Constant over the element domain
    l2 = L_e * L_e
    l3 = l2 * L_e
    return np.array(
        [
            12.0 / l3,
            6.0 / l2,
            -12.0 / l3,
            6.0 / l2,
        ],
        dtype=np.float64,
    )


def evaluate_element_hermite(
    u_e: np.ndarray,
    E: float,
    I: float,
    L_e: float,
    xi: float,
) -> Dict[str, float]:
    """Evaluate raw cubic Hermite fields inside an element at xi in [0, 1].

    Note: for an element carrying a non-zero uniform distributed load w_e, the exact
    deflection is quartic, so raw Hermite differentiation gives a linear moment M_h(x)
    and a constant (element-average) shear V_h(x). Use ``evaluate_element_exact_local``
    when the exact fixed-end particular solution for w_e must be included.
    """
    _validate_element_params(E, I, L_e)
    ei = E * I
    u = np.asarray(u_e, dtype=np.float64)
    v = float(np.dot(hermite_shape_functions(xi, L_e), u))
    theta = float(np.dot(hermite_shape_first_derivatives(xi, L_e), u))
    curvature = float(np.dot(hermite_shape_second_derivatives(xi, L_e), u))
    third_deriv = float(np.dot(hermite_shape_third_derivatives(xi, L_e), u))
    moment = -ei * curvature
    shear = -ei * third_deriv
    return {
        "deflection": v,
        "rotation": theta,
        "curvature": curvature,
        "moment": moment,
        "shear": shear,
    }


def evaluate_element_exact_local(
    u_e: np.ndarray,
    E: float,
    I: float,
    L_e: float,
    xi: float,
    w_e: float = 0.0,
) -> Dict[str, float]:
    """Evaluate element fields including the exact fixed-end bubble for uniform load w_e.

    Because the FEM nodal solution u_e for a uniform Euler-Bernoulli element under uniform
    load w_e is nodally exact, adding the clamped-clamped particular solution

        v_b(x) = (w_e * L_e^4 / (24 * EI)) * xi^2 * (1 - xi)^2

    which satisfies v_b(0) = v_b'(0) = v_b(L_e) = v_b'(L_e) = 0 and EI * v_b'''' = w_e,
    yields exact displacement, rotation, curvature, bending moment M = -EI v'', and
    shear V = -EI v''' everywhere inside the element while remaining 100% consistent with
    the nodal end forces f_int_e = K_e u_e - f_eq_e.
    """
    state = evaluate_element_hermite(u_e, E, I, L_e, xi)
    if w_e == 0.0:
        return state

    ei = E * I
    one_minus_xi = 1.0 - xi
    v_b = (w_e * (L_e ** 4) / (24.0 * ei)) * (xi * xi) * (one_minus_xi * one_minus_xi)
    theta_b = (w_e * (L_e ** 3) / (12.0 * ei)) * xi * one_minus_xi * (1.0 - 2.0 * xi)
    curv_b = (w_e * (L_e ** 2) / (12.0 * ei)) * (1.0 - 6.0 * xi + 6.0 * xi * xi)
    third_b = (w_e * L_e / ei) * (xi - 0.5)

    return {
        "deflection": state["deflection"] + v_b,
        "rotation": state["rotation"] + theta_b,
        "curvature": state["curvature"] + curv_b,
        "moment": state["moment"] - ei * curv_b,
        "shear": state["shear"] - ei * third_b,
    }

"""Global stiffness matrix assembly for Euler-Bernoulli beam meshes."""

from __future__ import annotations

from typing import Tuple

import numpy as np

from .element import element_stiffness_matrix
from .types import BeamMesh, Element


def element_dof_indices(element: Element) -> Tuple[int, int, int, int]:
    """Return global DOF indices [v_i, theta_i, v_j, theta_j] for an element."""
    return (
        2 * element.node_i,
        2 * element.node_i + 1,
        2 * element.node_j,
        2 * element.node_j + 1,
    )


def assemble_global_stiffness(mesh: BeamMesh) -> np.ndarray:
    """Assemble the symmetric global stiffness matrix K of shape (2*n_nodes, 2*n_nodes)."""
    n_dofs = mesh.n_dofs
    K = np.zeros((n_dofs, n_dofs), dtype=np.float64)

    for elem in mesh.elements:
        K_e = element_stiffness_matrix(elem.young_modulus, elem.inertia, elem.length)
        dofs = element_dof_indices(elem)
        for a in range(4):
            ga = dofs[a]
            for b in range(4):
                K[ga, dofs[b]] += K_e[a, b]

    return K

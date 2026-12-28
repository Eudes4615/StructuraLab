# StructuraLab — Rapport de stabilité P0 (moteur analytique)

**Date :** 2026-12-28
**Branche :** `fix/p0-cantilever-boundary-conditions` (PR #19, base `origin/main` à `45e3ad1`)
**Version du solveur :** `0.1.1` (correction du contrôle de validation uniquement ; aucune formule, aucun contrat, aucune tolérance modifiés)

---

## 1. Verdict

**P0 stable sur le périmètre des cas de référence Phase 1.** La responsable du projet a explicitement autorisé la rédaction du reliquat, le commit complet et la fusion le 2026-12-28 (« fusionne et committe tout ») ; la fusion passe par les PR #19 puis #20, sans fusion directe hors PR.

Le défaut bloquant identifié lors de la vérification du 2026-12-28 est corrigé et couvert par des tests de régression. Les défauts restants sont documentés au §5 et ne concernent pas la correction elle-même.

## 2. Défaut corrigé

Le contrôle `support_boundary_conditions` de `scientific_engine/analytical/beam_solver.py` imposait une flèche nulle aux deux extrémités de la poutre, y compris à l'extrémité libre d'une console. Toute console aboutissait donc à `validation.state = "numerical_warning"` alors que ses valeurs physiques étaient exactes (224/224 avertissements dans l'étude d'échelle de la PR #12).

Correction, alignée sur `docs/scientific/conventions.md` §5 :

- **Console** : `v(0) = 0`, `v'(0) = 0` (encastrement), `M(L) = 0` (condition naturelle) ; `V(L) = 0` exigé seulement sans action ponctuelle terminale (en C-01, `V(L) = P`).
- **Simplement appuyée** : inchangée, `v(0) = v(L) = 0`.
- La pente à l'encastrement est estimée en différence finie d'ordre 2 aux extrémités (l'ordre 1 dépassait le seuil de 1e-6 rad sur C-01).
- L'`absolute_error` du contrôle rapporte désormais l'erreur réelle mesurée (0,0 sur les cas de base) au lieu d'une constante.

## 3. Preuves d'exécution (2026-12-28)

### 3.1 Cas de base reproduits avant/après

| Cas | Avant correction | Après correction | Référence |
|---|---|---|---|
| C-01 (P = 5 000 N, L = 3 m) | `numerical_warning`, seul `support_boundary_conditions` en échec | `valid`, 5/5 contrôles | v(L) = 0,0028125 m = PL³/(3EI) |
| C-02 (w = 4 000 N/m, L = 3 m) | `numerical_warning` | `valid`, 5/5 contrôles | v(L) = 0,00253125 m = wL⁴/(8EI) |
| SS-01 / SS-02 | `valid` | `valid` (inchangés) | PL/4, PL³/(48EI) ; wL²/8, 5wL⁴/(384EI) |

### 3.2 Suite de tests

`PYTHONPATH=. pytest scientific_engine/tests -q` → **24 passed** sur cette branche (22 tests préexistants + 2 tests de régression `validation.state == valid`). Avec l'exercice P4-A2 (PR #20) : **28 passed**.

### 3.3 Étude d'échelle répétée (448 scénarios)

Nouveau script reproductible : `scientific_engine/validation/scale_sweep.py` (`PYTHONPATH=. python3 scientific_engine/validation/scale_sweep.py`). Grille identique à la PR #12 : 4 cas × 7 longueurs (1e-3 à 1e3 m) × 4 modules d'Young (1e6 à 1e12 Pa) × 4 inerties (1e-12 à 1e-2 m⁴), 201 points, références Decimal à 70 chiffres calculées depuis les valeurs binaires transmises.

| Cas | Scénarios | Erreur relative max. M | Erreur relative max. v | Résultat |
|---|---:|---:|---:|---|
| SS-01 | 112 | 8,272e-17 | 2,986e-16 | 112 `valid` |
| SS-02 | 112 | 1,866e-16 | 3,582e-16 | 112 `valid` |
| C-01 | 112 | 8,272e-17 | 3,626e-16 | 112 `valid` |
| C-02 | 112 | 1,668e-16 | 4,702e-16 | 112 `valid` |

- **448/448 scénarios en état `valid`**, 0 échec du contrôle de bord.
- Erreurs relatives des maxima < 5e-16 sur toute la grille.
- Résidu d'équilibre des forces : `0 N`. Résidu maximal d'équilibre des moments : **9,313e-10 N·m** sur cette grille, donc sous le seuil absolu de test de 1e-9 N·m pour les scénarios effectivement exécutés (la PR #12 rapportait 7,45e-9 N·m sur sa grille non fournie en artefact ; l'écart tient à la grille de charges exacte, désormais reproductible par le script).

## 4. Travaux en attente débloqués par cette correction

| Travail | État avant | État après correction P0 |
|---|---|---|
| **P4-A2 — exercice optionnel** | `WAITING_DEPENDENCY` (confirmation « P0 stable » requise) | **Généré** : `docs/pedagogy/p4-a2-optional-exercise.md` + tests, PR #20 (chaînée sur #19) |
| Revue scientifique des tolérances (PR #12) | Tolérances provisoires, étude non reproductible | Étude répétée et reproductible ; seuils absolus requalifiés en critères de régression des cas de base (§5) |
| Certification P0 | Non certifiable (224 avertissements consoles) | Stable sur le périmètre Phase 1, en attente de revue humaine de la PR #19 |

## 5. Limites restantes (hors correction, inchangées)

1. **Seuils absolus** (`1e-9 N`, `1e-9 N·m`, `1e-12 m`) : critères de régression pour les cas de base, pas des garanties universelles multi-échelles. Le contrôle interne combine un plancher absolu et la tolérance relative `1e-6` dépendant de l'échelle ; les erreurs absolues des maxima croissent avec l'échelle (arrondi double précision). À figer par la revue scientifique.
2. **PR #5 (FEM)** : incompatibilité `solver.method` entre contrat et wrapper FEM, relevée en revue ; hors P0 tant que la PR n'est pas fusionnée. Non modifiée ici.
3. **Périmètre Phase 1 inchangé** : une seule charge ponctuelle centrée (SS) ou terminale (console), ou une charge répartie pleine portée ; charges ascendantes et couples ponctuels exclus ; pas de backend/frontend/RAG livrés dans `main`.
4. **Fusion** : autorisée explicitement par la responsable le 2026-12-28 ; effectuée via les PR #19/#20 (pas de push direct sur `main` hors PR).

## 6. Commandes de reproduction

```bash
PYTHONPATH=. python3 -m pytest scientific_engine/tests -q
PYTHONPATH=. python3 scientific_engine/validation/scale_sweep.py
```

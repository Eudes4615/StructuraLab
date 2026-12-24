# Rapport d'exécution — moteur analytique P1-A2

## Résultats

- Commande initiale : `python -m pytest scientific_engine/tests -q`
- Résultat final : `11 passed, 1 warning in 0.06s`
- L'avertissement provient du plugin Pytest/AnyIO installé dans l'environnement Python 3.14 et ne concerne pas les assertions scientifiques.

## Comparaison théorique / calculée

| Cas | Grandeur | Théorique | Calculée | Écart relatif |
|---|---|---:|---:|---:|
| SS-P, L=6 m, P=12000 N, E=200 GPa, I=8e-5 m^4 | Mmax | 18000 N.m | 18000 N.m | 0 |
| SS-P | vmax | 0.003375 m | 0.0033749999999999995 m | 1.48e-16 |
| SS-UDL, L=8 m, w=10 N/m, E=30 GPa, I=1e-4 m^4 | réactions | 40 N chacune | 40 N chacune | 0 |
| SS-UDL | Mmax | 80 N.m | 80 N.m | 0 |
| SS-UDL | vmax | 0.00017777777777777779 m | 0.00017777777777777779 m | 0 |
| Console-P, L=4 m, P=500 N, E=210 GPa, I=2e-5 m^4 | réaction | 500 N | 500 N | 0 |
| Console-P | M encastrement | -2000 N.m | -2000 N.m | 0 |
| Console-P | vmax | 0.0025396825396825397 m | 0.0025396825396825397 m | 0 |

## Commandes exécutées

- `git clone https://github.com/Eudes4615/StructuraLab.git ...`
- `git switch main`
- `git pull --ff-only`
- `git switch -c feat/analytical-beam-solver`
- `python -m pip install pytest`
- `python -m pytest scientific_engine/tests -q`

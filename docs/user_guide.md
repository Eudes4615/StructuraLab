# Guide utilisateur — état actuel et parcours MVP prévu

**État :** StructuraLab ne fournit pas encore d’application frontend ou d’API lançable dans ce dépôt (27 décembre 2026). Ce guide présente donc les capacités existantes et le parcours cible sans prétendre qu’une interface est disponible.

## Ce qui est disponible aujourd’hui

Le dépôt contient un moteur analytique Python pour certains cas de référence de poutres Euler–Bernoulli, sa suite de tests pytest, des cas de validation et des conventions scientifiques en proposition. Les documents de contrats API v0.1 restent eux aussi à confirmer. Il n’y a pas encore d’éditeur de laboratoire utilisable par un étudiant ni de commande pour lancer un serveur.

Pour les développeurs, voir le [README](../README.md) pour les prérequis actuellement connus et l’[API](api.md) pour distinguer le schéma proposé d’un service réellement déployé.

## Parcours étudiant visé pour le MVP

Une fois les composants implémentés et les contrats validés, le parcours attendu est :

1. Choisir un cas de poutre pris en charge : simplement appuyée ou console.
2. Renseigner la longueur, le module d’Young `E` et le moment quadratique `I`, avec unités explicites.
3. Ajouter une force ponctuelle ou une charge répartie dans le domaine autorisé.
4. Lancer la simulation et consulter les erreurs de validation, s’il y en a.
5. Pour un résultat valide, interpréter les réactions, le diagramme d’effort tranchant, le moment fléchissant et la déformée.
6. Vérifier l’état et les contrôles scientifiques avant d’interpréter les valeurs.
7. À terme, interroger le tuteur avec le résultat effectivement calculé ; le tuteur devra expliquer les données reçues sans recalculer ni inventer de valeurs.

Ce parcours est une cible de produit, pas une liste de fonctions actuellement disponibles.

## Limites scientifiques à garder à l’esprit

Les conventions de référence supposent un modèle Euler–Bernoulli linéaire, petites déformations, analyse statique, `E` et `I` constants et poids propre exclu. Les unités proposées sont SI. Le solveur actuellement présent ne doit pas être assimilé à un solveur général : ses limites exactes de charge et ses cas couverts sont décrits dans `scientific_engine/analytical/beam_solver.py` et ses tests.

Ne pas interpréter une absence d’erreur de transport comme validation scientifique. Un résultat n’est exploitable que si la réponse et ses contrôles indiquent un calcul valide.

## Fonctions non disponibles dans cette version du dépôt

L’éditeur interactif, les diagrammes UI, l’animation de la déformée, l’API HTTP, le tuteur IA, le RAG, les profils d’apprentissage, les exercices, les exports et le déploiement ne sont pas présents dans l’arbre observé. L’exercice optionnel reste conditionné par confirmation humaine que le P0 est stable.

## Quand l’application sera lancée

Les instructions concrètes d’installation, de lancement, de saisie dans l’éditeur et de dépannage devront être ajoutées après la création des manifestes, routes et composants, puis vérifiées en exécutant réellement le parcours complet. Pour l’instant, aucune URL locale ni commande `run` n’est définie.

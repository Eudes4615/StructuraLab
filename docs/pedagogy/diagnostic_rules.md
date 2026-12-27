# StructuraLab — Règles du diagnostic pédagogique

**Statut :** prototype déterministe, à intégrer après stabilisation du contrat de résultat.
**Système cible :** 12 — Diagnostic pédagogique.
**Principe :** diagnostiquer uniquement à partir d'une réponse structurée de l'apprenant et de données de référence effectivement fournies par le moteur ou l'exercice. Le diagnostic n'effectue aucun calcul de structure.

## Entrée commune

Chaque règle reçoit :
- la réponse de l'apprenant ;
- la réponse attendue ou les métadonnées pédagogiques vérifiées de l'exercice ;
- les unités et conventions explicitement fournies.

Une information absente produit « diagnostic indéterminé », jamais une supposition. Les valeurs attendues ne doivent pas être recalculées par ce module.

## Règles

| ID | Erreur ciblée | Déclencheur vérifiable | Message pédagogique |
|---|---|---|---|
| D01 | Réaction d'appui incorrecte | La réaction numérique fournie par l'apprenant diffère de la valeur de référence de l'exercice au-delà de la tolérance déclarée. | Reprendre le diagramme de corps libre et vérifier l'équilibre des forces et des moments. |
| D02 | Confusion entre V et M | L'apprenant identifie une grandeur d'effort tranchant avec l'unité du moment, ou inversement (N vs N·m, ou unités explicitement configurées). | V représente un effort ; M représente un moment. Vérifier la grandeur et son unité avant d'interpréter le diagramme. |
| D03 | Erreur d'unité | L'unité déclarée par l'apprenant ne correspond pas à l'unité attendue dans l'énoncé ou le résultat source. | Convertir les unités avant de comparer les valeurs ; ne jamais comparer deux nombres sans leurs unités. |
| D04 | Erreur de signe | La valeur de l'apprenant a le signe opposé à la valeur de référence, alors que les magnitudes sont égales dans la tolérance. | Revenir à la convention de signe fournie pour la charge, la réaction ou l'effort interne. |
| D05 | Mauvaise interprétation de la déformée | La direction choisie par l'apprenant contredit la direction de référence explicitement fournie pour le point considéré et la convention de déplacement. | Lire le sens positif du déplacement et distinguer la déformée dessinée (éventuellement amplifiée) de la géométrie réelle. |

## Priorité et abstention

- Les règles peuvent retourner plusieurs diagnostics si plusieurs erreurs indépendantes sont présentes.
- D04 n'est évaluée que si la comparaison de magnitude est dans la tolérance ; une magnitude erronée relève d'abord de D01 ou d'une réponse incorrecte non classée.
- D02 et D03 nécessitent une unité attendue explicitement fournie.
- D05 nécessite une direction de référence issue de l'exercice ou du résultat ; le module ne déduit pas la direction par calcul.
- Si les données de référence sont absentes, la règle correspondante s'abstient.

## Limites

Ces règles sont des heuristiques pédagogiques simples, pas un modèle cognitif validé. Elles ne remplacent ni l'enseignant ni la validation scientifique. Les seuils doivent être fournis par l'exercice ou le moteur ; aucune tolérance universelle n'est inventée. Les messages sont des pistes de vérification et non une affirmation sur le raisonnement interne de l'étudiant.

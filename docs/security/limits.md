# StructuraLab — Limites, sécurité et gouvernance

**Statut :** documentation de référence provisoire du prototype, à actualiser après chaque livraison vérifiée.
**Date de l'état décrit :** 27 décembre 2026.

## 1. Périmètre réel observé

Le dépôt contient un moteur analytique Python et des tests scientifiques. La PR de documentation #7 a été fusionnée dans `main`. Ses changements sont donc intégrés à la branche de référence, sous réserve de vérifier le commit exact utilisé pour une livraison.

Aucun backend HTTP, frontend, service de tuteur IA, RAG opérationnel, compte utilisateur ou persistance applicative n'est attesté dans l'arbre `main` inspecté pour cette mission. L'absence de base de données et de comptes doit être réévaluée si ces composants sont ajoutés.

## 2. Limites scientifiques

Le périmètre initial est limité aux poutres droites 2D Euler–Bernoulli, en régime statique, petites déformations/rotations, matériau homogène isotrope élastique linéaire, section et rigidité EI constantes, cisaillement négligé. Le poids propre n'est pas ajouté automatiquement. Les poutres continues, portiques, charges variables, couples ponctuels, dynamique, plasticité, grands déplacements et instabilités hors cas explicitement traités ne doivent pas être présentés comme pris en charge.

Un résultat n'est pas validé par sa seule présence. Il doit provenir du moteur et inclure les contrôles réellement exécutés. Les erreurs doivent être explicites et ne doivent pas être accompagnées de diagrammes ou de résultats partiels affichés comme valides.

## 3. Limites du tuteur

Le tuteur est une capacité prévue, pas une fonction opérationnelle attestée dans `main` à la date de rédaction. Lorsqu'il sera intégré :
- il expliquera uniquement les champs présents dans le SimulationResult fourni et validé ;
- il ne recalculera pas les réactions, efforts, moments, flèches ou extrema ;
- il signalera explicitement toute valeur absente ;
- il distinguera une hypothèse, une donnée du moteur et une explication pédagogique ;
- il ne présentera pas une citation comme vérifiée si le document/fragment n'a pas été effectivement récupéré.

## 4. Règle de non-recalcul

Le moteur scientifique est l'unique source des valeurs numériques de simulation. Le LLM ne doit jamais compléter, interpoler, corriger ou inventer une valeur numérique manquante. Si le résultat fourni est en erreur, le tuteur peut expliquer le code et le message, mais ne doit produire aucun résultat scientifique.

Le serveur devra valider la structure et la provenance disponible du résultat reçu. La validation de structure seule ne prouve pas que les nombres proviennent réellement du moteur.

## 5. Citations et RAG

Une citation doit pointer vers une ressource réellement récupérée et utilisée, avec un identifiant stable et un ancrage vérifiable. Interdictions :
- inventer un titre, auteur, page, extrait ou identifiant ;
- citer une fiche simplement parce qu'elle existe dans le dossier documentaire ;
- présenter le catalogue PDF comme un corpus RAG indexé/validé ;
- produire une citation si aucun passage pertinent n'a été récupéré.

Les fiches RAG doivent être relues scientifiquement, versionnées et reliées à leurs sources.

## 6. Données, comptes et confidentialité

Aucune base de données, authentification, gestion de comptes ou persistance utilisateur n'est attestée dans le dépôt inspecté. Ne pas promettre sauvegarde de sessions, historique multi-appareils, rôles, contrôle d'accès ou confidentialité de données persistantes avant leur implémentation et leurs tests.

Les journaux et exemples de démonstration ne doivent pas contenir de secrets, jetons d'accès ou données personnelles non nécessaires.

## 7. Gouvernance

- Les décisions de contrat v1.0 approuvées le 27 décembre 2026 sont consignées dans `shared/contracts/DECISIONS_PENDING.md` (journal de décision) et les documents contractuels ; elles ne valident pas l'extension candidate v2.0 des appuis individuels.
- Toute évolution des conventions scientifiques au-delà des décisions explicitement approuvées reste soumise à validation humaine.
- Un agent ne modifie pas les fichiers attribués à un autre responsable sans accord.
- Les changements passent par branche et Pull Request ; aucune fusion automatique n'est autorisée par cette mission.
- Les tests doivent être décrits avec commande, environnement et résultat réellement observé.
- Toute limitation connue doit rester visible dans la documentation de livraison.

# StructuraLab — Présentation du projet

**Version de soumission :** brouillon factuel au 27 décembre 2026.
**Statut :** à compléter après vérification du MVP livré, des tests finaux et de la démonstration enregistrée.

## 1. Problème éducatif

L'apprentissage de la mécanique des structures exige de relier plusieurs représentations : modèle de poutre, actions et réactions, diagrammes d'effort tranchant et de moment fléchissant, déformée et équations d'équilibre. Un étudiant peut appliquer une formule sans comprendre comment les hypothèses, les conditions aux limites, les conventions de signe et les unités déterminent le résultat. Les supports statiques et les calculs isolés rendent parfois difficile l'exploration de l'effet d'une modification de charge ou de géométrie.

Ce problème constitue la motivation pédagogique de StructuraLab. La formulation devra être illustrée par des observations ou retours d'étudiants uniquement s'ils ont réellement été recueillis ; aucun chiffre d'impact n'est avancé ici.

## 2. Public cible

Le premier public visé est constitué d'étudiants en génie civil et en mécanique des structures qui apprennent l'analyse des poutres. À terme, la plateforme pourra servir aux enseignants et aux personnes menant des expérimentations scientifiques.

## 3. Solution et vision

StructuraLab est conçu comme un laboratoire scientifique interactif, et non comme un simple calculateur ou chatbot. La vision à long terme relie modélisation, simulation, validation, visualisation, tutorat contextualisé, diagnostic des erreurs et ressources scientifiques vérifiées. L'architecture cible comporte 26 systèmes extensibles à d'autres disciplines.

Le MVP du concours est volontairement plus limité : poutres 2D simplement appuyées et consoles, charges ponctuelles et uniformément réparties, réactions, diagrammes V/M, déformée, contrôles scientifiques, interface, API et tuteur alimenté par les résultats réels. Le RAG de 10 à 15 fiches vérifiées est conditionnel au calendrier. La MEF et les fonctions avancées sont secondaires ou reportables.

## 4. Démonstration

**À renseigner après la répétition et l'enregistrement réels.** La démonstration devra montrer uniquement les parcours exécutables dans la version finale : saisie d'un cas pris en charge, exécution du moteur, consultation des réactions/diagrammes/déformée et contrôles disponibles. Si l'interface, l'API ou le tuteur ne sont pas livrés, le scénario devra le dire explicitement et ne pas simuler une interaction.

Éléments à consigner : version/commit présenté, environnement, scénario exact, durée, éventuelles erreurs observées et lien vers la vidéo finale.

## 5. Architecture

La cible de référence comprend 26 systèmes (identité et permissions, laboratoire, bibliothèque, modélisation, moteurs, validation, visualisation, orchestration IA, tuteur, RAG, graphe de connaissances, diagnostic, apprentissage adaptatif, exercices, espace enseignant, contenus, recherche, analytique, rapports, plugins, API, données/persistance, infrastructure, observabilité, sécurité/gouvernance et qualité).

Cette architecture décrit la vision, pas l'état livré. La structure effectivement observée sur `main` comprend notamment le moteur analytique Python, les tests, les documents de validation et les propositions de conventions/contrats. La PR de documentation #7 a été fusionnée dans `main` avant la présente mise à jour. Son contenu fait donc partie de l'état de référence de `main`, sous réserve de vérifier le commit exact de livraison.

## 6. Moteur scientifique

Le premier moteur est un solveur analytique de poutres Euler–Bernoulli. Les hypothèses proposées sont : poutre droite et élancée, matériau homogène isotrope élastique linéaire, E et I constants, petites déformations et rotations, sections planes restant planes, cisaillement négligé, analyse statique et poids propre non ajouté automatiquement.

Les cas de référence documentés comprennent une poutre simplement appuyée sous force centrale ou charge répartie, et une console sous force terminale ou charge répartie. Les capacités effectives doivent être rapportées à partir du code et des tests du commit livré, pas de la seule documentation.

## 7. Tuteur IA et RAG

Le tuteur est prévu pour expliquer les résultats réels de simulation sans les recalculer. Il doit déclarer les champs absents et ne citer que des passages effectivement récupérés. Le RAG est envisagé autour de 10–15 fiches scientifiques vérifiées si le calendrier le permet.

À la date du présent brouillon, aucun service de tuteur IA ni pipeline RAG opérationnel n'est attesté dans `main`. Ces sections décrivent donc les objectifs de conception et non des fonctionnalités livrées.

## 8. Tests réellement exécutés

Aucun nouveau test n'a été exécuté par cette mission GitHub. La PR #7 rapporte `python -m pytest scientific_engine/tests -q` avec 22 tests réussis et `git diff --check` réussi dans son environnement de travail. La PR #7 a depuis été fusionnée dans `main`. Les 22 tests rapportés restent une preuve issue de l'exécution documentée dans cette PR ; ils ne constituent pas une nouvelle exécution par la présente mission.

Les tests unitaires du diagnostic ajoutés dans cette branche sont présents mais restent à exécuter dans un environnement disposant de pytest. La soumission finale doit préciser le commit, la commande, l'environnement et la sortie réellement observée.

## 9. Limites

Le modèle scientifique est limité aux cas et hypothèses documentés. La MEF, les structures générales, le comportement non linéaire, le dynamique et les fonctions avancées d'apprentissage ne sont pas revendiqués comme livrés. Les choix de contrat v1.0 ont été validés par le responsable du projet le 27 décembre 2026 (commentaire sur la PR #10). La validation ne couvre pas l'extension candidate v2.0 des appuis individuels ni toute évolution future des conventions. L'API, le frontend, le tuteur et le RAG ne sont pas attestés comme opérationnels dans `main` à la date du brouillon.

## 10. Vision versus MVP

| Élément | Vision | MVP / état à confirmer |
|---|---|---|
| Modélisation et simulation | Laboratoires scientifiques multi-domaines | Poutres 2D et cas analytiques ciblés |
| Validation | Validation multi-modèles et reproductibilité | Contrôles et références analytiques disponibles dans le moteur |
| Visualisation | Expérimentation interactive avancée | Diagrammes et déformée uniquement si interface réellement livrée |
| IA | Tuteur contextualisé, diagnostic, adaptation | Tuteur non attesté dans main ; diagnostic ici au stade prototype isolé |
| Connaissances | Graphe scientifique et RAG étendu | Corpus 10–15 fiches conditionnel ; RAG non attesté comme opérationnel |
| Recherche et rapports | Environnement de recherche complet | Fonctions avancées reportées |

## 11. Informations à verrouiller avant soumission

- Commit exact de la version démontrée.
- État de fusion des PR et liste des fonctionnalités présentes dans ce commit.
- Résultats des tests finaux exécutés sur le commit de livraison.
- Captures et vidéo réellement enregistrées.
- Liens de déploiement, uniquement si un déploiement a été effectué et vérifié.
- Auteurs, contributions et éventuelles données d'évaluation, sans inventer d'information.

**Règle éditoriale :** remplacer les formulations conditionnelles uniquement après preuve vérifiable. Ne pas annoncer une fonctionnalité non livrée comme opérationnelle.

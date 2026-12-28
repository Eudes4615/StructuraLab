# Décisions de conception

## Identité appliquée (confirmée par le design system Stitch importé, PR #17)

Fond `#0B1326`, surfaces `#131B2E` et `#171F33`, bordures `#24314f`. Bleu `#3B82F6` / cyan `#22D3EE` pour les actions et courbes principales ; violet `#A78BFA` réservé à l’IA (tuteur, recommandations, garde-fous) ; orange `#FB923C` pour charges et avertissements ; vert `#34D399` pour validations et acquis ; rouge `#F87171` pour erreurs et lacunes critiques. Typographies : Space Grotesk (titres, KPI), Radio Canada Big (texte), Space Mono (données techniques, journaux). Les fichiers TTF sont versionnés dans `assets/fonts/` ; les HTML chargent aussi Google Fonts pour la consultation hors dépôt.

## Structure commune, contenus distincts

Chaque écran partage le chrome (barre supérieure, navigation par lot, badge « Écran NN/36 », bandeau « données de démonstration ») pour la cohérence, mais le corps est propre à sa discipline : bras robotique SVG et couples articulaires en robotique, oscillateur amorti en physique, convergence de solveur en calcul scientifique, graphe de prérequis en apprentissage, protocole reproductible (graine + versions) côté chercheur, etc. Aucun laboratoire n’est une copie renommée d’un autre.

## États

Chaque écran expose les cinq états demandés via des onglets interactifs en JavaScript pur (aucune dépendance) : normal, chargement (spinner), données absentes (état vide actionnable), erreur (encadré rouge avec action de réessai), succès/validation (encadré vert). Les actions des maquettes sont des démonstrations locales (alertes, curseurs) : elles ne prétendent pas appeler un backend.

## Honnêteté des données

Toutes les valeurs sont inventées pour la conception et étiquetées « démonstration » dans le bandeau, les tableaux et le pied de page. Les formules de référence affichées (ex. δ = 5qL⁴/384EI) sont des formules classiques de manuels, présentées comme références de comparaison, pas comme des résultats calculés validés.

## Limites connues

1. **Phase 1 impossible à ce jour** : les 25 exports Stitch n’ont pas été récupérés (voir README). La cohérence fine (composants exacts, espacements du design system d’origine) devra être révisée après import.
2. Captures PNG puis HTML générés retirés du dépôt le 28 décembre 2026 à la demande de Kira : seule cette documentation est conservée dans le dépôt.
3. Accessibilité : sémantique HTML de base, contrastes vérifiés sur fond sombre, cibles ≥ 36 px ; un audit lecteur d’écran complet reste à faire en phase d’implémentation.
4. Responsive : point de rupture unique à 1100 px (grilles 4→2→1 colonnes) ; les variantes tablette/mobile détaillées par écran restent à dessiner si la mission le demande.

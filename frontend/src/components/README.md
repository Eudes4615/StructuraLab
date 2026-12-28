# Composants frontend réutilisables — prototype StructuraLab

Ces composants sont livrés indépendamment de l’éditeur de laboratoire principal. Ils ne modifient aucun fichier d’intégration appartenant à Manus et ne lancent pas de simulation.

## Configuration des appuis

`SupportSelector` accepte et émet exclusivement `simply_supported` ou `cantilever`, les deux valeurs du `model.support_configuration` de `SimulationRequest` v1.0.

```tsx
import { SupportSelector } from "./SupportSelector";
import type { SupportConfiguration } from "./beamEditorTypes";

function Supports({ value, onChange }: {
  value: SupportConfiguration;
  onChange: (value: SupportConfiguration) => void;
}) {
  return <SupportSelector value={value} onChange={onChange} />;
}
```

Les libellés montrent l’arrangement correspondant (pin + roller ou fixed + extrémité libre), mais le composant ne sérialise pas `pin`, `roller`, `fixed` comme identifiants indépendants. Le champ `supports[]` et les combinaisons arbitraires ne sont pas autorisés par le contrat v1.0.

## Charges

`LoadEditor` est contrôlé : le parent passe `loads` et applique les mises à jour reçues via `onChange`. Il manipule uniquement `point_force` (magnitude en N, position en m) et `uniformly_distributed_load` (magnitude en N/m, début/fin en m). Les signes positifs représentent les charges vers le bas; les signes négatifs sont permis pour les charges vers le haut.

```tsx
import { LoadEditor } from "./LoadEditor";
import type { BeamLoad } from "./beamEditorTypes";

function Loads({ beamLength }: { beamLength: number }) {
  const [loads, setLoads] = useState<BeamLoad[]>([]);
  return <LoadEditor beamLength={beamLength} loads={loads} onChange={setLoads} />;
}
```

Le composant signale l’absence de charge, les valeurs non finies, les identifiants dupliqués, les positions hors `[0, L]` et les intervalles répartis invalides. Les vérifications structurelles/physiques finales restent à faire avant l’appel API.

## Persistance locale

Le hook générique `useLocalProject<T>(initialProject, storageKey?, storageOverride?, validate?)` restaure le projet après le montage client et sauvegarde les changements dans `localStorage` sous une enveloppe versionnée. Le paramètre `validate` facultatif permet de refuser une donnée restaurée incompatible avec le modèle du parent.

```tsx
const initialDraft = { model: { support_configuration: "simply_supported" }, loads: [] };
const project = useLocalProject(initialDraft, "structuralab:beam:project-1", undefined, isBeamDraft);
```

Le résultat expose `project`, `setProject`, `status` (`loading`, `ready`, `error`), `error`, `save()` et `reset()`. En SSR, le hook ne lit pas `window` pendant le rendu. Une erreur de lecture ou de parsing n’écrase pas la sauvegarde illisible; l’appelant peut afficher `error` puis choisir explicitement de réparer/remplacer les données avec `save()` ou `reset()`.

## Tests ciblés

Les tests purs de validation et de sérialisation peuvent être exécutés sans manifeste de projet ni dépendance React :

```sh
tsc --strict --target ES2022 --module commonjs --lib ES2022,DOM --outDir /tmp/structuralab-ui-tests \
  frontend/src/components/beamEditorTypes.ts \
  frontend/src/components/beamEditorTypes.test.ts \
  frontend/src/hooks/localProjectStorage.ts \
  frontend/src/hooks/localProjectStorage.test.ts
node /tmp/structuralab-ui-tests/components/beamEditorTypes.test.js
node /tmp/structuralab-ui-tests/hooks/localProjectStorage.test.js
```

`beamEditorComponents.test.ts` et `useLocalProject.test.ts` couvrent les interactions React. Ils nécessitent `react`, `react-test-renderer` et leurs types, ainsi qu’une compilation JSX stricte (ES2022, CommonJS, `react-jsx`) ; exécuter les tests compilés `components/beamEditorComponents.test.js` et `hooks/useLocalProject.test.js` avec Node. `react-test-renderer` émet un avertissement de dépréciation dans React 19, sans faire échouer ces tests.

Le dépôt principal n’a pas encore de manifeste frontend ni de runtime React sous `frontend/`. Les vérifications React de cette livraison ont donc été faites avec des dépendances temporaires hors dépôt; le branchement aux écrans et à une configuration pérenne de tests reste à coordonner avec Manus et le scaffold frontend.

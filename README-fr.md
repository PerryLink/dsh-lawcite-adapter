# dsh-lawcite-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-lawcite-adapter` est un plugin local, hors ligne et en lecture seule pour DeepSeek Harness (DSH), conçu pour les avocats, juristes d'entreprise et rédacteurs juridiques. Il lit un registre de citations légales JSON ou YAML (en-tête du document plus une ligne par citation) et applique `rules/lawcite-adapter.yaml` (`LC-001`–`LC-008`) pour contrôler l'intitulé de la loi et le numéro d'article, le format chinois canonique, la transcription verbatim, le statut de vigueur configuré par l'organisation, le rôle argumentatif, l'en-tête documentaire, l'unicité des identifiants et les marqueurs de modèle résiduels.

![Capture de carte d'outil dsh-lawcite-adapter](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. Activer dans le profile patch (opérationnel immédiatement avec `rules/lawcite-adapter.yaml`) :

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. Vérifier l'enregistrement et lancer l'exemple fourni (exécutez d'abord `pnpm run build` pour produire `lib/`) :

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

Désinstallation : `dsh plugin --profile <name> remove dsh-lawcite-adapter`.

## Fonctionnalités clés

- **Huit règles de vérifiabilité des citations** : contrôle nom de loi et article (`LC-001`), motif d'article chinois (`LC-002`), citation verbatim (`LC-003`), vocabulaire de vigueur (`LC-004`), emplacement/rôle (`LC-005`), titre et type du document (`LC-006`), unicité de numérotation (`LC-007`) et placeholders (`LC-008`).
- **Gravité transparente et `skipped` explicite** : toutes les règles sont `institutional-configuration` (`info`) ; `LC-004` se déclare dans `skipped` tant que `values` reste vide.
- **Respect des ellipses juridiques** : `LC-008` exclut volontairement `略` afin de ne pas signaler `……（略）`.
- **Exécution locale en lecture seule** : aucun appel réseau ni LLM, compatible `native` et `ptc`.

## Fonctionnement

Le plugin confronte 7 champs clés d'en-tête et de lignes au jeu de règles YAML versionné (`LC-001`–`LC-008`), répartit les résultats en `issues[]` et `skipped[]` et rappelle qu'il ne vérifie ni l'existence ni la vigueur réelle des textes.

![Flux des champs et règles dsh-lawcite-adapter](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## Commandes, outils et interface

- **Outil** : `lawcite_adapter` (accepte `file` ou `material` JSON/YAML en modes `native` et `ptc` ; référence complète dans [docs/configuration.md](docs/configuration.md)).
- **Interface** : aucune commande slash ni panneau client supplémentaire ; rendu natif dans la carte d'outil DSH.

## Configuration

Les clés de niveau plugin sont `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` ; au niveau règle, vous pouvez personnaliser `LC-002` `pattern`, `LC-004` `values` et `LC-008` `terms`. Voir [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : plugin ESM local en lecture seule (`network: false`, `writes: []`), sans réseau ni écriture disque.
- **Aucune base législative intégrée** : ne vérifie pas si une loi existe, est en vigueur ou s'applique au litige ; vérifiez auprès des bases officielles.
- **Granularité des articles** : l'expression par défaut `LC-002` cible `第X条` (avec `之X` optionnel).

## Compatibilité

- **Hôte et runtime** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible avec `0.4.1-alpha.1` PTC par défaut), Node.js `^24.22.3 || >=26.13.1` et `pnpm@11.28.5`.
- **Historique** : voir [CHANGELOG.md](CHANGELOG.md).

## Extensions et usage avancé

- **Règles propres au cabinet** : copiez `rules/lawcite-adapter.yaml` pour renseigner `LC-004` `values` ou ajuster `LC-002` `pattern`, puis chargez-le via `rulesFile`.
- **Audits en lot** : utilisez le mode `ptc` pour les dossiers volumineux.

## FAQ

**Peut-il vérifier si un article cité est toujours en vigueur ?**  
Non. Entièrement hors ligne et sans base juridique, il vérifie uniquement la présence des éléments permettant la vérification humaine.

**Pourquoi `LC-004` apparaît-elle dans `skipped` ?**  
Sa liste `values` est vide par défaut ; tant qu'elle n'est pas configurée, la règle se signale explicitement comme ignorée.

**`……（略）` dans une longue citation déclenche-t-il `LC-008` ?**  
Non. `略` est volontairement exclu de `LC-008` `terms`.

## Écosystème et interopérabilité

Membre de la famille PerryLink DSH, complémentaire de `dsh-evidence-check`, `dsh-pleading-draft` et `dsh-contract-stance`. Catalogue complet : [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute typecheck, tests, `check:citations`, synchronisation README, contrôle d'autonomie et lockfile. Licence [Apache-2.0](LICENSE).

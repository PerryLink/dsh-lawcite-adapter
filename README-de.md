# dsh-lawcite-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit dem `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales schreibgeschütztes Offline-Plugin
<!-- /automd:compat -->

## Überblick

`dsh-lawcite-adapter` ist ein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) für Anwälte, Unternehmensjuristen und Verfasser von Schriftsätzen. Es liest ein Gesetzeszitat-Register im JSON- oder YAML-Format (Dokumentkopf plus eine Zeile pro Zitat) und prüft mit `rules/lawcite-adapter.yaml` (`LC-001`–`LC-008`) Gesetzesname und Paragrafennummer, kanonisches chinesisches Artikelformat, wörtliches Zitat, organisationsspezifisches Gültigkeitsvokabular, Fundstelle/Argumentationsrolle, Dokumentkopf, eindeutige Zitatnummern und verbliebene Vorlagen-Platzhalter.

![dsh-lawcite-adapter Tool-Karte Screenshot](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. Im Profile-Patch aktivieren (funktioniert direkt mit `rules/lawcite-adapter.yaml`):

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. Registrierung prüfen und mitgeliefertes Beispiel ausführen (zuerst `pnpm run build` für `lib/` ausführen):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

Deinstallation: `dsh plugin --profile <name> remove dsh-lawcite-adapter`.

## Kernfunktionen

- **Acht Regeln für prüfbare Zitate**: Prüft Gesetzesname & Artikelnummer (`LC-001`), chinesisches Artikelmuster (`LC-002`), wörtliche Wiedergabe (`LC-003`), Gültigkeitsvokabular (`LC-004`), Fundstelle/Zweck (`LC-005`), Dokumenttitel & -typ (`LC-006`), eindeutige Zitatnummern (`LC-007`) sowie Platzhalter (`LC-008`).
- **Transparente Schweregrade & explizites `skipped`**: Alle 8 Regeln sind als `institutional-configuration` (`info`) eingestuft; `LC-004` meldet sich bei leerer `values`-Liste ausdrücklich in `skipped`.
- **Auslassungs-sichere Platzhalterprüfung**: `LC-008` schließt `略` absichtlich aus, sodass übliche Kürzungen (`……（略）`) nicht beanstandet werden.
- **Lokale schreibgeschützte Ausführung**: Keine Netzwerk- oder LLM-Aufrufe, unterstützt `native` und `ptc`.

## Funktionsweise

Das Plugin gleicht 7 Kernfelder in Kopf und Zeilen deterministisch mit dem versionierten YAML-Regelsatz (`LC-001`–`LC-008`) ab, trennt `issues[]` und `skipped[]` und wahrt klare Grenzen ohne Rechtsgeltungsprüfung.

![dsh-lawcite-adapter Feld- und Regelfluss](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## Befehle, Tools & Oberfläche

- **Tool**: `lawcite_adapter` (akzeptiert `file` oder Inline-`material` in JSON/YAML, kompatibel mit `native` und `ptc`; vollständige Referenz in [docs/configuration.md](docs/configuration.md)).
- **Oberfläche**: Keine zusätzlichen Slash-Befehle oder Client-Panels; Darstellung direkt über die DSH-Host-Tool-Karte.

## Konfiguration

Plugin-Schlüssel sind `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs`; auf Regelebene lassen sich `LC-002` `pattern`, `LC-004` `values` und `LC-008` `terms` anpassen. Details siehe [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Reines lokales schreibgeschütztes ESM-Plugin (`network: false`, `writes: []`).
- **Keine Gesetzesdatenbank**: Prüft nicht, ob ein Gesetz oder Artikel existiert, in Kraft ist oder auf den Fall anwendbar ist; bitte amtliche Gesetzesdatenbanken heranziehen.
- **Artikel-Granularität**: Das Standardmuster `LC-002` prüft `第X条` (inkl. optionalem `之X`).

## Kompatibilität

- **Host & Laufzeit**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit `0.4.1-alpha.1` PTC-Standardmodus), Node.js `^24.22.3 || >=26.13.1` und `pnpm@11.28.5`.
- **Änderungshistorie**: siehe [CHANGELOG.md](CHANGELOG.md).

## Erweiterungen & fortgeschrittene Nutzung

- **Kanzleispezifische Vorgaben**: `rules/lawcite-adapter.yaml` kopieren, `LC-004` `values` oder `LC-002` `pattern` anpassen und über `rulesFile` einbinden.
- **Stapelprüfungen**: Für große Verzeichnisse empfiehlt sich der `ptc`-Modus.

## FAQ

**Kann das Plugin prüfen, ob ein zitiertes Gesetz noch gültig ist?**  
Nein. Es arbeitet vollständig offline ohne Gesetzesdatenbank und prüft nur, ob alle für die menschliche Prüfung nötigen Angaben vorliegen.

**Warum erscheint `LC-004` unter `skipped`?**  
Weil `values` ab Werk leer ist und die Regel ohne konfiguriertes Gültigkeitsvokabular explizit übersprungen wird.

**Löst `……（略）` in längeren Zitaten `LC-008` aus?**  
Nein. `略` ist bewusst aus `LC-008` `terms` ausgenommen.

## Ökosystem & Interoperabilität

Teil der PerryLink-DSH-Familie und kombinierbar mit `dsh-evidence-check`, `dsh-pleading-draft` und `dsh-contract-stance`. Gesamtkatalog: [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt Typecheck, Tests, `check:citations`, README-Sync, Self-Contained-Prüfung und Lockfile-Check aus. Lizenziert unter [Apache-2.0](LICENSE).

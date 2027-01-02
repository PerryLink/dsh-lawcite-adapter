# dsh-lawcite-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,178** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lawcite-adapter); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-lawcite-adapter` is an offline, read-only DeepSeek Harness (DSH) plugin for lawyers, in-house counsel, and legal drafters. It reads a JSON or YAML statutory citation register (document header plus one row per citation) and evaluates `rules/lawcite-adapter.yaml` (`LC-001`–`LC-008`) for statute names and article numbers, canonical Chinese article formatting, quoted text presence, organization-configured effective-status values, usage/purpose annotations, document header fields, unique citation numbers, and leftover template placeholders.

![dsh-lawcite-adapter tool card screenshot](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/LC-001-unsafe.json`)*


2. Enable it in your profile patch (works out of the box with `rules/lawcite-adapter.yaml`):

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. Verify registration and run the bundled sample (run `pnpm run build` first to emit `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

Sample inputs live in `samples/quickstart/input/` and expected output in `samples/quickstart/expected/result.json`. Uninstall via `dsh plugin --profile <name> remove dsh-lawcite-adapter`.

**First-run chat prompt:** *"Verify the statute names, Chinese article formatting, and verbatim quotes in my legal brief with `dsh-lawcite-adapter`."*

## Core Capabilities

- **Eight rules for citation verifiability**: Checks statute name and article number (`LC-001`), canonical Chinese article pattern (`LC-002`), verbatim quote presence (`LC-003`), effective-status vocabulary (`LC-004`), usage/purpose fields (`LC-005`), document title and type (`LC-006`), unique citation numbers (`LC-007`), and template placeholders (`LC-008`).
- **Honest severity & explicit skips**: All eight rules are classified as `institutional-configuration` (`info`); `LC-004` ships with an empty `values` list and self-reports in `skipped` until configured.
- **Ellipsis-safe placeholder scanning**: `LC-008` intentionally excludes the character `略` so legitimate abbreviated quotes (`……（略）`) are not flagged.
- **Read-only offline execution**: Zero network or model calls, supports both `native` and `ptc` modes, and returns non-fatal parse `warnings`.

## How It Works

The plugin inspects seven header and row fields against the versioned YAML ruleset (`LC-001`–`LC-008`), routing findings into `issues[]` and unexecuted checks into `skipped[]` while preserving strict non-adjudicative boundaries.

![dsh-lawcite-adapter field and rule flow](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## Commands, Tools & UI

- **Tool**: `lawcite_adapter` (accepts `file` or inline `material` JSON/YAML; works in `native` and `ptc` modes; full schema and rule reference in [docs/configuration.md](docs/configuration.md)).
- **UI**: Renders directly via the DSH host tool card with no extra client slots or slash commands.

## Configuration

Plugin-level keys include `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs`; rule-level options configure `LC-002` `pattern`, `LC-004` `values`, and `LC-008` `terms`. See [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Purely local, read-only ESM plugin (`network: false`, `writes: []`) with zero outbound traffic, model calls, or file mutations.
- **No Statutory Database Lookup**: Does not bundle or query any law database—cannot verify whether a statute or article exists, remains in force, has been amended/repealed, or applies to the case.
- **Article Granularity**: The default `LC-002` regex matches `第X条` (plus optional `之X`); place paragraphs/items in a separate column or customize `pattern`.

## Compatibility

- **Host & Runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode), Node.js `^24.22.3 || >=26.13.1`, and `pnpm@11.28.5`.
- **History**: See [CHANGELOG.md](CHANGELOG.md).

## Extensions & Advanced Usage

- **Firm-Specific Citation Policies**: Copy `rules/lawcite-adapter.yaml` to populate `LC-004` `values` (e.g., `[现行有效, 已修订, 已废止, 尚未生效]`) or adapt `LC-002` `pattern`, then load via `rulesFile`.
- **Directory-Scale Audits**: Use `ptc` mode when auditing large batches of legal filings to amortize tool-schema overhead.

## FAQ

**Can it verify whether a cited statute is currently in force?**
No. The plugin is completely offline and checks only whether each citation records the elements needed for human verification; check official statutory databases for legal validity.

**Why does `LC-004` show up in `skipped`?**
Its `values` list ships empty so unconfigured effective-status vocabularies self-report as skipped rather than passing silently.

**Will `……（略）` in a long quotation trigger `LC-008`?**
No. `略` is intentionally excluded from `LC-008` `terms` so standard legal quote ellipses are preserved.

## Ecosystem & Interoperability

Part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family, pairing with `dsh-evidence-check`, `dsh-pleading-draft`, and `dsh-contract-stance`. Browse all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs type-checking, Vitest tests, citation guards (`check:citations`), README sync checks, self-contained verification, and lockfile checks. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->

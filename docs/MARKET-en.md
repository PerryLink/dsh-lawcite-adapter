# Legal Citation Check (`dsh-lawcite-adapter`)

An offline, read-only DeepSeek Harness plugin for lawyers, in-house counsel, and legal drafters: read a JSON or YAML statutory citation register (document header plus one row per citation) and evaluate 8 data-driven rules (`LC-001`–`LC-008`) for statute names, canonical Chinese article formatting, verbatim quote transcription, configured effective-status vocabularies, usage/purpose annotations, document headers, unique citation IDs, and leftover template placeholders.

## What It Solves

- **Unverifiable legal citations**: Ensures every citation row records statute name, canonical article format (`第X条` / `之X`), verbatim quote text, and argumentative role for fast human verification.
- **Inconsistent effective-status labels**: Lets firms configure `LC-004` allowed status values (reports explicitly in `skipped[]` when left unconfigured—never silently passes).
- **Ellipsis-safe placeholder scanning**: `LC-008` intentionally excludes `略` so standard legal quote ellipses (`……（略）`) are preserved while catching `【待补充】`, `TBD`, and `XXX`.

## Quick Flow

1. Install: `dsh plugin --profile <name> add dsh-lawcite-adapter`
2. Test immediately with the bundled fixture:
   > Run `lawcite_adapter` on `samples/quickstart/input/LC-001-unsafe.json` and report how many issues were found and their severity levels.
3. Copy `rules/lawcite-adapter.yaml` to populate `LC-004` `values` or customize `LC-002` `pattern`, then reference it via `rulesFile`.

## Security & Scope

- **Read-only & offline**: Pure local ESM plugin (`network: false`, `writes: []`) with zero outbound traffic, external model calls, or file mutations.
- **No statutory database**: Cannot verify whether a statute or article exists, remains in force, or applies to the case; always verify legal validity against official statutory databases.

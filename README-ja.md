# dsh-lawcite-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-lawcite-adapter` は弁護士・法務担当者・法律文書起案者向けのオフライン読み取り専用 DeepSeek Harness（DSH）プラグインです。JSON または YAML 形式の法令引用リスト（文書ヘッダー＋引用ごとの行）を読み込み、同梱ルールパック `rules/lawcite-adapter.yaml`（`LC-001`〜`LC-008`）により法令名・条番号、標準中国語条番号形式、直接引用文の有無、組織定義の効力ステータス語彙、引用箇所・論証用途、文書ヘッダー、引用番号の一意性、テンプレートプレースホルダー残存を行・列単位で検査します。

![dsh-lawcite-adapter ツールカードスクリーンショット](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. profile patch で有効化します（同梱の `rules/lawcite-adapter.yaml` でそのまま動作します）：

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. 登録確認とサンプル実行（先に `pnpm run build` で `lib/` を生成）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

アンインストール：`dsh plugin --profile <name> remove dsh-lawcite-adapter`

## 主な機能

- **引用検証可能性を網羅する 8 ルール**：法令名・条番号（`LC-001`）、標準中国語条番号形式（`LC-002`）、直接引用文の記載（`LC-003`）、効力ステータス語彙（`LC-004`）、引用位置・論証用途（`LC-005`）、文書タイトル・種別（`LC-006`）、引用番号の一意性（`LC-007`）、プレースホルダー残存（`LC-008`）を検査します。
- **誠実な重大度と明示的スキップ**：全 8 ルールは `institutional-configuration`（`info`）分類で、`LC-004` は `values` 未設定時に暗黙通過せず `skipped` を明示します。
- **省略引用に配慮したプレースホルダー検出**：`LC-008` は意図的に「略」を除外し、`……（略）` のような正当な省略表記を誤検出しません。
- **完全ローカル読み取り専用**：元ファイル非改変・通信ゼロ・モデル呼び出しゼロで、`native` / `ptc` 両モードに対応します。

## 動作の仕組み

文書ヘッダーと引用行の 7 つの中核フィールドをバージョン管理された YAML ルール（`LC-001`〜`LC-008`）で決定論的に照合し、`issues[]` と `skipped[]` に振り分けます。法令の実在性・現行効力・事案適用性は判定しない境界を明示します。

![dsh-lawcite-adapter フィールド・ルール検証フロー](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## コマンド・ツール・UI

- **ツール**：`lawcite_adapter`（`file` またはインライン `material` の JSON/YAML を受け付け、`native` / `ptc` 両対応。詳細は [docs/configuration.md](docs/configuration.md)）。
- **UI**：追加のクライアント slot やスラッシュコマンドは登録せず、DSH ホストのツールカードで結果を表示します。

## 設定

プラグインレベル設定として `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs` をサポートし、ルールレベルでは `LC-002` の `pattern`、`LC-004` の `values`、`LC-008` の `terms` を調整できます。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## セキュリティ境界・権限・既知の制限

- **実行権限**：完全ローカル読み取り専用 ESM プラグイン（`network: false`、`writes: []`）。
- **法令データベース照会なし**：法令や条文の実在・改正・廃止・適用妥当性は判定できません。正式引用前に公式法令データベースで確認してください。
- **条番号の粒度**：既定の `LC-002` は `第X条`（任意の `之X` 含む）に一致します。項・号は別列にするか `pattern` を調整してください。

## 互換性

- **ホスト・ランタイム**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）、Node.js `^24.22.3 || >=26.13.1`、`pnpm@11.28.5`。
- **変更履歴**：[CHANGELOG.md](CHANGELOG.md) を参照してください。

## 拡張と応用

- **事務所・法務部ルールへの適合**：`rules/lawcite-adapter.yaml` を複製して `LC-004` の `values` や `LC-002` の `pattern` を設定し、`rulesFile` で読み込みます。
- **一括チェック**：大量文書の連続検査には `ptc` モードを推奨します。

## FAQ

**引用した条文が現行有効かどうか検証できますか？**  
いいえ。完全オフラインで法令データベースを持たないため、人間が検証するために必要な要素が揃っているかのみを点検します。

**レポートで `LC-004` が `skipped` になる理由は？**  
既定では `values` が空のため、組織の効力ステータス語彙が未設定の場合は暗黙通過せず `skipped` として報告されます。

**長い引用内の `……（略）` が `LC-008` で誤検出されますか？**  
いいえ。「略」は `LC-008` の `terms` から意図的に除外されています。

## エコシステムと相互運用

PerryLink DSH プラグイン群の一員として `dsh-evidence-check`、`dsh-pleading-draft`、`dsh-contract-stance` と連携できます。全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は型チェック、単体テスト、`check:citations`、README 同期検査、自己完結検証、ロックファイル検査を実行します。[Apache-2.0](LICENSE) ライセンスで公開されています。

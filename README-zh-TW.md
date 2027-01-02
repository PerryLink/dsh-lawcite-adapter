# dsh-lawcite-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（相容 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 軸1 執行隔離：Plugin Local-Only（外掛零外連） · 軸2 端到端資料邊界：`Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## 簡介

`dsh-lawcite-adapter` 是一款面向律師、法務與法律文書起草人的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的法條引用清單（文書表頭 + 每處引用一列），依據隨包規則庫 `rules/lawcite-adapter.yaml`（`LC-001`–`LC-008`）逐列核對法律名稱與條號填寫、規範中文條號形態、引用原文抄錄、本機構效力狀態口徑、引用位置與論證作用、文書表頭要素、引用編號唯一性及範本佔位符殘留，輸出精確到列與欄的覆核差異清單。

![dsh-lawcite-adapter 工具卡片截圖](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

### 裝完後第一句試試

> 用自帶範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(自帶範例路徑：`samples/quickstart/input/LC-001-unsafe.json`，零準備直接可測)*

2. 在 profile patch 中啟用外掛（預設即可執行，自動使用隨包 `rules/lawcite-adapter.yaml`）：

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. 驗證外掛已載入並以隨包範例執行一次（需先執行 `pnpm run build` 產生 `lib/`）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

解除安裝請執行 `dsh plugin --profile <name> remove dsh-lawcite-adapter`。

## 核心能力

- **八條規則覆蓋引用可核驗要素**：核對法律名稱與條號（`LC-001`）、中文條號形式（`LC-002`）、直接引用抄錄原文（`LC-003`）、本機構效力狀態口徑（`LC-004`）、引用位置或論證作用（`LC-005`）、文書標題與類型（`LC-006`）、引用編號唯一性（`LC-007`）與引用原文佔位符排查（`LC-008`）。
- **誠實分級與不靜默跳過**：全部 8 條規則均標註為 `institutional-configuration`（嚴重級 `info`）；`LC-004` 效力狀態詞表出廠為空，未配置時明確進入 `skipped`。
- **適配長引文省略寫法**：`LC-008` 預設佔位符詞表有意不含「略」字，避免誤報 `……（略）` 等合法省略引文。
- **純本機唯讀輸出**：原件永不修改，無網路請求與模型呼叫，支援 `native` 與 `ptc` 模式。

## 工作原理

外掛讀取文書表頭與每處引用列的 7 個核心欄位，對照版本化 YAML 規則庫（`LC-001`–`LC-008`）進行純確定性比對，分流產出 `issues[]` 與 `skipped[]`，並保留「不核驗法條是否存在、是否現行有效或適用本案」的明確邊界聲明。

![dsh-lawcite-adapter 欄位與規則核對結構](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## 命令、工具與介面

- **工具**：`lawcite_adapter`（接受 `file` 或 `material` JSON/YAML，支援 `native` 與 `ptc` 模式；完整設定鍵與規則明細見 [docs/configuration.md](docs/configuration.md)）。
- **介面**：不註冊額外用戶端 slot 或命令，結果直接透過 DSH 宿主工具卡片展示。

## 配置

外掛級設定支援 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 與 `timeoutMs`；規則級支援調整 `LC-002` 條號正則 `pattern`、`LC-004` 效力狀態取值 `values` 與 `LC-008` 佔位符詞表 `terms`。詳見 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: 本機構實施細則 2026 版
```

## 安全邊界、權限與已知限制

- **執行權限**：純本機唯讀 ESM 外掛，`network: false`、`writes: []`，不聯網、不呼叫外部模型、不上傳文書、不修改原件。
- **不查詢法規資料庫**：本外掛不含法規庫，無法核驗某部法律或條號是否真實存在、是否現行有效或適用於本案；正式引用前須由法律專業人員對照官方資料庫核實。
- **條號拆分口徑**：預設 `LC-002` 僅比對 `第X條`（含可選 `之X`），款、項建議單列一欄或在規則庫調整 `pattern`。

## 兼容性

- **宿主與執行期**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（相容 `0.4.1-alpha.1` PTC 預設模式）、Node.js `^24.22.3 || >=26.13.1`、`pnpm@11.28.5`。
- **變更紀錄**：見 [CHANGELOG.md](CHANGELOG.md)。

## 擴展與進階

- **依律所或法務部口徑客製**：複製 `rules/lawcite-adapter.yaml`，在 `LC-004` 填入本機構效力狀態取值或調整 `LC-002` `pattern`，再透過 `rulesFile` 載入。
- **批次目錄校驗**：批次核查整套訴訟文書時建議使用 `ptc` 模式降低 schema 開銷。

## FAQ

**它能幫我查證引用的法條是不是現行有效嗎？**  
不能。本外掛純離線運作、不含法規庫，只核對清單是否留齊可核驗要素，法條真實效力須以官方法規資料庫為準。

**報告裡 `LC-004` 為什麼顯示在 `skipped`？**  
因為 `LC-004` 的 `values` 出廠為空，未配置本機構效力狀態口徑時規則明確自報 `skipped`，不會假裝通過。

**引文裡寫了 `……（略）` 會被 `LC-008` 誤報成佔位符嗎？**  
不會。`LC-008` 佔位符詞表有意排除「略」字，只排查 `【待補充】`、`TBD`、`XXX` 等未替換範本字樣。

## 生態與互操作

本外掛屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-evidence-check`、`dsh-pleading-draft`、`dsh-contract-stance` 組成法律文書核查工作流。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行類型檢查、單元測試、引文守衛（`check:citations`）、README 同步校驗、自包含校驗與鎖檔案檢查。本專案採用 [Apache-2.0](LICENSE) 授權條款。

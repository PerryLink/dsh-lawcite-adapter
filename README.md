# dsh-lawcite-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,178**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lawcite-adapter)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-lawcite-adapter` 是一款面向律师、法务与法律文书起草人的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的法条引用清单（文书表头 + 每处引用一行），依据随包规则库 `rules/lawcite-adapter.yaml`（`LC-001`–`LC-008`）逐行核对法律名称与条号填写、规范中文条号形态、引用原文抄录、本机构效力状态口径、引用位置与论证作用、文书表头要素、引用编号唯一性及模板占位符残留，输出精确到行与栏的复核差异清单。

![dsh-lawcite-adapter 工具卡片截图](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/LC-001-unsafe.json`，零准备直接可测)*


2. 在 profile patch 中启用插件（默认即可运行，自动使用随包 `rules/lawcite-adapter.yaml`）：

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. 验证插件已加载，并用仓库自带样例运行一次（需先执行 `pnpm run build` 生成 `lib/`）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

样例输入位于 `samples/quickstart/input/`，期望结果位于 `samples/quickstart/expected/result.json`。卸载请执行 `dsh plugin --profile <name> remove dsh-lawcite-adapter`。

**首跑对话示例**：*「用 `dsh-lawcite-adapter` 核验我这份法律文书引用的法条名称、条号格式与直接引文完整性。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **八条规则覆盖引用可核验要素**：核对法律名称与条号（`LC-001`）、中文条号形式（`LC-002`）、直接引用抄录原文（`LC-003`）、本机构效力状态口径（`LC-004`）、引用位置或论证作用（`LC-005`）、文书标题与类型（`LC-006`）、引用编号唯一性（`LC-007`）与引用原文占位符排查（`LC-008`）。
- **诚实分级与不静默跳过**：全部 8 条规则均按 `institutional-configuration` 标注（严重级 `info`）；`LC-004` 效力状态词表出厂为空，未配置时明确进入 `skipped` 而非静默通过。
- **适配长引文省略写法**：`LC-008` 默认占位符词表有意不含「略」字，避免误报 `……（略）` 等合法省略引文。
- **纯本地只读输出**：原件永不修改，无网络请求与模型调用，支持 `native` 与 `ptc` 模式，并附带非致命解析提示 `warnings`。

## 工作原理

插件读取文书表头与每处引用行的 7 个核心字段，对照版本化 YAML 规则库（`LC-001`–`LC-008`）进行纯确定性匹配，分流产出 `issues[]` 与 `skipped[]`，并保留「不核验法条是否存在、是否现行有效或适用本案」的明确边界声明。

![dsh-lawcite-adapter 字段与规则核对结构](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## 命令、工具与界面

- **工具**：`lawcite_adapter`（接受 `file` 或 `material` JSON/YAML，支持 `native` 与 `ptc` 模式；完整配置键与 8 条规则明细见 [配置与规则参考](docs/configuration.md)）。
- **界面**：不注册额外客户端 slot 或命令，结果直接通过 DSH 宿主工具卡片展示。

## 配置

插件级配置支持 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 与 `timeoutMs`；规则级支持调整 `LC-002` 条号正则 `pattern`、`LC-004` 效力状态取值 `values` 与 `LC-008` 占位符词表 `terms`。详见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: 本机构实施细则 2026 版
```

## 安全边界、权限与已知限制

- **运行权限**：纯本地只读 ESM 插件，`network: false`、`writes: []`，不联网、不调用外部模型、不上传文书、不修改原件。
- **不查询法规数据库**：本插件不含法规库，无法核验某部法律或条号是否真实存在、是否现行有效、是否已被修订或废止，也不判断该法条是否适用于本案；正式引用前须由法律专业人员对照国家法律法规数据库核实。
- **条号拆分口径**：默认 `LC-002` 仅匹配 `第X条`（含可选 `之X`），款、项建议单列一栏，或在规则库中调整 `pattern`。

## 兼容性

- **宿主与运行时**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式）、Node.js `^24.22.3 || >=26.13.1`、包管理器 `pnpm@11.28.5`。
- **变更记录**：版本演进与历史调整见 [CHANGELOG.md](CHANGELOG.md)。

## 扩展与进阶

- **按律所或法务部口径定制**：复制 `rules/lawcite-adapter.yaml`，在 `LC-004` 填入本机构效力状态取值（如 `[现行有效, 已修订, 已废止, 尚未生效]`）或调整 `LC-002` `pattern`，再通过 `rulesFile` 加载。
- **批量目录校验**：对整套诉讼文书或目录批量核查时建议使用 `ptc` 模式以减少重复 schema 开销。

## FAQ

**它能帮我查证引用的法条是不是现行有效吗？**
不能。本插件纯离线运行、不含法规库，只核对清单是否留齐可核验要素（法律名、条号、原文、效力状态标注与用途），法条真实效力须以国家法律法规数据库为准。

**报告里 `LC-004` 为什么显示在 `skipped`？**
因为 `LC-004` 的 `values` 出厂为空，未配置本机构效力状态口径时规则明确自报 `skipped`，不会假装通过。

**引文里写了 `……（略）` 会被 `LC-008` 误报成占位符吗？**
不会。`LC-008` 占位符词表有意排除「略」字，只排查 `【待补充】`、`TBD`、`XXX` 等未替换模板字样。

## 生态与互操作

本插件属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，可与 `dsh-evidence-check`、`dsh-pleading-draft`、`dsh-contract-stance` 组成法律文书核查工作流。完整 99 个插件清单与状态见 [PerryLink 插件家族目录](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行类型检查、单元测试、引文守卫（`check:citations`）、README 同步校验、自包含校验与锁文件检查。本项目采用 [Apache-2.0](LICENSE) 许可证。

<!-- automd:footer -->
<!-- /automd:footer -->

# dsh-lawcite-adapter 截图分镜（Screenshot Storyboard）

## 已有实拍与配图清单

- `docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png`：DSH Web UI 工具卡片实拍（已嵌入 11 语 README）。
- `docs/assets/dsh-lawcite-adapter-flow-v5-light.svg`：`LC-001`–`LC-008` 字段与规则核对流程图（已嵌入 11 语 README）。
- `docs/assets/quickstart.png`：`node samples/quickstart/run.mjs --check` 终端输出实拍（已嵌入 11 语 README）。

## 市场三图建议分镜（1440×900，脱敏样例数据）

1. **图 1（主图 / 工具卡片输出）**：在 DSH Web UI 中运行 `lawcite_adapter` 检查 `samples/quickstart/input/LC-001-unsafe.json`，展示行号/栏名差异定位与 `LC-004` 显式 `skipped` 说明。
2. **图 2（条号与引文规范检查）**：展示 `LC-002` 条号格式不规范、`LC-007` 编号重复与 `LC-008` 占位符残留的定位结果（同时体现合法省略 `……（略）` 不误报）。
3. **图 3（机构口径定制）**：展示在自定义 `rulesFile` 中配置 `LC-004` 效力状态取值表后的完整通过/差异报告。

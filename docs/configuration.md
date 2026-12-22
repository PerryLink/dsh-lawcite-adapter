# dsh-lawcite-adapter 配置与规则参考

本文档列出 `dsh-lawcite-adapter` 的全部插件配置键、8 条规则（`LC-001`–`LC-008`）、规则级参数与依据说明。

## 插件配置键

全部可调参数定义在 `src/config.ts` 的 Schemastery `Config` 中，可在 `cordis.yml` / profile patch 中覆盖。

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/lawcite-adapter.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用条目会逐条记录在 `skipped` 中 |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 规则清单（`rules/lawcite-adapter.yaml`）

本规则库 8 条规则当前全部为 `institutional-configuration`（严重级 `info`）。

| 规则 | 核对内容 | 严重级 | 依据类别 |
|---|---|---|---|
| `LC-001` | 每处引用写明法律名称（`lawName`）与条号（`articleNo`） | `info` | `institutional-configuration` |
| `LC-002` | 条号写成规范的中文形式（默认 `^第[〇零一二三四五六七八九十百千0-9]+条(之[一二三四五六七八九十]+)?$`） | `info` | `institutional-configuration` |
| `LC-003` | 直接引用抄录原文（`quotedText`） | `info` | `institutional-configuration` |
| `LC-004` | 效力状态取自本机构配置的取值（出厂为空，默认进 `skipped`） | `info` | `institutional-configuration` |
| `LC-005` | 每处引用至少写明引用位置（`usage`）或论证作用（`purpose`） | `info` | `institutional-configuration` |
| `LC-006` | 文书表头声明标题（`documentTitle`）与文书类型（`documentType`） | `info` | `institutional-configuration` |
| `LC-007` | 引用编号（`citationNo`）在清单内唯一 | `info` | `institutional-configuration` |
| `LC-008` | 引用原文栏不残留未替换的模板占位符（出厂不含「略」） | `info` | `institutional-configuration` |

## 规则级参数

| 规则与键 | 默认值 | 说明 |
|---|---|---|
| `LC-002` `pattern` | `^第[〇零一二三四五六七八九十百千0-9]+条(之[一二三四五六七八九十]+)?$` | 条号正则，款、项应单列一栏 |
| `LC-004` `values` | `[]` | 本机构效力状态取值，如 `[现行有效, 已修订, 已废止, 尚未生效]` |
| `LC-008` `terms` | `【`, `】`, `{{`, `}}`, `XXX`, `xxx`, `待填`, `待补充`, `TBD`, `todo`, `示例` | 模板占位符词表，有意不含「略」 |

## 工具与边界

- **工具名**：`lawcite_adapter`（JSON/YAML，`file` 或 `material`；支持 `native` 与 `ptc` 模式）。
- **核心边界**：不含法规库、不联网查询法规数据库，不核验某部法律或条号是否存在、现行有效或适用本案。

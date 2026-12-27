# product-docs 规格变更

## ADDED Requirements

### Requirement: 产品文档描述真实交付边界

`PRODUCT.md` 与 `CONTEXT.md` MUST 与代码中的实际交付能力一致；新增交付能力时 MUST 同步更新这两份文档；文档中的每条能力边界（含「不含 X」排除清单）MUST 可在代码或命令面中验证。

#### Scenario: 排除清单不得与交付矛盾

- **WHEN** `PRODUCT.md` 的「当前范围与边界」声明某能力「不含」
- **THEN** 代码中不存在该能力的已交付实现；周视图、笔记、番茄、备份、MCP 已交付，因此 MUST NOT 出现在排除清单中。

### Requirement: 事实性数字与代码一致

文档中的 Schema 版本、入口数量、形态数量、频率类别数、测试文件 / 套件数 MUST 与 `src-tauri/src/database.rs`、`src/types/dayweave.ts`、`package.json` 中的实际值一致。

#### Scenario: Schema 版本一致

- **WHEN** 读者按文档核对 `dayweave.sqlite3` 的 schema 版本
- **THEN** 文档写明的版本与 `SCHEMA_VERSION`（当前为 11）一致。

#### Scenario: 前端模块与导航一致

- **WHEN** 读者按文档使用应用
- **THEN** 文档列出的左侧导航入口与 `AppModule`（workbench / tasks / insights / notes / recurring / trash / settings）一致，日程切换为 `[日 | 周 | 月]`。

### Requirement: 新能力有对应文档小节

已交付的笔记、番茄专注、离线备份、本地 MCP 能力 MUST 在 `PRODUCT.md` 各有明确小节，并在 `CONTEXT.md` 有对应术语与关系描述；描述 MUST 限于已验证事实（如备份恢复范围以 README 已核实表述为准，不得推测笔记是否入备份）。

#### Scenario: 本地 MCP 有据可查

- **WHEN** 用户想了解 MCP 服务
- **THEN** PRODUCT.md 说明默认关闭、仅监听 `127.0.0.1:38471/mcp`、需 Bearer Token、工具面覆盖任务 / 笔记 / 重复规则 / 排期，与 `src-tauri/src/mcp/` 实现一致。

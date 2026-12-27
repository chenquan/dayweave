# quick-capture 规格变更

## MODIFIED Requirements

### Requirement: 重复指令与显式日期冲突时以重复为准

（自 add-recurring-to-quick-capture 修订）当同一输入同时含重复指令与显式日期指令时，系统 MUST 以重复指令为准创建规则，且显式日期 MUST 解析为该规则的 `startsOn`；无显式日期时 `startsOn` MUST 为今天。显式日期 token MUST 从标题移除，且 MUST NOT 生成普通任务行。

#### Scenario: 下周一开始的每天规则

- **WHEN** 输入 `下周一 每天 例会`（今天为 2026-12-23，周三）
- **THEN** 创建 daily 重复规则，标题为「例会」，`startsOn` 为 `2026-12-28`（下周一）。

#### Scenario: 无显式日期默认今天

- **WHEN** 输入 `每天 例会`
- **THEN** `startsOn` 为今天。

## ADDED Requirements

### Requirement: 快录识别截止日期并写入 endsOn

智能快录 MUST 识别 `到月底`、`到年底` 与 `到/至 + 日期`（完整日期、月日、相对日），写入重复规则 `endsOn` 并从标题移除该 token；`到/至` 后接内容无法解析为日期时 MUST NOT 消费（保留在标题）。仅在存在重复指令时生效。

#### Scenario: 到月底

- **WHEN** 2026-12-27 输入 `每天 健身 到月底`
- **THEN** 创建 daily 规则，标题为「健身」，`endsOn` 为 `2026-12-31`。

#### Scenario: 到具体日期（分写）

- **WHEN** 输入 `每天 健身 到 1月15日`
- **THEN** `endsOn` 为当年 `2027-01-15`（按 resolveMonthDay 向前找最近合法年）。

#### Scenario: 散文不误伤

- **WHEN** 输入 `每天 到公司开会`
- **THEN** 「到公司开会」保留在标题，`endsOn` 为 null。

### Requirement: 快录识别子任务模板

存在重复指令时，系统 MUST 识别方括号 token `[项1,项2]` / `［项1，项2、项3］` 为子任务模板：按逗号 / 中文逗号 / 顿号拆分、去空，写入规则 `subtasks`，并从标题移除。不存在重复指令时方括号 token MUST 保留在标题。

#### Scenario: 每天带子任务模板

- **WHEN** 输入 `每天 站会 [过日程,过行动项] 9:15`
- **THEN** 创建 daily / timeline 9:15 规则，标题「站会」，`subtasks` 为两条模板（「过日程」「过行动项」）。

#### Scenario: 无重复指令不消费

- **WHEN** 输入 `整理 [旧,新] 清单`
- **THEN** 创建普通任务，标题保留 `[旧,新]`，不产生 subtasks。

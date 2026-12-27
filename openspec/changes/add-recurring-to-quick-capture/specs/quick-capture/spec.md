# quick-capture 规格变更

## ADDED Requirements

### Requirement: 快录识别重复指令并创建重复规则

智能快录输入包含频率指令时，系统 MUST 解析为重复规则并创建，MUST NOT 生成普通任务行。

- 解析 MUST 支持下表全部形式，映射到现有 `RecurrenceFrequency`：

| 输入 | frequency | interval | weekdays | monthDay |
| --- | --- | --- | --- | --- |
| 每天 / 每日 | daily | 1 | — | — |
| 每N天（N≥2） | daily | N | — | — |
| 工作日 | weekdays | 1 | — | — |
| 每周X（X=一…日/1-7） | weekly | 1 | [X] | — |
| 每N周 | weekly | N | — | — |
| 每月N号 / 每月N日 | monthly | 1 | — | N |
| 每N个月 | monthly | N | — | — |
| 每N年 | yearly | N | — | — |

- 解析 MUST NOT 将裸 `周X`（无"每"）或单独 `每周` 视为重复指令。

#### Scenario: 一句话创建每日重复

- **WHEN** 输入 `每天 健身 30分钟 #健康`
- **THEN** 创建一条 daily / interval=1 / timeline 30分钟 / 标签=健康 的重复规则，标题为「健身」，不产生 tasks 行。

#### Scenario: 裸周X仍是日期指令

- **WHEN** 输入 `周五回顾 15:00`
- **THEN** 按现行为解析为 timeline 任务（最近周五 15:00），不创建重复规则。

### Requirement: 重复指令与显式日期冲突时以重复为准

当同一输入同时含重复指令与显式日期指令时，系统 MUST 以重复指令为准创建规则，MUST NOT 将显式日期用于 `startsOn` 或首日覆盖，且显式日期 token MUST 从标题移除。

#### Scenario: 每天+明天

- **WHEN** 输入 `明天 每天 例会`
- **THEN** 创建 daily 重复规则，标题为「例会」，`startsOn` 为今天而非明天。

### Requirement: 解析层返回 kind 供提交分流

快录解析结果 MUST 携带 `kind`（`"task"` | `"recurring"`）与可选 recurrence 详情；未含重复指令时 kind MUST 为 `"task"` 且解析输出与现行为逐字节一致。

#### Scenario: 普通任务不回归

- **WHEN** 输入 `评审发布清单 15:30 1h #工作 #P1`（无重复指令）
- **THEN** kind="task"，创建普通任务，日期/时段/时长/优先级/标签解析结果与变更前一致。

### Requirement: 创建重复规则复用撤销与确认

通过快录创建重复规则成功后，系统 MUST 展示现有撤销条；撤销 MUST 将规则移出活动列表且不触碰已持久化的发生快照；落库失败 MUST 提示原因并回滚。撤销采用「归档」实现（规则进入已归档分栏可恢复），不新增硬删除命令，符合产品「重复规则永不丢失」原则。

#### Scenario: 撤销快录创建的规则

- **WHEN** 快录创建成功后点击撤销
- **THEN** 该重复规则从活动列表移除（进入已归档分栏），重复规则历史快照表无新增记录。

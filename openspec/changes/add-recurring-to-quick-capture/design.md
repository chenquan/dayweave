# Design: add-recurring-to-quick-capture

## Context

快录解析器是纯函数层（`src/utils/quickCapture.ts`），按空白分 token，逐 token 尝试 time → duration → priority → flex → tag 的匹配，日期由 `extractDateFromText` 独立提取。重复规则创建命令已存在于 Rust 侧与 MCP（`create_recurring_rule`），支持 daily / weekdays / weekly / monthly / yearly 与 interval、子任务模板。

## Goals / Non-Goals

- Goal：一句话从快录直达重复规则；解析保持纯函数可测；不回归现有行为。
- Non-Goal：不实现相对截止（"周三前"）、节假日名（"元旦前"）、跨年复杂语义；不改变重复规则编辑器。

## Decisions

### D1: 频率 token 映射（唯一事实 = `RecurrenceFrequency`）

| 用户输入 | frequency | interval | weekdays | monthDay |
| --- | --- | --- | --- | --- |
| 每天 / 每日 | daily | 1 | — | — |
| 每N天（N≥2） | daily | N | — | — |
| 工作日 | weekdays | 1 | — | — |
| 每周X / 周X（仅当带"每"） | weekly | 1 | [X] | — |
| 每N周 | weekly | N | — | — |
| 每月N号 / 每月N日 | monthly | 1 | — | N |
| 每N个月 | monthly | N | — | — |
| 每N年 | yearly | N | — | — |

裸 `周X`（无"每"）仍归日期指令（现行为），不升级为重复。

### D2: 冲突裁决——重复指令优先，显式日期降级

同一输入同时含重复指令与显式日期（今天/下周五/1月5日）时：以重复指令为准，显式日期 token 从标题移除且**不**用于首日 dateOverride（`startsOn` 默认今天）。理由：重复规则无"某一天"概念；保留显式日期会让首日推演歧义。此裁决必须在提案验收用例中固化。

### D3: 提交分流在解析层返回 `kind`

`ParsedQuickCapture` 增加 `kind: "task" | "recurring"` 与 `recurrence?: ParsedRecurrence`。组件层按 kind 分流到任务创建或重复规则创建命令；解析层不做 IO，Rust 事务负责落库与快照。

### D4: 撤销与确认复用现有机制

重复规则创建后走现有撤销条，不发明新撤销通道。失败按产品原则提示原因并回滚。

实施修正（2026-12-27）：
1. 撤销用 `archiveRecurringRule`（活动列表移除、已归档可恢复），不新增硬删除 Rust 命令——与「重复规则永不丢失」一致，规格已同步修订。
2. 补全入口用提示行 chip（时间/日期/属性同排的「重复」行），不走 `#` 前缀自动补全——重复指令是纯中文词而非 hash token，沿用现有一致交互。

## Risks / Trade-offs

- 中文歧义（"每周"单独出现 vs "每周五"）：仅接受"每周+数字/星期字"完整形式，单独"每周"不解析，宁缺勿错。
- 与现有 flex/`#全天` 组合：重复规则本身有 timeline/flex 形态，允许 `#全天` 将当次实例置 flex；禁止 timeline 时长缺省外的隐式形态推断。

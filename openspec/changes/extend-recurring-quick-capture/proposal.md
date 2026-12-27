# Proposal: extend-recurring-quick-capture

## Why

`add-recurring-to-quick-capture` 已交付快录直达创建重复规则，但三个高频表达仍要进规则编辑器手工补：

1. **起点**：「下周一 每天 例会」——日期指令与重复指令共存时，当前裁决直接丢弃显式日期（D2），无法表达"从下周一开始"。
2. **截止**：「每天 健身 到月底」「工作日 写日志 到 1月15日」——`endsOn` 只能事后编辑。
3. **子任务模板**：「每天 站会 [过日程,过行动项]」——`subtasks` 模板是重复规则一等能力（`RecurringRule.subtasks`），快录完全无法表达。

## What Changes

纯解析层 + 提交映射扩展（沿用现有 `create_recurring_rule` 事务，Rust 零改动）：

1. **起点日期（D2 修订）**：重复指令与显式日期共存时，显式日期不再丢弃，改为解析为 `startsOn`；无显式日期仍取今天。
2. **截止日期**：识别 `到月底`、`到年底`、`到/至 + 日期`（`到1月15日`、`到 2026-02-01`、`到下周五`），token 从标题移除并写入 `endsOn`；仅当 `到/至` 后接内容能解析为有效日期时才消费，散文标题（如「到公司开会」）不受影响。
3. **子任务模板**：识别 `[项1,项2]` / `［项1，项2］` / `、` 分隔的方括号 token，仅在重复指令存在时消费为 `subtasks`；无重复指令时保留在标题原样。
4. **提示行**：快录提示行新增「期间」chip 行（`到月底`、`到年底`）。

## Impact

- **Affected specs**: `quick-capture`（MODIFIED 起点裁决要求 + ADDED 截止 / 子任务要求）。
- **Affected code**: `src/utils/quickCapture.ts`、`TopQuickCapture.tsx`、`App.tsx`（`RecurringRuleInput` 映射）、两份测试文件；Rust 零改动。

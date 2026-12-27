# Proposal: add-recurring-to-quick-capture

## Why

智能快录是今序最独特的差异化能力（一句话排期到时间轴），但当前快录解析器（`src/utils/quickCapture.ts`，1048 行）只覆盖一次性任务的日期/时段/时长/优先级/标签指令，完全没有重复规则指令。用户输入「每天 健身 30分钟 #健康」会得到一条标题含"每天"的普通任务，而不是一条重复规则——与产品「重复规则与历史快照」一等公民能力（`PRODUCT.md`、`CONTEXT.md`）形成体验断层，也是现有重复规则模块（支持 daily / weekdays / weekly / monthly / yearly 及自定义间隔）能力未被最高频入口复用的浪费。

已验证的事实：
- `grep recurring|每天|每周|每月 quickCapture.ts` 无任何命中（2026-12-27，工作树状态干净）。
- `src/utils/recurring.ts` 已实现 `RecurrenceFrequency`（daily / weekdays / weekly / monthly / yearly）与自定义 interval 归一化。
- 统一快录与自动补全已在 v0.2.18 落地（commit 0d51e7b），具备扩展指令的 UI 基础。

## What Changes

在智能快录指令层新增「重复指令」类别，使一句话快录可以直接创建重复规则：

1. **新增频率指令解析**：识别 `每天/每日`、`工作日`、`每周[一至日]`、`每月N号`、`每N天/每N周/每N个月`（映射到现有 5 种 `RecurrenceFrequency` 与 interval）。
2. **指令优先级与冲突裁决**：重复指令与显式日期指令（今天/明天/下周五/1月5日等）同时出现时的优先级与降级规则。
3. **落库路径**：匹配到重复指令时走重复规则创建事务（含发生快照），不生成普通 tasks 行；未匹配时保持现状完全不变。
4. **自动补全**：快录自动补全新增 `recurrence` 类别，展示已解析或可输入的频率指令。
5. **撤销与反馈**：创建重复规则沿用现有 10 秒撤销条与持久化确认文案，不新增撤销机制。

## Impact

- **Affected specs**: 新增 `quick-capture` 能力规格（当前无既有规格）。
- **Affected code**:
  - `src/utils/quickCapture.ts`（新增 recurrence 指令解析纯函数，不改变现有 token 行为）
  - `src/utils/quickCapture.test.mjs`（新增用例）
  - 快录组件与自动补全（指令徽章与提交分流）
  - `src-tauri` 重复规则创建命令（复用现有事务，预期零或极小改动）
- **不改**: 重复规则模块的编辑/归档/快照语义；三态任务模型；现有快录 token 的解析结果。

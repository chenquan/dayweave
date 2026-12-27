# Tasks: add-recurring-to-quick-capture

## 1. 解析层

- [x] 1.1 在 `quickCapture.ts` 定义 `RECUR_*` 系列正则与 `ParsedRecurrence` 类型（D1 映射表全部形式）
- [x] 1.2 新增 `parseSingleRecurrenceToken`，接入 token 循环，优先级在 date 之后、time 之前裁决冲突（D2）
- [x] 1.3 `ParsedQuickCapture` 增加 `kind` 与 `recurrence` 字段，默认 kind="task" 不改变现有返回
- [x] 1.4 新增用例覆盖 D1 全表、冲突裁决、裸"周X"不升级、单独"每周"不解析

## 2. 自动补全与提交分流

- [x] 2.1 快录提示行新增「重复」chip 行（每天/工作日/每周三/每月1号），走 `toggleQuickDirective` 新增 recurrence 分支（实施修正见 design.md D4：不用 # 前缀自动补全）
- [x] 2.2 `App.handleQuickCapture` 按 `kind` 分流：recurring 构造 `RecurringRuleInput`（flex 无时间时 startMin=null，startsOn=今天）调 `createRecurringRule`
- [x] 2.3 组合矩阵用例：timeline + 时长（每天 站会 9:15 15分钟）、flex + `#全天`（每周一 团队日）；时长单独出现不隐式推断 timeline（D4 修正，测试断言 mode=flex）

## 3. 落库与撤销

- [x] 3.1 重复规则创建走现有 `create_recurring_rule` 事务（Rust 侧零改动）；失败 toast 提示原因
- [x] 3.2 创建成功后接撤销条，撤销 = `archiveRecurringRule`（活动列表移除、快照表零写入；实施修正见 design.md D4）

## 4. 验证

- [x] 4.1 `npm run test:frontend` 全绿：121/121（含 quickCapture 新增 7 个用例；workbench.test.mjs 的 getActiveQuickDirectives deepEqual 同步两个新字段）
- [x] 4.2 交互回归（macOS，Chrome headless 显式指定）：core / calendar / navigation / trash / consistency / backup 通过；subtasks / updates / overdue 在未改动 HEAD 基线上同样失败（floating 窗口几何/写入计数为既有 macOS headless 环境问题，已用 `git stash` 基线复跑证实，非本次回归）
- [x] 4.3 Rust 侧零 diff（`git status src-tauri` 干净）；`cargo test` 在 macOS 无法编译属既有平台限制（`WebviewWindowBuilder.transparent` 为 Windows 目标 API，产品仅交付 Windows）

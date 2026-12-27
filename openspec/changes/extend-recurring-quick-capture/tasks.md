# Tasks: extend-recurring-quick-capture

- [x] 1. `ParsedRecurrence` 增加 `startsOn/endsOn/subtasks`；`parseQuickCapture` 中 D2 修订（显式日期 → startsOn）
- [x] 2. `extractRecurringEndFromText`：到月底/年底、到+日期（含分写 lookahead）、散文不误伤
- [x] 3. 方括号子任务模板解析（半角/全角括号与逗号、顿号分隔、去空、仅重复时消费）
- [x] 4. `App.handleQuickCapture` 映射 `startsOn/endsOn/subtasks` 到 `RecurringRuleInput`
- [x] 5. 提示行新增「期间」chip 行（到月底 / 到年底）
- [x] 6. 测试：spec 全部场景 + 组合（起点+截止+子任务+时间）+ 既有用例零回归
- [x] 7. 验证：`tsc --noEmit`、`npm run test:frontend` 全绿、quickCapture 交互无回归

## 实施备注

- 分写「到 1月15日」必须在日期前缀提取**之前**剥离，否则被消费为 startsOn（已修：截止提取前置 + 重复指令预扫描门控）。
- `getActiveQuickDirectives` / `toggleQuickDirective` 新增可选 `QuickCaptureOptions`（月底/年底解析需要基准日期）；TopQuickCapture 传入 `todayDate`。
- directives 状态里的 recurrence 为基础映射（startsOn/endsOn 为 null），startsOn 只在 parseQuickCapture 终值填充。

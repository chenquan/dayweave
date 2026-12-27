# code-structure 规格变更

## ADDED Requirements

### Requirement: 浮窗纯函数层独立成模块

`FloatingApp.tsx` 中与组件状态、hooks、JSX 无耦合的纯函数与纯类型 MUST 迁出到独立模块（当前：`floating/floatingHelpers.ts`）；`FloatingApp.tsx` MUST 从该模块导入。迁移 MUST 保持行为逐字节一致（`tsc` 无 diff 级错误 + 全量测试通过）。

#### Scenario: 迁移后行为不变

- **WHEN** 运行 `npm run test:frontend` 与 `tsc --noEmit`
- **THEN** 全部通过，且浮窗交互回归（core / navigation / backup）与迁移前结果一致。

### Requirement: 巨石文件拆分有持续规划

对超过 2000 行的源文件 MUST 在 `split-floating-app/tasks.md` 维护分阶段拆分计划（纯函数层 → hooks 层 → 视图层），每个阶段 MUST 独立可验证、行为保持。

#### Scenario: 计划可追溯

- **WHEN** 查看 `split-floating-app/tasks.md`
- **THEN** 已完成阶段与后续阶段（floating_window.rs、视图级拆分）均有条目。

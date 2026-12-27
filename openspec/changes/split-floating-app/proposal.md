# Proposal: split-floating-app（第一阶段）

## Why

`src/components/FloatingApp.tsx` 已达 4352 行，且浮窗是最近四个版本（v0.2.17–0.2.20）每一版都在活跃迭代的区域——单文件巨石组件让每次浮窗改动都在高风险区进行。`floating_window.rs`（7041 行）同病，但 Rust 侧风险更高，留待后续阶段。

巨型组件无法一次性安全拆完（内部状态与 JSX 高度耦合）。本变更是**行为保持的第一阶段**：只抽取与组件状态无耦合的纯函数 / 纯类型层，后续阶段再按形态拆视图与 hooks。

## What Changes

1. 新建 `src/components/floating/floatingHelpers.ts`：迁出 `DayEntry`、`scheduledSubtaskEntries`、`toTaskInput`、`fmtRemain`、`DockFinGeometry`、`buildDockFinGeometry`（约 130 行纯代码，零组件状态依赖）。
2. `FloatingApp.tsx` 改为从新模块导入，其余不动。
3. tasks.md 记录后续阶段规划（视图级拆分、hooks 拆分），本变更不实施。

## Impact

- **Affected specs**: 新增 `code-structure` 能力（巨型文件必须有持续拆分规划；纯函数层必须与组件层分离）。
- **Affected code**: `src/components/FloatingApp.tsx`、新文件 `src/components/floating/floatingHelpers.ts`。行为零变化，`tsc` + 全量前端测试 + 浮窗交互回归验证。

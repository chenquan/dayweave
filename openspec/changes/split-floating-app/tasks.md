# Tasks: split-floating-app（第一阶段：纯函数层）

- [x] 1. 新建 `src/components/floating/floatingHelpers.ts`，迁出 DayEntry / scheduledSubtaskEntries / toTaskInput / fmtRemain / DockFinGeometry / buildDockFinGeometry
- [x] 2. FloatingApp.tsx 改为导入；删除原定义
- [x] 3. 验证：tsc + `npm run test:frontend` 全绿 + core/navigation/backup 交互回归结果与迁移前一致

## 后续阶段（本变更不实施）

- [ ] P2: FloatingApp.tsx 视图级拆分（capsule / today / week-compact / week-board / month-compact / month-board 六形态 + 共享 dock/quick-capture hooks）
- [ ] P3: floating_window.rs（7041 行）按 dock 几何 / 拖拽 / 事件路由拆模块
- [ ] P4: database.rs（4430 行）已部分拆分（database_notes/pomodoro/backup/subtasks/reminder），继续按域拆

## 第一阶段实施记录（2026-12-27）

- 迁出 140 行纯函数层（DayEntry / scheduledSubtaskEntries / toTaskInput / fmtRemain / DockFinGeometry / buildDockFinGeometry）→ `floating/floatingHelpers.ts`
- FloatingApp.tsx：4352 → 4229 行；tsc 通过；前端 126/126；core / navigation / calendar / backup / trash 交互通过；consistency 在未改动基线上同样失败（既有 macOS headless 环境问题，与 subtasks/updates/overdue 同类，已 git stash 基线复跑证实）

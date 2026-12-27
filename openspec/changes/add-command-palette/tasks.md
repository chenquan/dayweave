# Tasks: add-command-palette

- [x] 1. `src/utils/commandPalette.ts`：索引构建 + 分组搜索纯函数（前缀 > 包含、组内限量）
- [x] 2. `src/utils/commandPalette.test.mjs`：排序、分组限量、空查询、中文大小写
- [x] 3. `src/components/CommandPalette.tsx`：遮罩面板 + 键盘导航 + 空态/无结果态
- [x] 4. `App.tsx`：Ctrl/Cmd+K 快捷键（模态时禁用）+ 跳转动作（任务定位闪烁 / 模块跳转）
- [x] 5. 验证：tsc、`npm run test:frontend` 全绿、core/navigation/backup 交互回归、openspec validate

## 实施备注（2026-12-27）

- 面板挂载在 App 根部、位于撤销 toast 之前；快捷键接入既有全局 keydown（dialog 打开时被既有守卫拦截；createModalOpen 时忽略）。
- 笔记跳转复用 `revealNoteId` 机制（v2 可选：直达笔记内定位已在 NotesView 支持链路上）；规则跳转复用 `focusRuleId`；任务跳转复用 `flashWovenTask` 定位闪烁。
- 设置跳转为 v1 模块级（workspace location 无分区字段，分区滚动留待后续变更）。

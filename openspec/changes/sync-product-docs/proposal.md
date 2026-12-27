# Proposal: sync-product-docs

## Why

`PRODUCT.md` 与 `CONTEXT.md` 落后于已交付能力 3 个版本（v0.2.17–v0.2.20），违反产品原则「SQLite 是唯一事实来源」在文档层的对应物——产品文档必须描述真实交付边界。已用代码逐一验证的脱节：

- `PRODUCT.md:50` 写「不含……周视图」，但 `calendarView: "day" | "week" | "month"`、`WeekView.tsx`、`weekAllDayLayout.ts`、`weekOverlapLayout.ts` 均已存在（v0.2.18 交付）。
- PRODUCT.md 无笔记、番茄、备份、MCP 章节，而 `database_notes.rs`、`database_pomodoro.rs`、`database_backup.rs`、`src-tauri/src/mcp/`（tools_notes/tools_recurring/tools_schedule）与 60+ 桌面命令均已上线。
- PRODUCT.md 写 Schema v4，实际 `database.rs` `SCHEMA_VERSION = 11`。
- 左侧导航写「七个入口」缺「笔记」；日程切换写 `[日 | 月]`，实际为 `[日 | 周 | 月]`。
- 浮窗写「四种形态」，实际 `FloatingView` 为 6 值（capsule / today / week-compact / week-board / month-compact / month-board），且 v0.2.17 已支持四边任务栏感知吸附。
- 标签写「最多 1 个 5 色标签」，实际 v0.2.19 已交付一级 / 二级分级标签（`getParentTag`、`orderTagsHierarchically`、二级继承父色板）。
- 重复规则写「4 种频率」，实际支持 daily / weekdays / weekly / monthly / yearly 5 类 + 1–99 自定义间隔 + 子任务模板 + 当日顺延。
- 智能快录章节缺少 v0.2.18 统一快录（双模式 + 自动补全）、中文日期/时段/时长/优先级解析、逾期接续，以及本次 `add-recurring-to-quick-capture` 交付的重复指令。
- Evidence 写「6 个前端测试文件 / 7 套交互回归」，实际 `package.json` 为 17 个测试文件 / 9 套回归。
- DESIGN.md 已是三主题体系（Skylight/Coral/Terrazzo），PRODUCT.md 仍写「双主题桌面工艺」。

## What Changes

仅文档变更，零代码：

1. **PRODUCT.md**：导航/切换/Schema 版本、三态任务（分级标签、任务取消）、智能快录（日期/时段/中文/重复指令/双模式/自动补全/逾期接续）、新增周视图、重复规则 5 类频率 + 间隔 + 子任务模板 + 顺延、新增笔记 / 番茄 / 备份 / 本地 MCP 四个能力小节、浮窗六形态与四边吸附、边界清单移除周视图、原则改三主题、Evidence 计数校正。
2. **CONTEXT.md**：Schema 版本、标签分级术语、重复规则术语（yearly/间隔/子任务模板/顺延）、新增「笔记与专注」术语小节、周视图 / 逾期接续 / 已取消术语、取消与回收站/移回待安排的歧义边界。
3. **DESIGN.md**：已核实与交付一致，不改动。

## Impact

- **Affected specs**: 新增 `product-docs` 能力规格（文档即规格：产品文档 MUST 与代码交付一致）。
- **Affected code**: 无。`PRODUCT.md`、`CONTEXT.md` 两个文档文件。

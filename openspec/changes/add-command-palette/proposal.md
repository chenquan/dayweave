# Proposal: add-command-palette

## Why

应用目前没有任何全局搜索入口（已验证：`grep Cmd+K|全局搜索` 零命中）。任务、笔记、重复规则分散在四个模块，数据量上来后"找到那条东西"只能靠逐模块翻找。产品宣称键盘高效与可访问性，全局命令面板（`Ctrl/Cmd+K`）是标准补全：搜索 + 跳转 + 后续快速操作的载体。

## What Changes

1. **搜索工具层**（纯函数，`src/utils/commandPalette.ts`）：从任务 / 笔记 / 重复规则 / 设置分区构建索引；查询按前缀 > 包含排序，分组（任务 / 笔记 / 重复规则 / 设置），每组限流。附单元测试。
2. **面板组件**（`src/components/CommandPalette.tsx`）：`Ctrl/Cmd+K` 唤起的全屏遮罩面板；键盘 ↑↓ 选择、Enter 跳转、Esc 关闭；空态与无结果态文案；遵守 `prefers-reduced-motion`。
3. **App 集成**：全局快捷键接入现有 keydown 处理；跳转动作——任务 → 日/周/月定位并闪烁（复用 `flashWovenTask`），笔记 / 重复规则 / 设置 → 跳对应模块（v1 模块级跳转，不深入条内定位）。
4. **范围（v1 非目标）**：不做条内编辑、不做快速完成/删除操作、不做笔记条内定位、不做最近使用排序（后续变更）。

## Impact

- **Affected specs**: 新增 `global-search` 能力。
- **Affected code**: 新增 util + 组件 + 测试；`App.tsx` 接线（快捷键、状态、跳转回调）；Rust 零改动。

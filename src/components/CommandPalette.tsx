import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Note, RecurringRule, Task } from "../types/dayweave";
import {
  buildCommandPaletteItems,
  COMMAND_PALETTE_GROUP_LABELS,
  searchCommandPalette,
  type CommandPaletteGroup,
  type CommandPaletteItem,
} from "../utils/commandPalette";

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  tasks: Task[];
  notes: Note[];
  rules: RecurringRule[];
  todayDate: string;
  onJumpTask: (task: Task) => void;
  onJumpNote: (note: Note) => void;
  onJumpRule: (rule: RecurringRule) => void;
  onJumpSettings: (sectionId: string) => void;
}

const GROUP_ICONS: Record<CommandPaletteGroup, string> = {
  task: "✓",
  note: "✎",
  rule: "↻",
  settings: "⚙",
};

export function CommandPalette({
  open,
  onClose,
  tasks,
  notes,
  rules,
  todayDate,
  onJumpTask,
  onJumpNote,
  onJumpRule,
  onJumpSettings,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => (open ? searchCommandPalette(buildCommandPaletteItems(tasks, notes, rules, { todayDate }), query) : { groups: [], total: 0 }),
    [open, tasks, notes, rules, todayDate, query],
  );

  const flat = useMemo(() => {
    const rows: { item: CommandPaletteItem; groupLabel: string }[] = [];
    for (const group of results.groups) {
      for (const item of group.items) rows.push({ item, groupLabel: group.label });
    }
    return rows;
  }, [results]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>("[data-active=true]");
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, flat.length]);

  if (!open) return null;

  const run = (item: CommandPaletteItem) => {
    onClose();
    if (item.group === "task") {
      const task = tasks.find((t) => t.id === item.id);
      if (task) onJumpTask(task);
    } else if (item.group === "note") {
      const note = notes.find((n) => n.id === item.id);
      if (note) onJumpNote(note);
    } else if (item.group === "rule") {
      const rule = rules.find((r) => r.id === item.id);
      if (rule) onJumpRule(rule);
    } else {
      onJumpSettings(item.id);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flat.length > 0) setActiveIndex((i) => (i + 1) % flat.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flat.length > 0) setActiveIndex((i) => (i - 1 + flat.length) % flat.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const row = flat[activeIndex];
      if (row) run(row.item);
    }
  };

  let rowIndex = -1;

  return (
    <div
      className="dw-cmdk-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dw-cmdk-panel" role="dialog" aria-modal="true" aria-label="全局搜索" onKeyDown={onKeyDown}>
        <input
          ref={inputRef}
          className="dw-cmdk-input"
          value={query}
          placeholder="搜索任务、笔记、重复规则、设置…"
          aria-label="全局搜索"
          spellCheck={false}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="dw-cmdk-list win-scroll" ref={listRef} role="listbox" aria-label="搜索结果">
          {flat.length === 0 ? (
            <div className="dw-cmdk-empty">{query.trim() ? "没有匹配的结果" : "输入关键词搜索，或直接按 Esc 关闭"}</div>
          ) : (
            results.groups.map((group) => (
              <div key={group.group} className="dw-cmdk-group" role="group" aria-label={group.label}>
                <div className="dw-cmdk-group-label">{group.label}</div>
                {group.items.map((item) => {
                  rowIndex += 1;
                  const idx = rowIndex;
                  return (
                    <button
                      type="button"
                      role="option"
                      aria-selected={idx === activeIndex}
                      data-active={idx === activeIndex}
                      className="dw-cmdk-item"
                      key={`${group.group}:${item.id}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => run(item)}
                    >
                      <span className="dw-cmdk-icon" aria-hidden="true">
                        {GROUP_ICONS[item.group]}
                      </span>
                      <span className="dw-cmdk-title">{item.title}</span>
                      <span className="dw-cmdk-hint">{item.hint}</span>
                      <span className="dw-cmdk-group-tag" aria-hidden="true">
                        {COMMAND_PALETTE_GROUP_LABELS[item.group]}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
        <div className="dw-cmdk-footer">
          <span>↑↓ 选择</span>
          <span>Enter 跳转</span>
          <span>Esc 关闭</span>
        </div>
      </div>
    </div>
  );
}

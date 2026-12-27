import type { Note, RecurringRule, Task } from "../types/dayweave";
import { getNoteDisplayTitle } from "./markdownNote.ts";

export type CommandPaletteGroup = "task" | "note" | "rule" | "settings";

export interface CommandPaletteItem {
  group: CommandPaletteGroup;
  id: string;
  title: string;
  /** Secondary display line. */
  hint: string;
  /** Lowercase haystack: title + note/content + extra keywords. */
  keywords: string;
}

export interface CommandPaletteResult extends CommandPaletteItem {
  score: number;
}

export interface CommandPaletteGrouped {
  group: CommandPaletteGroup;
  label: string;
  items: CommandPaletteResult[];
}

export interface CommandPaletteResults {
  groups: CommandPaletteGrouped[];
  total: number;
}

export const COMMAND_PALETTE_GROUP_LABELS: Record<CommandPaletteGroup, string> = {
  task: "任务",
  note: "笔记",
  rule: "重复规则",
  settings: "设置",
};

const GROUP_ORDER: CommandPaletteGroup[] = ["task", "note", "rule", "settings"];
export const COMMAND_PALETTE_GROUP_LIMIT = 8;

const SETTINGS_SECTIONS: { id: string; label: string }[] = [
  { id: "appearance", label: "外观与显示" },
  { id: "holidays", label: "节假日" },
  { id: "tags", label: "标签" },
  { id: "timeline", label: "时间轴" },
  { id: "floating", label: "桌面浮窗" },
  { id: "pomodoro", label: "番茄专注" },
  { id: "notifications", label: "通知" },
  { id: "system", label: "系统" },
  { id: "mcp", label: "本地 MCP" },
  { id: "data", label: "数据管理" },
  { id: "about", label: "关于" },
];

function taskHint(task: Task, todayDate?: string): string {
  if (task.done) return "已完成";
  if (task.cancelledAt) return "已取消";
  const date = task.mode === "timeline" ? task.date : task.dateStart;
  if (task.mode === "pool" || !date) return "待安排";
  if (todayDate && date < todayDate) return `逾期 · ${date}`;
  return date === todayDate ? "今天" : date;
}

export function buildCommandPaletteItems(
  tasks: Task[],
  notes: Note[],
  rules: RecurringRule[],
  options?: { todayDate?: string },
): CommandPaletteItem[] {
  const items: CommandPaletteItem[] = [];
  for (const task of tasks) {
    if (task.deletedAt) continue;
    items.push({
      group: "task",
      id: task.id,
      title: task.title,
      hint: taskHint(task, options?.todayDate),
      keywords: `${task.title} ${task.note}`.toLowerCase(),
    });
  }
  for (const note of notes) {
    if (note.deletedAt) continue;
    const display = getNoteDisplayTitle(note);
    items.push({
      group: "note",
      id: note.id,
      title: display,
      hint: note.linkedDate || "便签",
      keywords: `${note.title} ${note.content}`.toLowerCase(),
    });
  }
  for (const rule of rules) {
    items.push({
      group: "rule",
      id: rule.id,
      title: rule.title,
      hint: describeRecurringRule(rule),
      keywords: `${rule.title} ${rule.note}`.toLowerCase(),
    });
  }
  for (const section of SETTINGS_SECTIONS) {
    items.push({
      group: "settings",
      id: section.id,
      title: section.label,
      hint: "设置",
      keywords: `${section.label} 设置 settings`.toLowerCase(),
    });
  }
  return items;
}

export function describeRecurringRule(rule: Pick<RecurringRule, "frequency" | "interval" | "weekdays" | "monthDay">): string {
  const n = Math.max(1, Math.round(rule.interval));
  if (rule.frequency === "daily") return n === 1 ? "每天" : `每 ${n} 天`;
  if (rule.frequency === "weekdays") return "每个法定工作日";
  if (rule.frequency === "weekly") {
    if (rule.weekdays.length > 0) {
      const names = ["一", "二", "三", "四", "五", "六", "日"];
      return n === 1 ? `每周${rule.weekdays.map((w) => names[w - 1] ?? w).join("、")}` : `每 ${n} 周`;
    }
    return n === 1 ? "每周" : `每 ${n} 周`;
  }
  if (rule.frequency === "monthly") {
    return rule.monthDay ? `每月 ${rule.monthDay} 号` : n === 1 ? "每月" : `每 ${n} 个月`;
  }
  return n === 1 ? "每年" : `每 ${n} 年`;
}

export function searchCommandPalette(
  items: CommandPaletteItem[],
  query: string,
  limitPerGroup = COMMAND_PALETTE_GROUP_LIMIT,
): CommandPaletteResults {
  const q = query.trim().toLowerCase();
  if (!q) return { groups: [], total: 0 };

  const tokens = q.split(/\s+/).filter(Boolean);
  const byGroup = new Map<CommandPaletteGroup, CommandPaletteResult[]>();
  for (const item of items) {
    const title = item.title.toLowerCase();
    let score = 0;
    let allMatch = true;
    for (const token of tokens) {
      if (title.startsWith(token)) score += 30;
      else if (title.includes(token)) score += 20;
      else if (item.keywords.includes(token)) score += 10;
      else {
        allMatch = false;
        break;
      }
    }
    if (!allMatch || score === 0) continue;
    const bucket = byGroup.get(item.group) ?? [];
    bucket.push({ ...item, score });
    byGroup.set(item.group, bucket);
  }

  const groups: CommandPaletteGrouped[] = [];
  let total = 0;
  for (const group of GROUP_ORDER) {
    const bucket = byGroup.get(group);
    if (!bucket || bucket.length === 0) continue;
    bucket.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "zh-Hans-CN"));
    const sliced = bucket.slice(0, limitPerGroup);
    groups.push({ group, label: COMMAND_PALETTE_GROUP_LABELS[group], items: sliced });
    total += sliced.length;
  }
  return { groups, total };
}

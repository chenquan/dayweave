import type {
  FloatingDockEdge,
  Priority,
  RecurringOccurrence,
  Subtask,
  Task,
  TaskInput,
} from "../../types/dayweave";

export interface DayEntry {
kind: "task" | "occurrence" | "subtask";
  id: string;
  title: string;
  mode: "timeline" | "flex";
  startMin: number | null;
  duration: number;
  priority: Priority;
  tagId: string;
  done: boolean;
  task?: Task;
  subtask?: Subtask;
  parentTitle?: string;
  occ?: RecurringOccurrence;
}

export function scheduledSubtaskEntries(tasks: Task[], dateStr: string): DayEntry[] {
  const entries: DayEntry[] = [];
  for (const t of tasks) {
    if (t.mode !== "flex" || t.deletedAt) continue;
    for (const sub of t.subtasks) {
      if (sub.schedule?.date !== dateStr) continue;
      entries.push({
        kind: "subtask",
        id: `subtask:${t.id}:${sub.id}`,
        title: sub.text,
        mode: "timeline",
        startMin: sub.schedule.startMin,
        duration: sub.schedule.duration,
        priority: t.priority,
        tagId: t.tagId,
        done: sub.done,
        task: t,
        subtask: sub,
        parentTitle: t.title,
      });
    }
  }
  return entries;
}

export function toTaskInput(task: Task, changedSubtaskDoneIds: string[] = []): TaskInput {
  return {
    title: task.title,
    note: task.note,
    mode: task.mode,
    tagId: task.tagId,
    priority: task.priority,
    done: task.done,
    date: task.date,
    startMin: task.startMin,
    duration: task.duration,
    dateStart: task.dateStart,
    dateEnd: task.dateEnd,
    subtasks: task.subtasks.map((s) => ({
      id: s.id,
      text: s.text,
      done: s.done,
      autoCompletedByParent: Boolean(s.autoCompletedByParent),
    })),
    changedSubtaskDoneIds,
  };
}

export function fmtRemain(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h${m}m` : `${h}h`;
}

export interface DockFinGeometry {
  w: number;
  h: number;
  organicFill: string;
  organicEdge: string;
  organicRim: string;
  chamferFill: string;
  chamferEdge: string;
}

export function buildDockFinGeometry(edge: FloatingDockEdge, isCapsule: boolean): DockFinGeometry {
  if (edge === "top") {
    return {
      w: 132,
      h: 10,
      organicFill: "M 0,0 C 6,0 8.5,8 16,8 L 116,8 C 123.5,8 126,0 132,0 Z",
      organicEdge: "M 0.5,0 C 6.2,0 8.8,8 16,8 L 116,8 C 123.2,8 125.8,0 131.5,0",
      organicRim: "M 16.5,7 L 115.5,7",
      chamferFill: "M 0,0 L 8,8 L 124,8 L 132,0 Z",
      chamferEdge: "M 0.6,0 L 8,8 L 124,8 L 131.4,0",
    };
  }
  if (edge === "bottom") {
    return {
      w: 132,
      h: 10,
      organicFill: "M 0,10 C 6,10 8.5,2 16,2 L 116,2 C 123.5,2 126,10 132,10 Z",
      organicEdge: "M 0.5,10 C 6.2,10 8.8,2 16,2 L 116,2 C 123.2,2 125.8,10 131.5,10",
      organicRim: "M 16.5,3 L 115.5,3",
      chamferFill: "M 0,10 L 8,2 L 124,2 L 132,10 Z",
      chamferEdge: "M 0.6,10 L 8,2 L 124,2 L 131.4,10",
    };
  }
  const h = isCapsule ? 46 : 108;
  const s = isCapsule ? 11.5 : 16;
  const c1 = isCapsule ? 4.5 : 6;
  const c2 = isCapsule ? 6 : 8.5;
  const ch = isCapsule ? 6 : 8;
  if (edge === "left") {
    return {
      w: 10,
      h,
      organicFill: `M 0,0 C 0,${c1} 8,${c2} 8,${s} L 8,${h - s} C 8,${h - c2} 0,${h - c1} 0,${h} Z`,
      organicEdge: `M 0,0.5 C 0,${c1 + 0.2} 8,${c2 + 0.3} 8,${s} L 8,${h - s} C 8,${h - c2 - 0.3} 0,${h - c1 - 0.2} 0,${h - 0.5}`,
      organicRim: `M 7,${s + 0.5} L 7,${h - s - 0.5}`,
      chamferFill: `M 0,0 L 8,${ch} L 8,${h - ch} L 0,${h} Z`,
      chamferEdge: `M 0,0.6 L 8,${ch} L 8,${h - ch} L 0,${h - 0.6}`,
    };
  }
  return {
    w: 10,
    h,
    organicFill: `M 10,0 C 10,${c1} 2,${c2} 2,${s} L 2,${h - s} C 2,${h - c2} 10,${h - c1} 10,${h} Z`,
    organicEdge: `M 10,0.5 C 10,${c1 + 0.2} 2,${c2 + 0.3} 2,${s} L 2,${h - s} C 2,${h - c2 - 0.3} 10,${h - c1 - 0.2} 10,${h - 0.5}`,
    organicRim: `M 3,${s + 0.5} L 3,${h - s - 0.5}`,
    chamferFill: `M 10,0 L 2,${ch} L 2,${h - ch} L 10,${h} Z`,
    chamferEdge: `M 10,0.6 L 2,${ch} L 2,${h - ch} L 10,${h - 0.6}`,
  };
}


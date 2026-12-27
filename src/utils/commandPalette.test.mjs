import assert from "node:assert/strict";
import test from "node:test";
import { buildCommandPaletteItems, searchCommandPalette } from "./commandPalette.ts";

const TASKS = [
  { id: "t1", title: "写周报", note: "", mode: "timeline", tagId: "", priority: "", done: false, date: "2026-12-28", startMin: 540, duration: 60, dateStart: "2026-12-28", dateEnd: "2026-12-28", subtasks: [], cancelledAt: null, deletedAt: null },
  { id: "t2", title: "买年货", note: "记得带周报数据", mode: "pool", tagId: "", priority: "", done: false, date: "", startMin: 0, duration: 60, dateStart: "", dateEnd: "", subtasks: [], cancelledAt: null, deletedAt: null },
  { id: "t3", title: "旧任务", note: "", mode: "timeline", tagId: "", priority: "", done: false, date: "2026-12-01", startMin: 0, duration: 30, dateStart: "2026-12-01", dateEnd: "2026-12-01", subtasks: [], cancelledAt: null, deletedAt: "2026-12-02T00:00:00Z" },
];
const NOTES = [
  { id: "n1", title: "", content: "周报复盘要点\n\n- 一", tagId: "", groupId: "g1", pinned: false, linkedDate: "2026-12-23", deletedAt: null },
];
const RULES = [
  { id: "r1", title: "周例会", note: "", frequency: "weekly", interval: 1, weekdays: [1], monthDay: null },
];

const OPTS = { todayDate: "2026-12-23" };
const ITEMS = buildCommandPaletteItems(TASKS, NOTES, RULES, OPTS);

test("palette index excludes deleted items and labels settings sections", () => {
  assert.equal(ITEMS.some((i) => i.id === "t3"), false);
  assert.equal(ITEMS.some((i) => i.group === "settings" && i.title === "数据管理"), true);
});

test("palette ranks title matches above keyword matches and groups results", () => {
  const res = searchCommandPalette(ITEMS, "周报");
  assert.equal(res.groups[0].group, "task");
  assert.equal(res.groups[0].items[0].id, "t1"); // title contains 周报
  assert.equal(res.groups[0].items[1].id, "t2"); // keyword only
  assert.equal(res.groups[1].group, "note"); // note content contains 周报
});

test("palette empty query returns no results", () => {
  const res = searchCommandPalette(ITEMS, "   ");
  assert.deepEqual(res.groups, []);
  assert.equal(res.total, 0);
});

test("palette requires all tokens to match", () => {
  const res = searchCommandPalette(ITEMS, "周报 写");
  assert.equal(res.groups[0].items[0].id, "t1");
  assert.equal(res.total, 1);
});

test("palette describes recurring rules in Chinese", () => {
  const res = searchCommandPalette(ITEMS, "例会");
  assert.equal(res.total, 1);
  assert.equal(res.groups[0].items[0].hint, "每周一");
});

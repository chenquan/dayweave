import assert from "node:assert/strict";
import test from "node:test";
import {
  applyQuickAutocomplete,
  getActiveQuickDirectives,
  getQuickCaptureAutocomplete,
  parseQuickCapture,
  parseQuickNoteCapture,
  toggleQuickDirective,
} from "./quickCapture.ts";

const TAGS = [
  { id: "work", name: "工作", color: "blue" },
  { id: "study", name: "学习", color: "emerald" },
  { id: "urgent", name: "重要跟进", color: "rose" },
];

const NOTE_GROUPS = [
  { id: "ng-1", name: "工作笔记", sortOrder: 0, createdAt: "", updatedAt: "" },
  { id: "ng-2", name: "灵感收集", sortOrder: 1, createdAt: "", updatedAt: "" },
];

const OPTS = { todayDate: "2026-12-23", defaultDate: "2026-12-23" };

test("parseQuickCapture supports Chinese priority words without exclamation marks", () => {
  const p1 = parseQuickCapture("明天 写周报 高优 #工作", TAGS, 0, 15, OPTS);
  assert.equal(p1.title, "写周报");
  assert.equal(p1.priority, "P1");
  assert.equal(p1.tagId, "work");
  assert.equal(p1.targetDate, "2026-12-24");

  const p1Urgent = parseQuickCapture("紧急 修复线上崩溃", TAGS, 0, 15, OPTS);
  assert.equal(p1Urgent.title, "修复线上崩溃");
  assert.equal(p1Urgent.priority, "P1");

  const p2 = parseQuickCapture("整理文档 中优 ＃学习", TAGS, 0, 15, OPTS);
  assert.equal(p2.title, "整理文档");
  assert.equal(p2.priority, "P2");
  assert.equal(p2.tagId, "study");

  // Exclamation marks must NOT trigger priority
  const bang = parseQuickCapture("写周报 ！ !!", TAGS, 0, 15, OPTS);
  assert.equal(bang.priority, "");
  assert.equal(bang.title, "写周报 ！ !!");

  // Embedded Chinese characters must NOT be falsely matched
  const embedded = parseQuickCapture("重要客户回访", TAGS, 0, 15, OPTS);
  assert.equal(embedded.priority, "");
  assert.equal(embedded.title, "重要客户回访");
});

test("parseQuickCapture supports Chinese time and duration expressions", () => {
  const t1 = parseQuickCapture("明天 下午3点半 需求评审 半小时 高优", TAGS, 0, 15, OPTS);
  assert.equal(t1.title, "需求评审");
  assert.equal(t1.mode, "timeline");
  assert.equal(t1.targetDate, "2026-12-24");
  assert.equal(t1.startMin, 15 * 60 + 30);
  assert.equal(t1.duration, 30);
  assert.equal(t1.priority, "P1");

  const t2 = parseQuickCapture("晚上八点 健身 1个半小时", TAGS, 0, 15, OPTS);
  assert.equal(t2.title, "健身");
  assert.equal(t2.mode, "timeline");
  assert.equal(t2.startMin, 20 * 60);
  assert.equal(t2.duration, 90);

  const t3 = parseQuickCapture("明早9点一刻 站会 45分钟", TAGS, 0, 15, OPTS);
  assert.equal(t3.title, "站会");
  assert.equal(t3.targetDate, "2026-12-24");
  assert.equal(t3.startMin, 9 * 60 + 15);
  assert.equal(t3.duration, 45);

  const t4 = parseQuickCapture("上午十点 读书 两小时", TAGS, 0, 15, OPTS);
  assert.equal(t4.title, "读书");
  assert.equal(t4.startMin, 10 * 60);
  assert.equal(t4.duration, 120);

  const t5 = parseQuickCapture("今晚8:30 复盘 1小时30分", TAGS, 0, 15, OPTS);
  assert.equal(t5.title, "复盘");
  assert.equal(t5.targetDate, "2026-12-23");
  assert.equal(t5.startMin, 20 * 60 + 30);
  assert.equal(t5.duration, 90);

  const t6 = parseQuickCapture("全天 准备发版", TAGS, 60, 15, OPTS);
  assert.equal(t6.title, "准备发版");
  assert.equal(t6.mode, "flex");
  assert.equal(t6.isFlex, true);
});

test("parseQuickNoteCapture extracts #group and relative dates while preserving prose", () => {
  const n1 = parseQuickNoteCapture("明天 下午3点 客户反馈的高优需求 #工作笔记", NOTE_GROUPS, OPTS);
  assert.equal(n1.groupId, "ng-1");
  assert.equal(n1.groupName, "工作笔记");
  assert.equal(n1.content, "明天 下午3点 客户反馈的高优需求");
  assert.equal(n1.displayTitle, "明天 下午3点 客户反馈的高优需求");
  assert.equal(n1.datePrefix, "明天");
  assert.equal(n1.linkedDate, "2026-12-24");

  const n1Compact = parseQuickNoteCapture("明天去医院复查 #生活", NOTE_GROUPS, OPTS);
  assert.equal(n1Compact.datePrefix, "明天");
  assert.equal(n1Compact.linkedDate, "2026-12-24");
  assert.equal(n1Compact.content, "明天去医院复查 #生活");

  const n1Today = parseQuickNoteCapture("今天下午整理周报", NOTE_GROUPS, OPTS);
  assert.equal(n1Today.datePrefix, "今天");
  assert.equal(n1Today.linkedDate, "2026-12-23");

  const n2 = parseQuickNoteCapture("＃灵感收集 做一个极简分组笔记", NOTE_GROUPS, OPTS);
  assert.equal(n2.groupId, "ng-2");
  assert.equal(n2.content, "做一个极简分组笔记");
  assert.equal(n2.linkedDate, null);

  const n3 = parseQuickNoteCapture("没有分组的随手记", NOTE_GROUPS, OPTS);
  assert.equal(n3.groupId, "");
  assert.equal(n3.groupName, "");
  assert.equal(n3.content, "没有分组的随手记");
  assert.equal(n3.linkedDate, null);
});

test("parseQuickCapture and autocomplete support CJK text directly followed by #tag", () => {
  const tight = parseQuickCapture("明天 写周报#工作", TAGS, 0, 15, OPTS);
  assert.equal(tight.title, "写周报");
  assert.equal(tight.tagId, "work");
  assert.equal(tight.targetDate, "2026-12-24");

  const tightAc = getQuickCaptureAutocomplete("写周报#工", 5, "task", TAGS, NOTE_GROUPS);
  assert.ok(tightAc);
  assert.equal(tightAc.triggerStart, 3);
  assert.deepEqual(
    tightAc.items.map((i) => i.token),
    ["#工作"],
  );
  const applied = applyQuickAutocomplete("写周报#工", tightAc.triggerStart, tightAc.triggerEnd, tightAc.items[0]);
  assert.equal(applied.value, "写周报 #工作 ");
  assert.equal(applied.nextCaret, 8);
});

test("note group parsing preserves Markdown paragraphs, hard breaks and indentation", () => {
  const body = "评审  \n安排\n\n- 要点\n  - 具体内容";
  assert.equal(parseQuickNoteCapture(body + " #工作笔记", NOTE_GROUPS).content, body);
  assert.equal(parseQuickNoteCapture("开会 #工作笔记 记录", NOTE_GROUPS).content, "开会 记录");
  assert.equal(parseQuickNoteCapture(body + " #未匹配", NOTE_GROUPS).content, body + " #未匹配");
});

test("getQuickCaptureAutocomplete suggests #P1/#P2, tags, and note groups", () => {
  const pMatch = getQuickCaptureAutocomplete("写周报 #p", 6, "task", TAGS, NOTE_GROUPS);
  assert.ok(pMatch);
  assert.deepEqual(
    pMatch.items.map((i) => i.token),
    ["#P1", "#P2"],
  );

  const applied = applyQuickAutocomplete("写周报 #p", pMatch.triggerStart, pMatch.triggerEnd, pMatch.items[0]);
  assert.equal(applied.value, "写周报 #P1 ");
  assert.equal(applied.nextCaret, 8);

  const fullWidthTag = getQuickCaptureAutocomplete("写周报 ＃工", 6, "task", TAGS, NOTE_GROUPS);
  assert.ok(fullWidthTag);
  assert.deepEqual(
    fullWidthTag.items.map((i) => i.token),
    ["#工作"],
  );

  const noteGroupMatch = getQuickCaptureAutocomplete("随手记 #灵", 6, "note", TAGS, NOTE_GROUPS);
  assert.ok(noteGroupMatch);
  assert.deepEqual(
    noteGroupMatch.items.map((i) => i.token),
    ["#灵感收集"],
  );
});

test("getQuickCaptureAutocomplete closes on unique exact match while keeping ambiguous or case-mismatched suggestions", () => {
  const overlapTags = [
    { id: "work", name: "work", color: "blue" },
    { id: "shop", name: "workshop", color: "rose" },
    { id: "cap", name: "Capital", color: "emerald" },
  ];

  // Exact match with a longer sibling still shows suggestions
  const ambiguous = getQuickCaptureAutocomplete("send #work", 10, "task", overlapTags, NOTE_GROUPS);
  assert.ok(ambiguous);
  assert.deepEqual(
    ambiguous.items.map((i) => i.token),
    ["#work", "#workshop"],
  );

  // Unique exact tag match closes autocomplete so Enter submits directly
  assert.equal(getQuickCaptureAutocomplete("send #workshop", 14, "task", overlapTags, NOTE_GROUPS), null);
  assert.equal(getQuickCaptureAutocomplete("写周报 ＃工作", 7, "task", TAGS, NOTE_GROUPS), null);

  // Case-mismatched tag stays open because tag parsing is case-sensitive
  const caseMismatch = getQuickCaptureAutocomplete("send #capital", 13, "task", overlapTags, NOTE_GROUPS);
  assert.ok(caseMismatch);
  assert.deepEqual(
    caseMismatch.items.map((i) => i.token),
    ["#Capital"],
  );

  // Priority is case-insensitive, so exact #p1/#P1 closes autocomplete
  assert.equal(getQuickCaptureAutocomplete("写周报 #p1", 7, "task", TAGS, NOTE_GROUPS), null);
  assert.equal(getQuickCaptureAutocomplete("写周报 #P1", 7, "task", TAGS, NOTE_GROUPS), null);

  // Unique exact note group match closes autocomplete
  assert.equal(getQuickCaptureAutocomplete("随手记 #灵感收集", 9, "note", TAGS, NOTE_GROUPS), null);
});

test("getQuickCaptureAutocomplete suppresses already-entered tag, priority, schedule mode, and note group categories", () => {
  // Task already has a tag -> omit tags, keep priority & mode
  const afterTag = getQuickCaptureAutocomplete("评审 #工作 #", 10, "task", TAGS, NOTE_GROUPS);
  assert.ok(afterTag);
  assert.deepEqual(
    afterTag.items.map((i) => i.token),
    ["#P1", "#P2", "#全天"],
  );
  // Querying another tag name when a tag is already present returns null
  assert.equal(getQuickCaptureAutocomplete("评审 #工作 #学", 11, "task", TAGS, NOTE_GROUPS), null);
  // CJK-tight # after existing tag also suppresses tags
  const tightAfterTag = getQuickCaptureAutocomplete("评审 #工作#", 7, "task", TAGS, NOTE_GROUPS);
  assert.ok(tightAfterTag);
  assert.deepEqual(
    tightAfterTag.items.map((i) => i.token),
    ["#P1", "#P2", "#全天"],
  );
  // Typing # BEFORE an existing tag also suppresses tags
  const beforeTag = getQuickCaptureAutocomplete("评审 # #工作", 4, "task", TAGS, NOTE_GROUPS);
  assert.ok(beforeTag);
  assert.deepEqual(
    beforeTag.items.map((i) => i.token),
    ["#P1", "#P2", "#全天"],
  );
  // Editing the tag in-place (after backspacing #工作 -> #工) still suggests tags
  const editingTag = getQuickCaptureAutocomplete("评审 #工 #P1", 5, "task", TAGS, NOTE_GROUPS);
  assert.ok(editingTag);
  assert.deepEqual(
    editingTag.items.map((i) => i.token),
    ["#工作"],
  );

  // Task already has priority (either #P1 or Chinese 高优/中优/低优) -> omit #P1/#P2
  for (const text of ["评审 #P1 #", "评审 高优 #", "评审 中优 #", "评审 低优 #"]) {
    const m = getQuickCaptureAutocomplete(text, text.length, "task", TAGS, NOTE_GROUPS);
    assert.ok(m, `Expected match for ${text}`);
    assert.equal(m.items.some((i) => i.category === "priority"), false, `Priority should be hidden for ${text}`);
    assert.equal(m.items.some((i) => i.category === "tag"), true);
  }

  // Task already has flex / time / duration / date -> omit #全天
  for (const text of ["评审 #全天 #", "评审 全天 #", "评审 15:00 #", "评审 1h #", "明天 评审 #"]) {
    const m = getQuickCaptureAutocomplete(text, text.length, "task", TAGS, NOTE_GROUPS);
    assert.ok(m, `Expected match for ${text}`);
    assert.equal(m.items.some((i) => i.category === "mode"), false, `#全天 should be hidden for ${text}`);
  }

  // Task already has tag + priority + schedule mode -> returns null (no popup)
  assert.equal(getQuickCaptureAutocomplete("明天 评审 高优 #工作 #", 15, "task", TAGS, NOTE_GROUPS), null);
  assert.equal(getQuickCaptureAutocomplete("评审 15:00 #P1 #工作 #", 20, "task", TAGS, NOTE_GROUPS), null);

  // Note already has #group in text -> suppresses group suggestions
  assert.equal(getQuickCaptureAutocomplete("随手记 #工作笔记 #", 11, "note", TAGS, NOTE_GROUPS), null);
  assert.equal(getQuickCaptureAutocomplete("随手记 # #工作笔记", 5, "note", TAGS, NOTE_GROUPS), null);
  // Note already has group selected via picker (options.hasGroup) -> suppresses group suggestions
  assert.equal(
    getQuickCaptureAutocomplete("随手记 #", 5, "note", TAGS, NOTE_GROUPS, { hasGroup: true }),
    null,
  );
  // Clearing the picker group restores suggestions
  const clearedNoteAc = getQuickCaptureAutocomplete("随手记 #", 5, "note", TAGS, NOTE_GROUPS, { hasGroup: false });
  assert.ok(clearedNoteAc);
  assert.deepEqual(
    clearedNoteAc.items.map((i) => i.token),
    ["#工作笔记", "#灵感收集"],
  );
});

test("getActiveQuickDirectives and toggleQuickDirective stay consistent with Chinese tokens", () => {
  const active = getActiveQuickDirectives("明天 下午3点 半小时 高优 #工作", TAGS);
  assert.equal(active.datePrefix, "明天");
  assert.equal(active.timeToken, "15:00");
  assert.equal(active.durationToken, "30m");
  assert.equal(active.isP1, true);
  assert.equal(active.tagId, "work");

  const toggledOff = toggleQuickDirective("写周报 高优", "priority", "#P1", TAGS);
  assert.equal(toggledOff, "写周报");
});

test("parseQuickCapture maps recurrence directives per the D1 table", () => {
  const daily = parseQuickCapture("每天 健身 30分钟 #工作", TAGS, 0, 15, OPTS);
  assert.equal(daily.kind, "recurring");
  assert.deepEqual(daily.recurrence, { frequency: "daily", interval: 1, weekdays: [], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });
  assert.equal(daily.title, "健身");
  // No time given: duration alone must not implicitly infer timeline (design D4).
  assert.equal(daily.mode, "flex");
  assert.equal(daily.duration, 30);
  assert.equal(daily.tagId, "work");

  const dailyAlt = parseQuickCapture("每日 拉伸", TAGS, 0, 15, OPTS);
  assert.deepEqual(dailyAlt.recurrence, { frequency: "daily", interval: 1, weekdays: [], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const every3Days = parseQuickCapture("每三天 检查备份", TAGS, 0, 15, OPTS);
  assert.deepEqual(every3Days.recurrence, { frequency: "daily", interval: 3, weekdays: [], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const every2Days = parseQuickCapture("每2天 检查备份", TAGS, 0, 15, OPTS);
  assert.deepEqual(every2Days.recurrence, { frequency: "daily", interval: 2, weekdays: [], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const weekdays = parseQuickCapture("工作日 写日志", TAGS, 0, 15, OPTS);
  assert.deepEqual(weekdays.recurrence, { frequency: "weekdays", interval: 1, weekdays: [], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const weeklyWednesday = parseQuickCapture("每周三 复盘", TAGS, 0, 15, OPTS);
  assert.deepEqual(weeklyWednesday.recurrence, { frequency: "weekly", interval: 1, weekdays: [3], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const weeklySunday = parseQuickCapture("每周天 回家", TAGS, 0, 15, OPTS);
  assert.deepEqual(weeklySunday.recurrence, { frequency: "weekly", interval: 1, weekdays: [7], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const every2Weeks = parseQuickCapture("每两周 同步", TAGS, 0, 15, OPTS);
  assert.deepEqual(every2Weeks.recurrence, { frequency: "weekly", interval: 2, weekdays: [], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const monthlyDay = parseQuickCapture("每月15号 交房租", TAGS, 0, 15, OPTS);
  assert.deepEqual(monthlyDay.recurrence, { frequency: "monthly", interval: 1, weekdays: [], monthDay: 15, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const monthlyCnDay = parseQuickCapture("每月一号 月度计划", TAGS, 0, 15, OPTS);
  assert.deepEqual(monthlyCnDay.recurrence, { frequency: "monthly", interval: 1, weekdays: [], monthDay: 1, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const every2Months = parseQuickCapture("每两个月 体检", TAGS, 0, 15, OPTS);
  assert.deepEqual(every2Months.recurrence, { frequency: "monthly", interval: 2, weekdays: [], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });

  const every2Years = parseQuickCapture("每两年 更新护照", TAGS, 0, 15, OPTS);
  assert.deepEqual(every2Years.recurrence, { frequency: "yearly", interval: 2, weekdays: [], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });
});

test("parseQuickCapture recurrence wins over explicit date prefix (D2)", () => {
  const p = parseQuickCapture("明天 每天 例会", TAGS, 0, 15, OPTS);
  assert.equal(p.kind, "recurring");
  // D2 revised: the explicit date seeds startsOn instead of being dropped.
  assert.deepEqual(p.recurrence, { frequency: "daily", interval: 1, weekdays: [], monthDay: null, startsOn: "2026-12-24", endsOn: null, subtasks: [] });
  assert.equal(p.title, "例会");
  assert.equal(p.datePrefix, "明天");
  assert.equal(p.targetDate, "2026-12-24");
});

test("parseQuickCapture keeps bare 周X as a date directive and bare 每周 unparsed", () => {
  const friday = parseQuickCapture("周五 回顾 15:00", TAGS, 0, 15, OPTS);
  assert.equal(friday.kind, "task");
  assert.equal(friday.recurrence, null);
  assert.equal(friday.mode, "timeline");
  assert.equal(friday.targetDate, "2026-12-25");
  assert.equal(friday.title, "回顾");
  // Standalone-token rule: embedded weekday stays prose, like existing date parsing.
  const embedded = parseQuickCapture("周五回顾 15:00", TAGS, 0, 15, OPTS);
  assert.equal(embedded.kind, "task");
  assert.equal(embedded.recurrence, null);
  assert.equal(embedded.title, "周五回顾");
  assert.equal(embedded.targetDate, "2026-12-23");

  const bareWeekly = parseQuickCapture("每周 整理相册", TAGS, 0, 15, OPTS);
  assert.equal(bareWeekly.kind, "task");
  assert.equal(bareWeekly.recurrence, null);
  assert.equal(bareWeekly.title, "每周 整理相册");
});

test("parseQuickCapture task output stays unchanged for one-off captures", () => {
  const p = parseQuickCapture("评审发布清单 15:30 1h #工作 #P1", TAGS, 0, 15, OPTS);
  assert.equal(p.kind, "task");
  assert.equal(p.recurrence, null);
  assert.equal(p.title, "评审发布清单");
  assert.equal(p.mode, "timeline");
  assert.equal(p.startMin, 15 * 60 + 30);
  assert.equal(p.duration, 60);
  assert.equal(p.tagId, "work");
  assert.equal(p.priority, "P1");
  assert.equal(p.datePrefix, null);
  assert.equal(p.targetDate, "2026-12-23");
});

test("parseQuickCapture recurring time and flex combos", () => {
  const standup = parseQuickCapture("每天 站会 9:15 15分钟", TAGS, 0, 15, OPTS);
  assert.equal(standup.kind, "recurring");
  assert.equal(standup.mode, "timeline");
  assert.equal(standup.startMin, 9 * 60 + 15);
  assert.equal(standup.duration, 15);

  const teamDay = parseQuickCapture("每周一 团队日 #全天", TAGS, 0, 15, OPTS);
  assert.equal(teamDay.kind, "recurring");
  assert.deepEqual(teamDay.recurrence, { frequency: "weekly", interval: 1, weekdays: [1], monthDay: null, startsOn: "2026-12-23", endsOn: null, subtasks: [] });
  assert.equal(teamDay.mode, "flex");
});

test("getActiveQuickDirectives exposes the active recurrence token", () => {
  const active = getActiveQuickDirectives("每天 站会 9:15 15分钟 #工作", TAGS);
  assert.equal(active.recurrenceToken, "每天");
  // Directive state reports the base token mapping; startsOn stays null without options.
  assert.deepEqual(active.recurrence, { frequency: "daily", interval: 1, weekdays: [], monthDay: null, startsOn: null, endsOn: null, subtasks: [] });

  const plain = getActiveQuickDirectives("站会 9:15 15分钟 #工作", TAGS);
  assert.equal(plain.recurrenceToken, null);
  assert.equal(plain.recurrence, null);
});

test("toggleQuickDirective adds, replaces, and removes the recurrence chip", () => {
  // Matches existing chip convention: keep a trailing space for continued typing.
  const added = toggleQuickDirective("健身 30分钟", "recurrence", "每天", TAGS);
  assert.equal(added, "健身 30分钟 每天 ");

  const replaced = toggleQuickDirective(added, "recurrence", "每周三", TAGS);
  assert.equal(replaced, "健身 30分钟 每周三 ");

  const removed = toggleQuickDirective(replaced, "recurrence", "每周三", TAGS);
  assert.equal(removed, "健身 30分钟");
});

test("parseQuickCapture recurrence start date from explicit date prefix (D2 revised)", () => {
  const p = parseQuickCapture("下周一 每天 例会", TAGS, 0, 15, OPTS);
  assert.equal(p.kind, "recurring");
  assert.equal(p.recurrence.startsOn, "2026-12-28");
  assert.equal(p.title, "例会");

  const plain = parseQuickCapture("每天 例会", TAGS, 0, 15, OPTS);
  assert.equal(plain.recurrence.startsOn, "2026-12-23");
});

test("parseQuickCapture consumes end-date directives into endsOn", () => {
  const monthEnd = parseQuickCapture("每天 健身 到月底", TAGS, 0, 15, OPTS);
  assert.equal(monthEnd.kind, "recurring");
  assert.equal(monthEnd.recurrence.endsOn, "2026-12-31");
  assert.equal(monthEnd.title, "健身");

  const yearEnd = parseQuickCapture("工作日 写日志 到年底", TAGS, 0, 15, OPTS);
  assert.equal(yearEnd.recurrence.endsOn, "2026-12-31");
  assert.equal(yearEnd.title, "写日志");

  const spaced = parseQuickCapture("每天 健身 到 1月15日", TAGS, 0, 15, OPTS);
  assert.equal(spaced.recurrence.endsOn, "2027-01-15");
  assert.equal(spaced.title, "健身");

  const fullDate = parseQuickCapture("每天 值班 至2026-02-01", TAGS, 0, 15, OPTS);
  assert.equal(fullDate.recurrence.endsOn, "2026-02-01");
  assert.equal(fullDate.title, "值班");

  const prose = parseQuickCapture("每天 到公司开会", TAGS, 0, 15, OPTS);
  assert.equal(prose.recurrence.endsOn, null);
  assert.equal(prose.title, "到公司开会");

  const taskKind = parseQuickCapture("周五 回顾 到周五为止", TAGS, 0, 15, OPTS);
  assert.equal(taskKind.kind, "task");
  assert.equal(taskKind.title, "回顾 到周五为止");
});

test("parseQuickCapture consumes bracket subtask templates only for recurring", () => {
  const standup = parseQuickCapture("每天 站会 [过日程,过行动项] 9:15", TAGS, 0, 15, OPTS);
  assert.equal(standup.kind, "recurring");
  assert.deepEqual(standup.recurrence.subtasks, ["过日程", "过行动项"]);
  assert.equal(standup.title, "站会");
  assert.equal(standup.startMin, 9 * 60 + 15);

  const fullwidth = parseQuickCapture("每周三 复盘 ［看指标、写总结］", TAGS, 0, 15, OPTS);
  assert.deepEqual(fullwidth.recurrence.subtasks, ["看指标", "写总结"]);
  assert.equal(fullwidth.title, "复盘");

  const notRecurring = parseQuickCapture("整理 [旧,新] 清单", TAGS, 0, 15, OPTS);
  assert.equal(notRecurring.kind, "task");
  assert.equal(notRecurring.recurrence, null);
  assert.equal(notRecurring.title, "整理 [旧,新] 清单");
});

test("parseQuickCapture start + end + subtasks combo", () => {
  const p = parseQuickCapture("下周一 每两天 巡检 [查备份,看日志] 到 1月15日", TAGS, 0, 15, OPTS);
  assert.equal(p.kind, "recurring");
  assert.deepEqual(p.recurrence.frequency, "daily");
  assert.equal(p.recurrence.interval, 2);
  assert.equal(p.recurrence.startsOn, "2026-12-28");
  assert.equal(p.recurrence.endsOn, "2027-01-15");
  assert.deepEqual(p.recurrence.subtasks, ["查备份", "看日志"]);
  assert.equal(p.title, "巡检");
});

test("getActiveQuickDirectives and toggleQuickDirective expose end directives", () => {
  const active = getActiveQuickDirectives("每天 健身 到月底", TAGS, OPTS);
  assert.equal(active.endsOnToken, "到月底");
  assert.equal(active.endsOn, "2026-12-31");

  const plain = getActiveQuickDirectives("每天 健身", TAGS, OPTS);
  assert.equal(plain.endsOnToken, null);
  assert.equal(plain.endsOn, null);

  const added = toggleQuickDirective("健身", "recurrenceEnd", "到月底", TAGS, OPTS);
  assert.equal(added, "健身 到月底 ");
  const removed = toggleQuickDirective(added, "recurrenceEnd", "到月底", TAGS, OPTS);
  assert.equal(removed, "健身");
});

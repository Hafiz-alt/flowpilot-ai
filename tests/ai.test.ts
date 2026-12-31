import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import {
  generateTaskBreakdown,
  generateSprintRiskAnalysis,
  generateStandupSummary,
  generateWeeklyReport,
  type SprintRiskTask,
} from "../lib/ai";

const project = { name: "Example project", status: "ACTIVE" };
const tasks: SprintRiskTask[] = [
  { title: "Create schema", description: null, status: "DONE", priority: "HIGH", dueDate: new Date("2000-01-01T00:00:00Z") },
  { title: "Build login", description: "Blocked by dependency", status: "IN_PROGRESS", priority: "HIGH", dueDate: new Date("2000-01-01T00:00:00Z") },
  { title: "Review screen", description: null, status: "REVIEW", priority: "MEDIUM", dueDate: null },
  { title: "Write docs", description: null, status: "TODO", priority: "LOW", dueDate: null },
];

let originalFetch: typeof fetch;
let priorProvider: string | undefined;
let priorApiKey: string | undefined;
let requests: number;
beforeEach(() => {
  priorProvider = process.env.AI_PROVIDER;
  priorApiKey = process.env.GROQ_API_KEY;
  process.env.AI_PROVIDER = "groq";
  delete process.env.GROQ_API_KEY;
  requests = 0;
  originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    requests += 1;
    throw new Error("Network disabled in these tests");
  };
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (priorProvider === undefined) delete process.env.AI_PROVIDER;
  else process.env.AI_PROVIDER = priorProvider;
  if (priorApiKey === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = priorApiKey;
});

test("task breakdown generates actionable fallback without a provider call", async () => {
  const suggestions = await generateTaskBreakdown(project.name, "Password reset");
  assert.equal(suggestions.length, 3);
  assert.ok(suggestions.every((task) => task.title.includes("Password reset") && task.description));
  assert.deepEqual(suggestions.map((task) => task.priority), ["HIGH", "HIGH", "MEDIUM"]);
  assert.equal(requests, 0);
});

test("risk fallback flags overdue, high-priority and blocked pending work", async () => {
  const result = await generateSprintRiskAnalysis(project, tasks);
  assert.equal(result.riskLevel, "HIGH");
  assert.match(result.keyRisks.join(" "), /1 overdue task/);
  assert.match(result.keyRisks.join(" "), /1 high priority task/);
  assert.match(result.keyRisks.join(" "), /1 task mention/);
  assert.ok(result.recommendedActions.length > 0);
  assert.equal(requests, 0);
});

test("standup fallback separates completed, active, review and blocked work", async () => {
  const result = await generateStandupSummary(project, tasks);
  assert.match(result.yesterdaySummary, /Create schema/);
  assert.match(result.todayFocus, /Build login/);
  assert.match(result.todayFocus, /Review screen/);
  assert.match(result.blockers, /Build login/);
  assert.doesNotMatch(result.managerNote, /Create schema/);
  assert.equal(requests, 0);
});

test("weekly report fallback identifies critical unfinished work without marking completed tasks as overdue", async () => {
  const result = await generateWeeklyReport(project, tasks);
  assert.equal(result.overallStatus, "CRITICAL");
  assert.match(result.completedWork, /Create schema/);
  assert.match(result.inProgressWork, /Build login/);
  assert.match(result.pendingWork, /Review screen/);
  assert.match(result.pendingWork, /Write docs/);
  assert.match(result.risksAndBlockers, /1 overdue/);
  assert.equal(requests, 0);
});

test("empty projects have low risk and on-track weekly status", async () => {
  assert.equal((await generateSprintRiskAnalysis(project, [])).riskLevel, "LOW");
  assert.equal((await generateWeeklyReport(project, [])).overallStatus, "ON_TRACK");
  assert.equal(requests, 0);
});

test("mock provider accepts valid JSON task suggestions", async () => {
  process.env.GROQ_API_KEY = "test-key-not-real";
  globalThis.fetch = async () => {
    requests += 1;
    const tasks = [{title: "Add validation", description: "Validate reset token", priority: "high"}];
    return Response.json({ choices: [{ message: { content: JSON.stringify({ tasks }) } }] });
  };
  assert.deepEqual(await generateTaskBreakdown(project.name, "Password reset"), [
    { title: "Add validation", description: "Validate reset token", priority: "HIGH" },
  ]);
  assert.equal(requests, 1);
});

test("invalid provider JSON and HTTP failure produce deterministic fallback", async () => {
  process.env.GROQ_API_KEY = "test-key-not-real";
  globalThis.fetch = async () => {
    requests += 1;
    return Response.json({ choices: [{ message: { content: "not valid JSON" } }] });
  };
  assert.equal((await generateSprintRiskAnalysis(project, tasks)).riskLevel, "HIGH");
  globalThis.fetch = async () => {
    requests += 1;
    return new Response("rate-limited", { status: 429 });
  };
  assert.equal((await generateWeeklyReport(project, tasks)).overallStatus, "CRITICAL");
  assert.equal(requests, 2);
});

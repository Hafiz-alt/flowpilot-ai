import "server-only";

export type SuggestedTaskPriority = "LOW" | "MEDIUM" | "HIGH";

export type SuggestedTask = {
  title: string;
  description: string;
  priority: SuggestedTaskPriority;
};

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type SprintRiskProject = {
  name: string;
  status: string;
};

export type SprintRiskTask = {
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
  priority: SuggestedTaskPriority;
  dueDate: Date | null;
};

export type SprintRiskAnalysis = {
  riskLevel: RiskLevel;
  summary: string;
  keyRisks: string[];
  recommendedActions: string[];
};

export type StandupSummary = {
  yesterdaySummary: string;
  todayFocus: string;
  blockers: string;
  progressHighlights: string;
  managerNote: string;
};

export type WeeklyOverallStatus = "ON_TRACK" | "AT_RISK" | "CRITICAL";

export type WeeklyReport = {
  executiveSummary: string;
  completedWork: string;
  inProgressWork: string;
  pendingWork: string;
  risksAndBlockers: string;
  nextWeekPlan: string;
  overallStatus: WeeklyOverallStatus;
};

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";
const priorities: SuggestedTaskPriority[] = ["LOW", "MEDIUM", "HIGH"];
const riskLevels: RiskLevel[] = ["LOW", "MEDIUM", "HIGH"];
const weeklyStatuses: WeeklyOverallStatus[] = [
  "ON_TRACK",
  "AT_RISK",
  "CRITICAL",
];
const blockerWords = ["blocked", "waiting", "dependency", "issue"];

export async function generateTaskBreakdown(
  projectName: string,
  featureIdea: string,
): Promise<SuggestedTask[]> {
  const provider = (process.env.AI_PROVIDER || "groq").toLowerCase();
  const apiKey = process.env.GROQ_API_KEY;

  if (provider !== "groq" || !apiKey) {
    return fallbackTasks(featureIdea);
  }

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.2,
        max_completion_tokens: 900,
        messages: [
          {
            role: "system",
            content:
              "You break software feature requirements into implementation tasks. Return only valid JSON with a tasks array. Each task must contain title, description, and priority using LOW, MEDIUM, or HIGH. Suggest 3 to 5 concise tasks. Do not generate code.",
          },
          {
            role: "user",
            content: `Project: ${projectName}\nFeature idea: ${featureIdea}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return fallbackTasks(featureIdea);
    }

    const body = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = body.choices?.[0]?.message?.content;

    if (!content) {
      return fallbackTasks(featureIdea);
    }

    const parsed = JSON.parse(removeCodeFence(content)) as {
      tasks?: unknown[];
    };
    const tasks = Array.isArray(parsed.tasks)
      ? parsed.tasks
          .map(normalizeTask)
          .filter((task): task is SuggestedTask => task !== null)
          .slice(0, 5)
      : [];

    return tasks.length > 0 ? tasks : fallbackTasks(featureIdea);
  } catch {
    return fallbackTasks(featureIdea);
  }
}

export async function generateSprintRiskAnalysis(
  project: SprintRiskProject,
  tasks: SprintRiskTask[],
): Promise<SprintRiskAnalysis> {
  const fallback = fallbackRiskAnalysis(project, tasks);
  const provider = (process.env.AI_PROVIDER || "groq").toLowerCase();
  const apiKey = process.env.GROQ_API_KEY;

  if (provider !== "groq" || !apiKey) {
    return fallback;
  }

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.1,
        max_completion_tokens: 900,
        messages: [
          {
            role: "system",
            content:
              "You analyze sprint delivery risk from software project tasks. Return only valid JSON with riskLevel (LOW, MEDIUM, or HIGH), summary, keyRisks array, and recommendedActions array. Consider overdue work, high-priority pending tasks, TODO or IN_PROGRESS work, near due dates, incomplete workload, and blocker keywords. Do not generate code.",
          },
          {
            role: "user",
            content: JSON.stringify({
              project,
              tasks: tasks.map((task) => ({
                ...task,
                dueDate: task.dueDate?.toISOString() ?? null,
              })),
            }),
          },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return fallback;
    }

    const body = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = body.choices?.[0]?.message?.content;

    if (!content) {
      return fallback;
    }

    const parsed = JSON.parse(removeCodeFence(content)) as unknown;
    return normalizeRiskAnalysis(parsed) ?? fallback;
  } catch {
    return fallback;
  }
}

export async function generateStandupSummary(
  project: SprintRiskProject,
  tasks: SprintRiskTask[],
): Promise<StandupSummary> {
  const fallback = fallbackStandupSummary(project, tasks);
  const provider = (process.env.AI_PROVIDER || "groq").toLowerCase();
  const apiKey = process.env.GROQ_API_KEY;

  if (provider !== "groq" || !apiKey) {
    return fallback;
  }

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.15,
        max_completion_tokens: 900,
        messages: [
          {
            role: "system",
            content:
              "You write concise daily standup summaries from software project task data. Return only valid JSON with yesterdaySummary, todayFocus, blockers, progressHighlights, and managerNote as strings. Use DONE work as completed progress, IN_PROGRESS work as today's focus, REVIEW work as pending review, and overdue or high-priority pending work for manager attention. Identify blockers only from blocker keywords or clear risk in the supplied tasks. Do not generate code.",
          },
          {
            role: "user",
            content: JSON.stringify({
              project,
              tasks: tasks.map((task) => ({
                ...task,
                dueDate: task.dueDate?.toISOString() ?? null,
              })),
            }),
          },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return fallback;
    }

    const body = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = body.choices?.[0]?.message?.content;

    if (!content) {
      return fallback;
    }

    const parsed = JSON.parse(removeCodeFence(content)) as unknown;
    return normalizeStandupSummary(parsed) ?? fallback;
  } catch {
    return fallback;
  }
}

export async function generateWeeklyReport(
  project: SprintRiskProject,
  tasks: SprintRiskTask[],
): Promise<WeeklyReport> {
  const fallback = fallbackWeeklyReport(project, tasks);
  const provider = (process.env.AI_PROVIDER || "groq").toLowerCase();
  const apiKey = process.env.GROQ_API_KEY;

  if (provider !== "groq" || !apiKey) {
    return fallback;
  }

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.15,
        max_completion_tokens: 1200,
        messages: [
          {
            role: "system",
            content:
              "You write professional weekly project reports from software task data. Return only valid JSON with executiveSummary, completedWork, inProgressWork, pendingWork, risksAndBlockers, nextWeekPlan as strings, and overallStatus as ON_TRACK, AT_RISK, or CRITICAL. Base the report only on supplied tasks. Consider DONE work completed, IN_PROGRESS active, TODO and REVIEW pending, and overdue, high-priority pending, or blocker-keyword tasks as delivery risk. Do not generate code.",
          },
          {
            role: "user",
            content: JSON.stringify({
              project,
              tasks: tasks.map((task) => ({
                ...task,
                dueDate: task.dueDate?.toISOString() ?? null,
              })),
            }),
          },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return fallback;
    }

    const body = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = body.choices?.[0]?.message?.content;

    if (!content) {
      return fallback;
    }

    const parsed = JSON.parse(removeCodeFence(content)) as unknown;
    return normalizeWeeklyReport(parsed) ?? fallback;
  } catch {
    return fallback;
  }
}

function normalizeTask(value: unknown): SuggestedTask | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const task = value as Record<string, unknown>;
  const title = typeof task.title === "string" ? task.title.trim() : "";
  const description =
    typeof task.description === "string" ? task.description.trim() : "";
  const priority = String(task.priority).toUpperCase();

  if (!title || !description || !priorities.includes(priority as SuggestedTaskPriority)) {
    return null;
  }

  return {
    title,
    description,
    priority: priority as SuggestedTaskPriority,
  };
}

function normalizeStandupSummary(value: unknown): StandupSummary | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const summary = value as Record<string, unknown>;
  const yesterdaySummary = normalizeText(summary.yesterdaySummary);
  const todayFocus = normalizeText(summary.todayFocus);
  const blockers = normalizeText(summary.blockers);
  const progressHighlights = normalizeText(summary.progressHighlights);
  const managerNote = normalizeText(summary.managerNote);

  if (
    !yesterdaySummary ||
    !todayFocus ||
    !blockers ||
    !progressHighlights ||
    !managerNote
  ) {
    return null;
  }

  return {
    yesterdaySummary,
    todayFocus,
    blockers,
    progressHighlights,
    managerNote,
  };
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeWeeklyReport(value: unknown): WeeklyReport | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const report = value as Record<string, unknown>;
  const executiveSummary = normalizeText(report.executiveSummary);
  const completedWork = normalizeText(report.completedWork);
  const inProgressWork = normalizeText(report.inProgressWork);
  const pendingWork = normalizeText(report.pendingWork);
  const risksAndBlockers = normalizeText(report.risksAndBlockers);
  const nextWeekPlan = normalizeText(report.nextWeekPlan);
  const overallStatus = String(report.overallStatus).toUpperCase();

  if (
    !executiveSummary ||
    !completedWork ||
    !inProgressWork ||
    !pendingWork ||
    !risksAndBlockers ||
    !nextWeekPlan ||
    !weeklyStatuses.includes(overallStatus as WeeklyOverallStatus)
  ) {
    return null;
  }

  return {
    executiveSummary,
    completedWork,
    inProgressWork,
    pendingWork,
    risksAndBlockers,
    nextWeekPlan,
    overallStatus: overallStatus as WeeklyOverallStatus,
  };
}

function normalizeRiskAnalysis(value: unknown): SprintRiskAnalysis | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const analysis = value as Record<string, unknown>;
  const riskLevel = String(analysis.riskLevel).toUpperCase();
  const summary =
    typeof analysis.summary === "string" ? analysis.summary.trim() : "";
  const keyRisks = normalizeTextList(analysis.keyRisks);
  const recommendedActions = normalizeTextList(analysis.recommendedActions);

  if (
    !riskLevels.includes(riskLevel as RiskLevel) ||
    !summary ||
    keyRisks.length === 0 ||
    recommendedActions.length === 0
  ) {
    return null;
  }

  return {
    riskLevel: riskLevel as RiskLevel,
    summary,
    keyRisks,
    recommendedActions,
  };
}

function normalizeTextList(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 5);
}

function removeCodeFence(content: string) {
  return content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
}

function fallbackTasks(featureIdea: string): SuggestedTask[] {
  const rawIdea = featureIdea.trim() || "the requested feature";
  const idea =
    rawIdea.length > 80 ? `${rawIdea.slice(0, 77).trim()}...` : rawIdea;

  return [
    {
      title: `Define requirements for ${idea}`,
      description:
        "Confirm expected user flow, required data, acceptance checks, and important edge cases before implementation.",
      priority: "HIGH",
    },
    {
      title: `Build the core ${idea} workflow`,
      description:
        "Implement the main user-facing workflow and connect it to the project's existing data model.",
      priority: "HIGH",
    },
    {
      title: `Validate and test ${idea}`,
      description:
        "Add validation, check error states, and manually verify the feature works as expected.",
      priority: "MEDIUM",
    },
  ];
}

function fallbackRiskAnalysis(
  project: SprintRiskProject,
  tasks: SprintRiskTask[],
): SprintRiskAnalysis {
  const today = startOfTodayUtc();
  const soon = new Date(today);
  soon.setUTCDate(soon.getUTCDate() + 3);

  const incomplete = tasks.filter((task) => task.status !== "DONE");
  const overdue = incomplete.filter(
    (task) => task.dueDate !== null && task.dueDate < today,
  );
  const highPriority = incomplete.filter((task) => task.priority === "HIGH");
  const nearDue = incomplete.filter(
    (task) =>
      task.dueDate !== null &&
      task.dueDate >= today &&
      task.dueDate <= soon,
  );
  const earlyStage = incomplete.filter(
    (task) => task.status === "TODO" || task.status === "IN_PROGRESS",
  );
  const blocked = incomplete.filter((task) =>
    blockerWords.some((word) =>
      `${task.title} ${task.description ?? ""}`.toLowerCase().includes(word),
    ),
  );

  const keyRisks: string[] = [];
  const recommendedActions: string[] = [];

  addFinding(
    overdue.length > 0,
    `${overdue.length} overdue task${plural(overdue.length)} require immediate attention.`,
    "Review overdue tasks today and either complete, rescope, or reset their due dates.",
    keyRisks,
    recommendedActions,
  );
  addFinding(
    highPriority.length > 0,
    `${highPriority.length} high priority task${plural(highPriority.length)} are still pending.`,
    "Focus the next work block on pending high priority tasks before starting lower priority work.",
    keyRisks,
    recommendedActions,
  );
  addFinding(
    blocked.length > 0,
    `${blocked.length} task${plural(blocked.length)} mention a blocker, dependency, waiting state, or issue.`,
    "Clarify owners and next steps for blocked or dependency-related work.",
    keyRisks,
    recommendedActions,
  );
  addFinding(
    nearDue.length > 0,
    `${nearDue.length} incomplete task${plural(nearDue.length)} are due within the next 3 days.`,
    "Check near-due tasks for realistic scope and move them forward before their deadlines.",
    keyRisks,
    recommendedActions,
  );
  addFinding(
    earlyStage.length >= 5,
    `${earlyStage.length} incomplete tasks remain in Todo or In Progress.`,
    "Limit work in progress and move completed work through review to Done.",
    keyRisks,
    recommendedActions,
  );
  addFinding(
    incomplete.length >= 8,
    `${incomplete.length} total tasks are not done, creating delivery pressure.`,
    "Review the backlog and defer nonessential work from the current delivery focus.",
    keyRisks,
    recommendedActions,
  );

  if (keyRisks.length === 0) {
    keyRisks.push("No immediate risk signals were detected in the current task data.");
    recommendedActions.push(
      "Continue monitoring due dates and update task status as work progresses.",
    );
  }

  const riskScore =
    overdue.length * 3 +
    blocked.length * 2 +
    highPriority.length * 2 +
    nearDue.length +
    (earlyStage.length >= 5 ? 2 : 0) +
    (incomplete.length >= 8 ? 2 : 0);
  const riskLevel: RiskLevel =
    riskScore >= 6 ? "HIGH" : riskScore >= 2 ? "MEDIUM" : "LOW";

  return {
    riskLevel,
    summary:
      incomplete.length === 0
        ? `${project.name} has no incomplete tasks and currently shows low sprint delivery risk.`
        : `${project.name} has ${incomplete.length} incomplete task${plural(incomplete.length)} with a ${riskLevel.toLowerCase()} current delivery risk level.`,
    keyRisks: keyRisks.slice(0, 5),
    recommendedActions: recommendedActions.slice(0, 5),
  };
}

function fallbackStandupSummary(
  project: SprintRiskProject,
  tasks: SprintRiskTask[],
): StandupSummary {
  const today = startOfTodayUtc();
  const done = tasks.filter((task) => task.status === "DONE");
  const inProgress = tasks.filter((task) => task.status === "IN_PROGRESS");
  const review = tasks.filter((task) => task.status === "REVIEW");
  const pending = tasks.filter((task) => task.status !== "DONE");
  const urgent = pending.filter(
    (task) =>
      task.priority === "HIGH" ||
      (task.dueDate !== null && task.dueDate < today),
  );
  const blocked = pending.filter((task) =>
    blockerWords.some((word) =>
      `${task.title} ${task.description ?? ""}`.toLowerCase().includes(word),
    ),
  );

  return {
    yesterdaySummary:
      done.length > 0
        ? `Completed work includes ${joinTaskNames(done)}.`
        : "No tasks are currently marked Done, so no completed work is recorded yet.",
    todayFocus:
      inProgress.length > 0
        ? `Continue work on ${joinTaskNames(inProgress)}.${review.length > 0 ? ` Also follow up on review for ${joinTaskNames(review)}.` : ""}`
        : review.length > 0
          ? `Prioritize review and closure for ${joinTaskNames(review)}.`
          : pending.length > 0
            ? `Select the next priority task from ${joinTaskNames(pending)} and move it into progress.`
            : "No open tasks remain; confirm the next project objective.",
    blockers:
      blocked.length > 0
        ? `Potential blockers were identified in ${joinTaskNames(blocked)}.`
        : "No explicit blocker keywords were found in pending task details.",
    progressHighlights:
      `${project.name} currently has ${done.length} done, ${inProgress.length} in progress, ${review.length} in review, and ${pending.length} incomplete task${plural(pending.length)}.`,
    managerNote:
      urgent.length > 0
        ? `${urgent.length} pending task${plural(urgent.length)} need attention because they are high priority or overdue: ${joinTaskNames(urgent)}.`
        : "No overdue or pending high-priority tasks currently require manager escalation.",
  };
}

function fallbackWeeklyReport(
  project: SprintRiskProject,
  tasks: SprintRiskTask[],
): WeeklyReport {
  const today = startOfTodayUtc();
  const done = tasks.filter((task) => task.status === "DONE");
  const inProgress = tasks.filter((task) => task.status === "IN_PROGRESS");
  const review = tasks.filter((task) => task.status === "REVIEW");
  const todo = tasks.filter((task) => task.status === "TODO");
  const incomplete = tasks.filter((task) => task.status !== "DONE");
  const overdue = incomplete.filter(
    (task) => task.dueDate !== null && task.dueDate < today,
  );
  const highPriority = incomplete.filter((task) => task.priority === "HIGH");
  const blocked = incomplete.filter((task) =>
    blockerWords.some((word) =>
      `${task.title} ${task.description ?? ""}`.toLowerCase().includes(word),
    ),
  );

  const overallStatus: WeeklyOverallStatus =
    overdue.length >= 2 ||
    blocked.length >= 2 ||
    (overdue.length > 0 && highPriority.length > 0)
      ? "CRITICAL"
      : overdue.length > 0 ||
          blocked.length > 0 ||
          highPriority.length >= 2
        ? "AT_RISK"
        : "ON_TRACK";

  return {
    executiveSummary:
      `${project.name} is ${overallStatus.replace("_", " ").toLowerCase()} with ${done.length} completed and ${incomplete.length} incomplete task${plural(incomplete.length)} on the current board.`,
    completedWork:
      done.length > 0
        ? `Completed this reporting view: ${joinTaskNames(done)}.`
        : "No tasks are currently marked Done for this reporting view.",
    inProgressWork:
      inProgress.length > 0
        ? `Active work includes ${joinTaskNames(inProgress)}.`
        : "No tasks are currently marked In Progress.",
    pendingWork:
      review.length > 0 || todo.length > 0
        ? `${review.length > 0 ? `Pending review: ${joinTaskNames(review)}.` : ""}${review.length > 0 && todo.length > 0 ? " " : ""}${todo.length > 0 ? `Not started: ${joinTaskNames(todo)}.` : ""}`
        : "No tasks remain in Todo or Review.",
    risksAndBlockers:
      overdue.length > 0 || highPriority.length > 0 || blocked.length > 0
        ? `${overdue.length} overdue, ${highPriority.length} pending high-priority, and ${blocked.length} potential blocked task${plural(blocked.length)} require monitoring.${blocked.length > 0 ? ` Blocker signals appear in ${joinTaskNames(blocked)}.` : ""}`
        : "No overdue, pending high-priority, or explicit blocker signals were found.",
    nextWeekPlan:
      incomplete.length === 0
        ? "Confirm new project goals and prepare the next prioritized work items."
        : `Prioritize ${highPriority.length > 0 ? joinTaskNames(highPriority) : joinTaskNames(incomplete)}, resolve delivery risks, and move review-ready work to completion.`,
    overallStatus,
  };
}

function joinTaskNames(tasks: SprintRiskTask[]) {
  const names = tasks.slice(0, 3).map((task) => `"${task.title}"`);
  const extra = tasks.length - names.length;
  return extra > 0 ? `${names.join(", ")} and ${extra} more` : names.join(", ");
}

function addFinding(
  condition: boolean,
  risk: string,
  action: string,
  risks: string[],
  actions: string[],
) {
  if (condition) {
    risks.push(risk);
    actions.push(action);
  }
}

function plural(count: number) {
  return count === 1 ? "" : "s";
}

function startOfTodayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

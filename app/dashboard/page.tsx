import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CircleDot,
  ClipboardList,
  FileText,
  FolderKanban,
  Inbox,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { DashboardCharts } from "@/components/dashboard-charts";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import type { TaskStatus } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

const taskStatusLabels: Record<TaskStatus, string> = {
  TODO: "Todo",
  IN_PROGRESS: "In Progress",
  REVIEW: "Review",
  DONE: "Done",
};

const statusStyles: Record<TaskStatus, string> = {
  TODO: "bg-slate-500/12 text-slate-300",
  IN_PROGRESS: "bg-blue-500/12 text-blue-300",
  REVIEW: "bg-amber-500/12 text-amber-300",
  DONE: "bg-emerald-500/12 text-emerald-300",
};

const priorityStyles = {
  LOW: "bg-slate-500/12 text-slate-300",
  MEDIUM: "bg-amber-500/12 text-amber-300",
  HIGH: "bg-rose-500/12 text-rose-300",
};

const statusOrder: TaskStatus[] = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"];

export default async function DashboardPage() {
  const user = await requireUser();
  const ownerFilter = { project: { ownerId: user.id } };
  const today = startOfTodayUtc();

  const [projects, taskMetrics, recentTasks, urgentTasks] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: user.id },
      select: { status: true },
    }),
    prisma.task.findMany({
      where: ownerFilter,
      select: {
        status: true,
        priority: true,
        dueDate: true,
      },
    }),
    prisma.task.findMany({
      where: ownerFilter,
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        status: true,
        priority: true,
        dueDate: true,
        project: { select: { id: true, name: true } },
      },
    }),
    prisma.task.findMany({
      where: {
        ...ownerFilter,
        priority: "HIGH",
        status: { not: "DONE" },
      },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      take: 5,
      select: {
        id: true,
        title: true,
        status: true,
        dueDate: true,
        project: { select: { id: true, name: true } },
      },
    }),
  ]);

  const pendingTasks = taskMetrics.filter((task) => task.status !== "DONE");
  const statusCounts = taskMetrics.reduce<Record<TaskStatus, number>>(
    (counts, task) => {
      counts[task.status] += 1;
      return counts;
    },
    { TODO: 0, IN_PROGRESS: 0, REVIEW: 0, DONE: 0 },
  );
  const activeProjects = projects.filter(
    (project) => project.status === "ACTIVE",
  ).length;
  const overdueCount = pendingTasks.filter((task) =>
    isOverdue(task.dueDate, today),
  ).length;
  const highPriorityCount = pendingTasks.filter(
    (task) => task.priority === "HIGH",
  ).length;
  const completionRate =
    taskMetrics.length === 0
      ? 0
      : Math.round((statusCounts.DONE / taskMetrics.length) * 100);

  const statistics = [
    {
      label: "Total projects",
      value: projects.length,
      note: `${activeProjects} currently active`,
      icon: FolderKanban,
      accent: "border-l-blue-500",
      iconStyle: "bg-blue-500/10 text-blue-300",
    },
    {
      label: "Active projects",
      value: activeProjects,
      note: activeProjects > 0 ? "In delivery" : "No active delivery",
      icon: CircleDot,
      accent: "border-l-indigo-500",
      iconStyle: "bg-cyan-500/10 text-cyan-300",
    },
    {
      label: "Total tasks",
      value: taskMetrics.length,
      note: `${pendingTasks.length} remaining`,
      icon: ClipboardList,
      accent: "border-l-slate-500",
      iconStyle: "bg-slate-500/10 text-slate-300",
    },
    {
      label: "Completed tasks",
      value: statusCounts.DONE,
      note: `${completionRate}% completion`,
      icon: CheckCircle2,
      accent: "border-l-emerald-500",
      iconStyle: "bg-emerald-500/10 text-emerald-300",
    },
    {
      label: "Overdue tasks",
      value: overdueCount,
      note: overdueCount > 0 ? "Needs attention" : "On schedule",
      icon: CalendarClock,
      accent: "border-l-orange-500",
      iconStyle: "bg-orange-500/10 text-orange-300",
    },
    {
      label: "High priority",
      value: highPriorityCount,
      note: highPriorityCount > 0 ? "Pending action" : "Clear",
      icon: AlertTriangle,
      accent: "border-l-rose-500",
      iconStyle: "bg-rose-500/10 text-rose-300",
    },
  ];

  const chartData = [
    { name: "Todo", value: statusCounts.TODO, color: "#94a3b8" },
    { name: "In Progress", value: statusCounts.IN_PROGRESS, color: "#2563eb" },
    { name: "Review", value: statusCounts.REVIEW, color: "#f59e0b" },
    { name: "Done", value: statusCounts.DONE, color: "#10b981" },
  ];

  const insightCards = [
    {
      title: overdueCount > 0 ? "Delivery risk detected" : "Delivery is stable",
      text:
        overdueCount > 0
          ? `${overdueCount} overdue task${plural(overdueCount)} may affect current delivery targets.`
          : "No overdue work is currently recorded across active delivery.",
      icon: AlertTriangle,
      style:
        overdueCount > 0
          ? "text-rose-300 bg-rose-500/10"
          : "text-emerald-300 bg-emerald-500/10",
    },
    {
      title: "Priority attention",
      text:
        highPriorityCount > 0
          ? `${highPriorityCount} high-priority task${plural(highPriorityCount)} require review or execution.`
          : "No pending high-priority work is competing for focus.",
      icon: Activity,
      style: "text-blue-300 bg-blue-500/10",
    },
    {
      title: "Reporting available",
      text: "Generate a standup or weekly report from live project task data.",
      icon: FileText,
      style: "text-cyan-300 bg-cyan-500/10",
    },
  ];

  return (
    <AppShell
      title="Dashboard"
      description="Workflow intelligence and delivery overview"
    >
        <section className="mx-auto w-full max-w-7xl pb-8">
          <div className="premium-card overflow-hidden rounded-3xl p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Sparkles className="size-4" />
                  AI workflow analytics
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    Welcome, {user.name}
                  </h1>
                  <Pill className="bg-primary/10 text-primary">{user.role}</Pill>
                </div>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                  Monitor delivery health, identify priority work, and turn
                  live project data into actionable AI updates.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/projects#new-project"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 gap-2 rounded-xl px-5 shadow-md shadow-primary/15",
                  )}
                >
                  <Plus className="size-4" />
                  Create project
                </Link>
                <Link
                  href="/projects"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 gap-2 rounded-xl bg-white/3 px-5",
                  )}
                >
                  View projects
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 border-t border-white/8 pt-5">
              <SummarySignal
                icon={TrendingUp}
                text={`${completionRate}% of recorded tasks completed`}
              />
              <SummarySignal
                icon={Activity}
                text={`${pendingTasks.length} tasks in the delivery pipeline`}
              />
              <SummarySignal
                icon={AlertTriangle}
                text={`${overdueCount} overdue items`}
                urgent={overdueCount > 0}
              />
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {statistics.map(
              ({ label, value, note, icon: Icon, accent, iconStyle }) => (
                <article
                  key={label}
                  className={cn(
                    "group rounded-2xl border border-white/8 border-l-4 bg-card/70 p-4 shadow-sm shadow-black/10 transition duration-200 hover:-translate-y-0.5 hover:border-white/14 hover:bg-card hover:shadow-xl hover:shadow-black/15",
                    accent,
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        {label}
                      </p>
                      <p className="mt-2 text-3xl font-semibold tracking-tight">
                        {value}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "flex size-10 items-center justify-center rounded-xl transition group-hover:scale-105",
                        iconStyle,
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                  </div>
                  <p className="mt-3 text-xs font-medium text-muted-foreground">
                    {note}
                  </p>
                </article>
              ),
            )}
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.48fr_0.78fr]">
            <DashboardCharts
              statusData={chartData}
              completedTasks={statusCounts.DONE}
              pendingTasks={pendingTasks.length}
            />

            <section className="premium-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <Sparkles className="size-4" />
                    AI Insights
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Live signals derived from your board
                  </p>
                </div>
                <span className="rounded-full border border-emerald-500/15 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                  Live
                </span>
              </div>
              <div className="mt-5 space-y-3">
                {insightCards.map(({ title, text, icon: Icon, style }) => (
                  <article
                    key={title}
                    className="rounded-xl border border-white/8 bg-white/[0.025] p-3.5 transition hover:border-primary/20 hover:bg-white/[0.045]"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-lg",
                          style,
                        )}
                      >
                        <Icon className="size-4" />
                      </span>
                      <div>
                        <h2 className="text-sm font-semibold">{title}</h2>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {text}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[0.72fr_1.16fr_1fr]">
            <section className="premium-card rounded-2xl p-5">
              <SectionHeading eyebrow="Task pipeline" title="Status summary" />
              <div className="mt-4 space-y-2">
                {statusOrder.map((status) => (
                  <div
                    key={status}
                    className="flex items-center justify-between rounded-xl border border-transparent bg-white/[0.025] px-3 py-2.5 transition hover:border-white/8"
                  >
                    <span className="text-sm font-medium">
                      {taskStatusLabels[status]}
                    </span>
                    <Pill className={statusStyles[status]}>
                      {statusCounts[status]}
                    </Pill>
                  </div>
                ))}
              </div>
            </section>

            <TaskListSection title="Recent tasks" eyebrow="Latest activity">
              {recentTasks.length === 0 ? (
                <EmptyTasks
                  title="No recent tasks yet"
                  message="Create a task in a project to start tracking recent activity."
                />
              ) : (
                recentTasks.map((task) => (
                  <Link
                    key={task.id}
                    href={`/projects/${task.project.id}`}
                    className="block rounded-xl border border-white/8 bg-white/[0.025] p-3.5 transition hover:border-primary/20 hover:bg-white/[0.045]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{task.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {task.project.name}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        <Pill className={priorityStyles[task.priority]}>
                          {task.priority}
                        </Pill>
                        <Pill className={statusStyles[task.status]}>
                          {taskStatusLabels[task.status]}
                        </Pill>
                      </div>
                    </div>
                    {task.dueDate && (
                      <p className="mt-2.5 text-xs text-muted-foreground">
                        Due {formatDate(task.dueDate)}
                      </p>
                    )}
                  </Link>
                ))
              )}
            </TaskListSection>

            <TaskListSection title="Urgent tasks" eyebrow="Attention required">
              {urgentTasks.length === 0 ? (
                <EmptyTasks
                  title="Nothing urgent"
                  message="No pending high-priority tasks need attention right now."
                />
              ) : (
                urgentTasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, today);

                  return (
                    <Link
                      key={task.id}
                      href={`/projects/${task.project.id}`}
                      className={cn(
                        "block rounded-xl border p-3.5 transition hover:shadow-sm",
                        overdue
                          ? "border-rose-500/20 bg-rose-500/7 hover:border-rose-400/30"
                          : "border-white/8 bg-white/[0.025] hover:border-primary/20",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">{task.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {task.project.name}
                          </p>
                        </div>
                        <Pill
                          className={
                            overdue
                              ? "bg-rose-500/12 text-rose-300"
                              : statusStyles[task.status]
                          }
                        >
                          {overdue ? "Overdue" : taskStatusLabels[task.status]}
                        </Pill>
                      </div>
                      <p className="mt-2.5 text-xs text-muted-foreground">
                        {task.dueDate
                          ? `Due ${formatDate(task.dueDate)}`
                          : "No due date set"}
                      </p>
                    </Link>
                  );
                })
              )}
            </TaskListSection>
          </div>
        </section>
    </AppShell>
  );
}

function startOfTodayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function isOverdue(dueDate: Date | null, today: Date) {
  return dueDate !== null && dueDate < today;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function SummarySignal({
  icon: Icon,
  text,
  urgent = false,
}: {
  icon: typeof TrendingUp;
  text: string;
  urgent?: boolean;
}) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.025] px-3 py-2 text-xs font-medium text-muted-foreground",
        urgent && "border-rose-500/20 bg-rose-500/8 text-rose-300",
      )}
    >
      <Icon className="size-3.5" />
      {text}
    </span>
  );
}

function SectionHeading({ title, eyebrow }: { title: string; eyebrow: string }) {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-lg font-semibold tracking-tight">{title}</h2>
    </>
  );
}

function TaskListSection({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <section className="premium-card rounded-2xl p-5">
      <SectionHeading title={title} eyebrow={eyebrow} />
      <div className="mt-4 space-y-2.5">{children}</div>
    </section>
  );
}

function Pill({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        className,
      )}
    >
      {children}
    </span>
  );
}

function EmptyTasks({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-6 text-center">
      <Inbox className="mx-auto size-5 text-muted-foreground" />
      <p className="mt-3 text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{message}</p>
    </div>
  );
}

function plural(count: number) {
  return count === 1 ? "" : "s";
}

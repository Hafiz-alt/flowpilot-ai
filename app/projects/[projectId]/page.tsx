import { CalendarDays, ClipboardList, UserRound } from "lucide-react";
import { notFound } from "next/navigation";

import { updateTaskStatusAction } from "@/app/projects/[projectId]/actions";
import { AppShell } from "@/components/app-shell";
import { AiSprintRiskAnalysis } from "@/components/ai-sprint-risk-analysis";
import { AiStandupSummary } from "@/components/ai-standup-summary";
import { AiTaskBreakdown } from "@/components/ai-task-breakdown";
import { AiWeeklyReport } from "@/components/ai-weekly-report";
import { TaskForm } from "@/components/task-form";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import type { TaskStatus } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

const columns: Array<{ status: TaskStatus; label: string }> = [
  { status: "TODO", label: "Todo" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "REVIEW", label: "Review" },
  { status: "DONE", label: "Done" },
];

const priorityStyles = {
  LOW: "bg-slate-500/10 text-slate-300",
  MEDIUM: "bg-amber-500/10 text-amber-300",
  HIGH: "bg-rose-500/10 text-rose-300",
};

const taskStatusStyles: Record<TaskStatus, string> = {
  TODO: "bg-slate-500/10 text-slate-300",
  IN_PROGRESS: "bg-blue-500/10 text-blue-300",
  REVIEW: "bg-amber-500/10 text-amber-300",
  DONE: "bg-emerald-500/10 text-emerald-300",
};

const projectStatusStyles = {
  PLANNING: "bg-amber-500/10 text-amber-300",
  ACTIVE: "bg-cyan-500/10 text-cyan-300",
  COMPLETED: "bg-emerald-500/10 text-emerald-300",
  ARCHIVED: "bg-slate-500/10 text-slate-300",
};

type ProjectDetailsPageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function ProjectDetailsPage({
  params,
}: ProjectDetailsPageProps) {
  const user = await requireUser();
  const { projectId } = await params;
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: user.id,
    },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      tasks: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          priority: true,
          dueDate: true,
          assignee: {
            select: { name: true },
          },
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const today = startOfTodayUtc();

  return (
    <AppShell title={project.name} description="Project workspace and AI assistant modules">
      <section className="mx-auto w-full max-w-7xl">
        <div className="premium-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-primary">Project board</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                {project.name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                {project.description || "No project description provided."}
              </p>
            </div>
            <span
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium",
                projectStatusStyles[project.status],
              )}
            >
              {project.status}
            </span>
          </div>
        </div>

        <AiTaskBreakdown projectId={project.id} />
        <AiSprintRiskAnalysis projectId={project.id} />
        <AiStandupSummary projectId={project.id} />
        <AiWeeklyReport projectId={project.id} />

        <div className="mt-6 grid gap-6 xl:grid-cols-[320px_1fr]">
          <aside className="premium-card h-fit rounded-2xl p-5 xl:sticky xl:top-24">
            <p className="text-sm font-medium text-primary">New task</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              Add to board
            </h2>
            <p className="mb-6 mt-3 text-sm leading-6 text-muted-foreground">
              New tasks begin in the Todo column.
            </p>
            <TaskForm
              projectId={project.id}
              currentUser={{ id: user.id, name: user.name }}
            />
          </aside>

          <div>
            {project.tasks.length === 0 && (
              <div className="premium-card mb-4 rounded-2xl border-dashed p-6 text-center">
                <ClipboardList className="mx-auto size-6 text-muted-foreground" />
                <p className="mt-3 text-sm font-medium">No tasks on this board yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Create the first task to begin tracking project delivery.
                </p>
              </div>
            )}
            <div className="-mx-1 overflow-x-auto pb-3">
              <div className="flex gap-4 px-1 2xl:grid 2xl:grid-cols-4">
            {columns.map((column) => {
              const tasks = project.tasks.filter(
                (task) => task.status === column.status,
              );

              return (
                <section
                  key={column.status}
                  className="min-h-72 w-[280px] shrink-0 rounded-2xl border border-white/8 bg-white/[0.025] p-3 2xl:w-auto"
                >
                  <div className="mb-3 flex items-center justify-between px-1 py-1">
                    <h2 className="font-semibold">{column.label}</h2>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium",
                        taskStatusStyles[column.status],
                      )}
                    >
                      {tasks.length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {tasks.map((task) => {
                      const overdue =
                        task.status !== "DONE" &&
                        task.dueDate !== null &&
                        task.dueDate < today;
                      const urgent =
                        task.status !== "DONE" && task.priority === "HIGH";

                      return (
                      <article
                        key={task.id}
                        className={cn(
                          "rounded-xl border border-white/8 bg-card/75 p-3.5 shadow-sm transition hover:border-primary/20",
                          overdue && "border-rose-500/25 bg-rose-500/5",
                          !overdue && urgent && "border-amber-500/18",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold leading-5">
                            {task.title}
                          </h3>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <span
                            className={cn(
                              "rounded-full px-2 py-1 text-[11px] font-medium",
                              priorityStyles[task.priority],
                            )}
                          >
                            {task.priority}
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2 py-1 text-[11px] font-medium",
                              taskStatusStyles[task.status],
                            )}
                          >
                            {columns.find((column) => column.status === task.status)?.label}
                          </span>
                        </div>
                        {task.description && (
                          <p className="mt-3 text-xs leading-5 text-muted-foreground">
                            {task.description}
                          </p>
                        )}
                        <div className="mt-3 space-y-2 text-xs text-muted-foreground">
                          {task.dueDate && (
                            <p
                              className={cn(
                                "flex w-fit items-center gap-1.5 rounded-md px-2 py-1",
                                overdue
                                  ? "bg-rose-500/10 text-rose-300"
                                  : "bg-white/[0.035]",
                              )}
                            >
                              <CalendarDays className="size-3.5" />
                              {task.dueDate.toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                                timeZone: "UTC",
                              })}
                            </p>
                          )}
                          {task.assignee && (
                            <p className="flex items-center gap-1.5">
                              <UserRound className="size-3.5" />
                              {task.assignee.name}
                            </p>
                          )}
                        </div>
                        <form
                          action={updateTaskStatusAction.bind(
                            null,
                            project.id,
                            task.id,
                          )}
                          className="mt-4 space-y-2 border-t border-white/8 pt-3"
                        >
                          <label
                            htmlFor={`status-${task.id}`}
                            className="sr-only"
                          >
                            Change task status
                          </label>
                          <select
                            id={`status-${task.id}`}
                            name="status"
                            defaultValue={task.status}
                            className="h-9 w-full rounded-lg border bg-background/70 px-2 text-xs outline-none focus:border-primary"
                          >
                            {columns.map((option) => (
                              <option key={option.status} value={option.status}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            className="w-full"
                          >
                            Move task
                          </Button>
                        </form>
                      </article>
                      );
                    })}
                    {tasks.length === 0 && (
                      <p className="rounded-xl border border-dashed bg-card/40 px-3 py-6 text-center text-xs text-muted-foreground">
                        No {column.label.toLowerCase()} tasks
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

function startOfTodayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

"use client";

import { useActionState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  FileText,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

import {
  generateWeeklyReportAction,
  type WeeklyReportState,
} from "@/app/projects/[projectId]/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AiWeeklyReportProps = {
  projectId: string;
};

const initialState: WeeklyReportState = {};
const statusStyles = {
  ON_TRACK: "bg-emerald-500/10 text-emerald-300",
  AT_RISK: "bg-amber-500/10 text-amber-300",
  CRITICAL: "bg-rose-500/10 text-rose-300",
};

export function AiWeeklyReport({ projectId }: AiWeeklyReportProps) {
  const generateForProject = generateWeeklyReportAction.bind(null, projectId);
  const [state, formAction, pending] = useActionState(
    generateForProject,
    initialState,
  );

  return (
    <section className="premium-card mt-6 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-sm font-medium text-primary">
            <Sparkles className="size-4" />
            AI Weekly Report
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Create a project update
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Generate a professional weekly report from delivery progress,
            pending work, and current risk signals.
          </p>
        </div>
        <form action={formAction}>
          <Button
            type="submit"
            size="lg"
            disabled={pending}
            className="h-11 w-full gap-2 rounded-xl px-5 shadow-lg shadow-cyan-500/10 lg:w-auto"
          >
            <FileText className="size-4" />
            {pending ? "Generating..." : "Generate weekly report"}
          </Button>
        </form>
      </div>

      {!state.report && (
        <p className="mt-6 rounded-xl border border-dashed border-white/10 bg-slate-950/20 px-4 py-8 text-center text-sm text-muted-foreground">
          Your weekly project report will appear here.
        </p>
      )}

      {state.report && (
        <div className="mt-6 rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ClipboardList className="size-5" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Overall status</p>
              <span
                className={cn(
                  "mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                  statusStyles[state.report.overallStatus],
                )}
              >
                {state.report.overallStatus.replace("_", " ")}
              </span>
            </div>
          </div>

          <ReportSection
            icon={FileText}
            title="Executive summary"
            content={state.report.executiveSummary}
            className="mt-5"
          />
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <ReportSection
              icon={CheckCircle2}
              title="Completed work"
              content={state.report.completedWork}
            />
            <ReportSection
              icon={LoaderCircle}
              title="In-progress work"
              content={state.report.inProgressWork}
            />
            <ReportSection
              icon={ArrowRight}
              title="Pending work"
              content={state.report.pendingWork}
            />
            <ReportSection
              icon={CircleAlert}
              title="Risks and blockers"
              content={state.report.risksAndBlockers}
            />
            <ReportSection
              icon={ClipboardList}
              title="Next week plan"
              content={state.report.nextWeekPlan}
              className="md:col-span-2"
            />
          </div>
        </div>
      )}
    </section>
  );
}

function ReportSection({
  icon: Icon,
  title,
  content,
  className,
}: {
  icon: typeof FileText;
  title: string;
  content: string;
  className?: string;
}) {
  return (
    <article className={cn("rounded-xl border border-white/8 bg-card/60 p-4", className)}>
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-primary" />
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{content}</p>
    </article>
  );
}

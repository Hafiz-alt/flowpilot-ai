"use client";

import { useActionState } from "react";
import { AlertTriangle, ShieldCheck, Sparkles } from "lucide-react";

import {
  analyzeSprintRiskAction,
  type SprintRiskState,
} from "@/app/projects/[projectId]/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AiSprintRiskAnalysisProps = {
  projectId: string;
};

const initialState: SprintRiskState = {};
const riskStyles = {
  LOW: "bg-emerald-500/10 text-emerald-300",
  MEDIUM: "bg-amber-500/10 text-amber-300",
  HIGH: "bg-rose-500/10 text-rose-300",
};

export function AiSprintRiskAnalysis({
  projectId,
}: AiSprintRiskAnalysisProps) {
  const analyzeProject = analyzeSprintRiskAction.bind(null, projectId);
  const [state, formAction, pending] = useActionState(
    analyzeProject,
    initialState,
  );

  return (
    <section className="premium-card mt-6 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-sm font-medium text-primary">
            <Sparkles className="size-4" />
            AI Sprint Risk Analysis
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Check delivery risk
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Analyze current tasks for overdue work, pending high priorities,
            blockers, upcoming deadlines, and incomplete workload.
          </p>
        </div>
        <form action={formAction}>
          <Button
            type="submit"
            size="lg"
            disabled={pending}
            className="h-11 w-full gap-2 rounded-xl px-5 shadow-lg shadow-cyan-500/10 lg:w-auto"
          >
            <AlertTriangle className="size-4" />
            {pending ? "Analyzing..." : "Analyze project risk"}
          </Button>
        </form>
      </div>

      {!state.analysis && (
        <p className="mt-6 rounded-xl border border-dashed border-white/10 bg-slate-950/20 px-4 py-8 text-center text-sm text-muted-foreground">
          Risk findings and recommended actions will appear here.
        </p>
      )}

      {state.analysis && (
        <div className="mt-6 rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Current risk level</p>
              <span
                className={cn(
                  "mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                  riskStyles[state.analysis.riskLevel],
                )}
              >
                {state.analysis.riskLevel}
              </span>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6">{state.analysis.summary}</p>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <FindingList
              title="Key risks"
              items={state.analysis.keyRisks}
              accent="text-rose-300"
            />
            <FindingList
              title="Recommended actions"
              items={state.analysis.recommendedActions}
              accent="text-cyan-300"
            />
          </div>
        </div>
      )}
    </section>
  );
}

function FindingList({
  title,
  items,
  accent,
}: {
  title: string;
  items: string[];
  accent: string;
}) {
  return (
    <div>
      <h3 className={cn("text-sm font-semibold", accent)}>{title}</h3>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li
            key={item}
            className="rounded-lg border border-white/8 bg-card/60 px-3 py-2 text-sm leading-6"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

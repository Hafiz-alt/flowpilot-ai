"use client";

import { useActionState } from "react";
import {
  BriefcaseBusiness,
  CircleAlert,
  ListChecks,
  MessageSquareText,
  Sparkles,
  Target,
} from "lucide-react";

import {
  generateStandupSummaryAction,
  type StandupSummaryState,
} from "@/app/projects/[projectId]/actions";
import { Button } from "@/components/ui/button";

type AiStandupSummaryProps = {
  projectId: string;
};

const initialState: StandupSummaryState = {};

export function AiStandupSummary({ projectId }: AiStandupSummaryProps) {
  const generateForProject = generateStandupSummaryAction.bind(null, projectId);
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
            AI Standup Summary
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Prepare today&apos;s update
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Generate a concise standup summary from completed work, current
            focus, reviews, blockers, and manager attention items.
          </p>
        </div>
        <form action={formAction}>
          <Button
            type="submit"
            size="lg"
            disabled={pending}
            className="h-11 w-full gap-2 rounded-xl px-5 shadow-lg shadow-cyan-500/10 lg:w-auto"
          >
            <MessageSquareText className="size-4" />
            {pending ? "Generating..." : "Generate standup"}
          </Button>
        </form>
      </div>

      {!state.summary && (
        <p className="mt-6 rounded-xl border border-dashed border-white/10 bg-slate-950/20 px-4 py-8 text-center text-sm text-muted-foreground">
          Your standup summary will appear here.
        </p>
      )}

      {state.summary && (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <SummaryCard
            icon={ListChecks}
            title="Yesterday"
            text={state.summary.yesterdaySummary}
          />
          <SummaryCard
            icon={Target}
            title="Today focus"
            text={state.summary.todayFocus}
          />
          <SummaryCard
            icon={CircleAlert}
            title="Blockers"
            text={state.summary.blockers}
          />
          <SummaryCard
            icon={Sparkles}
            title="Highlights"
            text={state.summary.progressHighlights}
          />
          <SummaryCard
            icon={BriefcaseBusiness}
            title="Manager note"
            text={state.summary.managerNote}
          />
        </div>
      )}
    </section>
  );
}

function SummaryCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Target;
  title: string;
  text: string;
}) {
  return (
    <article className="rounded-xl border border-white/8 bg-white/[0.025] p-4 transition hover:border-primary/18">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <h3 className="mt-4 text-sm font-semibold">{title}</h3>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{text}</p>
    </article>
  );
}

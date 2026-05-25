"use client";

import { useActionState } from "react";
import { Sparkles } from "lucide-react";

import {
  addSuggestedTaskAction,
  type AiBreakdownState,
  generateTaskBreakdownAction,
} from "@/app/projects/[projectId]/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AiTaskBreakdownProps = {
  projectId: string;
};

const initialState: AiBreakdownState = {};
const priorityStyles = {
  LOW: "bg-slate-500/10 text-slate-300",
  MEDIUM: "bg-amber-500/10 text-amber-300",
  HIGH: "bg-rose-500/10 text-rose-300",
};

export function AiTaskBreakdown({ projectId }: AiTaskBreakdownProps) {
  const generateForProject = generateTaskBreakdownAction.bind(null, projectId);
  const [state, formAction, pending] = useActionState(
    generateForProject,
    initialState,
  );

  return (
    <section className="premium-card mt-6 rounded-2xl p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-primary">
            <Sparkles className="size-4" />
            AI Task Breakdown
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Turn an idea into tasks
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Describe a feature or requirement. Groq is used when configured;
            useful demo suggestions are returned otherwise.
          </p>
          <form action={formAction} className="mt-5 space-y-4">
            <label htmlFor="featureIdea" className="sr-only">
              Describe a feature or requirement
            </label>
            <textarea
              required
              id="featureIdea"
              name="featureIdea"
              maxLength={600}
              rows={5}
              placeholder="Example: Add email reminders when task due dates are approaching."
              className="w-full resize-none rounded-xl border border-white/8 bg-slate-950/30 px-3 py-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/15"
            />
            {state.error && (
              <p
                aria-live="polite"
                className="rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-rose-300"
              >
                {state.error}
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={pending}
              className="h-11 w-full gap-2 rounded-xl shadow-lg shadow-cyan-500/10"
            >
              <Sparkles className="size-4" />
              {pending ? "Generating..." : "Generate tasks"}
            </Button>
          </form>
        </div>

        <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-4 sm:p-5">
          <h3 className="text-sm font-semibold">Suggested tasks</h3>
          {!state.suggestions && (
            <p className="mt-4 rounded-xl border border-dashed border-white/10 bg-slate-950/20 p-8 text-center text-sm text-muted-foreground">
              Generated task suggestions will appear here.
            </p>
          )}
          {state.suggestions && (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {state.suggestions.map((task, index) => (
                <article
                  key={`${task.title}-${index}`}
                  className="rounded-xl border border-white/8 bg-card/65 p-4 shadow-sm transition hover:border-primary/20"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-sm font-semibold leading-5">
                      {task.title}
                    </h4>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-1 text-[11px] font-medium",
                        priorityStyles[task.priority],
                      )}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-muted-foreground">
                    {task.description}
                  </p>
                  <form
                    action={addSuggestedTaskAction.bind(
                      null,
                      projectId,
                      task.title,
                      task.description,
                      task.priority,
                    )}
                    className="mt-4"
                  >
                    <Button type="submit" variant="outline" size="sm" className="w-full">
                      Add to board
                    </Button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

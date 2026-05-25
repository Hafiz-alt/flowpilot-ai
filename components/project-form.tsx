"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";

import {
  createProjectAction,
  type ProjectFormState,
} from "@/app/projects/actions";
import { Button } from "@/components/ui/button";

const initialState: ProjectFormState = {};

export function ProjectForm() {
  const [state, formAction, pending] = useActionState(
    createProjectAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium">
          Project name
        </label>
        <input
          required
          id="name"
          name="name"
          placeholder="Website redesign"
          className="h-11 w-full rounded-xl border border-white/8 bg-slate-950/30 px-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/15"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Description <span className="text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          placeholder="Briefly describe this project..."
          className="w-full resize-none rounded-xl border border-white/8 bg-slate-950/30 px-3 py-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/15"
        />
      </div>

      {state.error && (
        <p
          aria-live="polite"
          className="rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-rose-300"
        >
          {state.error}
        </p>
      )}
      {state.success && (
        <p
          aria-live="polite"
          className="rounded-xl border border-primary/15 bg-primary/8 px-4 py-3 text-sm text-primary"
        >
          {state.success}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="h-11 w-full gap-2 rounded-xl shadow-lg shadow-cyan-500/10"
      >
        <Plus className="size-4" />
        {pending ? "Creating..." : "Create project"}
      </Button>
    </form>
  );
}

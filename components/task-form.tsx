"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";

import {
  createTaskAction,
  type TaskFormState,
} from "@/app/projects/[projectId]/actions";
import { Button } from "@/components/ui/button";

type TaskFormProps = {
  projectId: string;
  currentUser: {
    id: string;
    name: string;
  };
};

const initialState: TaskFormState = {};

export function TaskForm({ projectId, currentUser }: TaskFormProps) {
  const createTaskForProject = createTaskAction.bind(null, projectId);
  const [state, formAction, pending] = useActionState(
    createTaskForProject,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <Field
        required
        id="title"
        name="title"
        label="Task title"
        placeholder="Implement login page"
      />
      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Description <span className="text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          placeholder="Add a short note..."
          className="w-full resize-none rounded-xl border border-white/8 bg-slate-950/30 px-3 py-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/15"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="priority" className="text-sm font-medium">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            defaultValue="MEDIUM"
            className="h-11 w-full rounded-xl border border-white/8 bg-slate-950/30 px-3 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
        <Field id="dueDate" name="dueDate" label="Due date" type="date" />
      </div>
      <div className="space-y-2">
        <label htmlFor="assigneeId" className="text-sm font-medium">
          Assignee <span className="text-muted-foreground">(optional)</span>
        </label>
        <select
          id="assigneeId"
          name="assigneeId"
          className="h-11 w-full rounded-xl border border-white/8 bg-slate-950/30 px-3 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15"
        >
          <option value="">Unassigned</option>
          <option value={currentUser.id}>{currentUser.name} (you)</option>
        </select>
        <p className="text-xs text-muted-foreground">
          Team assignment can be added when team members are implemented.
        </p>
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
        {pending ? "Creating..." : "Add task"}
      </Button>
    </form>
  );
}

type FieldProps = {
  id: string;
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
};

function Field({
  id,
  name,
  label,
  type = "text",
  placeholder,
  required,
}: FieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        required={required}
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-white/8 bg-slate-950/30 px-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/15"
      />
    </div>
  );
}

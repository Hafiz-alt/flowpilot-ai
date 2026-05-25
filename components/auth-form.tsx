"use client";

import Link from "next/link";
import { useActionState } from "react";

import {
  type AuthFormState,
  loginAction,
  signupAction,
} from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

type AuthFormProps = {
  mode: "login" | "signup";
};

const initialState: AuthFormState = {};

export function AuthForm({ mode }: AuthFormProps) {
  const isSignup = mode === "signup";
  const action = isSignup ? signupAction : loginAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      {isSignup && (
        <Field
          id="name"
          label="Full name"
          name="name"
          placeholder="Asha Sharma"
          autoComplete="name"
        />
      )}
      <Field
        id="email"
        label="Email address"
        name="email"
        type="email"
        placeholder="you@team.com"
        autoComplete="email"
      />
      <Field
        id="password"
        label="Password"
        name="password"
        type="password"
        placeholder="Minimum 8 characters"
        autoComplete={isSignup ? "new-password" : "current-password"}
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
        className="h-11 w-full rounded-xl shadow-lg shadow-cyan-500/10"
      >
        {pending
          ? "Please wait..."
          : isSignup
            ? "Create account"
            : "Sign in"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {isSignup ? "Already have an account?" : "New to FlowPilot AI?"}{" "}
        <Link
          href={isSignup ? "/auth/login" : "/auth/signup"}
          className="font-medium text-primary hover:underline"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}

type FieldProps = {
  id: string;
  label: string;
  name: string;
  type?: string;
  placeholder: string;
  autoComplete: string;
};

function Field({
  id,
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
}: FieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        required
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="h-11 w-full rounded-xl border border-white/8 bg-slate-950/35 px-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/15"
      />
    </div>
  );
}

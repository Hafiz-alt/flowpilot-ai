import type { Metadata } from "next";
import { KeyRound } from "lucide-react";

import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Sign In | FlowPilot AI",
};

export default function LoginPage() {
  return (
    <section className="premium-card animate-fade-rise rounded-3xl p-7 sm:p-9">
      <p className="text-sm font-medium text-primary">Welcome back</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Sign in to your account
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Continue to your protected FlowPilot workspace.
      </p>
      <div className="mt-6 rounded-2xl border border-primary/15 bg-primary/6 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-primary">
          <KeyRound className="size-4" />
          Demo credentials
        </p>
        <div className="mt-3 space-y-1 rounded-xl border border-white/8 bg-slate-950/35 px-3 py-2.5 font-mono text-xs text-foreground">
          <p>demo@flowpilot.ai</p>
          <p>demo12345</p>
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          Prepared demo account for presentation environments only.
        </p>
      </div>
      <AuthForm mode="login" />
    </section>
  );
}

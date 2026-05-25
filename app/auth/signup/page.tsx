import type { Metadata } from "next";

import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Create Account | FlowPilot AI",
};

export default function SignupPage() {
  return (
    <section className="premium-card animate-fade-rise rounded-3xl p-7 sm:p-9">
      <p className="text-sm font-medium text-primary">Get started</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Create your account
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        The first workspace account becomes Admin; later accounts join as Members.
      </p>
      <AuthForm mode="signup" />
    </section>
  );
}

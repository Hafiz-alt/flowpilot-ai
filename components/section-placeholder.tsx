import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SectionPlaceholderProps = {
  label: string;
  description: string;
};

export function SectionPlaceholder({
  label,
  description,
}: SectionPlaceholderProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(37,99,235,0.18),transparent_38%)]" />
      <section className="premium-card animate-fade-rise w-full max-w-xl rounded-3xl p-8 sm:p-12">
        <BrandLogo size="sm" showTagline={false} />
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">{label}</h1>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">
          {description}
        </p>
        <p className="mt-7 rounded-xl border border-primary/12 bg-primary/6 px-4 py-3 text-sm text-muted-foreground">
          This area is prepared for a future development phase.
        </p>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "mt-8 gap-2",
          )}
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>
      </section>
    </main>
  );
}

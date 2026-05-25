import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Layers3,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Layers3,
    title: "Project execution",
    text: "Manage owned projects and track delivery through a clean Kanban workflow.",
  },
  {
    icon: BarChart3,
    title: "Live analytics",
    text: "See overdue work, high-priority items, task status, and delivery progress.",
  },
  {
    icon: BrainCircuit,
    title: "AI intelligence",
    text: "Generate task breakdowns, sprint risk, standups, and weekly reports.",
  },
];

const workflow = [
  "Create a project workspace",
  "Capture delivery tasks",
  "Track progress and blockers",
  "Generate AI management insights",
];

const stack = ["Next.js 16", "TypeScript", "PostgreSQL", "Prisma", "Groq AI"];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_4%,rgba(37,99,235,0.2),transparent_32%),radial-gradient(circle_at_80%_10%,rgba(34,211,238,0.12),transparent_25%),linear-gradient(180deg,rgba(15,23,42,0.38),transparent_38%)]" />
      <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3">
          <BrandLogo />
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a href="#features" className="transition hover:text-foreground">
            Features
          </a>
          <a href="#workflow" className="transition hover:text-foreground">
            Workflow
          </a>
          <a href="#preview" className="transition hover:text-foreground">
            Preview
          </a>
        </nav>
        <Link
          href="/auth/login"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 rounded-xl bg-white/[0.025] px-4",
          )}
        >
          Sign in
        </Link>
      </header>

      <section className="relative mx-auto grid w-full max-w-7xl gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1fr_0.94fr] lg:items-center lg:pt-20">
        <div className="animate-fade-rise">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-4 py-2 text-sm font-medium text-primary">
            <span className="size-2 rounded-full bg-cyan-400 animate-soft-pulse" />
            AI-powered delivery operations
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold tracking-[-0.065em] sm:text-6xl lg:text-7xl">
            Turn workflow data into{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              decisions.
            </span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground">
            FlowPilot AI helps software teams manage execution, surface risk,
            and generate concise project intelligence from live task data.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 gap-2 rounded-xl px-6 shadow-lg shadow-cyan-500/10",
              )}
            >
              Explore dashboard
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/auth/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 rounded-xl bg-white/[0.025] px-6",
              )}
            >
              Open demo access
            </Link>
          </div>
        </div>

        <DashboardPreview />
      </section>

      <section id="features" className="relative mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <SectionIntro
          eyebrow="Platform capabilities"
          title="A focused toolkit for delivery visibility"
          text="Built to demonstrate real workflow value with AI support, without unnecessary operational complexity."
        />
        <div className="mt-9 grid gap-4 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="premium-card group rounded-2xl p-5 transition duration-200 hover:-translate-y-1 hover:border-primary/20"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary/15">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-5 text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="workflow" className="relative mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <div className="premium-card grid gap-9 rounded-3xl p-6 sm:p-8 lg:grid-cols-[0.82fr_1fr]">
          <SectionIntro
            eyebrow="AI workflow"
            title="From task board to leadership update"
            text="Every insight is grounded in current project task data, with a deterministic fallback when an AI provider is unavailable."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {workflow.map((item, index) => (
              <article key={item} className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
                <span className="text-xs font-semibold text-primary">
                  0{index + 1}
                </span>
                <p className="mt-3 text-sm font-medium">{item}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="preview" className="relative mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <SectionIntro
          eyebrow="Presentation ready"
          title="Realistic demo projects included"
          text="Seeded project boards include mixed workflow states, urgent work, deadlines, and blockers for a compelling walkthrough."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {["Hospital Appointment System", "E-Commerce Admin Dashboard"].map(
            (project) => (
              <article key={project} className="premium-card rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">{project}</h3>
                  <span className="rounded-full bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300">
                    ACTIVE
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {["Tasks tracked", "Risk signals", "AI reports"].map((item, index) => (
                    <div key={item} className="rounded-xl bg-white/[0.03] p-3">
                      <p className="text-lg font-semibold">{[10, 3, 4][index]}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">{item}</p>
                    </div>
                  ))}
                </div>
              </article>
            ),
          )}
        </div>
      </section>

      <footer className="relative mx-auto flex w-full max-w-7xl flex-col justify-between gap-5 border-t border-white/8 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-8">
        <p>Built for MCA placement project presentation</p>
        <div className="flex flex-wrap gap-2">
          {stack.map((item) => (
            <span key={item} className="rounded-full border border-white/8 px-3 py-1 text-xs">
              {item}
            </span>
          ))}
        </div>
      </footer>
    </main>
  );
}

function DashboardPreview() {
  return (
    <div className="premium-card animate-fade-rise rounded-3xl p-3 [animation-delay:120ms]">
      <div className="rounded-2xl border border-white/8 bg-slate-950/55 p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-white/8 pb-4">
          <div>
            <p className="text-xs text-muted-foreground">Delivery overview</p>
            <p className="mt-1 text-sm font-semibold">Hospital Appointment System</p>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
            Live
          </span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { value: "20", label: "Tasks" },
            { value: "05", label: "Overdue" },
            { value: "25%", label: "Done" },
          ].map((metric) => (
            <div key={metric.label} className="rounded-xl bg-white/[0.035] p-3">
              <p className="text-xl font-semibold">{metric.value}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{metric.label}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-primary/15 bg-primary/6 p-4">
          <p className="flex items-center gap-2 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            AI Sprint Insight
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Overdue high-priority tasks require review before the next delivery milestone.
          </p>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-cyan-300" />
          Owner-scoped data access
          <CheckCircle2 className="ml-auto size-4 text-emerald-300" />
        </div>
      </div>
    </div>
  );
}

function SectionIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">{text}</p>
    </div>
  );
}

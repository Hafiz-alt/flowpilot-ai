import Link from "next/link";
import { Activity, LayoutDashboard, LogOut, PanelsTopLeft, Sparkles } from "lucide-react";

import { logoutAction } from "@/app/auth/actions";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

type AppShellProps = {
  children: React.ReactNode;
  title: string;
  description: string;
};

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: PanelsTopLeft },
];

export function AppShell({ children, title, description }: AppShellProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_76%_4%,rgba(34,211,238,0.08),transparent_27%),radial-gradient(circle_at_36%_0%,rgba(37,99,235,0.13),transparent_32%)]" />

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/8 bg-sidebar/88 p-4 backdrop-blur-xl lg:flex">
        <Brand />
        <nav aria-label="Workspace navigation" className="mt-10 space-y-1.5">
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-sidebar-accent hover:text-foreground"
            >
              <Icon className="size-4 transition group-hover:text-primary" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <div className="rounded-2xl border border-primary/15 bg-primary/6 p-3">
            <p className="flex items-center gap-2 text-xs font-semibold text-primary">
              <span className="size-2 rounded-full bg-cyan-400 animate-soft-pulse" />
              AI systems online
            </p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              AI modules available with fallback support.
            </p>
          </div>
          <form action={logoutAction}>
            <Button
              type="submit"
              variant="ghost"
              className="h-10 w-full justify-start gap-3 rounded-xl text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-4" />
              Logout
            </Button>
          </form>
        </div>
      </aside>

      <div className="relative lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-white/8 bg-background/75 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="lg:hidden">
              <Brand compact />
            </div>
            <div className="hidden lg:block">
              <h1 className="text-sm font-semibold">{title}</h1>
              <p className="text-xs text-muted-foreground">{description}</p>
            </div>
            <nav
              aria-label="Mobile workspace navigation"
              className="flex items-center gap-1 lg:hidden"
            >
              {navigation.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-lg px-2.5 py-2 text-xs text-muted-foreground transition hover:bg-white/5 hover:text-foreground"
                >
                  {label}
                </Link>
              ))}
              <form action={logoutAction}>
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon"
                  className="rounded-lg text-muted-foreground"
                  aria-label="Logout"
                >
                  <LogOut className="size-4" />
                </Button>
              </form>
            </nav>
            <div className="hidden items-center gap-3 lg:flex">
              <span className="flex items-center gap-2 rounded-full border border-primary/15 bg-primary/6 px-3 py-1.5 text-xs text-primary">
                <Activity className="size-3.5" />
                Live analytics
              </span>
              <span className="flex items-center gap-2 rounded-full border border-white/8 bg-white/3 px-3 py-1.5 text-xs text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" />
                AI enabled
              </span>
            </div>
          </div>
        </header>

        <div className="animate-fade-rise p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </main>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className="flex items-center gap-3">
      <BrandLogo
        compact={compact}
        size={compact ? "sm" : "md"}
        className="[&_span:first-child]:transition [&_span:first-child]:duration-200 hover:[&_span:first-child]:shadow-cyan-400/25"
      />
    </Link>
  );
}

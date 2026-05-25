import Link from "next/link";
import { FolderKanban } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { ProjectForm } from "@/components/project-form";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

const statusStyles = {
  PLANNING: "bg-amber-500/10 text-amber-300",
  ACTIVE: "bg-cyan-500/10 text-cyan-300",
  COMPLETED: "bg-emerald-500/10 text-emerald-300",
  ARCHIVED: "bg-slate-500/10 text-slate-300",
};

export default async function ProjectsPage() {
  const user = await requireUser();
  const projects = await prisma.project.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      createdAt: true,
    },
  });

  return (
    <AppShell title="Projects" description="Owned workspaces and delivery boards">
      <section className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[340px_1fr]">
        <aside
          id="new-project"
          className="premium-card h-fit scroll-mt-8 rounded-2xl p-5 lg:sticky lg:top-24"
        >
          <p className="text-sm font-medium text-primary">New project</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Create a project
          </h1>
          <p className="mb-7 mt-3 text-sm leading-6 text-muted-foreground">
            Start an owned workspace for planning and tracking software work.
          </p>
          <ProjectForm />
        </aside>

        <div>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-primary">Your workspace</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                Projects
              </h2>
            </div>
            <span className="rounded-full border border-white/8 bg-white/[0.025] px-4 py-2 text-sm text-muted-foreground">
              {projects.length} {projects.length === 1 ? "project" : "projects"}
            </span>
          </div>

          {projects.length === 0 ? (
            <div className="premium-card flex min-h-64 flex-col items-center justify-center rounded-2xl border-dashed p-8 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <FolderKanban className="size-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">No projects yet</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                Create your first project to begin organizing your workflow.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="premium-card group rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-card hover:shadow-2xl hover:shadow-black/20"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold">{project.name}</h3>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium",
                        statusStyles[project.status],
                      )}
                    >
                      {project.status}
                    </span>
                  </div>
                  <p className="mt-3 min-h-12 text-sm leading-6 text-muted-foreground">
                    {project.description || "No description provided."}
                  </p>
                  <p className="mt-5 border-t border-white/8 pt-4 text-xs text-muted-foreground">
                    Created{" "}
                    {project.createdAt.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}

import { Heart, GitFork, MoreHorizontal, Loader2 } from "lucide-react";

import type { AppPreview, Project } from "@/lib/placeholder-data";
import { cn } from "@/lib/utils";

function formatCount(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

/** Stylised phone mock used as a placeholder app screenshot. */
function PhoneMock({ app, loading }: { app: AppPreview; loading?: boolean }) {
  const Icon = app.icon;
  return (
    <div
      className={cn(
        "relative flex aspect-4/3 items-end justify-center overflow-hidden bg-linear-to-br",
        app.gradient
      )}
    >
      <div className="bg-dots absolute inset-0 opacity-60" />
      <div className="relative w-[46%] translate-y-6 rounded-t-[22px] border-[5px] border-b-0 border-white bg-white/95 shadow-[0_18px_40px_-14px_rgba(16,24,40,0.35)] transition-transform duration-500 group-hover:translate-y-3">
        <div className="mx-auto mt-1.5 h-1 w-8 rounded-full bg-neutral-200" />
        <div className="space-y-2 p-2.5">
          <div className="flex items-center gap-1.5">
            <span className={cn("flex size-5 items-center justify-center rounded-md text-white", app.accent)}>
              <Icon className="size-3" />
            </span>
            <span className="h-1.5 w-10 rounded-full bg-neutral-800/80" />
          </div>
          <div className={cn("h-10 rounded-lg opacity-90", app.accent)} />
          <div className="grid grid-cols-2 gap-1.5">
            <div className="h-7 rounded-md bg-neutral-100" />
            <div className="h-7 rounded-md bg-neutral-100" />
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-neutral-100" />
            <div className="h-1.5 w-3/4 rounded-full bg-neutral-100" />
          </div>
        </div>
      </div>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-[2px]">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
            <Loader2 className="size-3.5 animate-spin" /> Generating…
          </span>
        </div>
      )}
    </div>
  );
}

export function CommunityAppCard({ app }: { app: AppPreview }) {
  const Icon = app.icon;
  return (
    <article className="group overflow-hidden rounded-3xl border border-border/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(16,24,40,0.25)]">
      <a href="#" className="block" aria-label={`Open ${app.name}`}>
        <PhoneMock app={app} />
      </a>
      <div className="flex items-start gap-3 p-4">
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl text-white", app.accent)}>
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-semibold">{app.name}</h3>
            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {app.category}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{app.description}</p>
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <span className="truncate">by {app.author}</span>
            <span className="flex shrink-0 items-center gap-3">
              <span className="flex items-center gap-1">
                <Heart className="size-3.5" /> {formatCount(app.likes)}
              </span>
              <span className="flex items-center gap-1">
                <GitFork className="size-3.5" /> {formatCount(app.remixes)}
              </span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

const statusStyles: Record<Project["status"], string> = {
  generating: "bg-violet-50 text-violet-700 ring-violet-200",
  draft: "bg-amber-50 text-amber-700 ring-amber-200",
  published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-border/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(16,24,40,0.25)]">
      <a href="#" className="block" aria-label={`Open ${project.name}`}>
        <PhoneMock app={project} loading={project.status === "generating"} />
      </a>
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-semibold">{project.name}</h3>
          <button
            type="button"
            aria-label="Project options"
            className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </div>
        <p className="line-clamp-1 text-xs text-muted-foreground">{project.description}</p>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span
            className={cn(
              "rounded-full px-2 py-0.5 font-medium capitalize ring-1 ring-inset",
              statusStyles[project.status]
            )}
          >
            {project.status}
          </span>
          <span className="text-muted-foreground">Edited {project.updatedAt}</span>
        </div>
      </div>
    </article>
  );
}

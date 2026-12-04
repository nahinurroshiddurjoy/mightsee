import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Heart, GitFork, Loader2, Paperclip, Sparkles } from "lucide-react";

import type { ProjectStatus } from "@/db/schema";
import type { AppPreview } from "@/lib/placeholder-data";
import { cn } from "@/lib/utils";

export type UserProjectSummary = {
  id: string;
  name: string;
  prompt: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  assetCount: number;
};

function formatCount(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

const projectPalettes = [
  { gradient: "from-violet-100 via-indigo-50 to-sky-50", accent: "bg-violet-500" },
  { gradient: "from-sky-100 via-cyan-50 to-emerald-50", accent: "bg-sky-500" },
  { gradient: "from-rose-100 via-pink-50 to-amber-50", accent: "bg-rose-500" },
  { gradient: "from-emerald-100 via-teal-50 to-lime-50", accent: "bg-emerald-500" },
  { gradient: "from-amber-100 via-orange-50 to-yellow-50", accent: "bg-amber-500" },
];

function paletteForId(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return projectPalettes[hash % projectPalettes.length];
}

/** Stylised phone mock used as a placeholder app screenshot. */
function PhoneMock({
  gradient,
  accent,
  icon: Icon,
  loading,
}: {
  gradient: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
  loading?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex aspect-4/3 items-end justify-center overflow-hidden bg-linear-to-br",
        gradient
      )}
    >
      <div className="bg-dots absolute inset-0 opacity-60" />
      <div className="relative w-[46%] translate-y-6 rounded-t-[22px] border-[5px] border-b-0 border-white bg-white/95 shadow-[0_18px_40px_-14px_rgba(16,24,40,0.35)] transition-transform duration-500 group-hover:translate-y-3">
        <div className="mx-auto mt-1.5 h-1 w-8 rounded-full bg-neutral-200" />
        <div className="space-y-2 p-2.5">
          <div className="flex items-center gap-1.5">
            <span className={cn("flex size-5 items-center justify-center rounded-md text-white", accent)}>
              <Icon className="size-3" />
            </span>
            <span className="h-1.5 w-10 rounded-full bg-neutral-800/80" />
          </div>
          <div className={cn("h-10 rounded-lg opacity-90", accent)} />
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
        <PhoneMock gradient={app.gradient} accent={app.accent} icon={app.icon} />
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

export const projectStatusConfig: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  created: {
    label: "Created",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  generating: {
    label: "Generating",
    className: "bg-violet-50 text-violet-700 ring-violet-200",
  },
  ready: {
    label: "Ready",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  failed: {
    label: "Failed",
    className: "bg-rose-50 text-rose-700 ring-rose-200",
  },
};

export function ProjectCard({ project }: { project: UserProjectSummary }) {
  const palette = paletteForId(project.id);
  const statusInfo = projectStatusConfig[project.status] ?? projectStatusConfig.created;
  const updatedLabel = formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true });

  return (
    <article className="group overflow-hidden rounded-3xl border border-border/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(16,24,40,0.25)]">
      <Link href={`/workspace/${project.id}`} className="block" aria-label={`Open ${project.name}`}>
        <PhoneMock
          gradient={palette.gradient}
          accent={palette.accent}
          icon={Sparkles}
          loading={project.status === "generating"}
        />
        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-semibold">{project.name}</h3>
            {project.assetCount > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                <Paperclip className="size-2.5" />
                {project.assetCount}
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{project.prompt}</p>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span
              className={cn(
                "rounded-full px-2 py-0.5 font-medium ring-1 ring-inset",
                statusInfo.className
              )}
            >
              {statusInfo.label}
            </span>
            <span className="truncate text-muted-foreground">{updatedLabel}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

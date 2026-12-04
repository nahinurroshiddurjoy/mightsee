"use client";

import * as React from "react";
import { ArrowRight, Plus, Search } from "lucide-react";

import {
  CommunityAppCard,
  ProjectCard,
  type UserProjectSummary,
} from "@/components/home/app-cards";
import { communityApps } from "@/lib/placeholder-data";
import { cn } from "@/lib/utils";

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold tracking-wider text-violet-600 uppercase">{eyebrow}</p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function CommunitySection() {
  const categories = React.useMemo(
    () => ["All", ...Array.from(new Set(communityApps.map((a) => a.category)))].slice(0, 6),
    []
  );
  const [active, setActive] = React.useState("All");
  const apps = active === "All" ? communityApps : communityApps.filter((a) => a.category === active);

  return (
    <section id="explore" className="scroll-mt-24">
      <SectionHeading
        eyebrow="Community"
        title="Built with MightSee"
        description="Get inspired by apps the community has created — remix any of them in one click."
        action={
          <a
            href="#explore"
            className="group inline-flex items-center gap-1.5 self-start text-sm font-semibold text-foreground/80 hover:text-foreground sm:self-auto"
          >
            View all
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        }
      />

      <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setActive(c)}
            className={cn(
              "h-8 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors",
              active === c
                ? "bg-foreground text-background"
                : "bg-muted/70 text-foreground/70 hover:bg-muted hover:text-foreground"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {apps.map((app) => (
          <CommunityAppCard key={app.id} app={app} />
        ))}
      </div>
    </section>
  );
}

export function MyProjectsSection({
  projects,
  loading = false,
  userName,
  onNewProject,
}: {
  projects: UserProjectSummary[];
  loading?: boolean;
  userName?: string | null;
  onNewProject: () => void;
}) {
  const [query, setQuery] = React.useState("");
  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      p.prompt.toLowerCase().includes(query.trim().toLowerCase())
  );
  const firstName = userName?.split(" ")[0];

  return (
    <section id="projects" className="scroll-mt-24">
      <SectionHeading
        eyebrow="Your workspace"
        title={firstName ? `${firstName}'s projects` : "Your projects"}
        description={
          loading
            ? "Loading your projects…"
            : projects.length === 0
              ? "Enter a prompt above to create your first mobile app project."
              : `${projects.length} ${projects.length === 1 ? "project" : "projects"} · pick up where you left off.`
        }
        action={
          projects.length > 0 ? (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects"
                aria-label="Search projects"
                className="h-10 w-full rounded-full border border-border bg-white pr-4 pl-10 text-sm outline-none transition placeholder:text-muted-foreground focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
              />
            </div>
          ) : undefined
        }
      />

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <button
          type="button"
          onClick={onNewProject}
          className="group flex min-h-64 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-border bg-white/60 p-6 text-center transition-all hover:border-violet-300 hover:bg-violet-50/40"
        >
          <span className="flex size-12 items-center justify-center rounded-2xl bg-foreground text-background shadow-md transition-transform group-hover:scale-110 group-hover:rotate-90">
            <Plus className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold">New project</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Describe an idea and attach reference assets
            </span>
          </span>
        </button>

        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-3xl bg-muted/70" />
            ))
          : filtered.map((project) => (
              <div key={project.id} className="animate-in fade-in-0 slide-in-from-bottom-2">
                <ProjectCard project={project} />
              </div>
            ))}
      </div>

      {!loading && query && filtered.length === 0 && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          No projects match “{query}”.
        </p>
      )}
    </section>
  );
}

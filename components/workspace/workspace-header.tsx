"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Coins,
  Download,
  Github,
  Rocket,
  Share2,
  Smartphone,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/home/logo";
import type { WorkspaceProject } from "@/components/workspace/workspace-types";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<WorkspaceProject["status"], { label: string; dot: string }> = {
  created: { label: "Planning", dot: "bg-violet-500" },
  generating: { label: "Building", dot: "bg-violet-500 animate-pulse" },
  ready: { label: "Ready", dot: "bg-emerald-500" },
  failed: { label: "Needs retry", dot: "bg-rose-500" },
};

export function WorkspaceHeader({
  project,
  projectName,
  onProjectNameChange,
  credits,
}: {
  project: WorkspaceProject;
  projectName: string;
  onProjectNameChange: (name: string) => void;
  credits: number;
}) {
  const [editing, setEditing] = React.useState(false);
  const [copiedShare, setCopiedShare] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const statusInfo = STATUS_LABEL[project.status] ?? STATUS_LABEL.created;

  React.useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2400);
    return () => clearTimeout(t);
  }, [notice]);

  function handleShare() {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopiedShare(true);
    setNotice("Workspace link copied");
    setTimeout(() => setCopiedShare(false), 2000);
  }

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/80 bg-white px-3 sm:px-5">
      {/* Left: Logo & MightSee */}
      <Link
        href="/"
        className="group inline-flex shrink-0 items-center gap-2.5 rounded-xl py-1 pr-2 transition hover:opacity-85"
        aria-label="Back to MightSee home"
      >
        <Logo className="size-8 rounded-xl" />
        <span className="text-[16px] font-bold tracking-tight text-foreground">
          MightSee
        </span>
      </Link>

      {/* Center: Project Name + Status Pill + Platform Pill */}
      <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
        {editing ? (
          <input
            autoFocus
            value={projectName}
            onChange={(e) => onProjectNameChange(e.target.value)}
            onBlur={() => {
              if (!projectName.trim()) onProjectNameChange(project.name);
              setEditing(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "Escape") {
                if (!projectName.trim()) onProjectNameChange(project.name);
                setEditing(false);
              }
            }}
            aria-label="Project name"
            className="h-8 w-44 rounded-lg border border-violet-300 bg-white px-2.5 text-center text-sm font-semibold outline-none ring-2 ring-violet-100 sm:w-56"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            title="Click to rename project"
            className="max-w-[160px] truncate rounded-lg px-2 py-1 text-sm font-bold tracking-tight text-foreground transition hover:bg-muted/70 sm:max-w-[240px]"
          >
            {projectName}
          </button>
        )}

        <span className="hidden items-center gap-1.5 rounded-full bg-muted/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground sm:inline-flex">
          <span className={cn("size-1.5 rounded-full", statusInfo.dot)} />
          {statusInfo.label}
        </span>

        <span className="hidden items-center gap-1.5 rounded-full bg-muted/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground md:inline-flex">
          <Smartphone className="size-3" />
          iOS &amp; Android
        </span>
      </div>

      {/* Right: Credits, Share, Export, Publish */}
      <div className="flex shrink-0 items-center gap-2">
        <span
          title="Available credits"
          className="hidden h-8 items-center gap-1.5 rounded-full bg-violet-100/80 px-3 text-xs font-semibold text-violet-700 lg:inline-flex"
        >
          <Coins className="size-3.5" />
          {credits.toLocaleString()}
        </span>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-foreground/80 transition hover:bg-muted"
        >
          {copiedShare ? (
            <Check className="size-3.5 text-emerald-600" />
          ) : (
            <Share2 className="size-3.5" />
          )}
          <span className="hidden sm:inline">{copiedShare ? "Copied" : "Share"}</span>
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger className="group inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-white px-3 text-xs font-medium text-foreground shadow-2xs transition hover:bg-muted/60">
            <Download className="size-3.5" />
            <span className="hidden md:inline">Export</span>
            <ChevronDown className="hidden size-3 text-muted-foreground transition group-data-popup-open:rotate-180 md:inline" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-52 rounded-2xl p-1.5 shadow-lg"
          >
            <DropdownMenuItem
              onClick={() => setNotice("ZIP export coming soon")}
              className="gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium"
            >
              <Download className="size-4 text-foreground/75" />
              Download as ZIP
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setNotice("Push to GitHub coming soon")}
              className="gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium"
            >
              <Github className="size-4 text-foreground/75" />
              Push to GitHub
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1" />
            <DropdownMenuItem
              onClick={() => setNotice("Open in Expo Snack coming soon")}
              className="gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium"
            >
              <Smartphone className="size-4 text-foreground/75" />
              Open in Expo Snack
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          type="button"
          onClick={() => setNotice("Publish coming soon")}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-linear-to-r from-violet-600 to-purple-600 px-3.5 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(124,58,237,0.7)] transition hover:opacity-95"
        >
          <Rocket className="size-3.5" />
          <span className="hidden sm:inline">Publish</span>
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background shadow-lg animate-in fade-in-0 slide-in-from-top-1"
        >
          {notice}
        </div>
      )}
    </header>
  );
}

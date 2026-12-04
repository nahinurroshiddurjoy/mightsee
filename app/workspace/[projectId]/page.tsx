import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  ExternalLink,
  FileCode2,
  File as FileIcon,
  FileText,
  Paperclip,
  Smartphone,
  Sparkles,
} from "lucide-react";

import { db, projectAssets, projects } from "@/db";
import { Logo } from "@/components/home/logo";
import { projectStatusConfig } from "@/components/home/app-cards";
import { getAssetSignedUrl } from "@/lib/storage";
import { getAuthenticatedUser } from "@/lib/user-service";
import { cn } from "@/lib/utils";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileIconFor(contentType: string, fileName: string) {
  if (/\.(json|js|ts|tsx|jsx|html|css)$/i.test(fileName)) return FileCode2;
  if (contentType.startsWith("text/") || /\.(md|pdf|csv)$/i.test(fileName)) return FileText;
  return FileIcon;
}

export default async function WorkspacePage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/");
  }

  const { projectId } = await params;

  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)))
    .limit(1);

  if (!project) {
    notFound();
  }

  const rawAssets = await db
    .select()
    .from(projectAssets)
    .where(eq(projectAssets.projectId, project.id))
    .orderBy(asc(projectAssets.createdAt));

  const assets = await Promise.all(
    rawAssets.map(async (asset) => ({
      ...asset,
      url: await getAssetSignedUrl(asset.storageKey).catch(() => null),
    }))
  );

  const statusInfo = projectStatusConfig[project.status] ?? projectStatusConfig.created;
  const createdLabel = formatDistanceToNow(new Date(project.createdAt), { addSuffix: true });

  return (
    <div className="min-h-dvh bg-[#fbfbfd]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-white text-foreground/80 transition hover:bg-muted"
              aria-label="Back to home"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <Logo className="size-8 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-bold tracking-tight sm:text-base">
                  {project.name}
                </h1>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
                    statusInfo.className
                  )}
                >
                  {statusInfo.label}
                </span>
              </div>
              <p className="truncate text-xs text-muted-foreground">
                Created {createdLabel} · Project ID {project.id.slice(0, 8)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className="hidden h-9 items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/80 px-3 text-xs font-semibold text-violet-700 sm:inline-flex">
              <Coins className="size-3.5" />
              {user.credits.toLocaleString()} credits
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Left: Prompt & Reference Assets */}
        <div className="space-y-6 lg:col-span-7">
          {/* Status banner */}
          <section className="rounded-3xl border border-emerald-200/80 bg-emerald-50/60 p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-xs">
                <CheckCircle2 className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-emerald-950">
                  Project created and saved
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-emerald-900/75">
                  Your prompt{assets.length > 0 ? ` and ${assets.length} reference ${assets.length === 1 ? "asset" : "assets"}` : ""} have been stored securely. The AI app-building agent will execute from this workspace once connected.
                </p>
              </div>
            </div>
          </section>

          {/* Prompt */}
          <section className="rounded-3xl border border-border/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wider text-violet-600 uppercase">
                App Prompt
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                <Smartphone className="size-3.5" />
                iOS &amp; Android
              </span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground">
              {project.prompt}
            </p>
          </section>

          {/* Reference Assets */}
          <section className="rounded-3xl border border-border/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Paperclip className="size-4 text-violet-600" />
                <h2 className="text-sm font-semibold">Reference Assets</h2>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {assets.length} {assets.length === 1 ? "file" : "files"}
              </span>
            </div>

            {assets.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground">
                No reference assets were attached to this project.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {assets.map((asset) => {
                  const isImage = asset.contentType.startsWith("image/");
                  const Icon = fileIconFor(asset.contentType, asset.fileName);

                  return (
                    <a
                      key={asset.id}
                      href={asset.url ?? "#"}
                      target={asset.url ? "_blank" : undefined}
                      rel={asset.url ? "noreferrer" : undefined}
                      className="group overflow-hidden rounded-2xl border border-border bg-muted/20 transition hover:border-violet-300 hover:bg-violet-50/30"
                    >
                      {isImage && asset.url ? (
                        <div className="aspect-16/10 w-full overflow-hidden bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={asset.url}
                            alt={asset.fileName}
                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      ) : null}
                      <div className="flex items-center gap-3 p-3">
                        {!isImage && (
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-xs ring-1 ring-border">
                            <Icon className="size-5" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p
                            className="truncate text-xs font-semibold text-foreground"
                            title={asset.fileName}
                          >
                            {asset.fileName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {formatBytes(asset.sizeBytes)}
                          </p>
                        </div>
                        {asset.url && (
                          <ExternalLink className="size-3.5 shrink-0 text-muted-foreground transition group-hover:text-violet-600" />
                        )}
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Mobile Preview Canvas Placeholder */}
        <div className="lg:col-span-5">
          <section className="sticky top-24 flex flex-col items-center rounded-3xl border border-border/80 bg-linear-to-b from-violet-50/60 via-white to-sky-50/60 p-6 text-center shadow-xs">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-medium text-violet-700 shadow-xs">
              <Sparkles className="size-3.5" />
              Live Mobile Preview
            </div>

            {/* Phone frame */}
            <div className="relative flex aspect-9/18 w-full max-w-[270px] flex-col items-center justify-center overflow-hidden rounded-[38px] border-[7px] border-neutral-900 bg-white p-6 shadow-[0_24px_60px_-20px_rgba(16,24,40,0.35)]">
              <div className="absolute top-2.5 h-5 w-24 rounded-full bg-neutral-900" />
              <span className="flex size-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                <Smartphone className="size-6" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-foreground">
                Ready for AI Generation
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Your mobile app preview will appear here as soon as the AI workflow runs.
              </p>
              <span
                className={cn(
                  "mt-4 rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ring-inset",
                  statusInfo.className
                )}
              >
                Status: {statusInfo.label}
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
